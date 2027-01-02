// Breaking the arena. Rockets and grenades leave bowls in the ground and blow ragged holes in
// walls, wherever they go off, and whatever is left hanging comes down. Everything here depends only on the list of blasts, in order,
// so every player who has heard the same blasts has exactly the same arena.
import { FELL, heapAt, storeysOf } from './fall.js';
const GRID = 0.5; // metres between the points where the depth of the ground is kept
export const ROW = 0.55; // height of one layer of cod
export const DEEPEST = 1.3;
const MOST = 1500; // blasts remembered; later ones hurt but don't dig

const BRICK = 0.8; // about how wide the bricks of a broken wall are
const SPAN = [3, 6]; // how many bricks can stick out from what holds them up: in a wall, and in a floor

/** A match's own copy of an arena, so that breaking it doesn't spoil the next match. */
export const ownMap = (map) => ({ ...map, whole: map, land: map.height, boxes: map.boxes.map((b, of) => ({ ...b, of })), digs: [], dents: null, walls: [], cells: null });

// ---------- finding boxes ----------
const CELL = 4, REACH = 1; // buckets of boxes, each holding whatever is within REACH of it
function cellsOf(map) {
  if (map.cells?.of === map.boxes) return map.cells;
  const n = Math.ceil((map.size * 2) / CELL), list = Array.from({ length: n * n }, () => []);
  const at = (v) => Math.max(0, Math.min(n - 1, Math.floor((v + map.size) / CELL)));
  for (const b of map.boxes) for (let j = at(b.z - b.d - REACH); j <= at(b.z + b.d + REACH); j++) for (let i = at(b.x - b.w - REACH); i <= at(b.x + b.w + REACH); i++) list[j * n + i].push(b);
  return (map.cells = { of: map.boxes, n, list, at });
}
/** The boxes within a metre of a point, and some others. */
export function around(map, x, z) { const c = cellsOf(map); return c.list[c.at(z) * c.n + c.at(x)]; }
/** Everything a ray from ox, oz might meet, nearest first: calls test(box) until it returns a distance to stop at. */
export function along(map, ox, oz, dx, dz, max, test) {
  if (map.boxes.length < 30) { for (const b of map.boxes) test(b); return; }
  const c = cellsOf(map);
  let i = c.at(ox), j = c.at(oz), t = 0, best = max;
  const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, ex = CELL / Math.abs(dx || 1e-12), ez = CELL / Math.abs(dz || 1e-12);
  let tx = ((i + (dx > 0 ? 1 : 0)) * CELL - map.size - ox) / (dx || 1e-12), tz = ((j + (dz > 0 ? 1 : 0)) * CELL - map.size - oz) / (dz || 1e-12);
  if (tx < 0) tx = 0;
  if (tz < 0) tz = 0;
  while (t <= best && i >= 0 && j >= 0 && i < c.n && j < c.n) {
    for (const b of c.list[j * c.n + i]) best = Math.min(best, test(b));
    if (tx < tz) { t = tx; tx += ex; i += si; } else { t = tz; tz += ez; j += sj; }
  }
}
/** The highest thing to stand on at x, z that isn't above y: the ground, or the top of a box. */
export function floorAt(map, x, z, y = 0) {
  let best = map.height ? map.height(x, z) : 0;
  for (const b of around(map, x, z)) if (b.h > best && b.h <= y + 0.35 && Math.abs(x - b.x) <= b.w && Math.abs(z - b.z) <= b.d) best = b.h;
  return best;
}
/** Is that point inside a box other than `but`? footed: only count boxes that stand on the ground. */
const inBox = (map, x, y, z, but, footed) => around(map, x, z).some((b) => b.of !== but && !(footed && b.under !== undefined) && Math.abs(x - b.x) <= b.w + 0.02 && Math.abs(z - b.z) <= b.d + 0.02 && y <= b.h + 0.02 && y >= (b.under ?? -9) - 0.02);

