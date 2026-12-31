// C-Day: one side lands on a beach and fights its way inland, the other holds it up. The arena says (`front` in maps.js) where each of
// the three lines is: two places to take, where either side comes back, and where whoever defends should stand. A place that has been
// taken stays taken, and with both of them the attack moves on to the next line. Attackers have tickets, one for each life; defenders have as
// many lives as they like. Attackers come ashore in landing craft, and shells keep dropping on whoever is out in the open. Pure.
import { groundAt } from './maps.js';

/** Seats out of every eight that attack. */
export const SHARE = 5;
const HELP = 0.25; // how much of all their tickets the attackers get back for each line
export const front = (g) => g.rules.mode === 'landing';
/** Which line a place belongs to, by its number among the sectors. */
export const lineOf = (i) => i >> 1;
/** Can it be taken now? */
export const open = (g, i) => !front(g) || lineOf(i) === g.line;
/** The two that matter now, as numbers. */
export const both = (g) => [g.line * 2, g.line * 2 + 1];

// ---------- landing craft ----------
// Where each is follows from the clock, so nothing has to be sent but who is in which seat.
const FIRST = 15, EVERY = 10, RUN = 17, STAY = 3.2, AWAY = 8; // seconds: when the first wave lands, between waves, how long one is on its way in, on the sand, and going down again
export const ABOARD = 6; // seats in one
export const HALF = [1.55, 3.1]; // half its width and half its length
const LEAST = 5; // seconds aboard, at least
/** Seconds since everybody could move. */
const at = (g) => g.t - (g.head ?? 0);
/** Where the craft of a wave is in its lane, or null if there is none now. ramp: 0 up, 1 down. in: seconds until it lands. */
export function craft(g, wave, lane, t = at(g)) {
  const { lanes, from, to } = g.map.front.craft, left = FIRST + wave * EVERY - t;
  if (left > RUN || left < -STAY - AWAY) return null;
  const x = lanes[lane] + (wave % 2 ? 3.6 : -3.6), k = Math.max(0, left / RUN), gone = Math.max(0, -left - STAY) / AWAY, chop = Math.sin(t * 1.7 + lane * 2.1) * 0.16 * Math.min(1, left / 3 + 0.05);
  return { x, z: to + (from - to) * k - gone * 20, y: (left > 0 ? 0.25 + chop : 0.25) - gone * 4.5, ramp: Math.max(0, Math.min(1, 1 - (left - 0.1) / 0.7)) * (1 - Math.min(1, gone * 3)), in: left, wave, lane };
}
/** All of them there are now. */
export function fleet(g) {
  if (!front(g)) return [];
  const t = at(g), all = [], last = g.line ? Math.floor(((g.fell ?? 0) - FIRST + RUN) / EVERY) : Infinity;
  for (let w = Math.max(0, Math.floor((t - FIRST - STAY - AWAY) / EVERY)); w <= Math.min(last, (t - FIRST + RUN) / EVERY); w++) for (let i = 0; i < g.map.front.craft.lanes.length; i++) { const c = craft(g, w, i, t); if (c) all.push(c); }
  return all;
}
/** A seat for somebody coming back now, as one number: the first craft with room that is still long enough on its way. */
export function seatFor(g, e, luck) {
  const n = g.map.front.craft.lanes.length, taken = new Set(g.ents.filter((o) => o !== e && !o.off && !o.dead && o.boat).map((o) => o.boat));
  for (let w = Math.max(0, Math.ceil((at(g) + LEAST - FIRST) / EVERY)); ; w++) for (let k = 0, i = Math.floor(luck() * n); k < n; k++) for (let s = 0; s < ABOARD; s++) { // fill one before the next
    const seat = (w * n + ((i + k) % n)) * ABOARD + s + 1;
    if (!taken.has(seat)) return seat;
  }
}
export const isSeat = (v) => Number.isInteger(v) && v > 0 && v < 1e6;
/** Keep somebody in their seat. True while they are aboard; the moment the ramp is down they are on their own. */
export function ferry(g, e) {
  const n = g.map.front.craft.lanes.length, k = e.boat - 1, s = k % ABOARD, c = craft(g, Math.floor(k / ABOARD / n), Math.floor(k / ABOARD) % n);
  if (!c || c.in <= 0) { e.boat = 0; if (c) { e.shield = 0.4; e.y = groundAt(g.map, e.x, e.z); } return false; }
  Object.assign(e, { x: c.x + (s % 2 ? 0.62 : -0.62), y: c.y + 0.2, z: c.z + 1.5 - (s >> 1) * 1.45, vx: 0, vy: 0, vz: 0, nx: undefined, grounded: true, shield: 0.5, fly: 0, slide: 0 });
  return true;
}

