// C-Day: one side lands on a beach and fights its way inland, the other holds it up. The arena says (`front` in maps.js) where each of
// the three lines is: two places to take, where either side comes back, and where whoever defends should stand. A place that has been
// taken stays taken, and with both of them the attack moves on to the next line. Attackers have tickets, one for each life; defenders have as
// many lives as they like. Attackers come ashore in landing craft, and shells keep dropping on whoever is out in the open. Pure.
import { groundAt } from './maps.js';

/** Seats out of every eight that attack. */
export const SHARE = 5;
const HELP = 0.1; // how much of all their tickets the attackers get back for each line
export const front = (g) => g.rules.mode === 'landing';
/** When the fighting starts, in seconds since everybody could move: until then the guns prepare the way. */
export const firstOf = (g) => g.map.front.first ?? FIRST;
/** Do they come by sea? Until the first line falls, that is. */
const sea = (g) => front(g) && !!g.map.front.craft;
/** Which line a place belongs to, by its number among the sectors. */
export const lineOf = (i) => i >> 1;
/** Can it be taken now? */
export const open = (g, i) => !front(g) || lineOf(i) === g.line;
/** The two that matter now, as numbers. */
export const both = (g) => [g.line * 2, g.line * 2 + 1];

// ---------- landing craft ----------
// Where each is follows from the clock, so nothing has to be sent but who is in which seat.
export const FIRST = 40; // seconds until the first wave lands: it comes from far out, while the ships fire over its head
const EVERY = 10, RUN = 17, STAY = 3.2, AWAY = 8; // seconds: when the first wave lands, between waves, how long one is on its way in, on the sand, and going down again
export const ABOARD = 6; // seats in one
export const HALF = [1.55, 3.1]; // half its width and half its length
const LEAST = 5; // seconds aboard, at least
/** Seconds since everybody could move. */
const at = (g) => g.t - (g.head ?? 0);
/** Where the craft of a wave is in its lane, or null if there is none now. ramp: 0 up, 1 down. in: seconds until it lands. */
export function craft(g, wave, lane, t = at(g)) {
  const { lanes, from, to } = g.map.front.craft, left = FIRST + wave * EVERY - t;
  if (left < -STAY - AWAY) return null; // long gone
  return { ...sailing(lanes[lane] + (wave % 2 ? 3.6 : -3.6), from, to, left, !wave, t + lane * 1.24), wave, lane };
}
/** One that lands in `left` seconds. far: may it be further out than where they usually come into sight? */
function sailing(x, from, to, left, far, t) {
  const k = Math.max(0, far ? left / RUN : Math.min(1, left / RUN)), gone = Math.max(0, -left - STAY) / AWAY, chop = Math.sin(t * 1.7) * 0.16 * Math.min(1, left / 3 + 0.05);
  return { x, z: to + (from - to) * k - gone * 20, y: (left > 0 ? 0.25 + chop : 0.25) - gone * 4.5, ramp: Math.max(0, Math.min(1, 1 - (left - 0.1) / 0.7)) * (1 - Math.min(1, gone * 3)), in: left };
}
/** The vehicles of whoever lands come in bigger ones, one in each, until the beach has fallen. */
export const bySea = (g, t) => sea(g) && t.side === 0 && !(g.line > 0) && !!t.home && ['tank', 'track', 'car'].includes(t.kind);
/** When one first lands, in seconds since everybody could move: the tanks just behind the first wave, the half-tracks behind the second. */
export const lands = (t) => FIRST + (t.kind === 'tank' ? 3 : 13);
export const PASSAGE = RUN;
/** Those there are now, each with the number of what it carries (`tank`), or -1 once that is ashore. It follows from how long that has to wait. */
export function barges(g) {
  if (!sea(g)) return [];
  const { from, to } = g.map.front.craft, all = [];
  for (const t of g.tanks) {
    const left = t.wait > 0 ? (bySea(g, t) && t.wait <= (at(g) < lands(t) ? 90 : RUN) ? t.wait : null) : t.ashore === undefined ? null : t.ashore - g.t;
    if (left !== null && left > -STAY - AWAY) all.push({ ...sailing(t.homes[0][0], from, to - 1.3, left, true, g.t + t.i), lane: t.i, big: true, tank: left > 0 ? t.i : -1 });
  }
  return all;
}
/** All of them there are now. */
export function fleet(g) {
  if (!sea(g)) return [];
  const t = at(g), all = [], last = g.line ? Math.floor(((g.fell ?? 0) - FIRST + RUN) / EVERY) : Infinity;
  for (let w = Math.max(0, Math.floor((t - FIRST - STAY - AWAY) / EVERY)); w <= Math.min(last, Math.max(0, (t - FIRST + RUN) / EVERY)); w++) for (let i = 0; i < g.map.front.craft.lanes.length; i++) { const c = craft(g, w, i, t); if (c) all.push(c); }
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
/** How long until the ramp drops for whoever sits in `seat`, in seconds. */
export const ashore = (g, seat) => { const n = g.map.front.craft.lanes.length, k = seat - 1; return Math.max(0, craft(g, Math.floor(k / ABOARD / n), Math.floor(k / ABOARD) % n)?.in ?? 0); };
export const isSeat = (v) => Number.isInteger(v) && v > 0 && v < 1e6;
/** Keep somebody in their seat. True while they are aboard; the moment the ramp is down they are on their own. */
export function ferry(g, e) {
  const n = g.map.front.craft.lanes.length, k = e.boat - 1, s = k % ABOARD, c = craft(g, Math.floor(k / ABOARD / n), Math.floor(k / ABOARD) % n);
  if (!c || c.in <= 0) { // out. If it went long ago, for whoever has only just heard of it, on the sand where it was
    const { lanes, to } = g.map.front.craft, w = Math.floor(k / ABOARD / n);
    if (!c || e.z < to - 2) Object.assign(e, { x: lanes[Math.floor(k / ABOARD) % n] + (w % 2 ? 3.6 : -3.6) + (s % 2 ? 0.62 : -0.62), z: to + 1.5 - (s >> 1) * 1.45 });
    Object.assign(e, { boat: 0, shield: 0.4, y: groundAt(g.map, e.x, e.z) });
    return false;
  }
  Object.assign(e, { x: c.x + (s % 2 ? 0.62 : -0.62), y: c.y + 0.2, z: c.z + 1.5 - (s >> 1) * 1.45, vx: 0, vy: 0, vz: 0, nx: undefined, grounded: true, shield: 0.5, fly: 0, slide: 0 });
  return true;
}

// ---------- shells ----------
// They come down one at a time, wherever the fighting is. When and where follows from the match's number (`g.sown`) and how many there have been.
const GAP = 2.7, open3 = (g) => firstOf(g) - 3; // when the first of them comes
const luck = (seed, n) => { const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Shell n: when it lands, on the match's clock, and where. */
export function stray(g, n) {
  const [x0, z0, x1, z1] = g.map.front.lines[g.line]?.shelled ?? [0, 0, 0, 0], a = g.sown + n * 3.7;
  return { n, t: (g.head ?? 0) + open3(g) + n * GAP + luck(a, 1) * 1.6, x: x0 + (x1 - x0) * luck(a, 2), z: z0 + (z1 - z0) * luck(a, 3) };
}
/** Those that can be seen or heard coming, `ahead` seconds before they land. */
export function coming(g, ahead) {
  if (!front(g) || g.winner || g.map.front.quiet) return []; // quiet: nobody shells the place, since nobody knows who is where
  const n = Math.floor((g.t - (g.head ?? 0) - open3(g)) / GAP), all = [];
  for (let i = Math.max(0, n - 1); i <= n + 2; i++) { const s = stray(g, i); if (s.t > g.t && s.t - g.t < ahead) all.push(s); }
  return all;
}

// ---------- the ships ----------
// Before anybody lands they pound the bluffs, and it does harm: bunkers lose pieces, and so does whoever is out there. But the guns that stand there are spared,
// and nothing falls as far back as where the defenders start. All of it follows from the clock.
/** Where they lie, off the beach: [x, z, how long]. */
export const SHIPS = [[-118, -196, 40], [-72, -218, 52], [4, -230, 56], [80, -214, 46], [126, -192, 38]];
const POUND = 23, BEAT = 1.15, FLIGHT = 2.3; // how many shells, seconds between them, and how long each flies
/** Where the guns that prepare the way stand: ships, or batteries a long way behind the attackers. */
export const gunsOf = (g) => g.map.front.batteries ?? SHIPS;
const pound = (g) => Math.max(0, Math.min(POUND, Math.floor((firstOf(g) - 13) / BEAT)));
/** Short of any gun that stands there, or the hole would swallow it. */
const clear = (g, x, z) => (g.map.front.kit.some(([kind, , at]) => at && ['nest', 'gun'].includes(kind) && Math.hypot(at[0] - x, at[1] - z) < 4) ? g.map.front.short ?? 1 : z);
/** Shell i: which ship fires it, when it lands, and where. hard: it is a bunker it hits. */
export function broadside(g, i) {
  const a = g.sown + i * 5.3, s = i % gunsOf(g).length, { bunkers, pounded: [x0, z0, x1, z1] = [-54, 3, 54, 20] } = g.map.front, hard = i % 2 === 0 && !!bunkers.length, [bx, bz] = bunkers[Math.floor(luck(a, 11) * bunkers.length)] ?? [0, 0];
  const x = hard ? bx + (luck(a, 12) - 0.5) * 5 : x0 + luck(a, 13) * (x1 - x0), z = hard ? bz - 2.3 + luck(a, 14) * 1.5 : clear(g, x, z0 + luck(a, 15) * (z1 - z0)), y = hard ? 13.3 : groundAt(g.map, x, z) + 0.2;
  return { i, s, hard, x, y, z, t: (g.head ?? 0) + 4 + i * BEAT + luck(a, 16) * 0.3 };
}
/** Those in the air at time t of the match, or that landed after `since`. */
export function inbound(g, since = g.t) {
  if (!front(g)) return [];
  const all = [], n = (g.t - (g.head ?? 0) - 4) / BEAT;
  for (let i = Math.max(0, Math.floor(n) - 2); i < Math.min(pound(g), n + FLIGHT / BEAT + 2); i++) { const b = broadside(g, i); if (b.t > since && b.t - g.t < FLIGHT) all.push({ ...b, from: gunsOf(g)[b.s], left: b.t - g.t, whole: FLIGHT }); }
  return all;
}
/** How lately ship s fired, in seconds. They go on, more slowly, over everybody's heads and far inland. */
export function fired(g, s) {
  const t = at(g), later = (((t + s * 1.3) % 6.5) + 6.5) % 6.5;
  let last = t > 4 + pound(g) * BEAT ? later : 99;
  for (let i = s; i < pound(g); i += gunsOf(g).length) { const d = g.t - broadside(g, i).t + FLIGHT; if (d >= 0 && d < last) last = d; }
  return last;
}
/** While the ships fire, those who defend keep under cover, and then they run to their guns. */
const SHELTER = 9.5; // seconds before the fighting: when the last of those has come down
export const sheltering = (g, e) => front(g) && (!!e.team || !sea(g)) && at(g) < firstOf(g) - SHELTER;

// ---------- who has what ----------
// Four kinds of cod on each side: a rifle, something quick, something for tanks, and something for far away. guns: number of the weapon, and what it comes with.
export const CLASSES = [{ name: 'Rifle', guns: [[11, 72]], other: [[13, 45]], nades: 2 }, { name: 'Assault', guns: [[12, 180]], other: [[14, 192]], nades: 3 }, { name: 'Anti-tank', guns: [[2, 5], [12, 60]], other: [[2, 5], [14, 64]], nades: 1 }, { name: 'Sniper', guns: [[8, 25]], other: [[8, 25]], nades: 1 }];
const DEAL = [0, 1, 0, 2, 0, 1, 0, 3, 1, 0]; // what bots take, in turn
export const classOf = (e) => (e.bot ? DEAL[(e.id >> 1) % DEAL.length] : CLASSES[e.kind] ? e.kind : 0);
/** Which side's guns somebody has: 0 for those who land, 1 for the others. With no teams they are dealt out in turn. */
export const armsOf = (g, e) => ((g.teams ? e.team : e.id) + (g.map.front?.swap ? 1 : 0)) % 2;

// ---------- the lines ----------
export function layLines(g) {
  Object.assign(g, { line: 0, fell: 0, sown: g.seed % 9973, shells: 0 });
  g.sectors = g.map.posts.map(([x, z]) => ({ x, z, y: groundAt(g.map, x, z), own: 1, lead: 1, lean: 1, who: [0, 0] }));
  g.teams = [Math.round(g.rules.tickets * (g.map.front.share ?? 1)), g.map.front.lines.length];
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
  g.shells = Math.max(g.shells, Math.floor((g.t - (g.head ?? 0) - open3(g)) / GAP) + 2); // the guns take a moment to find the range
  return 'on';
}
/** Where somebody comes back on land: [x0, z0, x1, z1], or null if it is by sea. */
export const landAt = (g, team) => { const l = g.map.front.lines[g.line]; return team ? l.defend : l.attack ?? null; };
/** Where a bot should be: [x, z] or null to look about. */
export function landingOrders(g, e, inRing) {
  const two = both(g).map((i) => g.sectors[i]), k = Math.floor(e.id / 2), near = +(Math.abs(two[1].x - e.x) < Math.abs(two[0].x - e.x)), pick = e.team ? k % 2 : near, mine = two[pick], other = two[1 - pick], { stands } = g.map.front.lines[g.line];
  if (sheltering(g, e)) return [e.x, e.z];
  if (e.team) { // two in five at a good place to shoot from, the rest where they are needed
    if (k % 5 < 2) { const p = stands[(k * 3 + e.life) % stands.length]; return p; } // and they stay there: nobody who holds the bluffs goes down to the beach
    const s = !mine.own || (other.own && other.who[0] && !mine.who[0]) ? other : mine;
    return ringed(s, e);
  }
  return ringed(mine.own ? mine : other, e);
}
const ringed = (s, e) => { const a = (e.id % 6) * 1.05; return [s.x + Math.cos(a) * 3.2, s.z + Math.sin(a) * 3.2]; };
