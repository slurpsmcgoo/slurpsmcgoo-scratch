// Dead drop. A canister of caviar comes down somewhere, and everybody is told where, a while before it lands. One side has to keep somebody beside it until it
// is open. Then the next one comes down, far from there, so nobody can win by staying where they are. First to open so many. Rules only: main.js draws it.
import { slopeAt, groundAt } from './maps.js';

export const NOTICE = 22, OPENING = 15, REACH = 3, PATIENCE = 75; // seconds from hearing of one until it lands, and to open it alone, how near one has to be, and how long it waits for somebody
const FALLS = 7; // seconds it can be seen coming down
/** The rules of the match say how many win it: captures, as with the cod. */
export const dropping = (g) => !!g.stash;
export const newStash = () => ({ n: 0, x: 0, y: 0, z: 0, due: Infinity, work: 0, by: -1, who: [0, 0], down: false });
/** 0 while it isn't in the sky, else how much of its fall is left, from 1. */
export const falling = (g) => { const s = g.stash, left = s.due - g.t; return left > 0 && left < FALLS ? left / FALLS : 0; };
/** Is e where it can open it? */
export const beside = (g, e) => !e.dead && !e.off && !e.tank && !e.ride && Math.hypot(e.x - g.stash.x, e.z - g.stash.z) < REACH && Math.abs(e.y - g.stash.y) < 2.4;
/** Somewhere else for the next: open and level, far from the last, and about as far from either home. */
function another(g, places, random) {
  const s = g.stash, size = g.map.size, homes = g.map.bases ?? [[0, -size], [0, size]], far = Math.min(size * 0.75, 62), good = (x, z) => Math.hypot(...slopeAt(g.map, x, z)) < 0.45 && !g.map.boxes.some((b) => !b.rock && Math.abs(b.x - x) < b.w + 1.3 && Math.abs(b.z - z) < b.d + 1.3);
  let best = places[0], least = Infinity;
  for (let i = 0; i < 160; i++) {
    const [x, z] = places[Math.floor(random() * places.length)], [a, b] = homes.map(([p, q]) => Math.hypot(p - x, q - z));
    const bad = Math.abs(a - b) * (s.n ? 0.35 : 1.5) + (s.n ? Math.max(0, far - Math.hypot(x - s.x, z - s.z)) * 3 : 0) + (good(x, z) && Math.max(Math.abs(x), Math.abs(z)) < size * 0.72 ? 0 : 200) + random() * 14;
    if (bad < least) [least, best] = [bad, [x, z]];
  }
  return best;
}
const tellAll = (g, what, more = {}) => g.events.push({ type: 'stash', what, id: -1, ...more });
export function runStash(g, dt, { places, random, win }) {
  const s = g.stash;
  if (g.guest) return;
  if (s.due === Infinity) { const [x, z] = another(g, places(), random); Object.assign(s, { n: s.n + 1, x, z, y: groundAt(g.map, x, z), due: g.t + NOTICE, work: 0, by: -1, who: [0, 0], down: false }); return tellAll(g, 'soon', { x, z }); }
  s.y = groundAt(g.map, s.x, s.z); // it goes down with the ground
  if (g.t < s.due) return;
  if (!s.down) { s.down = true; tellAll(g, 'down', { x: s.x, z: s.z }); }
  const near = g.ents.filter((e) => beside(g, e));
  s.who = g.teams.map((_, t) => near.filter((e) => e.team === t).length);
  const here = s.who.filter(Boolean).length, team = s.who.findIndex(Boolean);
  if (here === 1) {
    if (s.by !== team && s.work > 0) s.work = Math.max(0, s.work - dt * 2.5); // what they had done comes undone first
    else { if (s.by !== team) { s.by = team; tellAll(g, 'open', { team }); } s.work += dt * Math.min(1.5, 1 + 0.25 * (s.who[team] - 1)); }
  } else if (!here) { s.work = Math.max(0, s.work - dt * 0.6); if (!s.work) s.by = -1; if (g.t > s.due + PATIENCE) { tellAll(g, 'gone'); s.due = Infinity; } }
  if (s.work < OPENING) return;
  const crew = near.filter((e) => e.team === s.by);
  g.teams[s.by]++;
  for (const e of crew) e.score += 3;
  tellAll(g, 'took', { team: s.by, ids: crew.map((e) => e.id) });
  if (g.teams[s.by] >= g.rules.caps) return win([...crew].sort((a, b) => b.score - a.score)[0]);
  s.due = Infinity;
}
/** Where a bot goes: two fifths of them, whoever is nearest, to the canister, and the others round about to watch over it. Everybody goes if the others are at it. */
export function stashOrders(g, e) {
  const s = g.stash;
  if (s.due === Infinity) return null;
  const d = (o) => Math.hypot(o.x - s.x, o.z - s.z), mates = g.ents.filter((o) => o.bot && !o.off && !o.dead && o.team === e.team), rank = mates.filter((o) => d(o) < d(e)).length, theirs = s.by >= 0 && s.by !== e.team && s.work > 0, crew = theirs ? mates.length : Math.max(2, Math.ceil(mates.length * 0.4));
  const a = e.id * 2.4 + s.n, at = (r) => [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r];
  if (rank < crew) return [...at(g.t > s.due - 3 ? 1.5 : 7), s.y];
  return d(e) > 32 ? [...at(17), s.y] : null;
}
