/* Songs: Ace calls, then it is his turn */
(function () {
  const { $, $$, snd: S, mic: M } = SA;
  const trap = (s, t, k = {}) => {            // one 16-step bar of laid-back trap, s = step number
    const b = s % 16, bar = Math.floor(s / 16), r = k.root || 33;
    if (b === 0 || b === 10 || (bar % 2 && b === 7)) { S.kick(t, .55); S.sub(t, r + (bar % 4 === 3 ? 3 : bar % 4 === 2 ? -4 : 0), .5, b === 10 ? .45 : .8, b === 10 && bar % 2 ? r + 5 : 0); }
    if (b === 8) S.clap(t, .3);
    if (b % 2 === 0) S.hat(t, .07); else if (bar % 2 && b > 12) S.hat(t, .05); if (b === 14) S.hat(t, .05, true);
    if (b % 4 === 0 && k.mel) S.bell(t, r + 36 + k.mel[(b / 4 + bar) % 4], .1); if (b === 6 && k.mel) S.pluck(t, r + 24 + k.mel[bar % 4], .1);
  };
  SA.trap = trap;

  SA.screens.songs = { name: 'Songs', open(el) {
    SA.menu(el, [...SA.W.tracks.map((s, i) => ({ go: 'track:' + i, name: s.name, pic: SA.pic(s.pic), c: s.c })), ...SA.W.songs.map((s, i) => ({ go: 'song:' + i, name: s.name, pic: SA.pic(s.pic), c: s.c }))]);
  } };

  /* Round 1: Ace says the lead and the word, then leaves a bar for him.
     Round 2: Ace stops just before the word, leaving it open to fill in. */
  SA.screens.song = { name: 'Song', back: 'songs', open(el, n) {
    const sg = SA.W.songs[n]; let clock, line = 0, round = 0, tm = [];
    el.innerHTML = `<div class="stage song" style="--c:${sg.c}"><div class="lights">${'<i></i>'.repeat(9)}</div><div class="singer">${SA.ace('sing')}</div><p class="lead"></p><button class="card"></button><div class="dots"><i></i><i></i><i></i><i></i></div><button class="bigplay" aria-label="Stop">${SA.ic('stop')}</button></div>`;
    const card = $('.card', el), lead = $('.lead', el), dots = $$('.dots i', el), li = $$('.lights i', el), bp = $('.bigplay', el), ace = $('.singer .ace', el);
    const setLine = () => { const l = sg.lines[line]; lead.textContent = l[0]; card.innerHTML = `${SA.pic(l[2])}<b>${l[1]}</b>`; card.classList.remove('turn'); };
    card.onclick = () => { SA.say(sg.lines[line][1]); SA.count('taps', sg.lines[line][1]); SA.sparkleOn(card, 8); };
    const stop = () => { clock && clock.stop(); clock = null; tm.forEach(clearTimeout); tm = []; SA.hush(); bp.innerHTML = SA.ic('play'); bp.setAttribute('aria-label', 'Play'); };
    const start = () => {
      line = round = 0; setLine(); bp.innerHTML = SA.ic('stop'); bp.setAttribute('aria-label', 'Stop');
      clock = S.clock(sg.bpm, (s, t) => {
        trap(s, t, sg); const b = s % 16, bar = Math.floor(s / 16);
        if (b % 4 === 0) tm.push(S.at(t, () => { li.forEach((x, i) => x.classList.toggle('on', (i + b / 4 + bar) % 3 === 0)); ace.classList.toggle('dip'); dots.forEach((d, i) => d.classList.toggle('on', phase === 1 && i <= b / 4)); }));
        if (bar < 1) return; const ph = (bar - 1) % 2;
        if (b === 0) tm.push(S.at(t, () => { phase = ph; const l = sg.lines[line]; if (ph === 0) { setLine(); ace.src = 'assets/ace/sing.webp'; SA.say(round ? l[0] + '...' : l[0] + ' ' + l[1], { rate: Math.min(1, SA.set.rate + .1) }); } else { card.classList.add('turn'); ace.src = 'assets/ace/listen.webp'; } }));
        if (ph === 1 && b === 12 && round) tm.push(S.at(t, () => SA.say(sg.lines[line][1])));
        if (ph === 1 && b === 15) tm.push(S.at(t + .05, () => { if (++line >= sg.lines.length) { line = 0; if (++round > 1) { stop(); ace.src = 'assets/ace/cheer.webp'; S.yay(); } } }));
        if (tm.length > 200) tm = tm.slice(-60);
      });
    }; let phase = -1;
    bp.onclick = () => clock ? stop() : start(); SA.onStar = () => sg.lines[line][1]; start();
    return () => { stop(); SA.onStar = null; };
  } };

  SA.screens.track = { name: 'Song', back: 'songs', open(el, n) {
    const tr = SA.W.tracks[n]; el.innerHTML = `<div class="stage song" style="--c:${tr.c}"><div class="lights">${'<i></i>'.repeat(9)}</div><div class="singer">${SA.ace('sing')}</div><div class="tapwords">${tr.words.map(([w, p]) => `<button data-w="${w}">${SA.pic(p)}<b>${w}</b></button>`).join('')}</div><button class="bigplay" aria-label="Play">${SA.ic('play')}</button></div>`;
    const a = new Audio('assets/songs/' + tr.file); a.volume = Math.min(1, SA.set.vol * .75); const bp = $('.bigplay', el), ace = $('.singer .ace', el), li = $$('.lights i', el); let k = 0;
    const id = setInterval(() => { if (a.paused) return; k++; ace.classList.toggle('dip'); li.forEach((x, i) => x.classList.toggle('on', (i + k) % 3 === 0)); }, 60000 / tr.bpm);
    const show = () => { bp.innerHTML = SA.ic(a.paused ? 'play' : 'stop'); bp.setAttribute('aria-label', a.paused ? 'Play' : 'Stop'); }; a.onplay = a.onpause = a.onended = show;
    bp.onclick = () => a.paused ? a.play() : a.pause(); $$('.tapwords button', el).forEach(b => b.onclick = () => { SA.count('taps', b.dataset.w); SA.sparkleOn(b, 8); if (a.paused) SA.say(b.dataset.w); else S.bell(0, 76, .15); });
    a.play().catch(show); return () => { clearInterval(id); a.pause(); };
  } };
})();
