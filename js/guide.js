/* GUIDE — navigation help for ages 3-5.
   1. Button tour: after Start (and from the ❓ button), Ace points at each button and says what it does.
   2. "Is this what you want?": tapping a game opens a card that says what it is. A big GREEN ✔ plays it,
      a big RED ✖ goes back, and the voice says which color to tap.
   3. Menu tours the first time each menu opens, and a gentle reminder when nothing is tapped for a while.
   Grown-ups can turn the card and the tour off in Grown-ups > Settings. */
(function () {
  const { $, $$ } = SA;
  if (SA.set.askFirst === undefined) SA.set.askFirst = true;
  if (SA.set.tour === undefined) SA.set.tour = true;
  const CHOICE = '#main .tile[data-go], #main .lvb[data-go]';
  const DESC = {
    missions: 'Hero Missions! Go on super hero adventures with your voice.',
    power: 'Power Voice! Use your voice to make Ace fly and light up the city.',
    saygo: 'Say and Go! Say a word, and watch things go.',
    beatsay: 'Beat and Say! Say words to the beat of the drum.',
    pets: 'Hero Pets! Play with your hero pet and take care of it.',
    songs: 'Songs! Sing hero songs with music.',
    beats: 'Beat Maker! Make your own music with sounds and lights.',
    stories: 'Stories! Listen to hero stories.',
    school: 'Hero School! Play with letters, numbers, colors, and matching.',
    chill: 'Chill Cave! A calm place with soft lights and gentle sounds.',
    day: 'My Day! See what we do today, one step at a time.',
    talk: 'Talk! Tap pictures to say what you want.',
    fly: 'Fly! Make any sound, and Ace flies.',
    city: 'Light the City! Your voice turns on the city lights.',
    echo: 'Echo Bot! Say something, and the robot says it back.',
    does: 'What can Ace do?',
    mouth: 'Watch my mouth. Now you!',
    party: 'Hero dance party!',
    cards: 'Pick some cards!',
    findabc: 'Find the letter',
    little: 'Find the little letter',
    findnum: 'Find the number',
    howmany: 'How many?',
    nextup: 'What comes next?',
    duo: 'Two Words! Put two words together, and watch what happens.',
    trail: 'Light Trail! Follow the path with your finger.',
    dots: 'Star Dots! Touch the numbers and make a picture.',
    spell: 'Build a Word! Tap the letters to make the word.',
    pattern: 'Light Pattern! What color comes next?',
    find: 'Find It! Listen, and find the right picture.',
    colors: 'Colors! Find the color I say.',
    count: 'Count! Count the things with me.',
    letters: 'Letters! Find letters and hear their sounds.',
    match: 'Match! Find two pictures that are the same.',
    copy: 'Copy Me! Copy what Ace does.',
    spin: 'The spinner! Swipe it to make it spin.',
    popit: 'Pop it! Press the bubbles to pop them.',
    paint: 'Light paint! Draw with your finger and make light.',
    glow: 'Glow blobs! The blobs float to your finger.',
    rain: 'Rain! Touch the sky to make it rain.',
    switches: 'Switches! Flip switches and press buttons.',
    breathe: 'Breathe! We breathe in and out slowly together.'
  };
  const ASK = 'Is this what you want to do?', PICK = 'Tap the green check to say yes. Tap the red X to go back.';
  const REMIND = 'Tap the green check to play, or the red X to go back.';
  const nameOf = b => ((b.querySelector('b') || b).textContent || '').trim();
  const describe = b => { const k = b.dataset.go.split(':')[0]; return DESC[k] && !b.dataset.go.includes(':') ? DESC[k] : nameOf(b) + '!'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const screenKey = () => (document.getElementById('main').className || '').replace('s-', '');

  /* ---------- tour: a glowing ring + pointing hand moves from button to button ---------- */
  let tourOn = null;
  function tour(steps) {
    if (tourOn) tourOn();
    return new Promise(finish => {
      const L = document.createElement('div'); L.className = 'sg-layer';
      L.innerHTML = '<div class="sg-ring"></div><div class="sg-hand">👆</div><div class="sg-cap"></div><button class="sg-skip" aria-label="Skip">Skip ⏭</button>';
      document.body.append(L);
      const ring = $('.sg-ring', L), hand = $('.sg-hand', L), cap = $('.sg-cap', L);
      let next = null, over = false, el = null;
      const place = () => { if (!el) return; const r = el.getBoundingClientRect(), p = 8; Object.assign(ring.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: r.height + p * 2 + 'px' }); const below = r.bottom + 80 < innerHeight; Object.assign(hand.style, { left: r.left + r.width / 2 - 28 + 'px', top: (below ? r.bottom + 4 : r.top - 64) + 'px' }); hand.classList.toggle('dn', !below); cap.classList.toggle('low', r.top + r.height / 2 > innerHeight / 2); };
      const keep = setInterval(place, 250);
      const close = () => { if (over) return; over = true; tourOn = null; clearInterval(keep); SA.hush(); L.remove(); finish(); };
      tourOn = close;
      $('.sg-skip', L).onclick = e => { e.stopPropagation(); close(); };
      L.onclick = () => { if (next) { SA.hush(); next(); } };
      (async () => {
        await wait(400);
        for (const s of steps) {
          if (over) return;
          el = typeof s.el === 'string' ? $(s.el) : s.el;
          if (!el || !el.isConnected || el.offsetParent === null) continue;
          el.scrollIntoView && el.scrollIntoView({ block: 'nearest' });
          cap.textContent = s.say; place();
          ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop');
          await Promise.race([Promise.all([SA.say(s.say), wait(900)]).then(() => wait(400)), new Promise(r => { next = r; })]);
          next = null;
        }
        close();
      })();
    });
  }
  function homeTour() {
    const steps = [{ el: '.home .hi', say: "Hi! I'm Super Ace! Let me show you what every button does!" }];
    $$('#main .tiles .tile').forEach(b => steps.push({ el: b, say: describe(b) }));
    steps.push({ el: '#guideq', say: 'Tap the question mark, and I will show you the buttons again.' });
    steps.push({ el: '#main .gear', say: 'The gear button is just for grown-ups.' });
    steps.push({ el: '#main .tiles', say: 'When you are playing, the button at the top left takes you back. Now pick a game!' });
    return tour(steps);
  }
  function menuTour() {
    const items = $$(CHOICE).filter(b => b.offsetParent !== null);
    if (!items.length) return Promise.resolve();
    const steps = [{ el: items[0].parentElement, say: 'Let me show you the buttons here!' }];
    items.slice(0, 12).forEach(b => steps.push({ el: b, say: describe(b) }));
    steps.push({ el: '#homeb', say: 'Tap this button at the top to go back.' });
    steps.push({ el: items[0].parentElement, say: 'Now tap the one you want!' });
    return tour(steps);
  }

  /* ---------- "is this what you want?" card ---------- */
  let card = null;
  function confirm(b) {
    return new Promise(done => {
      const c = document.createElement('div'); c.className = 'sg-confirm';
      const pic = (b.querySelector('svg, img, .num, .bub') || {}).outerHTML || '';
      c.innerHTML = `<div class="sg-card" role="dialog" aria-label="${nameOf(b)}"><div class="sg-pic">${pic}</div><div class="sg-name">${nameOf(b)}</div><div class="sg-ask">${ASK}</div>
        <div class="sg-btns"><button class="sg-no" aria-label="No, go back"><b>✖</b><small>Back</small></button><button class="sg-yes" aria-label="Yes, let's go"><b>✔</b><small>Yes!</small></button></div></div>`;
      document.body.append(c); card = c;
      let closed = false, t = null;
      const end = yes => { if (closed) return; closed = true; card = null; clearTimeout(t); SA.hush(); c.remove(); done(yes); };
      $('.sg-yes', c).onclick = e => { e.stopPropagation(); SA.snd.yay && SA.snd.yay(); end(true); };
      $('.sg-no', c).onclick = e => { e.stopPropagation(); SA.snd.pop(0, 1); end(false); };
      c.onclick = e => { if (e.target === c) end(false); };
      const remind = () => { t = setTimeout(async () => { if (closed) return; $('.sg-yes', c).classList.add('nudge'); $('.sg-no', c).classList.add('nudge'); await SA.say(REMIND); remind(); }, 12000); };
      (async () => { if (!(await SA.say(describe(b))) || closed) return; if (!(await SA.say(ASK)) || closed) return; await SA.say(PICK); remind(); })();
    });
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest(CHOICE);
    if (!b || !SA.set.askFirst || card || document.querySelector('.sg-layer')) return;
    e.stopImmediatePropagation(); e.preventDefault();
    SA.unlock && SA.unlock(); SA.snd.pop(0, 1);
    if (await confirm(b) && b.isConnected) SA.go(b.dataset.go);
  }, true);

  /* ---------- ❓ button, first-visit menu tours, idle help ---------- */
  const q = document.createElement('button');
  q.id = 'guideq'; q.className = 'sg-q'; q.setAttribute('aria-label', 'Show me what the buttons do'); q.textContent = '❓';
  q.onclick = () => { SA.snd.pop(0, 1); (screenKey() === 'home' ? homeTour : menuTour)(); };
  document.body.append(q);
  const main = document.getElementById('main');
  new MutationObserver(() => {
    const k = screenKey(), menu = k === 'home' || !!$(CHOICE), top = document.getElementById('top');
    q.hidden = !menu || k === 'grown';
    if (k === 'home') { if (q.parentNode !== document.body) document.body.append(q); q.className = 'sg-q'; }
    else if (top && q.parentNode !== top) { top.insertBefore(q, document.getElementById('starb')); q.className = 'tb sg-qt'; }
    if (!menu || k === 'home' || k === 'grown') return;
    SA.set.toured = SA.set.toured || {};
    if (SA.set.toured[k] || !SA.set.tour || document.querySelector('.sg-layer, .sg-confirm')) return;
    SA.set.toured[k] = 1; SA.save();
    setTimeout(() => { if (screenKey() === k && $(CHOICE)) menuTour(); }, 2200);
  }).observe(main, { childList: true });
  q.hidden = true;

  let last = Date.now(), helped = 0;
  addEventListener('pointerdown', () => { last = Date.now(); helped = 0; }, true);
  setInterval(() => {
    const k = screenKey();
    if (document.querySelector('.sg-layer, .sg-confirm, #splash') || helped >= 2 || Date.now() - last < 30000) return;
    if (!(k === 'home' || $(CHOICE))) return;
    helped++; last = Date.now();
    const first = $(CHOICE) || $('#main .tile'); if (first) { first.classList.add('sg-glow'); setTimeout(() => first.classList.remove('sg-glow'), 4000); }
    SA.say('Need help? Tap a big picture to choose a game.');
  }, 5000);

  // the button tour after Start
  const start = document.getElementById('start');
  if (start) { const orig = start.onclick; start.onclick = e => { orig && orig(e); if (SA.set.tour) setTimeout(() => { if (screenKey() === 'home') homeTour(); }, 2300); }; }
  SA.guide = { homeTour, menuTour, confirm };
})();
