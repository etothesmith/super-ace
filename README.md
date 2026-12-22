# Super Ace

A superhero sound, music and first-words app. Plain HTML, CSS and JavaScript: no build step, no accounts, no tracking. Works offline after the first visit when hosted over HTTPS.

- `js/words.js`: every word, song, rhythm and story. Add more here.
- `js/core.js`: sound engine, speech, microphone, saved settings
- `js/listen.js`: word check (browser speech recognition) and "his way" sound matching
- `assets/voice/`: Ace's boy voice, a synthetic voice made with Gemini text to speech. `pack.mp3` holds every clip and `index.json` holds where each one starts. `tools/voice_lines.js` lists every line
- `js/play.js`: Power Voice, Say and Go, Beat and Say
- `js/music.js`: Songs
- `js/beatmaker.js`: Beat Maker (pads, loops, grid, keys, sound kits, moods, saved beats)
- `js/pets.js`: Hero Pets
- `js/school.js`: Hero School games, My Day schedule and timer
- `js/calm.js`: Chill Cave, Talk board, Stories
- `js/grownups.js`: coaching guide, progress, family voices and photos, settings

Add a recorded song: put the MP3 in `assets/songs/`, then add a line to `tracks` in `js/words.js`:
`{ name: 'Ready Set Go', file: 'ready.mp3', pic: 'car', c: '#2f9e6e', bpm: 75, words: [['go','car'],['more','cookie'],['up','⬆️']] }`

After changing files, bump `V` in `sw.js`.
