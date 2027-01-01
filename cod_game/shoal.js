// School Run. Whoever you cod swims behind you, along the very way you went, and so do those you find loose. Take them through the ring to bank them: each one more
// is worth more than the one before. But a school is long and easy to hit, and a plate cuts it: all behind the cut come loose, for anybody. First to so many points.
// Where the fish are follows from where their cod has been, so only whose they are goes over the network. Rules and bots' plans; main.js draws it.
import { floorAt } from './dig.js';

export const RING = 3, MOST = 15, STAY = 45, GAP = 1.15, FIRST = 1.5; // the ring's size, most in one school, seconds until it moves if nobody banks, and how far apart they swim
const GRAB = 1.6, LAST = 25, CUT = 0.75, CLIP = 0.42, LOOSE = 50;
export const worth = (n) => (n * (n + 1)) / 2;
export const newShoal = () => ({ x: 0, z: 0, y: 0, until: -1, n: 0, schools: {}, loose: [], ids: 0 });
/** e's own: numbers of whoever they were, nearest first. */
export const schoolOf = (g, e) => g.shoal?.schools[e.id] ?? [];
/** How much a school holds you back. */
export const drag = (g, e) => (g.shoal ? 1 - Math.min(0.2, schoolOf(g, e).length * 0.018) : 1);
const say = (g, what, id, more = {}) => g.events.push({ type: 'shoal', what, id, ...more });
/** Where each of e's is: [x, y, z, yaw], along the way e came. */
export function trail(g, e) {
  const n = schoolOf(g, e).length, path = e.path ?? [], out = [];
  if (!n) return out;
  let gone = 0, want = FIRST, was = [e.x, e.y, e.z];
  for (let i = path.length - 1; i >= 0 && out.length < n; i--) {
    const p = path[i], d = Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]);
    while (d > 0 && gone + d >= want && out.length < n) { const f = (want - gone) / d; out.push([...was.map((v, k) => v + (p[k] - v) * f), Math.atan2(-(was[0] - p[0]), -(was[2] - p[2]))]); want += GAP; }
    gone += d; was = p;
  }
  while (out.length < n) { const k = out.length, a = k * 2.1 + e.id; out.push([e.x + Math.cos(a) * 1.1, e.y, e.z + Math.sin(a) * 1.1, a]); } // no way behind it yet: round about
  return out;
}
function free(g, of, x, y, z, hold = 0.6) {
  const s = g.shoal;
  s.loose.push({ id: ++s.ids, of, x, z, y: floorAt(g.map, x, z, y + 0.5), t: g.t, hold: g.t + hold });
  if (s.loose.length > LOOSE) s.loose.shift();
}
/** Everything from number k of somebody's school on comes loose. by: who did it. */
export function cut(g, e, k, by) {
  const mine = schoolOf(g, e);
  if (g.guest || k < 0 || k >= mine.length) return 0;
  const at = trail(g, e), gone = mine.splice(k);
  gone.forEach((of, i) => free(g, of, at[k + i][0], at[k + i][1], at[k + i][2]));
  say(g, 'cut', by, { who: e.id, n: gone.length, x: Math.round(at[k][0] * 100) / 100, z: Math.round(at[k][2] * 100) / 100 });
  return gone.length;
}
/** Somebody has been codded: they and theirs are the other's now, or loose. */
export function fell(g, e, who) {
  const s = g.shoal;
  cut(g, e, 0, who.id);
  s.schools[e.id] = []; e.path = [];
  if (who !== e && schoolOf(g, who).length < MOST) { (s.schools[who.id] ??= []).push(e.id); say(g, 'join', who.id, { n: schoolOf(g, who).length }); } else if (who === e) free(g, e.id, e.x, e.y, e.z);
}
/** A slap among somebody's school: the nearest in front of e, and all after it. */
export function chop(g, e, reach) {
  const fx = -Math.sin(e.yaw), fz = -Math.cos(e.yaw);
  for (const o of g.ents) { if (o === e || o.dead || o.off) continue; const k = trail(g, o).findIndex(([x, y, z]) => { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz) || 1; return d < reach && Math.abs(y - e.y) < 1.5 && (dx * fx + dz * fz) / d > 0.6; }); if (k >= 0) return cut(g, o, k, e.id); }
  return 0;
}
/** Somewhere else for the ring: open, and a good way from where it was. */
function move(g, places, random) {
  const s = g.shoal, size = g.map.size;
  let best = places[0], least = Infinity;
  for (let i = 0; i < 60; i++) { const [x, z] = places[Math.floor(random() * places.length)], bad = Math.max(0, size * 0.7 - Math.hypot(x - s.x, z - s.z)) * 2 + Math.max(0, Math.hypot(x, z) - size * 0.7) * 3 + random() * 8; if (bad < least) [least, best] = [bad, [x, z]]; }
  Object.assign(s, { x: best[0], z: best[1], y: floorAt(g.map, ...best, 0.4), until: g.t + STAY, n: s.n + 1 });
  say(g, 'move', -1, { x: s.x, z: s.z });
}
const felt = new WeakSet();
export function runShoal(g, { places, random, ray, win }) {
  const s = g.shoal;
  for (const e of g.ents) { // the way each has come, on every device
    if (e.off || e.dead) { e.path = []; continue; }
    const p = (e.path ??= []), q = p.at(-1);
    if (!q || Math.hypot(q[0] - e.x, q[1] - e.y, q[2] - e.z) > 0.3) { if (q && Math.hypot(q[0] - e.x, q[2] - e.z) > 7) p.length = 0; p.push([e.x, e.y, e.z]); if (p.length > 90) p.shift(); }
  }
  if (g.guest || g.winner) return;
  if (g.t > s.until) move(g, places(), random);
  s.loose = s.loose.filter((f) => g.t - f.t < LAST);
  const long = g.ents.filter((e) => !e.off && !e.dead && schoolOf(g, e).length).map((e) => [e, trail(g, e)]);
  for (const q of g.shots) { // a plate cuts where it goes through; a bullet shakes the last one off
    if (q.plate) { for (const [e, at] of long) if (e.id !== q.by && !(q.parted ??= new Set()).has(e.id)) { const k = at.findIndex(([x, y, z]) => Math.hypot(x - q.x, z - q.z) < CUT + 0.35 && Math.abs(y + 0.8 - q.y) < 1.1); if (k >= 0) { q.parted.add(e.id); cut(g, e, k, q.by); } } }
  }
  for (const { type, shot: q } of g.events) { // from where it was fired: it may have gone by, or into a wall, before the step is over
    if (type !== 'shot' || !q || felt.has(q) || q.plate || q.rocket || q.big) continue;
    felt.add(q);
    const v = Math.hypot(q.vx, q.vy, q.vz) || 1, d = [q.vx / v, q.vy / v, q.vz / v], far = ray(q.x, q.y, q.z, d, 70);
    for (const [e, at] of long) if (e.id !== q.by && at.some(([x, y, z]) => { const r = [x - q.x, y + 0.8 - q.y, z - q.z], on = r[0] * d[0] + r[1] * d[1] + r[2] * d[2]; return on > 0 && on < far && Math.hypot(...r.map((c, i) => c - d[i] * on)) < CLIP; })) { cut(g, e, schoolOf(g, e).length - 1, q.by); break; }
  }
  for (const b of g.events) if (b.type === 'boom' && !felt.has(b)) { felt.add(b); for (const [e, at] of long) { const k = at.findIndex(([x, y, z]) => Math.hypot(x - b.x, y + 0.6 - b.y, z - b.z) < 3.2); if (k >= 0) cut(g, e, k, b.id); } }
  for (const e of g.ents) {
    if (e.off || e.dead) continue;
    const mine = (s.schools[e.id] ??= []);
    for (const f of [...s.loose]) if (mine.length < MOST && g.t > f.hold && Math.hypot(f.x - e.x, f.z - e.z) < GRAB && Math.abs(f.y - e.y) < 1.8) { s.loose.splice(s.loose.indexOf(f), 1); mine.push(f.of); say(g, 'join', e.id, { n: mine.length }); }
    if (!mine.length || Math.hypot(e.x - s.x, e.z - s.z) > RING || Math.abs(e.y - s.y) > 2.2) continue;
    const n = mine.length, points = worth(n);
    s.schools[e.id] = [];
    e.score += points;
    say(g, 'bank', e.id, { n, points });
    s.until = Math.min(s.until, g.t + 2.5); // and it is off again
    if (e.score >= g.rules.goal) return win(e);
  }
}
/** Where a bot goes: home with a school that is long enough, or to one that is loose; else as it likes. */
export function shoalOrders(g, e) {
  const s = g.shoal, n = schoolOf(g, e).length, home = Math.hypot(s.x - e.x, s.z - e.z), enough = 2 + (e.id % 3);
  if (n && (n >= enough || home < 12 || e.score + worth(n) >= g.rules.goal)) return [s.x, s.z, s.y];
  const near = s.loose.map((f) => [Math.hypot(f.x - e.x, f.z - e.z), f]).sort((a, b) => a[0] - b[0])[0];
  return near && near[0] < 22 && n < MOST ? [near[1].x, near[1].z, near[1].y] : null;
}
