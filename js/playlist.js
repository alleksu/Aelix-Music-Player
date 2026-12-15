const Playlists = (() => {
  let playlists = [];
  let favorites = [];
  const listeners = new Set();

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function emit() {
    listeners.forEach((fn) => fn({ playlists: playlists.slice(), favorites: favorites.slice() }));
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  }

  function load() {
    const state = Storage.loadState();
    playlists = Array.isArray(state.playlists) ? state.playlists : [];
    favorites = Array.isArray(state.favorites) ? state.favorites : [];
    // basic shape sanitation
    playlists = playlists.filter((p) => p && typeof p.id === 'string').map((p) => ({
      id: p.id,
      name: String(p.name || 'Untitled Playlist').slice(0, 60),
      trackIds: Array.isArray(p.trackIds) ? p.trackIds.filter((id) => typeof id === 'string') : [],
      createdAt: p.createdAt || Date.now()
    }));
    favorites = favorites.filter((id) => typeof id === 'string');
    emit();
  }

  function persist() {
    const state = Storage.loadState();
    state.playlists = playlists;
    state.favorites = favorites;
    Storage.saveState(state);
  }

  function getPlaylists() {
    return playlists.slice();
  }

  function getPlaylist(id) {
    return playlists.find((p) => p.id === id) || null;
  }

  function createPlaylist(name) {
    const trimmed = String(name || '').trim().slice(0, 60);
    const playlist = {
      id: uid(),
      name: trimmed || 'New Playlist',
      trackIds: [],
      createdAt: Date.now()
    };
    playlists.push(playlist);
    persist();
    emit();
    return playlist;
  }

  function renamePlaylist(id, name) {
    const p = getPlaylist(id);
    if (!p) return null;
    const trimmed = String(name || '').trim().slice(0, 60);
    if (!trimmed) return null;
    p.name = trimmed;
    persist();
    emit();
    return p;
  }

  function deletePlaylist(id) {
    const idx = playlists.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    playlists.splice(idx, 1);
    persist();
    emit();
    return true;
  }

  function addTrackToPlaylist(playlistId, trackId) {
    const p = getPlaylist(playlistId);
    if (!p || !trackId) return false;
    if (!p.trackIds.includes(trackId)) {
      p.trackIds.push(trackId);
      persist();
      emit();
    }
    return true;
  }

  function removeTrackFromPlaylist(playlistId, trackId) {
    const p = getPlaylist(playlistId);
    if (!p) return false;
    const idx = p.trackIds.indexOf(trackId);
    if (idx === -1) return false;
    p.trackIds.splice(idx, 1);
    persist();
    emit();
    return true;
  }

  function isFavorite(trackId) {
    return favorites.includes(trackId);
  }

  function toggleFavorite(trackId) {
    if (!trackId) return false;
    const idx = favorites.indexOf(trackId);
    if (idx === -1) favorites.push(trackId);
    else favorites.splice(idx, 1);
    persist();
    emit();
    return favorites.includes(trackId);
  }

  function getFavorites() {
    return favorites.slice();
  }

  function removeTrackEverywhere(trackId) {
    let changed = false;
    const favIdx = favorites.indexOf(trackId);
    if (favIdx !== -1) { favorites.splice(favIdx, 1); changed = true; }
    for (const p of playlists) {
      const i = p.trackIds.indexOf(trackId);
      if (i !== -1) { p.trackIds.splice(i, 1); changed = true; }
    }
    if (changed) { persist(); emit(); }
  }

  function syncWithLibrary(validIds) {
    const set = new Set(validIds);
    let changed = false;
    const nextFav = favorites.filter((id) => set.has(id));
    if (nextFav.length !== favorites.length) { favorites = nextFav; changed = true; }
    for (const p of playlists) {
      const next = p.trackIds.filter((id) => set.has(id));
      if (next.length !== p.trackIds.length) { p.trackIds = next; changed = true; }
    }
    if (changed) { persist(); emit(); }
  }

  return {
    onChange,
    load,
    getPlaylists,
    getPlaylist,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    isFavorite,
    toggleFavorite,
    getFavorites,
    removeTrackEverywhere,
    syncWithLibrary
  };
})();
