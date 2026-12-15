const Library = (() => {
  let tracks = [];
  const listeners = new Set();

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function emit() {
    listeners.forEach((fn) => fn(tracks));
  }

  function getTracks() {
    return tracks.slice();
  }

  function getTrackById(id) {
    return tracks.find((t) => t.id === id) || null;
  }

  async function load() {
    tracks = await Storage.getAllTracks();
    emit();
    return tracks;
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  }

  function baseName(filename) {
    return filename.replace(/\.[^/.]+$/, '').trim();
  }

  function parseName(filename) {
    const name = baseName(filename);
    const parts = name.split(/\s+-\s+/);
    if (parts.length >= 2) {
      return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
    }
    return { artist: 'Unknown Artist', title: name || 'Untitled Track' };
  }

  function readAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error('Could not read file.'));
      reader.readAsArrayBuffer(file);
    });
  }

  function getString(bytes, start, length) {
    let end = start + length;
    let str = '';
    for (let i = start; i < end && i < bytes.length; i++) {
      if (bytes[i] === 0) break;
      str += String.fromCharCode(bytes[i]);
    }
    return str.trim();
  }

  function decodeLatin1(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out.replace(/\0/g, '').trim();
  }

  function decodeUTF16(bytes) {
    if (bytes.length < 2) return decodeLatin1(bytes);
    let offset = 0;
    let little = true;
    if (bytes[0] === 0xff && bytes[1] === 0xfe) { little = true; offset = 2; }
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) { little = false; offset = 2; }
    let out = '';
    for (let i = offset; i + 1 < bytes.length; i += 2) {
      const code = little ? (bytes[i] | (bytes[i + 1] << 8)) : ((bytes[i] << 8) | bytes[i + 1]);
      if (code === 0) break;
      out += String.fromCharCode(code);
    }
    return out.trim();
  }

  function decodeText(bytes, encoding) {
    if (!bytes || !bytes.length) return '';
    try {
      if (encoding === 0) return decodeLatin1(bytes);
      if (encoding === 1) return decodeUTF16(bytes);
      if (encoding === 2) return new TextDecoder('utf-16be').decode(bytes).replace(/\0/g, '').trim();
      if (encoding === 3) return new TextDecoder('utf-8').decode(bytes).replace(/\0/g, '').trim();
    } catch (e) {
      return decodeLatin1(bytes);
    }
    return decodeLatin1(bytes);
  }

  function readSynchsafe(view, offset) {
    return ((view.getUint8(offset) & 0x7f) << 21) |
      ((view.getUint8(offset + 1) & 0x7f) << 14) |
      ((view.getUint8(offset + 2) & 0x7f) << 7) |
      (view.getUint8(offset + 3) & 0x7f);
  }

  function readUint32BE(view, offset) {
    return (view.getUint32(offset, false) >>> 0);
  }

  function parseID3(buffer) {
    const view = new DataView(buffer);
    if (view.byteLength < 10) return null;
    const tag = getString(new Uint8Array(buffer, 0, 3), 0, 3);
    if (tag !== 'ID3') return null;
    const version = view.getUint8(3); // 3 = v2.3, 4 = v2.4
    if (version !== 3 && version !== 4) return null;
    const flags = view.getUint8(5);
    const tagSize = readSynchsafe(view, 6);
    let offset = 10;
    const end = Math.min(view.byteLength, 10 + tagSize);

    // Extended header
    if (flags & 0x40) {
      if (offset + 4 > end) return null;
      const extSize = version === 4 ? readSynchsafe(view, offset) : readUint32BE(view, offset);
      offset += extSize + (version === 4 ? 0 : 4);
    }

    const meta = { title: '', artist: '', album: '', picture: null };
    while (offset + 10 <= end) {
      const frameId = getString(new Uint8Array(buffer, offset, 4), 0, 4);
      if (!frameId || frameId.charCodeAt(0) === 0) break;
      const size = version === 4 ? readSynchsafe(view, offset + 4) : readUint32BE(view, offset + 4);
      const frameFlags = view.getUint16(offset + 8, false);
      offset += 10;
      if (size <= 0 || offset + size > end) break;

      // Skip compressed/encrypted frames for simplicity
      const compressed = (frameFlags & 0x0008) || (frameFlags & 0x0080);
      const encrypted = (frameFlags & 0x0004) || (frameFlags & 0x0040);
      if (!compressed && !encrypted) {
        const frame = new Uint8Array(buffer, offset, size);
        if (frameId === 'TIT2' || frameId === 'TPE1' || frameId === 'TALB') {
          const encoding = frame[0];
          const text = decodeText(frame.slice(1), encoding);
          if (frameId === 'TIT2') meta.title = text;
          if (frameId === 'TPE1') meta.artist = text;
          if (frameId === 'TALB') meta.album = text;
        } else if (frameId === 'APIC' && !meta.picture) {
          meta.picture = parseAPIC(frame);
        }
      }
      offset += size;
    }
    return meta;
  }

  function parseAPIC(frame) {
    try {
      if (frame.length < 4) return null;
      const encoding = frame[0];
      let i = 1;
      // MIME type (latin1, null-terminated)
      let mime = '';
      while (i < frame.length && frame[i] !== 0) { mime += String.fromCharCode(frame[i]); i++; }
      i++; // skip null
      if (i >= frame.length) return null;
      i++; // picture type
      // description (encoded, null-terminated)
      if (encoding === 1 || encoding === 2) {
        // UTF-16: terminated by double null
        while (i + 1 < frame.length && !(frame[i] === 0 && frame[i + 1] === 0)) i += 2;
        i += 2;
      } else {
        while (i < frame.length && frame[i] !== 0) i++;
        i++;
      }
      if (i >= frame.length) return null;
      const data = frame.slice(i);
      if (!data.length) return null;
      const type = mime || 'image/jpeg';
      return new Blob([data], { type });
    } catch (e) {
      return null;
    }
  }

  function readAudioDuration(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const audio = new Audio();
      let done = false;
      const finish = (value) => {
        if (done) return;
        done = true;
        audio.removeAttribute('src');
        audio.load();
        URL.revokeObjectURL(url);
        resolve(value);
      };
      const timer = setTimeout(() => finish(0), 8000);
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        clearTimeout(timer);
        const d = isFinite(audio.duration) ? audio.duration : 0;
        finish(Math.max(0, d));
      };
      audio.onerror = () => { clearTimeout(timer); finish(0); };
      audio.src = url;
    });
  }

  function isDuplicate(file) {
    return tracks.some((t) => t.name === file.name && t.size === file.size);
  }

  async function importFiles(fileList) {
    const files = Array.from(fileList || []);
    const added = [];
    const errors = [];
    let skipped = 0;

    for (const file of files) {
      const isAudio = file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac|opus)$/i.test(file.name);
      if (!isAudio) {
        errors.push(`${file.name}: unsupported file type.`);
        continue;
      }
      if (isDuplicate(file)) {
        skipped++;
        continue;
      }
      try {
        const buffer = await readAsArrayBuffer(file);
        const parsed = parseID3(buffer) || {};
        const fallback = parseName(file.name);
        const duration = await readAudioDuration(file);
        const track = {
          id: uid(),
          title: parsed.title || fallback.title,
          artist: parsed.artist || fallback.artist,
          album: parsed.album || 'Unknown Album',
          duration: duration || 0,
          name: file.name,
          size: file.size,
          type: file.type || 'audio/mpeg',
          addedAt: Date.now(),
          pictureBlob: parsed.picture || null,
          blob: new Blob([buffer], { type: file.type || 'audio/mpeg' })
        };
        await Storage.saveTrack(track);
        tracks.push(track);
        added.push(track);
      } catch (err) {
        console.error('Import failed', err);
        const msg = (err && err.name === 'QuotaExceededError')
          ? `${file.name}: storage is full.`
          : `${file.name}: could not be imported.`;
        errors.push(msg);
      }
    }

    if (added.length) emit();
    return { added, errors, skipped };
  }

  async function removeTrack(id) {
    const index = tracks.findIndex((t) => t.id === id);
    if (index === -1) return false;
    tracks.splice(index, 1);
    await Storage.deleteTrack(id);
    emit();
    return true;
  }

  function search(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return tracks.slice();
    return tracks.filter((t) => {
      return (t.title || '').toLowerCase().includes(q) ||
        (t.artist || '').toLowerCase().includes(q) ||
        (t.album || '').toLowerCase().includes(q);
    });
  }

  function getRecent(limit) {
    return tracks.slice().sort((a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0))
      .filter((t) => t.lastPlayedAt)
      .slice(0, limit);
  }

  async function markPlayed(id) {
    const track = getTrackById(id);
    if (!track) return;
    track.lastPlayedAt = Date.now();
    try {
      await Storage.updateTrackMeta(id, { lastPlayedAt: track.lastPlayedAt });
    } catch (e) {
      /* non-critical */
    }
    emit();
  }

  async function updateTrackCover(id, pictureBlob) {
    const track = getTrackById(id);
    if (!track) return null;
    track.pictureBlob = pictureBlob || null;
    await Storage.updateTrackMeta(id, { pictureBlob: track.pictureBlob });
    emit();
    return track;
  }

  function getAlbumTracks(album, artist) {
    const a = album || 'Unknown Album';
    const ar = artist || 'Unknown Artist';
    return tracks.filter((t) => (t.album || 'Unknown Album') === a && (t.artist || 'Unknown Artist') === ar);
  }

  async function updateAlbumCover(album, artist, pictureBlob, options = {}) {
    const onlyMissing = !!options.onlyMissing;
    const targets = getAlbumTracks(album, artist).filter((t) => !onlyMissing || !t.pictureBlob);
    if (!targets.length) return [];
    for (const t of targets) {
      t.pictureBlob = pictureBlob || null;
      await Storage.updateTrackMeta(t.id, { pictureBlob: t.pictureBlob });
    }
    emit();
    return targets;
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const s = Math.floor(seconds);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function getAlbums() {
    const map = new Map();
    for (const t of tracks) {
      const key = (t.album || 'Unknown Album') + '::' + (t.artist || 'Unknown Artist');
      if (!map.has(key)) {
        map.set(key, { album: t.album || 'Unknown Album', artist: t.artist || 'Unknown Artist', pictureBlob: t.pictureBlob || null, tracks: [] });
      }
      const entry = map.get(key);
      entry.tracks.push(t);
      if (!entry.pictureBlob && t.pictureBlob) entry.pictureBlob = t.pictureBlob;
    }
    return Array.from(map.values()).sort((a, b) => a.album.localeCompare(b.album));
  }

  return {
    onChange,
    getTracks,
    getTrackById,
    load,
    importFiles,
    removeTrack,
    search,
    getRecent,
    markPlayed,
    updateTrackCover,
    updateAlbumCover,
    getAlbumTracks,
    formatTime,
    getAlbums
  };
})();
