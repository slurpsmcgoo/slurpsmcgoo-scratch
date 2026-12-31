// Sector capture, for two to four teams, each with a number of tickets. Every cod codded costs its team one, and so does time spent holding
// fewer sectors than another team. The match is over when a team runs out, and whoever has most left has won. A sector is taken by being in its ring with more of your side than of any other. You come back at
// one your team holds, or at home. Pure, like sim.js, which runs it.
import { advance, front, landingOrders, layLines, open } from './landing.js';
import { groundAt, slopeAt } from './maps.js';
import { outOf, six } from './six.js';
import { clearings, conclude, flood, placeAt } from './sim.js';
import { moveUp } from './tank.js';

export const TAKE = 8; // seconds for one cod to undo what the others have, and as many again to make it their own
const BEACHHEAD = 13; // and for the first line, where getting there is most of it
const HOLD = 40; // the same on C-Day, where it is only done once
const HANDS = 3; // more than this many at once make it no quicker
const DRAIN = 14; // how much of all the tickets goes in a minute, in hundredths, when the others hold everything
const GRIND = 12; // and at Codterloo, where there is one to hold
/** Codterloo's battle: one place in the middle, and whoever falls comes back from home, in ranks. */
export const battle = (g) => g.rules.mode === 'sectors' && g.rules.hard === 2;
const RANK = 10, REST = 2.5; // seconds between one rank and the next, and the least anybody waits
/** Which rank came back last in a battle, counted from the start of the match, or -1 where nobody comes back in ranks. */
export const rankOf = (g) => (six(g) ? g.ops.rank : battle(g) ? Math.floor(g.t / RANK) : -1);
/** How long somebody who falls now is out. */
export const outFor = (g, e) => { if (six(g)) return outOf(g, e); if (!battle(g)) return g.rules.respawn; const left = RANK - (g.t % RANK); return left < REST ? left + RANK : left; };
/** The sectors of a match: all the arena has, or for a battle only what is in the middle, which is two where something stands between them. */
export function groundsFor(g) {
  const all = sectorsOf(g.map, g.teams.length);
  if (!battle(g)) return all;
  const far = all.map((p) => Math.hypot(...p)), least = Math.min(...far);
  return all.filter((_, i) => far[i] < least + 0.5);
}
export const letter = (i) => 'ABCDEFGHI'[i];
/** How wide a sector's ring is. */
export const ringOf = (map) => (map.size < 30 ? 4.5 : 6.5);

