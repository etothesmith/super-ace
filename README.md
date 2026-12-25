# Super Ace

A superhero sound, music and first-words app. Plain HTML, CSS and JavaScript: no build step, no accounts, no tracking. Works offline after the first visit when hosted over HTTPS.

- `js/words.js`: every word, song, rhythm and story. Add more here.
- `js/core.js`: sound engine, speech, microphone, saved settings
- `js/listen.js`: word check, "his way" sound matching, and what counts as a turn
- `js/ears.worker.js`, `assets/ears/`: the on-device word model. It asks "was that this word?" and scores the sound against the target, similar-sounding words and a free guess. Model: [sherpa-onnx KWS zipformer](https://github.com/k2-fsa/sherpa-onnx) (Apache 2.0), run with [onnxruntime-web](https://github.com/microsoft/onnxruntime) (MIT). `table.json` holds each word's spellings and rivals; a new target word needs an entry there
- `js/build.js`, `js/strokes.js`: Light Trail tracing, Star Dots, Build a Word, Two Words, Light Pattern, and their line shapes
- `js/hero.js`: Ace's animated poses and mouth shapes, Mouth Moves, What Can Ace Do?, Hero Dance, Word Cards (13 sets) and the letter and number games. New card words also need an entry in `assets/ears/table.json`
- `js/missions.js`: Hero Missions, eight levels from any sound to two words together
- `assets/voice/`: Ace's boy voice, a synthetic voice made with Gemini text to speech. `pack.mp3` holds every clip and `index.json` holds where each one starts. `tools/voice_lines.js` lists every line
- `js/play.js`: Power Voice, Say and Go, Beat and Say
- `js/music.js`: Songs
- `js/beatmaker.js`: Beat Maker (pads, loops, grid, keys, sound kits, moods, saved beats)
- `js/pets.js`: Hero Pets
- `js/school.js`: Hero School games, My Day schedule and timer
- `js/coloring.js`: Hero Coloring, full-screen pictures (`assets/coloring`)
- `js/calm.js`: Chill Cave, Talk board, Stories
- `js/grownups.js`: coaching guide, progress, family voices and photos, settings

Add a recorded song: put the MP3 in `assets/songs/`, then add a line to `tracks` in `js/words.js`:
`{ name: 'Ready Set Go', file: 'ready.mp3', pic: 'car', c: '#2f9e6e', bpm: 75, words: [['go','car'],['more','cookie'],['up','⬆️']] }`

After changing files, bump `V` in `sw.js`.
