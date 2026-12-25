/* Grown-ups: progress, settings, family voices and photos, coaching guide */
(function () {
  const { $, $$, snd: S, mic: M, esc } = SA;
  const allWords = () => [...new Set([...SA.W.board.map(b => b[0]), ...SA.W.go.map(g => g.w), ...SA.W.songs.flatMap(s => s.lines.map(l => l[1])), ...SA.W.levels.flatMap(l => l.type === 'word' ? l.turns.map(t => t[0]) : l.type === 'pick' ? l.turns.flat().map(t => t[0]) : l.type === 'two' ? l.turns.map(t => t[0] + ' ' + t[1]) : []), ...SA.W.beats.map(([a, b, , sp]) => a + (sp || a === b ? ' ' : '') + b), ...SA.dayWords])];
  const days = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return d; });
  const sum = k => { const o = {}; Object.values(SA.log).forEach(d => Object.entries(d[k] || {}).forEach(([w, n]) => o[w] = (o[w] || 0) + n)); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  SA.screens.grown = { name: 'Grown-ups', open(el) {
    let ok = false; el.innerHTML = `<div class="gate"><p>Grown-ups: press and hold.</p><button class="hold"><i></i><span>Hold for 2 seconds</span></button></div>`; const h = $('.hold', el); let t;
    const dn = e => { e.preventDefault(); if (t) return; h.classList.add('go'); t = setTimeout(() => { ok = true; tabs(el); }, 2000); }, up = () => { clearTimeout(t); t = 0; if (!ok) h.classList.remove('go'); };
    h.onpointerdown = dn; h.onpointerup = h.onpointerleave = h.onpointercancel = up; h.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) dn(e); }; h.onkeyup = up; return () => { clearTimeout(t); stopRec && stopRec(); };
  } };
  let stopRec;
  function tabs(el) {
    const T = { how: ['How to play', how], prog: ['Progress', prog], vox: ['Voices and photos', vox], set: ['Settings', set] };
    el.innerHTML = `<div class="gu"><div class="chips">${Object.entries(T).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('')}</div><div class="gub"></div></div>`;
    const go = k => { $$('.gu>.chips button', el).forEach(b => b.classList.toggle('on', b.dataset.k === k)); T[k][1]($('.gub', el)); }; $$('.gu>.chips button', el).forEach(b => b.onclick = () => go(b.dataset.k)); go('how');
  }
  function how(b) {
    b.innerHTML = `<a class="parents-link" href="parents.html">📖 Open the swipe guide</a><h2>Play it with him, 5 to 10 minutes at a time</h2>
    <p>The app gets sounds started. You turn them into talking, so sit beside him, face to face when you can.</p>
    <ol><li><b>Start with what he loves.</b> Chill Cave or Beat Maker first. A settled body makes sounds more easily.</li>
    <li><b>Follow with a voice game.</b> Start with Fly or the first Hero Missions, where any sound counts: a hum, a squeal, "ah." Copy his sound back to him.</li>
    <li><b>Say the word, then wait.</b> Count silently to 7. Look expectant and don't repeat the question. The wait is where words come from.</li>
    <li><b>Add one step.</b> If he says "ah," you say "ba." If he says "ba," you say "ball." If he says "ball," you say "big ball."</li>
    <li><b>Take the word off the screen.</b> Same word at snack, in the car, in the tub.</li></ol>
    <h2>The path</h2>
    <div class="path"><div><b>1. Any sound</b><span>Fly, Missions 1 to 3</span></div><div><b>2. Copying</b><span>Echo Bot, Copy Me, Mission 4</span></div><div><b>3. Beats of a word</b><span>Beat and Say</span></div><div><b>4. A word that does something</b><span>Say and Go, Hero Pets, Missions 5 and 6</span></div><div><b>5. Choosing and joining words</b><span>Talk, Stories, Missions 7 and 8</span></div></div>
    <h2>Good to know</h2>
    <ul><li><b>Don't make him talk to get things.</b> Tapping a picture is communicating, and it does not hold speech back.</li>
    <li><b>Spinning, tapping and repeating are welcome.</b> They help him settle. Never take the Chill Cave away as a consequence.</li>
    <li><b>Use My Day for changes.</b> Show First and Then before you switch activities, and start the timer so the end is no surprise.</li>
    <li><b>Pets make asking worth it.</b> The pet shows what it wants, then waits. His sound or tap makes it happen, and nothing bad happens if he skips a day.</li>
    <li><b>The star is yours.</b> When you hear a word or a good try, hold the star at the top for a second. The app keeps the shape of that sound as his way of saying it, and listens for it next time.</li>
    <li><b>"I heard you" is not "correct."</b> In the word games the light, car or pet moves only for the word or a close try. Other sounds get "I heard you" and another turn, up to three, and then Ace does it. The app will sometimes miss a good try, so trust your ears and use the star. If waiting for the word frustrates him, tap the button at the top of the game to switch to "Any sound counts."</li>
    <li><b>If he already has a talker or picture system, that one comes first.</b> Our Talk board is a small backup, not a replacement.</li>
    <li><b>Lights glide and never strobe,</b> and loud sounds are capped. If flashing lights have ever been a problem for him, check with his doctor before the light toys.</li></ul>
    <h2>Practice, not therapy</h2>
    <p>Beat and Say borrows from a method where a therapist and child sing words while tapping tuned drums. Early studies are promising but small, and they were done with trained therapists. This app hasn't been tested in a study. A speech-language pathologist can tell you which sounds and words to aim for next.</p>`;
  }
  function prog(b) {
    const D = days(7), v = D.map(d => (SA.log[SA.dayKey(d)] || {}).sounds || 0), mx = Math.max(1, ...v), stars = sum('stars'), taps = sum('taps');
    const list = (a, e) => a.length ? `<div class="wl">${a.slice(0, 24).map(([w, n]) => `<span><b>${esc(w)}</b> ${n}</span>`).join('')}</div>` : `<p>${e}</p>`;
    b.innerHTML = `<h2>${v[6]} ${v[6] === 1 ? 'sound' : 'sounds'} today</h2><div class="bars">${D.map((d, i) => `<div><em>${v[i] || ''}</em><i style="height:${v[i] / mx * 100}%"></i><span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span></div>`).join('')}</div>
    <p>Each time the mic heard his voice during a game. Other voices close to the device can be counted too.</p><h2>Words the app heard</h2>${list(sum('heard'), 'None yet. Play Say and Go or a Hero Mission.')}<h2>Words you starred</h2>${list(stars, 'None yet. Hold the star at the top when you hear a word or a good try.')}<h2>Pictures and words he tapped</h2>${list(taps, 'None yet.')}
    <div class="chips"><button class="copy">Copy summary</button><button class="wipe">Clear progress</button></div><p class="note" role="status"></p><textarea class="out" hidden readonly rows="8" aria-label="Progress summary"></textarea>`;
    $('.copy', b).onclick = async () => { const tx = `Super Ace practice summary, ${new Date().toLocaleDateString('en-US')}\nVoice sounds heard, last 7 days: ${D.map((d, i) => d.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + v[i]).join(', ')}\nWords or good tries marked by an adult: ${stars.map(s => s.join(' x')).join(', ') || 'none yet'}\nMost tapped pictures and words: ${taps.slice(0, 15).map(s => s.join(' x')).join(', ') || 'none yet'}`; try { await navigator.clipboard.writeText(tx); $('.note', b).textContent = 'Copied. Paste it in a text or email.'; } catch (e) { const o = $('.out', b); o.hidden = false; o.value = tx; o.select(); $('.note', b).textContent = 'Copy the text below.'; } };
    let sure; $('.wipe', b).onclick = e => { if (!sure) { sure = 1; e.currentTarget.textContent = 'Tap again to clear everything'; return; } SA.clearLog(); prog(b); };
  }
  function vox(b) {
    b.innerHTML = `<h2>Teach the app how he says it</h2><p>Tap the ear, then have him say the word. Two or three examples work best. "Ba" can count as "ball." His examples are compared on this device only.</p><h2>Put real voices and real things in the app</h2><p>Record someone he loves saying each word, slow and sing-song. The recording plays everywhere that word comes up by itself. On Talk and My Day words you can also use a photo of his own cup, shoes or snack. All of it stays on this device.</p><p class="note" role="status"></p><div class="vl"></div>`;
    const vl = $('.vl', b), note = $('.note', b), board = new Set([...SA.W.board.map(x => x[0]), ...SA.dayWords]);
    const draw = () => { vl.innerHTML = allWords().map(w => { const k = SA.key(w), v = SA.media['v:' + k], p = SA.media['p:' + k]; return `<div data-w="${esc(w)}"><b>${esc(w)}</b>${p ? `<img src="${p}" alt="">` : ''}<span>${v ? `<button class="pl" aria-label="Play ${w}">${SA.ic('play')}</button>` : ''}<button class="rc" aria-label="Record ${w}">${SA.ic('mic')}</button><button class="hw${SA.ear.count(w) ? ' has' : ''}" aria-label="His way of saying ${w}, ${SA.ear.count(w)} saved">${SA.ic('ear')}<i>${SA.ear.count(w) || ''}</i></button>${board.has(w) ? `<button class="ph" aria-label="Photo for ${w}">${SA.ic('photo')}</button>` : ''}${v || p || SA.ear.count(w) ? `<button class="rm" aria-label="Remove ${w}">${SA.ic('trash')}</button>` : ''}</span></div>`; }).join(''); };
    draw(); let busy;
    vl.onclick = async e => {
      const bt = e.target.closest('button'); if (!bt) return; const row = bt.closest('[data-w]'), w = row.dataset.w, k = SA.key(w);
      if (bt.classList.contains('pl')) SA.say(w);
      if (bt.classList.contains('rm')) { await SA.delMedia('v:' + k); await SA.delMedia('p:' + k); SA.ear.forget(w); draw(); }
      if (bt.classList.contains('hw')) { if (busy) return; busy = true; if (!await M.start()) { busy = false; note.textContent = 'The microphone is not allowed here. Open the app in Safari or Chrome and allow it.'; return; } bt.classList.add('rec'); note.textContent = `Listening for "${w}". Say it now.`; await SA.wait(2300); const ok = SA.ear.teach(w, M.grab(2)); M.stop(); busy = false; note.textContent = ok ? `Saved his "${w}".` : 'That was too quiet. Try again a little closer.'; if (vl.isConnected) draw(); }
      if (bt.classList.contains('ph')) { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const u = URL.createObjectURL(f), m = new Image(); m.src = u; await m.decode(); const c = document.createElement('canvas'), s = Math.min(m.width, m.height); c.width = c.height = 320; c.getContext('2d').drawImage(m, (m.width - s) / 2, (m.height - s) / 2, s, s, 0, 0, 320, 320); URL.revokeObjectURL(u); c.toBlob(async q => { await SA.putMedia('p:' + k, q); draw(); }, 'image/jpeg', .85); } catch (x) { note.textContent = 'That photo could not be opened. Try a JPG or PNG.'; } }; i.click(); }
      if (bt.classList.contains('rc')) {
        if (busy) return stopRec && stopRec(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (x) { note.textContent = 'The microphone is not allowed here. Open the app in Safari or Chrome and allow it.'; return; }
        const r = new MediaRecorder(st), ch = []; busy = true; bt.classList.add('rec'); note.textContent = `Recording "${w}". Tap the mic again to stop.`; r.ondataavailable = x => ch.push(x.data); const tm = setTimeout(() => stopRec && stopRec(), 4000);
        stopRec = () => { clearTimeout(tm); stopRec = null; if (r.state !== 'inactive') r.stop(); }; r.onstop = async () => { st.getTracks().forEach(t => t.stop()); busy = false; try { await SA.putMedia('v:' + k, new Blob(ch, { type: r.mimeType })); note.textContent = `Saved "${w}".`; } catch (x) { note.textContent = 'This browser would not save the recording.'; } if (vl.isConnected) draw(); }; r.start();
      }
    };
  }
  function set(b) {
    const s = SA.set, seg = (k, o) => `<div class="chips" data-seg="${k}">${o.map(([v, n]) => `<button data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    b.innerHTML = `<h2>Help for little ones</h2>${seg('arrive', [[true, 'Say what to do on every screen'], [false, 'Quiet screens']])}${seg('askFirst', [[true, 'Ask "is this what you want?" before each game'], [false, 'Go straight in']])}${seg('tour', [[true, 'Show the button tour at start'], [false, 'No tour']])}<p>The question card has a big green ✔ (yes) and a red ✖ (back), and Ace says which color to tap.</p><h2>What counts as his turn in the word games</h2>${seg('goal', [[1, 'Any sound'], [2, 'A longer sound'], [4, 'The word or a close try'], [5, 'Only the word'], [3, 'I decide with the star']])}<p>Tapping always works. After three turns without the word, Ace says it and it goes anyway.</p><h2>Word check</h2><div class="ckp"></div><p>Word check runs on this device. His voice is never sent anywhere. The first time, it downloads about 20 MB, so do that on Wi-Fi.</p><h2>How long Ace waits for him</h2>${seg('wait', [[4, '4 sec'], [7, '7 sec'], [10, '10 sec'], [15, '15 sec']])}<h2>Microphone picks up</h2>${seg('sens', [[1, 'Loud only'], [2, 'Louder'], [3, 'Normal'], [4, 'Soft'], [5, 'Whispers']])}<h2>Volume</h2>${seg('vol', [[.35, 'Low'], [.7, 'Medium'], [1, 'High']])}<h2>Talking speed</h2>${seg('rate', [[.65, 'Slow'], [.8, 'Medium'], [.95, 'Normal']])}<h2>Lights and motion</h2>${seg('calm', [[false, 'Full'], [true, 'Calmer']])}<h2><label for="vsel">Ace's voice</label></h2><select id="vsel"><option value="">Ace (boy voice)</option>${SA.voices().map(v => `<option ${v.name === s.voice ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>`;
    SA.checkPill($('.ckp', b));
    $$('[data-seg] button', b).forEach(x => x.onclick = () => { const k = x.parentNode.dataset.seg, v = x.dataset.v; s[k] = v === 'true' ? true : v === 'false' ? false : +v; SA.save(); S.setVol(); document.body.classList.toggle('calm', s.calm); $$('button', x.parentNode).forEach(y => y.classList.toggle('on', y === x)); if (k === 'rate' || k === 'vol') SA.say('Ready, set, go!'); });
    $('#vsel', b).onchange = e => { s.voice = e.target.selectedIndex ? e.target.value : ''; SA.save(); SA.say('Ready, set, go!'); };
  }
})();
