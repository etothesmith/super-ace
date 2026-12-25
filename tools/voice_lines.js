/* Lists every line the app can speak (run: node tools/voice_lines.js). Used to make the voice pack in assets/voice. */
const fs = require('fs'), path = require('path'); global.SA = { screens: {} };
eval(fs.readFileSync(path.join(__dirname, '../js/words.js'), 'utf8')); const W = SA.W;
const sch = fs.readFileSync(path.join(__dirname, '../js/school.js'), 'utf8'), pick = n => eval('(' + sch.match(new RegExp('const ' + n + ' = (\\[[\\s\\S]*?\\]);'))[1] + ')');
const ABC = pick('ABC'), MOVES = pick('MOVES'), COL = eval(sch.match(/const COL = (\[\[[\s\S]*?\]\]);/)[1]), DAY = pick('DAY'), TH = eval(sch.match(/const TH = (\[[^\]]*\]);/)[1]);
const NAMES = ['Rex', 'Spike', 'Chomp', 'Bolt', 'Max', 'Scout', 'Shadow', 'Ziggy', 'Boots', 'Zoom', 'Hopper', 'Cotton'];
const PET = ['eat', 'drink', 'ball', 'dance', 'bath', 'hug', 'jump', 'sleep'], NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const LVW = W.levels.flatMap(l => l.type === 'word' ? l.turns.map(t => t[0]) : l.type === 'pick' ? l.turns.flat().map(t => t[0]) : l.type === 'two' ? l.turns.map(t => t[0] + ' ' + t[1]) : []);
const words = [...W.sounds.map(x => x.s), ...W.board.map(b => b[0]), ...W.go.map(g => g.w), ...W.beats.map(([a, b, , s]) => a + (s || a === b ? ' ' : '') + b), ...W.songs.flatMap(s => s.lines.map(l => l[1])), ...W.stories.flatMap(s => s.pages.flatMap(p => p.pick ? p.pick.map(c => c[0]) : [p.w])), ...LVW, ...PET, ...NUM, ...TH, ...COL.map(c => c[0]), ...ABC.map(a => a[1]), ...DAY.map(d => d[0]), ...NAMES, 'First', 'Then', 'wants', 'Find', 'Hi', 'minute', 'minutes', 'fifteen'];
const hj = fs.readFileSync(path.join(__dirname, '../js/hero.js'), 'utf8'), CARDS = eval(hj.match(/SA\.CARDS = (\[[\s\S]*?\n  \]);/)[1]);
words.push(...CARDS.flatMap(c => c[2].map(x => x[0])), 'clap', 'sing', 'yay', 'eleven', 'twelve', 'thirteen', 'fourteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'line', 'wave', 'zigzag', 'house', 'crown', 'pink', 'peach', 'gray');
const letters = ABC.map(a => a[0]);
const phrases = [...W.sounds.flatMap(x => [x.lead + ' ' + x.s + '!', 'Yay! ' + x.s + '!']), 'Copy the sound! Any sound is great.', 'Your turn!', 'I heard you! Great sound!', ...W.levels.map(l => l.say), ...W.levels.flatMap(l => l.type === 'word' ? l.turns.map(t => t[2] + '...') : []), 'Make a long sound!', 'Make two sounds!', 'Make three sounds!', 'Mission complete! You are a hero!', 'Woo!', 'La la la!', 'Hi, Ace!', 'Hi! I am Super Ace!', 'Breathe in', 'And out', 'Ready, set, go!', 'Pick a name!', 'Make a sound. Any sound! Ace flies.', 'Every sound turns on a light!', 'You lit up the whole city!', 'Say something! Boom Bot says it back.', "Let's count!", 'Find two the same', 'Time is up. All done!', 'First is done. Now,', ...W.go.map(g => g.lead + '...'), ...W.songs.flatMap(s => s.lines.map(l => l[0])), ...MOVES.map(m => m[2]), ...TH.map(t => 'Find the ' + t)];
const gd = fs.readFileSync(path.join(__dirname, '../js/guide.js'), 'utf8');
const guide = [...Object.values(eval('(' + gd.match(/const DESC = (\{[\s\S]*?\n  \});/)[1] + ')')), ...[...gd.matchAll(/(?:const (?:ASK|PICK|REMIND) = |say: |SA\.say\()'([^']+)'/g)].map(m => m[1]), "Hi! I'm Super Ace! Let me show you what every button does!"];
phrases.push(...guide);
const bm = fs.readFileSync(path.join(__dirname, '../js/beatmaker.js'), 'utf8');
phrases.push(...[...bm.matchAll(/\['[^']+', '([A-Z][^']+)', '[^']+', '[^']+', \d+/g)].map(m => m[1] + '!'));   // one-tap Ready beats
words.push(...Object.keys(eval('(' + gd.match(/const PIC = (\{[\s\S]*?\});/)[1] + ')')).filter(k => /[a-z]/i.test(k)));   // picture buttons say their name
const stories = W.stories.flatMap(s => s.pages.flatMap(p => [p.t, ...(p.pick || []).map(c => c[2])]));
const key = w => String(w).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replace(/ +/g, ' ');
const seen = new Set(), out = { words: [], letters: [], phrases: [], stories: [] };
for (const [g, l] of [['words', words], ['phrases', phrases], ['stories', stories]]) for (const t of l) { const k = key(t); if (k && !seen.has(k)) { seen.add(k); out[g].push(t); } }
out.letters = letters.filter(l => !seen.has(key(l)));
if (require.main === module) { fs.writeFileSync(path.join(__dirname, 'lines.json'), JSON.stringify(out, null, 1)); console.log(Object.entries(out).map(([k, v]) => k + ' ' + v.length).join(', ')); }
