// Fire in whatever is made of wood. It starts where a fire bottle or white phosphorus lies, creeps along the piece it is in, and may or may not
// jump to the next: that is a matter of luck, so no two go the same way. What has burnt is black, weaker, and doesn't burn again.
// A piece is one of the arena's own boxes, by its number (`of`), which is the same for everybody. The host throws the dice and says what has caught
// and what has burnt out. All the rest follows from the clock.
import { around } from './dig.js';

export const CREEP = 0.6, STAYS = 9, FAR = 9; // metres a second along a piece, seconds it burns in one place, and how far along it goes
export const MOST = 24; // pieces alight at once
const JUMP = { up: 0.8, along: 0.6, down: 0.25 }, GAP = 0.45; // how likely it is to jump, and how near the next one has to be
/** What a box is made of, by its looks. war: where there are sandbags. */
export function madeOf(b, war) {
  const tall = b.h - (b.under ?? b.base ?? 0), thin = Math.min(b.w, b.d) < 0.31;
  if (b.leaf) return 'leaf';
  if (b.car) return 'metal';
  if (b.bark || b.trap) return 'wood';
  if (b.under !== undefined && tall < 0.5 && !thin) return 'wood';
  if (war && b.look === 9 && tall < 1.3) return 'sack';
  return thin || b.slit || tall > 2.4 || Math.max(b.w, b.d) > 2.6 || b.look === 3 ? 'stone' : 'wood';
}
const whole = (map) => map.whole?.boxes ?? map.boxes;
/** Does it burn? Boards, crates, trees, and the walls with timbers in them. */
export function burns(map, of) {
  const b = whole(map)[of];
  return !!b && !b.rock && !b.fixed && !b.city && (['wood', 'leaf'].includes(madeOf(b, !!map.front)) || ((b.look ?? 0) % 4 === 0 && Math.min(b.w, b.d) < 0.31 && !b.slit && !map.inside));
}
const low = (b) => b.under ?? b.base ?? 0;
/** The nearest spot of a box to a place. */
export const nearest = (b, x, y, z) => [Math.max(b.x - b.w, Math.min(b.x + b.w, x)), Math.max(low(b), Math.min(b.h, y)), Math.max(b.z - b.d, Math.min(b.z + b.d, z))];
const beside = new WeakMap(); // arena -> which pieces touch which
/** What touches piece `of`. */
export function touching(map, of) {
  const key = map.whole ?? map, all = whole(map);
  if (!beside.has(key)) beside.set(key, new Map());
  const known = beside.get(key);
  if (!known.has(of)) {
    const b = all[of], out = [];
    all.forEach((q, i) => { if (i !== of && Math.abs(q.x - b.x) < q.w + b.w + GAP && Math.abs(q.z - b.z) < q.d + b.d + GAP && low(q) < b.h + GAP && q.h > low(b) - GAP && burns(map, i)) out.push(i); });
    known.set(of, out);
  }
  return known.get(of);
}
/** How long piece f.of goes on for, from when it caught. */
export const lasts = (map, f) => { const b = whole(map)[f.of], far = Math.min(FAR, Math.hypot(Math.max(f.x - b.x + b.w, b.x + b.w - f.x), Math.max(f.z - b.z + b.d, b.z + b.d - f.z))); return STAYS + far / CREEP; };
/** How high the flames are at a place on it, at time t: 0 to 1. */
export function blaze(f, t, x, y, z) {
  const d = Math.hypot(x - f.x, y - f.y, z - f.z), age = t - f.t - d / CREEP;
  return d > FAR || age < 0 || age > STAYS ? 0 : Math.min(1, age / 1.2, (STAYS - age) / 2.5);
}
/** Is there any of that piece left round about there? */
const left = (map, of, x, z) => around(map, x, z).some((b) => b.of === of);
/** Something hot at x, y, z, as wide as r. Which piece near it catches, if any: [of, x, y, z]. luck: 0 to 1, out of a hat. */
export function kindle(map, x, y, z, r, luck) {
  const all = new Map();
  for (const [dx, dz] of [[0, 0], [r * 0.6, 0], [-r * 0.6, 0], [0, r * 0.6], [0, -r * 0.6]]) for (const b of around(map, x + dx, z + dz)) if (b.of !== undefined && !all.has(b.of) && !map.burnt?.has(b.of) && burns(map, b.of)) { const p = nearest(b, x, y + 0.4, z); if (Math.hypot(p[0] - x, (p[1] - y - 0.4) * 1.4, p[2] - z) < r) all.set(b.of, p); }
  const list = [...all];
  if (!list.length) return null;
  const [of, p] = list[Math.floor(luck * list.length) % list.length];
  return [of, ...p];
}
/** Which of those round it does fire f jump to, by now? Each is asked about once, when the flames have got that far. luck(): out of a hat. Returns [of, x, y, z, in how many seconds]. */
export function jumps(map, f, t, lit, luck) {
  const out = [];
  f.asked ??= new Set();
  for (const of of touching(map, f.of)) {
    if (f.asked.has(of) || map.burnt?.has(of) || lit(of)) continue;
    const q = whole(map)[of], b = whole(map)[f.of], from = nearest(b, ...nearest(q, f.x, f.y, f.z)), at = nearest(q, ...from), d = Math.hypot(from[0] - f.x, from[1] - f.y, from[2] - f.z);
    if (d > FAR || t - f.t < d / CREEP + 1) continue;
    f.asked.add(of);
    const way = low(q) >= b.h - GAP ? 'up' : q.h <= low(b) + GAP ? 'down' : 'along';
    if (left(map, of, at[0], at[2]) && luck() < JUMP[way]) out.push([of, ...at, luck() * 4]);
  }
  return out;
}
