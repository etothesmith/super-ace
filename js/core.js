/* Super Ace — core: saved settings, sound engine, speech, microphone, shared helpers.
   Nothing leaves the device: no accounts, no network calls, no analytics. */
(function () {
  const SA = window.SA = { screens: {} };
  const $ = SA.$ = (s, r = document) => r.querySelector(s);
  SA.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  SA.wait = ms => new Promise(r => setTimeout(r, ms));
  SA.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  SA.rand = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- saved data ---------- */
  const KEY = 'superAce.v1';
  const defaults = { arrive: true, vol: .7, calm: false, wait: 7, goal: 4, sens: 3, rate: .8, voice: '', micOK: false };
  let data = { set: {}, log: {} };
  try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  data.set = Object.assign({}, defaults, data.set);
  if (!data.set.v2) { data.set.v2 = 1; if (data.set.goal === 1) data.set.goal = 4; }          // word games now listen for the word itself
  SA.set = data.set; SA.log = data.log;
  SA.save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  SA.dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  SA.today = () => data.log[SA.dayKey()] || (data.log[SA.dayKey()] = { sounds: 0, stars: {}, taps: {} });
  SA.count = (kind, word) => { const t = SA.today(); if (kind === 'sounds') t.sounds++; else { const o = t[kind] || (t[kind] = {}); o[word] = (o[word] || 0) + 1; } SA.save(); };
  SA.clearLog = () => { data.log = SA.log = {}; SA.save(); };

  /* ---------- recordings and photos a grown-up adds (IndexedDB, this device only) ---------- */
  let dbp; const media = SA.media = {};                       // 'v:word' -> audio url, 'p:word' -> image url
  const db = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('superAceMedia', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = no; } catch (e) { no(e); } }));
  SA.loadMedia = () => db().then(d => new Promise(ok => { const c = d.transaction('m').objectStore('m').openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return ok(); media[k.key] = URL.createObjectURL(k.value); k.continue(); }; c.onerror = ok; })).catch(() => {});
  SA.putMedia = (k, blob) => { if (media[k]) URL.revokeObjectURL(media[k]); media[k] = URL.createObjectURL(blob); return db().then(d => new Promise((ok, no) => { const t = d.transaction('m', 'readwrite'); t.objectStore('m').put(blob, k); t.oncomplete = ok; t.onerror = no; })); };
  SA.delMedia = k => { delete media[k]; return db().then(d => { d.transaction('m', 'readwrite').objectStore('m').delete(k); }).catch(() => {}); };

  /* ---------- sound engine ---------- */
  let ctx, master, noiseBuf, echoIn;
  const S = SA.snd = {};
  SA.unlock = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); S.setVol();
      const lim = ctx.createDynamicsCompressor();             // hard ceiling: nothing can suddenly get loud
      lim.threshold.value = -16; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .2;
      master.connect(lim); lim.connect(ctx.destination);
      echoIn = ctx.createGain(); echoIn.gain.value = 0; const dl = ctx.createDelay(1), fb = ctx.createGain(); dl.delayTime.value = .3; fb.gain.value = .34; master.connect(echoIn); echoIn.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(lim);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
    }
    if (ctx.state !== 'running') ctx.resume();
  };
  S.setVol = () => { if (master) master.gain.value = SA.set.vol * .9; };
  S.echo = on => { if (echoIn) echoIn.gain.setTargetAtTime(on ? .32 : 0, ctx.currentTime, .05); };
  S.now = () => ctx ? ctx.currentTime : 0;
  S.ctx = () => ctx;
  const g = (t, peak, dur, at = .004) => { const n = ctx.createGain(); n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + at); n.gain.exponentialRampToValueAtTime(.0001, t + at + dur); n.connect(master); return n; };
  const osc = (type, f, t, dur, out) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(out); o.start(t); o.stop(t + dur + .1); return o; };
  const noise = (t, dur, type, f, q, out) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; s.connect(b); b.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .05); return b; };
  const T = t => Math.max(ctx.currentTime, t || 0);
  const safe = fn => (...a) => { if (ctx) fn(...a); };
  S.hz = m => 440 * Math.pow(2, (m - 69) / 12);
  S.kick = safe((t, v = .8) => { t = T(t); const o = osc('sine', 140, t, .3, g(t, v, .28)); o.frequency.exponentialRampToValueAtTime(46, t + .12); });
  S.sub = safe((t, m = 33, v = .7, dur = .7, slide) => { t = T(t); const n = g(t, v, dur, .008), sh = ctx.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) c[i] = Math.tanh((i / 128 - 1) * 2.2); sh.curve = c; sh.connect(n); const o = osc('sine', S.hz(m) * 1.5, t, dur, sh); o.frequency.exponentialRampToValueAtTime(S.hz(m), t + .04); if (slide) o.frequency.exponentialRampToValueAtTime(S.hz(slide), t + dur * .7); });
  S.clap = safe((t, v = .35) => { t = T(t); [0, .012, .024].forEach(d => noise(t + d, .1, 'bandpass', 1500, .9, g(t + d, v * .7, .1, .002))); });
  S.snare = safe((t, v = .35) => { t = T(t); noise(t, .16, 'highpass', 1400, .5, g(t, v * .6, .15)); osc('triangle', 190, t, .1, g(t, v, .1)); });
  S.hat = safe((t, v = .12, open) => { t = T(t); noise(t, open ? .25 : .05, 'highpass', 7500, .7, g(t, v, open ? .22 : .045, .002)); });
  S.bell = safe((t, m = 76, v = .22) => { t = T(t); osc('sine', S.hz(m), t, .9, g(t, v, .9)); osc('sine', S.hz(m) * 2.76, t, .3, g(t, v * .25, .3)); });
  S.pluck = safe((t, m = 64, v = .2) => { t = T(t); const n = g(t, v, .4), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + .35); f.connect(n); osc('triangle', S.hz(m), t, .45, f); osc('sawtooth', S.hz(m) * 1.004, t, .45, f); });
  /* a soft sung "ah / oh / ee": a buzzy source through three mouth-shaped filters */
  const VOW = { a: [800, 1200, 2700], o: [480, 850, 2500], e: [330, 2100, 2900], u: [350, 700, 2400], m: [250, 1000, 2200] };
  S.vox = safe((t, m = 60, v = .5, dur = .5, vow = 'a') => { t = T(t); const n = g(t, v, dur, .04), s = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(S.hz(m) * .97, t); s.frequency.linearRampToValueAtTime(S.hz(m), t + .06); l.frequency.value = 5.5; lg.gain.value = S.hz(m) * .012; l.connect(lg); lg.connect(s.frequency); VOW[vow].forEach((f, i) => { const b = ctx.createBiquadFilter(), q = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 9; q.gain.value = [1, .6, .25][i]; s.connect(b); b.connect(q); q.connect(n); }); s.start(t); l.start(t); s.stop(t + dur + .1); l.stop(t + dur + .1); });
  S.pop = safe((t, m = 0) => { t = T(t); const o = osc('sine', 380 + m * 40, t, .09, g(t, .35, .08)); o.frequency.exponentialRampToValueAtTime(900 + m * 60, t + .06); });
  S.whoosh = safe((t, up = true) => { t = T(t); const b = noise(t, .6, 'bandpass', up ? 300 : 1800, 1.2, g(t, .16, .45, .16)); b.frequency.exponentialRampToValueAtTime(up ? 2200 : 260, t + .55); });
  S.blip = safe((t, m = 69, v = .14, dur = .12, slide = 0) => { t = T(t); const n = g(t, v, dur), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; f.connect(n); const o = osc('square', S.hz(m), t, dur, f); if (slide) o.frequency.exponentialRampToValueAtTime(S.hz(m + slide), t + dur); });
  S.tom = safe((t, m = 45, v = .6) => { t = T(t); const o = osc('sine', S.hz(m) * 1.5, t, .3, g(t, v, .28)); o.frequency.exponentialRampToValueAtTime(S.hz(m), t + .07); });
  S.wood = safe((t, m = 84, v = .25) => { t = T(t); osc('triangle', S.hz(m), t, .06, g(t, v, .06, .002)); });
  S.shake = safe((t, v = .12) => { t = T(t); noise(t, .1, 'bandpass', 5200, 1.2, g(t, v, .08, .025)); });
  S.drop = safe((t, m = 72, v = .25) => { t = T(t); const o = osc('sine', S.hz(m), t, .16, g(t, v, .15)); o.frequency.exponentialRampToValueAtTime(S.hz(m + 14), t + .12); });
  S.click = safe((t, v = .25) => { t = T(t); noise(t, .02, 'bandpass', 2600, 2, g(t, v, .018, .001)); osc('triangle', 160, t, .03, g(t, v, .03, .001)); });
  S.yay = safe(() => { const t = ctx.currentTime; [72, 76, 79, 84].forEach((m, i) => S.bell(t + i * .1, m, .18)); });
  S.play = safe((buf, rate = 1, t, v = 1) => { t = T(t); const s = ctx.createBufferSource(), n = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; n.gain.value = v; s.connect(n); n.connect(master); s.start(t); SA.mic.mute(buf.duration / rate + (t - ctx.currentTime) + .25); return buf.duration / rate; });
  /* quiet drone whose pitch and level can be moved (spinner whir, lava hum) */
  S.hum = () => { if (!ctx) return { set() {}, stop() {} }; const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), n = ctx.createGain(); o.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 500; n.gain.value = 0; o.connect(f); f.connect(n); n.connect(master); o.start(); return { set(h, v) { o.frequency.setTargetAtTime(h, ctx.currentTime, .08); n.gain.setTargetAtTime(v, ctx.currentTime, .1); }, stop() { n.gain.setTargetAtTime(0, ctx.currentTime, .08); o.stop(ctx.currentTime + .5); } }; };

  /* step clock: fn(step, time) is called a little early so the beat never wobbles */
  S.clock = (bpm, fn, perBeat = 4) => { if (!ctx) return { stop() {}, bpm() {} }; let i = 0, t = ctx.currentTime + .12, on = true; const tick = () => { if (!on) return; if (t < ctx.currentTime - .3) t = ctx.currentTime + .05; while (t < ctx.currentTime + .14) { fn(i++, t); t += 60 / bpm / perBeat; } }; const id = setInterval(tick, 25); tick(); return { stop() { on = false; clearInterval(id); }, bpm(v) { bpm = v; } }; };
  S.at = (t, fn) => setTimeout(fn, Math.max(0, (t - S.now()) * 1000));

  /* ---------- speech: a family recording first, then Ace's boy voice (assets/voice), then the device's voice ---------- */
  let tok = 0, clip, nodes = []; const pack = new Map(), bufs = {}; let packData;       // every line is one small MP3 inside pack.mp3; index.json holds [start, length]
  SA.key = w => String(w).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, ' ').trim();
  SA.loadPack = () => fetch('assets/voice/index.json').then(r => r.ok ? r.json() : {}).then(l => { for (const k in l) pack.set(k, l[k]); return packLoad(); }).catch(() => {});
  const packLoad = () => packData || (packData = fetch('assets/voice/pack.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { packData = null; throw e; }));
  SA.hush = () => { tok++; if (clip) { clip.pause(); clip = null; } nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = []; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  SA.voices = () => 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : [];
  const pickVoice = () => { const vs = SA.voices(); return vs.find(v => v.name === SA.set.voice) || ['Samantha', 'Ava', 'Google US English', 'Aria', 'Jenny'].map(n => vs.find(v => v.name.includes(n))).find(Boolean) || vs.find(v => /US/i.test(v.lang)) || vs[0]; };
  /* finds the clip for a line, or joins clips it already has: "I want" + "more" + "music" */
  SA.clips = text => { const k = SA.key(text).replace(/\b(1|2|5|10|15)\b/g, n => ({ 1: 'one', 2: 'two', 5: 'five', 10: 'ten', 15: 'fifteen' })[n]); if (pack.has(k)) return [k]; const w = k.split(' '), out = []; let i = 0; while (i < w.length) { let n = w.length - i; while (n && !pack.has(w.slice(i, i + n).join(' '))) n--; if (!n) return null; out.push(w.slice(i, i + n).join(' ')); i += n; } return out.length ? out : null; };
  const load = k => bufs[k] || (bufs[k] = packLoad().then(d => { const [s, n] = pack.get(k); return d.slice(s, s + n); }).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).catch(e => { delete bufs[k]; throw e; }));
  SA.say = (text, o = {}) => {
    SA.hush(); const my = tok, est = .5 + String(text).length * .085 / (o.rate || SA.set.rate);
    SA.mic.mute(est);
    return new Promise(ok => {
      let done = false; const fin = () => { if (done) return; done = true; if (my === tok) SA.mic.mute(.3, true); ok(my === tok); };
      const tts = () => { if (my !== tok) return fin(); if (!('speechSynthesis' in window)) return setTimeout(fin, est * 1000); const u = new SpeechSynthesisUtterance(text), v = pickVoice(); if (v) u.voice = v; u.lang = 'en-US'; u.rate = o.rate || SA.set.rate; u.pitch = 1.08; u.volume = Math.min(1, SA.set.vol + .25); u.onend = u.onerror = fin; setTimeout(fin, est * 1000 + 1500); speechSynthesis.speak(u); };
      const src = media['v:' + SA.key(text)], ks = !src && !SA.set.voice && ctx && SA.clips(text);
      if (src) { clip = new Audio(src); clip.volume = Math.min(1, SA.set.vol + .2); clip.onended = fin; clip.onerror = tts; clip.play().catch(tts); setTimeout(fin, 6000); }
      else if (ks) Promise.all(ks.map(load)).then(bs => { if (my !== tok) return fin(); let t = ctx.currentTime + .02; bs.forEach((b, i) => { const s = ctx.createBufferSource(), n = ctx.createGain(); s.buffer = b; n.gain.value = 1.4; s.connect(n); n.connect(master); s.start(t); nodes.push(s); t += b.duration; }); const d = t - ctx.currentTime; SA.mic.mute(d + .2); setTimeout(fin, d * 1000); }).catch(tts);
      else tts();
    });
  };

  /* ---------- microphone: listens for ANY voice, live only, never saved or sent ---------- */
  const M = SA.mic = { on: false, level: 0, active: false, blocked: '' };
  let stream, an, sp, buf, ring, ringPos = 0, timer, muteTo = 0, floor = .006, hot = 0, cold = 0, start = 0, tapped = false;
  const subs = new Set();
  const emit = e => subs.forEach(f => f(e));
  M.listen = f => { subs.add(f); return () => subs.delete(f); };
  M.mute = (sec, exact) => { const t = performance.now() + sec * 1000; muteTo = exact ? t : Math.max(muteTo, t); };
  M.start = async () => {
    if (M.on) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { M.blocked = 'none'; return false; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }); }
    catch (e) { M.blocked = e.name || 'error'; return false; }
    SA.unlock(); M.blocked = ''; SA.set.micOK = true; SA.save();
    const src = ctx.createMediaStreamSource(stream); an = ctx.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(2048); src.connect(an);
    ring = new Float32Array(Math.floor(ctx.sampleRate * 4)); ringPos = 0;
    sp = ctx.createScriptProcessor(4096, 1, 1); const z = ctx.createGain(); z.gain.value = 0;
    sp.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); for (let i = 0; i < d.length; i++) { ring[ringPos] = d[i]; ringPos = (ringPos + 1) % ring.length; } };
    src.connect(sp); sp.connect(z); z.connect(ctx.destination);
    M.on = true; floor = .006; timer = setInterval(frame, 40); document.body.classList.add('mic-live'); return true;
  };
  M.stop = () => { if (!M.on) return; clearInterval(timer); stream.getTracks().forEach(t => t.stop()); try { sp.disconnect(); } catch (e) {} M.on = false; M.level = 0; M.active = false; document.body.classList.remove('mic-live'); };
  /* last n seconds he made, trimmed, as a playable sound (kept in memory only) */
  M.grab = sec => { if (!M.on) return null; const n = Math.min(ring.length, Math.floor(sec * ctx.sampleRate)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let pk = .01; for (let i = 0; i < n; i++) { d[i] = ring[(ringPos - n + i + ring.length) % ring.length]; pk = Math.max(pk, Math.abs(d[i])); } const k = Math.min(8, .8 / pk), f = 400; for (let i = 0; i < n; i++) d[i] *= k * Math.min(1, i / f, (n - i) / f); return b; };
  /* is it a voice (has a pitch) rather than a bump or a click? */
  SA.pitchOf = (b, sr) => { const N = 1024; let e = 0; for (let i = 0; i < N; i++) e += b[i] * b[i]; if (e < 1e-5) return 0; let best = 0, bl = 0; const lo = Math.floor(sr / 900), hi = Math.min(1000, Math.floor(sr / 80)); for (let l = lo; l < hi; l++) { let c = 0, e2 = 0; for (let i = 0; i < N; i += 2) { c += b[i] * b[i + l]; e2 += b[i + l] * b[i + l]; } const r = 2 * c / (e + 2 * e2) * 1; const q = c / Math.sqrt((e / 2) * e2 + 1e-12); if (q > best) { best = q; bl = l; } } return best > .55 ? sr / bl : 0; };
  function frame() {
    an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < 2048; i++) s += buf[i] * buf[i]; const rms = Math.sqrt(s / 2048);
    if (performance.now() < muteTo) { hot = 0; M.level *= .7; if (M.active) end(); emit({ type: 'level', level: M.level }); return; }
    floor = rms < floor ? floor * .8 + rms * .2 : Math.min(.05, floor * 1.004);
    const thr = Math.max(floor * 2.2, [.05, .032, .02, .012, .007][SA.set.sens - 1]);
    const loud = rms > thr; M.level = M.level * .55 + (loud ? Math.min(1, .25 + (rms - thr) / .12) : 0) * .45;
    if (loud) { hot += SA.pitchOf(buf, ctx.sampleRate) ? 2 : .6; cold = 0; } else { cold++; hot = Math.max(0, hot - .5); }
    if (!M.active && hot >= 4) begin(); else if (M.active && cold > 6) end();
    emit({ type: 'level', level: M.level, dur: M.active ? performance.now() - start : 0 });
  }
  function begin() { M.active = true; start = performance.now(); SA.count('sounds'); emit({ type: 'sound' }); }
  function end() { let b = null; const d = performance.now() - start; if (performance.now() >= muteTo) { b = M.last = M.grab(Math.min(3, d / 1000 + .6)); M.lastAt = performance.now(); } M.active = false; hot = 0; emit({ type: 'end', dur: d, buf: b }); }
  /* the Power Button gives the same result as a sound, so play never depends on speech */
  let tapT; M.press = d => { if (d === tapped) return; tapped = d; clearInterval(tapT); if (d) { start = performance.now(); emit({ type: 'sound', tap: true }); tapT = setInterval(() => { M.level += (.8 - M.level) * .2; emit({ type: 'level', level: M.level, tap: true, dur: performance.now() - start }); }, 40); } else { emit({ type: 'end', tap: true, dur: performance.now() - start }); tapT = setInterval(() => { M.level *= .85; emit({ type: 'level', level: M.level, tap: true }); if (M.level < .02) { M.level = 0; clearInterval(tapT); } }, 40); } };

  /* ---------- pictures ---------- */
  SA.ace = (p, c = '') => `<img class="ace ${c}" src="assets/ace/${p}.webp" alt="" draggable="false">`;
  SA.obj = (p, c = '') => `<img class="obj ${c}" src="assets/obj/${p}.webp" alt="" draggable="false">`;
  const P = {
    home: '<path d="M4 12 12 5l8 7v8h-5v-5H9v5H4z"/>', talk: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>', star: '<path d="m12 3 2.7 5.8 6.3.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>',
    ear: '<path d="M7 10a5.500 5.500 0 0 1 11 0c0 4-4 4.500-4 8a3 3 0 0 1-5.500 1.500M10 10.500a2.500 2.500 0 0 1 5 0c0 1.500-1.500 2-2 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    next: '<path d="M8 4l9 8-9 8z"/>', prev: '<path d="M16 4 7 12l9 8z"/>', play: '<path d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    gear: '<path d="M10 3h4l.5 2.600 2.300 1.300 2.500-.9 2 3.500-2 1.700v1.600l2 1.700-2 3.500-2.500-.9-2.300 1.300L14 21h-4l-.5-2.600-2.300-1.300-2.500.9-2-3.500 2-1.700v-1.600l-2-1.700 2-3.500 2.500.9 2.300-1.300zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" fill-rule="evenodd"/>', x: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', again: '<path d="M18 9a7 7 0 1 0 1 5M19 4v6h-6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>', trash: '<path d="M6 8h12l-1 12H7zM4 5h16M9 5V3h6v2" stroke="currentColor" stroke-width="1.500"/>', photo: '<path d="M4 7h4l2-3h4l2 3h4v12H4zm8 2.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z" fill-rule="evenodd"/>'
  };
  SA.ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- shared bits of screen ---------- */
  /* bar at the bottom of every voice game: live mic meter, plus the hold-to-power button */
  SA.voiceBar = (el, label = 'Power') => {
    el.insertAdjacentHTML('beforeend', `<div class="vbar"><button class="micbtn" aria-label="Microphone">${SA.ic('mic')}<i></i></button><button class="power">${label}</button></div><p class="micnote" role="status"></p>`);
    const mb = $('.micbtn', el), pw = $('.power', el), note = $('.micnote', el), lv = $('i', mb);
    const show = () => { mb.classList.toggle('on', M.on); mb.setAttribute('aria-label', M.on ? 'Turn microphone off' : 'Turn microphone on'); note.textContent = M.on ? '' : M.blocked === 'NotFoundError' ? 'No microphone found. The Power button works too.' : M.blocked ? 'The mic is not allowed here. Open this page in Safari or Chrome to use it. The Power button works too.' : 'Tap the mic to turn it on.'; };
    mb.onclick = async () => { SA.unlock(); if (M.on) M.stop(); else await M.start(); show(); };
    pw.onpointerdown = e => { e.preventDefault(); try { pw.setPointerCapture(e.pointerId); } catch (x) {} M.press(true); pw.classList.add('down'); };
    pw.onpointerup = pw.onpointercancel = () => { M.press(false); pw.classList.remove('down'); };
    pw.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); M.press(true); } }; pw.onkeyup = () => M.press(false);
    const off = M.listen(e => { if (e.type === 'level') lv.style.transform = `scaleY(${Math.min(1, e.level)})`; });
    if (SA.set.micOK && !M.on) M.start().then(show); show();
    return () => { off(); M.press(false); };
  };
  /* canvas that fills its box; draw(c, w, h, dt, time). Returns stop(). */
  SA.canvas = (cv, draw) => { const c = cv.getContext('2d'); let w = 0, h = 0, on = true, last = performance.now(); const fit = () => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); }; const ro = new ResizeObserver(fit); ro.observe(cv); fit(); const loop = n => { if (!on) return; const dt = Math.min(.05, (n - last) / 1000); last = n; if (w) draw(c, w, h, dt, n / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); return () => { on = false; ro.disconnect(); }; };
  /* gentle sparkle burst: small, slow, fades out, never flashes */
  SA.sparkle = (x, y, n = 14) => { if (SA.set.calm) n = 5; const b = document.createElement('div'); b.className = 'sparks'; b.style.left = x + 'px'; b.style.top = y + 'px'; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = 60 + Math.random() * 70; b.innerHTML += `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;background:${SA.rand(['#f7c04a', '#5fd3c4', '#ff8a65', '#8fd16f'])}"></i>`; } document.body.append(b); setTimeout(() => b.remove(), 1400); };
  SA.sparkleOn = (el, n) => { const r = el.getBoundingClientRect(); SA.sparkle(r.left + r.width / 2, r.top + r.height / 2, n); };
  SA.menu = (el, items) => { el.innerHTML = `<div class="menu${items.length > 6 ? ' many' : ''}">${items.map(i => `<button class="tile" data-go="${i.go}" style="--c:${i.c}">${i.pic}<b>${i.name}</b></button>`).join('')}</div>`; };
})();
