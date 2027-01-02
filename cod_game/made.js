// Arenas people make in the editor. One is a small plain document: the lie of the land, where rock is, and a list of
// things. It travels as it is, to the server and to everyone in a match, and each device builds the same arena from it.
// Everything here may come from a stranger: `cleanMade` believes nothing, and only what it returns is ever built.
import { BUILD, finish, groundAt, keepMap, mapById, slopeAt } from './maps.js';
import { flood, levels, placeAt, reached } from './sim.js';

const { wall, front, deck, stairs, post, house, hall, lookout, tower, tree, hedge, log, boulder, car, outline, ease } = BUILD;
export const LAND = 2; // metres between the points the land is given at, and across a square of rock
export const TALLEST = 16; // metres the land may rise
export const STEEP = 1.2; // metres up for each metre along: any steeper is a cliff
export const SLOW = 0.7; // from here on, going up takes noticeably longer
export const SMALL = 14, LARGE = 60; // metres from the middle to the edge
const THINGS = 420, BOXES = 1300, STRIPS = 500; // the most of each
const ROOF = 3.3; // from one floor to the next

/** Colours: ground, edge, and what things are painted, as in maps.js. */
export const THEMES = [
  ['Meadow', [0.52, 0.66, 0.42], [0.42, 0.5, 0.38]], ['Sand', [0.95, 0.8, 0.52], [0.72, 0.46, 0.32]], ['Reef', [0.42, 0.74, 0.68], [0.2, 0.42, 0.56]], ['Stone', [0.58, 0.62, 0.66], [0.34, 0.4, 0.48]],
  ['Snow', [0.88, 0.93, 0.97], [0.46, 0.58, 0.72]], ['Canyon', [0.8, 0.5, 0.34], [0.5, 0.28, 0.24]], ['Mud', [0.52, 0.42, 0.32], [0.36, 0.32, 0.28]], ['Moon', [0.6, 0.58, 0.68], [0.28, 0.26, 0.4]],
];
const WALLS = [[0.93, 0.9, 0.8], [0.62, 0.45, 0.32], [0.55, 0.4, 0.3], [0.45, 0.52, 0.58], [0.86, 0.55, 0.3], [0.4, 0.6, 0.55], [0.55, 0.78, 0.88], [0.36, 0.62, 0.26], [0.42, 0.28, 0.17], [0.8, 0.32, 0.28], [0.28, 0.42, 0.68], [0.95, 0.78, 0.3]];
/** What a wall or a crate may be painted: which of WALLS. */
export const PAINTS = [0, 1, 3, 4, 5, 9, 10, 11];
const paint = (n) => PAINTS[n];
export const inPaint = (n) => WALLS[paint(n)];

/** The things there are. Each has numbers of its own: [name, least, most, step, to begin with, what to call each].
 *  make(numbers) builds it round 0, 0. wide: how far it reaches along x and z, for flattening the ground and for tapping. */