const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const found = new WeakMap();
// Two teams live at opposite ends. Three are a third of the way round from each other, and four have a side each.
const HOMES = { 2: [[0, -1], [0, 1]], 3: [[0, -1], [0.87, 0.5], [-0.87, 0.5]], 4: [[0, -1], [0, 1], [-1, 0], [1, 0]] };
const BETWEEN = { 3: [[0, 1], [-0.87, -0.5], [0.87, -0.5]], 4: [[-1, -1], [1, 1], [1, -1], [-1, 1]] }; // and between each two of them
/** Who lives where: a place in HOMES for each team. With three or four no arena is quite fair, so it is drawn for every match. */
export const settleIn = (teams, luck) => { const left = [...Array(teams).keys()]; return teams < 3 ? left : Array.from({ length: teams }, () => left.splice(Math.floor(luck() * left.length), 1)[0]); };
/** Which way a team's home is from the middle: [x, z], each from -1 to 1. */
export const homeward = (g, team) => { const n = g.teams?.length ?? 2; return HOMES[n][g.homes?.[team] ?? team] ?? HOMES[2][0]; };
/** Where the sectors are, from red's side to blue's: [x, z] each. From the unbroken arena, so everyone agrees. An arena may say (`posts`) where they are for two teams. */
export function sectorsOf(map, teams = 2) {
  const whole = map.whole ?? map;
  if (!found.has(whole)) found.set(whole, {});
  return (found.get(whole)[teams] ??= seek(whole, teams));
}
function seek(whole, teams) {
  if (whole.posts && teams < 3) return whole.posts;
  const s = whole.size, R = ringOf(whole), all = clearings(whole), out = [], roomy = new Set(all.map(([x, z]) => `${x},${z}`));
  let room = 2;
  const good = ([x, z]) => Math.hypot(...slopeAt(whole, x, z)) < 0.5 && [[room, 0], [-room, 0], [0, room], [0, -room]].every(([a, b]) => roomy.has(`${x + a},${z + b}`));
  const near = (x, z, two = false) => { let best = null, least = Infinity; for (const p of all) { const d = Math.hypot(p[0] - x, p[1] - z); if (d < least && !(two && Math.hypot(...p) < R + 0.6) && good(p) && out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > R * 2 + 1)) [least, best] = [d, p]; } return best && least < s * 0.4 ? best : null; };
  const wide = (put) => { let p = put(); if (!p) { room = 1; p = put(); room = 2; } return p; };
  if (teams > 2) {
    // No arena is the same from three or four sides, so these are measured in steps to swim, not by the eye: one in the middle that
    // is as far for everybody, one as far from each home as the others are from theirs, and on big arenas one between each two homes.
    const homes = HOMES[teams].map(([x, z]) => all.reduce((b, p) => (apart(p, [x * s * 0.85, z * s * 0.85]) < apart(b, [x * s * 0.85, z * s * 0.85]) ? p : b)));
    const ways = homes.map((h) => flood(whole, ...h)), steps = (p) => { const k = placeAt(whole, ...p); return ways.map((w) => w[k]); };
    const add = (at, reach, cost) => wide(() => {
      let best = null, least = Infinity;
      for (const p of all) {
        const off = apart(p, at);
        if (off > reach || !good(p) || out.some((q) => apart(p, q) <= R * 2 + 1)) continue;
        const d = steps(p), c = Math.min(...d) < 0 ? Infinity : cost(d) + off * 0.5;
        if (c < least) [least, best] = [c, p];
      }
      if (best) out.push(best);
      return best;
    });
    add([0, 0], s * 0.35, (d) => (Math.max(...d) - Math.min(...d)) * 1.5);
    const mine = [], far = Math.min(...steps(out[0] ?? all.reduce((b, p) => (Math.hypot(...p) < Math.hypot(...b) ? p : b)))) * 0.5; // half way out
    HOMES[teams].forEach(([x, z], t) => {
      const cost = (d) => Math.abs(d[t] - far) * 2, twin = teams === 4 && t % 2 && mine[t - 1]; // with four, facing teams get the same, turned round: so nobody is hemmed in by both neighbours
      mine[t] = (twin && add([-twin[0], -twin[1]], 2.5, cost)) || add([x * s * 0.52, z * s * 0.52], s * 0.4, cost);
    });
    if (s > 76) for (const [x, z] of BETWEEN[teams]) add([x * s * 0.55, z * s * 0.55], s * 0.3, (d) => { const [p, q] = [...d].sort((m, n) => m - n); return (q - p) * 1.5; });
  } else {
    const pair = (x, z) => { const p = near(x, z, true); if (p) out.push(p, [-p[0], -p[1]]); return !!p; };
    const middle = near(0, 0);
    if (middle && Math.hypot(...middle) < 3.8) out.push(middle); else pair(0, -R - 1); // something stands there: one on each side of it, or neither team is nearer
    for (const [x, z] of s < 44 ? [[0.3, -0.45]] : s < 76 ? [[0.3, -0.5], [-0.52, -0.1]] : [[0.3, -0.55], [-0.55, -0.35], [0.55, -0.1]]) wide(() => pair(x * s, z * s));
  }
  out.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  return out.length ? out : [[0.5, 0.5]];
}
/** Who has each to begin with: a team the one nearest its home, if there is one for everybody and one over. */
function firstOwners(all, g) {
  const own = all.map(() => -1);
  const teams = g.teams.length;
  if (all.length < 2 || all.length < teams) return own;
  for (let t = 0; t < teams; t++) {
    const home = homeward(g, t).map((v) => v * g.map.size * 0.85), i = teams < 3 ? (t ? all.length - 1 : 0) : all.map((p, k) => [apart(p, home), k]).filter(([, k]) => own[k] < 0).sort((p, q) => p[0] - q[0])[0][1];
    own[i] = t;
  }
  return own;
}
/** What a match starts with. own: whose it is. lead: whose flag is on the mast. lean: how far up, from 0 to 1. who: how many of each are in the ring. */
export function layOut(g) {
  if (front(g)) { layLines(g); g.squads = [[], []]; return; }
  const n = g.teams.length, all = groundsFor(g), owners = battle(g) ? all.map(() => -1) : firstOwners(all, g), each = (v) => Array.from({ length: n }, () => v);
  g.sectors = all.map(([x, z], i) => ({ x, z, y: groundAt(g.map, x, z), own: owners[i], lead: owners[i], lean: owners[i] < 0 ? 0 : 1, who: each(0) }));
  g.teams = each(g.rules.tickets);
  g.owed = each(0); // parts of a ticket
  g.squads = g.teams.map(() => []);
}
const inRing = (g, s, e) => !e.dead && !e.off && Math.hypot(e.x - s.x, e.z - s.z) < ringOf(g.map) && Math.abs(e.y - s.y) < 4.5;
const spend = (g, team, n) => { g.owed[team] += n; const whole = Math.floor(g.owed[team]); g.owed[team] -= whole; g.teams[team] = Math.max(0, g.teams[team] - whole); };
/** Somebody has been codded. */
export const lose = (g, e) => { if (!g.winner && !(front(g) && e.team)) spend(g, e.team, 1); };
export function runSectors(g, dt) {
  if (g.guest) return;
  const teams = g.teams.map((_, t) => t);
  g.sectors.forEach((s, i) => {
    if (!open(g, i) || (front(g) && !s.own)) { s.who = teams.map(() => 0); return; }
    const near = g.ents.filter((e) => inRing(g, s, e));
    s.who = teams.map((t) => near.filter((e) => e.team === t).length);
    const [side, next] = [...teams].sort((p, q) => s.who[q] - s.who[p]), more = s.who[side] - s.who[next];
    const crew = near.filter((e) => e.team === side), tell = (what, team) => g.events.push({ type: 'sector', what, team, s: i, id: crew[0]?.id ?? -1, ids: crew.map((e) => e.id) });
    if (more) { // down comes whatever flag is up, and then up goes theirs
      const by = (Math.min(HANDS, more) * dt) / (front(g) ? g.map.front.take?.[g.line] ?? (g.line ? HOLD : BEACHHEAD) : TAKE);
      if (s.lead !== side && s.lean > by) s.lean -= by;
      else if (s.lead !== side) {
        if (s.own >= 0) { tell('lose', s.own); s.own = -1; }
        [s.lead, s.lean] = [side, by - s.lean];
      } else s.lean = Math.min(1, s.lean + by);
      if (s.own !== side && s.lead === side && s.lean === 1) { s.own = side; for (const e of crew) e.score += 2; tell('take', side); }
    } else if (!near.length) { s.lean = s.own < 0 ? Math.max(0, s.lean - dt / 20) : Math.min(1, s.lean + dt / 20); if (!s.lean) s.lead = -1; } // left alone, it goes back
  });
  if (front(g)) {
    const on = advance(g), end = on === 'won' ? 0 : g.teams[0] <= 0 ? 1 : -1;
    if (on) g.events.push({ type: 'line', what: on, id: 0, line: g.line });
    if (on === 'on') moveUp(g);
    if (end >= 0) conclude(g, g.ents.filter((e) => !e.off && e.team === end).sort((p, q) => q.score - p.score)[0] ?? g.ents.find((e) => !e.off));
    return;
  }
  // Time costs whoever holds fewer than the team with the most. A team with nobody in it is not in the match, unless there is only one other.
  const here = teams.filter((t) => teams.length < 3 || g.ents.some((e) => !e.off && e.team === t)), held = teams.map((t) => g.sectors.filter((s) => s.own === t).length), most = Math.max(...held);
  for (const t of here) if (held[t] < most) spend(g, t, (g.rules.tickets * ((battle(g) ? GRIND : DRAIN) / 100) * ((most - held[t]) / g.sectors.length) * dt) / 60);
  if (here.some((t) => g.teams[t] <= 0)) { // somebody has run out: whoever has most left has won
    const won = here.sort((p, q) => g.teams[q] - g.teams[p] || held[q] - held[p])[0];
    conclude(g, g.ents.filter((e) => !e.off && e.team === won).sort((p, q) => q.score - p.score)[0] ?? g.ents.find((e) => !e.off));
  }
}

