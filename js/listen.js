/* Word check. Two ways to hear a word, both on this device:
   1. Word model (ears.worker.js): compares his sound with the word on screen, words that sound like it, and a free guess.
   2. "His way": a grown-up saves up to 4 examples of how HE says a word.
   No match? The sound is still welcomed as "I heard you", never as "correct" and never as "wrong". */
(function () {
  const { snd: S, mic: M } = SA;
  const L = SA.ear = { state: 'off', busy: 0 }; const tell = () => dispatchEvent(new Event('ears'));

  /* ---------- the word model, in the background so play stays smooth ---------- */
  let W, seq = 0; const jobs = new Map();
  L.load = () => {
    if (L.state !== 'off') return; L.state = 'loading'; tell(); const fail = m => { L.state = 'fail'; L.why = m; jobs.forEach(f => f(null)); jobs.clear(); tell(); };
    try { W = new Worker('js/ears.worker.js'); } catch (e) { return fail(String(e)); }
    W.onerror = e => fail(e.message || 'blocked'); W.onmessage = ({ data: d }) => { if (d.ready) { L.state = 'ready'; tell(); } else if (d.fail) fail(d.fail); else { const f = jobs.get(d.id); jobs.delete(d.id); if (f) f(d.err ? null : d); } };
  };
  const to16 = async b => { const n = Math.ceil(b.duration * 16000); try { const o = new OfflineAudioContext(1, n, 16000), s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(); return (await o.startRendering()).getChannelData(0).slice(); } catch (e) { const x = b.getChannelData(0), k = b.sampleRate / 16000, y = new Float32Array(n); for (let i = 0; i < n; i++) { let q = 0, c = 0; for (let j = Math.floor(i * k); j < (i + 1) * k && j < x.length; j++) { q += x[j]; c++; } y[i] = q / (c || 1); } return y; } };
  /* ask(words, sound) -> {word, kind: 'word' | 'close' | 'sound', other}. The two cut-offs were set on test voices: see README. */
  L.fit = { word: (m, s) => m - .5 * Math.max(0, -s - 3) >= -2, close: (m, s) => m - .4 * Math.max(0, -s - 4) >= -3.2 };      // m: lead over the best rival, s: how sure
  L.ask = async (words, buf) => {
    if (L.state !== 'ready' || !buf) return null; L.busy++; let r;
    try { const x = await to16(buf); let pk = 1e-3; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= .5 / pk; const id = ++seq; r = await new Promise(ok => { jobs.set(id, ok); W.postMessage({ id, x, words: words.map(SA.key) }, [x.buffer]); setTimeout(() => { if (jobs.delete(id)) ok(null); }, 9000); }); } finally { L.busy--; }
    if (!r) return null; const hit = f => words.filter(w => f(r.res[SA.key(w)].m, r.res[SA.key(w)].s)).sort((a, b) => r.res[SA.key(b)].m - r.res[SA.key(a)].m)[0]; let w = hit(L.fit.word); if (w) return { word: w, kind: 'word', raw: r }; w = hit(L.fit.close); if (!w && words.length === 2) { const [p, q] = words.map(x => r.res[SA.key(x)]), i = p.s > q.s ? 0 : 1; if (Math.abs(p.s - q.s) > 6 && (i ? q : p).m > -5.5) w = words[i]; }      // two choices: clearly nearer one of them
    return w ? { word: w, kind: 'close', raw: r } : { word: '', kind: 'sound', other: r.other, raw: r };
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

  /* ---------- one turn for him ----------
     words: one word, or a list when more than one answer fits. cb(kind, word, other). strict = the word is needed even when "any sound" is on:
     'word' = it matched, 'close' = a close try, 'sound' = a sound that was not the word, 'tap' = he tapped. Returns stop(). */
  SA.turn = (words, cb, strict) => { const any = () => !strict && SA.set.goal === 1;
    words = [].concat(words); let live = true; L.load(); const say = (k, w, o) => { if (!live) return; if (k === 'word' || k === 'close') SA.count('heard', w); cb(k, w || '', o || ''); };
    const off = M.listen(async e => {
      if (e.tap) { if (e.type === 'sound') say('tap'); return; } if (e.type === 'sound' && any()) return say('sound'); if (e.type !== 'end' || any()) return;
      const mine = e.buf && words.map(w => [w, L.match(w, e.buf)]).filter(m => m[1] && m[1].ok).sort((a, b) => a[1].d - b[1].d)[0]; if (mine) return say('word', mine[0]);
      const r = await L.ask(words, e.buf); if (r) say(r.kind, r.word, r.other); else say('sound');
    }); return () => { live = false; off(); };
  };
  /* does this reply count, for the goal the grown-up chose? 1 any sound, 2 longer sound, 3 star only, 4 the word or a close try, 5 the word */
  SA.counts = k => { const g = SA.set.goal; return k === 'tap' || k === 'star' || (k === 'word' && g !== 3) || (k === 'close' && g !== 3 && g !== 5) || (k === 'sound' && g === 1); };
  /* switch shown in the word games: the word, or any sound */
  SA.checkPill = (el, strict) => {
    const b = document.createElement('button'); b.className = 'chk'; L.load();
    const show = () => { const g = strict ? 4 : SA.set.goal, any = g === 1; b.classList.toggle('on', !any && L.state === 'ready'); b.textContent = any ? 'Any sound counts' : g === 3 ? 'The star decides' : L.state === 'ready' ? (g === 5 ? 'Listening for the exact word' : g === 2 ? 'Listening for a long sound' : 'Listening for the word') : L.state === 'fail' ? 'Word check can\'t run here' : 'Getting word check ready...'; b.setAttribute('aria-label', b.textContent + (strict ? '' : '. Tap to change.')); };
    show(); el.prepend(b); const up = () => b.isConnected ? show() : removeEventListener('ears', up); addEventListener('ears', up);
    if (!strict) b.onclick = () => { SA.set.goal = SA.set.goal === 1 ? 4 : 1; SA.save(); show(); }; return b;
  };
})();