const COLOUR = ['Colour', 0, PAINTS.length - 1, 1, 0], sized = (names, first = 1) => ['Size', 0, names.length - 1, 1, first, names];
const HOUSES = [[6, 5], [7, 6], [9, 7]], HALLS = [[8, 6], [9, 7], [11, 9]], TOWERS = [[7, 6], [9, 7], [11, 9]], CRATES = [[0.8, 0.8], [1.4, 0.8], [1.4, 1.4], [2.4, 0.8], [2.4, 1.4]], LOW = [1.1, 1.7, 2.2, 3.3];
const both = (a, b) => [[-a, -b], [a, b]];
export const KINDS = {
  house: { grid: 'whole', name: 'House', group: 'build', turns: true, flat: true, n: [sized(['Small', 'Medium', 'Large']), ['Floors', 1, 4, 1, 2], COLOUR], make: ([s, floors, c]) => house(0, 0, ...HOUSES[s], floors, paint(c)), wide: ([s]) => HOUSES[s] },
  tower: { grid: 'whole', name: 'Tower', group: 'build', turns: true, flat: true, n: [sized(['Small', 'Medium', 'Large'], 0), ['Floors', 2, 8, 1, 4], COLOUR], make: ([s, floors, c]) => tower(0, 0, ...TOWERS[s], floors, paint(c)), wide: ([s]) => TOWERS[s] },
  hall: { grid: 'whole', name: 'Hall', group: 'build', turns: true, flat: true, n: [sized(['Small', 'Medium', 'Large']), COLOUR], make: ([s, c]) => hall(0, 0, ...HALLS[s], paint(c)), wide: ([s]) => HALLS[s] },
  lookout: { grid: 'whole', name: 'Lookout', group: 'build', turns: true, flat: true, n: [], make: () => lookout(3, 0), wide: () => [6, 3] },
  wall: { name: 'Wall', group: 'build', turns: true, n: [['Length', 2, 24, 1, 6], ['Height', 1, 7, 0.5, 3], COLOUR], make: ([l, h, c]) => wall(-l / 2, 0, l / 2, 0, h, [], 0, paint(c)), wide: ([l]) => [l / 2, 0.2] },
  gate: { name: 'Wall with a door', group: 'build', turns: true, n: [['Length', 5, 24, 1, 8], ['Height', 3, 7, 0.5, 3.5], COLOUR], make: ([l, h, c]) => wall(-l / 2, 0, l / 2, 0, h, [0], 0, paint(c)), wide: ([l]) => [l / 2, 0.2] },
  panes: { name: 'Wall with windows', group: 'build', turns: true, n: [['Length', 4, 24, 1, 8], COLOUR], make: ([l, c]) => { const n = Math.max(1, Math.floor(l / 4)); return front(-l / 2, 0, l / 2, 0, 0, [], Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * l), paint(c)); }, wide: ([l]) => [l / 2, 0.2] },
  deck: { grid: 'whole', name: 'Platform', group: 'build', turns: true, flat: true, n: [['Length', 4, 20, 1, 8], ['Depth', 3, 12, 1, 4], ['Storey', 1, 3, 1, 1]], make: ([w, d, f]) => {
    const [a, b, top] = [w / 2, d / 2, f * ROOF], out = deck(-a, -b, a, b, top, { size: 3.4 }), nx = Math.max(1, Math.ceil((w - 1) / 8));
    for (let i = 0; i <= nx; i++) for (const z of [-b + 0.5, b - 0.5]) out.push(post(-a + 0.5 + ((w - 1) * i) / nx, z, top - 0.4));
    return out;
  }, wide: ([w, d]) => [w / 2, d / 2] },
  stairs: { grid: 'whole', name: 'Stairs', group: 'build', turns: true, flat: true, n: [['To storey', 1, 3, 1, 1], ['From storey', 0, 2, 1, 0]], make: ([to, from]) => { const low = Math.min(from, to - 1) * ROOF, n = (to * ROOF - low) / 0.55; return stairs(-Math.round(n / 2), 0.5, 1, 0, to * ROOF, low); }, wide: ([to, from]) => [Math.round(((to - Math.min(from, to - 1)) * ROOF) / 1.1), 1.8] },
  crate: { name: 'Crate', group: 'cover', turns: true, n: [sized(['Small', 'Long', 'Square', 'Longer', 'Big'], 1), ['Height', 0, 3, 1, 1, ['Jump on it', 'Hide behind it', 'High', 'A storey']], ['Colour', 0, PAINTS.length - 1, 1, 3]], make: ([s, h, c]) => [{ x: 0, z: 0, w: CRATES[s][0], d: CRATES[s][1], h: LOW[h], look: paint(c) }], wide: ([s]) => CRATES[s] },
  pile: { grid: 'whole', name: 'Crates to climb', group: 'cover', turns: true, n: [['Steps', 2, 6, 1, 3], ['Colour', 0, PAINTS.length - 1, 1, 3]], make: ([n, c]) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 2, z: 0, w: 1, d: 1.2, h: (i + 1) * 1.1, look: paint(c) })), wide: ([n]) => [n, 1.2] },
  pillar: { name: 'Pillar', group: 'cover', n: [['Width', 1, 4, 0.5, 1.5], ['Height', 2, 9, 1, 4], COLOUR], make: ([w, h, c]) => [{ x: 0, z: 0, w: w / 2, d: w / 2, h, look: paint(c) }], wide: ([w]) => [w / 2, w / 2] },
  car: { name: 'Car', group: 'cover', turns: true, n: [['Kind', 0, 1, 1, 0, ['Car', 'Van']], ['Colour', 0, PAINTS.length - 1, 1, 5]], make: ([v, c]) => car(0, 0, true, paint(c), v ? 1 : 0), wide: () => [2.1, 0.95] },
  boulder: { name: 'Boulder', group: 'cover', turns: true, n: [sized(['Small', 'Medium', 'Large'])], make: ([s]) => [boulder(0, 0, ...[[0.9, 0.7, 1.1], [1.5, 1.2, 1.7], [2.6, 2, 2.6]][s])], wide: ([s]) => [[0.9, 0.7], [1.5, 1.2], [2.6, 2]][s] },
  tree: { name: 'Tree', group: 'cover', n: [sized(['Small', 'Medium', 'Tall'])], make: ([s]) => tree(0, 0, ...[[2.9, 1.6, 2.1, 0.35], [3.4, 2.1, 2.7, 0.42], [5, 2.8, 3.6, 0.55]][s]), wide: ([s]) => [[1, 1], [1.2, 1.2], [1.4, 1.4]][s] },
  hedge: { name: 'Hedge', group: 'cover', turns: true, n: [['Length', 2, 20, 1, 6], ['Height', 1, 3, 0.5, 2]], make: ([l, h]) => [hedge(-l / 2, 0, l / 2, 0, h)], wide: ([l]) => [l / 2, 0.5] },
  log: { name: 'Log', group: 'cover', turns: true, n: [['Length', 3, 8, 1, 5]], make: ([l]) => [log(0, 0, true, l / 2)], wide: ([l]) => [l / 2, 0.6] },
  weed: { name: 'Tall weed', group: 'cover', soft: true, n: [['Width', 2, 10, 1, 5]], wide: ([w]) => [w / 2, w / 2] },
  keg: { name: 'Barrel', group: 'item', soft: true, up: true, n: [], wide: () => [0.6, 0.6] },
  gold: { grid: 'mid', name: 'Golden cod', group: 'item', soft: true, up: true, n: [], wide: () => [0.8, 0.8] },
  pick: { grid: 'mid', name: 'Item', group: 'item', soft: true, up: true, n: [['Kind', 0, 9, 1, 0, ['Railcod', 'Rockets', 'Shotgun', 'Plates', 'Microwave', 'Minigun', 'SMG', 'Sniper', 'Chainsaw', 'Shield']]], wide: () => [0.8, 0.8] },
  spawn: { grid: 'mid', name: 'Start', group: 'place', soft: true, up: true, n: [], wide: () => [0.8, 0.8] },
  base: { grid: 'mid', name: 'Team base', group: 'place', soft: true, n: [], wide: () => [1, 1] },
  pad: { grid: 'mid', name: 'Jump pad', group: 'place', soft: true, n: [['Across', -80, 80, 1, 0], ['Along', -80, 80, 1, 12]], wide: () => [1.2, 1.2] },
};
export const PICKS = ['rail', 'rocket', 'shell', 'plate', 'zap', 'mini', 'smg', 'snipe', 'saw', 'armor'];
const MOST = { house: 20, tower: 20, hall: 20, lookout: 20, keg: 30, gold: 16, pick: 40, spawn: 12, base: 1, pad: 12, weed: 40 };

