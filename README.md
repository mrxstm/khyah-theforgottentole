Khyaa: The Forgotten Tole
=========================

Overview
--------
Khyaa: The Forgotten Tole is a small WebGL horror demo built with React + React Three Fiber and three.js. It features a GLB-based ghost enemy, ritual mechanics, and an adaptive audio engine that falls back to synthesized ambient/drone and scream sounds if sample files are not present.

Quick Start
-----------
Prerequisites:
- Node.js (v16+ recommended)
- npm

Install and run in development:

```bash
npm install
npm run dev
```

Open http://localhost:5173 (or the Vite URL printed in the terminal).

How to play
-----------
- On the main menu click "Begin The Night" — the background ambience will start when you click this button.
- Move with WASD and look with the mouse. Press `E` to interact / pick up items when prompted.
- Collect all ritual items and return to the shrine to begin the ritual.

Audio notes
-----------
- The game attempts to load these sample files (if present):
	- `src/sounds/atlasaudio-horror-ambience-512255.mp3` (used by default in the project)
	- `public/audio/bg_horror.mp3` and `public/audio/ghost_scream.mp3` are also supported by the audio hook if you prefer to place files there.
- If the audio files are missing or fail to load, `src/hooks/useHorrorAudio.js` synthesizes a dark ambient drone (bg fallback) and a short scream (scream fallback) so you will still hear sound.
- The background music is intentionally started when the player clicks "Begin The Night" to satisfy browser user-gesture autoplay restrictions. Music is stopped when returning to the main menu.

Where key code lives
--------------------
- `src/hooks/useHorrorAudio.js` — audio engine, sample loading and synth fallback.
- `src/App.jsx` — main app controller and where `playBgMusic()` is called (now from the `beginNarrative` handler / Begin The Night flow).
- `src/components/Ghost.jsx` (if present) and `src/assets/...glb` — ghost GLB asset and visual control.
- `src/components/Collectibles.jsx` — shrine, altar and item placement code.

Replacing the placeholder MP3
----------------------------
If you have the real MP3 file `atlasaudio-horror-ambience-512255.mp3`, overwrite the placeholder at `src/sounds/atlasaudio-horror-ambience-512255.mp3` with the binary MP3. The next time you start the game and click "Begin The Night" the real audio will be loaded and played.

If you prefer to store audio in `public/audio/` for easier production bundling, add files named `bg_horror.mp3` and `ghost_scream.mp3` there and adjust `useHorrorAudio` or `src/App.jsx` paths if needed.

Troubleshooting
---------------
- Browser blocks audio: ensure you click the "Begin The Night" button or otherwise interact with the page to grant audio playback permission.
- Audio path errors: check console logs. The hook logs fetch failures and will fall back to synthesis.
- If music never starts, confirm `beginNarrative` is triggered by the UI button you press — some overlay buttons may call different handlers.

Development notes
-----------------
- To change which file is played at start, edit the call in `src/App.jsx` where `playBgMusic(...)` is invoked (search for `playBgMusic(`).
- To tune synthesized fallbacks, open `src/hooks/useHorrorAudio.js` and adjust `synthDroneBuffer` and `synthScreamBuffer`.

Next steps / TODOs
------------------
- Integrate the `Ghost` spawns into `GameDirector` (in progress).
- Tidy audio volumes, spatialization, and reverb for the scream.

License
-------
This repository contains user-provided assets. Review licenses for any third-party audio or 3D models you add.

Contact
-------
If you'd like, I can:
- add a CC0 sample audio file into `public/audio/` now so you can hear real samples immediately, or
- tune volumes and add a short reverb/fade to the scream and ambient. 
