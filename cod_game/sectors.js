// Sector capture: both teams have a number of tickets. Every cod codded costs its team one, and so does time spent holding
// fewer sectors than the others. A sector is taken by being in its ring with more of your side than of theirs. You come back at
// one your team holds, or at home. Pure, like sim.js, which runs it.
import { groundAt, slopeAt } from './maps.js';
import { clearings, conclude } from './sim.js';

export const TAKE = 8; // seconds for one cod to undo what the others have, and as many again to make it their own
const HANDS = 3; // more than this many at once make it no quicker
const DRAIN = 14; // how much of all the tickets goes in a minute, in hundredths, when the others hold everything
export const letter = (i) => 'ABCDEFGH'[i];
/** How wide a sector's ring is. */
export const ringOf = (map) => (map.size < 30 ? 4.5 : 6.5);

const found = new WeakMap();
/** Where the sectors are, the first nearest red's home: [x, z] each. From the unbroken arena, so everyone agrees. An arena may say (`posts`). */
export function sectorsOf(map) {
  const whole = map.whole ?? map;
  if (!found.has(whole)) {
    const s = whole.size, R = ringOf(whole), all = clearings(whole), out = [], roomy = new Set(all.map(([x, z]) => `${x},${z}`));
    let room = 2;
    const good = ([x, z]) => Math.hypot(...slopeAt(whole, x, z)) < 0.5 && [[room, 0], [-room, 0], [0, room], [0, -room]].every(([a, b]) => roomy.has(`${x + a},${z + b}`));
    const near = (x, z) => { let best = null, least = Infinity; for (const p of all) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < least && good(p) && out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > R * 2 + 1)) [least, best] = [d, p]; } return best && least < s * 0.4 ? best : null; };
    if (whole.posts) out.push(...whole.posts);
    else {
      const pair = (x, z) => { const p = near(x, z); if (!p) return false; out.push(p); const q = near(-p[0], -p[1]); if (q) out.push(q); else out.pop(); return !!q; };
      const middle = near(0, 0);
      if (middle && Math.hypot(...middle) < 3.8) out.push(middle); else pair(0, -R - 1); // something stands there: one on each side of it, or neither team is nearer
      for (const [x, z] of s < 44 ? [[0.3, -0.45]] : s < 76 ? [[0.3, -0.5], [-0.52, -0.1]] : [[0.3, -0.55], [-0.55, -0.35], [0.55, -0.1]]) {
        if (!pair(x * s, z * s)) { room = 1; pair(x * s, z * s); room = 2; }
      }
      out.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
    }
    found.set(whole, out.length ? out : [[0.5, 0.5]]);
  }
  return found.get(whole);
}
/** What a match starts with: the sector nearest each home is that team's. */
export function layOut(g) {
  const all = sectorsOf(g.map), n = all.length;
  g.sectors = all.map(([x, z], i) => { const own = n < 2 ? -1 : i === 0 ? 0 : i === n - 1 ? 1 : -1; return { x, z, y: groundAt(g.map, x, z), own, lean: own < 0 ? 0 : own ? 1 : -1, who: [0, 0] }; });
  g.teams = [g.rules.tickets, g.rules.tickets];
  g.owed = [0, 0]; // parts of a ticket
  g.squads = [[], []];
}
const inRing = (g, s, e) => !e.dead && !e.off && Math.hypot(e.x - s.x, e.z - s.z) < ringOf(g.map) && Math.abs(e.y - s.y) < 4.5;
const spend = (g, team, n) => { g.owed[team] += n; const whole = Math.floor(g.owed[team]); g.owed[team] -= whole; g.teams[team] = Math.max(0, g.teams[team] - whole); };
/** Somebody has been codded. */
export const lose = (g, e) => { if (!g.winner) spend(g, e.team, 1); };
export function runSectors(g, dt) {
  if (g.guest) return;
  g.sectors.forEach((s, i) => {
    const near = g.ents.filter((e) => inRing(g, s, e));
    s.who = [0, 1].map((t) => near.filter((e) => e.team === t).length);
    const more = s.who[1] - s.who[0], was = s.lean, side = more > 0 ? 1 : 0;
    if (more) s.lean = Math.max(-1, Math.min(1, s.lean + (Math.sign(more) * Math.min(HANDS, Math.abs(more)) * dt) / TAKE));
    else if (!near.length) { const to = s.own < 0 ? 0 : s.own ? 1 : -1; s.lean += Math.max(-dt / 20, Math.min(dt / 20, to - s.lean)); } // left alone, it goes back
    const crew = near.filter((e) => e.team === side), tell = (what, team) => g.events.push({ type: 'sector', what, team, s: i, id: crew[0]?.id ?? -1, ids: crew.map((e) => e.id) });
    if (s.own >= 0 && s.own !== side && more && was * s.lean <= 0) { tell('lose', s.own); s.own = -1; }
    if (more && s.own !== side && Math.abs(s.lean) === 1 && Math.sign(s.lean) === (side ? 1 : -1)) { s.own = side; for (const e of crew) e.score += 2; tell('take', side); }
  });
  const held = [0, 1].map((t) => g.sectors.filter((s) => s.own === t).length), behind = held[0] < held[1] ? 0 : 1, gap = Math.abs(held[0] - held[1]);
  if (gap) spend(g, behind, (g.rules.tickets * (DRAIN / 100) * (gap / g.sectors.length) * dt) / 60);
  const out = g.teams.findIndex((n) => n <= 0);
  if (out >= 0) conclude(g, g.ents.filter((e) => !e.off && e.team === 1 - out).sort((p, q) => q.score - p.score)[0] ?? g.ents.find((e) => !e.off));
}

