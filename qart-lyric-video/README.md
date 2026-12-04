# Qart — "Na Your Year" lyric video

Kinetic-typography lyric video in the motion style of the Airtel *444# lyric ad
(flat colour cards, letter-by-letter pops, puffy 3D hero words, wipes, confetti
dashes, brush swooshes), styled with the Qart Brand Guidelines V1.1
(Qart Green / Yellow / White + Dark Green, Brown, Light Brown, the Qart Basket
step shape, and the QART wordmark).

- `index.html` — live preview synced to the song (serve the folder, e.g. `npx serve .`)
- `lyrics.js` — one card per lyric line: start time, colour, motion, transition, effects
- `engine.js` — the renderer (`renderAt(t)` is a pure function of time)
- `render.mjs` — exports MP4: `node render.mjs --fps 60 --workers 4` → `out/qart-na-your-year-lyric-video.mp4`

- `timings.js` — the sung time of every word. It was made by separating the vocals (Spleeter),
  running word-level speech recognition (Parakeet, via sherpa-onnx) and matching the result to the lyrics
  (`tools/align.py`; a few lines were pinned by hand). Each word, and each letter within it, appears when it is sung.

To re-time a word, edit its time in `timings.js` (keys are the cards' rough `t` in `lyrics.js`) and re-run the export (about 3 minutes).
Lyrics font: Nunito (stand-in for Nugros, which isn't publicly available); puffy words: Fredoka.
