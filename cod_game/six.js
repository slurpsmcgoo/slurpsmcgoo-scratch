// Cod Team Six: six cod with everything there is, against 58 with a Codsket each. The Six have one life. They knock out the guns on an arena of
// their own (`six` in maps.js), then hold the place where they are picked up until the copter has come for them. The others come back in ranks, to a fife,
// and sooner the worse it goes for them. Nobody knows the Six are there until they are seen or heard. Pure, and run by the host; `g.ops` is all that others are told.
import { groundAt } from './maps.js';
import { clearings, conclude, rayWorld } from './sim.js';
import { dent } from './tank.js';

export const six = (g) => g.rules.mode === 'six';
export const TEAM = 6;
export const CHARGE = 7, BY = 4.2; // seconds beside one of their guns to set a charge on it, less with a second pair of fins, and how near
export const LIFT = 40, RING = 9; // seconds to hold the pick-up, and how near one has to be
const RANKS = [38, 34, 30, 22], SOON = 3; // seconds between ranks, by how many of the guns are gone, and the least anybody waits
const EVERY = [8, 14], FLY = 26, SINK = 10; // seconds between one gun's shots, and how fast a ball goes, on the flat. SINK: as in sim.js
const SEEN = 1.1, NEAR = 46; // seconds of being looked at, and metres within which a shot is heard, that raise the alarm
export const DULL = 12; // how far they look before that
/** What each of the Six carries besides a silenced gun, a cod gun, a cod copter and a barrage to call. In the order of their seats. */
export const ROLES = [
  { name: 'Pointman', shells: 40, nades: 4 }, { name: 'Gunner', belt: 400, nades: 2 }, { name: 'Marksman', rounds: 30, nades: 2 },
  { name: 'Demolitions', rockets: 9, nades: 6 }, { name: 'Breacher', shells: 30, rockets: 3, nades: 4 }, { name: 'Railman', rails: 12, nades: 2 },
];
export const roleOf = (g, e) => ROLES[g.ents.filter((o) => !o.team && o.id < e.id).length % ROLES.length];
/** What they carry, filled up again. */
export const supplies = (g, e) => { const { name, nades, ...own } = roleOf(g, e); return { ...own, slugs: 240 }; };
const resupplied = (g, e) => Object.fromEntries(Object.entries(supplies(g, e)).map(([k, n]) => [k, Math.max(e[k] || 0, n)]));
const ofSix = (g) => g.ents.filter((e) => !e.off && !e.team), others = (g) => g.ents.filter((e) => !e.off && e.team);
export const standing = (g) => ofSix(g).filter((e) => !e.dead);
const live = (t) => t.hp > 0;
/** The guns that still stand. */
export const guns = (g) => g.tanks.filter(live);
const period = (g) => RANKS[Math.min(RANKS.length - 1, g.ops.phase ? 3 : g.tanks.length - guns(g).length)];
export function begin(g) {
  g.ops = { phase: 0, rank: 0, next: RANKS[0] + (g.head ?? 0), alarm: 0, left: LIFT, sus: 0, seen: [], look: 0, stand: null };
  for (const t of g.tanks) t.next = 0;
}
/** How long somebody who falls now is out. */
export const outOf = (g, e) => { if (!e.team) return 1; const left = g.ops.next - g.t; return left < SOON ? left + period(g) : left; };

/** Where somebody comes back, or begins: a list of places. */
export function places(g, e, start) {
  const { from, posts, camps } = g.map.six, near = ([x, z, r]) => clearings(g.map).filter(([a, b]) => Math.hypot(a - x, b - z) < r);
  g.fields ??= new Map();
  const get = (key, make) => { if (!g.fields.has(key)) g.fields.set(key, make()); return g.fields.get(key); };
  if (!e.team) return get('six', () => near(from));
  if (start) { const i = e.id % posts.length; return get(`post${i}`, () => near(posts[i])); }
  const up = standing(g), far = camps.map((c, i) => [Math.min(99, ...up.map((o) => Math.hypot(o.x - c[0], o.z - c[1]))), i]).sort((p, q) => p[0] - q[0]), [, i] = far.find(([d]) => d > 38) ?? far.at(-1); // the nearest that isn't in their laps
  return get(`camp${i}`, () => near(camps[i]));
}

/** What a hit does. The Six are armoured: it takes three balls or three stabs. The others wear a coat and a hat. */
const HURT = { musket: 0.45, codonet: 0.5, lob: 1.3, slap: 0.6 }, AGAIN = 1.5, PEOPLE = 1.7; // seconds before another stab counts, or a crowd would be the end of anybody
export function softened(g, e, by, amount, how) {
  if (e.team) return amount * 2;
  if (!g.ents[by]?.team) return amount;
  if (['codonet', 'slap'].includes(how)) { if (g.t - (e.stabbed ?? -9) < AGAIN) return 0; e.stabbed = g.t; }
  return Math.min(amount, HURT[how] ?? 1.5) * (e.bot ? 1 : PEOPLE);
}