// ---------- walls made of bricks ----------
const hash = (a, b) => { let h = Math.imul(a + 17, 374761393) ^ Math.imul(b + 3, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** A box as a grid of bricks. at(i, j, k): brick i along x, j up, k along z. */
function bricksOf(b) {
  const low = b.under ?? b.base ?? 0, tall = b.h - low;
  const nx = Math.max(1, Math.round((b.w * 2) / BRICK)), ny = Math.max(1, Math.round(tall / ROW)), nz = Math.max(1, Math.round((b.d * 2) / BRICK));
  return { box: b, low, nx, ny, nz, sx: (b.w * 2) / nx, sy: tall / ny, sz: (b.d * 2) / nz, left: nx * ny * nz, up: new Uint8Array(nx * ny * nz).fill(1), scar: new Uint8Array(nx * ny * nz) };
}
export const brickAt = (w, i, j, k) => i + w.nx * (k + w.nz * j);
export { hash };
export const brickPlace = (w, i, j, k) => [w.box.x - w.box.w + (i + 0.5) * w.sx, w.low + (j + 0.5) * w.sy, w.box.z - w.box.d + (k + 0.5) * w.sz];
const each = (w, f) => { for (let j = 0; j < w.ny; j++) for (let k = 0; k < w.nz; k++) for (let i = 0; i < w.nx; i++) { const n = brickAt(w, i, j, k); if (w.up[n]) f(n, i, j, k); } };
/** Take a brick out. fell: it wasn't blown out, it lost what held it up. */
function lose(map, w, n, i, j, k, fell) {
  w.up[n] = 0;
  w.left--;
  w.fresh = true;
  if (map.fallen) map.fallen.push([...brickPlace(w, i, j, k), w.box.of, fell]);
}
/** Whatever isn't held up falls: bricks rest on those below, and stick out from those beside only so far. */
function settle(map, w) {
  const held = w.box.under !== undefined, limit = SPAN[+held], cost = new Uint8Array(w.up.length).fill(99), queue = [];
  each(w, (n, i, j, k) => {
    if (j) return;
    if (held) {
      const [x, y, z] = brickPlace(w, i, 0, k), under = w.low - 0.12;
      const edge = Math.abs(x) > map.size - 1 || Math.abs(z) > map.size - 1;
      const beside = (i === 0 && inBox(map, x - w.sx * 0.5 - 0.1, y, z, w.box.of)) || (i === w.nx - 1 && inBox(map, x + w.sx * 0.5 + 0.1, y, z, w.box.of)) || (k === 0 && inBox(map, x, y, z - w.sz * 0.5 - 0.1, w.box.of)) || (k === w.nz - 1 && inBox(map, x, y, z + w.sz * 0.5 + 0.1, w.box.of));
      if (!edge && !beside && !inBox(map, x, under, z, w.box.of)) return;
    }
    cost[n] = 0;
    queue.push([i, j, k]);
  });
  for (let q = 0; q < queue.length; q++) {
    const [i, j, k] = queue[q], c = cost[brickAt(w, i, j, k)];
    for (const [a, b, d, more] of [[0, 1, 0, 0], [1, 0, 0, 1], [-1, 0, 0, 1], [0, 0, 1, 1], [0, 0, -1, 1], [0, -1, 0, 2]]) {
      const [x, y, z] = [i + a, j + b, k + d];
      if (x < 0 || y < 0 || z < 0 || x >= w.nx || y >= w.ny || z >= w.nz) continue;
      const n = brickAt(w, x, y, z);
      if (w.up[n] && c + more < cost[n] && c + more <= limit) { cost[n] = c + more; queue.push([x, y, z]); }
    }
  }
  each(w, (n, i, j, k) => { if (cost[n] === 99) lose(map, w, n, i, j, k, true); });
}
/** The bricks still there, as few boxes as is easy. */
function boxesOf(w) {
  const { box } = w, done = new Uint8Array(w.up.length), out = [], held = box.under !== undefined;
  const free = (i, j, k) => { const n = brickAt(w, i, j, k); return w.up[n] && !done[n]; };
  for (let j = 0; j < w.ny; j++) for (let k = 0; k < w.nz; k++) for (let i = 0; i < w.nx; i++) {
    if (!free(i, j, k)) continue;
    let a = i, b = k, c = j;
    while (a + 1 < w.nx && free(a + 1, j, k)) a++;
    const row = (y, z) => { for (let x = i; x <= a; x++) if (!free(x, y, z)) return false; return true; };
    while (b + 1 < w.nz && row(j, b + 1)) b++;
    const slab = (y) => { for (let z = k; z <= b; z++) if (!row(y, z)) return false; return true; };
    while (c + 1 < w.ny && slab(c + 1)) c++;
    for (let y = j; y <= c; y++) for (let z = k; z <= b; z++) for (let x = i; x <= a; x++) done[brickAt(w, x, y, z)] = 1;
    const p = { of: box.of, part: true, x: box.x - box.w + ((i + a + 1) / 2) * w.sx, z: box.z - box.d + ((k + b + 1) / 2) * w.sz, w: ((a - i + 1) / 2) * w.sx, d: ((b - k + 1) / 2) * w.sz, h: w.low + (c + 1) * w.sy };
    if (held || j) p.under = w.low + j * w.sy; else if (box.base !== undefined) p.base = box.base;
    if (box.roof) p.roof = true;
    out.push(p);
  }
  return out;
}
/** Swap what the walls looked like before for what they look like now. */
function rebuild(map) {
  const fresh = map.walls.filter((w) => w?.fresh);
  if (!fresh.length) return false;
  const gone = new Set(fresh.map((w) => w.box.of));
  map.boxes = [...map.boxes.filter((b) => !gone.has(b.of)), ...fresh.flatMap(boxesOf)];
  for (const w of fresh) { w.fresh = false; w.seen = (w.seen ?? 0) + 1; } // so that world.js knows to draw it again
  return true;
}
/** Floors and whatever stands on them, once something has gone from under them. */
function sag(map, x, z) {
  const near = (b, r) => map.size <= 50 || (Math.abs(b.x - x) < r && Math.abs(b.z - z) < r); // huge arenas: only what is close enough to be affected
  const raised = map.boxes.filter((b) => b.under !== undefined && !b.part && near(b, 26)).concat(map.walls.filter((w) => w?.left && w.box.under !== undefined && near(w.box, 26)).map((w) => w.box));
  if (!raised.length) return;
  const whole = (b) => map.walls[b.of] ?? bricksOf(b), hops = new Map();
  let edge = raised.filter((b) => { // resting on something themselves
    const w = whole(b);
    let rests = false;
    each(w, (n, i, j, k) => {
      if (rests) return;
      const [x, y, z] = brickPlace(w, i, j, k), a = w.sx / 2 + 0.1, c = w.sz / 2 + 0.1;
      rests = (!j && (Math.abs(x) > map.size - 1 || Math.abs(z) > map.size - 1 || inBox(map, x, w.low - 0.12, z, b.of))) || [[i === 0, -a, 0], [i === w.nx - 1, a, 0], [k === 0, 0, -c], [k === w.nz - 1, 0, c]].some(([edge, u, v]) => edge && inBox(map, x + u, y, z + v, b.of, true));
    });
    return rests;
  });
  for (const b of edge) hops.set(b, 0);
  for (let n = 1; n <= 2; n++) { // or on a neighbour that does, at one remove or two
    edge = raised.filter((b) => !hops.has(b) && edge.some((a) => Math.min(a.h, b.h) - Math.max(a.under, b.under) > 0.1 && Math.abs(a.x - b.x) <= a.w + b.w + 0.1 && Math.abs(a.z - b.z) <= a.d + b.d + 0.1));
    for (const b of edge) hops.set(b, n);
  }
  for (const b of raised) {
    if (hops.has(b) || !near(b, 17)) { if (map.walls[b.of]) settle(map, map.walls[b.of]); continue; }
    const w = (map.walls[b.of] ??= bricksOf(b));
    each(w, (n, i, j, k) => lose(map, w, n, i, j, k, true));
  }
}

/** Is there still a wall behind a ladder, at a height? */
export const holds = (map, l, y) => inBox(map, l.x + l.dx * 1.72, Math.max(0.1, y), l.z + l.dz * 1.72);
/** Has a blast gone off near enough to tear out weed? */
export const dug = (map, x, z) => map.digs.some(([a, y, b, power]) => Math.abs(y - (map.land ? map.land(x, z) : 0)) < 2.5 && Math.hypot(a - x, b - z) < 2 * power);

/** How far the ground at x, z has been dug down. */
export function dentAt(map, x, z) {
  if (!map.dents) return 0;
  const n = (map.size * 2) / GRID + 1;
  const u = Math.max(0, Math.min(n - 1.001, (x + map.size) / GRID)), v = Math.max(0, Math.min(n - 1.001, (z + map.size) / GRID));
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i, d = map.dents;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + n] * (1 - a) + d[k + n + 1] * a) * b;
}

