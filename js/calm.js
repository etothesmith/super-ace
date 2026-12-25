/* Chill Cave (spinner, pop-it, light paint, rain, switches, glow blobs, breathing), Talk board, Stories */
(function () {
  const { $, $$, snd: S, mic: M, wait } = SA;
  const COL = ['#f7c04a', '#5fd3c4', '#ff8a65', '#8fd16f', '#7fb4ff', '#ffb0c8'], PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
  SA.screens.chill = { name: 'Chill Cave', open(el) {
    const ic = (s) => `<svg class="obj" viewBox="0 0 100 100">${s}</svg>`;
    SA.menu(el, [
      { go: 'lights', name: 'Light Room', c: '#3a2a6b', pic: ic('<circle cx="50" cy="44" r="34" fill="#ffe9a3" opacity=".35"/><path d="M50 14a26 26 0 0 0-15 47c4 3 6 8 6 12h18c0-4 2-9 6-12a26 26 0 0 0-15-47z" fill="#f7c04a"/><rect x="40" y="76" width="20" height="10" rx="3" fill="#7fb4ff"/>') },
      { go: 'spin', name: 'Spinner', c: '#1f8f9c', pic: ic('<g fill="#f7c04a"><circle cx="50" cy="24" r="20"/><circle cx="27" cy="64" r="20"/><circle cx="73" cy="64" r="20"/><circle cx="50" cy="51" r="19"/></g><g fill="#123547"><circle cx="50" cy="24" r="9"/><circle cx="27" cy="64" r="9"/><circle cx="73" cy="64" r="9"/><circle cx="50" cy="51" r="9"/></g>') },
      { go: 'popit', name: 'Pop It', c: '#d9603b', pic: ic(COL.concat(COL.slice(0, 3)).map((c, i) => `<circle cx="${22 + i % 3 * 28}" cy="${22 + Math.floor(i / 3) * 28}" r="12" fill="${c}"/>`).join('')) },
      { go: 'paint', name: 'Light Paint', c: '#4a6fc4', pic: ic('<path d="M12 70C30 10 45 95 60 45S88 25 90 30" fill="none" stroke="#ffd76a" stroke-width="11" stroke-linecap="round"/><path d="M14 88C40 60 60 100 88 66" fill="none" stroke="#5fd3c4" stroke-width="9" stroke-linecap="round"/>') },
      { go: 'glow', name: 'Glow Blobs', c: '#8a5a33', pic: ic('<path d="M34 8h32l10 74H24z" fill="#123547"/><circle cx="50" cy="66" r="15" fill="#ff8a65"/><circle cx="44" cy="40" r="10" fill="#ffb37a"/><circle cx="56" cy="22" r="7" fill="#ffd76a"/><path d="M22 82h56v12H22z" fill="#f7c04a"/>') },
      { go: 'rain', name: 'Rain', c: '#28406b', pic: ic('<path d="M28 52a18 18 0 1 1 6-35 22 22 0 0 1 42 8 14 14 0 0 1-2 27z" fill="#bfd9e4"/><g stroke="#5fd3c4" stroke-width="7" stroke-linecap="round"><path d="M30 66v14M50 72v16M70 66v14"/></g>') },
      { go: 'switches', name: 'Switches', c: '#c98a12', pic: ic('<rect x="8" y="22" width="84" height="26" rx="13" fill="#8fd16f"/><circle cx="79" cy="35" r="10" fill="#fff"/><rect x="8" y="56" width="84" height="26" rx="13" fill="#123547"/><circle cx="21" cy="69" r="10" fill="#fff"/>') },
      { go: 'breathe', name: 'Breathe', c: '#2f9e6e', pic: SA.ace('calm') }]);
  } };

  SA.screens.spin = { name: 'Spinner', back: 'chill', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div><div class="chips"><button data-s="3" class="on">Three</button><button data-s="5">Star</button><button data-s="8">Sun</button><button class="snd on">Sound</button></div>';
    let a = 0, v = 1.2, arms = 3, drag = null, sound = true; const hum = S.hum(), cv = $('canvas', el);
    const ang = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { a: ang(e), t: performance.now(), v: 0, m: 0 }; };
    cv.onpointermove = e => { if (!drag) return; const n = ang(e); let d = n - drag.a; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; const t = performance.now(), dt = Math.max(8, t - drag.t) / 1000; a += d; drag.v = drag.v * .6 + d / dt * .4; drag.m += Math.abs(d); drag.a = n; drag.t = t; v = 0; };
    cv.onpointerup = cv.onpointercancel = () => { if (!drag) return; v = drag.m < .06 ? (v || 0) + (v < 0 ? -9 : 9) : drag.v; v = Math.max(-26, Math.min(26, v)); drag = null; S.pluck(0, 60 + Math.min(12, Math.abs(v) / 2 | 0), .12); };
    $$('.chips [data-s]', el).forEach(b => b.onclick = () => { arms = +b.dataset.s; $$('.chips [data-s]', el).forEach(x => x.classList.toggle('on', x === b)); }); $('.snd', el).onclick = e => { sound = !sound; e.currentTarget.classList.toggle('on', sound); };
    const stop = SA.canvas(cv, (c, w, h, dt) => {
      if (!drag) { a += v * dt; v *= Math.exp(-dt * .28); } const sp = Math.min(1, Math.abs(v) / 22); hum.set(70 + sp * 150, sound && Math.abs(v) > .5 ? .03 + sp * .07 : 0);
      c.fillStyle = '#0a1f2e'; c.fillRect(0, 0, w, h); const R = Math.min(w, h) * .36; c.save(); c.translate(w / 2, h / 2);
      /* speed becomes smooth rings of light instead of flicker, so it is safe to stare at */
      for (let i = 0; i < arms; i++) { const col = COL[i % 6], len = Math.min(6.2 / arms * 1.6, .06 + sp * 2.4), dir = v < 0 ? -1 : 1, b = a + i * 6.2832 / arms; for (let k = 6; k > 0; k--) { c.globalAlpha = .10 * sp + .015; c.strokeStyle = col; c.lineWidth = R * .34; c.lineCap = 'round'; c.beginPath(); const s = b - dir * len * k / 6; c.arc(0, 0, R, Math.min(s, b), Math.max(s, b)); c.stroke(); } }
      c.globalAlpha = 1; c.rotate(a); c.globalAlpha = 1 - sp * .55;
      for (let i = 0; i < arms; i++) { c.save(); c.rotate(i * 6.2832 / arms); c.strokeStyle = '#1b4a60'; c.lineWidth = R * (arms > 5 ? .2 : .34); c.beginPath(); c.moveTo(0, 0); c.lineTo(R, 0); c.stroke(); const r = R * (arms > 5 ? .22 : .32); c.fillStyle = COL[i % 6]; c.beginPath(); c.arc(R, 0, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(R, 0, r * .38, 0, 7); c.fill(); c.restore(); }
      c.globalAlpha = 1; c.fillStyle = '#f7c04a'; c.beginPath(); c.arc(0, 0, R * .34, 0, 7); c.fill(); c.fillStyle = '#17394c'; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i * .6283 - 1.571, r = R * (i % 2 ? .1 : .21); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); c.restore();
    }); return () => { stop(); hum.stop(); };
  } };

  SA.screens.popit = { name: 'Pop It', back: 'chill', open(el) {
    el.innerHTML = `<div class="stage mid"><div class="popit">${Array.from({ length: 30 }, (_, i) => `<button aria-label="Pop" style="--c:${COL[Math.floor(i / 5)]}"></button>`).join('')}</div></div>`;
    const b = $$('.popit button', el); let last = null, down = false; const hit = x => { if (!x || x === last || !x.closest || !x.closest('.popit') || x.tagName !== 'BUTTON') return; last = x; const i = b.indexOf(x); x.classList.toggle('in'); S.pop(0, x.classList.contains('in') ? (i % 5) : (i % 5) - 3); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
    const box = $('.popit', el); box.onpointerdown = e => { down = true; last = null; e.target.releasePointerCapture && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId); hit(e.target); }; box.onpointermove = e => { if (down) hit(document.elementFromPoint(e.clientX, e.clientY)); }; const up = () => { down = false; }; addEventListener('pointerup', up); box.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { last = null; hit(e.target); } };
    return () => removeEventListener('pointerup', up);
  } };

  SA.screens.paint = { name: 'Light Paint', back: 'chill', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas><p class="hint low">Touch the dark</p></div>'; const cv = $('canvas', el), pts = [], cur = new Map(); let hue = 0;
    const add = (e, first) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = cur.get(e.pointerId) || { x, y, c: COL[hue++ % 6], n: -1 }; pts.push({ x0: first ? x : p.x, y0: first ? y : p.y, x, y, c: p.c, l: 1 }); const n = Math.floor(Math.max(0, Math.min(.999, x / r.width)) * 12); if (n !== p.n) { S.bell(0, PENTA[n], .06 + .12 * (1 - y / r.height)); p.n = n; } p.x = x; p.y = y; cur.set(e.pointerId, p); if (pts.length > 700) pts.shift(); };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); $('.hint', el).hidden = true; add(e, true); }; cv.onpointermove = e => { if (cur.has(e.pointerId)) add(e); }; cv.onpointerup = cv.onpointercancel = e => cur.delete(e.pointerId);
    return SA.canvas(cv, (c, w, h, dt) => { c.fillStyle = '#0a1f2e'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; for (const p of pts) { p.l -= dt * .16; if (p.l <= 0) continue; c.strokeStyle = p.c; for (const [lw, al] of [[34, .1], [18, .22], [7, .9]]) { c.globalAlpha = al * p.l; c.lineWidth = lw; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x + .01, p.y); c.stroke(); } } c.globalAlpha = 1; while (pts[0] && pts[0].l <= 0) pts.shift(); });
  } };

  SA.screens.glow = { name: 'Glow Blobs', back: 'chill', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div>'; const cv = $('canvas', el), B = Array.from({ length: 11 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: .08 + Math.random() * .1, vx: 0, vy: 0, c: COL[i % 6], p: Math.random() * 6 })), hum = S.hum(); hum.set(98, .035); let f = null;
    const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); f = at(e); S.vox(0, SA.rand([57, 60, 64, 67]), .22, 1.2, 'u'); }; cv.onpointermove = e => { if (f) f = at(e); }; cv.onpointerup = cv.onpointercancel = () => f = null;
    const stop = SA.canvas(cv, (c, w, h, dt, t) => { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a1f2e'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'screen'; const u = Math.min(w, h) * 1.25; for (const b of B) { b.vy += Math.sin(t * .22 + b.p) * dt * .03; b.vx += Math.cos(t * .17 + b.p * 2) * dt * .02; if (f) { b.vx += (f.x - b.x) * dt * .5; b.vy += (f.y - b.y) * dt * .5; } b.vx *= .985; b.vy *= .985; b.x += b.vx * dt * 3; b.y += b.vy * dt * 3; if (b.x < 0 || b.x > 1) b.vx = (b.x < 0 ? 1 : -1) * .06; if (b.y < 0 || b.y > 1) b.vy = (b.y < 0 ? 1 : -1) * .06; const x = b.x * w, y = b.y * h, r = b.r * u * (1.2 + .15 * Math.sin(t * .6 + b.p)), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b.c); g.addColorStop(.45, b.c + 'aa'); g.addColorStop(1, b.c + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
    return () => { stop(); hum.stop(); };
  } };

  /* drag a finger to pour rain; each drop lands with a tiny note */
  SA.screens.rain = { name: 'Rain', back: 'chill', open(el) {
    el.innerHTML = '<div class="stage dark"><canvas></canvas></div><div class="chips"><button data-r=".12">Drizzle</button><button data-r=".4" class="on">Rain</button><button data-r="1">Pour</button></div>'; const cv = $('canvas', el), D = [], R = [], fs = new Map(); let rate = .4, acc = 0, lastN = 0;
    $$('[data-r]', el).forEach(b => b.onclick = () => { rate = +b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); }); const at = e => { const r = cv.getBoundingClientRect(); fs.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top }); }; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); at(e); }; cv.onpointermove = e => { if (fs.has(e.pointerId)) at(e); }; cv.onpointerup = cv.onpointercancel = e => fs.delete(e.pointerId);
    return SA.canvas(cv, (c, w, h, dt, t) => { c.fillStyle = '#0a1f2e'; c.fillRect(0, 0, w, h); acc += dt * rate * 26; while (acc > 1) { acc--; D.push({ x: Math.random() * w, y: -20, v: 260 + Math.random() * 120, c: '#7fb4ff', f: h * (.72 + Math.random() * .26) }); } fs.forEach(f => { if (Math.random() < dt * 30) D.push({ x: f.x + (Math.random() - .5) * 60, y: f.y, v: 300, c: SA.rand(COL), f: h * (.72 + Math.random() * .26), n: 1 }); });
      c.lineCap = 'round'; for (let i = D.length; i--;) { const d = D[i]; d.y += d.v * dt; c.strokeStyle = d.c; c.globalAlpha = .8; c.lineWidth = d.n ? 5 : 3; c.beginPath(); c.moveTo(d.x, d.y - 16); c.lineTo(d.x, d.y); c.stroke(); if (d.y > d.f) { D.splice(i, 1); R.push({ x: d.x, y: d.f, l: 1, c: d.c }); if (t - lastN > .07) { lastN = t; S.drop(0, PENTA[Math.floor(d.x / w * 11.9)], d.n ? .14 : .05); } } }
      for (let i = R.length; i--;) { const r = R[i]; r.l -= dt * 1.1; if (r.l <= 0) { R.splice(i, 1); continue; } c.globalAlpha = r.l * .7; c.strokeStyle = r.c; c.lineWidth = 2.5; c.beginPath(); c.ellipse(r.x, r.y, (1 - r.l) * 38 + 3, (1 - r.l) * 12 + 1, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; });
  } };

  /* a board of things to flick, press and slide */
  SA.screens.switches = { name: 'Switches', back: 'chill', open(el) {
    el.innerHTML = `<div class="stage mid"><div class="swb"><div class="bulbs">${COL.map(c => `<i style="--c:${c}"></i>`).join('')}</div><div class="sws">${COL.map((c, i) => `<button class="sw" role="switch" aria-checked="false" aria-label="Light ${i + 1}" style="--c:${c}"><i></i></button>`).join('')}</div><div class="btns">${COL.slice(0, 4).map((c, i) => `<button class="pb" aria-label="Button ${i + 1}" style="--c:${c}"></button>`).join('')}</div><label class="sld"><span class="sr">Slide</span><input type="range" min="0" max="11" value="0"></label></div></div>`;
    const bu = $$('.bulbs i', el); $$('.sw', el).forEach((b, i) => b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-checked', on); bu[i].classList.toggle('on', on); S.click(0, .4); if (on) S.bell(S.now() + .04, PENTA[i + 3], .14); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} });
    $$('.pb', el).forEach((b, i) => b.onpointerdown = () => { S.click(0, .3); [() => S.pop(0, 3), () => S.tom(0, 45, .6), () => S.blip(0, 72, .12, .14, 7), () => S.drop(0, 70, .3)][i](); }); $('input', el).oninput = e => S.pluck(0, PENTA[+e.target.value], .22);
  } };

  SA.screens.breathe = { name: 'Breathe', back: 'chill', open(el) {
    el.innerHTML = `<div class="stage mid"><div class="breath"><i></i>${SA.ace('calm')}</div><p class="hint big"></p></div>`; let on = true; const i = $('.breath i', el), h = $('.hint', el);
    (async () => { await wait(600); while (on) { h.textContent = 'Breathe in'; SA.say('Breathe in', { rate: .7 }); i.style.transition = 'transform 4s ease-in-out'; i.style.transform = 'scale(1)'; S.vox(S.now() + 1.2, 57, .12, 2.6, 'u'); await wait(4300); if (!on) break; h.textContent = 'Breathe out'; SA.say('And out', { rate: .7 }); i.style.transition = 'transform 6s ease-in-out'; i.style.transform = 'scale(.55)'; S.vox(S.now() + 1.2, 52, .12, 4, 'a'); await wait(6600); } })();
    return () => { on = false; };
  } };

  /* ---------- Talk board: works any time, never locked, never a reward ---------- */
  SA.boardPic = (w, e) => SA.media['p:' + SA.key(w)] ? `<img src="${SA.media['p:' + SA.key(w)]}" alt="">` : `<span class="emo">${e}</span>`;
  SA.screens.talk = { name: 'Talk', open(el) {
    let said = []; el.innerHTML = `<div class="talk"><div class="strip2"><button class="saybar" aria-label="Say it all"></button><button class="clr" aria-label="Clear">${SA.ic('x')}</button></div><div class="board">${SA.W.board.map(([w, e, k]) => `<button class="k-${k}" data-w="${w}">${SA.boardPic(w, e)}<b>${w}</b></button>`).join('')}</div></div>`;
    const bar = $('.saybar', el), draw = () => { bar.innerHTML = said.map(b => `<span>${b[2]}<em>${b[0]}</em></span>`).join(''); };
    $$('.board button', el).forEach((b, n) => b.onclick = () => { const [w, e] = SA.W.board[n]; SA.say(w); SA.count('taps', w); if (said.length > 4) said = []; said.push([w, e, SA.boardPic(w, e)]); draw(); b.classList.remove('hit'); b.getBoundingClientRect(); b.classList.add('hit'); });
    bar.onclick = () => said.length && SA.say(said.map(s => s[0]).join(' ')); $('.clr', el).onclick = () => { said = []; draw(); };
  } };

  /* ---------- Stories ---------- */
  SA.screens.stories = { name: 'Stories', open(el) { SA.menu(el, SA.W.stories.map((s, i) => ({ go: 'story:' + i, name: s.name, pic: SA.pic(s.pic), c: s.c }))); } };
  SA.screens.story = { name: 'Story', back: 'stories', open(el, n) {
    const st = SA.W.stories[n]; let p = 0, tk = 0, stopTurn = () => {};
    el.innerHTML = `<div class="stage story"><div class="art"></div><div class="txt"><p></p><div class="picks"></div><div class="nav"><button class="prev" aria-label="Page back">${SA.ic('prev')}</button><button class="sayw"></button><button class="next" aria-label="Next page">${SA.ic('next')}</button></div></div></div>`;
    const art = $('.art', el), w = $('.sayw', el), nx = $('.next', el), pk = $('.picks', el), tx = $('.txt p', el); let choose;
    async function page() {
      stopTurn(); choose = null; const my = ++tk, g = st.pages[p], last = p === st.pages.length - 1, ok = () => my === tk && el.isConnected; art.classList.toggle('dim', !!g.dark); art.innerHTML = SA.ace(g.ace) + (g.obj ? SA.pic(g.obj) : ''); tx.textContent = g.t; w.hidden = !!g.pick; w.textContent = g.w || ''; w.classList.remove('live'); pk.innerHTML = g.pick ? g.pick.map((c, i) => `<button data-i="${i}">${SA.pic(c[1])}<b>${c[0]}</b></button>`).join('') : '';
      $('.prev', el).style.visibility = p ? '' : 'hidden'; nx.innerHTML = SA.ic(last ? 'again' : 'next'); nx.setAttribute('aria-label', last ? 'Read it again' : 'Next page'); await wait(400); if (!ok()) return;
      /* choice page: both answers are good, and the story uses the one he picks */
      if (g.pick) { choose = async i => { if (!ok()) return; choose = null; stopTurn(); const c = g.pick[i]; $$('button', pk).forEach((b, k) => b.classList.add(k === i ? 'yes' : 'no')); art.innerHTML = SA.ace('cheer') + SA.pic(c[1]); good(true); await wait(500); if (!ok()) return; tx.textContent = c[2]; SA.say(c[2]); }; $$('button', pk).forEach((b, i) => b.onclick = () => { if (choose) { SA.count('taps', g.pick[i][0]); choose(i); } else SA.say(g.pick[i][0]); }); }
      if (!await SA.say(g.t) || !ok()) return; if (g.pick) for (const c of g.pick) { if (!choose) return; await SA.say(c[0] + '?'); if (!ok()) return; } if (g.pick && !choose) return;
      w.classList.add('live'); const words = g.pick ? g.pick.map(c => c[0]) : [g.w]; let miss = 0;
      stopTurn = SA.turn(words, (k, x) => { if (k === 'tap') return; if (!SA.counts(k)) { S.bell(0, 72, .08); if (++miss < 3 && !g.pick) SA.say(g.w + '!'); return; } if (g.pick) return choose && choose(Math.max(0, words.indexOf(x))); stopTurn(); w.classList.remove('live'); if (g.dark) art.classList.remove('dim'); good(k !== 'sound'); setTimeout(() => ok() && SA.say(g.w + '!'), 600); });
    }
    const good = big => { if (big) S.yay(); art.classList.remove('hop'); art.getBoundingClientRect(); art.classList.add('hop'); S.bell(0, 76, .16); SA.sparkleOn(w.hidden ? pk : w, 10); };
    w.onclick = () => { SA.say(st.pages[p].w); SA.count('taps', st.pages[p].w); stopTurn(); w.classList.remove('live'); art.classList.remove('dim'); good(); };
    nx.onclick = () => { p = (p + 1) % st.pages.length; page(); }; $('.prev', el).onclick = () => { p = Math.max(0, p - 1); page(); }; SA.onStar = () => { const g = st.pages[p]; return g.w || g.pick[0][0]; };
    if (SA.set.micOK) M.start(); page(); return () => { tk++; stopTurn(); SA.onStar = null; };
  } };
})();
