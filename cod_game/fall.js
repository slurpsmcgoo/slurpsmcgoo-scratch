// Whole storeys coming down. A building is found in the boxes of an arena: every floor or roof made of panels that touch, and what stands under it. When less than half of
// what stood under one is left, that floor comes down with everything above it, and leaves a heap. Pure, and the same everywhere: who runs the match says when
// (`fall` in sim.js), and everybody's arena then does the same. It is written among the blasts as [x, FELL - which, z, how wide], so whoever comes late gets it too.
export const FELL = -1000, HALF = 0.5, WARNING = 1.3; // less than this left, and it goes; seconds between the groan and the fall
const WIDEST = 22, BAY = 16; // metres: what is wider than the first falls in bays of about the second
const plans = new WeakMap();
const meets = (a, b, by) => Math.abs(a.x - b.x) <= a.w + b.w + by && Math.abs(a.z - b.z) <= a.d + b.d + by;
/** Every storey of an arena as it was built: { x, z, w, d: its middle and half its size, h, under: its top and underside, low: what it stands on, ground: is that the ground?,
 *  slabs: its panels, props: [box, how much of it counts], total, above: storeys over it, below }. Boxes go by their number in the arena. */
export function storeysOf(map) {
  const whole = map.whole ?? map;
  if (plans.has(whole)) return plans.get(whole);
  const all = whole.boxes, flat = all.map((b, of) => ({ b, of })).filter(({ b }) => b.under !== undefined && !b.rock && !b.leaf && !b.car && b.h - b.under > 0.25 && b.h - b.under < 0.55 && Math.min(b.w, b.d) > 0.34), group = new Map();
  for (const p of flat) { // panels that touch, at one height
    if (group.has(p)) continue;
    const mine = [p]; group.set(p, mine);
    for (let i = 0; i < mine.length; i++) for (const q of flat) if (!group.has(q) && Math.abs(q.b.h - p.b.h) < 0.06 && meets(mine[i].b, q.b, 0.08)) { group.set(q, mine); mine.push(q); }
  }
  const out = [];
  for (const mine of new Set(group.values())) {
    const span = (k, half) => [Math.min(...mine.map(({ b }) => b[k] - b[half])), Math.max(...mine.map(({ b }) => b[k] + b[half]))], [x0, x1] = span('x', 'w'), [z0, z1] = span('z', 'd');
    const nx = x1 - x0 > WIDEST ? Math.round((x1 - x0) / BAY) : 1, nz = z1 - z0 > WIDEST ? Math.round((z1 - z0) / BAY) : 1, bays = new Map();
    for (const p of mine) { const key = Math.min(nx - 1, Math.floor(((p.b.x - x0) / (x1 - x0)) * nx)) + nx * Math.min(nz - 1, Math.floor(((p.b.z - z0) / (z1 - z0)) * nz)); if (bays.has(key)) bays.get(key).push(p); else bays.set(key, [p]); }
    for (const bay of bays.values()) {
      const a = Math.min(...bay.map(({ b }) => b.x - b.w)), b0 = Math.max(...bay.map(({ b }) => b.x + b.w)), c = Math.min(...bay.map(({ b }) => b.z - b.d)), d0 = Math.max(...bay.map(({ b }) => b.z + b.d)), area = bay.reduce((n, { b }) => n + b.w * b.d * 4, 0);
      if (area < 34) continue; // bunkers and dugouts stand
      out.push({ x: (a + b0) / 2, z: (c + d0) / 2, w: (b0 - a) / 2, d: (d0 - c) / 2, h: bay[0].b.h, under: bay[0].b.under, slabs: bay.map((p) => p.of) });
    }
  }
  const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x - a.w, b.x - b.w)) * Math.max(0, Math.min(a.z + a.d, b.z + b.d) - Math.max(a.z - a.d, b.z - b.d)) / (4 * Math.min(a.w * a.d, b.w * b.d));
  for (const s of out) {
    const under = out.filter((o) => o !== s && o.h < s.under - 1.4 && over(s, o) > 0.4).sort((p, q) => q.h - p.h)[0];
    s.land = (map.land ?? whole.height)?.(s.x, s.z) ?? 0;
    s.ground = !under; s.low = under ? under.h : s.land;
    s.props = [];
    all.forEach((b, of) => {
      if (b.rock || b.leaf || b.car || b.bark || b.square || !(Math.min(b.w, b.d) < 0.36 || (b.w === b.d && b.w <= 1.1)) || Math.abs(b.x - s.x) > s.w + 0.4 || Math.abs(b.z - s.z) > s.d + 0.4) return;
      const tall = Math.min(b.h, s.under) - Math.max(b.under ?? b.base ?? s.low, s.low);
      if (tall > 0.4 && b.h > s.low + 1 && b.h < s.h + 3) s.props.push([of, tall * Math.max(b.w, b.d) * 2 * (b.w === b.d ? 2 : 1)]);
    });
    s.total = s.props.reduce((n, [, v]) => n + v, 0);
  }
  const real = out.filter((s) => s.props.length > 2 && s.total > 8 && s.under - s.low > 1.6);
  real.forEach((s, n) => { s.n = n; s.above = real.filter((o) => o.h > s.h + 1 && over(s, o) > 0.4); s.below = real.filter((o) => Math.abs(o.h - s.low) < 0.1 && over(s, o) > 0.4); });
  plans.set(whole, real);
  return real;
}
/** How much of what stood under a storey still does: 1 to 0. */
export function standing(map, s) {
  let left = 0;
  for (const [of, v] of s.props) {
    const w = map.walls[of];
    if (!w) { left += v; continue; }
    let up = 0, all = 0;
    for (let j = 0; j < w.ny; j++) { const y = w.low + (j + 0.5) * w.sy; if (y < s.low || y > s.under) continue; for (let n = j * w.nx * w.nz; n < (j + 1) * w.nx * w.nz; n++) { all++; up += w.up[n]; } }
    left += all ? (v * up) / all : 0;
  }
  return s.total ? left / s.total : 1;
}
/** Storeys that a blast at x, z could have brought near to falling, and that are still up. */
export const shaken = (map, x, z, r = 5) => storeysOf(map).filter((s) => !map.down?.has(s.n) && Math.abs(s.x - x) < s.w + r && Math.abs(s.z - z) < s.d + r);
/** Is somebody at x, y, z inside what is about to fall, and how far from the way out? */
export const inside = (s, e, by = 0) => Math.min(s.w + by - Math.abs(e.x - s.x), s.d + by - Math.abs(e.z - s.z));
/** How high the heap is at x, z that a storey leaves, with so many on top of it. */
export function heapAt(s, x, z, lumps) {
  const u = (x - s.x) / (s.w + 1.4), v = (z - s.z) / (s.d + 1.4);
  if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return 0;
  return Math.min(2, 0.75 + 0.4 * s.above.length) * (1 - u ** 4) * (1 - v ** 4) * (0.5 + 0.5 * lumps);
}
