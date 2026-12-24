/* Home screen and moving between screens */
(function () {
  const { $, $$ } = SA; const main = $('#main'), top = $('#top'); let close, cur = '';
  SA.screens.home = { open(el) {
    const T = [['missions', 'Hero Missions', SA.ace('fly'), '#b5482a'], ['power', 'Power Voice', SA.ace('sing'), '#2f9e6e'], ['saygo', 'Say and Go', SA.obj('car'), '#d9603b'], ['beatsay', 'Beat and Say', SA.obj('drum'), '#4a6fc4'], ['pets', 'Hero Pets', SA.petPic('dino', 'wave'), '#1f8f9c'], ['songs', 'Songs', SA.obj('bot'), '#8a4a8f'], ['beats', 'Beat Maker', '<svg class="obj" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="14" fill="#123547"/>' + ['#ff8a65', '#f7c04a', '#8fd16f', '#5fd3c4', '#7fb4ff', '#ffb0c8', '#f7c04a', '#ff8a65', '#5fd3c4'].map((c, i) => `<rect x="${15 + i % 3 * 25}" y="${15 + Math.floor(i / 3) * 25}" width="20" height="20" rx="5" fill="${c}"/>`).join('') + '</svg>', '#c98a12'], ['stories', 'Stories', SA.petPic('pup', 'wave'), '#8a5a33'], ['school', 'Hero School', '<span class="num">ABC</span>', '#3d7a3a'], ['chill', 'Chill Cave', SA.ace('calm'), '#2a6f86'], ['day', 'My Day', '<svg class="obj" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#fff8e6"/><path d="M50 50V8a42 42 0 0 1 30 72z" fill="#f7c04a"/><circle cx="50" cy="50" r="6" fill="#123547"/></svg>', '#566b2f'], ['talk', 'Talk', `<span class="bub">${SA.ic('talk')}</span>`, '#7a5230']];
    el.innerHTML = `<div class="home"><div class="hero"><h1>Super Ace</h1><button class="hi" aria-label="Say hi to Ace">${SA.ace('wave')}</button></div><div class="tiles">${T.map(t => `<button class="tile" data-go="${t[0]}" style="--c:${t[3]}">${t[2]}<b>${t[1]}</b></button>`).join('')}</div><button class="gear" data-go="grown">${SA.ic('gear')} Grown-ups</button></div>`;
    const h = $('.hi', el); /* Ace is alive on the home screen: he blinks, looks around and does a trick now and then */ (async () => { const i = $('img', h), T = ['hi', 'jump', 'dance', 'clap', 'proud', 'walk', 'boom', 'point']; let n = 0; while (i.isConnected) { await new Promise(r => setTimeout(r, 2600)); if (!i.isConnected || i._busy) continue; if (/rest|wave/.test(i.src)) { i.src = 'assets/ace/blink.webp'; await new Promise(r => setTimeout(r, 150)); i.src = 'assets/ace/rest.webp'; } if (++n % 3 === 0) await SA.trick(i, T[n / 3 % T.length]); } })(); h.onclick = () => { SA.unlock(); const i = $('img', h), p = SA.rand([['cheer', 'Woo!'], ['sing', 'La la la!'], ['wave', 'Hi, Ace!']]); SA.trick(i, SA.rand(Object.keys(SA.TRICKS))); SA.say(p[1]); SA.sparkleOn(h, 10); };
  } };
  SA.go = (id, fromHash) => {
    const [k, n] = id.split(':'), s = SA.screens[k]; if (!s) return SA.go('home');
    SA.unlock(); SA.hush(); if (close) { try { close(); } catch (e) { console.error(e); } } close = null; SA.onStar = null; const prev = cur; cur = id;
    if (!['power', 'sounds', 'fly', 'city', 'echo', 'saygo', 'beatsay', 'stories', 'story', 'pets', 'pet', 'missions', 'mission', 'does', 'mouth', 'party', 'cards', 'deck', 'duo', 'spell'].includes(k)) SA.mic.stop();
    main.innerHTML = ''; main.className = 's-' + k; const el = document.createElement('div'); el.className = 'screen'; main.append(el); scrollTo(0, 0);
    top.hidden = k === 'home'; $('#title').textContent = k === 'story' ? SA.W.stories[n].name : k === 'song' ? SA.W.songs[n].name : k === 'track' ? SA.W.tracks[n].name : s.name || '';
    $('#homeb').dataset.go = s.back || 'home'; $('#homeb').innerHTML = SA.ic(s.back ? 'prev' : 'home'); $('#homeb').setAttribute('aria-label', s.back ? 'Back' : 'Home');
    const tb = $('#talkb'); tb.hidden = k === 'grown'; tb.innerHTML = k === 'talk' && prev && prev !== 'talk' ? SA.ic('x') : SA.ic('talk') + '<span>Talk</span>'; tb.dataset.go = k === 'talk' ? (prev && prev !== 'talk' ? prev : 'home') : 'talk'; tb.setAttribute('aria-label', k === 'talk' ? 'Close Talk' : 'Talk');
    $('#starb').hidden = !['sounds', 'saygo', 'beatsay', 'song', 'track', 'story', 'fly', 'city', 'echo', 'talk', 'pet', 'find', 'colors', 'count', 'letters', 'copy', 'mission', 'does', 'mouth', 'deck', 'findabc', 'little', 'findnum', 'howmany', 'nextup'].includes(k);
    close = s.open(el, +n); if (s.say) SA.say(s.say);
    if (!fromHash) { try { history.replaceState(null, '', k === 'home' ? '#home' : '#' + id.replace(':', '-')); } catch (e) {} }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { SA.go(b.dataset.go); SA.snd.pop(0, 1); } });
  /* star: hold for most of a second, so little hands don't set it off by accident */
  const sb = $('#starb'); let st; sb.innerHTML = SA.ic('star');
  const dn = e => { e.preventDefault(); if (st) return; sb.classList.add('hold'); st = setTimeout(() => { sb.classList.remove('hold'); const w = SA.onStar ? SA.onStar() : 'new sound', m = SA.mic; SA.count('stars', w); if (SA.onStar && m.last && performance.now() - m.lastAt < 9000) { SA.ear.teach(w, m.last); m.last = null; } SA.sparkleOn(sb); SA.snd.yay(); }, 700); }, up = () => { clearTimeout(st); st = 0; sb.classList.remove('hold'); };
  sb.onpointerdown = dn; sb.onpointerup = sb.onpointerleave = sb.onpointercancel = up; sb.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) dn(e); }; sb.onkeyup = up;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { SA.mic.stop(); SA.hush(); if (cur && cur !== 'home' && cur !== 'grown') SA.go('home'); } });
  document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input,a')) e.preventDefault(); });
  document.body.classList.toggle('calm', SA.set.calm); SA.loadMedia(); SA.loadPack();
  $('#start').onclick = () => { SA.unlock(); $('#splash').remove(); SA.go('home'); SA.snd.yay(); SA.say('Hi! I am Super Ace!'); };
  if ('serviceWorker' in navigator && /(^|\.)github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
