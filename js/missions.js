/* Hero Missions: eight levels that go from "any sound" to two words together. Data lives in SA.W.levels. Nothing is locked. */
(function () {
  const { $, $$, wait, snd: S, mic: M } = SA, LV = SA.W.levels, played = () => SA.set.lv || (SA.set.lv = {});
  const stars = n => [1, 2, 3].map(i => `<i class="${(played()[n] || 0) >= i ? 'on' : ''}">★</i>`).join('');

  SA.screens.missions = { name: 'Hero Missions', open(el) {
    el.innerHTML = `<div class="map">${LV.map((l, n) => `<button class="lvb" data-go="mission:${n}" style="--c:${l.c}"><em>${n + 1}</em>${SA.pic(l.pic)}<span><b>${l.name}</b><small>${l.tag}</small></span><span class="stars" aria-label="Played ${played()[n] || 0} times">${stars(n)}</span></button>`).join('')}</div>`;
  } };

  const RUN = {
    /* 1 and 5: light the city, with any sound or with the word */
    any(el, l, x) { const c = SA.city(el, { any: true, n: l.turns, done: x.done }); return c.stop; },
    city(el, l, x) { const c = SA.city(el, { any: false, n: l.turns, done: x.done, word: 'zap' }); SA.checkPill($('.stage', el), true); SA.onStar = () => { c.lit('You said zap!'); return 'zap'; }; return c.stop; },

    /* 2: hold a sound to fill the rocket. Every try counts for something: the fuel never drops below half of his best. */
    long(el, l, x) {
      el.innerHTML = `<div class="stage rocket"><p class="heard" role="status"></p><div class="sky"><div class="rk"><span class="emo">🚀</span></div></div><div class="fuel"><i></i></div><div class="dots">${'<i></i>'.repeat(l.turns.length)}</div></div>`;
      const bar = $('.fuel i', el), rk = $('.rk', el), cap = t => $('.heard', el).textContent = t; let i = 0, base = 0, tries = 0, busy = false, f = 0; const show = v => { f = v; bar.style.transform = `scaleX(${Math.min(1, v)})`; rk.style.setProperty('--s', v); };
      async function launch() { busy = true; show(1); cap('Blast off!'); $$('.dots i', el)[i].classList.add('on'); rk.classList.add('go'); S.whoosh(0); S.sub(0, 30, .5, 1.6, 54); M.mute(1.8); await wait(1900); if (!el.isConnected) return; if (++i === l.turns.length) return x.done(); rk.classList.remove('go'); show(0); base = 0; tries = 0; cap(''); await SA.say('Make a long sound!'); busy = false; }
      const off = M.listen(e => { if (busy) return; if (e.type === 'level' && e.dur) { const v = base + e.dur / 1000 / l.turns[i] * (1 - base); if (v > f) show(v); if (v >= 1) launch(); } if (e.type === 'end') { base = Math.min(.5, Math.max(base, f * .5)); show(base); cap('Good sound! Make it longer!'); if (++tries % 2 === 0) { S.vox(0, 57, .4, 1.5, 'a'); M.mute(1.8); } } });
      SA.onStar = () => { if (!busy) launch(); return 'long sound'; }; return off;
    },

    /* 3: knock with his voice, two or three separate sounds */
    again(el, l, x) {
      el.innerHTML = '<div class="stage door"><p class="heard" role="status"></p><div class="dr"><div class="who"></div><div class="leaf"><span></span></div></div><div class="dots big"></div></div>';
      const d = $('.dr', el), dots = $('.dots', el), cap = t => $('.heard', el).textContent = t; let i = 0, n = 0, busy = false, idle;
      const set = () => { n = 0; d.classList.remove('open'); $('.who', el).innerHTML = SA.pic(l.turns[i][1]); dots.innerHTML = '<i></i>'.repeat(l.turns[i][0]); nudge(); };
      const nudge = () => { clearTimeout(idle); idle = setTimeout(() => { if (busy || !el.isConnected) return; for (let k = 0; k < l.turns[i][0]; k++) S.wood(S.now() + .1 + k * .45, 60, .35); M.mute(1.8); nudge(); }, SA.set.wait * 1500); };
      const knock = async () => { if (busy) return; const D = $$('.dots i', el); D[n++].classList.add('on'); S.wood(0, 60, .4); S.kick(0, .4); d.classList.remove('kn'); d.getBoundingClientRect(); d.classList.add('kn'); nudge(); if (n < D.length) return cap('One more!'); busy = true; clearTimeout(idle); cap(''); M.mute(3); await wait(450); d.classList.add('open'); S.yay(); await wait(700); await SA.say('hi'); await wait(1300); if (!el.isConnected) return; if (++i === l.turns.length) return x.done(); set(); await wait(600); await SA.say(l.turns[i][0] === 3 ? 'Make three sounds!' : 'Make two sounds!'); busy = false; };
      const off = M.listen(e => e.type === 'sound' && knock()); d.onclick = knock; SA.onStar = () => { knock(); return 'knock'; }; set(); return () => { off(); clearTimeout(idle); };
    },

    /* 4 and 6: one word makes it happen */
    word(el, l, x) { return turns(el, l, x, (t, u) => { const [w, pic, lead, act] = t, it = { w, pic, act: act || ({ boom: 'boom', choo: 'drive', beep: 'drive' }[w] || 'wiggle') }; SA.scene(u.sc, it); $('b', u.wd).textContent = w; return { words: [w], model: w, say: w + '!', lead: lead + '...', end: () => SA.act(u.sc, it) }; }); },

    /* 7: two pictures. He picks with a word or a finger, and the app takes his answer either way */
    pick(el, l, x) {
      return turns(el, l, x, (t, u) => { u.sc.className = 'scene two'; u.sc.innerHTML = t.map(p => `<button class="ch" data-w="${p[0]}">${SA.pic(p[1])}<b>${p[0]}</b></button>`).join(''); $('b', u.wd).textContent = '?'; const words = t.map(p => p[0]);
        $$('.ch', u.sc).forEach(b => b.onclick = () => { if (u.t && u.t.got) { SA.count('taps', b.dataset.w); u.t.got('tap', b.dataset.w); } });
        return { words, model: words.join(' or '), modelSay: words.join(' '), lead: [words[0] + '?', words[1] + '?'], end: r => { const w = r.word || SA.rand(words); $$('.ch', u.sc).forEach(b => b.classList.toggle(b.dataset.w === w ? 'yes' : 'no', true)); S.bell(0, 72); return w + '!'; } }; });
    },

    /* 8: two words. One of the two still counts: Ace adds the other, which is how phrases grow */
    two(el, l, x) {
      return turns(el, l, x, (t, u) => { const [a, b, pic, act] = t, it = { pic: pic === 'fly' ? 'ace' : pic, act }; SA.scene(u.sc, it); $('b', u.wd).innerHTML = `<span>${a}</span><span>${b}</span>`; const sp = $$('b span', u.wd);
        return { words: [a + ' ' + b, a, b], model: a + ' ' + b, say: a + ' ' + b + '!', lead: a + ' ' + b, half: w => { sp.forEach(s => s.classList.toggle('on', s.textContent === w)); u.cap(`You said ${w}! Now ${a} ${b}!`); S.bell(0, 79, .15); }, end: () => { sp.forEach(s => s.classList.add('on')); SA.act(u.sc, it); } }; });
    }
  };
  function turns(el, l, x, make) {
    el.innerHTML = `<div class="stage say mis"><div class="scene"></div>${SA.cueHTML}<div class="dots">${'<i></i>'.repeat(l.turns.length)}</div></div>`; SA.checkPill($('.stage', el));
    const u = { sc: $('.scene', el), wd: $('.word', el), cap: t => { $('.heard', el).textContent = t; }, t: null }, pose = p => SA.pose($('.cue .ace', el), p); let on = true, i = 0, cur; const ok = () => on && el.isConnected;
    (async () => {
      await x.intro; for (; i < l.turns.length; i++) {
        if (!ok()) return; u.cap(''); u.wd.classList.remove('yes', 'near', 'live'); pose('wave'); u.sc.classList.remove('act', 'helped'); cur = make(l.turns[i], u); u.t = null; await wait(350);
        for (const s of [].concat(cur.lead)) { if (!ok()) return; await SA.say(s); await wait(150); } if (!ok()) return; pose('listen');
        u.t = { words: cur.words, model: cur.model, half: cur.half, say: cur.modelSay, wd: u.wd, cap: u.cap, ok }; const r = await SA.tryWord(u.t); if (!r || !ok()) return; u.t.got = null; const w = r.how === 'tap' && !r.word ? cur.words[0] : r.word || cur.words[0];
        const said = SA.reply(u.wd, r, w, u.cap, pose); u.sc.classList.toggle('helped', !said); if (r.how === 'time' && l.type === 'pick') u.cap('Ace picks one!'); const line = cur.end(r) || cur.say; $$('.dots i', el)[i].classList.add(said ? 'on' : 'ok'); SA.say(line); await wait(3300);
      } if (ok()) x.done();
    })();
    u.wd.onclick = () => { if (u.t && u.t.got && l.type !== 'pick') { SA.count('taps', cur.words[0]); u.t.got('tap'); } else if (cur) SA.say(cur.model); }; SA.onStar = () => { if (u.t && u.t.got) u.t.got('star', cur.words[0]); return cur ? cur.words[0] : 'new sound'; };
    return () => { on = false; if (u.t && u.t.got) u.t.got('time'); };
  }

  SA.screens.mission = { name: 'Mission', back: 'missions', open(el, n) {
    n = +n; const l = LV[n]; let stop, bar, gone = false; $('#title').textContent = l.name;
    const done = () => {
      if (gone) return; stop && stop(); bar(); stop = bar = null; SA.onStar = null; played()[n] = Math.min(3, (played()[n] || 0) + 1); SA.save(); const nx = LV[n + 1];
      el.innerHTML = `<div class="stage mid won">${SA.ace('cheer')}<h2>Mission complete!</h2><div class="stars">${stars(n)}</div><div class="chips"><button class="ag">Play again</button>${nx ? `<button class="on" data-go="mission:${n + 1}">Next: ${nx.name}</button>` : '<button class="on" data-go="missions">All missions</button>'}</div></div>`; $('.ag', el).onclick = () => SA.go('mission:' + n); S.yay(); SA.sparkleOn($('.won .ace', el), 24); (async () => { for (const t of ['jump', 'dance', 'clap', 'proud']) { const i = $('.won .ace', el); if (!i) return; await SA.trick(i, t, 'cheer'); } })(); SA.say('Mission complete! You are a hero!');
    };
    const intro = SA.say(l.say); stop = RUN[l.type](el, l, { done, intro }); bar = SA.voiceBar(el, { long: 'Hold', again: 'Knock', any: 'Light!', city: 'Zap!' }[l.type] || 'Tap');
    return () => { gone = true; stop && stop(); bar && bar(); SA.onStar = null; };
  } };
})();