/** The Six get their breath back when nobody has hit them for a while. */
const REST = 3, HEAL = 1.1;
/** On the host, each step. */
export function runSix(g, dt) {
  const o = g.ops, up = standing(g), them = others(g), left = guns(g);
  g.teams = [up.length, left.length];
  for (const e of up) { if (e.hp < (e.was ?? 5)) e.hitAt = g.t; if (g.t - (e.hitAt ?? -99) > REST && e.hp < 5) e.hp = Math.min(5, e.hp + dt * HEAL); e.was = e.hp; }
  if (!up.length) return conclude(g, top(them));
  if (left.length < (o.guns ?? left.length)) for (const e of up) Object.assign(e, { hp: 5, salvo: 1, copter: true, nades: Math.max(e.nades, 4), ...resupplied(g, e) }); // whatever was by the gun
  o.guns = left.length;
  if (g.t >= o.next) { o.rank++; o.next = g.t + period(g); }
  if (!o.alarm) watch(g, dt, up, them, left);
  if ((o.look -= dt) <= 0) { // where they were last seen, a little out
    o.look = 2.5;
    o.seen = up.map((e) => [Math.round(e.x / 3) * 3, Math.round(e.z / 3) * 3, e.y]);
    const c = o.mid = up.reduce(([a, b], e) => [a + e.x / up.length, b + e.z / up.length], [0, 0]);
    if (left.length) { o.aim = left.reduce((p, q) => (Math.hypot(q.x - c[0], q.z - c[1]) < Math.hypot(p.x - c[0], p.z - c[1]) ? q : p)).i; }
  }
  if (o.alarm) for (const t of left) if ((t.next ||= g.t + 3 + luck(g) * 9) <= g.t) { t.next = g.t + EVERY[0] + luck(g) * (EVERY[1] - EVERY[0]); bombard(g, t, up, them); }
  for (const t of left) { // a charge on it, by whoever is beside it
    const crew = up.filter((e) => Math.hypot(e.x - t.x, e.z - t.z) < BY && Math.abs(e.y - t.y) < 2.5);
    t.work = crew.length ? (t.work ?? 0) + (dt / CHARGE) * (crew.length > 1 ? 1.5 : 1) : Math.max(0, (t.work ?? 0) - dt / 20);
    if (t.work >= 1) { t.work = 0; dent(g, t, crew[0].id, 'rail', 9); }
  }
  if (!o.phase) {
    if (left.length) return;
    o.phase = 1;
    o.next = Math.min(o.next, g.t + 5);
    g.events.push({ type: 'six', what: 'clear', id: up[0].id });
  }
  const [x, z] = g.map.six.out, here = up.filter((e) => Math.hypot(e.x - x, e.z - z) < RING);
  if (here.length) {
    if (o.left === LIFT) { g.events.push({ type: 'six', what: 'lift', id: here[0].id }); for (const e of up) e.copter = true; } // and it is covering them
    o.left = Math.max(0, o.left - dt);
  }
  if (!o.left) conclude(g, top(here));
}
const top = (list) => list.reduce((p, q) => (q.score > p.score ? q : p));
const luck = (g) => { g.ops.dice = ((g.ops.dice ?? Math.abs(g.seed) + 11) * 16807) % 2147483647; return g.ops.dice / 2147483647; };
function watch(g, dt, up, them, left) {
  const o = g.ops, eyes = them.filter((e) => !e.dead && e.aim && !g.ents[e.aim.id]?.team).length;
  o.sus = eyes ? o.sus + dt * Math.min(2, eyes) : Math.max(0, o.sus - dt * 0.3);
  const heard = up.some((e) => g.t - (e.loud ?? -9) < 0.2 && them.some((q) => !q.dead && Math.hypot(q.x - e.x, q.z - e.z) < NEAR));
  if (o.sus < SEEN && !heard && left.length === g.tanks.length && left.every((t) => t.hp > 13.9) && !g.salvo && !g.copters.length) return;
  o.alarm = 1;
  g.events.push({ type: 'six', what: 'alarm', id: up[0].id });
}
/** A ball from one of the guns, up and over, at one of the Six, give or take. */
function bombard(g, t, up, them) {
  const e = up[Math.floor(luck(g) * up.length)];
  const by = them.find((q) => !q.dead) ?? them[0], a = luck(g) * 6.283, off = Math.sqrt(luck(g)) * 7;
  const x = e.x + Math.cos(a) * off, z = e.z + Math.sin(a) * off, from = [t.x - Math.sin(t.hull) * 1.6, t.y + 1.5, t.z - Math.cos(t.hull) * 1.6], far = Math.hypot(x - from[0], z - from[2]);
  if (far < 12 || !by) return;
  const time = Math.max(1.7, far / FLY), s = { id: ++g.shotId, ago: 0, by: by.id, x: from[0], y: from[1], z: from[2], vx: (x - from[0]) / time, vy: (groundAt(g.map, x, z) - from[1]) / time + (SINK / 2) * time, vz: (z - from[2]) / time, life: 9, spin: luck(g) * 6, rocket: true, big: true, ball: true };
  g.shots.push(s);
  g.events.push({ type: 'shot', id: by.id, shot: { ...s } });
  t.hull = Math.atan2(-(x - t.x), -(z - t.z));
}

