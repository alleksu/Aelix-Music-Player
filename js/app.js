(() => {
  const $ = (id) => document.getElementById(id);
  const qs = (sel, el = document) => el.querySelector(sel);
  const qsa = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  const dom = {
    app: $('app'),
    navItems: qsa('.nav-item[data-view]'),
    views: qsa('.view'),
    searchInput: $('search-input'),
    importBtn: $('import-btn'),
    heroImportBtn: $('hero-import-btn'),
    emptyImportBtn: $('empty-import-btn'),
    heroPlayBtn: $('hero-play-btn'),
    fileInput: $('file-input'),
    coverInput: $('cover-input'),
    trackListBody: $('track-list-body'),
    tracksBody: $('tracks-body'),
    tracksCount: $('tracks-count'),
    tracksEmpty: $('tracks-empty'),
    searchResultsBody: $('search-results-body'),
    favoritesBody: $('favorites-body'),
    playlistBody: $('playlist-body'),
    recentGrid: $('recent-grid'),
    albumGrid: $('album-grid'),
    emptyLibrary: $('empty-library'),
    libraryEmpty: $('library-empty'),
    autoFetchCoversToggle: $('auto-fetch-covers-toggle'),
    fetchMissingCoversBtn: $('fetch-missing-covers-btn'),
    favoritesEmpty: $('favorites-empty'),
    playlistEmpty: $('playlist-empty'),
    trackCount: $('track-count'),
    libraryCount: $('library-count'),
    favoritesCount: $('favorites-count'),
    searchSummary: $('search-summary'),
    searchEmpty: $('search-empty'),
    queueList: $('queue-list'),
    queueEmpty: $('queue-empty'),
    queueCount: $('queue-count'),
    playBtn: $('play-btn'),
    playIcon: $('play-icon'),
    prevBtn: $('prev-btn'),
    nextBtn: $('next-btn'),
    shuffleBtn: $('shuffle-btn'),
    repeatBtn: $('repeat-btn'),
    repeatIcon: $('repeat-icon'),
    seekBar: $('seek-bar'),
    currentTime: $('current-time'),
    duration: $('duration'),
    volumeBar: $('volume-bar'),
    muteBtn: $('mute-btn'),
    volumeIcon: $('volume-icon'),
    playerTitle: $('player-title'),
    playerArtist: $('player-artist'),
    playerArt: $('player-art'),
    playerArtImg: $('player-art-img'),
    npTitle: $('np-title'),
    npArtist: $('np-artist'),
    npArt: $('np-art'),
    npArtWrap: $('np-art-wrap'),
    npArtImg: $('np-art-img'),
    heroNowTitle: $('hero-now-title'),
    heroNowArtist: $('hero-now-artist'),
    playerLikeBtn: $('player-like-btn'),
    npLikeBtn: $('np-like-btn'),
    nowPill: $('now-pill'),
    nowPillText: $('now-pill-text'),
    uiModeBtns: qsa('.ui-mode-btn[data-ui-mode]'),
    posterProgress: $('poster-progress'),
    posterRingHalo: qs('.poster-ring-halo'),
    posterBeats: $('poster-beats'),
    posterRingSvg: qs('.poster-ring-svg'),
    posterQuad: $('poster-quad'),
    posterQuadGlow: $('poster-quad-glow'),
    posterQuadArt: $('poster-quad-art'),
    posterQuadImg: $('poster-quad-img'),
    posterQuadSvg: $('poster-quad-svg'),
    posterQuadProgress: $('pq-progress'),
    posterQuadProgressGlow: $('pq-progress-glow'),
    posterQuadProgressHalo: $('pq-progress-halo'),
    posterQuadTrack: $('pq-track'),
    posterQuadSeekHit: $('pq-seek-hit'),
    posterQuadHandle: $('pq-handle'),
    posterQuadHandleHalo: $('pq-handle-halo'),
    posterQuadBars: $('pq-bars'),
    fullscreenBtn: $('fullscreen-btn'),
    fullscreenIcon: $('fullscreen-icon'),
    fullscreenPlayer: $('fullscreen-player'),
    fsBg: $('fs-bg'),
    fsClose: $('fs-close'),
    fsArtFrame: $('fs-art-frame'),
    fsArt: $('fs-art'),
    fsArtImg: $('fs-art-img'),
    fsTitle: $('fs-title'),
    fsArtist: $('fs-artist'),
    fsSeekBar: $('fs-seek-bar'),
    fsCurrentTime: $('fs-current-time'),
    fsDuration: $('fs-duration'),
    fsPlayBtn: $('fs-play-btn'),
    fsPlayIcon: $('fs-play-icon'),
    fsPrevBtn: $('fs-prev-btn'),
    fsNextBtn: $('fs-next-btn'),
    fsShuffleBtn: $('fs-shuffle-btn'),
    fsRepeatBtn: $('fs-repeat-btn'),
    fsRepeatIcon: $('fs-repeat-icon'),
    fsRingSvg: $('fs-ring-svg'),
    fsPosterProgress: $('fs-poster-progress'),
    fsPosterBeats: $('fs-poster-beats'),
    fsVinylStage: $('fs-vinyl-stage'),
    fsVinylGlow: $('fs-vinyl-glow'),
    fsVinylDisc: $('fs-vinyl-disc'),
    fsVinylImgA: $('fs-vinyl-img-a'),
    fsVinylImgB: $('fs-vinyl-img-b'),
    fsTonearm: $('fs-tonearm'),
    fsVinylLabel: qs('.fs-vinyl-label'),
    playlistList: $('playlist-list'),
    newPlaylistBtn: $('new-playlist-btn'),
    playlistModal: $('playlist-modal'),
    playlistModalList: $('playlist-modal-list'),
    playlistModalClose: $('playlist-modal-close'),
    newPlaylistName: $('new-playlist-name'),
    createPlaylistConfirm: $('create-playlist-confirm'),
    playlistTitle: $('playlist-title'),
    playlistMeta: $('playlist-meta'),
    renamePlaylistBtn: $('rename-playlist-btn'),
    deletePlaylistBtn: $('delete-playlist-btn'),
    toast: $('toast'),
    mobileMenuBtn: $('mobile-menu-btn')
  };

  let currentView = 'home';
  let selectedTrackId = null;
  let currentPlaylistId = null;
  let pendingAddTrackId = null;
  let pendingCoverTarget = null; // {type:'track', id} | {type:'album', album, artist}
  let toastTimer = null;
  let currentArtUrl = null;
  let lastArtTrackId = null;
  let lastArtBlob = null;
  let hasArtState = false;
  const rowArtUrls = new Map();
  let uiMode = 'classic';
  let audioCtx = null;
  let analyser = null;
  let sourceNode = null;
  let beatData = null;
  let beatAnimId = null;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 102;
  const PQ_R = 188;
  const PQ_CIRC = 2 * Math.PI * PQ_R;
  const PQ_ARC = PQ_CIRC * 0.25;
  const PQ_START = PQ_CIRC * 0.25; // 90deg(bottom) -> 180deg(left) visible quadrant
  let pqBars = [];
  let pqDragging = false;
  let pqColor = {r:169,g:154,b:245};
  let fsVinylActive = 'a';
  let fsVinylCurrentUrl = '';


  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2600);
  }

  function loadUiMode() {
    try {
      const m = localStorage.getItem('aelix_ui_mode');
      if (m === 'classic' || m === 'glass' || m === 'vinyl' || m === 'poster') uiMode = m;
    } catch (e) { /* ignore */ }
  }

  function saveUiMode() {
    try { localStorage.setItem('aelix_ui_mode', uiMode); } catch (e) { /* ignore */ }
  }

  function applyUiMode() {
    dom.npArtWrap.classList.remove('ui-mode-classic', 'ui-mode-glass', 'ui-mode-vinyl', 'ui-mode-poster');
    dom.npArtWrap.classList.add('ui-mode-' + uiMode);
    if (dom.fsArtFrame) {
      dom.fsArtFrame.classList.remove('ui-mode-classic', 'ui-mode-glass', 'ui-mode-vinyl', 'ui-mode-poster');
      dom.fsArtFrame.classList.add('ui-mode-' + uiMode);
    }
    if (dom.fullscreenPlayer) {
      dom.fullscreenPlayer.classList.toggle('immersive', uiMode === 'classic' || uiMode === 'glass');
      dom.fullscreenPlayer.classList.toggle('immersive-vinyl', uiMode === 'vinyl');
      dom.fullscreenPlayer.classList.toggle('immersive-poster', uiMode === 'poster');
    }
    dom.uiModeBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.uiMode === uiMode));
    if (uiMode === 'poster') {
      renderPosterBars();
      renderBeatBars(dom.posterBeats);
      renderBeatBars(dom.fsPosterBeats);
      startBeatLoop();
    } else {
      stopBeatLoop();
    }
    updatePosterProgress((Player.getState().duration ? (Player.getState().currentTime/Player.getState().duration) : 0));
    syncVinylSpin();
  }

  function syncVinylSpin() {
    const playing = Player.getState().playing;
    dom.npArt.classList.toggle('is-playing', playing);
    if (dom.fsArt) dom.fsArt.classList.toggle('is-playing', playing);
    if (dom.fsVinylStage) dom.fsVinylStage.classList.toggle('is-playing', playing);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setView(view, options) {
    currentView = view;
    dom.views.forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    dom.navItems.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
    if (dom.app) dom.app.classList.toggle('hide-right', view === 'tracks');
    qsa('.playlist-item', dom.playlistList).forEach((btn) => btn.classList.toggle('active', view === 'playlist' && btn.dataset.playlistId === currentPlaylistId));

    if (view === 'search') {
      dom.searchInput.focus({ preventScroll: true });
      renderSearch();
    }
    if (view === 'tracks') renderTracks();
    if (view === 'library') renderAlbums();
    if (view === 'favorites') renderFavorites();
    if (view === 'playlist') renderPlaylistView();
    if (view === 'home') renderHome();

    if (options && options.closeSidebar) closeSidebar();
    const content = $('content');
    if (content) content.scrollTop = 0;
  }

  function openSidebar() {
    dom.app.classList.add('sidebar-open');
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    let overlay = qs('.sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      overlay.addEventListener('click', closeSidebar);
      document.body.appendChild(overlay);
    }
    overlay.classList.add('show');
  }

  function closeSidebar() {
    dom.app.classList.remove('sidebar-open');
    dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    const overlay = qs('.sidebar-overlay');
    if (overlay) overlay.classList.remove('show');
  }

  function toggleSidebar() {
    if (dom.app.classList.contains('sidebar-open')) closeSidebar();
    else openSidebar();
  }

  function getTrackArtUrl(track) {
    if (!track || !track.pictureBlob) return null;
    if (rowArtUrls.has(track.id)) return rowArtUrls.get(track.id);
    try {
      const url = URL.createObjectURL(track.pictureBlob);
      rowArtUrls.set(track.id, url);
      return url;
    } catch (e) {
      return null;
    }
  }

  function syncArtCache() {
    const valid = new Set(Library.getTracks().map((t) => t.id));
    for (const [id, url] of rowArtUrls.entries()) {
      if (!valid.has(id)) {
        URL.revokeObjectURL(url);
        rowArtUrls.delete(id);
      }
    }
  }

  function artMarkup(track, cls) {
    const url = getTrackArtUrl(track);
    if (url) return `<div class="${cls}"><img src="${url}" alt=""></div>`;
    return `<div class="${cls}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" fill="currentColor"/></svg></div>`;
  }

  function trackRowMarkup(track, index, context, options) {
    const state = Player.getState();
    const isPlaying = state.currentTrackId === track.id;
    const isPaused = isPlaying && !state.playing;
    const liked = Playlists.isFavorite(track.id);
    const num = isPlaying
      ? `<span class="playing-indicator ${isPaused ? 'paused' : ''}" aria-label="Now playing"><span></span><span></span><span></span></span>`
      : `<span class="track-num">${index}</span>`;

    const showRemove = options && options.showRemoveFromPlaylist;
    const playlistId = options && options.playlistId;
    const safeTitle = escapeHtml(track.title || 'Untitled');
    const safeArtist = escapeHtml(track.artist || 'Unknown Artist');
    const safeAlbum = escapeHtml(track.album || 'Unknown Album');

    return `
      <tr class="track-row ${isPlaying ? 'playing' : ''} ${selectedTrackId === track.id ? 'selected' : ''}" data-track-id="${track.id}" data-context="${escapeHtml(context)}" ${playlistId ? `data-playlist-id="${escapeHtml(playlistId)}"` : ''} tabindex="0">
        <td class="col-num">${num}</td>
        <td class="col-title">
          <div class="track-title-cell">
            ${artMarkup(track, 'track-art')}
            <span class="track-title-text" title="${safeTitle}">${safeTitle}</span>
          </div>
        </td>
        <td class="col-artist"><span class="track-artist-text" title="${safeArtist}">${safeArtist}</span></td>
        <td class="col-album"><span class="track-album-text" title="${safeAlbum}">${safeAlbum}</span></td>
        <td class="col-duration">${Library.formatTime(track.duration || 0)}</td>
        <td class="col-actions">
          <div class="row-actions">
            <button class="row-btn" data-action="fetch-cover" data-track-id="${track.id}" aria-label="Fetch cover for ${safeTitle}" title="Fetch cover online">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm5.6 8h-2.1a12.7 12.7 0 0 0-1-4.1A7 7 0 0 1 17.6 11zM12 5c.7 0 1.7 1.5 2.3 4H9.7C10.3 6.5 11.3 5 12 5zM5.2 13h1.8a12.7 12.7 0 0 0 .9 3.9A7 7 0 0 1 5.2 13zm1.8-2H5.2a7 7 0 0 1 2.7-3.9A12.7 12.7 0 0 0 7 11zm2.7 2h4.6c-.6 2.5-1.6 4-2.3 4s-1.7-1.5-2.3-4zm0-2c.6-2.5 1.6-4 2.3-4s1.7 1.5 2.3 4H9.7zm5.2 5.9a12.7 12.7 0 0 0 .9-3.9h1.8a7 7 0 0 1-2.7 3.9z" fill="currentColor"/></svg>
            </button>
            <button class="row-btn" data-action="change-cover" data-track-id="${track.id}" aria-label="Change cover for ${safeTitle}" title="Change cover">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 11 11 14l1.5-1.8L15 15H5l3.5-4zM14 8.5A1.5 1.5 0 1 0 15.5 10 1.5 1.5 0 0 0 14 8.5z" fill="currentColor"/></svg>
            </button>
            <button class="row-btn like-row-btn ${liked ? 'liked' : ''}" data-action="like" data-track-id="${track.id}" aria-label="${liked ? 'Unlike' : 'Like'} ${safeTitle}" title="${liked ? 'Unlike' : 'Like'}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.3 3.8 13a5.5 5.5 0 1 1 7.8-7.8l.4.4.4-.4a5.5 5.5 0 1 1 7.8 7.8L12 21.3z" fill="currentColor"/></svg>
            </button>
            ${showRemove
              ? `<button class="row-btn" data-action="remove-from-playlist" data-track-id="${track.id}" aria-label="Remove from playlist" title="Remove from playlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1 14H7L6 7zm3-3h6l1 2H8l1-2z" fill="currentColor"/></svg></button>`
              : `<button class="row-btn" data-action="add-to-playlist" data-track-id="${track.id}" aria-label="Add to playlist" title="Add to playlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" fill="currentColor"/></svg></button>`
            }
          </div>
        </td>
      </tr>`;
  }
  function bindTrackRowEvents(container, getContextTrackIds) {
    qsa('.track-row', container).forEach((row) => {
      row.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) return;
        const trackId = row.dataset.trackId;
        const context = row.dataset.context || 'library';
        const ids = getContextTrackIds(context, row);
        selectedTrackId = trackId;
        qsa('.track-row.selected').forEach((r) => r.classList.remove('selected'));
        row.classList.add('selected');
        playTrackFromRow(trackId, ids);
      });
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const actionBtn = e.target.closest('[data-action]');
          if (actionBtn) return;
          e.preventDefault();
          row.click();
        }
      });
    });

    qsa('[data-action="like"]', container).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.trackId;
        const liked = Playlists.toggleFavorite(id);
        showToast(liked ? 'Added to Favorites.' : 'Removed from Favorites.');
        refreshUI();
      });
    });

    qsa('[data-action="add-to-playlist"]', container).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPlaylistModal(btn.dataset.trackId);
      });
    });

    qsa('[data-action="change-cover"]', container).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        pendingCoverTarget = { type: 'track', id: btn.dataset.trackId };
        dom.coverInput.click();
      });
    });

    qsa('[data-action="fetch-cover"]', container).forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.trackId;
        const track = Library.getTrackById(id);
        if (!track) return;
        showToast('Fetching cover...');
        try {
          const blob = await fetchCoverBlob({ artist: track.artist, album: track.album, title: track.title });
          if (!blob) { showToast('No cover found online.'); return; }
          const updated = await Library.updateTrackCover(id, blob);
          if (!updated) { showToast('Track not found.'); return; }
          revokeArtForTrackIds([id]);
          showToast('Cover fetched.');
          refreshUI();
        } catch (err) {
          console.error(err);
          showToast('Could not fetch cover (check connection).');
        }
      });
    });

    qsa('[data-action="remove-from-playlist"]', container).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const trackId = btn.dataset.trackId;
        const row = btn.closest('.track-row');
        const playlistId = row ? row.dataset.playlistId : currentPlaylistId;
        if (playlistId) {
          Playlists.removeTrackFromPlaylist(playlistId, trackId);
          showToast('Removed from playlist.');
          refreshUI();
        }
      });
    });
  }

  async function playTrackFromRow(trackId, contextIds) {
    ensureAudioGraph();
    const res = await Player.playTrack(trackId, contextIds);
    if (!res.ok && res.error) showToast(res.error);
  }

  function renderHome() {
    const tracks = Library.getTracks();
    dom.trackCount.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;

    if (!tracks.length) {
      dom.trackListBody.innerHTML = '';
      dom.emptyLibrary.classList.add('show');
    } else {
      dom.emptyLibrary.classList.remove('show');
      dom.trackListBody.innerHTML = tracks.map((t, i) => trackRowMarkup(t, i + 1, 'library')).join('');
      bindTrackRowEvents(dom.trackListBody, () => Library.getTracks().map((t) => t.id));
    }

    renderRecent();
  }

  function renderTracks() {
    const tracks = Library.getTracks();
    dom.tracksCount.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    if (!tracks.length) {
      dom.tracksBody.innerHTML = '';
      dom.tracksEmpty.classList.add('show');
      return;
    }
    dom.tracksEmpty.classList.remove('show');
    dom.tracksBody.innerHTML = tracks.map((t, i) => trackRowMarkup(t, i + 1, 'library')).join('');
    bindTrackRowEvents(dom.tracksBody, () => Library.getTracks().map((t) => t.id));
  }

  function renderRecent() {
    const recent = Library.getRecent(6);
    if (!recent.length) {
      dom.recentGrid.innerHTML = '<div class="empty-card compact"><p>No listening history yet.</p></div>';
      return;
    }
    dom.recentGrid.innerHTML = recent.map((t) => `
      <button class="recent-card" data-track-id="${t.id}" title="${escapeHtml(t.title)}">
        ${artMarkup(t, 'recent-art')}
        <div class="recent-meta">
          <p class="recent-title">${escapeHtml(t.title)}</p>
          <p class="recent-artist">${escapeHtml(t.artist || 'Unknown Artist')}</p>
        </div>
      </button>
    `).join('');
    qsa('.recent-card', dom.recentGrid).forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.trackId;
        const ids = Library.getTracks().map((t) => t.id);
        playTrackFromRow(id, ids.includes(id) ? ids : [id]);
      });
    });
  }

  function renderSearch() {
    const q = dom.searchInput.value.trim();
    const results = Library.search(q);
    dom.searchSummary.textContent = q
      ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for "${q}"`
      : 'Type in the search bar to filter your library by title, artist, or album.';

    if (!results.length) {
      dom.searchResultsBody.innerHTML = '';
      dom.searchEmpty.classList.add('show');
      dom.searchEmpty.querySelector('p').textContent = q ? 'Try a different title, artist, or album name.' : 'Import some music to search your library.';
      return;
    }
    dom.searchEmpty.classList.remove('show');
    dom.searchResultsBody.innerHTML = results.map((t, i) => trackRowMarkup(t, i + 1, 'search')).join('');
    bindTrackRowEvents(dom.searchResultsBody, () => Library.search(dom.searchInput.value).map((t) => t.id));
  }

  function renderAlbums() {
    const albums = Library.getAlbums();
    const tracks = Library.getTracks();
    dom.libraryCount.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    if (!albums.length) {
      dom.albumGrid.innerHTML = '';
      dom.libraryEmpty.classList.add('show');
      return;
    }
    dom.libraryEmpty.classList.remove('show');
    dom.albumGrid.innerHTML = albums.map((a) => {
      const artTrack = a.tracks.find((t) => t.pictureBlob) || a.tracks[0];
      const art = a.pictureBlob && artTrack ? `<img src="${getTrackArtUrl(artTrack) || ''}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 14a4 4 0 1 1 4-4 4 4 0 0 1-4 4zm0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2z" fill="currentColor"/></svg>`;
      return `
        <div class="album-card" data-album="${escapeHtml(a.album)}" data-artist="${escapeHtml(a.artist)}" title="${escapeHtml(a.album)}" role="button" tabindex="0">
          <div class="album-art">
            ${art}
            <div class="album-art-actions">
              <button class="album-art-btn" data-action="album-cover" data-album="${escapeHtml(a.album)}" data-artist="${escapeHtml(a.artist)}" type="button" title="Change album cover">Cover</button>
              <button class="album-art-btn" data-action="album-fetch-cover" data-album="${escapeHtml(a.album)}" data-artist="${escapeHtml(a.artist)}" type="button" title="Fetch cover online">Fetch</button>
            </div>
          </div>
          <p class="album-title">${escapeHtml(a.album)}</p>
          <p class="album-artist">${escapeHtml(a.artist)}</p>
        </div>`;
    }).join('');

    qsa('.album-card', dom.albumGrid).forEach((card) => {
      const play = () => {
        const album = card.dataset.album;
        const artist = card.dataset.artist;
        const albumTracks = Library.getTracks().filter((t) => (t.album || 'Unknown Album') === album && (t.artist || 'Unknown Artist') === artist);
        if (albumTracks.length) playTrackFromRow(albumTracks[0].id, albumTracks.map((t) => t.id));
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-action]')) return;
        play();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
      });
    });

    qsa('[data-action="album-cover"]', dom.albumGrid).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pendingCoverTarget = { type: 'album', album: btn.dataset.album, artist: btn.dataset.artist };
        dom.coverInput.click();
      });
    });

    qsa('[data-action="album-fetch-cover"]', dom.albumGrid).forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await handleFetchAlbumCover(btn.dataset.album, btn.dataset.artist);
      });
    });
  }
  function renderFavorites() {
    const favIds = Playlists.getFavorites();
    const tracks = favIds.map((id) => Library.getTrackById(id)).filter(Boolean);
    dom.favoritesCount.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    if (!tracks.length) {
      dom.favoritesBody.innerHTML = '';
      dom.favoritesEmpty.classList.add('show');
      return;
    }
    dom.favoritesEmpty.classList.remove('show');
    dom.favoritesBody.innerHTML = tracks.map((t, i) => trackRowMarkup(t, i + 1, 'favorites')).join('');
    bindTrackRowEvents(dom.favoritesBody, () => Playlists.getFavorites().map((id) => Library.getTrackById(id)).filter(Boolean).map((t) => t.id));
  }

  function renderPlaylistView() {
    const playlist = Playlists.getPlaylist(currentPlaylistId);
    if (!playlist) {
      dom.playlistTitle.textContent = 'Playlist';
      dom.playlistMeta.textContent = 'Playlist not found.';
      dom.playlistBody.innerHTML = '';
      dom.playlistEmpty.classList.add('show');
      return;
    }
    const tracks = playlist.trackIds.map((id) => Library.getTrackById(id)).filter(Boolean);
    dom.playlistTitle.textContent = playlist.name;
    dom.playlistMeta.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    if (!tracks.length) {
      dom.playlistBody.innerHTML = '';
      dom.playlistEmpty.classList.add('show');
      return;
    }
    dom.playlistEmpty.classList.remove('show');
    dom.playlistBody.innerHTML = tracks.map((t, i) => trackRowMarkup(t, i + 1, 'playlist', { showRemoveFromPlaylist: true, playlistId: playlist.id })).join('');
    bindTrackRowEvents(dom.playlistBody, () => {
      const p = Playlists.getPlaylist(currentPlaylistId);
      return p ? p.trackIds.map((id) => Library.getTrackById(id)).filter(Boolean).map((t) => t.id) : [];
    });
  }

  function renderPlaylistsSidebar() {
    const playlists = Playlists.getPlaylists();
    if (!playlists.length) {
      dom.playlistList.innerHTML = '<li class="playlist-empty-note">No playlists yet. Create one to organize your music.</li>';
      return;
    }
    dom.playlistList.innerHTML = playlists.map((p) => `
      <li>
        <button class="playlist-item ${currentView === 'playlist' && currentPlaylistId === p.id ? 'active' : ''}" data-playlist-id="${p.id}">
          <svg class="pl-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10v2H4V6zm0 5h10v2H4v-2zm0 5h6v2H4v-2zm12-8h2v6h3v2h-5V8z" fill="currentColor"/></svg>
          <span>${escapeHtml(p.name)}</span>
        </button>
      </li>
    `).join('');
    qsa('.playlist-item[data-playlist-id]', dom.playlistList).forEach((btn) => {
      btn.addEventListener('click', () => {
        currentPlaylistId = btn.dataset.playlistId;
        setView('playlist', { closeSidebar: true });
        renderPlaylistsSidebar();
      });
    });
  }

  function updateNowPlaying(state) {
    const track = state.track || (state.currentTrackId ? Library.getTrackById(state.currentTrackId) : null);
    const title = track ? track.title : 'No track selected';
    const artist = track ? (track.artist || 'Unknown Artist') : 'Import music to get started';

    dom.playerTitle.textContent = title;
    dom.playerArtist.textContent = track ? artist : 'Import music to get started';
    dom.npTitle.textContent = title;
    dom.npArtist.textContent = track ? artist : 'Your music will appear here';
    dom.heroNowTitle.textContent = track ? title : 'Nothing yet';
    dom.heroNowArtist.textContent = track ? artist : 'Import a track to begin';
    if (dom.fsTitle) {
      dom.fsTitle.textContent = title;
      dom.fsArtist.textContent = track ? artist : 'Import music to get started';
    }

    const liked = track ? Playlists.isFavorite(track.id) : false;
    dom.playerLikeBtn.classList.toggle('liked', liked);
    dom.playerLikeBtn.setAttribute('aria-pressed', String(liked));
    dom.playerLikeBtn.disabled = !track;
    dom.npLikeBtn.classList.toggle('liked', liked);
    dom.npLikeBtn.setAttribute('aria-pressed', String(liked));
    dom.npLikeBtn.disabled = !track;

    dom.nowPill.classList.toggle('playing', !!state.playing);
    dom.nowPillText.textContent = state.playing ? 'Now playing' : (track ? 'Paused' : 'Ready to play');

    updateArtwork(track);
  }

  function setFsVinylImage(url) {
    const label = dom.fsVinylLabel || (dom.fsVinylStage && dom.fsVinylStage.querySelector('.fs-vinyl-label'));
    dom.fsVinylLabel = label;
    const a = dom.fsVinylImgA;
    const b = dom.fsVinylImgB;
    if (!a || !b || !label) return;
    if (!url) {
      a.removeAttribute('src'); b.removeAttribute('src');
      a.classList.add('is-active'); b.classList.remove('is-active');
      fsVinylActive = 'a'; fsVinylCurrentUrl = '';
      label.classList.remove('has-image');
      return;
    }
    if (url === fsVinylCurrentUrl) return;
    const incoming = fsVinylActive === 'a' ? b : a;
    const outgoing = fsVinylActive === 'a' ? a : b;
    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      incoming.classList.add('is-active');
      outgoing.classList.remove('is-active');
      label.classList.add('has-image');
      fsVinylActive = fsVinylActive === 'a' ? 'b' : 'a';
      fsVinylCurrentUrl = url;
      incoming.onload = null;
      incoming.onerror = null;
    };
    incoming.onload = commit;
    incoming.onerror = () => { if (!done) { label.classList.remove('has-image'); incoming.onerror = null; } };
    incoming.src = url;
    if (incoming.complete && incoming.naturalWidth) commit();
  }

  function setPosterQuadImage(url) {
    if (dom.posterQuadImg) {
      if (url) {
        dom.posterQuadImg.src = url;
        dom.posterQuadImg.style.display = 'block';
        if (dom.posterQuadArt) dom.posterQuadArt.classList.add('has-image');
      } else {
        dom.posterQuadImg.removeAttribute('src');
        dom.posterQuadImg.style.display = 'none';
        if (dom.posterQuadArt) dom.posterQuadArt.classList.remove('has-image');
      }
    }
  }

  function applyAccentFromArt(url) {
    const panel = document.querySelector('.now-playing-panel');
    const setColor = (r,g,b) => {
      pqColor = {r,g,b};
      [panel, dom.fullscreenPlayer, document.documentElement].filter(Boolean).forEach((el) => {
        el.style.setProperty('--pq-r', String(r));
        el.style.setProperty('--pq-g', String(g));
        el.style.setProperty('--pq-b', String(b));
      });
      if (dom.fsVinylGlow) dom.fsVinylGlow.style.setProperty('--vinyl-glow', `rgba(${r},${g},${b},0.65)`);
    };
    if (!url) { setColor(169,154,245); return; }
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 24; c.height = 24;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, 24, 24);
          const d = ctx.getImageData(0,0,24,24).data;
          let r=0,g=0,b=0,n=0;
          for (let i=0;i<d.length;i+=16){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; }
          r=Math.round(r/n); g=Math.round(g/n); b=Math.round(b/n);
          // boost saturation/brightness a bit for glow
          const max = Math.max(r,g,b,1), min = Math.min(r,g,b);
          const l = (max+min)/2/255;
          const boost = l < 0.35 ? 1.35 : 1.0;
          r = Math.min(255, Math.round(r*boost + 20));
          g = Math.min(255, Math.round(g*boost + 15));
          b = Math.min(255, Math.round(b*boost + 30));
          setColor(r,g,b);
        } catch(e) { setColor(169,154,245); }
      };
      img.onerror = () => setColor(169,154,245);
      img.src = url;
    } catch(e) { setColor(169,154,245); }
  }

  function applyVinylGlow(url) {
    applyAccentFromArt(url);
  }

  function updateArtwork(track) {
    const blob = (track && track.pictureBlob) ? track.pictureBlob : null;
    const trackId = track ? track.id : null;
    if (hasArtState && trackId === lastArtTrackId && blob === lastArtBlob) return;
    hasArtState = true;
    lastArtTrackId = trackId;
    lastArtBlob = blob;
    if (currentArtUrl) {
      URL.revokeObjectURL(currentArtUrl);
      currentArtUrl = null;
    }
    if (track && track.pictureBlob) {
      const url = URL.createObjectURL(track.pictureBlob);
      currentArtUrl = url;
      dom.playerArtImg.src = url;
      dom.npArtImg.src = url;
      dom.playerArt.classList.add('has-image');
      dom.npArt.classList.add('has-image');
      if (dom.fsArtImg) {
        dom.fsArtImg.src = url;
        dom.fsArt.classList.add('has-image');
        dom.fsBg.style.backgroundImage = `url("${url}")`;
      }
      setFsVinylImage(url);
      applyVinylGlow(url);
      setPosterQuadImage(url);
    } else {
      dom.playerArtImg.removeAttribute('src');
      dom.npArtImg.removeAttribute('src');
      dom.playerArt.classList.remove('has-image');
      dom.npArt.classList.remove('has-image');
      if (dom.fsArtImg) {
        dom.fsArtImg.removeAttribute('src');
        dom.fsArt.classList.remove('has-image');
        dom.fsBg.style.backgroundImage = '';
      }
      setFsVinylImage('');
      applyVinylGlow('');
      setPosterQuadImage('');
    }
  }

  function updatePlayButton(playing) {
    dom.playBtn.classList.toggle('playing', playing);
    dom.playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    dom.playBtn.title = playing ? 'Pause' : 'Play';
    const icon = playing
      ? '<path d="M7 5h3v14H7V5zm7 0h3v14h-3V5z" fill="currentColor"/>'
      : '<path d="M8 5v14l11-7L8 5z" fill="currentColor"/>';
    dom.playIcon.innerHTML = icon;
    if (dom.fsPlayBtn) {
      dom.fsPlayBtn.classList.toggle('playing', playing);
      dom.fsPlayBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      dom.fsPlayIcon.innerHTML = icon;
    }
    syncVinylSpin();
    if (playing && uiMode === 'poster') startBeatLoop();
  }

  function updateProgress(state) {
    const cur = state.currentTime || 0;
    const dur = state.duration || 0;
    dom.currentTime.textContent = Library.formatTime(cur);
    dom.duration.textContent = Library.formatTime(dur);
    const ratio = dur > 0 ? (cur / dur) : 0;
    dom.seekBar.value = String(Math.round(ratio * 1000));
    dom.seekBar.style.setProperty('--fill', (ratio * 100) + '%');
    dom.seekBar.disabled = !state.currentTrackId;
    if (dom.fsSeekBar) {
      dom.fsCurrentTime.textContent = Library.formatTime(cur);
      dom.fsDuration.textContent = Library.formatTime(dur);
      dom.fsSeekBar.value = String(Math.round(ratio * 1000));
      dom.fsSeekBar.style.setProperty('--fill', (ratio * 100) + '%');
      dom.fsSeekBar.disabled = !state.currentTrackId;
    }
    updatePosterProgress(ratio);
  }

  function updatePosterProgress(ratio) {
    const r = Math.max(0, Math.min(1, ratio || 0));
    const offset = String(RING_CIRCUMFERENCE * (1 - r));
    // side panel / fullscreen ring
    if (dom.posterProgress) dom.posterProgress.style.strokeDashoffset = offset;
    if (dom.fsPosterProgress) dom.fsPosterProgress.style.strokeDashoffset = offset;
    // quadrant poster (bottom-left arc: 90deg -> 180deg), centered at container top-right corner
    if (dom.posterQuadTrack) {
      dom.posterQuadTrack.style.strokeDasharray = PQ_ARC + ' ' + PQ_CIRC;
      dom.posterQuadTrack.style.strokeDashoffset = String(-PQ_START);
    }
    const arcDash = (PQ_ARC * r) + ' ' + PQ_CIRC;
    if (dom.posterQuadProgress) {
      dom.posterQuadProgress.style.strokeDasharray = arcDash;
      dom.posterQuadProgress.style.strokeDashoffset = String(-PQ_START);
    }
    if (dom.posterQuadProgressGlow) {
      dom.posterQuadProgressGlow.style.strokeDasharray = arcDash;
      dom.posterQuadProgressGlow.style.strokeDashoffset = String(-PQ_START);
      dom.posterQuadProgressGlow.style.opacity = r > 0.001 ? '0.10' : '0';
    }
    if (dom.posterQuadProgressHalo) {
      dom.posterQuadProgressHalo.style.strokeDasharray = arcDash;
      dom.posterQuadProgressHalo.style.strokeDashoffset = String(-PQ_START);
      dom.posterQuadProgressHalo.style.opacity = r > 0.001 ? '0.22' : '0';
    }
    if (dom.posterQuadHandle) {
      const a = (Math.PI / 2) + (Math.PI / 2) * r; // 90deg -> 180deg
      const cx = 250 + PQ_R * Math.cos(a);
      const cy = 250 + PQ_R * Math.sin(a);
      dom.posterQuadHandle.setAttribute('cx', cx.toFixed(2));
      dom.posterQuadHandle.setAttribute('cy', cy.toFixed(2));
      dom.posterQuadHandle.style.opacity = (Player.getState().duration > 0) ? '1' : '0.35';
      if (dom.posterQuadHandleHalo) {
        dom.posterQuadHandleHalo.setAttribute('cx', cx.toFixed(2));
        dom.posterQuadHandleHalo.setAttribute('cy', cy.toFixed(2));
        dom.posterQuadHandleHalo.style.opacity = (Player.getState().duration > 0) ? '0.22' : '0.08';
      }
    }
  }

  function updateVolume(state) {
    const vol = state.muted ? 0 : state.volume;
    dom.volumeBar.value = String(Math.round(vol * 100));
    dom.volumeBar.style.setProperty('--fill', (vol * 100) + '%');
    dom.muteBtn.setAttribute('aria-pressed', String(state.muted || state.volume === 0));

    let icon;
    if (state.muted || state.volume === 0) {
      icon = '<path d="M3 10v4h4l5 4V6L7 10H3zm12.59 2L13 9.41 14.41 8 17 10.59 19.59 8 21 9.41 18.41 12 21 14.59 19.59 16 17 13.41 14.41 16 13 14.59 15.59 12z" fill="currentColor"/>';
    } else if (state.volume < 0.5) {
      icon = '<path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2A4.5 4.5 0 0 0 14 8.97v6.02A4.47 4.47 0 0 0 16.5 12z" fill="currentColor"/>';
    } else {
      icon = '<path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2A4.5 4.5 0 0 0 14 8.97v6.02A4.47 4.47 0 0 0 16.5 12zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06A8.5 8.5 0 0 0 20.5 12 8.5 8.5 0 0 0 14 3.23z" fill="currentColor"/>';
    }
    dom.volumeIcon.innerHTML = icon;
  }

  function updateShuffleRepeat(state) {
    dom.shuffleBtn.classList.toggle('active', state.shuffle);
    dom.shuffleBtn.setAttribute('aria-pressed', String(state.shuffle));
    dom.shuffleBtn.title = state.shuffle ? 'Shuffle on' : 'Shuffle off';

    dom.repeatBtn.classList.toggle('active', state.repeat !== 'off');
    dom.repeatBtn.setAttribute('aria-pressed', String(state.repeat !== 'off'));
    const label = state.repeat === 'one' ? 'Repeat one' : state.repeat === 'all' ? 'Repeat all' : 'Repeat off';
    dom.repeatBtn.setAttribute('aria-label', label);
    dom.repeatBtn.title = label;
    const repeatIcon = state.repeat === 'one'
      ? '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z" fill="currentColor"/>'
      : '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" fill="currentColor"/>';
    dom.repeatIcon.innerHTML = repeatIcon;
    if (dom.fsShuffleBtn) {
      dom.fsShuffleBtn.classList.toggle('active', state.shuffle);
      dom.fsShuffleBtn.setAttribute('aria-pressed', String(state.shuffle));
      dom.fsRepeatBtn.classList.toggle('active', state.repeat !== 'off');
      dom.fsRepeatBtn.setAttribute('aria-pressed', String(state.repeat !== 'off'));
      dom.fsRepeatBtn.title = label;
      dom.fsRepeatIcon.innerHTML = repeatIcon;
    }
  }

  function renderQueue() {
    const upcoming = Player.getUpcomingTracks(8);
    dom.queueCount.textContent = `${upcoming.length} ${upcoming.length === 1 ? 'track' : 'tracks'}`;
    if (!upcoming.length) {
      dom.queueList.innerHTML = '';
      dom.queueEmpty.style.display = 'block';
      return;
    }
    dom.queueEmpty.style.display = 'none';
    dom.queueList.innerHTML = upcoming.map((t) => `
      <li class="queue-item" data-track-id="${t.id}">
        ${artMarkup(t, 'queue-art')}
        <div class="queue-meta">
          <p class="queue-title">${escapeHtml(t.title)}</p>
          <p class="queue-artist">${escapeHtml(t.artist || 'Unknown Artist')}</p>
        </div>
        <span class="queue-duration">${Library.formatTime(t.duration || 0)}</span>
      </li>
    `).join('');
    qsa('.queue-item', dom.queueList).forEach((item) => {
      item.addEventListener('click', () => {
        const id = item.dataset.trackId;
        const state = Player.getState();
        const queueIds = state.queue.length ? state.queue : Library.getTracks().map((t) => t.id);
        playTrackFromRow(id, queueIds);
      });
    });
  }

  function refreshUI() {
    syncArtCache();
    renderPlaylistsSidebar();
    renderHome();
    if (currentView === 'search') renderSearch();
    if (currentView === 'tracks') renderTracks();
    if (currentView === 'library') renderAlbums();
    if (currentView === 'favorites') renderFavorites();
    if (currentView === 'playlist') renderPlaylistView();
    const state = Player.getState();
    updateNowPlaying(state);
    updatePlayButton(state.playing);
    updateProgress(state);
    updateVolume(state);
    updateShuffleRepeat(state);
    renderQueue();
  }

  function openPlaylistModal(trackId) {
    pendingAddTrackId = trackId;
    renderPlaylistModal();
    dom.playlistModal.classList.add('show');
    dom.playlistModal.setAttribute('aria-hidden', 'false');
    dom.newPlaylistName.value = '';
  }

  function closePlaylistModal() {
    dom.playlistModal.classList.remove('show');
    dom.playlistModal.setAttribute('aria-hidden', 'true');
    pendingAddTrackId = null;
  }

  function renderPlaylistModal() {
    const playlists = Playlists.getPlaylists();
    if (!playlists.length) {
      dom.playlistModalList.innerHTML = '<p class="modal-empty">No playlists yet. Create one below.</p>';
      return;
    }
    dom.playlistModalList.innerHTML = playlists.map((p) => `
      <button class="modal-playlist-btn" data-playlist-id="${p.id}">${escapeHtml(p.name)}</button>
    `).join('');
    qsa('.modal-playlist-btn', dom.playlistModalList).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!pendingAddTrackId) return;
        Playlists.addTrackToPlaylist(btn.dataset.playlistId, pendingAddTrackId);
        showToast('Added to playlist.');
        closePlaylistModal();
        refreshUI();
      });
    });
  }

  async function handleFiles(fileList) {
    if (!fileList || !fileList.length) return;
    showToast('Importing music...');
    const result = await Library.importFiles(fileList);
    Player.syncQueueToLibrary();

    if (result.added.length) {
      showToast(`Imported ${result.added.length} ${result.added.length === 1 ? 'track' : 'tracks'}.`);
    } else if (result.skipped && !result.errors.length) {
      showToast('Those tracks are already in your library.');
    } else if (result.errors.length) {
      showToast(result.errors[0]);
    } else {
      showToast('No supported audio files found.');
    }

    if (result.errors.length && result.added.length) {
      setTimeout(() => showToast(result.errors[0]), 2800);
    }

    dom.fileInput.value = '';
    refreshUI();

    if (result.added.length && getAutoFetchCoversPref()) {
      const missing = result.added.filter((t) => !t.pictureBlob);
      if (missing.length) fetchMissingCoversForLibrary({ silent: true }).catch(() => {});
    }
  }
  function revokeArtForTrackIds(ids) {
    ids.forEach((id) => {
      const old = rowArtUrls.get(id);
      if (old) { URL.revokeObjectURL(old); rowArtUrls.delete(id); }
    });
  }

  function refreshCurrentTrackArtIfNeeded() {
    // refreshUI already rerenders now playing/poster/vinyl from current track
  }

  function normalizeCoverUrl(url) {
    if (!url) return '';
    return url.replace(/\/\d+x\d+bb\./, '/600x600bb.').replace(/\/\d+x\d+\./, '/600x600.');
  }

  async function fetchCoverBlob({ artist, album, title }) {
    const cleanArtist = (artist && artist !== 'Unknown Artist') ? artist : '';
    const cleanAlbum = (album && album !== 'Unknown Album') ? album : '';
    const cleanTitle = (title && title !== 'Untitled Track') ? title : '';
    const attempts = [];
    if (cleanArtist && cleanAlbum) attempts.push({ term: `${cleanArtist} ${cleanAlbum}`, entity: 'album' });
    if (cleanArtist && cleanTitle) attempts.push({ term: `${cleanArtist} ${cleanTitle}`, entity: 'song' });
    if (cleanAlbum) attempts.push({ term: cleanAlbum, entity: 'album' });
    if (cleanTitle) attempts.push({ term: cleanTitle, entity: 'song' });
    const seen = new Set();

    for (const attempt of attempts) {
      const key = attempt.entity + '|' + attempt.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(attempt.term)}&media=music&entity=${encodeURIComponent(attempt.entity)}&limit=5`;
      let data;
      try {
        const res = await fetch(endpoint, { mode: 'cors' });
        if (!res.ok) continue;
        data = await res.json();
      } catch (e) {
        continue;
      }
      const results = Array.isArray(data && data.results) ? data.results : [];
      const match = results.find((r) => r && (r.artworkUrl100 || r.artworkUrl60)) || null;
      const artUrl = match && normalizeCoverUrl(match.artworkUrl100 || match.artworkUrl60);
      if (!artUrl) continue;
      try {
        const imgRes = await fetch(artUrl, { mode: 'cors' });
        if (!imgRes.ok) continue;
        const blob = await imgRes.blob();
        if (blob && blob.type.startsWith('image/') && blob.size > 0) return blob;
      } catch (e) {
        continue;
      }
    }
    return null;
  }

  async function fetchCoverForAlbum(album, artist, options = {}) {
    const onlyMissing = !!options.onlyMissing;
    const tracks = Library.getAlbumTracks(album, artist);
    const targets = tracks.filter((t) => !onlyMissing || !t.pictureBlob);
    if (!targets.length) return { updated: 0, skipped: true, reason: 'no-targets' };
    const sample = targets[0];
    const blob = await fetchCoverBlob({ artist, album, title: sample ? sample.title : '' });
    if (!blob) return { updated: 0, skipped: false, reason: 'not-found' };
    const updated = await Library.updateAlbumCover(album, artist, blob, { onlyMissing });
    revokeArtForTrackIds(updated.map((t) => t.id));
    return { updated: updated.length, skipped: false, reason: 'ok' };
  }

  async function handleFetchAlbumCover(album, artist) {
    showToast('Fetching cover...');
    try {
      const res = await fetchCoverForAlbum(album, artist, { onlyMissing: false });
      if (res.reason === 'not-found') { showToast('No cover found online.'); return; }
      if (!res.updated) { showToast('No tracks to update.'); return; }
      showToast(`Cover fetched for ${res.updated} ${res.updated === 1 ? 'track' : 'tracks'}.`);
      refreshUI();
      refreshCurrentTrackArtIfNeeded();
    } catch (err) {
      console.error(err);
      showToast('Could not fetch cover (check connection).');
    }
  }

  function getAutoFetchCoversPref() {
    try { return localStorage.getItem('aelix_auto_fetch_covers') === '1'; } catch (e) { return false; }
  }
  function setAutoFetchCoversPref(v) {
    try { localStorage.setItem('aelix_auto_fetch_covers', v ? '1' : '0'); } catch (e) { /* ignore */ }
  }

  async function fetchMissingCoversForLibrary(options = {}) {
    const silent = !!options.silent;
    const albums = Library.getAlbums().filter((a) => a.tracks.some((t) => !t.pictureBlob));
    if (!albums.length) {
      if (!silent) showToast('All albums already have covers.');
      return { updatedAlbums: 0, updatedTracks: 0 };
    }
    let updatedAlbums = 0;
    let updatedTracks = 0;
    for (let i = 0; i < albums.length; i++) {
      const a = albums[i];
      if (!silent) showToast(`Fetching covers ${i + 1}/${albums.length}...`);
      try {
        const res = await fetchCoverForAlbum(a.album, a.artist, { onlyMissing: true });
        if (res.updated) { updatedAlbums++; updatedTracks += res.updated; }
      } catch (e) { /* continue */ }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (updatedTracks) {
      refreshUI();
      refreshCurrentTrackArtIfNeeded();
    }
    if (!silent) {
      showToast(updatedTracks ? `Fetched covers for ${updatedAlbums} ${updatedAlbums === 1 ? 'album' : 'albums'}.` : 'No covers found online.');
    }
    return { updatedAlbums, updatedTracks };
  }

  async function handleCoverChange(e) {
    const file = e.target.files && e.target.files[0];
    const target = pendingCoverTarget;
    dom.coverInput.value = '';
    pendingCoverTarget = null;
    if (!file || !target) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file.');
      return;
    }
    try {
      if (target.type === 'track') {
        const track = await Library.updateTrackCover(target.id, file);
        if (!track) { showToast('Track not found.'); return; }
        revokeArtForTrackIds([track.id]);
        showToast('Cover updated.');
      } else if (target.type === 'album') {
        const updated = await Library.updateAlbumCover(target.album, target.artist, file);
        if (!updated.length) { showToast('Album not found.'); return; }
        revokeArtForTrackIds(updated.map((t) => t.id));
        showToast(`Cover updated for ${updated.length} ${updated.length === 1 ? 'track' : 'tracks'}.`);
      }
      refreshUI();
      refreshCurrentTrackArtIfNeeded();
    } catch (err) {
      console.error(err);
      showToast('Could not save that cover image.');
    }
  }

  function ensureAudioGraph() {
    const audioEl = document.getElementById('audio');
    if (!audioEl) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (!sourceNode) {
      try {
        sourceNode = audioCtx.createMediaElementSource(audioEl);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        beatData = new Uint8Array(analyser.frequencyBinCount);
        sourceNode.connect(analyser);
        analyser.connect(audioCtx.destination);
      } catch (err) {
        console.warn('Audio graph unavailable', err);
        return false;
      }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return true;
  }

  function renderBeatBars(container) {
    if (!container || container.dataset.ready) return;
    const count = 64;
    const cx = 110, cy = 110, radius = 108;
    let html = '';
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 360;
      const h = 4;
      const y = cy - radius - h;
      html += `<rect class="poster-beat-bar" x="${cx - 1.5}" y="${y.toFixed(2)}" width="3" height="${h}" rx="1.5" transform="rotate(${angle.toFixed(2)} ${cx} ${cy})" />`;
    }
    container.innerHTML = html;
    container.dataset.ready = '1';
  }

  function renderPosterBars() {
    if (!dom.posterQuadBars || dom.posterQuadBars.dataset.ready) return;
    const count = 48;
    const cx = 250, cy = 250, radius = 214; // outside the progress ring (r=188)
    let html = '';
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      const angle = t * 90; // 0..90deg rotation maps the down-point to 90deg(down)..180deg(left)
      html += `<rect class="pq-bar" data-i="${i}" x="${cx - 2}" y="${(cy + radius).toFixed(2)}" width="4" height="10" rx="2" ry="2" transform="rotate(${angle.toFixed(2)} ${cx} ${cy})" />`;
    }
    dom.posterQuadBars.innerHTML = html;
    dom.posterQuadBars.dataset.ready = '1';
    pqBars = Array.from(dom.posterQuadBars.querySelectorAll('.pq-bar'));
  }

  function startBeatLoop() {
    if (beatAnimId) return;
    if (uiMode !== 'poster') return;
    ensureAudioGraph();
    renderPosterBars();
    renderBeatBars(dom.posterBeats);
    renderBeatBars(dom.fsPosterBeats);
    const ringBars = [
      ...qsa('.poster-beat-bar', dom.posterBeats),
      ...qsa('.poster-beat-bar', dom.fsPosterBeats)
    ];
    beatAnimId = 1;
    let beatEnv = 0;

    const tick = () => {
      if (uiMode !== 'poster') { stopBeatLoop(); return; }
      beatAnimId = requestAnimationFrame(tick);
      const playing = Player.getState().playing;
      const hasGraph = !!(analyser && beatData && audioCtx);
      const pqCount = pqBars.length || 48;
      const levelsPQ = [];
      const levelsRing = [];
      const t = performance.now() / 1000;
      let pulse = 0;

      if (hasGraph && playing) {
        analyser.getByteFrequencyData(beatData);
        const len = beatData.length;
        // Bass envelope: spikes on the beat, then decays fast.
        let bass = 0;
        const bassBins = Math.min(len, 6);
        for (let i = 0; i < bassBins; i++) bass += beatData[i] || 0;
        bass /= bassBins * 255;
        beatEnv = Math.max(beatEnv * 0.82, bass);
        pulse = Math.max(0, Math.min(1, (beatEnv - 0.22) / 0.7));
        for (let i = 0; i < pqCount; i++) {
          const nt = i / Math.max(1, pqCount - 1);
          const idx = Math.min(len - 1, Math.floor(Math.pow(nt, 1.6) * (len * 0.78)));
          const idx2 = Math.min(len - 1, idx + 1);
          const v = ((beatData[idx] || 0) * 0.7 + (beatData[idx2] || 0) * 0.3) / 255;
          levelsPQ.push(Math.min(1, Math.pow(v, 0.8) + pulse * 0.18));
        }
        for (let i = 0; i < ringBars.length; i++) {
          const idx = Math.floor(((i % 64) / 64) * len);
          levelsRing.push(Math.min(1, (beatData[Math.min(len - 1, idx)] || 0) / 255 + pulse * 0.25));
        }
      } else {
        // Synthetic beat at about 112 BPM with a sharp attack and fast decay.
        const phase = (t * 112 / 60) % 1;
        const beat = playing ? Math.pow(1 - phase, 4) : 0.18 + 0.12 * Math.sin(t * 1.4);
        pulse = beat;
        beatEnv = beat;
        for (let i = 0; i < pqCount; i++) {
          const wave = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 0.34);
          const band = 0.5 + 0.5 * Math.sin(t * 1.7 + Math.floor(i / 6) * 0.9);
          levelsPQ.push(Math.max(0.05, Math.min(1, 0.10 + 0.22 * wave * band + beat * (0.35 + 0.3 * wave))));
        }
        for (let i = 0; i < ringBars.length; i++) {
          const k = i % 64;
          const alt = k % 2 === 0 ? 1 : 0.55;
          const wave = 0.5 + 0.5 * Math.sin(t * 4.4 + k * 0.5);
          levelsRing.push(Math.max(0.06, Math.min(1, 0.12 + 0.16 * wave * alt + beat * (0.45 + 0.35 * alt) * (0.6 + 0.4 * wave))));
        }
      }

      // Quadrant bars (fullscreen poster)
      if (pqBars.length) {
        const baseR = 214;
        for (let i = 0; i < pqBars.length; i++) {
          const level = levelsPQ[i] || 0;
          const h = 6 + level * 26 + pulse * 8;
          pqBars[i].setAttribute('height', h.toFixed(2));
          pqBars[i].setAttribute('y', (250 + baseR).toFixed(2));
          const w = 3.2 + level * 1.2;
          pqBars[i].setAttribute('width', w.toFixed(2));
          pqBars[i].setAttribute('x', (250 - w / 2).toFixed(2));
          pqBars[i].setAttribute('rx', (w / 2).toFixed(2));
          pqBars[i].style.opacity = String(Math.min(1, 0.35 + level * 0.65 + pulse * 0.25));
        }
      }
      // side panel / legacy ring bars
      for (let i = 0; i < ringBars.length; i++) {
        const level = levelsRing[i] || 0;
        const h = 4 + level * 12 + pulse * 6;
        ringBars[i].setAttribute('height', h.toFixed(2));
        ringBars[i].setAttribute('y', (110 - 108 - h).toFixed(2));
        ringBars[i].style.opacity = String(Math.min(1, 0.35 + level * 0.55 + pulse * 0.35));
      }
      // Glow pulse on the home poster ring
      if (dom.posterRingHalo) {
        dom.posterRingHalo.style.opacity = String(0.16 + pulse * 0.30);
        dom.posterRingHalo.style.strokeWidth = (10 + pulse * 6).toFixed(2);
      }


    };
    tick();
  }

  function stopBeatLoop() {
    if (beatAnimId) {
      cancelAnimationFrame(beatAnimId);
      beatAnimId = null;
    }
    if (dom.posterRingHalo) {
      dom.posterRingHalo.style.opacity = '';
      dom.posterRingHalo.style.strokeWidth = '';
    }
  }

  function handlePosterSeek(e) {
    if (uiMode !== 'poster') return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const r = Math.sqrt(x * x + y * y);
    const outer = Math.min(rect.width, rect.height) / 2;
    const inner = outer * 0.72;
    if (r < inner || r > outer + 8) return;
    let angle = Math.atan2(x, -y);
    if (angle < 0) angle += Math.PI * 2;
    const ratio = angle / (Math.PI * 2);
    Player.seekByRatio(ratio);
  }

  function seekFromPosterQuad(clientX, clientY) {
    if (!dom.posterQuadSvg) return;
    const rect = dom.posterQuadSvg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = clientX - cx;
    const y = clientY - cy;
    let deg = Math.atan2(y, x) * 180 / Math.PI; // 0=right,90=down,180=left,-90=up
    if (deg < 0) deg += 360;
    let ratio;
    if (deg >= 90 && deg <= 180) {
      ratio = (deg - 90) / 90;
    } else if (deg > 180 && deg <= 270) {
      ratio = 1;
    } else {
      ratio = 0; // 270..360 or 0..90 -> clamp to start
    }
    Player.seekByRatio(Math.max(0, Math.min(1, ratio)));
  }

  function openFullscreen() {
    dom.fullscreenPlayer.classList.add('show');
    dom.fullscreenPlayer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    updateFullscreenButton(true);
    const state = Player.getState();
    updateNowPlaying(state);
    updatePlayButton(state.playing);
    updateProgress(state);
    updateShuffleRepeat(state);
  }

  function closeFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    dom.fullscreenPlayer.classList.remove('show');
    dom.fullscreenPlayer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    updateFullscreenButton(false);
  }

  function toggleFullscreen() {
    if (dom.fullscreenPlayer.classList.contains('show')) closeFullscreen();
    else openFullscreen();
  }

  function updateFullscreenButton(isOpen) {
    dom.fullscreenBtn.setAttribute('aria-label', isOpen ? 'Exit full screen player' : 'Open full screen player');
    dom.fullscreenBtn.title = isOpen ? 'Exit full screen' : 'Full screen';
    dom.fullscreenIcon.innerHTML = isOpen
      ? '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" fill="currentColor"/>'
      : '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" fill="currentColor"/>';
  }

  function bindEvents() {
    dom.navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        setView(view, { closeSidebar: true });
      });
    });

    dom.mobileMenuBtn.addEventListener('click', toggleSidebar);

    dom.searchInput.addEventListener('input', () => {
      if (currentView !== 'search') setView('search');
      else renderSearch();
    });
    dom.searchInput.addEventListener('focus', () => {
      if (currentView !== 'search') setView('search');
    });

    dom.importBtn.addEventListener('click', () => dom.fileInput.click());
    dom.heroImportBtn.addEventListener('click', () => dom.fileInput.click());
    dom.emptyImportBtn.addEventListener('click', () => dom.fileInput.click());
    dom.fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
    dom.coverInput.addEventListener('change', handleCoverChange);
    if (dom.autoFetchCoversToggle) {
      dom.autoFetchCoversToggle.checked = getAutoFetchCoversPref();
      dom.autoFetchCoversToggle.addEventListener('change', () => {
        setAutoFetchCoversPref(dom.autoFetchCoversToggle.checked);
        showToast(dom.autoFetchCoversToggle.checked ? 'Auto-fetch covers enabled.' : 'Auto-fetch covers disabled.');
      });
    }
    if (dom.fetchMissingCoversBtn) {
      dom.fetchMissingCoversBtn.addEventListener('click', async () => {
        if (dom.fetchMissingCoversBtn.disabled) return;
        dom.fetchMissingCoversBtn.disabled = true;
        try { await fetchMissingCoversForLibrary({ silent: false }); }
        finally { dom.fetchMissingCoversBtn.disabled = false; }
      });
    }

    dom.heroPlayBtn.addEventListener('click', async () => {
      ensureAudioGraph();
      const state = Player.getState();
      if (state.currentTrackId) {
        const res = await Player.togglePlay();
        if (!res.ok && res.error) showToast(res.error);
        return;
      }
      const tracks = Library.getTracks();
      if (!tracks.length) {
        showToast('Import some music first.');
        return;
      }
      const res = await Player.playTrack(tracks[0].id, tracks.map((t) => t.id));
      if (!res.ok && res.error) showToast(res.error);
    });

    dom.playBtn.addEventListener('click', async () => {
      ensureAudioGraph();
      const res = await Player.togglePlay();
      if (!res.ok && res.error) showToast(res.error);
    });
    dom.nextBtn.addEventListener('click', () => Player.next(false));
    dom.prevBtn.addEventListener('click', () => Player.prev());
    dom.shuffleBtn.addEventListener('click', () => { Player.toggleShuffle(); refreshUI(); });
    dom.repeatBtn.addEventListener('click', () => { Player.cycleRepeat(); refreshUI(); });

    dom.seekBar.addEventListener('input', (e) => {
      const ratio = Number(e.target.value) / 1000;
      dom.seekBar.style.setProperty('--fill', (ratio * 100) + '%');
      const state = Player.getState();
      if (state.duration) dom.currentTime.textContent = Library.formatTime(ratio * state.duration);
    });
    dom.seekBar.addEventListener('change', (e) => {
      const ratio = Number(e.target.value) / 1000;
      Player.seekByRatio(ratio);
    });

    dom.fullscreenBtn.addEventListener('click', toggleFullscreen);
    dom.fsClose.addEventListener('click', closeFullscreen);
    dom.fsPlayBtn.addEventListener('click', async () => { ensureAudioGraph(); const r = await Player.togglePlay(); if (!r.ok && r.error) showToast(r.error); });
    dom.fsNextBtn.addEventListener('click', () => Player.next(false));
    dom.fsPrevBtn.addEventListener('click', () => Player.prev());
    dom.fsShuffleBtn.addEventListener('click', () => { Player.toggleShuffle(); refreshUI(); });
    dom.fsRepeatBtn.addEventListener('click', () => { Player.cycleRepeat(); refreshUI(); });
    dom.fsSeekBar.addEventListener('input', (e) => {
      const ratio = Number(e.target.value) / 1000;
      dom.fsSeekBar.style.setProperty('--fill', (ratio * 100) + '%');
      const state = Player.getState();
      if (state.duration) dom.fsCurrentTime.textContent = Library.formatTime(ratio * state.duration);
    });
    dom.fsSeekBar.addEventListener('change', (e) => { Player.seekByRatio(Number(e.target.value) / 1000); });

    dom.volumeBar.addEventListener('input', (e) => {
      Player.setVolume(Number(e.target.value) / 100);
    });
    dom.muteBtn.addEventListener('click', () => Player.toggleMute());

    const toggleLike = () => {
      const state = Player.getState();
      if (!state.currentTrackId) return;
      const liked = Playlists.toggleFavorite(state.currentTrackId);
      showToast(liked ? 'Added to Favorites.' : 'Removed from Favorites.');
      refreshUI();
    };
    dom.playerLikeBtn.addEventListener('click', toggleLike);
    dom.npLikeBtn.addEventListener('click', toggleLike);

    dom.uiModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        uiMode = btn.dataset.uiMode;
        saveUiMode();
        applyUiMode();
      });
    });

    if (dom.posterRingSvg) {
      dom.posterRingSvg.addEventListener('click', handlePosterSeek);
    }
    if (dom.fsRingSvg) {
      dom.fsRingSvg.addEventListener('click', handlePosterSeek);
    }
    if (dom.posterQuadSeekHit) {
      const onMove = (e) => { if (!pqDragging) return; seekFromPosterQuad(e.clientX, e.clientY); };
      const onUp = () => {
        if (!pqDragging) return;
        pqDragging = false;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      dom.posterQuadSeekHit.addEventListener('pointerdown', (e) => {
        if (uiMode !== 'poster') return;
        pqDragging = true;
        seekFromPosterQuad(e.clientX, e.clientY);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        e.preventDefault();
      });
    }

    dom.newPlaylistBtn.addEventListener('click', () => {
      const name = prompt('Playlist name:', 'New Playlist');
      if (name === null) return;
      const p = Playlists.createPlaylist(name);
      currentPlaylistId = p.id;
      renderPlaylistsSidebar();
      setView('playlist');
      showToast('Playlist created.');
    });

    dom.createPlaylistConfirm.addEventListener('click', () => {
      const name = dom.newPlaylistName.value.trim() || 'New Playlist';
      const p = Playlists.createPlaylist(name);
      if (pendingAddTrackId) {
        Playlists.addTrackToPlaylist(p.id, pendingAddTrackId);
        showToast('Playlist created and track added.');
        closePlaylistModal();
      } else {
        showToast('Playlist created.');
      }
      currentPlaylistId = p.id;
      refreshUI();
      setView('playlist');
    });

    dom.newPlaylistName.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); dom.createPlaylistConfirm.click(); }
    });

    dom.playlistModalClose.addEventListener('click', closePlaylistModal);
    dom.playlistModal.addEventListener('click', (e) => {
      if (e.target === dom.playlistModal) closePlaylistModal();
    });

    dom.renamePlaylistBtn.addEventListener('click', () => {
      const p = Playlists.getPlaylist(currentPlaylistId);
      if (!p) return;
      const name = prompt('Rename playlist:', p.name);
      if (name === null) return;
      const trimmed = name.trim();
      if (!trimmed) { showToast('Playlist name cannot be empty.'); return; }
      Playlists.renamePlaylist(p.id, trimmed);
      refreshUI();
      showToast('Playlist renamed.');
    });

    dom.deletePlaylistBtn.addEventListener('click', () => {
      const p = Playlists.getPlaylist(currentPlaylistId);
      if (!p) return;
      const ok = confirm(`Delete "${p.name}"? This cannot be undone.`);
      if (!ok) return;
      Playlists.deletePlaylist(p.id);
      currentPlaylistId = null;
      showToast('Playlist deleted.');
      refreshUI();
      setView('home');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.fullscreenPlayer.classList.contains('show')) { closeFullscreen(); return; }
        closePlaylistModal();
        closeSidebar();
      }
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      if (e.code === 'Space') {
        e.preventDefault();
        dom.playBtn.click();
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeSidebar();
    });

    Library.onChange(() => {
      const beforeIds = new Set(Player.getState().queue);
      Player.syncQueueToLibrary();
      Playlists.syncWithLibrary(Library.getTracks().map((t) => t.id));
      // If current track was removed, clear it cleanly
      const state = Player.getState();
      if (state.currentTrackId && !Library.getTrackById(state.currentTrackId)) {
        Player.handleTrackRemoved(state.currentTrackId);
      }
      refreshUI();
    });

    Playlists.onChange(() => {
      renderPlaylistsSidebar();
      // lightweight refresh for like states / active playlist
      const state = Player.getState();
      updateNowPlaying(state);
      if (currentView === 'favorites') renderFavorites();
      if (currentView === 'playlist') renderPlaylistView();
      if (currentView === 'tracks') renderTracks();
      if (currentView === 'home') renderHome();
      if (currentView === 'search') renderSearch();
    });

    Player.onChange((state, reason) => {
      updateNowPlaying(state);
      updatePlayButton(state.playing);
      updateProgress(state);
      updateVolume(state);
      updateShuffleRepeat(state);
      if (reason === 'play' || reason === 'pause' || reason === 'end' || reason === 'queue' || reason === 'error') {
        renderQueue();
        // update row playing indicators without full rerender
        renderCurrentViewTracks();
      }
      if (reason === 'meta' || reason === 'time' || reason === 'seek') {
        updateProgress(state);
      }
      if (reason === 'error') {
        // only show error for actual playback attempt failures
      }
    });
  }

  function renderCurrentViewTracks() {
    if (currentView === 'home') renderHome();
    else if (currentView === 'tracks') renderTracks();
    else if (currentView === 'search') renderSearch();
    else if (currentView === 'favorites') renderFavorites();
    else if (currentView === 'playlist') renderPlaylistView();
  }

  async function init() {
    bindEvents();
    Player.init();
    Playlists.load();
    loadUiMode();
    applyUiMode();
    try {
      await Library.load();
    } catch (err) {
      console.error(err);
      showToast('Could not load your saved library.');
    }
    Player.syncQueueToLibrary();
    refreshUI();
    applyUiMode();
    setView('home');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