// ---------- shells ----------
// They come down one at a time, wherever the fighting is. When and where follows from the match's number (`g.sown`) and how many there have been.
const GAP = 2.7;
const luck = (seed, n) => { const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Shell n: when it lands, on the match's clock, and where. */
export function stray(g, n) {
  const [x0, z0, x1, z1] = g.map.front.lines[g.line]?.shelled ?? [0, 0, 0, 0], a = g.sown + n * 3.7;
  return { n, t: (g.head ?? 0) + 7 + n * GAP + luck(a, 1) * 1.6, x: x0 + (x1 - x0) * luck(a, 2), z: z0 + (z1 - z0) * luck(a, 3) };
}
/** Those that can be seen or heard coming, `ahead` seconds before they land. */
export function coming(g, ahead) {
  if (!front(g) || g.winner) return [];
  const n = Math.floor((g.t - (g.head ?? 0) - 7) / GAP), all = [];
  for (let i = Math.max(0, n - 1); i <= n + 2; i++) { const s = stray(g, i); if (s.t > g.t && s.t - g.t < ahead) all.push(s); }
  return all;
}

// ---------- who has what ----------
// Four kinds of cod on each side: a rifle, something quick, something for tanks, and something for far away. guns: number of the weapon, and what it comes with.
export const CLASSES = [{ name: 'Rifle', guns: [[11, 72]], other: [[13, 45]], nades: 2 }, { name: 'Assault', guns: [[12, 180]], other: [[14, 192]], nades: 3 }, { name: 'Anti-tank', guns: [[2, 5], [12, 60]], other: [[2, 5], [14, 64]], nades: 1 }, { name: 'Sniper', guns: [[8, 25]], other: [[8, 25]], nades: 1 }];
const DEAL = [0, 1, 0, 2, 0, 1, 0, 3, 1, 0]; // what bots take, in turn
export const classOf = (e) => (e.bot ? DEAL[(e.id >> 1) % DEAL.length] : CLASSES[e.kind] ? e.kind : 0);
/** Which side's guns somebody has: 0 for those who land, 1 for the others. With no teams they are dealt out in turn. */
export const armsOf = (g, e) => (g.teams ? e.team : e.id) % 2;

// ---------- the lines ----------
export function layLines(g) {
  Object.assign(g, { line: 0, fell: 0, sown: g.seed % 9973, shells: 0 });
  g.sectors = g.map.posts.map(([x, z]) => ({ x, z, y: groundAt(g.map, x, z), own: 1, lead: 1, lean: 1, who: [0, 0] }));
  g.teams = [g.rules.tickets, g.map.front.lines.length];
  g.owed = [0, 0];
}
/** Has the line fallen? Returns 'on' if there is another behind it, 'won' if there isn't. */
export function advance(g) {
  if (!both(g).every((i) => g.sectors[i].own === 0)) return null;
  g.line++;
  g.fell = at(g);
  g.teams[1] = g.map.front.lines.length - g.line;
  if (g.line >= g.map.front.lines.length) { g.line--; return 'won'; }
  g.teams[0] += Math.round(g.rules.tickets * HELP);
  g.shells = Math.max(g.shells, Math.floor((g.t - (g.head ?? 0) - 7) / GAP) + 2); // the guns take a moment to find the range
  return 'on';
}
/** Where somebody comes back on land: [x0, z0, x1, z1], or null if it is by sea. */
export const landAt = (g, team) => { const l = g.map.front.lines[g.line]; return team ? l.defend : l.attack ?? null; };
/** Where a bot should be: [x, z] or null to look about. */
export function landingOrders(g, e, inRing) {
  const two = both(g).map((i) => g.sectors[i]), k = Math.floor(e.id / 2), near = +(Math.abs(two[1].x - e.x) < Math.abs(two[0].x - e.x)), pick = e.team ? k % 2 : near, mine = two[pick], other = two[1 - pick], { stands } = g.map.front.lines[g.line];
  if (e.team) { // two in five at a good place to shoot from, the rest where they are needed
    if (k % 5 < 2) { const p = stands[(k * 3 + e.life) % stands.length]; return Math.hypot(p[0] - e.x, p[1] - e.z) < 1.5 ? null : p; }
    const s = !mine.own || (other.own && other.who[0] && !mine.who[0]) ? other : mine;
    return inRing(s) && !s.who[0] && s.lean === 1 ? null : ringed(s, e);
  }
  return ringed(mine.own ? mine : other, e);
}
const ringed = (s, e) => { const a = (e.id % 6) * 1.05; return [s.x + Math.cos(a) * 3.2, s.z + Math.sin(a) * 3.2]; };