// ---------- the document ----------
// { v, name, size, theme, twin, land, rock, things }
// land: heights in tenths of a metre, two characters each, row by row; '' when flat. rock: a character for every six squares.
// things: [kind, x, z, y, turn, ...its numbers]. y: how high up it was put, and only for what can lie on a floor. twin: everything has a twin half way round.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', VALUE = new Map([...ABC].map((c, i) => [c, i]));
export const cleanTitle = (s) => String(s ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} '!?&+._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
export const pointsOf = (size) => (size * 2) / LAND + 1, squaresOf = (size) => (size * 2) / LAND;
export function packLand(list) {
  if (!list.some((v) => v > 0)) return '';
  let out = '';
  for (const v of list) { const n = Math.round(v * 10); out += ABC[n >> 6] + ABC[n & 63]; }
  return out;
}
export function readLand(text, size) {
  const n = pointsOf(size) ** 2, out = new Float32Array(n);
  if (typeof text === 'string' && text.length === n * 2) for (let i = 0; i < n; i++) out[i] = Math.min(TALLEST, ((VALUE.get(text[i * 2]) ?? 0) * 64 + (VALUE.get(text[i * 2 + 1]) ?? 0)) / 10);
  return out;
}
export function packRock(list) {
  if (!list.some(Boolean)) return '';
  let out = '';
  for (let i = 0; i < list.length; i += 6) { let v = 0; for (let k = 0; k < 6; k++) v |= (list[i + k] ? 1 : 0) << k; out += ABC[v]; }
  return out;
}
export function readRock(text, size) {
  const n = squaresOf(size) ** 2, out = new Uint8Array(n);
  if (typeof text === 'string' && text.length === Math.ceil(n / 6)) for (let i = 0; i < n; i++) out[i] = ((VALUE.get(text[(i / 6) | 0]) ?? 0) >> i % 6) & 1;
  return out;
}
export const blank = (size = 26, theme = 0) => ({ v: 1, name: 'My arena', size, theme, twin: true, land: '', rock: '', things: [] });

