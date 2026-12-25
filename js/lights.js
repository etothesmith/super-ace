/* Light Room (inside the Chill Cave): gentle light toys for a child who loves lights.
   Everything changes slowly: no strobing, no full-screen flashes, nothing to win or lose. */
(function () {
  const { $, $$, snd: S, mic: M } = SA;
  const COL = ['#f7c04a', '#5fd3c4', '#ff8a65', '#8fd16f', '#7fb4ff', '#ffb0c8', '#c59bff'];
  const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
  const BG = '#07131f';
  const ic = s => `<svg class="obj" viewBox="0 0 100 100">${s}</svg>`;
  const chips = (list, on = 0) => `<div class="chips">${list.map((x, i) => `<button data-k="${i}"${i === on ? ' class="on"' : ''}>${x}</button>`).join('')}</div>`;
  const pickChip = (el, f) => $$('.chips [data-k]', el).forEach(b => b.onclick = () => { $$('.chips [data-k]', el).forEach(x => x.classList.toggle('on', x === b)); f(+b.dataset.k); });
  const fade = (col, a) => col[0] === 'h' ? col.slice(0, -1) + ` / ${a})` : col + Math.round(a * 255).toString(16).padStart(2, '0');
  const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(col, 1)); g.addColorStop(.35, fade(col, .73)); g.addColorStop(1, fade(col, 0)); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };
  const at = (cv, e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };
  const buzz = () => { try { navigator.vibrate && navigator.vibrate(10); } catch (e) {} };

  SA.screens.lights = { name: 'Light Room', back: 'chill', say: 'The Light Room! Lots of lights to play with.', open(el) {
    SA.menu(el, [
      { go: 'lboard', name: 'Light Board', c: '#3a2a6b', pic: ic([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${22 + i % 3 * 28}" cy="${22 + Math.floor(i / 3) * 28}" r="11" fill="${i % 2 ? '#1b2c44' : COL[i % 7]}"/>`).join('')) },
      { go: 'flies', name: 'Fireflies', c: '#21452f', pic: ic('<path d="M0 88q25-14 50 0t50 0v12H0z" fill="#16331f"/><g fill="#e6ff8a"><circle cx="26" cy="34" r="7"/><circle cx="60" cy="22" r="5"/><circle cx="74" cy="52" r="8"/><circle cx="40" cy="62" r="5"/></g>') },
      { go: 'strand', name: 'Twinkle Lights', c: '#2c3e6b', pic: ic('<path d="M4 26q46 34 92 0" fill="none" stroke="#5b6b8a" stroke-width="3"/>' + COL.slice(0, 5).map((c, i) => `<ellipse cx="${14 + i * 18}" cy="${33 + [0, 9, 13, 9, 0][i]}" rx="7" ry="10" fill="${c}"/>`).join('') + '<path d="M4 64q46 30 92 0" fill="none" stroke="#5b6b8a" stroke-width="3"/>' + COL.slice(2, 7).map((c, i) => `<ellipse cx="${14 + i * 18}" cy="${71 + [0, 8, 11, 8, 0][i]}" rx="7" ry="10" fill="${c}"/>`).join('')) },
      { go: 'works', name: 'Soft Fireworks', c: '#2a2350', pic: ic(Array.from({ length: 12 }, (_, i) => { const a = i * .5236; return `<path d="M50 44L${50 + Math.cos(a) * 34} ${44 + Math.sin(a) * 34}" stroke="${COL[i % 7]}" stroke-width="5" stroke-linecap="round"/>`; }).join('') + '<circle cx="50" cy="44" r="7" fill="#fff6c8"/>') },
      { go: 'torch', name: 'Flashlight', c: '#1d2a3a', pic: ic('<circle cx="62" cy="40" r="30" fill="#ffe9a3" opacity=".55"/><path d="M14 86l30-30 10 10-30 30z" fill="#7fb4ff"/><path d="M40 52l16-16 12 12-16 16z" fill="#f7c04a"/>') },
      { go: 'singl', name: 'Sing the Lights', c: '#4a2b5c', pic: ic([34, 24, 14].map((r, i) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${COL[i * 2]}" stroke-width="7"/>`).join('') + '<circle cx="50" cy="50" r="6" fill="#fff"/>') },
      { go: 'kaleido', name: 'Kaleidoscope', c: '#204a5a', pic: ic(Array.from({ length: 8 }, (_, i) => `<ellipse cx="50" cy="26" rx="8" ry="22" fill="${COL[i % 7]}" opacity=".9" transform="rotate(${i * 45} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="8" fill="#fff6c8"/>') },
      { go: 'paint', name: 'Light Paint', c: '#4a6fc4', pic: ic('<path d="M12 70C30 10 45 95 60 45S88 25 90 30" fill="none" stroke="#ffd76a" stroke-width="11" stroke-linecap="round"/><path d="M14 88C40 60 60 100 88 66" fill="none" stroke="#5fd3c4" stroke-width="9" stroke-linecap="round"/>') },
      { go: 'glow', name: 'Glow Blobs', c: '#8a5a33', pic: ic('<path d="M34 8h32l10 74H24z" fill="#123547"/><circle cx="50" cy="66" r="15" fill="#ff8a65"/><circle cx="44" cy="40" r="10" fill="#ffb37a"/><circle cx="56" cy="22" r="7" fill="#ffd76a"/><path d="M22 82h56v12H22z" fill="#f7c04a"/>') }]);
  } };

  /* 1. Light Board: tap or slide over the pegs to light them up (like a peg light toy). */
  SA.screens.lboard = { name: 'Light Board', back: 'lights', say: 'Tap the dots to light them up!', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>' + chips(['🌈', ...COL.map(c => `<i class="dot" style="background:${c}"></i>`), 'Clear']);
    const cv = $('canvas', el); let P = [], cols = 0, mode = 0, k = 0, drag = null;
    const build = (w, h) => { cols = w > h ? 12 : 8; const s = w / cols, rows = Math.max(4, Math.floor(h / s)); P = []; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) P.push({ x: (q + .5) * s, y: (r + .5) * (h / rows), r: s * .3, c: null, a: 0, row: r, rows }); };
    const hit = p => { if (!P.length) return null; let b = null, d = 1e9; for (const g of P) { const e = (g.x - p.x) ** 2 + (g.y - p.y) ** 2; if (e < d) { d = e; b = g; } } return d < (b.r * 1.8) ** 2 ? b : null; };
    const set = (g, on) => { if (!g || (on && g.c) || (!on && !g.c)) return; g.c = on ? (mode === 0 ? COL[k++ % 7] : COL[mode - 1]) : null; if (on) S.bell(0, PENTA[11 - Math.round(g.row / Math.max(1, g.rows - 1) * 11)], .12); else S.pluck(0, 55, .06); buzz(); };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const g = hit(at(cv, e)); drag = g ? !g.c : true; set(g, drag); };
    cv.onpointermove = e => { if (drag !== null) set(hit(at(cv, e)), drag); }; cv.onpointerup = cv.onpointercancel = () => drag = null;
    pickChip(el, i => { if (i === 8) { P.forEach(g => g.c = null); S.drop(0, 64, .1); $$('.chips [data-k]', el).forEach(x => x.classList.toggle('on', x.dataset.k === String(mode))); return; } mode = i; });
    let W = 0, H = 0;
    return SA.canvas(cv, (c, w, h, dt, t) => {
      if (w !== W || h !== H) { W = w; H = h; build(w, h); }
      c.fillStyle = BG; c.fillRect(0, 0, w, h);
      for (const g of P) { g.a += ((g.c ? 1 : 0) - g.a) * Math.min(1, dt * 6); if (g.c) g.lc = g.c;
        c.fillStyle = '#16243a'; c.beginPath(); c.arc(g.x, g.y, g.r, 0, 7); c.fill();
        if (g.a > .01 && g.lc) { glow(c, g.x, g.y, g.r * 3.2, g.lc, g.a * (.55 + .08 * Math.sin(t * 1.2 + g.x))); c.globalAlpha = g.a; c.fillStyle = g.lc; c.beginPath(); c.arc(g.x, g.y, g.r, 0, 7); c.fill(); c.fillStyle = '#ffffffaa'; c.beginPath(); c.arc(g.x - g.r * .3, g.y - g.r * .3, g.r * .32, 0, 7); c.fill(); c.globalAlpha = 1; } }
    });
  } };

  /* 2. Fireflies: they float and glow slowly; a finger calls them over; a tap brings more. */
  SA.screens.flies = { name: 'Fireflies', back: 'lights', say: 'Fireflies! Touch the screen and they come to you.', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>' + chips(['Yellow', 'Blue', 'Rainbow']);
    const cv = $('canvas', el), F = [], tint = ['#e6ff8a', '#8fd8ff', null]; let col = 0, f = null;
    const add = (x, y) => F.push({ x, y, vx: 0, vy: 0, ph: Math.random() * 6.28, sp: .35 + Math.random() * .4, c: COL[F.length % 7] });
    pickChip(el, i => col = i);
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const p = at(cv, e); f = p; for (let i = 0; i < 3 && F.length < 70; i++) add(p.x + (Math.random() - .5) * 30, p.y + (Math.random() - .5) * 30); S.bell(0, SA.rand([76, 79, 81, 84]), .07); };
    cv.onpointermove = e => { if (f) f = at(cv, e); }; cv.onpointerup = cv.onpointercancel = () => f = null;
    let ready = false;
    return SA.canvas(cv, (c, w, h, dt, t) => {
      if (!ready && w) { ready = true; for (let i = 0; i < 26; i++) add(Math.random() * w, Math.random() * h * .8); }
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#061020'); g.addColorStop(1, '#0c2418'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#0a1d12'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 12) c.lineTo(x, h * .9 - Math.abs(Math.sin(x * .07)) * h * .05); c.lineTo(w, h); c.fill();
      for (const b of F) {
        b.vx += (Math.cos(t * .3 + b.ph * 3) * 14 + (Math.random() - .5) * 30) * dt; b.vy += (Math.sin(t * .27 + b.ph * 2) * 12 + (Math.random() - .5) * 30) * dt;
        if (f) { const dx = f.x - b.x, dy = f.y - b.y, d = Math.hypot(dx, dy) + 40; b.vx += dx / d * 70 * dt; b.vy += dy / d * 70 * dt; }
        b.vx *= .985; b.vy *= .985; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 0 || b.x > w) b.vx *= -1; if (b.y < 0 || b.y > h * .92) b.vy *= -1; b.x = Math.max(0, Math.min(w, b.x)); b.y = Math.max(0, Math.min(h * .92, b.y));
        const on = .2 + .8 * Math.max(0, Math.sin(t * b.sp * 6.28 + b.ph)) ** 2, cl = tint[col] || b.c;
        glow(c, b.x, b.y, 26, cl, on * .8); c.globalAlpha = .4 + on * .6; c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(b.x, b.y, 2.6, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    });
  } };

  /* 3. Twinkle Lights: strings of bulbs. Tap a bulb, or pick a slow pattern. */
  SA.screens.strand = { name: 'Twinkle Lights', back: 'lights', say: 'Twinkle lights! Tap a light, or pick a pattern.', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>' + chips(['Tap', 'All on', 'Chase', 'Twinkle', 'Rainbow']);
    const cv = $('canvas', el), B = []; let mode = 0, W = 0, H = 0, step = 0, acc = 0;
    const build = (w, h) => { B.length = 0; const n = w > h ? 14 : 9, lines = 4; for (let L = 0; L < lines; L++) { const y0 = h * (.14 + L * .22); for (let i = 0; i < n; i++) { const u = (i + .5) / n; B.push({ x: u * w, y: y0 + Math.sin(u * Math.PI) * h * .07, c: COL[(i + L * 2) % 7], on: 0, tg: 0, i, L, hue: (i * 26 + L * 40) % 360 }); } } };
    const near = p => { let b = null, d = 1e9; for (const q of B) { const e = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (e < d) { d = e; b = q; } } return d < 40 * 40 ? b : null; };
    cv.onpointerdown = e => { const b = near(at(cv, e)); if (!b) return; if (mode === 0) b.tg = b.tg ? 0 : 1; else b.flare = 1; S.bell(0, PENTA[b.i % 12], .1); buzz(); };
    pickChip(el, i => { mode = i; B.forEach(b => b.tg = i === 1 || i === 4 ? 1 : 0); });
    return SA.canvas(cv, (c, w, h, dt, t) => {
      if (w !== W || h !== H) { W = w; H = h; build(w, h); }
      c.fillStyle = BG; c.fillRect(0, 0, w, h);
      if (mode === 2) { acc += dt; if (acc > .6) { acc = 0; step++; } B.forEach(b => b.tg = (b.i + b.L) % 3 === step % 3 ? 1 : .08); }
      if (mode === 3) B.forEach(b => { if (Math.random() < dt * .35) b.tg = b.tg > .5 ? .1 : 1; });
      for (let L = 0; L < 4; L++) { const row = B.filter(b => b.L === L); c.strokeStyle = '#33415c'; c.lineWidth = 2.5; c.beginPath(); row.forEach((b, i) => i ? c.lineTo(b.x, b.y - 14) : c.moveTo(0, b.y - 14 - h * .02)); c.lineTo(w, row[0] ? row[0].y - 14 - h * .02 : 0); c.stroke(); }
      for (const b of B) {
        b.on += (b.tg - b.on) * Math.min(1, dt * (mode === 3 ? 1.5 : 5)); b.flare = Math.max(0, (b.flare || 0) - dt * .9);
        const cl = mode === 4 ? `hsl(${(b.hue + t * 25) % 360} 90% 65%)` : b.c, a = Math.min(1, b.on + (b.flare || 0)), r = Math.min(w, h) * .028;
        glow(c, b.x, b.y, r * 3.4, cl, a * .7);
        c.fillStyle = '#4b5873'; c.fillRect(b.x - r * .45, b.y - r * 1.9, r * .9, r * .7);
        c.globalAlpha = .25 + .75 * a; c.fillStyle = cl; c.beginPath(); c.ellipse(b.x, b.y, r * .8, r * 1.15, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    });
  } };

  /* 4. Soft Fireworks: tap the sky; a light rises and opens into slow sparkles. Quiet pops only. */
  SA.screens.works = { name: 'Soft Fireworks', back: 'lights', say: 'Tap the sky for soft fireworks!', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>' + chips(['Tap', 'Show']);
    const cv = $('canvas', el), R = [], P = []; let show = 0, next = 0, W = 0, H = 0;
    const launch = (x, y) => { R.push({ x: W / 2 + (x - W / 2) * .3, y: H, tx: x, ty: y, c: SA.rand(COL), l: 0 }); S.whoosh && S.whoosh(); };
    cv.onpointerdown = e => { const p = at(cv, e); if (R.length < 6) launch(p.x, Math.min(p.y, H * .75)); };
    pickChip(el, i => show = i);
    return SA.canvas(cv, (c, w, h, dt) => {
      W = w; H = h; c.fillStyle = 'rgba(7,19,31,.32)'; c.fillRect(0, 0, w, h);
      if (show && (next -= dt) < 0) { next = 1.8; launch(w * (.2 + Math.random() * .6), h * (.2 + Math.random() * .35)); }
      for (let i = R.length; i--;) { const r = R[i]; r.l += dt / .9; const k = Math.min(1, r.l), e = 1 - (1 - k) ** 2; const x = r.x + (r.tx - r.x) * e, y = r.y + (r.ty - r.y) * e; glow(c, x, y, 14, '#fff6c8', .9);
        if (k >= 1) { R.splice(i, 1); const n = 46, cols = [r.c, SA.rand(COL)]; for (let j = 0; j < n; j++) { const a = j / n * 6.283, s = 50 + Math.random() * 70; P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: cols[j % 2] }); } S.pop(0, 1); setTimeout(() => S.bell(0, SA.rand([72, 76, 79, 84]), .08), 120); } }
      for (let i = P.length; i--;) { const p = P[i]; p.vy += 22 * dt; p.vx *= .99; p.vy *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * .45; if (p.l <= 0) { P.splice(i, 1); continue; } glow(c, p.x, p.y, 9, p.c, p.l); }
    });
  } };

  /* 5. Flashlight: the room is dark. Shine the light to find things; each one lights up and says its name. */
  SA.screens.torch = { name: 'Flashlight', back: 'lights', say: 'Move the flashlight. What can you find?', open(el) {
    const SETS = [['dog', 'cat', 'bus', 'hat', 'box', 'sun'], ['pig', 'fox', 'bug', 'hen', 'cup', 'bed'], ['van', 'jet', 'map', 'pen', 'pot', 'bag']];
    let set = 0;
    el.innerHTML = '<div class="stage dark torch"><div class="things"></div><canvas></canvas></div>';
    const st = $('.torch', el), box = $('.things', el), cv = $('canvas', el); let items = [], beam = null, hold = null, held = 0, done = 0;
    const lay = () => { const words = SETS[set % SETS.length], spots = [[.18, .22], [.5, .16], [.82, .25], [.24, .66], [.55, .58], [.82, .7]].sort(() => Math.random() - .5);
      box.innerHTML = words.map((w, i) => `<span class="thing" style="left:${spots[i][0] * 100}%;top:${spots[i][1] * 100}%">${SA.tpic(w)}</span>`).join(''); items = words.map((w, i) => ({ w, el: box.children[i], found: false, x: spots[i][0], y: spots[i][1] })); done = 0; };
    lay();
    const move = e => { const p = at(cv, e); beam = p; }; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); move(e); }; cv.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') move(e); };
    let W = 0, H = 0;
    return SA.canvas(cv, (c, w, h, dt, t) => {
      W = w; H = h; const R = Math.min(w, h) * .2;
      if (!beam) beam = { x: w * (.5 + Math.sin(t * .4) * .3), y: h * (.45 + Math.cos(t * .33) * .25), auto: 1 }; else if (beam.auto) { beam.x = w * (.5 + Math.sin(t * .4) * .3); beam.y = h * (.45 + Math.cos(t * .33) * .25); }
      const near = items.find(it => !it.found && Math.hypot(it.x * w - beam.x, it.y * h - beam.y) < R * .6);
      if (near && !beam.auto) { if (hold !== near) { hold = near; held = 0; } held += dt; if (held > .35) { near.found = true; near.el.classList.add('lit'); done++; S.bell(0, 72 + done * 2, .14); SA.say(near.w + '!'); buzz();
        if (done === items.length) setTimeout(() => { if (!el.isConnected) return; SA.say('You found them all!'); SA.sparkleOn(st, 26); setTimeout(() => { if (el.isConnected) { set++; lay(); } }, 3200); }, 900); } } else hold = null;
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(3,9,16,.97)'; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      const cut = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .85})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
      cut(beam.x, beam.y, R, 1); for (const it of items) if (it.found) cut(it.x * w, it.y * h, R * .55, .95);
      c.globalCompositeOperation = 'source-over'; glow(c, beam.x, beam.y, R * 1.1, '#ffe9a3', .18);
    });
  } };

  /* 6. Sing the Lights: any sound he makes sends out rings of light. Longer sounds glow bigger. */
  SA.screens.singl = { name: 'Sing the Lights', back: 'lights', say: 'Make a sound! Your voice makes the lights.', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>';
    const cv = $('canvas', el), Rg = []; let lv = 0, hue = 0, acc = 0, glowA = 0, dur = 0;
    const off = M.listen(e => { if (e.type === 'level') { lv = e.level; dur = e.dur || 0; } if (e.type === 'sound') S.bell(0, SA.rand([67, 72, 76]), .08); if (e.type === 'end') SA.count && SA.count('sounds', 'light'); });
    const b = SA.voiceBar(el, 'Glow'); if (SA.set.micOK) M.start();
    const stop = SA.canvas(cv, (c, w, h, dt) => {
      c.fillStyle = 'rgba(7,19,31,.28)'; c.fillRect(0, 0, w, h); const on = lv > .06; hue += dt * (on ? 40 : 8); glowA += ((on ? 1 : .15) - glowA) * Math.min(1, dt * 3);
      if (on && (acc -= dt) < 0) { acc = .22; Rg.push({ r: 10, a: .9, c: `hsl(${hue % 360} 90% 65%)`, wd: 6 + lv * 16 + Math.min(10, dur / 300) }); }
      const max = Math.hypot(w, h) * .6; for (let i = Rg.length; i--;) { const q = Rg[i]; q.r += dt * (90 + q.wd * 6); q.a -= dt * .35; if (q.a <= 0 || q.r > max) { Rg.splice(i, 1); continue; } c.globalAlpha = q.a; c.strokeStyle = q.c; c.lineWidth = q.wd; c.beginPath(); c.arc(w / 2, h * .45, q.r, 0, 7); c.stroke(); }
      c.globalAlpha = 1; glow(c, w / 2, h * .45, 40 + glowA * 70 + lv * 60, `hsl(${hue % 360} 90% 70%)`, .35 + glowA * .6);
    });
    return () => { stop(); off(); b(); };
  } };

  /* 7. Kaleidoscope: one finger draws light that is mirrored all around and slowly turns. */
  SA.screens.kaleido = { name: 'Kaleidoscope', back: 'lights', say: 'Draw with your finger. The light makes a pattern!', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas><p class="hint low">Touch the dark</p></div>' + chips(['6', '8', '12'], 1);
    const cv = $('canvas', el), L = [], cur = new Map(); let n = 8, rot = 0, k = 0, lastN = -1, W = 0, H = 0;
    pickChip(el, i => n = [6, 8, 12][i]);
    const add = (e, first) => { const p = at(cv, e), x = p.x - W / 2, y = p.y - H / 2, a = Math.atan2(y, x) - rot, d = Math.hypot(x, y), q = cur.get(e.pointerId) || { a, d, c: COL[k++ % 7] }; L.push({ a0: first ? a : q.a, d0: first ? d : q.d, a, d, c: q.c, l: 1 }); q.a = a; q.d = d; cur.set(e.pointerId, q); if (L.length > 500) L.shift();
      const m = Math.min(11, Math.floor(d / (Math.min(W, H) / 2) * 12)); if (m !== lastN) { lastN = m; S.bell(0, PENTA[11 - m], .06); } };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); $('.hint', el).hidden = true; add(e, true); }; cv.onpointermove = e => { if (cur.has(e.pointerId)) add(e); }; cv.onpointerup = cv.onpointercancel = e => cur.delete(e.pointerId);
    return SA.canvas(cv, (c, w, h, dt) => {
      W = w; H = h; rot += dt * .08; c.fillStyle = BG; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.lineCap = 'round';
      for (const s of L) { s.l -= dt * .1; if (s.l <= 0) continue; c.strokeStyle = s.c;
        for (let i = 0; i < n; i++) { const b = rot + i * 6.2832 / n, f = i % 2 ? -1 : 1; const x0 = Math.cos(b + f * s.a0) * s.d0, y0 = Math.sin(b + f * s.a0) * s.d0, x1 = Math.cos(b + f * s.a) * s.d, y1 = Math.sin(b + f * s.a) * s.d;
          for (const [lw, al] of [[22, .1], [7, .85]]) { c.globalAlpha = al * s.l; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + .01, y1); c.stroke(); } } }
      c.restore(); c.globalAlpha = 1; while (L[0] && L[0].l <= 0) L.shift();
    });
  } };
})();
