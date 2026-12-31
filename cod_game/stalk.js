// How bots hide on a map where everybody wears a ghillie suit (`ghillie` in maps.js). They cross open ground in short rushes from one patch of weed to the
// next, stop dead in it, creep when somebody is about, lie in wait and look round slowly, and hold still to shoot until they are noticed. Rules only: no drawing.
import { groundAt } from './maps.js';

const CREEP = 0.2, RUSH = [1.6, 2.2], PAUSE = [1.2, 2], WAIT = [9, 14]; // how fast it creeps, and seconds: at least, and up to so many more
const near = (list, x, z, more = 0) => list.find(([a, b, r = 1.1]) => Math.hypot(a - x, b - z) < r + more);
/** Is it in the weed? */
export const leafy = (map, e) => !!(near(map.beds, e.x, e.z) || near(map.tufts ?? [], e.x, e.z));
/** Somewhere to lie in wait: in the weed, a rush or two away, on the way to wherever the trouble is, and not on top of a friend. */
export function lair(g, e, random) {
  const { map } = g, all = [...map.beds, ...(map.tufts ?? [])], wide = map.size * 0.55, a = random() * Math.PI * 2, k = Math.sqrt(random()) * wide, to = e.mem ? [e.mem.x, e.mem.z] : g.stash && g.stash.due < Infinity ? [g.stash.x + Math.cos(a) * 14, g.stash.z + Math.sin(a) * 14] : [Math.cos(a) * k, Math.sin(a) * k], mates = g.ents.filter((o) => o !== e && !o.dead && o.stalk?.at);
  let best = null, top = -Infinity;
  for (let i = 0; i < 28; i++) {
    const [x, z, r = 0] = all[Math.floor(random() * all.length)], d = Math.hypot(x - e.x, z - e.z), off = Math.hypot(x - to[0], z - to[1]);
    const good = (r ? 6 : 0) - off * 0.5 - Math.max(0, d - 35) * 0.4 - (d < 9 ? 40 : 0) - (e.mem && off < 9 ? 25 : 0) - (mates.some((o) => Math.hypot(o.stalk.at[0] - x, o.stalk.at[1] - z) < 7) ? 30 : 0);
    if (good > top) [top, best] = [good, [x, z, groundAt(map, x, z)]];
  }
  return best;
}
/** Its plan for now, made when it has none, when it has waited long enough, or once it has given itself away. */
export function lurk(g, e, random) {
  const s = e.stalk;
  if (s && s.life === e.life && !(g.t > s.until)) return s;
  return (e.stalk = { life: e.life, at: lair(g, e, random), until: g.t + 60, there: false, run: true, turn: g.t + 1, look: e.yaw, hp: e.hp, hit: -9 });
}
/** Has foe noticed e? People have if it was hit, or if it fired aloud in front of them. */
export function noticed(g, e, foe) {
  if (g.t - e.stalk.hit < 2.5) return true;
  if (foe.bot) return foe.aim?.id === e.id;
  const dx = e.x - foe.x, dz = e.z - foe.z;
  return g.t - (e.loud ?? -9) < 1.5 && -Math.sin(foe.yaw) * dx - Math.cos(foe.yaw) * dz > 0.8 * Math.hypot(dx, dz);
}
/** What it does with where it meant to go: [mx, mz, want], or null to fight as anywhere else. reach: how far its gun is good for. busy: it has an errand. */
export function stalk(g, e, foe, [mx, mz, want], { reach, busy, stay = false, random }) {
  const s = e.stalk;
  if (!s) return null;
  if (e.hp < s.hp) s.hit = g.t;
  s.hp = e.hp;
  if (foe) {
    s.look = want;
    if (noticed(g, e, foe)) { s.until = Math.min(s.until, g.t + 0.5); return null; } // found out: fight, then find another place
    if (Math.hypot(foe.x - e.x, foe.z - e.z) <= reach) return [0, 0, want];
    return [mx * CREEP, mz * CREEP, want];
  }
  if (stay) return [0, 0, Math.atan2(e.x - g.stash.x, e.z - g.stash.z) + Math.PI + Math.sin(g.t * 0.7 + e.id) * 1.2]; // at the canister: keep still, and look outwards
  const there = !busy && s.at && Math.hypot(s.at[0] - e.x, s.at[1] - e.z) < 1.3;
  if (there) {
    if (!s.there) { s.there = true; s.until = g.t + WAIT[0] + random() * WAIT[1]; s.look = e.mem ? Math.atan2(e.x - e.mem.x, e.z - e.mem.z) : Math.atan2(e.x, e.z) + (random() - 0.5) * 2; } // towards them, or the middle
    if (e.mem) s.look = Math.atan2(e.x - e.mem.x, e.z - e.mem.z);
    return [0, 0, s.look + Math.sin(g.t * 0.45 + e.id) * 0.9];
  }
  if (g.t > s.turn) {
    const cover = leafy(g.map, e);
    if (s.run && !cover && g.t < s.turn + 3) return [mx, mz, want]; // not here in the open: a little further
    s.run = !s.run;
    const [least, more] = s.run ? RUSH : PAUSE;
    s.turn = g.t + least + random() * more;
  }
  if (s.run && !(e.mem && Math.hypot(e.mem.x - e.x, e.mem.z - e.z) < 30 && g.t - e.mem.t < 3)) return [mx, mz, want];
  const slow = s.run ? CREEP : 0;
  return [mx * slow, mz * slow, want + Math.sin(g.t * 1.1 + e.id) * 0.7];
}
