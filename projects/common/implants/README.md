Shared drawing kit for implant reels (`plates`, `screws`).
1. `phrases.txt`: spoken|small line|big line|r. 2. voice -> `voice/tight.mp3`. 3. `tools/phrase_times.py tight.mp3 phrases.txt times.json`.
4. `build.py <project>` -> `video/data.js` + `audio/mix.wav` (from `audio/cues.json`). 5. Scenes in `video/scenes.js`, page `video/reel_x.html`, frames with `video/render.js`.