const within = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a);
/** Where one may stand. Stairs have to start on whole metres, and what is picked up lies in the middle of a square. */
export const snap = (kind, x, z) => [x, z].map((v) => ({ whole: Math.round(v), mid: Math.floor(v) + 0.5 })[KINDS[kind].grid] ?? (Math.round(v * 2) / 2)).map((v) => v || 0);
/** One thing, made right, or null. */
export function cleanThing(t, size) {
  if (!Array.isArray(t) || typeof t[0] !== 'string' || !Object.hasOwn(KINDS, t[0]) || ![t[1], t[2]].every(Number.isFinite)) return null;
  const k = KINDS[t[0]], s = size - 0.5;
  return [t[0], ...snap(t[0], within(t[1], -s, s), within(t[2], -s, s)), k.up ? Math.round(within(t[3], 0, TALLEST + 32) * 10) / 10 : 0, k.turns ? within(t[4], 0, 3) | 0 : 0, ...k.n.map(([, a, b, step, first], i) => (Number.isFinite(t[5 + i]) ? within(a + Math.round((t[5 + i] - a) / step) * step, a, b) : first))];
}
/** An arena from anywhere, made right, or null if it isn't one. */
export function cleanMade(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || m.v !== 1 || !Number.isInteger(m.size) || m.size < SMALL || m.size > LARGE || m.size % 2) return null;
  const { size } = m, land = readLand(m.land, size), rock = readRock(m.rock, size), twin = m.twin !== false;
  if (twin) for (const list of [land, rock]) for (let i = 0, j = list.length - 1; i < j; i++, j--) list[i] = list[j] = Math.max(list[i], list[j]);
  const left = { ...MOST }, things = [];
  for (const t of Array.isArray(m.things) ? m.things.slice(0, THINGS) : []) {
    const c = cleanThing(t, size);
    if (c && (left[c[0]] === undefined || left[c[0]]-- > 0)) things.push(c);
  }
  return { v: 1, name: cleanTitle(m.name) || 'An arena', size, theme: Number.isInteger(m.theme) && THEMES[m.theme] ? m.theme : 0, twin, land: packLand(land), rock: packRock(rock), things };
}
/** A number for what is in it, so that the same arena has the same one everywhere. */
export function idOf(doc) {
  const text = JSON.stringify(doc);
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `m${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}`;
}
export const isMade = (id) => typeof id === 'string' && /^m[0-9a-z]{1,11}$/.test(id) && !!mapById(id).doc && mapById(id).id === id;

