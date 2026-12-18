# Aelix Music

Aelix Music is an open-source, offline, and personal music player for locally imported audio files. It uses a dark, artwork-focused interface with a persistent player, library management, playlists, and local persistence.

## Features

- Import local audio files (MP3/M4A/WAV/OGG/FLAC where supported by the browser)
- Play, pause, seek, next/previous, volume, and mute controls
- Shuffle and repeat (off / all / one)
- Library search by title, artist, or album
- Favorites and custom playlists (create, rename, delete)
- Recently played tracks and up-next queue
- Persistent storage: library metadata/blobs in IndexedDB, preferences/playlists/favorites in localStorage
- Responsive layout for desktop and mobile with keyboard-accessible controls

## Tech stack

- **Vanilla JavaScript** — no framework, bundler, or runtime library; the modules in `js/` are loaded as classic scripts
- **HTML5 Audio** for playback and the **Web Audio API** for visualization
- **Custom ID3v2 parser** for title/artist/album/artwork, with filename fallback
- **Canvas API** for artwork handling and rendering
- **IndexedDB** for audio blobs and library metadata; **localStorage** for preferences, playlists, and favorites
- **CSS3** with custom properties and a separate responsive stylesheet; no CSS framework or preprocessor
- **Inter** font via Google Fonts (falls back to system fonts)
- **Electron 33** + **Electron Builder** for the portable Windows desktop build

## Run locally

This is a static web app (no backend).

1. Open the project folder.
2. Serve it with any static file server, or open `index.html` directly in a modern browser.

Example (optional):

```powershell
npx serve .
```

Then open the local URL shown in the terminal.

## Usage

1. Click **Import music** and choose audio files from your device.
2. Click a track to start playback.
3. Use the heart icon to favorite a track.
4. Use the `+` button on a track row to add it to a playlist.
5. Use the search bar to filter by title, artist, or album.

## Project structure

```text
.
  index.html
  css/
    style.css
    responsive.css
  js/
    app.js
    player.js
    library.js
    playlist.js
    storage.js
  assets/
    covers/
    icons/
  README.md
```

## Download the EXE

A prebuilt portable Windows executable is available:

`Aelix Music.exe`

Run it directly — no installation required. It opens as a standalone Electron window running Aelix Music locally.

```powershell
# Download or locate the file, then run it directly
".\Aelix Music.exe"
```

![Aelix Music.exe window](Screenshot%20(262).png)
![Launching the portable exe](Screenshot%20(259).png)
![Screenshot 255](Screenshot%20(255).png)
![Screenshot 256](Screenshot%20(256).png)
![Screenshot 257](Screenshot%20(257).png)

## Build the EXE yourself

Build a portable x64 Windows executable with Electron Builder:

```powershell
npm install
npm run dist
```

Output goes to `dist/` as `Aelix Music.exe` (portable).

![Built exe output](Screenshot%20(258).png)

## Notes

- Imported music stays on your device (browser storage). Storage is device-specific and may be limited by browser quota.
- ID3 metadata (title/artist/album/artwork) is read when available; filenames are used as fallback.
- Only import or distribute audio/artwork you have the rights to use.

&copy; Alex Belongilot. All rights reserved.
