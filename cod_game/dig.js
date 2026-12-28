// Breaking the arena. Rockets and grenades leave bowls in the ground and knock down
// boxes a column at a time. Everything here depends only on the list of blasts, in order,
// so every player who has heard the same blasts has exactly the same arena.
const GRID = 0.5; // metres between the points where the depth of the ground is kept
export const ROW = 0.55; // height of one layer of cod
export const DEEPEST = 1.3;
const MOST = 1500; // blasts remembered; later ones hurt but don't dig

/** A match's own copy of an arena, so that breaking it doesn't spoil the next match. */
export const ownMap = (map) => ({ ...map, land: map.height, boxes: map.boxes.map((b, of) => ({ ...b, of })), digs: [], dents: null });

/** Cut a box into columns that can fall one by one. */
function columns(b) {
  const nx = Math.max(1, Math.round((b.w * 2) / 1.5)), nz = Math.max(1, Math.round((b.d * 2) / 1.5));
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push({ of: b.of, base: b.base, part: true, h: b.h, w: b.w / nx, d: b.d / nz, x: b.x - b.w + ((i * 2 + 1) * b.w) / nx, z: b.z - b.d + ((j * 2 + 1) * b.d) / nz });
  return out;
}
/** How far the ground at x, z has been dug down. */
export function dentAt(map, x, z) {
  if (!map.dents) return 0;
  const n = (map.size * 2) / GRID + 1;
  const u = Math.max(0, Math.min(n - 1.001, (x + map.size) / GRID)), v = Math.max(0, Math.min(n - 1.001, (z + map.size) / GRID));
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i, d = map.dents;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + n] * (1 - a) + d[k + n + 1] * a) * b;
}
const near = (b, x, z, r) => { const dx = Math.max(0, Math.abs(x - b.x) - b.w), dz = Math.max(0, Math.abs(z - b.z) - b.d); return dx * dx + dz * dz < r * r; };

/** One blast at a point. power: 1 normal, more for bigger holes. Returns whether anything broke. */
export function dig(map, x, y, z, power = 1) {
  if (map.digs.length >= MOST) return false;
  map.digs.push([x, y, z, power]);
  let broke = false;
  const bite = 1.65 * power;
  // Any box in reach becomes columns, then each column in reach loses its top.
  if (map.boxes.some((b) => !b.part && y < b.h + bite && near(b, x, z, bite))) map.boxes = map.boxes.flatMap((b) => (!b.part && y < b.h + bite && near(b, x, z, bite) ? columns(b) : [b]));
  for (const b of map.boxes) {
    if (!b.part || !near(b, x, z, bite) || y > b.h + bite) continue;
    const dx = Math.max(0, Math.abs(x - b.x) - b.w), dz = Math.max(0, Math.abs(z - b.z) - b.d);
    const cut = y - Math.sqrt(bite * bite - dx * dx - dz * dz);
    const low = b.base ?? 0;
    let h = Math.max(cut, b.h - ROW * 3 * power);
    h = low + Math.floor((h - low) / ROW + 0.01) * ROW;
    if (h >= b.h - 0.1) continue;
    b.h = h;
    broke = true;
  }
  const count = map.boxes.length;
  map.boxes = map.boxes.filter((b) => b.h - (b.base ?? 0) > ROW * 1.5 || !b.part); // a last layer crumbles
  const ground = (map.height ? map.height(x, z) : 0);
  if (y - ground < 1.4) {
    const n = (map.size * 2) / GRID + 1, r = 2.2 * power;
    if (!map.dents) {
      map.dents = new Float32Array(n * n);
      map.height = (px, pz) => (map.land ? map.land(px, pz) : 0) - dentAt(map, px, pz);
    }
    for (let j = Math.max(0, Math.ceil((z - r + map.size) / GRID)); j <= Math.min(n - 1, (z + r + map.size) / GRID); j++) for (let i = Math.max(0, Math.ceil((x - r + map.size) / GRID)); i <= Math.min(n - 1, (x + r + map.size) / GRID); i++) {
      const px = i * GRID - map.size, pz = j * GRID - map.size;
      const f = 1 - ((px - x) ** 2 + (pz - z) ** 2) / (r * r);
      if (f <= 0) continue;
      const wall = Math.max(0, Math.min(1, map.size - 0.7 - Math.max(Math.abs(px), Math.abs(pz)))); // not under the outer walls
      map.dents[j * n + i] = Math.min(DEEPEST, map.dents[j * n + i] + 0.62 * power * f * f * wall);
    }
    broke = true;
  }
  if (map.boxes.length !== count) broke = true;
  return broke;
}
