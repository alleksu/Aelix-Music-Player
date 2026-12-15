const Storage = (() => {
  const DB_NAME = 'aelix-music-db';
  const DB_VERSION = 1;
  const TRACK_STORE = 'tracks';
  const PREFS_KEY = 'aelix_prefs';
  const STATE_KEY = 'aelix_state';
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(TRACK_STORE)) {
          const store = db.createObjectStore(TRACK_STORE, { keyPath: 'id' });
          store.createIndex('addedAt', 'addedAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Failed to open database.'));
    });
    return dbPromise;
  }

  function reqToPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function txDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Database transaction aborted.'));
    });
  }

  async function saveTrack(track) {
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readwrite');
    tx.objectStore(TRACK_STORE).put(track);
    return txDone(tx);
  }

  async function saveTracks(tracks) {
    if (!tracks.length) return;
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readwrite');
    const store = tx.objectStore(TRACK_STORE);
    for (const track of tracks) store.put(track);
    return txDone(tx);
  }

  async function getAllTracks() {
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readonly');
    const store = tx.objectStore(TRACK_STORE);
    const tracks = await reqToPromise(store.getAll());
    return (tracks || []).sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
  }

  async function getTrack(id) {
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readonly');
    return reqToPromise(tx.objectStore(TRACK_STORE).get(id));
  }

  async function deleteTrack(id) {
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readwrite');
    tx.objectStore(TRACK_STORE).delete(id);
    return txDone(tx);
  }

  async function updateTrackMeta(id, patch) {
    const db = await openDB();
    const tx = db.transaction(TRACK_STORE, 'readwrite');
    const store = tx.objectStore(TRACK_STORE);
    const track = await reqToPromise(store.get(id));
    if (track) {
      Object.assign(track, patch);
      store.put(track);
    }
    await txDone(tx);
    return track;
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      /* ignore quota */
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore quota */
    }
  }

  return {
    openDB,
    saveTrack,
    saveTracks,
    getAllTracks,
    getTrack,
    deleteTrack,
    updateTrackMeta,
    loadPrefs,
    savePrefs,
    loadState,
    saveState
  };
})();