// ---------- building ----------
/** Land that is smooth between its points. */
export function landscape(list, size) {
  const n = pointsOf(size), at = (i, j) => list[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))];
  const part = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6];
  return (x, z) => {
    const u = (x + size) / LAND, v = (z + size) / LAND, i = Math.floor(u), j = Math.floor(v), a = part(u - i), b = part(v - j);
    let h = 0;
    for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) h += at(i + p - 1, j + q - 1) * a[p] * b[q];
    return h;
  };
}
/** A quarter turn, n times. */
export const turned = (x, z, n) => (n === 1 ? [-z, x] : n === 2 ? [-x, -z] : n === 3 ? [z, -x] : [x, z]);
const placed = (list, [, x, z, , turn]) => list.map((b) => {
  const [i, j] = turned(b.x, b.z, turn), flat = b.w > b.d, panes = b.panes?.map((v) => { const [p, q] = flat ? turned(v, b.z, turn) : turned(b.x, v, turn); return (flat === !(turn % 2) ? x + p : z + q) || 0; }); // its windows go with it
  return { ...b, x: x + i || 0, z: z + j || 0, ...(turn % 2 ? { w: b.d, d: b.w } : {}), ...(panes ? { panes } : {}) };
});
/** How far a thing reaches along x and z, as it stands. */
export const reachOf = (t) => { const [a, b] = KINDS[t[0]].wide(t.slice(5)); return t[4] % 2 ? [b, a] : [a, b]; };
/** The thing half way round, or null for something round the very middle. */
export function twinOf(t) {
  if (t[0] === 'pad') return ['pad', -t[1] || 0, -t[2] || 0, 0, 0, -t[5] || 0, -t[6] || 0];
  return !t[1] && !t[2] ? null : [t[0], -t[1] || 0, -t[2] || 0, t[3], KINDS[t[0]].turns ? (t[4] + 2) % 4 : 0, ...t.slice(5)];
}
/** Everything there will be: what was put down, and its twins. of: which it came from. */
export const everything = (doc) => doc.things.flatMap((t, of) => { const o = (doc.twin || t[0] === 'base') && twinOf(t); return [{ t, of }, ...(o ? [{ t: o, of, twin: true }] : [])]; });

/** How long a flight is for a pad, or 0 if it is too near or too far. */
const flight = (far, up) => { const s = Math.min(2.7, Math.max(1.2, 0.95 + far / 24 + Math.max(0, up) * 0.06)); return far < 5 || far > 75 || far / s > 33 ? 0 : s; };

/** The arena itself, as maps.js has them, from a clean document. extras: things for the editor to know.
 *  Starts nobody could use are moved to where they can be, so that any arena can be played on. */
