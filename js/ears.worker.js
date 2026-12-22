/* Word check, on the device. Asks one question: "was that THIS word?" (keyword verification), not "what did he say?".
   A small speech model (sherpa-onnx KWS zipformer, 3.3M parameters, Apache 2.0) scores the sound against the target word,
   words that sound like it, and the model's own free guess. The target has to beat them all. No audio leaves this worker. */
const B = new URL('../assets/ears/', self.location.href).href, log = Math.log; let E, D, J, T, decs = new Map(), V = 500;
const lae = (a, b) => { if (a < b) { const c = a; a = b; b = c; } const d = b - a; return d < -30 ? a : a + Math.log1p(Math.exp(d)); };
const zeros = s => ({ f: () => new ort.Tensor(s[2], s[2] === 'int64' ? new BigInt64Array(s[1].reduce((a, b) => a * b, 1)) : new Float32Array(s[1].reduce((a, b) => a * b, 1)), s[1]) }).f();
async function init() {
  importScripts(B + 'ort.wasm.min.js'); ort.env.wasm.wasmPaths = B; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
  const get = async (n, w) => { const r = await fetch(B + n); if (!r.ok) throw Error(n + ' ' + r.status); return w ? r.json() : new Uint8Array(await r.arrayBuffer()); };
  const [t, e, d, j] = await Promise.all([get('table.json', 1), get('encoder.onnx'), get('decoder.onnx'), get('joiner.onnx')]); T = t; const o = { executionProviders: ['wasm'], logSeverityLevel: 3 };
  E = await ort.InferenceSession.create(e, o); D = await ort.InferenceSession.create(d, o); J = await ort.InferenceSession.create(j, o);
  await encode(new Float32Array(8000));                                            // warm up, so his first word is quick
}
/* 80 log-mel numbers every 10 ms, computed the way the model was trained (Kaldi fbank) */
const N = 512, W = 400, H = 160, win = new Float32Array(W), mel = []; for (let i = 0; i < W; i++) win[i] = Math.pow(.5 - .5 * Math.cos(2 * Math.PI * i / (W - 1)), .85);
{ const m = f => 1127 * log(1 + f / 700), lo = m(20), d = (m(7600) - lo) / 81; for (let b = 0; b < 80; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; let s = -1; for (let i = 0; i < 256; i++) { const x = m(i * 31.25); if (x > l && x < r) { if (s < 0) s = i; w.push(x <= c ? (x - l) / d : (r - x) / d); } } mel.push([s, w]); } }
const cosT = new Float64Array(N / 2), sinT = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
function fft(re, im) { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; } } for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, s = N / l; for (let i = 0; i < N; i += l) for (let k = 0; k < h; k++) { const c = cosT[k * s], q = sinT[k * s], x = i + k, y = x + h, a = re[y] * c - im[y] * q, b = re[y] * q + im[y] * c; re[y] = re[x] - a; im[y] = im[x] - b; re[x] += a; im[x] += b; } } }
function fbank(x) {
  const n = Math.floor((x.length + H / 2) / H), out = new Float32Array(n * 80), re = new Float64Array(N), im = new Float64Array(N), L = x.length;
  for (let f = 0; f < n; f++) {
    const s = f * H + H / 2 - W / 2; re.fill(0); im.fill(0); let mean = 0; for (let i = 0; i < W; i++) { let p = s + i; if (p < 0) p = -p - 1; if (p >= L) p = 2 * L - 1 - p; re[i] = x[p] || 0; mean += re[i]; } mean /= W;
    for (let i = 0; i < W; i++) re[i] -= mean; for (let i = W - 1; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] -= .97 * re[0]; for (let i = 0; i < W; i++) re[i] *= win[i];
    fft(re, im); for (let b = 0; b < 80; b++) { const [a, w] = mel[b]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * (re[a + i] ** 2 + im[a + i] ** 2); out[f * 80 + b] = log(Math.max(e, 1.1920929e-7)); }
  } return out;
}
async function encode(y) {
  const x = new Float32Array(y.length + 4800 + 12000); x.set(y, 4800); const F = fbank(x), n = F.length / 80, out = []; let st = {}; T.states.forEach(s => st[s[0]] = zeros(s));
  for (let a = 0; a + 45 <= n; a += 32) { const r = await E.run({ x: new ort.Tensor('float32', F.slice(a * 80, (a + 45) * 80), [1, 45, 80]), ...st }); out.push(r.encoder_out.data); const q = {}; for (const k in st) q[k] = r['new_' + k]; st = q; }
  const h = new Float32Array(out.reduce((a, b) => a + b.length, 0)); let p = 0; out.forEach(o => { h.set(o, p); p += o.length; }); return h;
}
async function dec(ctx) { const need = ctx.filter(c => !decs.has(c)); if (need.length) { const y = new BigInt64Array(need.length * 2); need.forEach((c, i) => { y[2 * i] = BigInt(Math.floor(c / V)); y[2 * i + 1] = BigInt(c % V); }); const r = (await D.run({ y: new ort.Tensor('int64', y, [need.length, 2]) })).decoder_out.data; need.forEach((c, i) => decs.set(c, r.slice(i * 320, i * 320 + 320))); } return ctx.map(c => decs.get(c)); }
/* log-probabilities for every (moment, history) pair */
async function join(h, ctx) {
  const n = h.length / 320, K = ctx.length, d = await dec(ctx), A = new Float32Array(n * K * 320), C = new Float32Array(n * K * 320); for (let t = 0; t < n; t++) { const s = h.subarray(t * 320, t * 320 + 320); for (let k = 0; k < K; k++) { A.set(s, (t * K + k) * 320); C.set(d[k], (t * K + k) * 320); } }
  const l = (await J.run({ encoder_out: new ort.Tensor('float32', A, [n * K, 320]), decoder_out: new ort.Tensor('float32', C, [n * K, 320]) }))[J.outputNames[0]].data;
  for (let r = 0; r < n * K; r++) { let m = -1e9, s = 0; const o = r * V; for (let i = 0; i < V; i++) if (l[o + i] > m) m = l[o + i]; for (let i = 0; i < V; i++) s += Math.exp(l[o + i] - m); s = m + log(s); for (let i = 0; i < V; i++) l[o + i] -= s; } return l;
}
async function free(h) { let c = 0, s = 0; for (let t = 0; t < h.length / 320; t++) { const l = await join(h.subarray(t * 320, t * 320 + 320), [c]); let b = 0; for (let i = 1; i < V; i++) if (l[i] > l[b]) b = i; s += l[b]; if (b) c = (c % V) * V + b; } return s; }
async function score(h, words) {
  const seqs = new Map(), ctx = [], at = new Map(), add = c => { if (!at.has(c)) { at.set(c, ctx.length); ctx.push(c); } return at.get(c); };
  for (const w of words) seqs.set(w, (T.w[w] || []).map(y => { const c = [add(0)]; let p = 0; for (const t of y) { p = (p % V) * V + t; c.push(add(p)); } return { y, c }; }));
  const l = await join(h, ctx), n = h.length / 320, K = ctx.length, out = {};
  for (const [w, vs] of seqs) { let best = -1e9; for (const { y, c } of vs) { const U = y.length; let a = new Float64Array(U + 1).fill(-1e9); a[0] = 0; for (let t = 0; t < n; t++) { const o = t * K; for (let u = 1; u <= U; u++) a[u] = lae(a[u], a[u - 1] + l[(o + c[u - 1]) * V + y[u - 1]]); for (let u = 0; u <= U; u++) a[u] += l[(o + c[u]) * V]; } if (a[U] > best) best = a[U]; } out[w] = best; } return out;
}
const rate = (x, k) => { const n = Math.floor((x.length - 1) / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * k, j = p | 0, f = p - j; y[i] = x[j] * (1 - f) + x[j + 1] * f; } return y; };
const twin = (a, b) => (T.w[a] || []).some(x => (T.w[b] || []).some(y => x.join() === y.join()));
/* Two listens: as it is, then slowed and lowered 18%, which brings a small child's voice closer to what the model knows. */
async function check(x, targets) {
  const near = [...new Set(targets.flatMap(w => (T.n[w] || []).slice(0, targets.length > 4 ? 3 : 16)))], all = [...new Set([...targets, ...near])], res = {}; let other = null; targets.forEach(w => res[w] = { m: -99, s: -99 });
  for (const k of [1, .82]) {
    const h = await encode(k === 1 ? x : rate(x, k)), g = await free(h), R = await score(h, all);
    for (const w of targets) { const c = Math.max(g, ...near.filter(u => !targets.includes(u) && !twin(u, w)).map(u => R[u]), ...targets.filter(u => u !== w && !twin(u, w)).map(u => R[u])); const m = R[w] - c; if (m > res[w].m) res[w] = { m, s: R[w] }; }
    for (const u of near) if (T.app.includes(u) && R[u] > g && R[u] > -1.5 && (!other || R[u] > other[1])) other = [u, R[u]];
    if (targets.some(w => res[w].m > 0 && res[w].s > -6)) break;                    // clear match on the first listen: answer now
  } return { res, other: other && other[0] };
}
const ready = init().then(() => postMessage({ ready: true }), e => { postMessage({ fail: String(e && e.message || e) }); throw e; }); let q = ready;
onmessage = e => { const { id, x, words } = e.data; q = q.then(() => check(x, words)).then(r => postMessage({ id, ...r }), er => postMessage({ id, err: String(er) })); };