// ---------- bots ----------
const beside = new WeakMap();
/** Somewhere to stand by a gun. */
function by(g, t) {
  const whole = g.map.whole ?? g.map;
  if (!beside.has(whole)) beside.set(whole, []);
  return (beside.get(whole)[t.i] ??= clearings(whole).reduce((p, q) => { const far = ([x, z]) => Math.abs(Math.hypot(x - t.x, z - t.z) - 2.8); return far(q) < far(p) ? q : p; }));
}
const CLOSE = 17; // metres: whoever is nearer than that has to be dealt with first
const ROUSED = 30, APART = 13;
const TIED = 24; // how far a bot of the Six goes from a person it is with
/** Where a bot should be: [x, z, y], or null to do as it likes. */
export function sixOrders(g, e) {
  const o = g.ops;
  if (!e.team) {
    const foe = e.aim && g.ents[e.aim.id];
    if (foe && !foe.dead && Math.hypot(foe.x - e.x, foe.z - e.z) < CLOSE && !(o.phase && o.left < LIFT)) return null; // deal with them first
    const boss = standing(g).find((q) => !q.bot);
    if (boss && Math.hypot(boss.x - e.x, boss.z - e.z) > TIED) return [Math.round(boss.x / 3) * 3, Math.round(boss.z / 3) * 3, boss.y];
    if (o.phase) return [...spread(g, e)];
    if (!boss && o.mid && Math.hypot(o.mid[0] - e.x, o.mid[1] - e.z) > APART) { const [q] = standing(g).filter((v) => v !== e).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)); if (q) return [Math.round(q.x / 3) * 3, Math.round(q.z / 3) * 3, q.y]; } // together
    const t = g.tanks[o.aim ?? 0];
    return t && live(t) ? [...by(g, t)] : null;
  }
  e.post ??= [e.x, e.z, e.y];
  if (!o.alarm || (e.life < 2 && !o.phase && !o.seen.some(([x, z]) => Math.hypot(x - e.x, z - e.z) < ROUSED))) return e.post; // those who were there from the start keep to their posts until it comes to them
  if (o.phase && e.id % 3) return [...spread(g, e)];
  const left = guns(g);
  if (left.length && e.id % 6 === 0) return [...by(g, left[e.id % left.length])];
  const at = o.seen.reduce((p, q) => (!p || Math.hypot(q[0] - e.x, q[1] - e.z) < Math.hypot(p[0] - e.x, p[1] - e.z) ? q : p), null);
  return at && [...at];
}
/** One of six places round the pick-up. */
function spread(g, e) { const [x, z] = g.map.six.out, a = (e.id % 6) * 1.047; return [x + Math.cos(a) * 3.5, z + Math.sin(a) * 3.5]; }
/** One of the guns that a bot of the Six should shoot at now: when it is near, can see it, and has nobody right in front of it. */
export function gunFor(g, e) {
  if (e.team || g.ops.phase || !e.rockets) return null;
  const foe = e.aim && g.ents[e.aim.id];
  if (foe && !foe.dead && (Math.hypot(foe.x - e.x, foe.z - e.z) < 9 || (Math.floor(g.t / 2) + e.id) % 3 === 0)) return null;
  return guns(g).find((t) => { const d = [t.x - e.x, t.y + 0.8 - e.y - 1.15, t.z - e.z], far = Math.hypot(...d); return far < 30 && far > 3 && rayWorld(g.map, e.x, e.y + 1.15, e.z, ...d.map((v) => v / far), far) > far - 1.6; }) ?? null;
}
/** What is told to the others in a match online, and back again. Untrusted when it comes in. */
export const pack = (g) => [g.ops.phase, g.ops.rank, Math.round(g.ops.next * 100) / 100, g.ops.alarm, Math.ceil(g.ops.left), ...g.tanks.map((t) => Math.round((t.work ?? 0) * 10) / 10)];
export function unpack(g, a) {
  if (!Array.isArray(a) || a.length !== 5 + g.tanks.length || !a.every((v) => Number.isFinite(v) && v >= 0)) return;
  Object.assign(g.ops, { phase: +!!a[0], rank: Math.floor(a[1]), next: a[2], alarm: +!!a[3], left: Math.min(LIFT, a[4]) });
  g.tanks.forEach((t, i) => { t.work = Math.min(1, a[5 + i]); });
}
