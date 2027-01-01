// The page's half of Cod Life: what a cod sees (nearly all the way round, not far, and without much red), what its whisker
// tastes, what the line along its sides feels, and otherwise nothing: no score, no map, no health. The sea itself is in real.js.
import { SIGHT, createReal, epitaph, feel, floorOf, NET, foodNear, netsNear, hash, live, taste } from './real.js';
import { lookFrom, put } from './gl.js';
import { QUESTIONS } from './trivia.js';

const TAU = Math.PI * 2, HALF_PI = Math.PI / 2;
const SAND = [0.50, 0.45, 0.36], COD = [0.43, 0.37, 0.22], SILVER = [0.55, 0.62, 0.58], ROCK = [0.24, 0.25, 0.24];
const $ = (id) => document.getElementById(id);

/** next: the number of a question that hasn't been asked for a while, for Cod Life Trivia. gfx, sound: ours. touch: is it a phone? feel(): how far the view turns, 1 is normal. home(): back to the menu. */
export function openReal({ gfx, sound, touch, turning, home, next, calm = false, meant = (c) => c}) {
  const bed = gfx.bed(), things = gfx.rough(true, true), alive = gfx.fine(true), box = $('real'), veil = box.querySelector('canvas'), pen = veil.getContext('2d');
  const input = { x: 0, z: 0, yaw: 0, pitch: 0, burst: false }, keys = new Set(), hands = new Map(), rings = [], beaten = new Map();
  const snow = Array.from({ length: touch ? 90 : 140 }, () => [Math.random() * 9, Math.random() * 6, Math.random() * 9, Math.random() * TAU]);
  let trivia = false, asking = null, told = 0, look0 = null;
  let r, open = false, still = false, clock = 0, laid = '', from = [0, 0, 0], bolt = 0, ended = 0, whisker = { side: 0, power: 0 }, gone = 0;

  const say = (lines) => { const p = box.querySelector('p'); p.innerHTML = ''; for (const l of lines) p.append(Object.assign(document.createElement('span'), { textContent: l })); };
  function begin() {
    r = createReal((Math.random() * 1e9) | 0, trivia ? next : null);
    asking = null; told = 0; $('real-ask').innerHTML = '';
    Object.assign(input, { x: 0, z: 0, yaw: Math.random() * TAU, pitch: -0.1, burst: false });
    clock = bolt = ended = gone = 0; laid = ''; still = false;
    rings.length = 0; beaten.clear(); hands.clear(); keys.clear();
    box.className = 'intro';
    say(['An Atlantic cod. 30 cm long, 94 metres down.', touch ? 'Left thumb swims, right thumb looks. Tap on the right to dart.' : 'W swims, the mouse looks, Shift darts, Escape stops.', trivia ? 'There are bottles on the bottom, with questions in them. Keep away from anything three times your size.' : 'Eat what is on the bottom. Keep away from anything three times your size.']);
    if (!touch) box.requestPointerLock?.()?.catch?.(() => {});
  }
  /** Waiting: nothing is lost, since nothing is going on. */
  function rest() {
    if (still || ended || !open) return;
    still = true; keys.clear(); hands.clear(); Object.assign(input, { x: 0, z: 0, burst: false });
    box.className = 'still';
    $('real-on').textContent = 'Carry on';
    say(['Nothing has changed.']);
    sound.deep(false);
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function stop() { ended = 1; box.className = 'over'; $('real-on').textContent = 'Be another cod'; say(epitaph(r)); if (document.pointerLockElement) document.exitPointerLock(); }
  function close() { open = false; box.hidden = true; sound.deep(false); if (document.pointerLockElement) document.exitPointerLock(); home(); }

  $('real-stop').addEventListener('click', (e) => { e.stopPropagation(); rest(); });
  $('real-on').addEventListener('click', () => { sound.unlock(); if (ended) return begin(); still = false; box.className = ''; if (!touch) box.requestPointerLock?.()?.catch?.(() => {}); });
  $('real-off').addEventListener('click', () => { if (!ended && r.t > 20) return stop(); close(); });
  const look = (dx, dy, k) => { input.yaw -= dx * k * turning(); input.pitch = Math.max(-1.2, Math.min(1.2, input.pitch - dy * k * turning())); };
  const playing = () => open && !still && !ended;
  box.addEventListener('pointerdown', (e) => {
    if (!playing() || e.target.closest('button')) return;
    if (e.pointerType === 'mouse') { if (!document.pointerLockElement) box.requestPointerLock?.()?.catch?.(() => {}); return; }
    e.preventDefault();
    hands.set(e.pointerId, { swims: e.clientX < innerWidth / 2 && ![...hands.values()].some((h) => h.swims), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, far: 0 });
  });
  addEventListener('pointermove', (e) => {
    if (!playing()) return;
    if (e.pointerType === 'mouse') { if (document.pointerLockElement === box) look(e.movementX, e.movementY, 0.0024); return; }
    const h = hands.get(e.pointerId);
    if (!h) return;
    const dx = e.clientX - h.x, dy = e.clientY - h.y;
    Object.assign(h, { x: e.clientX, y: e.clientY, far: h.far + Math.hypot(dx, dy) });
    if (h.swims) { const x = (h.x - h.x0) / 55, y = (h.y0 - h.y) / 55, n = Math.max(1, Math.hypot(x, y)); input.x = x / n; input.z = y / n; } else look(dx, dy, 0.0062);
  });
  const lift = (e) => { const h = hands.get(e.pointerId); if (!h) return; hands.delete(e.pointerId); if (h.swims) input.x = input.z = 0; else if (h.far < 12 && e.timeStamp - h.at < 280) bolt = 1.6; };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  addEventListener('keydown', (e) => { if (!open) return; if (e.code === 'Escape') return rest(); if (playing()) { keys.add(meant(e.code)); if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); } });
  addEventListener('keyup', (e) => keys.delete(meant(e.code)));
  document.addEventListener('pointerlockchange', () => { if (open && !document.pointerLockElement) rest(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); });
  addEventListener('blur', () => { if (open && !touch) rest(); });

  /** What the message in a bottle says, and afterwards, what we make of it. */
  function quiz(e) {
    const box = $('real-ask'), line = (tag, text, name = '') => box.append(Object.assign(document.createElement(tag), { textContent: text, className: name }));
    box.innerHTML = '';
    if (e.type === 'left') { asking = null; return; }
    const [, , ask, picks, fact] = QUESTIONS[e.q];
    if (e.type === 'ask') {
      asking = e;
      line('b', ask);
      e.order.forEach((n, i) => line('span', `${'ABCD'[i]}. ${picks[n]}`));
      sound.pick();
      if (r.asked === 0) line('i', 'Eat the shrimp with the right letter.');
      return;
    }
    asking = null;
    told = 11;
    sound.munch();
    line('b', e.right ? 'That was a good one.' : `That one was off. It was ${'ABCD'[e.was]}: ${picks[0]}.`);
    line('i', e.right ? fact : `${fact} And somebody big has heard you.`);
  }
  let padded = null;
  /** From a controller: { x, z, look: [right, up], dart, rest }. */
  function steer(p, dt, speed) {
    if (p.rest) return rest();
    look(p.look[0] * 2.6 * dt * speed, -p.look[1] * 1.8 * dt * speed, 1);
    padded = p;
  }
  /** One step. Everything a cod finds out, it finds out here. */
  function tick(dt) {
    clock += dt;
    if (still) return;
    if (!ended) {
      const k = (...c) => +c.some((x) => keys.has(x));
      if (!touch || keys.size) { input.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); input.z = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); }
      if (padded && (padded.x || padded.z || padded.was)) { input.x = padded.x; input.z = padded.z; }
      bolt = Math.max(0, bolt - dt);
      const dart = !!k('ShiftLeft', 'ShiftRight', 'Space') || bolt > 0 || !!padded?.dart;
      const swims = padded && !!(padded.x || padded.z);
      for (const e of live(r, { ...input, z: dart && !input.x && !input.z && !keys.size ? 1 : input.z, burst: dart }, dt)) {
        if (e.type === 'eat') sound.munch();
        if (['ask', 'left', 'answer'].includes(e.type)) quiz(e);
        if (e.type === 'net') { sound.munch(); navigator.vibrate?.(60); }
        if (e.type === 'gone') { sound.munch(); if (e.how === 'cod') sound.tail(1, 185); gone = 0.001; navigator.vibrate?.(200); }
      }
      padded = swims ? { x: 0, z: 0, was: true } : null; // let go, unless it says otherwise by the next step
      if (box.className === 'intro' && r.t > 9) box.className = '';
    }
    if (gone && !ended) { gone += dt; if (r.over.how === 'hook') r.y += dt * 3.2 * Math.min(1, gone); if (gone > ({ hook: 2.6, plastic: 2.4, net: 1.8 }[r.over.how] ?? 0.7)) stop(); }
    if (told > 0 && (told -= dt) <= 0 && !asking) $('real-ask').innerHTML = '';
    sound.deep(!ended);
    const t = taste(r), ease = Math.min(1, dt * 5);
    whisker.power += (t.power - whisker.power) * ease;
    whisker.side += ((t.power ? Math.max(-1.5, Math.min(1.5, t.side)) : 0) - whisker.side) * ease;
    for (const f of feel(r)) { // each beat of a tail is felt once
      const n = Math.floor(f.beat);
      if (beaten.get(f.id) === n) continue;
      beaten.set(f.id, n);
      rings.push({ side: f.side, power: f.power, len: f.len, t: 0 });
      sound.tail(f.power, f.len, Math.sin(f.side));
      if (f.len > 90 && f.power > 0.45) navigator.vibrate?.(Math.round(12 + 30 * f.power));
    }
    if (beaten.size > 60) for (const id of beaten.keys()) if (!r.fish.some((f) => f.id === id)) beaten.delete(id);
    for (const q of rings) q.t += dt / (0.9 + q.len / 160);
    while (rings.length && (rings[0].t > 1 || rings.length > 60)) rings.shift();
  }

  /** The sand and the stones about us, laid again as we move on. */
  function lay() {
    const key = `${Math.round(r.x / 2.5)},${Math.round(r.z / 2.5)}`;
    if (key === laid) return;
    laid = key;
    from = [Math.round(r.x / 2.5) * 2.5, 0, Math.round(r.z / 2.5) * 2.5];
    const list = [], far = SIGHT + 5;
    for (const [one, out, wide, long, thick, off] of [[0.32, 3.6, 0.72, 0.95, 0.10, 0], [0.55, far, 1.5, 1.95, 0.16, 40]]) { // small pieces where they are close, big ones beyond
      const ci = Math.round(from[0] / one), cj = Math.round(from[2] / one), n = Math.ceil(out / one);
      for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
        const x = (i + hash(i, j, off + 3) * 0.7) * one, z = (j + hash(i, j, off + 4) * 0.7) * one, d = Math.hypot(x - from[0], z - from[2]);
        if (d > out || (off && d < 2.4)) continue;
        const k = 0.92 + hash(i, j, off + 5) * 0.12, tilt = (floorOf(x, z - 0.4) - floorOf(x, z + 0.4)) / 0.8;
        put(list, [x - from[0], floorOf(x, z) - thick * 0.45, z - from[2]], [hash(i, j, off + 6) * 0.9 - 0.45, Math.atan(tilt), HALF_PI], [thick, wide, long], SAND.map((c) => c * k), { plain: 1 });
      }
    }
    for (let i = Math.floor((from[0] - far) / 6); i <= (from[0] + far) / 6; i++) for (let j = Math.floor((from[2] - far) / 6); j <= (from[2] + far) / 6; j++) {
      if (hash(i, j, 7) > 0.16) continue;
      const big = 0.15 + hash(i, j, 8) ** 3 * 0.9, x = (i + hash(i, j, 9)) * 6, z = (j + hash(i, j, 10)) * 6, y = floorOf(x, z);
      for (let q = 0; q < 3; q++) put(list, [x - from[0] + (hash(i, j, 20 + q) - 0.5) * big, y + big * 0.12, z - from[2] + (hash(i, j, 24 + q) - 0.5) * big], [hash(i, j, 28 + q) * 6, 0, 1.2], [big * 0.8, big * 1.1, big * 1.7], ROCK.map((c) => c * (0.8 + q * 0.2)), { plain: 1 });
    }
    bed.set(list);
  }
  /** Something to eat. Whatever it is, it is a cod. */
  function morsel(list, f) {
    const at = [f.x - from[0], f.y, f.z - from[2]], t = clock * 2 + f.turn;
    if (f.kind === 'worm') for (let i = 0; i < 4; i++) put(list, [at[0] + Math.cos(f.turn) * i * 0.035, at[1] + Math.sin(t + i) * 0.006, at[2] - Math.sin(f.turn) * i * 0.035 + Math.sin(t * 0.7 + i * 1.6) * 0.012], [f.turn + HALF_PI, 0, 0], [0.016, 0.018, 0.05], [0.62, 0.30, 0.24], { plain: 1 });
    else if (f.kind === 'shrimp') for (let i = 0; i < 3; i++) put(list, [at[0] - Math.sin(f.turn) * i * 0.022, at[1] + 0.03 - i * i * 0.006, at[2] - Math.cos(f.turn) * i * 0.022], [f.turn, 0.5 - i * 0.5, 0], [0.024 - i * 0.004, 0.034 - i * 0.006, 0.055], [0.85, 0.52, 0.42], { wiggle: 0.4, phase: t * 3, speed: 0 });
    else if (f.kind === 'star') for (let i = 0; i < 5; i++) { const a = f.turn + (i / 5) * TAU; put(list, [at[0] - Math.sin(a) * 0.05, at[1], at[2] - Math.cos(a) * 0.05], [a, 0, 0], [0.014, 0.014, 0.11], [0.60, 0.44, 0.34], { wiggle: 0.7, phase: t + i, speed: 0, plain: 1 }); }
    else if (f.kind === 'crab') { put(list, [at[0], at[1] + 0.035, at[2]], [f.turn, 0, HALF_PI], [0.05, 0.13, 0.10], [0.55, 0.27, 0.16]); for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, a = f.turn + s * (0.7 + (i % 4) * 0.45); put(list, [at[0] - Math.sin(a) * 0.075, at[1] + 0.012, at[2] - Math.cos(a) * 0.075], [a + Math.sin(t * 2 + i) * 0.1, -0.25, 0], [0.012, 0.014, 0.07], [0.50, 0.25, 0.15], { plain: 1 }); } }
    else if (f.kind === 'plastic') for (let i = 0; i < 4; i++) put(list, [at[0] + Math.sin(t * 0.5 + i) * 0.02, at[1] + Math.sin(t * 0.6 + i * 0.8) * 0.02 - i * 0.02, at[2] + (i - 1.5) * 0.035], [f.turn + i * 0.5, 0.5 + Math.sin(t * 0.4 + i) * 0.3, t * 0.2 + i], [0.012, 0.09 - i * 0.012, 0.15], [0.86, 0.90, 0.90], { wiggle: 0.6, phase: t + i, speed: 0, plain: 1 }); // the end of a bag
    else { put(list, at, [f.turn, 1.2, 0], [0.05, 0.05, 0.12], [0.93, 0.90, 0.86], { wiggle: 0.15, phase: t, speed: 0, plain: 1 }); put(list, [at[0], at[1] + 0.09, at[2]], [f.turn, HALF_PI, 0], [0.008, 0.008, 0.1], [0.6, 0.62, 0.65], { plain: 1 }); for (let i = 0; i < 12; i++) put(list, [at[0] + Math.sin(clock * 0.4 + i * 0.2) * 0.02, at[1] + 0.6 + i, at[2]], [0, HALF_PI, 0], [0.006, 0.006, 1.1], [0.7, 0.75, 0.72], { plain: 1 }); }
  }

  function draw(w, h) {
    const aspect = w / h, half = Math.max(1.05, Math.min(1.8, 1.7 * aspect)), light = (0.92 + 0.12 * Math.sin(r.t / 90)) * (ended ? 0.25 : r.over?.how === 'cod' ? Math.max(0, 1 - gone * 2) : ['plastic', 'net'].includes(r.over?.how) ? Math.max(0, 1 - gone / 1.8) : r.net ? 0.55 + 0.45 * (r.net.left / NET.held) : 1);
    lay();
    const stroke = clock * (1.6 + r.v * 4), sway = calm ? 0 : Math.sin(stroke) * 0.012 * Math.min(1, 0.3 + r.v) + (r.net ? Math.sin(clock * 17) * 0.02 : 0) + (r.over?.how === 'plastic' ? Math.sin(clock * 11) * 0.05 : 0), yaw = input.yaw + sway, pitch = input.pitch - r.gulp * 0.10, roll = calm ? 0 : Math.sin(stroke * 0.5) * 0.008;
    const eye = [r.x - from[0], r.y, r.z - from[2]], sea = { look: lookFrom(eye, yaw, pitch, roll), light, sight: SIGHT, half, aspect, at: [from[0] % 1000, from[2] % 1000] };
    const bits = [], fish = [];
    for (const f of foodNear(r, SIGHT)) morsel(bits, f);
    for (const q of netsNear(r, SIGHT)) { // thin green threads, floats along the top. By the time you see it you are nearly in it
      const at = (d, up) => { const x = q.x + q.ax * d, z = q.z + q.az * d, sag = Math.sin(clock * 0.5 + d * 0.7) * 0.07 * up; return [x - q.az * sag - from[0], floorOf(x, z) + up, z + q.ax * sag - from[2]]; }, turn = Math.atan2(q.ax, q.az), top = NET.tall, thread = [0.40, 0.52, 0.46];
      for (let d = -NET.half; d < NET.half; d += 0.7) {
        const near = Math.hypot(q.x + q.ax * d - r.x, q.z + q.az * d - r.z);
        if (near > SIGHT) continue;
        const slope = (u) => Math.atan2(at(d + 0.7, u)[1] - at(d, u)[1], 0.7);
        for (let u = 0; u <= top + 0.01; u += top / 6) put(bits, at(d + 0.35, u), [turn + Math.PI, slope(u), 0], [0.005, 0.005, 0.74], thread, { plain: 1 });
        for (const e of [0, 0.35]) put(bits, at(d + e, top / 2), [0, HALF_PI, 0], [0.005, 0.005, top], thread, { plain: 1 });
        if (Math.round((d + NET.half) / 0.7) % 3 === 0) put(bits, at(d, top + 0.04), [turn, 0, 0], [0.07, 0.07, 0.14], [0.72, 0.42, 0.20], { plain: 1 });
      }
    }
    if (r.quiz) { // green glass, a neck, a cork, and a letter inside
      const { x, y, z, turn, open: out } = r.quiz, a = turn, on = (d, up = 0) => [x - from[0] - Math.sin(a) * d, y + up + 0.02, z - from[2] - Math.cos(a) * d], glint = 0.10 + 0.10 * Math.sin(clock * 1.7);
      put(bits, on(0), [a, 0.12, 0], [0.15, 0.16, 0.36], [0.24, 0.52, 0.34], { plain: 1, flash: glint });
      put(bits, on(0.21, 0.025), [a, 0.12, 0], [0.055, 0.055, 0.16], [0.24, 0.52, 0.34], { plain: 1, flash: glint });
      if (!out) put(bits, on(0.29, 0.035), [a, 0.12, 0], [0.05, 0.05, 0.05], [0.72, 0.52, 0.30], { plain: 1 });
      put(bits, out ? on(0.12, 0.2 + Math.sin(clock) * 0.02) : on(0, 0.045), [a + (out ? clock * 0.2 : 0), 0.1, HALF_PI], out ? [0.02, 0.15, 0.20] : [0.03, 0.06, 0.24], [0.93, 0.88, 0.72], { plain: 1, flash: out ? 0.15 : 0 });
      if (out) for (const p of r.quiz.at) for (let i = 0; i < 4; i++) { const t = clock * 2 + p.x; put(bits, [p.x - from[0], p.y + Math.sin(t) * 0.02 - i * i * 0.02, p.z - from[2]].map((v, k) => v + (k ? 0 : i * 0.085 - 0.12)), [HALF_PI, 0.6 - i * 0.45, 0], [0.09 - i * 0.013, 0.13 - i * 0.02, 0.2], [0.92, 0.50, 0.38], { wiggle: 0.3, phase: t * 3, speed: 0, flash: 0.08 }); }
    }
    for (const s of snow) { const wrap = (v, c, n) => ((((v - c) % n) + n) % n) - n / 2; put(bits, [eye[0] + wrap(s[0] + clock * 0.03, r.x, 9), eye[1] + wrap(s[1] - clock * 0.05, r.y, 6), eye[2] + wrap(s[2], r.z, 9)], [s[3], s[3], 0], [0.006, 0.006, 0.014], [0.75, 0.80, 0.76], { plain: 1 }); }
    // the whisker on our chin, leaning towards whatever it tastes, and trembling
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), near = (x, y, z) => [eye[0] + x * cy + (y * sp + z * cp) * sy, eye[1] + y * cp - z * sp, eye[2] - x * sy + (y * sp + z * cp) * cy];
    let [bx, by, bz] = [0, -0.036 * Math.min(1.7, half / aspect), -0.082];
    const lean = whisker.side * whisker.power * 0.85 + Math.sin(clock * 1.3) * 0.06, shake = Math.sin(clock * 31) * whisker.power ** 2 * 0.10;
    for (let i = 0; i < 6; i++) {
      const bend = (lean + shake) * (i + 1) / 4, drop = 1.15 - whisker.power * 0.10 * i, dx = Math.sin(bend) * 0.0085, dy = -Math.cos(bend) * Math.sin(drop) * 0.0085, dz = -Math.cos(drop) * 0.0085;
      put(bits, near(bx + dx / 2, by + dy / 2, bz + dz / 2), [yaw - bend, pitch - drop, 0], [0.0042 - i * 0.0005, 0.0042 - i * 0.0005, 0.012], [0.80, 0.70, 0.55], { plain: 1, flash: whisker.power * 0.35 * (i / 5) });
      bx += dx; by += dy; bz += dz;
    }
    for (const f of r.fish) { const l = f.len / 100, wag = 0.30 + Math.min(0.35, f.v * 0.18); put(fish, [f.x - from[0], f.y, f.z - from[2]], [f.yaw, f.pitch, 0], f.small ? [l * 0.12, l * 0.19, l] : [l * 0.19, l * 0.27, l], f.small ? SILVER : COD.map((c) => c * (0.85 + hash(f.id, 1) * 0.3)), { wiggle: wag, phase: f.beat * TAU, speed: 0 }); }
    things.set(bits); alive.set(fish);
    gfx.gritty = false;
    gfx.begin(w, h, pitch, 1, null, [light, half, aspect, Math.max(0, Math.min(1, 1.6 - (r.y - floorOf(r.x, r.z)) / 2.5))]);
    gfx.draw(sea.look, eye, clock, { plain: [bed, things, alive], sea });
    look0 = { m: sea.look, half, aspect };
    feelings(half);
    if (r.quiz?.open && !ended) letters();
  }
  /** Which shrimp is which. One that is out of view has its letter at the edge it is nearest to. */
  function letters() {
    const { m, half, aspect } = look0, w = veil.width, h = veil.height, big = Math.max(10, Math.min(17, Math.min(w, h) * 0.062));
    pen.font = `700 ${big}px system-ui, sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    r.quiz.at.forEach((p, i) => {
      const [x, y, z] = [p.x - from[0], p.y + 0.38, p.z - from[2]], [a, b, c] = [0, 1, 2].map((k) => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]), side = Math.atan2(a, -c) / half, far = Math.max(0.1, Math.hypot(a, c));
      const u = Math.max(big, Math.min(w - big, (side / 2 + 0.5) * w)), v = Math.max(big, Math.min(h - big, (0.5 - (b / far) * (aspect / half) * 0.5) * h));
      pen.fillStyle = 'rgba(4,18,22,0.62)'; pen.beginPath(); pen.arc(u, v, big * 0.8, 0, TAU); pen.fill();
      pen.fillStyle = Math.abs(side) < 1 ? '#f3ead0' : '#f3ead088'; pen.fillText('ABCD'[i], u, v + 1);
    });
  }
  /** What the line along our sides feels, as rings in the water at the edge of notice. Those behind us come in from both sides. */
  function feelings(half) {
    const w = Math.round(innerWidth / 2), h = Math.round(innerHeight / 2);
    if (veil.width !== w || veil.height !== h) { veil.width = w; veil.height = h; }
    pen.clearRect(0, 0, w, h);
    if (ended) return;
    for (const q of rings) {
      const big = Math.min(1, q.len / 130), out = Math.abs(q.side) > half, a = q.power * (1 - q.t) ** 1.5 * 0.34;
      if (a < 0.01) continue;
      for (const x of out && Math.abs(q.side) > 2.7 ? [0, 1] : [Math.max(0, Math.min(1, q.side / half / 2 + 0.5))]) for (let i = 0; i < 2; i++) {
        const grown = (q.t + i * 0.16) * Math.min(h, w * 1.2) * (0.35 + big * 0.75);
        pen.strokeStyle = `rgba(190,232,226,${(a * (i ? 0.5 : 1)).toFixed(3)})`;
        pen.lineWidth = 1 + big * 9 * (1 - q.t * 0.5);
        pen.beginPath();
        pen.ellipse(x * w, h * 0.5, grown * 0.55, grown, 0, 0, TAU);
        pen.stroke();
      }
    }
  }
  return {
    start(quizzes = false) { trivia = quizzes; open = true; box.hidden = false; sound.unlock(); begin(); },
    tick, draw, steer, rest,
    get waiting() { return still || !!ended; },
    get r() { return r; }, input, // for automated checks
  };
}
