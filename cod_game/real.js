// Cod Life: a limitless, nearly empty sea floor, and one cod on it. Pure: no page, no drawing.
// Real cod hear 30 to 470 Hz, taste small food with a whisker on the chin, feel others move with the line along their sides,
// cruise at about half their length a second, and eat smaller cod from about a third of their own length down. So does this one, though it
// swims a few times faster than that and feels things from further off, or nobody would ever meet anything.
const CELL = 8, MANY = 0.2; // metres, and how many of the squares have something to eat in them
const AGAIN = 400; // seconds until there may be something there again
export const START = 30, THIRD = 1 / 3; // centimetres, and how much smaller somebody must be to be swallowed
const CRUISE = 0.55, BURST = 2.6, WIND = 4, REST = 16; // metres a second, and seconds of one and to get it back
export const SMELL = 5.5, FEEL = 14, SIGHT = 11; // metres
const EMPTY = 80; // seconds between one fish and the next, on average

const mix = (a, b, k) => a + (b - a) * k;
/** A number from 0 to 1 that is always the same for a place. */
export function hash(x, z, n = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(n | 0, 2147483647 - 58);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const wave = (x, z, n) => {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j, n), hash(i + 1, j, n), a), mix(hash(i, j + 1, n), hash(i + 1, j + 1, n), a), b);
};
/** How high the sea floor is, anywhere. */
export const floorOf = (x, z) => wave(x / 38, z / 38, 1) * 4 + wave(x / 7, z / 7, 2) * 0.5;

/** What there is to eat. grow: centimetres it adds. share: how common. */
export const FOOD = {
  worm: { name: 'worm', many: 'worms', grow: 0.08, share: 0.34 },
  shrimp: { name: 'shrimp', many: 'shrimp', grow: 0.15, share: 0.32 },
  star: { name: 'brittle star', many: 'brittle stars', grow: 0.04, share: 0.16 },
  crab: { name: 'crab', many: 'crabs', grow: 0.3, share: 0.11 },
  plastic: { name: 'piece of plastic', many: 'pieces of plastic', grow: 0, share: 0.03 }, // it tastes of the sea by now
  bait: { name: 'piece of squid', many: 'pieces of squid', grow: 0, share: 0.04 }, // on a hook
};
const kinds = Object.entries(FOOD);
/** What lies in a square of the floor, if anything: { key, kind, x, y, z, turn }. */
export function lies(i, j, seed) {
  if (hash(i, j, seed + 11) > MANY || (Math.abs(i) < 2 && Math.abs(j) < 2)) return null;
  let k = hash(i, j, seed + 12), kind = 'worm';
  for (const [name, f] of kinds) { kind = name; if ((k -= f.share) < 0) break; }
  const x = (i + 0.15 + hash(i, j, seed + 13) * 0.7) * CELL, z = (j + 0.15 + hash(i, j, seed + 14) * 0.7) * CELL;
  return { key: `${i},${j}`, kind, x, y: floorOf(x, z) + ({ bait: 0.3, plastic: 0.22 }[kind] ?? 0.03), z, turn: hash(i, j, seed + 15) * 6.283 };
}
const CHOKE = 0.35; // how often plastic goes down the wrong way
// Nets that somebody lost, still standing on the bottom and still catching. One square in four of this size has one.
const LOST = 40, NETS = 0.25;
export const NET = { half: 7, tall: 1.7, held: 14 }; // metres each way from the middle, metres high, and the seconds one can struggle
/** The nets within so many metres: { key, x, z, ax, az: which way it runs }. */
export function netsNear(r, far) {
  const out = [], n = Math.ceil((far + NET.half) / LOST), ci = Math.floor(r.x / LOST), cj = Math.floor(r.z / LOST);
  for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
    if (hash(i, j, r.seed + 31) > NETS) continue;
    const x = (i + 0.15 + hash(i, j, r.seed + 32) * 0.7) * LOST, z = (j + 0.15 + hash(i, j, r.seed + 33) * 0.7) * LOST, a = hash(i, j, r.seed + 34) * 3.1416;
    if (Math.hypot(x, z) > 30 && Math.hypot(x - r.x, z - r.z) < far + NET.half) out.push({ key: `${i},${j}`, x, z, ax: Math.cos(a), az: Math.sin(a) });
  }
  return out;
}
/** What there is to eat within so many metres. */
export function foodNear(r, far) {
  const out = [], n = Math.ceil(far / CELL), ci = Math.floor(r.x / CELL), cj = Math.floor(r.z / CELL);
  for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
    const f = lies(i, j, r.seed);
    if (f && Math.hypot(f.x - r.x, f.z - r.z) < far && !(r.eaten.get(f.key) > r.t)) out.push(f);
  }
  return out;
}