// ---------- coming back ----------
/** Where somebody comes back: the one they chose if it is still their team's, or the one nearest the fighting. -1: home. */
export function returnTo(g, e) {
  const ours = (i) => g.sectors[i]?.own === e.team && g.sectors[i].who[1 - e.team] <= g.sectors[i].who[e.team];
  if (e.want === -1 || ours(e.want)) return e.want;
  const mine = g.sectors.map((_, i) => i).filter(ours), theirs = g.sectors.filter((s) => s.own !== e.team);
  if (!mine.length) return -1;
  const to = e.bot ? g.sectors[g.squads[e.team][squadOf(e)]?.to] ?? theirs[0] : null;
  const off = (i) => { const s = g.sectors[i], far = (o) => Math.hypot(o.x - s.x, o.z - s.z); return to ? far(to) : Math.min(...theirs.map(far)); };
  return mine.sort((p, q) => off(p) - off(q))[0];
}
/** Clear places to come back to: round a sector, or at that team's end of the arena. */
export function placesAt(g, team, i) {
  const whole = g.map.whole ?? g.map, key = `${team}:${i}`, R = ringOf(whole);
  g.places ??= new Map();
  if (!g.places.has(key)) {
    const s = g.sectors[i], all = clearings(whole), edge = whole.size * 0.72;
    const some = s ? all.filter(([x, z]) => { const d = Math.hypot(x - s.x, z - s.z); return d > R * 0.6 && d < R + 12; }) : all.filter(([, z]) => (team ? z > edge : z < -edge));
    g.places.set(key, some.length ? some : all.filter(([, z]) => (team ? z > 0 : z < 0)));
  }
  return g.places.get(key);
}

// ---------- bots ----------
// Four squads to a team, each after one sector at a time. One bot in five does as it likes: those are the ones up at windows.
const squadOf = (e) => (e.id >> 1) % 4;
/** Where a bot should go, or null to do as it likes. */
export function sectorOrders(g, e) {
  const k = squadOf(e), mine = g.squads[e.team], foes = 1 - e.team;
  let q = mine[k];
  const quiet = (s) => s.own === e.team && Math.abs(s.lean) === 1 && !s.who[foes];
  if (!q || g.t > q.until || (quiet(g.sectors[q.to]) && g.t > q.from + 4)) {
    const worth = g.sectors.map((s, i) => {
      const far = Math.hypot(s.x - e.x, s.z - e.z) + 14, others = mine.filter((o, j) => o && j !== k && o.to === i).length;
      return far * (quiet(s) ? 4 : s.own === e.team ? 0.7 : 1) + others * g.map.size * 0.3;
    }), to = worth.indexOf(Math.min(...worth));
    q = mine[k] = { to, from: g.t, until: g.t + 25 };
  }
  const s = g.sectors[q.to];
  if ((e.id >> 3) % 5 === 4 && !(s.who[foes] && Math.hypot(s.x - e.x, s.z - e.z) < 25)) return null;
  if (quiet(s) && inRing(g, s, e)) return null; // it is ours: look about for them
  // One of three places in the ring, so that few ways have to be found.
  const a = (e.id % 3) * 2.1 + q.to, r = ringOf(g.map) * 0.5, p = [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r], open = placesNear(g, q.to);
  return open.length ? open.reduce((b, c) => (Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? c : b)) : [s.x, s.z];
}
const inside = new WeakMap();
function placesNear(g, i) {
  const whole = g.map.whole ?? g.map;
  if (!inside.has(whole)) inside.set(whole, sectorsOf(whole).map(([x, z]) => clearings(whole).filter(([a, b]) => Math.hypot(a - x, b - z) < ringOf(whole) * 0.8)));
  return inside.get(whole)[i];
}
