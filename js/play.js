/* Voice games: Power Voice, Say and Go, Beat and Say */
(function () {
  const { $, $$, wait, snd: S, mic: M } = SA;
  const OBJ = ['ball', 'bubbles', 'car', 'water', 'dog', 'light', 'cookie', 'bus', 'bot', 'apple', 'shoe', 'hat', 'fish', 'duck', 'train', 'truck', 'drum', 'box'], ACE = ['wave', 'sing', 'fly', 'listen', 'cheer', 'calm'];
  SA.pic = p => p.startsWith('pet:') ? SA.petPic(...p.split(':').slice(1)) : p === 'ace' ? SA.ace('fly') : OBJ.includes(p) ? SA.obj(p) : ACE.includes(p) ? SA.ace(p) : p[0] === '#' ? `<span class="num">${p.slice(1)}</span>` : `<span class="emo">${p}</span>`;

  /* ---------- Power Voice: any sound makes something wonderful happen ---------- */
  SA.screens.power = { name: 'Power Voice', open(el) {
    SA.menu(el, [{ go: 'fly', name: 'Fly', pic: SA.ace('fly'), c: '#2f9e6e' }, { go: 'city', name: 'Light the City', pic: SA.obj('light'), c: '#c98a12' }, { go: 'echo', name: 'Echo Bot', pic: SA.obj('bot'), c: '#1f8f9c' }]);
  } };

  SA.screens.fly = { name: 'Fly', back: 'power', say: 'Make a sound. Any sound! Ace flies.', open(el) {
    el.innerHTML = '<div class="stage"><canvas></canvas></div>';
    const img = new Image(), bg = new Image(); img.src = 'assets/ace/fly.webp'; bg.src = 'assets/city.webp';
    let y = 0, v = 0, x = 0, lv = 0, note = 0; const stars = [], trail = []; let next = 0;
    const off = M.listen(e => { if (e.type === 'level') lv = e.level; if (e.type === 'sound') S.whoosh(); });
    const scale = [0, 2, 4, 7, 9, 12, 14, 16];
    const stop = SA.canvas($('canvas', el), (c, w, h, dt, t) => {
      const sp = SA.set.calm ? 50 : 90; x += dt * sp * (1 + lv);
      const bh = h, bw = bh * 1344 / 756; if (bg.width) for (let i = -((x * .25) % (bw * 2)); i < w; i += bw * 2) { c.drawImage(bg, i, 0, bw + 1, bh); c.save(); c.translate(i + bw * 2, 0); c.scale(-1, 1); c.drawImage(bg, 0, 0, bw + 1, bh); c.restore(); }
      v += ((lv > .06 ? .25 + lv * .75 : 0) - y) * dt * (lv > .06 ? 5 : 1.6); v *= .9; y += v * dt * 6; y = Math.max(0, Math.min(1, y));
      const aw = Math.min(w * .42, 230), ah = aw * .9, ax = w * .1, ay = h * .74 - y * (h * .7 - 10) + Math.sin(t * 1.6) * 6;
      if ((next -= dt * (1 + lv)) < 0) { next = 1.3; stars.push({ x: w + 40, y: h * (.12 + Math.random() * .6), r: 17, got: 0 }); }
      trail.push({ x: ax + aw * .18, y: ay + ah * .55, l: 1, p: lv }); if (trail.length > 60) trail.shift();
      trail.forEach(p => { p.x -= dt * sp * 1.6; p.l -= dt * .8; if (p.l > 0) { c.globalAlpha = p.l * (.12 + p.p * .5); c.fillStyle = '#f7c04a'; c.beginPath(); c.arc(p.x, p.y, 7 + p.p * 20 * p.l, 0, 7); c.fill(); } }); c.globalAlpha = 1;
      for (const s of stars) {
        s.x -= dt * sp * (1.1 + lv);
        if (!s.got && Math.hypot(s.x - (ax + aw * .55), s.y - (ay + ah * .45)) < aw * .5) { s.got = .01; S.bell(0, 67 + scale[note++ % 8], .16); }
        if (s.got) s.got += dt; const k = s.got ? 1 + s.got * 1.5 : 1; c.globalAlpha = s.got ? Math.max(0, 1 - s.got * 1.3) : 1; c.fillStyle = '#ffd76a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 - 1.571, r = (i % 2 ? .48 : 1) * s.r * k; c.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); } c.fill(); c.globalAlpha = 1;
      }
      while (stars[0] && (stars[0].x < -60 || stars[0].got > 1)) stars.shift();
      if (img.width) { c.save(); c.translate(ax + aw / 2, ay + ah / 2); c.rotate(-v * .5 + .05); c.drawImage(img, -aw / 2, -ah / 2, aw, ah); c.restore(); }
    });
    const b = SA.voiceBar(el, 'Hold to fly'); return () => { off(); stop(); b(); };
  } };

  SA.screens.city = { name: 'Light the City', back: 'power', say: 'Every sound turns on a light!', open(el) {
    const N = 12, H = [46, 70, 55, 82, 62, 90, 58, 76, 50, 86, 64, 72], C = ['#f7c04a', '#5fd3c4', '#ff8a65', '#8fd16f', '#7fb4ff', '#ffb0c8'];
    el.innerHTML = `<div class="stage city"><div class="moon"></div><div class="blds">${H.map((h, i) => `<i style="height:${h}%;--c:${C[i % 6]}">${'<b></b>'.repeat(Math.floor(h / 11) * 2)}</i>`).join('')}</div><div class="cityace">${SA.ace('sing')}</div></div>`;
    const bl = $$('.blds i', el), order = bl.map((_, i) => i).sort(() => Math.random() - .5); let n = 0, busy = false;
    const off = M.listen(async e => {
      if (e.type === 'level') { $('.cityace .ace', el).style.transform = `scale(${1 + e.level * .12})`; return; }
      if (e.type !== 'sound' || busy) return;
      bl[order[n]].classList.add('lit'); S.bell(0, 60 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][n], .2); n++;
      if (n === N) { busy = true; $('.cityace', el).innerHTML = SA.ace('cheer'); S.yay(); M.mute(1.5); await wait(900); await SA.say('You lit up the whole city!'); await wait(2500); if (!el.isConnected) return; bl.forEach(b => b.classList.remove('lit')); $('.cityace', el).innerHTML = SA.ace('sing'); n = 0; busy = false; }
    });
    const b = SA.voiceBar(el, 'Light!'); return () => { off(); b(); };
  } };

  SA.screens.echo = { name: 'Echo Bot', back: 'power', say: 'Say something! Boom Bot says it back.', open(el) {
    el.innerHTML = `<div class="stage mid"><div class="ring"><button class="bot" aria-label="Boom Bot">${SA.obj('bot')}</button></div><p class="hint">Boom Bot is listening</p><div class="chips"><button data-r="1" class="on">My voice</button><button data-r="1.45">Tiny</button><button data-r=".68">Giant</button></div></div>`;
    let rate = 1, busy = false, last; const ring = $('.ring', el), hint = $('.hint', el);
    $$('.chips button', el).forEach(b => b.onclick = () => { rate = +b.dataset.r; $$('.chips button', el).forEach(x => x.classList.toggle('on', x === b)); if (last) echo(); });
    async function echo() { if (busy) return; busy = true; hint.textContent = 'Boom Bot says it back'; ring.classList.add('talk'); const d = last ? S.play(last, rate) : (S.vox(0, 57, .5, .3, 'a'), S.vox(S.now() + .35, 64, .5, .4, 'o'), M.mute(1), .8); await wait((d || 1) * 1000 + 350); ring.classList.remove('talk'); hint.textContent = 'Your turn'; busy = false; }
    $('.bot', el).onclick = echo;
    const off = M.listen(e => { if (e.type === 'level') ring.style.setProperty('--l', e.level); if (e.type === 'end' && !busy) { if (!e.tap) { const b = M.grab(Math.min(3.6, e.dur / 1000 + .75)); if (b) last = b; } echo(); } });
    const b = SA.voiceBar(el, 'Boop'); return () => { off(); b(); last = null; };
  } };

  /* ---------- Say and Go: "Ready, set..." then a real pause that waits for him ---------- */
  SA.screens.saygo = { name: 'Say and Go', open(el) {
    const L = SA.W.go; let i = 0, token = 0, got, open = false, stopTurn = () => {};
    el.innerHTML = `<div class="stage say"><div class="scene"></div><div class="cue">${SA.ace('listen')}<button class="word"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="arc" cx="50" cy="50" r="46" pathLength="100"/></svg><b></b></button></div><p class="heard" role="status"></p><div class="nav"><button class="prev" aria-label="Last word">${SA.ic('prev')}</button><button class="again" aria-label="Do it again">${SA.ic('again')}</button><button class="next" aria-label="Next word">${SA.ic('next')}</button></div></div>`;
    const hd = $('.heard', el), cap = t => { hd.textContent = t; }; SA.checkPill($('.stage', el));
    const sc = $('.scene', el), wd = $('.word', el), arc = $('.arc', el), aceBox = $('.cue .ace', el);
    const pose = p => aceBox.src = `assets/ace/${p}.webp`;
    const paint = it => { const k = it.act === 'pop' ? 6 : 1; sc.className = 'scene a-' + it.act; sc.innerHTML = Array.from({ length: k }, (_, n) => `<span class="it" style="--n:${n};--x:${[8, 38, 66, 20, 52, 74][n]}%;--y:${[10, 2, 14, 52, 46, 56][n]}%">${SA.pic(it.pic)}</span>`).join(''); };
    async function trial(n = 0) {
      const my = ++token, it = L[i], ok = () => my === token && el.isConnected; open = false; stopTurn(); cap('');
      wd.classList.remove('live', 'yes', 'near'); $('b', wd).textContent = it.w; pose('wave'); if (n === 0 || it.act !== 'more') paint(it); if (it.act === 'open') sc.classList.remove('act');
      await wait(350); if (!ok()) return; await SA.say(it.lead + '...'); if (!ok()) return;
      /* expectant pause: nobody talks, nothing nags, the ring shows how long Ace will wait */
      pose('listen'); wd.classList.add('live'); arc.style.transition = 'none'; arc.style.strokeDashoffset = 100; arc.getBoundingClientRect(); arc.style.transition = `stroke-dashoffset ${SA.set.wait}s linear`; arc.style.strokeDashoffset = 0; open = true;
      const G = SA.set.goal; stopTurn = SA.turn(it.w, (k, x) => { if (!open) return; if (k === 'tap' || (k === 'word' && G !== 3) || (k === 'close' && (G === 1 || G === 2 || G === 4))) return got(k); cap(x ? `I heard "${x}"` : 'I heard you!'); if (k === 'sound' && G === 1) got('sound'); else { wd.classList.add('near'); S.bell(0, 72, .1); } });
      const how = await Promise.race([new Promise(r => got = r), wait(SA.set.wait * 1000).then(() => 'time')]); if (!ok()) return; open = false; stopTurn();
      /* gold and sparkles only when the word was really heard; a sound gets a warm, different reply */
      const said = how === 'word' || how === 'star'; wd.classList.remove('live', 'near');
      if (said || how === 'close') { wd.classList.add('yes'); S.yay(); pose('cheer'); SA.sparkleOn(wd, 22); cap(said ? `You said ${it.w}!` : 'So close! Great try!'); } else { pose('sing'); if (how !== 'time') { wd.classList.add('near'); S.bell(0, 74, .14); } if (how === 'time' || how === 'tap') cap(''); }
      sc.classList.add('act'); fx(it); SA.say(it.w + '!');
      if (it.act === 'open') sc.insertAdjacentHTML('beforeend', `<span class="it peek">${SA.petPic(SA.rand(['dino', 'pup', 'kitten', 'bunny']), 'wave')}</span>`);
      if (it.act === 'more') sc.insertAdjacentHTML('beforeend', `<span class="it" style="--n:${n + 1}">${SA.pic(it.pic)}</span>`);
      await wait(3600); if (!ok()) return; sc.classList.remove('act');
      if (n < 4) trial(n + 1); else { i = (i + 1) % L.length; trial(); }
    }
    const fx = it => { const t = S.now() + .05; ({ drive: () => S.whoosh(t), up: () => S.whoosh(t), pop: () => { for (let k = 0; k < 6; k++) S.pop(t + k * .14, k); }, on: () => S.bell(t, 72), more: () => S.pluck(t, 67), bounce: () => [0, .4, .75, 1.05].forEach((d, k) => S.kick(t + d, .5 - k * .1)), wiggle: () => { S.vox(t, 62, .4, .12, 'o'); S.vox(t + .25, 62, .4, .12, 'o'); }, open: () => { S.pop(t, 4); S.bell(t + .3, 79, .15); }, boom: () => { S.kick(t, .8); S.sub(t, 33, .6, 1.2); } })[it.act](); };
    const win = how => { if (open) { SA.count('taps', L[i].w); got(how); } };
    wd.onclick = () => open ? win('tap') : SA.say(L[i].w);
    const off = M.listen(e => { if (open && !e.tap && SA.set.goal === 2 && e.type === 'level' && e.dur > 500) { cap('I heard you!'); got('sound'); } });
    SA.onStar = w => { if (open) got('star'); return L[i].w; };
    $('.next', el).onclick = () => { SA.hush(); i = (i + 1) % L.length; trial(); }; $('.prev', el).onclick = () => { SA.hush(); i = (i + L.length - 1) % L.length; trial(); }; $('.again', el).onclick = () => { SA.hush(); trial(); };
    const b = SA.voiceBar(el, 'Tap'); trial(); return () => { token++; off(); stopTurn(); b(); SA.onStar = null; };
  } };

  /* ---------- Beat and Say: sing a two-beat word while tapping two tuned drums ---------- */
  SA.screens.beatsay = { name: 'Beat and Say', open(el) {
    const L = SA.W.beats; let i = 0, token = 0, step = 0, hit = [0, 0], stopTurn = () => {}; const N = [57, 62];
    el.innerHTML = `<div class="stage bs"><div class="steps"><span>Listen</span><span>Together</span><span>Your turn</span></div><div class="bspic"></div><div class="drums"><button data-d="0"></button><button data-d="1"></button></div><p class="heard" role="status"></p><div class="nav"><button class="prev" aria-label="Last word">${SA.ic('prev')}</button><button class="again" aria-label="Do it again">${SA.ic('again')}</button><button class="next" aria-label="Next word">${SA.ic('next')}</button></div></div>`;
    const dr = $$('.drums button', el), st = $$('.steps span', el);
    const word = () => { const [a, b, , sp] = L[i]; return a + (sp || a === b ? ' ' : '') + b; };
    const light = k => { dr[k].classList.remove('hit'); dr[k].getBoundingClientRect(); dr[k].classList.add('hit'); };
    const sing = (k, t, v = .55) => { S.vox(t, N[k], v, .55, 'a'); S.kick(t, .45); S.bell(t, N[k] + 12, .1); };
    const model = async () => { const t = S.now() + .1; [0, 1].forEach(k => { sing(k, t + k * .75); S.at(t + k * .75, () => light(k)); }); M.mute(1.7); await wait(1650); await SA.say(word(), { rate: .55 }); };
    const show = s => { step = s; st.forEach((x, k) => x.classList.toggle('on', k === s)); };
    async function run() {
      const my = ++token, ok = () => my === token && el.isConnected; const [a, b, p] = L[i]; dr[0].textContent = a; dr[1].textContent = b; $('.bspic', el).innerHTML = SA.pic(p); dr.forEach(d => d.classList.remove('hit', 'inv'));
      show(0); await wait(500); for (let r = 0; r < 2; r++) { if (!ok()) return; await model(); await wait(500); }
      if (!ok()) return; show(1); for (let r = 0; r < 3; r++) { if (!ok()) return; await model(); await wait(450); }
      if (!ok()) return; show(2); hit = [0, 0]; dr[0].classList.add('inv'); $('.bspic', el).classList.add('live');
      stopTurn = SA.turn(word(), (k, x) => { if (step !== 2) return; if (k !== 'sound') return cheer(k === 'word' ? `You said ${word()}!` : k === 'close' ? 'So close! Great try!' : ''); hd.textContent = x ? `I heard "${x}"` : 'I heard you!'; if (SA.ear.on()) S.bell(0, 72, .1); else cheer('I heard you!'); });
    }
    const hd = $('.heard', el); SA.checkPill($('.stage', el));
    const cheer = m => { stopTurn(); hd.textContent = m || ''; if (/^You|^So/.test(m)) S.yay(); $('.bspic', el).classList.remove('live'); dr.forEach(d => d.classList.remove('inv')); SA.sparkleOn($('.bspic', el)); S.at(S.now() + .7, async () => { if (!el.isConnected) return; const my = token; await SA.say(word() + '!'); await wait(1800); if (my !== token) return; i = (i + 1) % L.length; run(); }); show(0); };
    dr.forEach((d, k) => d.onpointerdown = e => { e.preventDefault(); sing(k, 0); M.mute(.5); light(k); if (step === 2) { hit[k] = 1; d.classList.remove('inv'); if (!hit[1]) dr[1].classList.add('inv'); if (hit[0] && hit[1]) { SA.count('taps', word()); cheer(); } } });
    const off = M.listen(e => { if (e.type === 'level') $('.bspic', el).style.setProperty('--l', e.level); });
    SA.onStar = () => word();
    const go = d => { SA.hush(); stopTurn(); hd.textContent = ''; i = (i + d + L.length) % L.length; $('.bspic', el).classList.remove('live'); run(); };
    $('.next', el).onclick = () => go(1); $('.prev', el).onclick = () => go(-1); $('.again', el).onclick = () => go(0);
    const b = SA.voiceBar(el, 'Say it'); run(); return () => { token++; off(); stopTurn(); b(); SA.onStar = null; };
  } };
})();
