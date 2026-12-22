/* Hero Pets: the pet does whatever he says or taps. It never gets sick, sad or lost if he stays away. */
(function () {
  const { $, $$, snd: S, mic: M, wait, esc } = SA;
  const P = SA.PETS = {
    dino: { name: 'Dino', names: ['Rex', 'Spike', 'Chomp'], c: '#d9603b', ex: 'webp', cry: () => { S.vox(0, 45, .7, .5, 'a'); } },
    pup: { name: 'Puppy', names: ['Bolt', 'Max', 'Scout'], c: '#2f9e6e', ex: 'webp', cry: () => { S.vox(0, 62, .5, .12, 'o'); S.vox(S.now() + .24, 62, .5, .12, 'o'); } },
    kitten: { name: 'Kitten', names: ['Shadow', 'Ziggy', 'Boots'], c: '#4a6fc4', ex: 'webp', cry: () => S.vox(0, 74, .4, .5, 'e') },
    bunny: { name: 'Bunny', names: ['Zoom', 'Hopper', 'Cotton'], c: '#1f8f9c', ex: 'webp', cry: () => { S.pop(0, 3); S.pop(S.now() + .15, 6); } }
  };
  /* word on the button, pose, picture, movement, sound */
  const DO = [['eat', 'eat', '🍽️', 'nom', () => [0, .3, .6].forEach(d => S.wood(S.now() + d, 60, .3))], ['drink', 'drink', '🥤', 'nom', () => [0, .25, .5, .75].forEach(d => S.drop(S.now() + d, 60, .2))], ['ball', 'run', 'ball', 'dash', () => [0, .35, .65].forEach(d => S.tom(S.now() + d, 50, .4))], ['dance', 'dance', '🎵', 'boogie', () => { for (let s = 0; s < 16; s++) SA.trap(s, S.now() + .05 + s * .17, { root: 33, mel: [0, 3, 7, 10] }); }], ['bath', 'bath', '🛁', 'boogie', () => [0, .2, .35, .6, .8, 1].forEach((d, i) => S.pop(S.now() + d, i))], ['hug', 'hug', '🤗', 'nom', () => [0, .2, .4].forEach((d, i) => S.bell(S.now() + d, 72 + i * 4, .15))], ['jump', 'dance', '⬆️', 'leap', () => S.whoosh(0)], ['sleep', 'sleep', '🌙', 'snooze', () => [76, 72, 69, 64].forEach((m, i) => S.bell(S.now() + i * .4, m, .12))]];
  SA.petPic = (k, pose = 'sit') => `<img class="obj" src="assets/pets/${k}/${pose}.webp" alt="" draggable="false">`;
  SA.screens.pets = { name: 'Hero Pets', open(el) {
    const mine = SA.set.pets || (SA.set.pets = {}); el.innerHTML = `<div class="menu">${Object.entries(P).map(([k, p]) => `<button class="tile" data-go="pet:${Object.keys(P).indexOf(k)}" style="--c:${p.c}">${SA.petPic(k, 'wave')}<b>${esc((mine[k] || {}).name || p.name)}</b></button>`).join('')}</div>`;
  } };
  SA.screens.pet = { name: 'Hero Pet', back: 'pets', open(el, n) {
    const k = Object.keys(P)[n], p = P[k], all = SA.set.pets || (SA.set.pets = {}); let d = all[k], want = 0, open = false, tk = 0, got, stopTurn = () => {};
    if (!d) { /* first visit: pick a name */
      el.innerHTML = `<div class="stage mid namer">${SA.petPic(k, 'wave')}<h2>Pick a name</h2><div class="chips">${p.names.map(x => `<button data-nm="${x}">${x}</button>`).join('')}</div></div>`; p.cry(); setTimeout(() => el.isConnected && SA.say('Pick a name!'), 800);
      $$('[data-nm]', el).forEach(b => b.onclick = async () => { all[k] = { name: b.dataset.nm, hearts: 0 }; SA.save(); S.yay(); await SA.say('Hi, ' + b.dataset.nm + '!'); if (el.isConnected) SA.go('pet:' + n); }); return;
    }
    const DEC = ['ball', 'drum', 'box', 'light', 'hat', 'train'];
    el.innerHTML = `<div class="stage petst"><div class="yard"><div class="deco"></div><div class="bub2"></div><p class="heard" role="status"></p><button class="petb" aria-label="${esc(d.name)}"></button><div class="hearts" aria-label="Hearts"></div></div><div class="acts">${DO.map((a, i) => `<button data-a="${i}">${a[2] === 'ball' ? SA.obj('ball') : `<span class="emo">${a[2]}</span>`}<b>${a[0]}</b></button>`).join('')}</div></div>`; $('#title').textContent = d.name;
    const note = x => { $('.heard', el).textContent = x; }; SA.checkPill($('.stage', el)); const pb = $('.petb', el), bub = $('.bub2', el), btn = $$('.acts button', el); const pose = (x, mv = '') => { pb.innerHTML = SA.petPic(k, x); pb.className = 'petb ' + mv; };
    const hearts = () => { $('.hearts', el).textContent = '💚 ' + d.hearts; $('.deco', el).innerHTML = DEC.slice(0, Math.floor(d.hearts / 6)).map(SA.obj).join(''); };
    async function act(i, how) { const my = ++tk; open = false; stopTurn(); bub.classList.remove('show'); btn.forEach((b, x) => b.classList.toggle('want', false) || b.classList.toggle('on', x === i)); const a = DO[i]; if (how) { d.hearts++; SA.save(); hearts(); SA.sparkleOn(pb, 10); } SA.say(a[0] + '!'); pose(a[1], a[3]); a[4](); await wait(3400); if (my !== tk) return; btn[i].classList.remove('on'); pose('sit'); idle(my); }
    /* the pet shows what it wants, then waits: his sound or his tap makes it happen */
    async function idle(my) { await wait(1800); if (my !== tk || !el.isConnected) return; want = Math.floor(Math.random() * DO.length); const a = DO[want]; bub.innerHTML = a[2] === 'ball' ? SA.obj('ball') : `<span class="emo">${a[2]}</span>`; bub.classList.add('show'); btn[want].classList.add('want'); await SA.say(d.name + ' wants...'); if (my !== tk) return; open = true; stopTurn(); let miss = 0; stopTurn = SA.turn(a[0], (k, w, o) => { if (SA.counts(k)) return got(k); note(o ? `I heard "${o}". Say ${a[0]}!` : `I heard you! Say ${a[0]}!`); if (++miss < 3) SA.say(a[0] + '!'); }); const r = await Promise.race([new Promise(q => got = q), wait(SA.set.wait * 2600)]); if (my !== tk) return; note(r === 'word' ? `You said ${a[0]}!` : r === 'close' ? 'So close! Great try!' : ''); act(want, r); }
    btn.forEach((b, i) => b.onclick = () => { SA.count('taps', DO[i][0]); act(i, true); }); pb.onclick = () => { p.cry(); pb.classList.remove('leap'); pb.getBoundingClientRect(); pb.classList.add('leap'); };
    const off = M.listen(e => { if (e.type !== 'sound') return; { pb.classList.remove('leap'); pb.getBoundingClientRect(); pb.classList.add('leap'); S.bell(0, 76, .1); } });
    SA.onStar = () => DO[want][0]; hearts(); pose('wave'); p.cry(); const v = SA.voiceBar(el, 'Tap'); idle(tk); return () => { tk++; off(); stopTurn(); v(); SA.onStar = null; };
  } };
})();
