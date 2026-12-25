/* Hero Coloring: full-screen pictures to fill with color. Tap a crayon, tap the picture.
   Art: assets/coloring/*.png (black lines on white, portrait 900x1200). Only the taps are saved, on this device. */
(function () {
  const { $, $$, snd: S } = SA;
  const W = 900, H = 1200, KEY = 'superAce.coloring.v1';
  const PAGES = SA.COLOR_PAGES = [['fly', 'Ace'], ['roof', 'Ace'], ['drum', 'Ace'], ['space', 'Ace'], ['pup', 'dog'], ['dino', 'dino'], ['kitten', 'cat'], ['bunny', 'bunny'], ['robot', 'robot'], ['truck', 'truck']];
  const PAL = [['#E5484D', 'red'], ['#FF9440', 'orange'], ['#FFD84D', 'yellow'], ['#5DC467', 'green'], ['#4AA3F0', 'blue'], ['#9A7BE0', 'purple'], ['#F799C2', 'pink'], ['#8A5532', 'brown'], ['#5A3A28', 'brown'], ['#FFC9A8', 'peach'], ['#B9BEC8', 'gray'], ['#333333', 'black'], ['#FFFFFF', 'white']];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const write = (id, ops) => { const d = read(); d[id] = ops; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

  SA.screens.color = { name: 'Coloring', open(el) {
    const d = read();
    el.innerHTML = `<div class="cgal">${PAGES.map(([id, name], i) => `<button class="cpic" data-go="colorpage:${i}" aria-label="Color ${name}"><img src="assets/coloring/${id}.png" alt="" draggable="false">${(d[id] || []).length ? `<i>${SA.ic('star')}</i>` : ''}</button>`).join('')}</div>`;
  } };

  SA.screens.colorpage = { name: '', back: 'color', open(el, n) {
    const [id] = PAGES[n] || PAGES[0]; let color = PAL[0][0], ops = (read()[id] || []).slice(), lines = null, wall, layer, armed = 0;
    el.innerHTML = `<div class="cpage"><div class="cwrap"><canvas width="${W}" height="${H}"></canvas></div><div class="ctray">${PAL.map(([c, nm], i) => `<button class="cray${i ? '' : ' on'}" data-c="${c}" data-n="${nm}" style="--c:${c}" aria-label="${c === '#FFFFFF' ? 'white, erases' : nm}"></button>`).join('')}<button class="ctool" data-t="undo" aria-label="Undo"><svg viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/></svg></button><button class="ctool" data-t="new" aria-label="Start over: tap two times"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg></button><button class="ctool yes" data-t="done" aria-label="All done"><svg viewBox="0 0 24 24"><path d="m4 13 5 5L20 6"/></svg></button></div></div>`;
    const cv = $('canvas', el), ctx = cv.getContext('2d', { willReadFrequently: true }), wrap = $('.cwrap', el);
    /* the picture always fills the space: upright, only the outer edges run off; sideways, it slides up and down with a finger */
    let slide = 0, room = 0, held = null;
    const place = () => { slide = Math.max(0, Math.min(room, slide)); cv.style.transform = `translate(-50%, ${room > 0 ? -slide : (wrap.clientHeight - cv.offsetHeight) / 2}px)`; };
    const fit = () => { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; const s = Math.min(Math.max(w / W, h / H), Math.min(w / W, h / H) * (h > w ? 1.4 : 2.6)); cv.style.width = Math.round(W * s) + 'px'; cv.style.height = Math.round(H * s) + 'px'; room = w > h ? Math.max(0, H * s - h) : 0; place(); };
    addEventListener('resize', fit); fit();
    const u32 = h => { const v = parseInt(h.slice(1), 16); return (0xFF << 24 | (v & 0xFF) << 16 | (v >> 8 & 0xFF) << 8 | v >> 16 & 0xFF) >>> 0; };
    const draw = () => { const out = ctx.createImageData(W, H), o = out.data; for (let i = 0, j = 0; i < W * H; i++, j += 4) { const c = layer[i], l = lines[i]; o[j] = (c & 0xFF) * l / 255; o[j + 1] = (c >> 8 & 0xFF) * l / 255; o[j + 2] = (c >> 16 & 0xFF) * l / 255; o[j + 3] = 255; } ctx.putImageData(out, 0, 0); };
    const fill = (nx, ny, hex) => {
      let x = Math.round(nx * (W - 1)), y = Math.round(ny * (H - 1));
      if (wall[y * W + x]) {                                  // tapped on a line: use the nearest open spot
        let best = -1, bd = 1e9; for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= W || b >= H) continue; const q = dx * dx + dy * dy; if (!wall[b * W + a] && q < bd) { bd = q; best = b * W + a; } }
        if (best < 0) return false; x = best % W; y = best / W | 0;
      }
      const seed = y * W + x, from = layer[seed], col = u32(hex); if (from === col) return false;
      let edge = [], stack = [seed]; layer[seed] = col;
      while (stack.length) { const i = stack.pop(), a = i % W; for (const j of [a > 0 ? i - 1 : -1, a < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H) { if (wall[j]) edge.push(j); else if (layer[j] === from) { layer[j] = col; stack.push(j); } } }
      for (let k = 0; k < 3; k++) { const nx2 = []; for (const i of edge) { if (layer[i] === col) continue; layer[i] = col; const a = i % W; for (const j of [a > 0 ? i - 1 : -1, a < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && wall[j]) nx2.push(j); } edge = nx2; }   // color runs under the line, so no white halo
      return true;
    };
    const replay = () => { layer = new Uint32Array(W * H).fill(0xFFFFFFFF); ops.forEach(o => fill(o[0], o[1], o[2])); draw(); };
    const img = new Image(); img.onload = () => {
      const t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(img, 0, 0, W, H);
      const d = c.getImageData(0, 0, W, H).data; lines = new Uint8Array(W * H); wall = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { lines[i] = d[i * 4 + 1]; wall[i] = lines[i] < 150 ? 1 : 0; } replay();
    }; img.src = `assets/coloring/${id}.png`;
    const tap = e => { if (!lines) return; const r = cv.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); if (!fill(x, y, color)) return; ops.push([+x.toFixed(4), +y.toFixed(4), color]); write(id, ops); draw(); S.pluck(0, 60 + [0, 2, 4, 7, 9, 12][ops.length % 6]); SA.sparkle(e.clientX, e.clientY, 6); };
    cv.onpointerdown = e => { if (room < 20) return tap(e); held = { y: e.clientY, at: slide, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} };
    cv.onpointermove = e => { if (!held) return; const d = e.clientY - held.y; if (Math.abs(d) > 18) held.moved = true; if (held.moved) { slide = held.at - d; place(); } };
    cv.onpointerup = e => { const h = held; held = null; if (h && !h.moved) tap(e); }; cv.onpointercancel = () => { held = null; };
    $$('.cray', el).forEach(b => b.onclick = () => { color = b.dataset.c; $$('.cray', el).forEach(x => x.classList.toggle('on', x === b)); S.pop(0, 2); SA.say(b.dataset.n); });
    $$('.ctool', el).forEach(b => b.onclick = () => {
      const t = b.dataset.t;
      if (t === 'undo') { if (!ops.length || !lines) return; ops.pop(); write(id, ops); replay(); S.pop(0, 0); }
      if (t === 'new') { if (!lines) return; if (!armed) { b.classList.add('on'); armed = setTimeout(() => { armed = 0; b.classList.remove('on'); }, 3500); S.pop(0, 1); return; } clearTimeout(armed); armed = 0; b.classList.remove('on'); ops = []; write(id, ops); replay(); S.whoosh(0, false); }
      if (t === 'done') { SA.sparkleOn(wrap, 20); S.yay(); SA.say('Yay!'); setTimeout(() => { if (el.isConnected) SA.go('color'); }, 1700); }
    });
    return () => { removeEventListener('resize', fit); clearTimeout(armed); };
  } };
})();
