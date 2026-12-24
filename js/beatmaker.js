/* Beat Maker: pads, loops, a two-bar beat grid and keys, with sound kits, moods, echo and saved beats */
(function () {
  const { $, $$, snd: S, mic: M } = SA;
  const C = ['#ff8a65', '#f7c04a', '#8fd16f', '#5fd3c4', '#7fb4ff', '#ffb0c8', '#fff8e6'];
  /* every mood is a five-note scale, so nothing he plays can sound wrong */
  const MOODS = { Night: [33, [0, 3, 5, 7, 10]], Sunny: [36, [0, 2, 4, 7, 9]], Space: [38, [0, 2, 6, 7, 11]], Deep: [28, [0, 3, 5, 7, 10]], Happy: [36, [0, 2, 4, 7, 9]], Hero: [31, [0, 2, 4, 7, 10]], Spooky: [33, [0, 1, 5, 7, 8]], Dreamy: [34, [0, 4, 5, 7, 11]] };
  let mood = 'Night', kit = 'Trap';
  const nt = (i, oct = 0) => { const [r, sc] = MOODS[mood], n = ((i % 5) + 5) % 5; return r + sc[n] + 12 * (oct + Math.floor(i / 5)); };
  const BL = [0, 0, 1, 0, 3, 3, 2, 1, 0, 0, 1, 0, 4, 3, 2, 3], MEL = [0, 2, 3, 4, 5, 4, 3, 2, 0, 3, 5, 7, 5, 4, 2, 1];
  /* six sounds per kit: [name, play(time, step)] */
  const KITS = {
    Trap: [['Boom', t => S.kick(t, .7)], ['Clap', t => S.clap(t, .4)], ['Tick', t => S.hat(t, .13)], ['Bass', (t, i) => S.sub(t, nt(BL[i]), .6, .5)], ['Bell', (t, i) => S.bell(t, nt(MEL[i], 3), .2)], ['Ooh', (t, i) => S.vox(t, nt(MEL[i], 2), .5, .3, 'o')]],
    'Old school': [['Kick', t => { S.kick(t, .7); S.click(t, .15); }], ['Snare', t => S.snare(t, .6)], ['Shaker', t => S.shake(t, .2)], ['Bass', (t, i) => S.pluck(t, nt(BL[i], 1), .35)], ['Keys', (t, i) => { S.pluck(t, nt(MEL[i], 3), .16); S.pluck(t, nt(MEL[i] + 2, 3), .12); }], ['Hey', (t, i) => S.vox(t, nt(MEL[i], 2), .6, .16, 'e')]],
    Robot: [['Thud', t => S.tom(t, 36, .8)], ['Zap', t => S.blip(t, 88, .14, .12, -30)], ['Bip', t => S.blip(t, 96, .06, .03)], ['Buzz', (t, i) => S.blip(t, nt(BL[i], 1), .16, .22)], ['Beep', (t, i) => S.blip(t, nt(MEL[i], 3), .1, .14)], ['Boop', (t, i) => S.blip(t, nt(MEL[i], 2), .13, .2, 7)]],
    Splash: [['Plunk', t => S.drop(t, 48, .7)], ['Splash', t => { S.shake(t, .3); S.drop(t, 80, .1); }], ['Drip', t => S.drop(t, 91, .12)], ['Deep', (t, i) => S.sub(t, nt(BL[i]), .5, .6)], ['Drop', (t, i) => S.drop(t, nt(MEL[i], 3), .28)], ['Whale', (t, i) => S.vox(t, nt(MEL[i], 1), .55, .6, 'u')]],
    Jungle: [['Drum', t => S.tom(t, 40, .8)], ['Tap', t => S.tom(t, 57, .5)], ['Shake', t => S.shake(t, .22)], ['Log', (t, i) => S.tom(t, nt(BL[i], 1), .6)], ['Wood', (t, i) => S.wood(t, nt(MEL[i], 3), .4)], ['Call', (t, i) => S.vox(t, nt(MEL[i], 2), .5, .25, 'a')]],
    Rock: [['Kick', t => S.kick(t, .85)], ['Snare', t => { S.snare(t, .7); S.clap(t, .15); }], ['Cymbal', t => S.hat(t, .16, true)], ['Bass', (t, i) => S.blip(t, nt(BL[i], 1), .2, .22)], ['Guitar', (t, i) => { S.pluck(t, nt(BL[i], 2), .26); S.pluck(t, nt(BL[i] + 3, 2), .22); }], ['Yeah', (t, i) => S.vox(t, nt(MEL[i], 2), .6, .22, 'e')]],
    Disco: [['Thump', t => S.kick(t, .7)], ['Clap', t => { S.clap(t, .35); S.clap(t + .02, .2); }], ['Ts', t => S.hat(t, .14, true)], ['Funk', (t, i) => S.pluck(t, nt(BL[i], 1), .4)], ['Strings', (t, i) => S.vox(t, nt(MEL[i], 3), .35, .4, 'o')], ['Woo', (t, i) => S.vox(t, nt(MEL[i] + 2, 3), .45, .25, 'u')]],
    Dino: [['Stomp', t => { S.tom(t, 30, 1); S.kick(t, .5); }], ['Crunch', t => { S.snare(t, .4); S.wood(t, 60, .2); }], ['Tail', t => S.shake(t, .25)], ['Rumble', (t, i) => S.sub(t, nt(BL[i]), .7, .6, -5)], ['Roar', (t, i) => S.vox(t, nt(MEL[i], 1), .55, .45, 'a')], ['Egg', (t, i) => S.wood(t, nt(MEL[i], 3), .35)]],
    Rocket: [['Launch', t => { S.kick(t, .7); S.whoosh(t); }], ['Laser', t => S.blip(t, 90, .14, .18, -40)], ['Star', t => S.bell(t, 100, .07)], ['Orbit', (t, i) => S.sub(t, nt(BL[i]), .5, .4, 3)], ['Beep', (t, i) => S.blip(t, nt(MEL[i], 3), .12, .1)], ['Alien', (t, i) => S.vox(t, nt(MEL[i], 2), .4, .35, 'u')]],
    'Toy box': [['Boing', t => S.drop(t, 55, .6)], ['Tap', t => S.wood(t, 78, .35)], ['Jingle', t => { S.bell(t, 98, .06); S.shake(t, .1); }], ['Plonk', (t, i) => S.pluck(t, nt(BL[i], 1), .3)], ['Music box', (t, i) => S.bell(t, nt(MEL[i], 4), .16)], ['Squeak', (t, i) => S.blip(t, nt(MEL[i], 4), .08, .08, 12)]]
  };
  const E = '................', two = a => a.length === 8 ? a + a : a;
  const PRE = { Trap: ['1..1..1.', '....1...', '11111111', '1..1....', '1...1.1.', E, E], Bounce: ['1.1..1..1.1..11.', '..1...1.', '1.1.1.1.', '1....1..', '..1..1..', '1.......', E], March: ['1.1.1.1.', '..1...1.', '.1.1.1.1', '1...1...', '1.1.1...1.1.1.1.', E, E], Chill: ['1.......', '....1...', '1.1.1.1.', '1...1...', '1..1..1...1..1..', '......1.', E],
    Rock: ['1...1.1.', '..1...1.', '1.1.1.1.', '1.1.1.1.', '1...1...', '......1.', E], Disco: ['1.1.1.1.', '..1...1.', '.1.1.1.1', '1.11.1.1', '1...1...1.1.1...', '1.......', E],
    'Hip-hop': ['1..1..1.1.......', '....1...', '1.1.1.1.', '1..1.1..', '...1...1', E, E], Island: ['....1...', '..1...1.', '.1.1.1.1', '1..1..1.', '.1...1..', E, E],
    Stomp: ['1.1.1.1.', '...1...1', '1.......', '1...1...', E, '1.......', E] };
  const grid = p => p.map(r => [...two(r)].map(c => +(c === '1')));
  /* loops: big buttons that join in and always fit together */
  const on = (p, s) => p[s % p.length] === '1';
  const LOOPS = [
    ['Drums', (s, t) => { if (on('1..1..1.', s)) KITS[kit][0][1](t, s % 16); }], ['Claps', (s, t) => { if (on('....1...', s)) KITS[kit][1][1](t, s % 16); }], ['Ticks', (s, t) => KITS[kit][2][1](t, s % 16)],
    ['Bass', (s, t) => { if (on('1..1.1..', s)) KITS[kit][3][1](t, s % 16); }], ['Tune', (s, t) => { if (on('1.11.1.1', s)) KITS[kit][4][1](t, s % 16); }], ['Voices', (s, t) => { if (s % 8 === 0) { S.vox(t, nt(BL[s % 16], 2), .28, 1.6, 'o'); S.vox(t, nt(BL[s % 16] + 2, 2), .22, 1.6, 'a'); } }],
    ['Sparkle', (s, t) => { if (on('.1.1..11', s)) S.bell(t, nt(MEL[(s * 3) % 16] + 5, 3), .07); }], ['Wobble', (s, t) => { if (s % 4 === 2) S.blip(t, nt(BL[s % 16], 1), .1, .3, 5); }],
    ['Stomps', (s, t) => { if (on('1.......1...1...', s)) S.tom(t, 33, .8); }], ['Bongos', (s, t) => { if (on('1.11..1.', s)) S.tom(t, s % 3 ? 60 : 52, .4); }],
    ['Siren', (s, t) => { if (s % 16 === 0) S.blip(t, nt(MEL[s % 16], 3), .06, 1.4, 12); }], ['Cheers', (s, t) => { if (s % 16 === 12) { S.clap(t, .25); S.clap(t + .07, .2); S.vox(t, nt(5, 2), .25, .5, 'e'); } }]
  ];
  /* ready-made beats: one tap plays a whole song (kit, mood, speed, grid, loops) */
  const READY = [['🦸', 'Hero March', 'Rock', 'Hero', 96, 'March', [6], 'hero_march'], ['⚡', 'Super Speed', 'Trap', 'Sunny', 132, 'Bounce', [2, 7], 'super_speed'], ['🤖', 'Robot Dance', 'Robot', 'Space', 108, 'Disco', [7], 'robot_dance'],
    ['🦖', 'Dino Stomp', 'Dino', 'Deep', 84, 'Stomp', [8], 'dino_stomp'], ['🚀', 'Space Trip', 'Rocket', 'Dreamy', 90, 'Chill', [6, 10], 'space_trip'], ['🌙', 'Night Patrol', 'Trap', 'Spooky', 80, 'Hip-hop', [3], 'night_patrol'],
    ['🪩', 'Party Time', 'Disco', 'Happy', 118, 'Disco', [11], 'party_time'], ['🌴', 'Island Fun', 'Jungle', 'Sunny', 92, 'Island', [9], 'island_fun'], ['🧸', 'Toy Parade', 'Toy box', 'Happy', 104, 'March', [], 'toy_parade'], ['☁️', 'Sleepy Cloud', 'Splash', 'Dreamy', 64, 'Chill', [5], 'sleepy_cloud']];
  const PIC = { Boom: '💥', Clap: '👏', Tick: '⏱️', Bass: '🎸', Bell: '🔔', Ooh: '😮', Kick: '🦵', Snare: '🥁', Shaker: '🪇', Keys: '🎹', Hey: '👋', Thud: '🪨', Zap: '⚡', Bip: '🔹', Buzz: '🐝', Beep: '🤖', Boop: '🔵',
    Plunk: '🪣', Splash: '💦', Drip: '💧', Deep: '🌊', Drop: '💧', Whale: '🐋', Drum: '🥁', Tap: '👆', Shake: '🪇', Log: '🪵', Wood: '🪵', Call: '📣', Cymbal: '🔆', Guitar: '🎸', Yeah: '🤘', Thump: '💥', Ts: '✨',
    Funk: '🕺', Strings: '🎻', Woo: '🙌', Stomp: '🦶', Crunch: '🦴', Tail: '🦎', Rumble: '🌋', Roar: '🦖', Egg: '🥚', Launch: '🚀', Laser: '🔫', Star: '⭐', Orbit: '🪐', Alien: '👽', Boing: '🦘', Jingle: '🔔', Plonk: '🎶', 'Music box': '🎁', Squeak: '🐭',
    Pop: '🫧', Zoom: '💨', Drums: '🥁', Claps: '👏', Ticks: '⏱️', Tune: '🎵', Voices: '🗣️', Sparkle: '✨', Wobble: '〰️', Stomps: '🦶', Bongos: '🪘', Siren: '🚨', Cheers: '🎉' };
  const pic = n => PIC[n] ? `<em class="pic">${PIC[n]}</em>` : '';
  SA.screens.beats = { name: 'Beat Maker', open(el) {
    const B = SA.set.beat || {}; kit = KITS[B.kit] ? B.kit : 'Trap'; mood = MOODS[B.mood] ? B.mood : 'Night'; let echo = !!B.echo, bpm = B.bpm || 80, G = grid(PRE.Trap), tab = 'pads', page = 0, clock, mine, inst = 'Bell'; const live = new Set();
    const keep = () => { SA.set.beat = { kit, mood, echo, bpm }; SA.save(); }; S.echo(echo);
    el.innerHTML = `<div class="stage beat"><div class="chips tabs">${[['ready', 'Ready'], ['pads', 'Pads'], ['loops', 'Loops'], ['grid', 'Grid'], ['keys', 'Keys'], ['opt', 'Sounds']].map(([k, n]) => `<button data-t="${k}">${n}</button>`).join('')}</div><div class="strip">${'<i></i>'.repeat(8)}</div><div class="view"></div><div class="ctl"><button class="slow" aria-label="Slower">🐢</button><button class="bigplay" aria-label="Play">${SA.ic('play')}</button><button class="fast" aria-label="Faster">🐇</button></div></div>`;
    const view = $('.view', el), strip = $$('.strip i', el), bp = $('.bigplay', el), row = k => k < 6 ? KITS[kit][k] : ['Me', t => mine && S.play(mine, 1, t, .9)];
    const glow = (e, c) => { if (c) e.style.setProperty('--c', c); e.classList.remove('hit'); e.getBoundingClientRect(); e.classList.add('hit'); };
    const toggle = want => {
      if (want === false || (clock && want !== true)) { clock && clock.stop(); clock = null; strip.forEach(x => x.classList.remove('on')); } else if (!clock) clock = S.clock(bpm, (s, t) => {
        const hasB = G.some(r => r.slice(8).some(Boolean)), i = hasB ? s % 16 : s % 8;
        if (live.size) live.forEach(k => LOOPS[k][1](s, t)); if (!live.size || tab === 'grid' || tab === 'ready') G.forEach((r, k) => { if (r[i]) row(k)[1](t, i); });
        S.at(t, () => { if (!clock) return; strip.forEach((x, k) => x.classList.toggle('on', k === s % 8)); if (tab === 'grid') { $$('.cell.now', view).forEach(x => x.classList.remove('now')); $$(`.cell[data-i="${i}"]`, view).forEach(x => x.classList.add('now')); } if (tab === 'loops' && s % 4 === 0) $$('.loop.on', view).forEach(x => x.classList.toggle('beat')); });
      }, 2);
      bp.innerHTML = SA.ic(clock ? 'stop' : 'play'); bp.setAttribute('aria-label', clock ? 'Stop' : 'Play');
    };
    bp.onclick = () => toggle(); const tempo = d => { bpm = Math.max(50, Math.min(140, bpm + d)); clock && clock.bpm(bpm); keep(); }; $('.slow', el).onclick = () => tempo(-10); $('.fast', el).onclick = () => tempo(10);
    const press = (b, fn) => { b.onpointerdown = e => { e.preventDefault(); fn(); }; b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); fn(); } }; };
    const chips = (list, cur, at) => `<div class="chips">${list.map(k => `<button ${at}="${k}" class="${k === cur ? 'on' : ''}">${k}</button>`).join('')}</div>`;
    let playing = -1, bed = null;
    const bedStop = () => { if (bed) { bed.pause(); bed = null; } };
    const V = {
      ready() {
        view.className = 'view ready'; view.innerHTML = READY.map((r, i) => `<button class="rdy${playing === i ? ' on' : ''}" data-r="${i}" style="--c:${C[i % 6]}"><em>${r[0]}</em><b>${r[1]}</b></button>`).join('');
        $$('.rdy', view).forEach(b => b.onclick = () => {
          const i = +b.dataset.r, r = READY[i];
          if (playing === i && (clock || bed)) { toggle(false); bedStop(); playing = -1; V.ready(); return; }
          toggle(false); bedStop(); kit = r[2]; mood = r[3]; bpm = r[4]; G = grid(PRE[r[5]] || PRE.Trap); live.clear(); r[6].forEach(k => live.add(k)); keep();
          playing = i; V.ready(); SA.say(r[1] + '!').then(() => {
            if (!el.isConnected || playing !== i) return;
            if (!r[7]) return toggle(true);
            // a real studio beat (made with ElevenMusic) loops underneath; the pads still play on top of it
            bed = new Audio('assets/beats/' + r[7] + '.mp3'); bed.loop = true; bed.volume = Math.min(1, SA.set.vol * .8);
            bed.play().catch(() => { bed = null; toggle(true); });
          });
        });
      },
      pads() {
        const P = [...KITS[kit].map((p, i) => [p[0], C[i], p[1]]), ['Pop', '#c7e06a', () => S.pop(0, 2)], ['Zoom', '#e0b98a', () => S.whoosh(0)]]; view.className = 'view pads';
        view.innerHTML = P.map((p, i) => `<button class="pad" data-p="${i}" style="--c:${p[1]}">${pic(p[0])}${p[0]}</button>`).join('') + `<button class="pad me" style="--c:#fff">${SA.ic('mic')}<span>${mine ? 'My voice' : 'Record me'}</span></button>`;
        $$('[data-p]', view).forEach((b, k) => { let c = 0; press(b, () => { P[k][2](0, c++ % 16); glow(b); }); });
        const me = $('.me', view), lab = $('span', me); let hold;
        const rec = async () => { lab.textContent = 'Say it now'; toggle(false); if (!await M.start()) { lab.textContent = 'Mic is off'; return; } me.classList.add('rec'); await SA.wait(1500); if (!el.isConnected) return; mine = M.grab(1.4); M.stop(); me.classList.remove('rec'); lab.textContent = 'My voice'; S.play(mine); };
        const tap = () => { if (mine) { S.play(mine); glow(me); } else rec(); }; me.onpointerdown = () => { hold = setTimeout(() => { hold = 0; rec(); }, 900); }; me.onpointerup = () => { if (!hold) return; clearTimeout(hold); tap(); }; me.onpointercancel = () => clearTimeout(hold); me.onkeydown = e => { if (e.key === 'Enter') tap(); };
      },
      loops() {
        view.className = 'view loops'; view.innerHTML = LOOPS.map((l, i) => `<button class="loop${live.has(i) ? ' on' : ''}" data-l="${i}" aria-pressed="${live.has(i)}" style="--c:${C[i % 6]}"><i></i>${pic(l[0])}${l[0]}</button>`).join('');
        $$('.loop', view).forEach((b, i) => b.onclick = () => { live.has(i) ? live.delete(i) : live.add(i); b.classList.toggle('on', live.has(i)); b.setAttribute('aria-pressed', live.has(i)); toggle(live.size > 0); });
      },
      grid() {
        view.className = 'view gridv'; view.innerHTML = `<div class="chips sm">${Object.keys(PRE).map(k => `<button data-pre="${k}">${k}</button>`).join('')}<button data-pre="?">Surprise</button><button data-pre="0">Clear</button></div>` + G.map((r, k) => k === 6 && !mine ? '' : `<div class="row" style="--c:${C[k]}"><button class="rl" data-r="${k}">${row(k)[0]}</button>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const n = i + page * 8; return `<button class="cell${r[n] ? ' on' : ''}" data-k="${k}" data-i="${n}" aria-label="${row(k)[0]} beat ${n + 1}" aria-pressed="${!!r[n]}"></button>`; }).join('')}</div>`).join('') + `<div class="chips sm"><button data-pg="0" class="${page ? '' : 'on'}">Part 1</button><button data-pg="1" class="${page ? 'on' : ''}">Part 2</button></div>`;
        $$('.cell', view).forEach(c => c.onclick = () => { const k = +c.dataset.k, i = +c.dataset.i; G[k][i] ^= 1; c.classList.toggle('on', !!G[k][i]); c.setAttribute('aria-pressed', !!G[k][i]); if (G[k][i] && !clock) row(k)[1](0, i); });
        $$('.rl', view).forEach(b => press(b, () => row(+b.dataset.r)[1](0, 0))); $$('[data-pg]', view).forEach(b => b.onclick = () => { page = +b.dataset.pg; V.grid(); });
        $$('[data-pre]', view).forEach(b => b.onclick = () => { const k = b.dataset.pre; G = k === '0' ? grid(Array(7).fill(E)) : k === '?' ? grid(PRE[SA.rand(Object.keys(PRE))]).map((r, x) => x > 2 && x < 6 ? r.map((_, i) => +(Math.random() < (i % 2 ? .18 : .4))) : r) : grid(PRE[k]); V.grid(); if (k !== '0') toggle(true); });
      },
      keys() {
        view.className = 'view keysv'; view.innerHTML = chips(['Bell', 'Pluck', 'Voice', 'Robot', 'Drop', 'Steel', 'Wood', 'Choir'], inst, 'data-in') + `<div class="keys">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<button data-n="${i}" aria-label="Note ${i + 1}" style="--c:${C[i % 6]};--h:${100 - i * 4}%"></button>`).join('')}</div>`;
        const pl = { Bell: i => S.bell(0, nt(i, 3), .28), Pluck: i => S.pluck(0, nt(i, 2), .34), Voice: i => S.vox(0, nt(i, 2), .6, .5, 'a'), Robot: i => S.blip(0, nt(i, 3), .15, .2), Drop: i => S.drop(0, nt(i, 3), .35), Steel: i => { S.drop(0, nt(i, 3), .25); S.bell(0, nt(i, 4), .08); }, Wood: i => S.wood(0, nt(i, 3), .4), Choir: i => { S.vox(0, nt(i, 2), .45, .7, 'o'); S.vox(0, nt(i + 2, 2), .3, .7, 'a'); } }, box = $('.keys', view), cur = new Map();
        const hit = e => { const b = document.elementFromPoint(e.clientX, e.clientY), k = b && b.closest('[data-n]'); if (!k || cur.get(e.pointerId) === k) return; cur.set(e.pointerId, k); pl[inst](+k.dataset.n); glow(k); };
        box.onpointerdown = e => { e.preventDefault(); if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); cur.delete(e.pointerId); hit(e); }; box.onpointermove = e => { if (cur.has(e.pointerId)) hit(e); }; box.onpointerup = box.onpointercancel = box.onpointerleave = e => cur.delete(e.pointerId); box.onkeydown = e => { const k = e.target.closest('[data-n]'); if (k && (e.key === 'Enter' || e.key === ' ')) { pl[inst](+k.dataset.n); glow(k); } };
        $$('[data-in]', view).forEach(b => b.onclick = () => { inst = b.dataset.in; V.keys(); pl[inst](4); });
      },
      opt() {
        const sl = SA.set.slots || (SA.set.slots = [0, 0, 0, 0]); view.className = 'view optv';
        view.innerHTML = `<h2>Sound kit</h2>${chips(Object.keys(KITS), kit, 'data-kit')}<h2>Mood</h2>${chips(Object.keys(MOODS), mood, 'data-mood')}<h2>Echo</h2>${chips(['Off', 'On'], echo ? 'On' : 'Off', 'data-echo')}<h2>My beats</h2><div class="slots">${sl.map((b, i) => `<div><button data-slot="${i}" style="--c:${b ? C[i + 1] : 'var(--panel)'}" class="${b ? 'full' : ''}">${b ? `<b>Beat ${i + 1}</b>${b.kit}` : '<b>Save here</b>'}</button>${b ? `<button class="del" data-del="${i}" aria-label="Clear beat ${i + 1}">${SA.ic('trash')}</button>` : ''}</div>`).join('')}</div>`;
        const demo = () => { if (!clock) [0, 1, 2, 4].forEach((k, i) => KITS[kit][k][1](S.now() + .05 + i * .22, i * 2)); };
        $$('[data-kit]', view).forEach(b => b.onclick = () => { kit = b.dataset.kit; keep(); V.opt(); demo(); }); $$('[data-mood]', view).forEach(b => b.onclick = () => { mood = b.dataset.mood; keep(); V.opt(); if (!clock) [0, 2, 4, 5].forEach((n, i) => S.bell(S.now() + .05 + i * .18, nt(n, 3), .2)); });
        $$('[data-echo]', view).forEach(b => b.onclick = () => { echo = b.dataset.echo === 'On'; S.echo(echo); keep(); V.opt(); demo(); });
        $$('[data-slot]', view).forEach(b => b.onclick = () => { const i = +b.dataset.slot; if (sl[i]) { const x = sl[i]; G = grid(x.g); kit = x.kit; mood = x.mood; bpm = x.bpm; live.clear(); x.live.forEach(k => live.add(k)); clock && clock.bpm(bpm); keep(); toggle(true); } else { sl[i] = { g: G.map(r => r.map(v => v ? '1' : '.').join('')), kit, mood, bpm, live: [...live] }; SA.save(); S.yay(); } V.opt(); });
        $$('[data-del]', view).forEach(b => b.onclick = () => { sl[+b.dataset.del] = 0; SA.save(); V.opt(); });
      }
    };
    const show = t => { tab = t; $$('.tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.t === t)); V[t](); }; $$('.tabs button', el).forEach(b => b.onclick = () => show(b.dataset.t)); show('ready');
    return () => { toggle(false); bedStop(); S.echo(false); M.stop(); };
  } };
})();
