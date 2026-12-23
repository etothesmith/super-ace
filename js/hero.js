/* Ace moves: mouth shapes while he talks, tricks for "you did it", and games that use them. Frames: assets/ace/*.webp */
(function () {
  const { $, $$, wait, snd: S, mic: M } = SA; const src = p => `assets/ace/${p}.webp`, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOUTH = ['rest', 'talk', 'ahh', 'mmm', 'ooh'], at = i => (i.getAttribute('src') || '').match(/ace\/(\w+)\.webp/)?.[1];
  const ALL = ['rest', 'talk', 'ahh', 'mmm', 'ooh', 'blink', 'proud', 'hug', 'walk1', 'walk2', 'jump', 'land', 'dance_l', 'dance_r', 'clap', 'point']; const kept = ALL.map(p => { const i = new Image(); i.src = src(p); return i; });          // kept ready, so frames never blink
  SA.TRICKS = {
    jump: [['blink', 150], ['jump', 420], ['blink', 130], ['jump', 420], ['cheer', 500]], dance: [['dance_l', 330], ['dance_r', 330], ['dance_l', 330], ['dance_r', 330], ['cheer', 450]], clap: [['clap', 170], ['cheer', 150], ['clap', 170], ['cheer', 150], ['clap', 170], ['cheer', 400]],
    walk: [['walk1', 210], ['walk2', 210], ['walk1', 210], ['walk2', 210], ['walk1', 210], ['walk2', 210]], boom: [['jump', 480], ['land', 1300]], hug: [['hug', 1700]], up: [['blink', 180], ['fly', 1700]], proud: [['proud', 1500]], hi: [['wave', 500], ['rest', 180], ['wave', 900]], sleep: [['blink', 900], ['calm', 1500]], point: [['point', 1300]], sing: [['sing', 500], ['ahh', 260], ['sing', 700]]
  };
  /* play a trick on an <img class="ace">, then rest */
  SA.trick = async (img, name, end = 'rest') => { if (!img) return; const my = img._t = (img._t || 0) + 1, q = SA.TRICKS[name] || SA.TRICKS.clap; for (const [p, ms] of still ? [q[q.length - 1]] : q) { if (img._t !== my || !img.isConnected) return; img.src = src(p); await wait(ms); } if (img._t === my && img.isConnected) img.src = src(end); };
  SA.pose = (img, p) => { if (!img) return; if (p === 'cheer') return SA.trick(img, SA.rand(['clap', 'jump', 'dance']), 'cheer'); img._t = (img._t || 0) + 1; img.src = src(p === 'wave' ? 'rest' : p); };

  /* ---------- his mouth follows the words: lips together for m, b, p; round for o, u, w; wide for a ---------- */
  const shapes = t => { const o = []; for (const c of String(t).toLowerCase()) o.push(/[mbp]/.test(c) ? 'mmm' : /[ouwq]/.test(c) ? 'ooh' : c === 'a' ? 'ahh' : /[eiyr]/.test(c) ? 'talk' : /[ .,!?]/.test(c) ? 'rest' : null); return o.map((x, i) => x || o[i - 1] || 'talk'); };
  let talk = null; const say0 = SA.say;
  SA.say = (text, o) => { const me = talk = { q: shapes(text), t: performance.now() + 60, ms: Math.max(300, String(text).length * 68 / (SA.set.rate || 1)) }; return say0(text, o).then(r => { if (talk === me) { talk = null; paint('rest'); } return r; }); };
  const paint = p => document.querySelectorAll('img.ace').forEach(i => { if (MOUTH.includes(at(i)) && !i.dataset.hold && at(i) !== p) i.src = src(p); });
  if (!still) setInterval(() => { if (!talk) return; const k = (performance.now() - talk.t) / talk.ms; if (k < 0) return; paint(k > 1.15 ? 'rest' : talk.q[Math.min(talk.q.length - 1, Math.floor(k * talk.q.length))]); }, 90);

  /* ---------- Mouth Moves: a big face to copy ---------- */
  const MV = [['ahh', 'ahh', 'Open wide. Ahh!', 'a'], ['mmm', 'mmm', 'Lips together. Mmm!', 'm'], ['ooh', 'ooh', 'Round lips. Ooh!', 'u'], ['eee', 'talk', 'Big smile. Eee!', 'e'], ['ahh', 'ahh', 'Open wide. Ahh!', 'a'], ['puh', 'mmm', 'Pop your lips. Puh!', 'o']];
  SA.screens.mouth = { name: 'Mouth Moves', back: 'power', open(el) {
    let i = 0, tk = 0, off = () => {}; el.innerHTML = `<div class="stage mouthy"><button class="face" aria-label="Show me again">${SA.ace('rest')}</button><b class="mw"></b><p class="heard" role="status"></p><div class="nav"><button class="prev" aria-label="Back">${SA.ic('prev')}</button><button class="next" aria-label="Next">${SA.ic('next')}</button></div></div>`;
    const img = $('.ace', el), cap = t => { $('.heard', el).textContent = t; }, show = p => { img.dataset.hold = 1; img.src = src(p); };
    async function go() { const my = ++tk, [w, p, line, v] = MV[i], ok = () => my === tk && el.isConnected; off(); cap(''); $('.mw', el).textContent = w; $('.face', el).classList.remove('yes'); show('rest'); await wait(300); if (!ok()) return; show(p); if (!await SA.say(line) || !ok()) return;
      show('rest'); await wait(250); show(p); S.vox(0, 57, .4, .9, v === 'u' ? 'u' : v); M.mute(1.2); await wait(1200); if (!ok()) return; cap('Now you!'); let n = 0;
      off = M.listen(async e => { if (e.type !== 'sound' || !ok()) return; off(); SA.count('sounds', w); $('.face', el).classList.add('yes'); cap('I heard you!'); S.yay(); SA.sparkleOn($('.face', el), 16); delete img.dataset.hold; await SA.trick(img, 'clap'); if (ok()) { i = (i + 1) % MV.length; go(); } });
      const again = async () => { await wait(SA.set.wait * 1300); if (!ok() || ++n > 3) return; S.vox(0, 57, .35, .8, v); M.mute(1); show('rest'); await wait(180); show(p); again(); }; again(); }
    const mv = d => { i = (i + d + MV.length) % MV.length; go(); }; $('.next', el).onclick = () => mv(1); $('.prev', el).onclick = () => mv(-1); $('.face', el).onclick = go; SA.onStar = () => MV[i][0]; const b = SA.voiceBar(el, 'My turn'); go(); return () => { tk++; off(); b(); SA.onStar = null; };
  } };

  /* ---------- What Can Ace Do? Say the move and he does it ---------- */
  const DO = [['jump', 'jump', '⬆️'], ['dance', 'dance', '🕺🏾'], ['hug', 'hug', '🤗'], ['up', 'up', '🚀'], ['boom', 'boom', '💥'], ['go', 'walk', '🏃🏾'], ['hi', 'hi', '👋🏾'], ['sleep', 'sleep', '😴'], ['clap', 'clap', '👏🏾'], ['yay', 'jump', '🎉'], ['stop', 'proud', '✋🏾'], ['sing', 'sing', '🎤']];
  SA.screens.does = { name: 'What Can Ace Do?', back: 'power', open(el) {
    let off = () => {}, live = true, idle; el.innerHTML = `<div class="stage does"><div class="doer">${SA.ace('rest')}</div><p class="heard" role="status"></p><div class="dos">${DO.map((d, i) => `<button data-i="${i}"><span class="emo">${d[2]}</span><b>${d[0]}</b></button>`).join('')}</div></div>`; SA.checkPill($('.stage', el), true);
    const img = $('.ace', el), cap = t => { $('.heard', el).textContent = t; }, FXT = { boom: () => { S.kick(S.now() + .5, .8); S.sub(S.now() + .5, 33, .6, 1.2); }, up: () => S.whoosh(0), clap: () => [0, .34, .68].forEach(d => S.clap(S.now() + d)), dance: () => [0, .33, .66, .99].forEach((d, i) => i % 2 ? S.clap(S.now() + d) : S.kick(S.now() + d, .5)) };
    const run = async (i, how) => { const d = DO[i]; clearTimeout(idle); $$('.dos button', el).forEach((b, k) => b.classList.toggle('on', k === i)); cap(how ? `You said ${d[0]}!` : ''); if (how) { S.yay(); SA.sparkleOn(img, 18); } (FXT[d[0]] || (() => S.bell(0, 72)))(); SA.trick(img, d[1]); await SA.say(d[0] + '!'); nudge(); };
    const nudge = () => { clearTimeout(idle); idle = setTimeout(async () => { if (!live || M.active || SA.ear.busy) return nudge(); const i = Math.floor(Math.random() * DO.length), b = $$('.dos button', el)[i]; b.classList.add('ask'); SA.trick(img, 'point'); await SA.say(DO[i][0] + '?'); setTimeout(() => b.classList.remove('ask'), 2500); nudge(); }, SA.set.wait * 1700); };
    /* listen for any of the words, two rounds of six so the check stays quick */
    const words = DO.map(d => d[0]); off = SA.turn(words, (k, w, o) => { if (k === 'tap') return; if (k === 'sound') { cap(o ? `I heard "${o}"!` : 'I heard you!'); S.bell(0, 72, .1); return; } run(words.indexOf(w), true); }, true);
    $$('.dos button', el).forEach((b, i) => b.onclick = () => { SA.count('taps', DO[i][0]); run(i); }); img.parentElement.onclick = () => SA.trick(img, SA.rand(Object.keys(SA.TRICKS))); SA.onStar = () => { const b = $('.dos .on', el); return b ? DO[+b.dataset.i][0] : 'go'; };
    const b = SA.voiceBar(el, 'Surprise'); const s = M.listen(e => e.tap && e.type === 'sound' && run(Math.floor(Math.random() * DO.length))); SA.say('What can Ace do?').then(nudge); return () => { live = false; clearTimeout(idle); off(); s(); b(); SA.onStar = null; };
  } };

  /* ---------- Hero Dance: a beat, colored lights (slow, never flashing), and a move for every sound he makes ---------- */
  SA.screens.party = { name: 'Hero Dance', back: 'power', open(el) {
    el.innerHTML = `<div class="stage party"><div class="floor">${'<i></i>'.repeat(12)}</div><div class="doer">${SA.ace('dance_l')}</div><div class="chips sm"><button data-b="76">Slow</button><button data-b="96" class="on">Dance</button><button data-b="120">Fast</button></div></div>`;
    const img = $('.ace', el), F = $$('.floor i', el), C = ['#5fd3c4', '#f7c04a', '#ff8a65', '#7fb4ff', '#b58be0', '#8fd16f']; let busy = 0, n = 0; SA.say('Hero dance party!'); M.mute(1.6);
    const K = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], B = [36, 0, 0, 0, 0, 0, 36, 0, 0, 0, 41, 0, 0, 39, 0, 0], T = [72, 0, 0, 75, 0, 0, 79, 0, 0, 0, 75, 0, 72, 0, 70, 0];
    const clk = S.clock(96, (i, t) => { const s = i % 16; if (K[s]) S.kick(t, .4); if (s === 4 || s === 12) S.clap(t, .16); if (i % 2 === 0) S.hat(t, .04); if (B[s]) S.sub(t, B[s], .22, .4); if (T[s] && i % 64 > 31) S.pluck(t, T[s], .06); if (i % 4 === 0) S.at(t, () => { if (!el.isConnected) return; n++; if (!busy) { img._t = (img._t || 0) + 1; img.src = src(n % 2 ? 'dance_l' : 'dance_r'); } if (n % 2) F.forEach((f, k) => f.style.background = C[(k + (n >> 1)) % 6]); }); });
    const MOVES = ['jump', 'boom', 'clap', 'proud', 'hi', 'up', 'point', 'sing', 'hug']; const move = async () => { if (busy) return; busy = 1; SA.sparkleOn(img, 14); await SA.trick(img, SA.rand(MOVES), 'dance_l'); busy = 0; };
    const off = M.listen(e => e.type === 'sound' && move()); $('.doer', el).onclick = move; $$('[data-b]', el).forEach(b => b.onclick = () => { clk.bpm(+b.dataset.b); $$('[data-b]', el).forEach(x => x.classList.toggle('on', x === b)); }); const b = SA.voiceBar(el, 'Move!'); return () => { clk.stop(); off(); b(); };
  } };

  /* ---------- Word Cards: see it, hear it, say it ---------- */
  SA.CARDS = [
    ['Animals', '🐶', [['dog', 'dog'], ['cat', '🐱'], ['cow', '🐮'], ['pig', '🐷'], ['duck', 'duck'], ['horse', '🐴'], ['sheep', '🐑'], ['fish', 'fish'], ['bird', '🐦'], ['bee', '🐝'], ['frog', '🐸'], ['goat', '🐐']]],
    ['Zoo', '🦁', [['lion', '🦁'], ['bear', '🐻'], ['monkey', '🐵'], ['zebra', '🦓'], ['elephant', '🐘'], ['octopus', '🐙'], ['dino', 'pet:dino:wave'], ['puppy', 'pet:pup:wave']]],
    ['Food', '🍎', [['apple', 'apple'], ['banana', '🍌'], ['cookie', 'cookie'], ['pizza', '🍕'], ['egg', '🥚'], ['milk', '🥛'], ['cheese', '🧀'], ['grapes', '🍇'], ['chicken', '🍗'], ['juice', '🧃'], ['water', 'water'], ['orange', '🍊']]],
    ['My Body', '🖐🏾', [['hand', '✋🏾'], ['foot', '🦶🏾'], ['eye', '👁️'], ['ear', '👂🏾'], ['nose', '👃🏾'], ['mouth', '👄'], ['arm', '💪🏾'], ['leg', '🦵🏾'], ['head', '👦🏾'], ['tummy', '👕']]],
    ['Things That Go', '🚗', [['car', 'car'], ['bus', 'bus'], ['train', 'train'], ['truck', 'truck'], ['bike', '🚲'], ['boat', '⛵'], ['plane', '✈️'], ['rocket', '🚀'], ['van', '🚐']]],
    ['At Home', '🏠', [['bed', '🛏️'], ['chair', '🪑'], ['door', '🚪'], ['light', 'light'], ['book', '📖'], ['phone', '📱'], ['spoon', '🥄'], ['key', '🔑'], ['bath', '🛁'], ['box', 'box']]],
    ['Toys', '🧸', [['ball', 'ball'], ['drum', 'drum'], ['teddy', '🧸'], ['kite', '🪁'], ['blocks', '🧱'], ['robot', 'bot'], ['bubbles', 'bubbles'], ['yo-yo', '🪀']]],
    ['Outside', '🌳', [['sun', '☀️'], ['moon', '🌙'], ['star', '⭐'], ['rain', '🌧️'], ['snow', '❄️'], ['tree', '🌳'], ['flower', '🌸']]],
    ['Clothes', '👟', [['shoe', 'shoe'], ['hat', 'hat'], ['shirt', '👕'], ['pants', '👖'], ['socks', '🧦'], ['boots', '🥾']]],
    ['People', '👨🏾‍👩🏾‍👦🏾', [['mom', '👩🏾'], ['dad', '👨🏾'], ['baby', '👶🏾'], ['friend', '🧒🏾'], ['doctor', '👩🏾‍⚕️'], ['queen', '👸🏾']]],
    ['Doing', '🏃🏾', [['run', '🏃🏾'], ['walk', '🚶🏾'], ['jump', '#a:jump'], ['clap', '#a:clap'], ['dance', '#a:dance_l'], ['hug', '#a:hug'], ['wave', 'wave'], ['sing', 'sing'], ['fly', 'fly'], ['sit', 'calm'], ['kick', '⚽'], ['throw', '🏀'], ['eat', '😋'], ['drink', '🥤'], ['sleep', '😴']]],
    ['Feelings', '😊', [['happy', '😀'], ['sad', '😢'], ['mad', '😠'], ['scared', '😨'], ['tired', '😴'], ['silly', '🤪'], ['calm', 'calm'], ['hurt', '🤕']]],
    ['Shapes', '🔺', [['circle', '🔵'], ['square', '🟦'], ['triangle', '🔺'], ['star', '⭐'], ['heart', '❤️']]]
  ];
  const cpic = p => p.startsWith('#a:') ? SA.ace(p.slice(3)) : SA.pic(p);
  SA.screens.cards = { name: 'Word Cards', back: 'school', open(el) {
    el.innerHTML = `<div class="menu cardm">${SA.CARDS.map((c, i) => `<button class="tile" data-go="deck:${i}" style="--c:${['#2f9e6e', '#c98a12', '#b5482a', '#4a6fc4', '#1f8f9c', '#8a5a33', '#8a4a8f'][i % 7]}"><span class="emo">${c[1]}</span><b>${c[0]}</b></button>`).join('')}</div>`; SA.say('Pick some cards!');
  } };
  SA.screens.deck = { name: 'Word Cards', back: 'cards', open(el, n) {
    const [name, , L] = SA.CARDS[n]; let i = 0, tk = 0, off = () => {}; $('#title').textContent = name; el.innerHTML = `<div class="stage lets deck"><button class="lcard"></button><p class="heard" role="status"></p><div class="nav"><button class="prev" aria-label="Last card">${SA.ic('prev')}</button><button class="next" aria-label="Next card">${SA.ic('next')}</button></div></div>`; SA.checkPill($('.stage', el), true); const c = $('.lcard', el), cap = t => { $('.heard', el).textContent = t; };
    async function show() { const my = ++tk, [w, p] = L[i], ok = () => my === tk && el.isConnected; off(); cap(''); c.classList.remove('yes'); c.innerHTML = `${cpic(p)}<b>${w}</b>`; S.pluck(0, 60 + i % 12, .15); if (!await SA.say(w + '!') || !ok()) return; let miss = 0;
      off = SA.turn([w], async (k, x, o) => { if (k === 'tap' || !ok()) return; if (k === 'sound') { cap(o ? `I heard "${o}". Say ${w}!` : `I heard you! Say ${w}!`); if (++miss < 3) SA.say(w + '!'); return; } off(); c.classList.add('yes'); cap(k === 'word' ? `You said ${w}!` : 'So close! Great try!'); S.yay(); SA.sparkleOn(c, 20); await wait(1900); if (ok()) mv(1); }, true); }
    const mv = d => { i = (i + d + L.length) % L.length; show(); }; c.onclick = () => { SA.count('taps', L[i][0]); SA.say(L[i][0] + '!'); }; $('.next', el).onclick = () => mv(1); $('.prev', el).onclick = () => mv(-1); SA.onStar = () => L[i][0]; const b = SA.voiceBar(el, 'Tap'); show(); return () => { tk++; off(); b(); SA.onStar = null; };
  } };

  /* ---------- letters and numbers to find ---------- */
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  SA.NUM = NUM; const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  /* one question, 2 to 4 answers. A different pick only says its own name; then the right one glows. Gets harder slowly. */
  const quiz = (el, make) => {
    let good = 0, tk = 0; el.innerHTML = `<div class="stage pick quiz"><div class="ask">${SA.ace('rest')}<button class="askb"></button></div><div class="opts"></div></div>`; const op = $('.opts', el), ab = $('.askb', el), img = $('.ask .ace', el); let q;
    const say = async () => { for (const s of q.say) if (!await SA.say(s)) return; };
    const next = async () => { const my = ++tk; q = make(good); let tries = 0; const all = shuf([q.a, ...q.o]); ab.innerHTML = q.show; op.className = 'opts n' + all.length; op.innerHTML = all.map(x => `<button aria-label="${q.name(x)}">${q.raw ? q.draw(x) : `<b class="big">${q.draw ? q.draw(x) : x}</b>`}</button>`).join(''); const B = $$('button', op);
      B.forEach((b, i) => b.onclick = async () => { if (my !== tk) return; SA.count('taps', q.name(all[i])); if (all[i] === q.a) { tk++; b.classList.add('yes'); B.forEach(o => o !== b && o.classList.add('dim')); S.yay(); SA.sparkleOn(b); if (!tries) good++; const h = $('.hole', ab); if (h) h.textContent = q.a; SA.trick(img, SA.rand(['clap', 'jump', 'dance', 'proud'])); await SA.say(q.name(q.a) + '!'); await wait(1300); if (el.isConnected) next(); } else { S.pop(0, -2); if (++tries) B[all.indexOf(q.a)].classList.add('glowh'); await SA.say(q.name(all[i])); if (my === tk) { await wait(250); if (my === tk) say(); } } });
      await wait(350); if (my === tk) say(); };
    ab.onclick = say; SA.onStar = () => q.name(q.a); next(); return () => { tk++; SA.onStar = null; };
  };
  SA.quiz = quiz;
  const cnt = g => g < 3 ? 1 : g < 9 ? 2 : 3, near = (n, lo, hi, k) => shuf(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(x => x !== n && Math.abs(x - n) <= 6)).slice(0, k), top = g => Math.min(20, 5 + Math.floor(g / 2) * 2);
  SA.screens.findabc = { name: 'Letter Power', back: 'school', open: el => quiz(el, g => { const a = SA.rand(ABC); return { a, o: shuf(ABC.filter(x => x !== a)).slice(0, cnt(g)), say: ['Find the letter', a], show: `${SA.ic('play')}<b>${g < 6 ? a : '?'}</b>`, name: x => x }; }) };
  SA.screens.little = { name: 'Big and Little', back: 'school', open: el => quiz(el, g => { const a = SA.rand(ABC); return { a, o: shuf(ABC.filter(x => x !== a && !'BDPQIL'.includes(x))).slice(0, cnt(g)), say: ['Find the little letter', a], show: `${SA.ic('play')}<b>${a}</b>`, draw: x => x.toLowerCase(), name: x => x }; }) };
  SA.screens.findnum = { name: 'Number Power', back: 'school', open: el => quiz(el, g => { const a = R(1, top(g)); return { a, o: near(a, 1, top(g), cnt(g)), say: ['Find the number', NUM[a]], show: `${SA.ic('play')}<b>${g < 6 ? a : '?'}</b>`, name: x => NUM[x] }; }) };
  SA.screens.howmany = { name: 'How Many?', back: 'school', open: el => quiz(el, g => { const a = R(1, Math.min(12, top(g))), o = SA.rand(['ball', 'car', 'cookie', 'apple', 'duck', 'fish', 'bus', 'hat']); return { a, o: near(a, 1, 12, cnt(g)), say: ['How many?'], show: `<span class="pile">${SA.obj(o).repeat(a)}</span>`, name: x => NUM[x] }; }) };
  SA.screens.nextup = { name: 'What Comes Next?', back: 'school', open: el => quiz(el, g => { if (g % 2) { const s = R(0, 22); return { a: ABC[s + 3], o: shuf(ABC.filter((x, i) => i < s || i > s + 3)).slice(0, cnt(g)), say: [ABC[s], ABC[s + 1], ABC[s + 2], 'What comes next?'], show: `<span class="seq">${ABC.slice(s, s + 3).join(' ')} <i class="hole">?</i></span>`, name: x => x }; } const s = R(1, Math.max(1, top(g) - 3)); return { a: s + 3, o: near(s + 3, 1, 20, 9).filter(x => x < s || x > s + 3).slice(0, cnt(g)), say: [NUM[s], NUM[s + 1], NUM[s + 2], 'What comes next?'], show: `<span class="seq">${s} ${s + 1} ${s + 2} <i class="hole">?</i></span>`, name: x => NUM[x] }; }) };
})();
