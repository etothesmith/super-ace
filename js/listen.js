/* Word check. Three ways to hear a word, used together when the device allows it:
   1. "His way": a grown-up saves up to 4 examples of how HE says a word. Matching runs on the device.
   2. The browser's own speech recognition (on the device where the browser can, otherwise the browser maker's service). Off until a grown-up turns it on.
   3. No match? Any sound is still welcomed as "I heard you", never as "correct" and never as "wrong". */
(function () {
  const { snd: S, mic: M } = SA, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const L = SA.ear = { can: !!SR, broken: '' };

  /* ---------- comparing spoken text with the target word ---------- */
  const ALT = { go: 'goh goat gold though', up: 'uh of hop app', pop: 'pup papa pawp hop', more: 'moor maw mor moore mow', on: 'an own aunt', ball: 'bawl bow bal paul baw', woof: 'wolf roof wuff ruff', bye: 'by buy bi', open: 'oh pen opun hopen', choo: 'chew two too shoe', quack: 'quick crack wack whack', eat: 'eet it heat', hi: 'high hai hey', boom: 'bloom room bum', 'choo choo': 'choochoo chew chew', 'bye bye': 'byebye bubye', bubble: 'bubba bobble', water: 'wawa what are', puppy: 'poppy papi', dino: 'dyno', yes: 'yeah yep', no: 'know nope', one: 'won', two: 'to too', four: 'for', eight: 'ate', help: 'hope', stop: 'top', please: 'peas', blue: 'blew boo', red: 'read bread', cookie: 'cooky', apple: 'apo' };
  const clean = t => String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(\d+)\b/g, n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || n).replace(/ +/g, ' ').trim();
  /* rough "how it sounds": groups sounds that young talkers swap (t/d, p/b, k/g, s/sh/th, w/r/l) */
  const code = w => w.replace(/ph/g, 'f').replace(/ck|c(?![ieh])|q/g, 'k').replace(/sh|th|ch|c|z|x/g, 's').replace(/wh/g, 'w').replace(/[bp]/g, 'B').replace(/[dt]/g, 'D').replace(/[gk]/g, 'G').replace(/[sj]/g, 'S').replace(/[fv]/g, 'F').replace(/[wrl]/g, 'W').replace(/[mn]/g, 'N').replace(/h/g, '').replace(/[aeiouy]+/g, 'a').replace(/(.)\1+/g, '$1');
  const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
  /* 2 = the word, 1 = a close try, 0 = something else */
  L.score = (heard, word) => {
    const h = clean(heard), w = clean(word); if (!h || !w) return 0; const hs = h.split(' '), n = w.split(' ').length;
    const spans = hs.map((_, i) => hs.slice(i, i + n).join(' ')); if (spans.includes(w) || h.replace(/ /g, '') === w.replace(/ /g, '')) return 2;
    const alts = ALT[w] ? ALT[w].split(' ') : []; if (hs.some(x => alts.includes(x))) return hs.length <= 2 ? 2 : 1;
    if (hs.length > n + 2) return 0; const cw = code(w); return [...spans, ...hs].some(x => { const c = code(x); return c === cw || (cw.length > 3 && dist(c, cw) <= 1) || (w.length > 3 && dist(x, w) <= 1); }) ? 1 : 0;
  };

  /* ---------- "his way": sound shapes compared on the device ---------- */
  const FR = 256, N = 512, NB = 20; let mel;
  const bank = sr => { if (mel && mel.sr === sr) return mel; const m = f => 2595 * Math.log10(1 + f / 700), im = x => 700 * (10 ** (x / 2595) - 1), lo = m(150), hi = m(5500), p = Array.from({ length: NB + 2 }, (_, i) => im(lo + (hi - lo) * i / (NB + 1)) * N / sr); mel = p; mel.sr = sr; return p; };
  const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), x = i + k, y = x + l / 2, tr = re[y] * c - im[y] * s, ti = re[y] * s + im[y] * c; re[y] = re[x] - tr; im[y] = im[x] - ti; re[x] += tr; im[x] += ti; } } };
  L.shape = (x, sr0) => {
    /* to 12 kHz, trim quiet ends, then 12 loudness-free spectral numbers every 21 ms */
    const sr = 12000, k = sr0 / sr, n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.floor(i * k); j < (i + 1) * k && j < x.length; j++) { s += x[j]; c++; } y[i] = s / (c || 1); }
    const fr = []; let pk = 0; for (let i = 0; i + N <= n; i += FR) { let e = 0; for (let j = 0; j < N; j++) e += y[i + j] ** 2; fr.push(e); pk = Math.max(pk, e); } if (pk < 1e-4) return null; let a = fr.findIndex(e => e > pk * .012), b = fr.length - 1; while (b > a && fr[b] < pk * .012) b--; if (b - a < 3) return null;
    const p = bank(sr), out = []; for (let f = a; f <= b; f++) { const re = new Float32Array(N), im = new Float32Array(N); for (let j = 0; j < N; j++) re[j] = (y[f * FR + j] - (j ? .95 * y[f * FR + j - 1] : 0)) * (.54 - .46 * Math.cos(2 * Math.PI * j / N)); fft(re, im); const E = []; for (let q = 1; q <= NB; q++) { let s = 1e-7; for (let j = Math.ceil(p[q - 1]); j < p[q + 1]; j++) s += (re[j] ** 2 + im[j] ** 2) * (j < p[q] ? (j - p[q - 1]) / (p[q] - p[q - 1]) : (p[q + 1] - j) / (p[q + 1] - p[q])); E.push(Math.log(s)); } const c = []; for (let m = 1; m <= 12; m++) { let s = 0; for (let q = 0; q < NB; q++) s += E[q] * Math.cos(Math.PI * m * (q + .5) / NB); c.push(s * (1 + 5 * Math.sin(Math.PI * m / 22)) / 10); } out.push(c); }
    const mean = out[0].map((_, i) => out.reduce((s, r) => s + r[i], 0) / out.length); return out.map(r => r.map((v, i) => v - mean[i] * .6));
  };
  L.dtw = (a, b) => { const n = a.length, m = b.length; if (Math.max(n, m) > 2.6 * Math.min(n, m)) return 99; const W = Math.max(Math.abs(n - m) + 4, Math.ceil(Math.max(n, m) * .35)); let p = new Float32Array(m + 1).fill(1e9); p[0] = 0; for (let i = 1; i <= n; i++) { const c = new Float32Array(m + 1).fill(1e9), mid = i * m / n; for (let j = Math.max(1, Math.floor(mid - W)); j <= Math.min(m, mid + W); j++) { let d = 0; for (let k = 0; k < 12; k++) d += (a[i - 1][k] - b[j - 1][k]) ** 2; c[j] = Math.sqrt(d) + Math.min(p[j], c[j - 1], p[j - 1]); } p = c; } return p[m] / (n + m); };
  const his = () => SA.set.his || (SA.set.his = {}); L.count = w => (his()[SA.key(w)] || []).length;
  L.teach = (w, buf) => { const s = L.shape(buf.getChannelData(0), buf.sampleRate); if (!s) return false; const k = SA.key(w), l = his()[k] || (his()[k] = []); l.push(s.map(r => r.map(v => +v.toFixed(2)))); if (l.length > 4) l.shift(); SA.save(); return true; };
  L.forget = w => { delete his()[SA.key(w)]; SA.save(); };
  /* a match must be close to his own examples of this word, and closer than to his other words */
  L.match = (w, buf) => { const mine = his()[SA.key(w)]; if (!mine || !buf) return null; const s = L.shape(buf.getChannelData(0), buf.sampleRate); if (!s) return null; const best = l => Math.min(...l.map(x => L.dtw(s, x))), d = best(mine); let own = 0; if (mine.length > 1) { let c = 0; mine.forEach((x, i) => mine.forEach((y, j) => { if (i < j) { own += L.dtw(x, y); c++; } })); own /= c; } let o = 99; for (const k in his()) if (k !== SA.key(w)) o = Math.min(o, best(his()[k])); return { d, own, other: o, ok: d < Math.min(L.MAX, own ? Math.max(1.5, own * 1.4) : L.MAX * .85) && d < o * .95 }; };
  L.MAX = 2.25;

  /* ---------- browser speech recognition ---------- */
  L.on = () => !!SA.set.check && L.can && !L.broken;
  /* hear(word, cb): cb gets {level: 2|1|0, text} for each thing heard. Returns stop(). */
  L.hear = (word, cb, onSound) => {
    if (!L.on()) return () => {}; let live = true, r; if (mobile) M.stop();                 // phones allow only one listener at a time
    const go = async () => { if (!live) return; r = new SR(); r.lang = 'en-US'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 5;
      try { if (SR.available && await SR.available({ langs: ['en-US'], processLocally: true }) === 'available') { r.processLocally = true; if (window.SpeechRecognitionPhrase) r.phrases = [new SpeechRecognitionPhrase(word, 6)]; } } catch (e) {} if (!live) return;
      r.onspeechstart = () => live && onSound && onSound();
      r.onresult = e => { if (!live) return; let top = 0, txt = '', fin = false; for (let i = e.resultIndex; i < e.results.length; i++) { fin = fin || e.results[i].isFinal; for (let k = 0; k < e.results[i].length; k++) { const t = e.results[i][k].transcript, s = L.score(t, word); if (!txt) txt = clean(t); if (s > top) { top = s; txt = clean(t); } } } if (top === 2 || fin) cb({ level: top, text: txt }); };
      r.onerror = e => { if (/not-allowed|service-not-allowed|language/.test(e.error)) { L.broken = e.error; live = false; cb({ level: -1, text: '' }); } }; r.onend = () => { if (live) setTimeout(go, 150); }; try { r.start(); } catch (e) {} };
    go(); return () => { live = false; try { r && r.abort(); } catch (e) {} };
  };

  /* ---------- one turn for him ----------
     cb(kind, text): 'word' = it matched, 'close' = a close try, 'sound' = he made a sound (not checked, or no match), 'tap' = he tapped.
     It can be called more than once; the game decides what to accept. Returns stop(). */
  SA.turn = (word, cb) => {
    let live = true, t, lastWord = -9999; const say = (k, x) => { if (!live) return; clearTimeout(t); if (k === 'word' || k === 'close') { lastWord = performance.now(); SA.count('heard', word); } else if (k === 'sound' && performance.now() - lastWord < 1200) return; cb(k, x || ''); };
    const shapes = L.count(word), sr = L.on() && !(mobile && shapes); if (mobile && shapes && SA.set.micOK && !M.on) M.start();
    const later = () => { clearTimeout(t); t = setTimeout(() => say('sound'), 2200); };
    const off = M.listen(e => { if (e.tap) { if (e.type === 'sound') say('tap'); return; } if (e.type === 'sound' && !sr && !shapes) say('sound'); else if (e.type === 'end') { const m = shapes && L.match(word, M.last); if (m && m.ok) say('word'); else if (sr) later(); else if (shapes) say('sound'); } });
    const stopSR = sr ? L.hear(word, r => { if (r.level > 0) say(r.level === 2 ? 'word' : 'close', r.text); else if (r.level === 0) say('sound', r.text); }, later) : () => {};
    return () => { live = false; clearTimeout(t); off(); stopSR(); };
  };
  /* switch shown in the voice games */
  SA.checkPill = el => {
    const b = document.createElement('button'); b.className = 'chk'; const show = () => { const on = L.on(); b.classList.toggle('on', on); b.textContent = !L.can ? 'No word check in this browser' : L.broken ? 'Word check is blocked here' : on ? 'Word check is on' : 'Turn on word check'; }; show(); el.prepend(b);
    b.onclick = () => { if (!L.can || L.broken) return ask('Word check is not available here', 'Open the app in Chrome or Safari and allow the microphone. You can still teach the app how he says a word: hold the star right after he says it.', ['OK']); if (SA.set.check) { SA.set.check = false; SA.save(); return show(); } ask('Check his words?', 'The app will listen for the real word, not just any sound. To do that, some browsers send short bits of audio to Apple or Google to turn into text. The app itself keeps nothing. It works best with clear speech and will miss many early words, so "I heard you" never means he was wrong.', ['Turn it on', 'Not now'], () => { SA.set.check = true; SA.save(); show(); }); };
    return b;
  };
  const ask = (h, p, btn, yes) => { SA.hush(); const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = `<div role="dialog" aria-modal="true"><h2>${h}</h2><p>${p}</p><div class="chips">${btn.map((x, i) => `<button class="${i ? '' : 'on'}">${x}</button>`).join('')}</div></div>`; document.body.append(d); const B = d.querySelectorAll('button'); B[0].focus(); B.forEach((x, i) => x.onclick = () => { d.remove(); if (!i && yes) yes(); }); };
})();