/** ask: for Cod Life Trivia, gives the number of the next question. */
export const createReal = (seed = 1, ask = null) => ({ ask, quiz: null, net: null, waits: 14, right: 0, asked: 0, seed: seed % 100000, random: seed | 0, t: 0, x: 0, y: floorOf(0, 0) + 0.45, z: 0, yaw: 0, pitch: 0, v: 0, vy: 0, len: START, wind: 1, gulp: 0, eaten: new Map(), had: {}, fish: [], next: 25, ids: 0, over: null, far: 0 });
const random = (r) => { r.random = (r.random + 0x6d2b79f5) | 0; let t = Math.imul(r.random ^ (r.random >>> 15), 1 | r.random); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const swallows = (big, small) => small <= big * THIRD;

/** Somebody turns up, just out of sight, on their way past. angry: a big one, and hungry. */
function arrive(r, angry = false) {
  const what = angry ? 1 : random(r), a = r.yaw + (random(r) - 0.5) * 3.6, x = r.x - Math.sin(a) * 17, z = r.z - Math.cos(a) * 17;
  const small = what < 0.45, big = what > 0.8, many = small && random(r) < 0.4 ? 3 + Math.floor(random(r) * 4) : 1;
  const len = small ? 6 + random(r) * 7 : big ? Math.min(185, Math.max(95, r.len * 3.05) * (1 + random(r) * 0.3)) : 20 + random(r) * 55;
  const tx = r.x + (random(r) - 0.5) * 12, tz = r.z + (random(r) - 0.5) * 12, yaw = Math.atan2(x - tx, z - tz), up = 0.3 + random(r) * (big ? 1.6 : 2.2);
  for (let i = 0; i < many; i++) { const fx = x + (random(r) - 0.5) * many * 0.3, fz = z + (random(r) - 0.5) * many * 0.3; r.fish.push({ id: r.ids++, x: fx, y: floorOf(fx, fz) + up + i * 0.06, z: fz, yaw, pitch: 0, v: small ? 0.45 : big ? 0.6 : 0.4, base: small ? 0.45 : big ? 0.6 : 0.4, len: len * (1 - i * 0.03), small, up: up + i * 0.06, beat: random(r) * 6, mood: '', until: 0, hungry: big && (angry || random(r) < 0.7), tired: 0 }); }
}
const REACH = 1, LEFT = 9; // metres from a bottle at which the message in it comes out, and at which you have left it behind
/** Cod Life Trivia. A bottle with a question in it lies somewhere ahead. Swim up to it, and there are four shrimp about it, one for each
 *  answer: r.quiz = { x, y, z, q, turn, open, order: the answers as they lie, at: where }. You answer by eating one. */
function quizzes(r, dt, said) {
  const z = r.quiz;
  if (!z) {
    if ((r.waits -= dt) > 0) return;
    const a = r.yaw + (random(r) - 0.5) * 1.2, x = r.x - Math.sin(a) * 13, y = r.z - Math.cos(a) * 13;
    r.quiz = { x, y: floorOf(x, y) + 0.07, z: y, q: r.held ?? r.ask(), turn: random(r) * 6, open: false };
    r.held = undefined;
    return;
  }
  const d = Math.hypot(z.x - r.x, z.z - r.z);
  if (!z.open) {
    if (d < REACH && Math.abs(z.y - r.y) < 1.2) {
      const order = [0, 1, 2, 3];
      for (let i = 3; i; i--) { const j = Math.floor(random(r) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const at = order.map((_, i) => { const a = r.yaw - (i - 1.5) * 0.62, x = r.x - Math.sin(a) * 2.3, w = r.z - Math.cos(a) * 2.3; return { x, y: floorOf(x, w) + 0.22, z: w }; }); // A on the left
      Object.assign(z, { open: true, order, at });
      said.push({ type: 'ask', q: z.q, order });
    } else if (d > 24) Object.assign(r, { held: z.q, quiz: null, waits: 0 }); // it is always somewhere ahead, and still to be asked
    return;
  }
  if (d > LEFT) { r.quiz = null; r.waits = 25; said.push({ type: 'left' }); return; }
  const i = z.at.findIndex((p) => Math.hypot(p.x - r.x, p.y - r.y, p.z - r.z) < 0.36);
  if (i < 0) return;
  const right = z.order[i] === 0;
  r.asked++; r.gulp = 1; r.quiz = null; r.waits = 28 + random(r) * 20;
  if (right) { r.right++; r.len += 0.8; } else arrive(r, true); // what tells on you is worse than a bad shrimp
  said.push({ type: 'answer', q: z.q, right, took: i, was: z.order.indexOf(0) });
}
const turn = (from, to, most) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return from + Math.max(-most, Math.min(most, d)); };
/** How many times a second a tail beats: slow for the big ones. */
export const beats = (f) => Math.max(0.5, Math.min(7, (f.v / (f.len / 100)) * 1.5));

/** input: { x, z: which way, -1 to 1, yaw, pitch, burst }. Returns what happened. */
export function live(r, input, dt) {
  const said = [];
  if (r.over) return said;
  r.t += dt;
  // us
  const want = Math.min(1, Math.hypot(input.x, input.z)), fast = input.burst && r.wind > 0 && !r.puffed && want > 0;
  r.wind = Math.max(0, Math.min(1, r.wind + (fast ? -dt / WIND : dt / REST)));
  if (r.wind <= 0) r.puffed = true; else if (r.wind > 0.35) r.puffed = false;
  r.yaw = input.yaw; r.pitch = Math.max(-1.2, Math.min(1.2, input.pitch));
  r.v += ((fast ? BURST : CRUISE * want) - r.v) * Math.min(1, dt * (fast ? 7 : 1.4));
  if (want > 0) r.way = Math.atan2(-input.x, input.z);
  const a = r.yaw + (r.way ?? 0), ahead = Math.cos(r.way ?? 0), go = r.v * dt, flat = Math.cos(r.pitch);
  const [ox, oz] = [r.x, r.z];
  r.x -= Math.sin(a) * go * flat; r.z -= Math.cos(a) * go * flat;
  if (r.net) { // the way out is the way in, and hard
    const back = -(Math.sin(a) * r.net.nx + Math.cos(a) * r.net.nz);
    if (fast && back > 0.4 && (r.net.pull += dt) > 0.7) { r.x = ox + r.net.nx * 0.5; r.z = oz + r.net.nz * 0.5; r.net = null; said.push({ type: 'free' }); }
    else { [r.x, r.z] = [ox, oz]; r.v *= 0.6; if ((r.net.left -= dt) <= 0) { r.over = { how: 'net' }; said.push({ type: 'gone', ...r.over }); return said; } }
  } else for (const q of netsNear(r, 3)) {
    const side = (x, z) => (x - q.x) * -q.az + (z - q.z) * q.ax, was = side(ox, oz), now = side(r.x, r.z), along = Math.abs((r.x - q.x) * q.ax + (r.z - q.z) * q.az);
    if (was * now > 0 || along > NET.half || r.y > floorOf(r.x, r.z) + NET.tall) continue;
    const s = Math.sign(was) || 1;
    Object.assign(r, { x: ox, z: oz, v: 0, net: { nx: -q.az * s, nz: q.ax * s, left: NET.held, pull: 0 } });
    said.push({ type: 'net' });
    break;
  }
  r.y += Math.sin(r.pitch) * ahead * go;
  r.far += go;
  const low = floorOf(r.x, r.z) + 0.13;
  r.y = Math.max(low, Math.min(low + 30, r.y));
  r.gulp = Math.max(0, r.gulp - dt * 2.5);
  // the floor
  for (const f of foodNear(r, 1)) if (Math.hypot(f.x - r.x, f.y - r.y, f.z - r.z) < 0.3) {
    if (f.kind === 'bait') { r.over = { how: 'hook' }; said.push({ type: 'gone', ...r.over }); return said; }
    r.eaten.set(f.key, r.t + AGAIN);
    r.had[f.kind] = (r.had[f.kind] ?? 0) + 1;
    r.len += FOOD[f.kind].grow; r.gulp = 1;
    said.push({ type: 'eat', what: f.kind });
    if (f.kind === 'plastic' && random(r) < CHOKE) { r.over = { how: 'plastic' }; said.push({ type: 'gone', ...r.over }); return said; }
  }
  if (r.ask) quizzes(r, dt, said);
  // the others. Some of the big ones have eaten, and leave you alone, unless you swim right up to them
  r.next -= dt;
  if (r.next <= 0 && !r.quiz?.open) { r.next = EMPTY * (0.4 + random(r) * 1.2); if (r.fish.length < 7) arrive(r); }
  for (const f of r.fish) {
    const dx = r.x - f.x, dy = r.y - f.y, dz = r.z - f.z, d = Math.hypot(dx, dy, dz), at = Math.atan2(-dx, -dz), eats = swallows(f.len, r.len);
    if (!f.mood && eats && (f.hungry ? d < (r.v < 0.15 ? 2.5 : 7.5) : d < 1.8 && r.v > 0.15)) Object.assign(f, { mood: 'hunt', until: r.t + 7 });
    if (f.mood !== 'flee' && r.t > f.tired && swallows(r.len, f.len) && d < (r.v > 0.35 ? 2.4 : 1)) Object.assign(f, { mood: 'flee', until: r.t + 1.6, tired: r.t + 6 });
    if (f.mood && r.t > f.until) { if (f.mood === 'hunt') f.hungry = false; f.mood = ''; }
    let to = f.yaw + Math.sin(r.t * 0.35 + f.id * 2) * 0.25 * dt, speed = f.base, level = floorOf(f.x, f.z) + f.up;
    if (f.mood === 'hunt') { to = turn(f.yaw, at, dt * 2.2); speed = 1.6; level = r.y; }
    if (f.mood === 'flee') { to = turn(f.yaw, at + Math.PI, dt * 6); speed = 1.35; }
    f.yaw = to;
    f.v += (speed - f.v) * Math.min(1, dt * 3);
    f.x -= Math.sin(f.yaw) * f.v * dt; f.z -= Math.cos(f.yaw) * f.v * dt;
    const was = f.y;
    f.y = Math.max(floorOf(f.x, f.z) + 0.06 + f.len * 0.0016, f.y + Math.max(-0.7, Math.min(0.7, level - f.y)) * dt * (f.mood === 'hunt' ? 2 : 0.7));
    f.pitch = Math.max(-0.5, Math.min(0.5, (f.y - was) / Math.max(0.01, f.v * dt)));
    f.beat += beats(f) * dt;
    if (eats && f.mood === 'hunt' && d < 0.28 + f.len * 0.0022) { r.over = { how: 'cod', by: f.len }; said.push({ type: 'gone', ...r.over }); return said; }
    if (swallows(r.len, f.len) && d < 0.26 + r.len * 0.002) { f.eaten = true; r.had.fish = (r.had.fish ?? 0) + 1; r.len += f.len * 0.05; r.gulp = 1; said.push({ type: 'eat', what: 'fish' }); }
  }
  r.fish = r.fish.filter((f) => !f.eaten && Math.hypot(f.x - r.x, f.z - r.z) < 24);
  if (r.eaten.size > 200) for (const [k, t] of r.eaten) if (t < r.t) r.eaten.delete(k);
  return said;
}
const bearing = (r, o) => { const a = Math.atan2(-(o.x - r.x), -(o.z - r.z)) - r.yaw; return -Math.atan2(Math.sin(a), Math.cos(a)); }; // 0 ahead, more is to the right
/** What the whisker tastes: { power 0..1, side: which way }, the strongest there is. */
export function taste(r) {
  let best = { power: 0, side: 0 };
  if (r.quiz && !r.quiz.open) { const power = 0.8 * (1 - Math.hypot(r.quiz.x - r.x, r.quiz.z - r.z) / (SMELL * 2)); if (power > 0) best = { power, side: bearing(r, r.quiz) }; } // a cork that has been in somebody’s hand
  for (const f of foodNear(r, SMELL)) { const power = (1 - Math.hypot(f.x - r.x, f.y - r.y, f.z - r.z) / SMELL) * (f.kind === 'bait' ? 1.5 : 1); if (power > best.power) best = { power: Math.min(1, power), side: bearing(r, f) }; }
  return best;
}
/** What the line along the sides feels: [{ id, power 0..1, side, beat, len }], whoever is swimming about, seen or not. */
export const feel = (r) => r.fish.map((f) => ({ id: f.id, side: bearing(r, f), beat: f.beat, len: f.len, power: Math.max(0, 1 - Math.hypot(f.x - r.x, f.y - r.y, f.z - r.z) / FEEL) * Math.min(1, 0.25 + f.len / 110) })).filter((f) => f.power > 0.02);

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const count = (n, one, many) => `${NUMBERS[n] ?? n} ${n === 1 ? one : many}`;
/** A life, in a few words. */
export function epitaph(r) {
  const min = Math.floor(r.t / 60), long = min < 1 ? 'less than a minute' : count(min, 'minute', 'minutes');
  const had = [...kinds.map(([k, f]) => [k, f.name, f.many]), ['fish', 'small fish', 'small fish']].filter(([k]) => r.had[k]).map(([k, one, many]) => count(r.had[k], one, many));
  const how = !r.over ? 'You stopped being a cod.' : r.over.how === 'hook' ? 'There was a hook in it.' : r.over.how === 'net' ? 'A net that somebody had lost. Nobody came for it.' : r.over.how === 'plastic' ? 'It was a piece of a plastic bag.' : `Eaten by a cod of ${Math.round(r.over.by)} cm.`;
  return [how, `You lived for ${long}, swam ${Math.round(r.far)} metres and reached ${r.len.toFixed(1)} cm.`, had.length ? `You ate ${had.length > 1 ? `${had.slice(0, -1).join(', ')} and ${had.at(-1)}` : had[0]}.` : 'You ate nothing.', ...(r.ask ? [r.asked ? `You answered ${count(r.asked, 'question', 'questions')}, ${r.right === r.asked ? 'and knew your cod' : r.right ? `${count(r.right, '', '').trim()} of them right` : 'all of them wrong'}.` : 'You answered no questions.'] : [])];
}