// ---------- coming back ----------
/** How many there are of whichever other team has most there. */
const against = (s, team) => Math.max(...s.who.map((n, t) => (t === team ? 0 : n)));
/** Where somebody comes back: the one they chose if it is still their team's, or the one nearest the fighting. -1: home. */
export function returnTo(g, e) {
  if (front(g) || battle(g)) return -1;
  const ours = (i) => g.sectors[i]?.own === e.team && against(g.sectors[i], e.team) <= g.sectors[i].who[e.team];
  if (e.want === -1 || ours(e.want)) return e.want;
  const mine = g.sectors.map((_, i) => i).filter(ours), theirs = g.sectors.filter((s) => s.own !== e.team);
  if (!mine.length) return -1;
  const to = e.bot ? g.sectors[g.squads[e.team][squadOf(g, e)]?.to] ?? theirs[0] : null;
  const off = (i) => { const s = g.sectors[i], far = (o) => Math.hypot(o.x - s.x, o.z - s.z); return to ? far(to) : Math.min(...theirs.map(far)); };
  return mine.sort((p, q) => off(p) - off(q))[0];
}
/** Clear places to come back to: round a sector, or at that team's home (-1). all: when the match starts, close together there. */
export function placesAt(g, team, i, all = false) {
  const whole = g.map.whole ?? g.map, key = `${team}:${i}:${all}`, R = ringOf(whole);
  g.places ??= new Map();
  if (!g.places.has(key)) {
    const s = g.sectors[i], open = clearings(whole), home = homeward(g, team).map((v) => v * whole.size * 0.85);
    const by = (at, list = open) => list.map((p) => [apart(p, at), p]).sort((p, q) => p[0] - q[0]), first = by(home)[0][1];
    // How many there is room for goes with how many are coming, and later there is more, so that nobody can wait for them.
    const room = all ? 24 + 8 * g.ents.filter((e) => !e.off && e.team === team).length : Math.max(80, open.length * 0.08);
    const some = s ? open.filter(([x, z]) => { const d = Math.hypot(x - s.x, z - s.z); return d > R * 0.6 && d < R + 12; }) : [];
    g.places.set(key, some.length ? some : by(first).slice(0, room).map(([, p]) => p));
  }
  return g.places.get(key);
}

