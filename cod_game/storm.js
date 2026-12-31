// How the bots who land on C-Day cross the beach, or whatever open ground there is before the first line of another assault: flat out from one piece of cover to the next, half of them while the other half
// shoot, and lying low while bullets come close. Only until that line has fallen, and only while they are short of it. Pure.
import { front, sheltering } from './landing.js';
import { groundAt } from './maps.js';
import { rayWorld, sees } from './sim.js';

const HOP = [2.5, 22], ASIDE = 9; // how far up the beach the next cover may be, and how far to the side, in metres
const TURN = 1.8; // seconds that each half has before it is the other's
const LONGEST = 3.4; // nobody lies behind anything for longer
const SAFE = 0.2; // how many of the guns above may see somebody in a place that is any good
const kept = new WeakMap();
/** Every place on the sand to get down behind: { x, z, wide }, from the sea up. wide: how far to the side one has to lean to shoot past it, or 0 if it is a hole. */
export function hides(map) {
  const whole = map.whole ?? map;
  if (kept.has(whole)) return kept.get(whole);
  const { pits = [], ditch = [] } = whole.front, all = [];
  for (const b of whole.boxes) {
    const low = groundAt(whole, b.x, b.z), n = Math.max(1, Math.floor((b.w * 2) / 1.7));
    if (b.rock || b.under !== undefined || b.z > whole.front.storm || Math.abs(b.x) > 57 || b.h - low < 0.8 || b.h - low > 2.6) continue;
    for (let i = 0; i < n; i++) all.push({ x: b.x + (i - (n - 1) / 2) * 1.7, z: b.z - b.d - 0.75, wide: b.w < 2 ? b.w + 0.6 : 0 });
  }
  for (const [x, z, r] of pits) if (z < whole.front.storm) for (const s of [-1, 1]) all.push({ x: x + s * r * 0.3, z: z + r * 0.15, wide: 0 });
  for (const [x, z, u, w] of ditch) for (let i = 0; i < 6; i++) all.push({ x: x + ((u - x) * i) / 6, z: z + ((w - z) * i) / 6, wide: 0 });
  const free = all.filter((p) => !whole.boxes.some((b) => Math.abs(p.x - b.x) < b.w + 0.45 && Math.abs(p.z - b.z) < b.d + 0.45)).sort((p, q) => p.z - q.z);
  // From up there they look down behind most things, so what counts is how many of them can.
  const up = [...whole.front.kit.filter((k) => k[1] === 1 && k[2]).map(([, , [x, z]]) => [x, z + 1]), ...whole.front.lines[0].stands].map(([x, z]) => ({ x, z, y: groundAt(whole, x, z) }));
  for (const p of free) p.seen = up.filter((e) => sees(whole, e, { x: p.x, z: p.z, y: groundAt(whole, p.x, p.z) + 0.45 })).length / up.length;
  const good = free.filter((p) => p.seen <= SAFE);
  kept.set(whole, good);
  return good;
}
/** The next one: up the beach, not too far off, with nobody in it and nothing on the way there. Null if there is none. */
function next(g, e, luck) {
  const taken = new Set(g.ents.filter((o) => o !== e && !o.dead && !o.off && o.dash?.to).map((o) => o.dash.to)), some = [];
  for (const p of hides(g.map)) {
    const up = p.z - e.z, off = Math.abs(p.x - e.x);
    if (up < HOP[0] || up > HOP[1] || off > ASIDE || taken.has(p)) continue;
    some.push([p, up * 0.5 - off * 0.7 - Math.max(0, up - 14) - p.seen * 12 + luck() * 4]);
  }
  for (const [p] of some.sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz);
    if ([-0.4, 0.4].every((s) => rayWorld(g.map, e.x + (dz / d) * s, e.y + 0.75, e.z - (dx / d) * s, dx / d, 0, dz / d, d) > d - 0.2)) return p;
  }
  return null;
}
/** What a bot does on the beach now: { run: [x, z] } to dash that way, { run: null } to run where it was going anyway, { hold: [x, z] } to stay
 *  down there and shoot if it can, or null if it isn't its concern. foe: how far off whoever it is after is. */
export function storm(g, e, foe, luck) {
  if (!front(g) || e.team || g.line || !(e.z < g.map.front.storm) || e.z < (g.map.front.calm ?? -999) || e.chute || sheltering(g, e)) { e.dash = null; return null; } // past there they go for what is on top
  if (e.dash?.life !== e.life) e.dash = { life: e.life, to: null, down: 0, until: 0, open: 0 };
  const s = e.dash;
  if (foe < 9) { Object.assign(s, { to: null, down: 0 }); return null; }
  if (s.down) {
    const been = g.t - s.down, ours = Math.floor(g.t / TURN) % 2 === (e.id >> 1) % 2, hot = (e.pinned ?? 0) > 0.35;
    if (been < LONGEST && (g.t < s.until || hot || !ours)) {
      const peek = s.to.wide && foe < 90 && !hot && !(e.reload > 0) && (g.t * 0.45 + e.id * 0.37) % 1 < 0.6;
      return { hold: [s.to.x + (peek ? s.to.wide * (e.id % 4 < 2 ? 1 : -1) : 0), s.to.z] };
    }
    Object.assign(s, { down: 0, to: null });
  }
  if (!s.to && g.t >= s.open) {
    s.to = next(g, e, luck);
    if (s.to) s.end = g.t + 1 + Math.hypot(s.to.x - e.x, s.to.z - e.z) / 3.5; else s.open = g.t + 0.8; // nothing near: keep running
  }
  if (!s.to) return { run: null };
  const dx = s.to.x - e.x, dz = s.to.z - e.z, d = Math.hypot(dx, dz);
  if (d < 0.55) { Object.assign(s, { down: g.t, until: g.t + 0.8 + luck() * 1.4 + (e.rounds > 0 ? 2 : 0) }); return { hold: [s.to.x, s.to.z] }; }
  if (g.t > s.end) { Object.assign(s, { to: null, open: g.t + 1.2 }); return { run: null }; } // something was in the way
  return { run: [dx / d, dz / d] };
}