export function buildMade(doc, step = 0.5) {
  const { size } = doc, all = everything(doc), land = readLand(doc.land, size), rock = readRock(doc.rock, size), n = squaresOf(size), [, floor, edge] = THEMES[doc.theme];
  const free = (x, z) => !rock[Math.floor((z + size) / LAND) * n + Math.floor((x + size) / LAND)];
  const edges = doc.rock ? outline(size, free, LAND) : null, boxes = [...(edges?.rock ?? []).slice(0, STRIPS)], beds = [], kegs = [], golds = [], picks = [], starts = [], bases = [], pads = [], ladders = [], problems = [];
  if (edges?.rock.length > STRIPS) problems.push({ bad: true, text: 'The rock is too jagged. Fill in some of the small gaps.' });
  // What fits is settled first, so that whatever a stranger sends takes little time.
  const lie = landscape(land, size), flats = new Map(); // by squares 8 m across
  let count = boxes.length, full = false;
  const built = [];
  for (const { t } of all) {
    const k = KINDS[t[0]];
    if (k.soft) continue;
    if (count >= BOXES) { full = true; break; }
    const more = k.make(t.slice(5));
    if (count + more.length > BOXES) { full = true; continue; }
    count += more.length;
    built.push([t, more]);
    if (!k.flat || !doc.land) continue;
    const [w, d] = reachOf(t), flat = [t[1] - w - 1, t[2] - d - 1, t[1] + w + 1, t[2] + d + 1, lie(t[1], t[2])]; // the ground is level under a building, at the height it has in the middle
    for (let j = (flat[1] - 4) >> 3; j <= (flat[3] + 4) >> 3; j++) for (let i = (flat[0] - 4) >> 3; i <= (flat[2] + 4) >> 3; i++) { const key = j * 100 + i; flats.set(key, [...(flats.get(key) ?? []), flat]); }
  }
  const height = doc.land ? (x, z) => {
    let h = lie(x, z);
    for (const [a, b, c, d, y] of flats.get((z >> 3) * 100 + (x >> 3)) ?? []) { const off = Math.hypot(Math.max(0, a - x, x - c), Math.max(0, b - z, z - d)); if (off < 4) h += (y - h) * ease(1 - off / 4); }
    return h;
  } : undefined;
  for (const [t, more] of built) {
    const [kind, x, z, , turn, big, floors] = t;
    for (const b of placed(more, t)) boxes.push(b);
    if (kind === 'tower' && floors > 2) for (const e of [1, -1]) { // the only way up to its higher floors, and of the kind maps.js has
      const [w, d] = TOWERS[big], [i, j] = turned(e * (w + 1.7), e * d * 0.6, turn), [dx, dz] = turned(-e, 0, turn);
      ladders.push({ x: x + i, z: z + j, dx: dx || 0, dz: dz || 0, top: floors * ROOF + 0.8 + (height ? height(x, z) : 0) });
    }
  }
  for (const { t } of all) {
    const [kind, x, z, y] = t, own = t.slice(5), up = y > 0 ? [y] : [];
    if (kind === 'weed') beds.push([x, z, own[0] / 2]);
    else if (kind === 'keg') kegs.push([x, z, ...up]);
    else if (kind === 'gold') golds.push([x, z, ...up]);
    else if (kind === 'pick') picks.push([PICKS[own[0]], x, z, ...up]);
    else if (kind === 'spawn') starts.push([x, z, ...up]);
    else if (kind === 'base') bases.push([x, z]);
    else if (kind === 'pad') pads.push([x, z, x + own[0], z + own[1]]);
  }
  if (full) problems.push({ bad: true, text: `Too much to build: ${BOXES} pieces is the most. The last things were left out.` });
  // The edge is as high above the highest ground beside it as the walls of any arena.
  let rim = 0;
  if (doc.land) for (let v = -size; v <= size; v += 2) for (const [x, z] of [[v, -size], [v, size], [-size, v], [size, v]]) rim = Math.max(rim, height(x, z));
  if (edges && doc.land) for (const [a, b, c, d] of edges.border) for (let t = 0; t <= 1; t += 0.25) rim = Math.max(rim, height(a + (c - a) * t, b + (d - b) * t));
  const big = size > 44;
  const map = finish({ id: '', name: doc.name, doc, levels: true, size, rim: Math.round(rim * 10) / 10, steep: STEEP, boxes, beds, ladders, kegs, golds, picks, floor, wall: edge, crates: WALLS, ...(big ? { tile: doc.land ? 1.7 : 1.5, grain: 1.35 } : {}), ...(height ? { height } : {}), ...(edges ? { border: edges.border, within: edges.within } : {}) }, step);
  // ---- where one can be ----
  const N = size * 2, { L, h } = levels(map), s = size - 3;
  /** From here, everywhere one can go and come back from. */
  const home = (x, z) => { const there = reached(map, x, z), back = flood(map, x, z); let many = 0; for (let q = 0; q < there.length; q++) { there[q] = there[q] ? (back[q] >= 0 ? 2 : 1) : 0; if (there[q] === 2) many++; } return { there, many }; };
  let main = null;
  const tries = [...starts, [0, -s], [0, s], [-s, -s], [s, s], [0, 0], [-s, s], [s, -s], [-s, 0], [s, 0], [size / 2, size / 2], [-size / 2, -size / 2]];
  for (const [x, z, y] of tries) {
    const q = placeAt(map, x, z, y);
    if (Number.isNaN(h[q]) || main?.there[q] === 2) continue;
    const next = home(x, z);
    if (!main || next.many > main.many) main = next;
    if (main.many > N * N * 0.4) break;
  }
  const { there, many } = main ?? { there: new Uint8Array(N * N * L), many: 0 };
  /** Room all round, for somebody to appear. */
  const roomy = (q) => { const c = (q / L) | 0, i = c % N, j = (c / N) | 0; return i > 0 && j > 0 && i < N - 1 && j < N - 1 && [1, -1, N, -N].every((o) => there[(c + o) * L] === 2); };
  const nearest = (x, z, side = 0) => {
    let best = null, least = Infinity;
    for (let c = 0; c < N * N; c++) {
      if (there[c * L] !== 2) continue;
      const a = (c % N) + 0.5 - size, b = ((c / N) | 0) + 0.5 - size;
      if (side && b * side < 0.5) continue;
      const off = Math.hypot(a - x, b - z) + (roomy(c * L) ? 0 : 6);
      if (off < least) [least, best] = [off, [a, b]];
    }
    return best;
  };
  const fine = (x, z, y) => there[placeAt(map, x, z, y)] === 2;
  if (many < 60) problems.push({ bad: true, text: 'There is hardly any room to swim. Clear some space.' });
  map.spawns = [];
  for (const [x, z, y] of starts) {
    if (fine(x, z, y)) map.spawns.push(y ? [x, z, y] : [x, z]);
    else problems.push({ text: 'Nobody can start here: there is no room, or no way out.', at: [x, z] });
  }
  for (const [x, z] of [[-s, -s], [s, s], [-s, s], [s, -s], [0, -s], [0, s], [-s, 0], [s, 0]]) { // both teams need some, so there are always eight
    if (map.spawns.length >= 8 && [-1, 1].every((q) => map.spawns.filter((p) => p[1] * q > 0).length > 2)) break;
    const p = nearest(x, z, Math.sign(z));
    if (p && !map.spawns.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.5)) map.spawns.push(p);
  }
  if (!map.spawns.length) map.spawns.push([0.5, 0.5]);
  for (const side of [-1, 1]) if (!map.spawns.some((p) => p[1] * side > 0)) map.spawns.push([map.spawns[0][0], side * Math.max(0.5, Math.abs(map.spawns[0][1]))]);
  if (bases.length) { if (bases[0][1] > bases[1][1]) bases.reverse(); } else bases.push([0, -s], [0, s]);
  map.bases = bases.map(([x, z], i) => { if (fine(x, z)) return [x, z]; if (doc.things.some((t) => t[0] === 'base')) problems.push({ text: 'Nobody can get to this team’s base, so it will be moved.', at: [x, z] }); return nearest(x, z, i ? 1 : -1) ?? [x, z]; });
  // Only what somebody can get to is worth having.
  const lost = (list, name, from = 0) => list.filter((p) => { const [x, z, y] = p.slice(from); if (there[placeAt(map, x, z, y)]) return true; problems.push({ text: `Nobody can get to this ${name}.`, at: [x, z] }); return false; });
  map.picks = lost(picks, 'item', 1);
  map.golds = lost(golds, 'golden cod');
  map.kegs = kegs.filter(([x, z, y]) => { if (!Number.isNaN(h[placeAt(map, x, z, y)])) return true; problems.push({ text: 'There is no room for this barrel.', at: [x, z] }); return false; });
  map.jumps = [];
  for (const [x, z, tx, tz] of pads) {
    const y = groundAt(map, x, z), ty = groundAt(map, tx, tz), time = flight(Math.hypot(tx - x, tz - z), ty - y), say = (text) => problems.push({ text, at: [x, z] });
    if (!time) say('This jump pad throws too far or not far enough: 5 to 75 metres.');
    else if (Math.max(Math.abs(tx), Math.abs(tz)) > size - 2 || !fine(tx, tz)) say('There is no room to land from this jump pad.');
    else if (!fine(x, z)) say('Nobody can get to this jump pad.');
    else if (!clear(map, x, y, z, tx, ty, tz, time)) say('Something is in the way of this jump pad.');
    else map.jumps.push([x, z, tx, tz, time]);
  }
  for (const { t, twin } of all) if (!twin && (!free(t[1], t[2]) || Math.max(Math.abs(t[1]), Math.abs(t[2])) > size - 0.5)) problems.push({ text: `This ${KINDS[t[0]].name.toLowerCase()} is in the rock.`, at: [t[1], t[2]] });
  const HOUSED = ['house', 'tower', 'hall', 'lookout'], stand = all.filter(({ t }) => HOUSED.includes(t[0]));
  stand.forEach(({ t, twin }, i) => {
    if (twin) return;
    const [w, d] = reachOf(t), o = stand.find((q, j) => (j > i || q.twin) && q !== stand[i] && Math.abs(q.t[1] - t[1]) < w + reachOf(q.t)[0] && Math.abs(q.t[2] - t[2]) < d + reachOf(q.t)[1]);
    if (o) problems.push({ text: `This ${KINDS[t[0]].name.toLowerCase()} runs into ${o.of === stand[i].of ? 'its own mirror image' : `a ${KINDS[o.t[0]].name.toLowerCase()}`}.`, at: [t[1], t[2]] });
  });
  const share = many / Math.max(1, h.reduce((sum, v, q) => sum + (q % L === 0 && v === v && free((((q / L) | 0) % N) + 0.5 - size, (((q / L) / N) | 0) + 0.5 - size)), 0));
  if (many >= 60 && share < 0.75) problems.push({ text: 'Much of the ground is cut off. Turn on “Ways” to see which.' });
  return { map, problems, there, many, pieces: count };
}
/** Is the whole way a pad throws you clear? */
function clear(map, x, y, z, tx, ty, tz, time) {
  const pull = 17, up = (ty - y) / time + (pull * time) / 2;
  for (let t = 0.12; t < time - 0.1; t += 0.05) {
    const a = x + ((tx - x) * t) / time, b = z + ((tz - z) * t) / time, h = y + up * t - (pull * t * t) / 2;
    if (h < groundAt(map, a, b) - 0.05 || map.boxes.some((q) => Math.abs(q.x - a) < q.w + 0.6 && Math.abs(q.z - b) < q.d + 0.6 && h < q.h && h + 1.3 > (q.under ?? -9))) return false;
  }
  return true;
}
/** Get ready to play on one: from any document, to an arena mapById knows. Hold on to what this returns for as long as it is needed. null: not an arena, or nobody could move on it. */
export function openMade(raw) {
  const doc = cleanMade(raw);
  if (!doc) return null;
  const id = idOf(doc), known = mapById(id);
  if (known.id === id) return known;
  const { map, many } = buildMade(doc);
  return many < 60 ? null : keepMap(Object.assign(map, { id }));
}
/** How the ground is at a place, for the editor: 'cliff', 'slow', 'shut' (no way there), 'trap' (no way back) or ''. */
export function groundIs(map, there, x, z) {
  const [a, b] = slopeAt(map, x, z), up = Math.hypot(a, b);
  if (up > STEEP) return 'cliff';
  const N = map.size * 2, { L, h } = levels(map), q = (Math.max(0, Math.min(N - 1, Math.floor(z + map.size))) * N + Math.max(0, Math.min(N - 1, Math.floor(x + map.size)))) * L;
  if (h[q] === h[q] && there[q] !== 2) return there[q] ? 'trap' : 'shut';
  return up > SLOW ? 'slow' : '';
}