/** The ground as something that can change, in points GRID apart. */
function dented(map) {
  const n = (map.size * 2) / GRID + 1;
  if (!map.dents) { map.dents = new Float32Array(n * n); map.height = (px, pz) => (map.land ? map.land(px, pz) : 0) - dentAt(map, px, pz); }
  return n;
}
/** A storey comes down with everything over it. What is left of its walls is ragged and no higher than a cod, and on the ground there is a heap. */
export function collapse(map, which) {
  const s = storeysOf(map)[which];
  if (!s || map.down?.has(which) || map.digs.length >= MOST) return false;
  (map.down ??= new Set()).add(which);
  for (const o of s.above) map.down.add(o.n);
  map.digs.push([s.x, FELL - which, s.z, (Math.max(s.w, s.d) + 3) / 2.5]);
  const props = new Set(s.props.map(([of]) => of)), hit = new Set();
  for (const b of map.boxes) if (!b.rock && !rocky(map, b.of) && !b.leaf && !b.bark && !b.car && b.h > s.low + (props.has(b.of) ? 0.5 : 1.5) && Math.abs(b.x - s.x) < s.w + b.w + 0.1 && Math.abs(b.z - s.z) < s.d + b.d + 0.1) hit.add(b.of);
  for (const of of hit) {
    const w = (map.walls[of] ??= bricksOf(map.boxes.find((b) => b.of === of))), before = w.left;
    w.fresh = true;
    each(w, (n, i, j, k) => {
      const [x, y, z] = brickPlace(w, i, j, k);
      if (Math.abs(x - s.x) < s.w + 0.35 && Math.abs(z - s.z) < s.d + 0.35 && y > s.low + 0.3 + 1.35 * hash(of + i * 7, k * 13 + 5)) lose(map, w, n, i, j, k, true);
    });
    if (before > w.up.length / 2) map.tumbled?.push(of); // for us to see it fall in one piece
    settle(map, w);
  }
  for (let n = 0; n < 24 && rebuild(map); n++) sag(map, s.x, s.z);
  if (s.ground && !map.wet?.(s.x, s.z)) {
    const n = dented(map), at = (v) => Math.max(0, Math.min(n - 1, Math.round((v + map.size) / GRID)));
    for (let j = at(s.z - s.d - 2); j <= at(s.z + s.d + 2); j++) for (let i = at(s.x - s.w - 2); i <= at(s.x + s.w + 2); i++) map.dents[j * n + i] = Math.max(-2, map.dents[j * n + i] - heapAt(s, i * GRID - map.size, j * GRID - map.size, hash(i >> 1, j >> 1) * 0.6 + hash(i, j) * 0.4));
  }
  return true;
}
/** Rocks across a road (`gate` on a box: road.js), which nothing but a charge will shift: blown out of the way, or come down again. Written among the blasts as [x, GATE - 2n - open, z, how wide]. */
export const GATE = -1e6;
const rocky = (map, of) => (map.whole ?? map).boxes[of]?.gate !== undefined;
export function swing(map, n, open) {
  const mine = (map.whole ?? map).boxes.map((b, of) => ({ ...b, of })).filter((b) => b.gate === n);
  if (!mine.length) return null;
  const x = mine.reduce((s, b) => s + b.x, 0) / mine.length, z = mine.reduce((s, b) => s + b.z, 0) / mine.length;
  map.digs.push([x, GATE - 2 * n - +open, z, 5]);
  for (const b of mine) {
    const w = open ? (map.walls[b.of] ??= bricksOf(b)) : bricksOf(b), { seen } = map.walls[b.of] ?? {};
    if (!open) map.walls[b.of] = Object.assign(w, { seen });
    w.fresh = true;
    if (open) each(w, (m, i, j, k) => lose(map, w, m, i, j, k, false));
  }
  rebuild(map);
  return [x, z];
}
/** One blast at a point. power: 1 normal, more for bigger holes. Returns whether anything broke. */
export function dig(map, x, y, z, power = 1) {
  if (map.digs.length >= MOST) return false;
  map.digs.push([x, y, z, power]);
  let broke = false;
  // It takes a ragged ball out of every wall in reach, wherever on the wall it went off.
  const bite = 1.75 * power, hit = new Set();
  for (const b of map.boxes) {
    if (b.rock || rocky(map, b.of)) continue; // the edge of the world, and what only a charge will shift
    const dx = Math.max(0, Math.abs(x - b.x) - b.w), dz = Math.max(0, Math.abs(z - b.z) - b.d), dy = Math.max(0, y - b.h, (b.under ?? -9) - y);
    if (dx * dx + dy * dy + dz * dz < bite * bite) hit.add(b.of);
  }
  for (const of of hit) {
    const w = (map.walls[of] ??= bricksOf(map.boxes.find((b) => b.of === of)));
    w.fresh = true; // drawn as bricks from now on
    each(w, (n, i, j, k) => {
      const [bx, by, bz] = brickPlace(w, i, j, k), away = Math.hypot(bx - x, by - y, bz - z), ragged = bite * (0.78 + 0.34 * hash(of, n));
      if (away < ragged) lose(map, w, n, i, j, k, false);
      else if (away < ragged * 1.35) w.scar[n] = Math.max(w.scar[n], away < ragged * 1.15 ? 2 : 1); // scorched
    });
    settle(map, w);
  }
  broke = rebuild(map) || broke;
  if (broke) for (let n = 0; n < 24; n++) { sag(map, x, z); if (!rebuild(map)) break; } // and what that brings down
  const ground = (map.height ? map.height(x, z) : 0);
  if (y - ground < 1.4 && !map.wet?.(x, z)) { // water closes over it
    const n = dented(map), r = 2.2 * power;
    for (let j = Math.max(0, Math.ceil((z - r + map.size) / GRID)); j <= Math.min(n - 1, (z + r + map.size) / GRID); j++) for (let i = Math.max(0, Math.ceil((x - r + map.size) / GRID)); i <= Math.min(n - 1, (x + r + map.size) / GRID); i++) {
      const px = i * GRID - map.size, pz = j * GRID - map.size;
      const f = 1 - ((px - x) ** 2 + (pz - z) ** 2) / (r * r);
      if (f <= 0) continue;
      const wall = Math.max(0, Math.min(1, map.size - 0.7 - Math.max(Math.abs(px), Math.abs(pz)))); // not under the outer walls
      map.dents[j * n + i] = Math.min(DEEPEST, map.dents[j * n + i] + 0.62 * power * f * f * wall);
    }
    broke = true;
  }
  return broke;
}