// ---------- bots ----------
// Four squads to a team, each after one sector at a time. One bot in five does as it likes: those are the ones up at windows.
const turnOf = (g, e) => Math.floor(e.id / g.teams.length); // teams are dealt out in turn
const squadOf = (g, e) => turnOf(g, e) % 4;
/** Where a bot should go, or null to do as it likes. */
export function sectorOrders(g, e) {
  if (front(g)) return landingOrders(g, e, (s) => inRing(g, s, e));
  const k = squadOf(g, e), mine = g.squads[e.team];
  let q = mine[k];
  const quiet = (s) => s.own === e.team && s.lean === 1 && !against(s, e.team);
  // Against two or three, go for whoever is ahead rather than whoever is nearest, and leave those who are nearly out.
  const rest = g.teams.filter((_, t) => t !== e.team), usual = rest.reduce((a, b) => a + b, 0) / rest.length;
  const fat = (t) => (rest.length < 2 || t < 0 || t === e.team ? 1 : 1 + Math.max(-0.45, Math.min(0.8, ((usual - g.teams[t]) / g.rules.tickets) * 6)));
  if (!q || g.t > q.until || (quiet(g.sectors[q.to]) && g.t > q.from + 4)) {
    const worth = g.sectors.map((s, i) => {
      const far = Math.hypot(s.x - e.x, s.z - e.z) + 14, others = mine.filter((o, j) => o && j !== k && o.to === i).length;
      return far * (quiet(s) ? 4 : s.own === e.team ? 0.7 : fat(s.own)) + others * g.map.size * 0.3;
    }), to = worth.indexOf(Math.min(...worth));
    q = mine[k] = { to, from: g.t, until: g.t + 25 };
  }
  const s = g.sectors[q.to];
  if ((turnOf(g, e) >> 2) % 5 === 4 && !(against(s, e.team) && Math.hypot(s.x - e.x, s.z - e.z) < 25)) return null;
  if (quiet(s) && inRing(g, s, e)) return null; // it is ours: look about for them
  // One of three places in the ring, so that few ways have to be found.
  const a = (e.id % 3) * 2.1 + q.to, r = ringOf(g.map) * 0.5, p = [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r], open = placesNear(g, q.to);
  return open.length ? open.reduce((b, c) => (Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? c : b)) : [s.x, s.z];
}
const inside = new WeakMap();
function placesNear(g, i) {
  const whole = g.map.whole ?? g.map, n = battle(g) ? 'battle' : g.teams.length;
  if (!inside.has(whole)) inside.set(whole, {});
  return (inside.get(whole)[n] ??= groundsFor(g).map(([x, z]) => clearings(whole).filter(([a, b]) => Math.hypot(a - x, b - z) < ringOf(whole) * 0.8)))[i];
}
