// What there is to look at while the rest arrives: a cod that eats its way along a row of smaller ones, one for each bit of Cod that has come, and gets fatter. Poke it.
// A plain script, so that it runs before everything else, and by itself: nothing in the game knows about it but the `loading` class on the page.
(() => {
  const FILES = 68; // how many scripts the game is in: tests/menu.test.js counts them
  const LINES = ['Untangling the nets', 'Salting the roe', 'Teaching cod to aim', 'Putting the eyes on', 'Waking up the bottom feeders', 'Counting fins', 'Counting fins again', 'Loading the cod with cod', 'Asking the cod to hold still',
    'Stacking cod into walls', 'Ironing the chowder', 'Filling the sea', 'Hiding the lemons', 'Blaming the haddock', 'Polishing the sun, which is a cod', 'Checking both sides of the cod', 'Training the recoil out', 'Apologising to the herring'];
  const box = document.getElementById('loading'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, made = (n, c) => { const e = document.createElement(n); e.className = c; return e; };
  if (!box) return;
  const cod = box.querySelector('.eater'), row = box.querySelector('ol'), line = box.querySelector('p'), N = row.children.length, began = performance.now();
  let eaten = 0, pokes = 0, turn = Math.floor(Math.random() * LINES.length), last = 0, over = false;
  const bubble = (x, y, big = 1) => { if (calm) return; const b = made('i', 'bubble'), s = (6 + Math.random() * 16) * big; b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;--x:${(Math.random() - 0.5) * 70}px`; box.append(b); b.addEventListener('animationend', () => b.remove()); };
  const again = (name) => { cod.classList.remove(name); void cod.offsetWidth; cod.classList.add(name); };
  const mouth = () => { const r = cod.getBoundingClientRect(); return [r.right - r.width * 0.06, r.top + r.height * 0.5]; };
  const say = (words) => { line.textContent = words; };
  const look = () => {
    if (over) return;
    const now = performance.now(), got = performance.getEntriesByType('resource').filter((r) => /\.js(\?|$)/.test(r.name)).length, want = Math.min(N - 1, Math.floor((got / FILES) * N));
    if (eaten < want) { // one at a time, however fast they come
      row.children[eaten].className = 'gone'; eaten++;
      cod.style.setProperty('--at', eaten / N); cod.style.setProperty('--fat', 1 + (eaten / N) * 0.45);
      again('chomp'); bubble(...mouth(), 0.7);
    }
    if (now - last > 1700) { last = now; if (now - began > 14e3) say('Still going. If nothing happens, reload the page'); else if (!pokes || pokes > 6) say(`${LINES[turn++ % LINES.length]}…`); }
    setTimeout(look, 90);
  };
  const SAYS = ['Hey.', 'Stop that.', 'I’m eating.', 'Do you mind?', 'This is why it’s slow.', 'Fine.'];
  box.addEventListener('pointerdown', (e) => { for (let i = 0; i < 7; i++) bubble(e.clientX, e.clientY); again('flip'); if (pokes < SAYS.length) say(SAYS[pokes]); last = performance.now(); pokes++; });
  look();
  new MutationObserver((_, me) => { // the game is up: the last one goes down, and off it swims
    if (document.body.classList.contains('loading')) return;
    me.disconnect(); over = true;
    if (calm) return box.remove();
    for (const q of row.children) q.className = 'gone';
    for (let i = 0; i < 12; i++) bubble(...mouth());
    box.classList.add('done'); setTimeout(() => box.remove(), 650);
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
