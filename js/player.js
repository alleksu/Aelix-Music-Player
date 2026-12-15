const Player = (() => {
  const audio = document.getElementById('audio');
  let queue = [];
  let queueIndex = -1;
  let shuffle = false;
  let repeat = 'off'; // off | all | one
  let shuffledOrder = [];
  let shuffledPos = -1;
  let currentObjectUrl = null;
  let currentTrackId = null;
  const listeners = new Set();

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function emit(reason) {
    const state = getState();
    listeners.forEach((fn) => fn(state, reason || 'update'));
  }

  function getState() {
    const track = currentTrackId ? Library.getTrackById(currentTrackId) : null;
    return {
      currentTrackId,
      track,
      queue: queue.slice(),
      queueIndex,
      shuffle,
      repeat,
      playing: !audio.paused && !!currentTrackId,
      currentTime: audio.currentTime || 0,
      duration: isFinite(audio.duration) ? audio.duration : (track ? track.duration || 0 : 0),
      volume: audio.volume,
      muted: audio.muted
    };
  }

  function loadPrefs() {
    const prefs = Storage.loadPrefs();
    if (typeof prefs.volume === 'number') audio.volume = Math.min(1, Math.max(0, prefs.volume));
    else audio.volume = 0.8;
    if (typeof prefs.muted === 'boolean') audio.muted = prefs.muted;
    if (typeof prefs.shuffle === 'boolean') shuffle = prefs.shuffle;
    if (prefs.repeat === 'off' || prefs.repeat === 'all' || prefs.repeat === 'one') repeat = prefs.repeat;
  }

  function savePrefs() {
    Storage.savePrefs({
      volume: audio.volume,
      muted: audio.muted,
      shuffle,
      repeat
    });
  }

  function savePlaybackState() {
    const state = Storage.loadState();
    state.lastTrackId = currentTrackId;
    state.queue = queue.slice(0, 500);
    state.queueIndex = queueIndex;
    state.shuffle = shuffle;
    state.repeat = repeat;
    Storage.saveState(state);
  }

  function restorePlaybackState() {
    const state = Storage.loadState();
    if (Array.isArray(state.queue)) queue = state.queue.filter((id) => typeof id === 'string');
    if (typeof state.queueIndex === 'number') queueIndex = state.queueIndex;
    if (typeof state.shuffle === 'boolean') shuffle = state.shuffle;
    if (state.repeat === 'off' || state.repeat === 'all' || state.repeat === 'one') repeat = state.repeat;
    if (typeof state.lastTrackId === 'string') currentTrackId = state.lastTrackId;
    if (shuffle) buildShuffleOrder(currentTrackId);
  }

  function syncQueueToLibrary() {
    const tracks = Library.getTracks();
    if (!tracks.length && !currentTrackId && !queue.length) return;
    const valid = new Set(tracks.map((t) => t.id));
    if (tracks.length) {
      queue = queue.filter((id) => valid.has(id));
      if (currentTrackId && !valid.has(currentTrackId)) {
        clearCurrent(false);
      }
    }
    if (queueIndex >= queue.length) queueIndex = queue.length - 1;
    if (currentTrackId) {
      const idx = queue.indexOf(currentTrackId);
      if (idx !== -1) queueIndex = idx;
    }
    if (shuffle) buildShuffleOrder(currentTrackId);
  }

  function clearCurrent(stopAudio) {
    if (stopAudio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    currentTrackId = null;
    queueIndex = -1;
  }

  function buildShuffleOrder(keepTrackId) {
    shuffledOrder = queue.map((_, i) => i);
    for (let i = shuffledOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
    }
    if (keepTrackId) {
      const curIdx = queue.indexOf(keepTrackId);
      if (curIdx !== -1) {
        shuffledOrder = shuffledOrder.filter((i) => i !== curIdx);
        shuffledOrder.unshift(curIdx);
        shuffledPos = 0;
      } else {
        shuffledPos = -1;
      }
    } else {
      shuffledPos = -1;
    }
  }

  function setQueue(ids, startIndex) {
    queue = ids.slice();
    queueIndex = Math.max(0, Math.min(startIndex, queue.length - 1));
    if (shuffle) buildShuffleOrder(queue[queueIndex] || null);
  }

  async function playTrack(trackId, contextQueueIds, options) {
    const track = Library.getTrackById(trackId);
    if (!track) {
      emit('error');
      return { ok: false, error: 'Track not found.' };
    }

    if (Array.isArray(contextQueueIds) && contextQueueIds.length) {
      const start = contextQueueIds.indexOf(trackId);
      setQueue(contextQueueIds, start >= 0 ? start : 0);
    } else if (!queue.length || !queue.includes(trackId)) {
      setQueue([trackId], 0);
    } else {
      queueIndex = queue.indexOf(trackId);
      if (shuffle) {
        buildShuffleOrder(trackId);
      }
    }

    const sameTrack = currentTrackId === trackId && !!currentObjectUrl;
    currentTrackId = trackId;
    queueIndex = queue.indexOf(trackId);
    if (queueIndex === -1) { queue.push(trackId); queueIndex = queue.length - 1; }

    try {
      if (!sameTrack) {
        if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = URL.createObjectURL(track.blob);
        audio.src = currentObjectUrl;
        audio.load();
      }
      await audio.play();
      Library.markPlayed(trackId).catch(() => {});
      savePlaybackState();
      emit('play');
      return { ok: true };
    } catch (err) {
      console.error('Playback error', err);
      emit('error');
      return { ok: false, error: 'This file could not be played.' };
    }
  }

  function togglePlay() {
    if (!currentTrackId) {
      const tracks = Library.getTracks();
      if (tracks.length) return playTrack(tracks[0].id, tracks.map((t) => t.id));
      return Promise.resolve({ ok: false, error: 'No tracks in your library.' });
    }
    if (audio.paused) {
      if (!currentObjectUrl) {
        return playTrack(currentTrackId, queue.length ? queue : undefined);
      }
      return audio.play().then(() => { emit('play'); return { ok: true }; }).catch((err) => {
        console.error(err);
        emit('error');
        return { ok: false, error: 'This file could not be played.' };
      });
    }
    audio.pause();
    emit('pause');
    return Promise.resolve({ ok: true });
  }

  function pause() {
    audio.pause();
    emit('pause');
  }

  function getNextIndex(direction) {
    if (!queue.length) return -1;
    if (shuffle) {
      if (!shuffledOrder.length) buildShuffleOrder(currentTrackId);
      if (direction === 1) {
        if (shuffledPos < shuffledOrder.length - 1) {
          shuffledPos++;
          return shuffledOrder[shuffledPos];
        }
        if (repeat === 'all') {
          buildShuffleOrder(null);
          shuffledPos = 0;
          return shuffledOrder[0];
        }
        return -1;
      } else {
        if (shuffledPos > 0) {
          shuffledPos--;
          return shuffledOrder[shuffledPos];
        }
        if (repeat === 'all') {
          shuffledPos = shuffledOrder.length - 1;
          return shuffledOrder[shuffledPos];
        }
        return -1;
      }
    } else {
      const next = queueIndex + direction;
      if (next >= 0 && next < queue.length) return next;
      if (repeat === 'all') return direction === 1 ? 0 : queue.length - 1;
      return -1;
    }
  }

  async function next(auto) {
    if (!queue.length) return { ok: false };
    if (repeat === 'one' && auto) {
      audio.currentTime = 0;
      try { await audio.play(); emit('play'); return { ok: true }; } catch (e) { return { ok: false }; }
    }
    const idx = getNextIndex(1);
    if (idx === -1) {
      pause();
      audio.currentTime = 0;
      emit('end');
      return { ok: false, ended: true };
    }
    queueIndex = idx;
    return playTrack(queue[queueIndex], queue);
  }

  async function prev() {
    if (!queue.length) return { ok: false };
    if ((audio.currentTime || 0) > 3) {
      audio.currentTime = 0;
      emit('seek');
      return { ok: true };
    }
    const idx = getNextIndex(-1);
    if (idx === -1) {
      audio.currentTime = 0;
      emit('seek');
      return { ok: false };
    }
    queueIndex = idx;
    return playTrack(queue[queueIndex], queue);
  }

  function seekTo(time) {
    if (!isFinite(time)) return;
    const dur = isFinite(audio.duration) ? audio.duration : 0;
    audio.currentTime = Math.max(0, Math.min(time, dur || time));
    emit('seek');
  }

  function seekByRatio(ratio) {
    const dur = isFinite(audio.duration) ? audio.duration : 0;
    if (!dur) return;
    seekTo(ratio * dur);
  }

  function setVolume(value) {
    const v = Math.max(0, Math.min(1, value));
    audio.volume = v;
    if (v > 0 && audio.muted) audio.muted = false;
    savePrefs();
    emit('volume');
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    savePrefs();
    emit('volume');
  }

  function toggleShuffle() {
    shuffle = !shuffle;
    if (shuffle) buildShuffleOrder(currentTrackId);
    savePrefs();
    savePlaybackState();
    emit('shuffle');
  }

  function cycleRepeat() {
    repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
    savePrefs();
    savePlaybackState();
    emit('repeat');
  }

  function getQueueTracks() {
    return queue.map((id) => Library.getTrackById(id)).filter(Boolean);
  }

  function getUpcomingTracks(limit) {
    const tracks = [];
    if (!queue.length) return tracks;
    if (shuffle) {
      if (!shuffledOrder.length) buildShuffleOrder(currentTrackId);
      for (let i = shuffledPos + 1; i < shuffledOrder.length && tracks.length < limit; i++) {
        const t = Library.getTrackById(queue[shuffledOrder[i]]);
        if (t) tracks.push(t);
      }
      if (repeat === 'all' && tracks.length < limit && shuffledOrder.length) {
        for (let i = 0; i < shuffledOrder.length && tracks.length < limit; i++) {
          const idx = shuffledOrder[i];
          if (queue[idx] === currentTrackId) continue;
          const t = Library.getTrackById(queue[idx]);
          if (t) tracks.push(t);
        }
      }
    } else {
      for (let i = queueIndex + 1; i < queue.length && tracks.length < limit; i++) {
        const t = Library.getTrackById(queue[i]);
        if (t) tracks.push(t);
      }
      if (repeat === 'all' && tracks.length < limit) {
        for (let i = 0; i < queue.length && tracks.length < limit; i++) {
          if (i === queueIndex) continue;
          const t = Library.getTrackById(queue[i]);
          if (t) tracks.push(t);
        }
      }
    }
    return tracks;
  }

  function handleTrackRemoved(trackId) {
    const wasCurrent = currentTrackId === trackId;
    const oldQueue = queue.slice();
    queue = queue.filter((id) => id !== trackId);
    if (wasCurrent) {
      if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; }
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      currentTrackId = null;
      // try to continue with same index position
      if (queue.length) {
        queueIndex = Math.min(queueIndex, queue.length - 1);
        if (queueIndex < 0) queueIndex = 0;
        // don't auto play; just select next available
        currentTrackId = null;
      } else {
        queueIndex = -1;
      }
    } else {
      const curIdx = queue.indexOf(currentTrackId);
      queueIndex = curIdx;
    }
    if (shuffle) buildShuffleOrder(currentTrackId);
    savePlaybackState();
    emit('queue');
  }

  function init() {
    loadPrefs();
    restorePlaybackState();

    audio.addEventListener('timeupdate', () => emit('time'));
    audio.addEventListener('loadedmetadata', () => emit('meta'));
    audio.addEventListener('durationchange', () => emit('meta'));
    audio.addEventListener('play', () => emit('play'));
    audio.addEventListener('pause', () => emit('pause'));
    audio.addEventListener('ended', () => { next(true); });
    audio.addEventListener('error', () => {
      if (!currentTrackId) return;
      emit('error');
    });
  }

  function resumeMeta() {
    // If we restored a track id but didn't load src, we can prepare metadata-only display.
    // Actual src is loaded on play.
  }

  return {
    init,
    onChange,
    getState,
    playTrack,
    togglePlay,
    pause,
    next,
    prev,
    seekTo,
    seekByRatio,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    getQueueTracks,
    getUpcomingTracks,
    handleTrackRemoved,
    syncQueueToLibrary,
    savePlaybackState
  };
})();
