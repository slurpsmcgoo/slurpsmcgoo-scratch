// Cod Team Six: six cod with everything there is, against 58 with a Codsket each. The Six have one life. They knock out the guns on an arena of
// their own (`six` in maps.js), then hold the place where they are picked up until the copter has come for them. The others come back in ranks, to a fife,
// and sooner the worse it goes for them. Nobody knows the Six are there until they are seen or heard. Pure, and run by the host; `g.ops` is all that others are told.
import { groundAt } from './maps.js';
import { clearings, conclude, rayWorld } from './sim.js';
import { dent } from './tank.js';

export const six = (g) => g.rules.mode === 'six';
export const TEAM = 6;
export const CHARGE = 7, BY = 4.2; // seconds beside one of their guns to set a charge on it, less with a second pair of fins, and how near
export const LIFT = 30, RING = 9; // seconds to hold the pick-up, and how near one has to be
const RANKS = [40, 36, 32, 30], SOON = 3, HUSHED = 25, PERSON = 10; // seconds between ranks, by how many of the guns are gone, and the least anybody waits. Until the alarm nobody marches: a bot stays down, and a person is back in PERSON seconds
const EVERY = [8, 14], FLY = 26, SINK = 10; // seconds between one gun's shots, and how fast a ball goes, on the flat. SINK: as in sim.js
export const SEEN = 2.4; // before that, whoever sees one of them only stares
const NEAR = 46; // metres within which a shot is heard. That, or SEEN seconds of being looked at, raises the alarm
export const DULL = 11; // how far they look before that
/** What each of the Six carries besides a silenced SMG and a silenced cod gun. In the order of their seats. The first can call one barrage, and the second one cod copter. */
export const ROLES = [
  { name: 'Pointman', shells: 40, nades: 4 }, { name: 'Gunner', belt: 400, nades: 2 }, { name: 'Marksman', rounds: 30, nades: 2 },
  { name: 'Demolitions', rockets: 9, nades: 6 }, { name: 'Breacher', shells: 30, rockets: 3, nades: 4 }, { name: 'Railman', rails: 12, nades: 2 },
];
const rankOf = (g, e) => g.ents.filter((o) => !o.team && o.id < e.id).length;
export const roleOf = (g, e) => ROLES[rankOf(g, e) % ROLES.length];
/** What one of them can call for. With only one, all of it is theirs. */
export const support = (g, e) => { const i = rankOf(g, e); return { salvo: +(i === 0), copter: i === Math.min(1, g.rules.squad - 1) }; };
/** Which of their guns have a silencer: all but the big ones. */
export const silenced = (g, e, w = e?.w) => six(g) && !!e && !e.team && [0, 3, 7, 8].includes(w);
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
  g.ops = { phase: 0, rank: 0, next: RANKS[0] + (g.head ?? 0), alarm: 0, left: LIFT, sus: 0, away: 0, free: -99, seen: [], look: 0, stand: null };
  for (const t of g.tanks) t.next = 0;
}
/** How long somebody who falls now is out. */
export const outOf = (g, e) => { if (!e.team) return 1; if (!g.ops.alarm) return e.bot ? HUSHED : PERSON; const left = g.ops.next - g.t; return left < SOON ? left + period(g) : left; };

/** Where somebody comes back, or begins: a list of places. */
export function places(g, e, start) {
  const { from, posts, camps } = g.map.six, near = ([x, z, r]) => clearings(g.map).filter(([a, b]) => Math.hypot(a - x, b - z) < r);
  g.fields ??= new Map();
  const get = (key, make) => { if (!g.fields.has(key)) g.fields.set(key, make()); return g.fields.get(key); };
  if (!e.team) return get('six', () => near(from));
  if (start) { const nth = g.ents.filter((o) => o.team && !o.off && o.id < e.id).length, { sentries } = g.map.six; if (nth < sentries.length) return [sentries[nth]]; const i = e.id % posts.length; return get(`post${i}`, () => near(posts[i])); }
  const up = standing(g), [ox, oz] = g.map.six.out, far = camps.map((c, i) => [Math.min(99, ...up.map((o) => Math.hypot(o.x - c[0], o.z - c[1]))), i]).filter(([, i]) => !g.ops.phase || Math.hypot(camps[i][0] - ox, camps[i][1] - oz) > 58).sort((p, q) => p[0] - q[0]), [, i] = far.find(([d]) => d > 38) ?? far.at(-1); // the nearest that isn't in their laps, and never by the pick-up once they are on their way out
  return get(`camp${i}`, () => near(camps[i]));
}

/** What a hit does. The Six are armoured, but not much: it takes a person three balls, or four stabs. The others wear a coat and a hat. */
const HURT = { musket: 0.8, codonet: 0.65, lob: 1.6, slap: 0.65 }, AGAIN = 1.2, PEOPLE = 1.7; // seconds before another stab counts, or a crowd would be the end of anybody
export function softened(g, e, by, amount, how) {
  if (e.team) return amount * 2;
  if (!g.ents[by]?.team) return amount;
  if (['codonet', 'slap'].includes(how)) { if (g.t - (e.stabbed ?? -9) < AGAIN) return 0; e.stabbed = g.t; }
  return Math.min(amount, HURT[how] ?? 1.5) * (e.bot ? 1 : PEOPLE);
}

/** The Six get their breath back when nobody has hit them for a while. */
const REST = 5, HEAL = 0.7;
/** On the host, each step. */
export function runSix(g, dt) {
  const o = g.ops, up = standing(g), them = others(g), left = guns(g);
  g.teams = [up.length, left.length];
  if (o.phase === 2) { if ((o.away += dt) >= GONE) conclude(g, top(up.filter((e) => e.boat))); return; } // on their way home
  for (const e of up) { if (e.hp < (e.was ?? 5)) e.hitAt = g.t; if (g.t - (e.hitAt ?? -99) > REST && e.hp < 5) e.hp = Math.min(5, e.hp + dt * HEAL); e.was = e.hp; }
  if (!up.length) return conclude(g, top(them));
  if (left.length < (o.guns ?? left.length)) for (const e of up) Object.assign(e, { hp: 5, salvo: left.length === 1 ? Math.max(e.salvo, support(g, e).salvo) : e.salvo, nades: Math.max(e.nades, roleOf(g, e).nades), ...resupplied(g, e) }); // whatever was by the gun. One more barrage for the last of them
  o.guns = left.length;
  if (!o.alarm) { o.next = g.t + 18; for (const e of them) if (e.dead && e.bot) e.dead = HUSHED; }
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
    if (o.left === LIFT) { g.events.push({ type: 'six', what: 'lift', id: here[0].id }); }
    o.left = Math.max(0, o.left - dt);
  }
  if (o.left || !here.length) return;
  o.phase = 2;
  here.slice(0, SEATS).forEach((e, i) => { e.boat = i + 1; aboard(g, e); });
  g.events.push({ type: 'six', what: 'away', id: here[0].id });
}
// ---------- the black copter ----------
// It brings them, and takes them home. Where it is follows from the clock and from `ops`, so nothing else has to be sent.
const IN = 11, DOWN = 3, OFF = 7, COMING = 12, GONE = 6, HIGH = 44, SEATS = 6; // seconds: until it is down, on the ground, and on its way off; from when it can be seen coming for them, and from taking off to the end
export const BLACK = [0.075, 0.08, 0.09];
/** Where it is: { x, y, z, yaw, lean, seat }, or null. left: a smoother count of the seconds to the pick-up, for drawing. */
export function heli(g, left = g.ops.left) {
  const o = g.ops, t = g.t - (g.head ?? 0), [ax, az] = g.map.six.from, [bx, bz] = g.map.six.out;
  const at = (x, z, off, up, yaw, tip) => ({ x: x + off, y: groundAt(g.map, x, z) + 1.55 + up, z, yaw, tip });
  if (t < IN + DOWN + OFF) { // k: 1 far off, 0 down. High until it is overhead, because of the rocks
    if (t <= IN + DOWN) { const k = Math.min(1, Math.max(0, (IN - t) / IN)); return { ...at(ax, az, 80 * k * k, HIGH * smooth(k / 0.42), 1.571, 0.16 * k), in: IN - t }; }
    const k = (t - IN - DOWN) / OFF;
    return at(ax, az, -85 * k * k, HIGH * smooth(k / 0.5), 1.571, -0.18 * Math.min(1, k * 3));
  }
  if (!o.phase || left > COMING) return null;
  if (o.phase === 2) { const k = o.away / GONE; return at(bx, bz, 70 * k * k, 30 * smooth(k * 1.1), -1.571, -0.2 * Math.min(1, k * 3)); }
  const k = Math.max(0, (left - 2.5) / (COMING - 2.5));
  return at(bx, bz, -70 * k * k, 34 * smooth(k / 0.5), -1.571, 0.16 * k);
}
const smooth = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** Is this one to begin on board? */
export const flownIn = (g, e) => six(g) && !e.team && g.t < 1;
export const seatIn = (g, e) => { const taken = new Set(g.ents.filter((o) => o !== e && !o.team && !o.off && o.boat).map((o) => o.boat)); return [1, 2, 3, 4, 5, 6].find((n) => !taken.has(n)) ?? 1; };
/** Which way whoever sits there looks: out of their own side. */
export const facing = (h, seat) => h.yaw + (seat % 2 ? 1.571 : -1.571);
/** Keep somebody on the skids. True while they are aboard; once it is down they are on their own. */
export function aboard(g, e) {
  const h = heli(g), s = e.boat % 2 ? -1 : 1, ahead = [0.85, 0, -0.85][(e.boat - 1) >> 1] ?? 0, [fx, fz] = h ? [-Math.sin(h.yaw), -Math.cos(h.yaw)] : [0, -1], out = g.ops.phase !== 2 && !(h?.in > -0.22 * e.boat);
  if (!h || out) { // off it, to either side
    const [x, z] = g.map.six.from, a = 1.571, sx = -Math.cos(a), at = [x + s * -Math.cos(1.571) * 2.7 - Math.sin(a) * ahead * 1.6, z + s * Math.sin(1.571) * 2.7 + sx * ahead];
    Object.assign(e, { boat: 0, shield: 0.6, x: at[0], z: at[1], y: groundAt(g.map, ...at), grounded: true });
    return false;
  }
  Object.assign(e, { x: h.x + fx * ahead - fz * s * 1.5, y: h.y - 1.25, z: h.z + fz * ahead + fx * s * 1.5, vx: 0, vy: 0, vz: 0, nx: undefined, grounded: true, shield: 0.5, fly: 0, slide: 0 });
  return true;
}
const top = (list) => list.reduce((p, q) => (q.score > p.score ? q : p));
const luck = (g) => { g.ops.dice = ((g.ops.dice ?? Math.abs(g.seed) + 11) * 16807) % 2147483647; return g.ops.dice / 2147483647; };
function watch(g, dt, up, them, left) {
  const o = g.ops;
  for (const e of them) { if (e.hp < (e.was ?? 0)) e.reels = g.t + 1.2; e.was = e.hp; } // nobody shouts just after they have been hit
  const eyes = them.filter((e) => !e.dead && !(e.reels > g.t) && e.aim && !g.ents[e.aim.id]?.team).length;
  o.sus = eyes ? o.sus + dt * Math.min(1.5, eyes) : Math.max(0, o.sus - dt * 0.7); // whoever saw them may be dealt with before they can shout
  const near = (q) => them.some((v) => !v.dead && Math.hypot(v.x - q.x, v.z - q.z) < NEAR), heard = them.some((e) => g.t - (e.loud ?? -9) < 0.2) || g.nades.some((n) => n.fuse < 0.1 && near(n)) || up.some((e) => g.t - (e.loud ?? -9) < 0.2 && them.some((q) => !q.dead && Math.hypot(q.x - e.x, q.z - e.z) < NEAR));
  if (o.sus < SEEN && !heard && left.length === g.tanks.length && left.every((t) => t.hp > 13.9) && !g.salvo && !g.copters.length) return;
  o.alarm = 1;
  o.next = g.t + 24;
  for (const e of them) if (e.dead && e.bot) e.dead = 24;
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
const TIED = 24, CREEP = 9; // how far a bot of the Six goes from a person it is with
/** Where a bot should be: [x, z, y], or null to do as it likes. */
export function sixOrders(g, e) {
  const o = g.ops;
  if (!e.team) {
    const foe = e.aim && g.ents[e.aim.id];
    if (foe && !foe.dead && Math.hypot(foe.x - e.x, foe.z - e.z) < CLOSE && !(o.phase && o.left < LIFT)) return null; // deal with them first
    const boss = standing(g).find((q) => !q.bot);
    if (boss && Math.hypot(boss.x - e.x, boss.z - e.z) > (o.alarm ? TIED : CREEP)) return [Math.round(boss.x / 3) * 3, Math.round(boss.z / 3) * 3, boss.y];
    if (o.phase) return [...spread(g, e)];
    if (!boss && o.mid && Math.hypot(o.mid[0] - e.x, o.mid[1] - e.z) > APART) { const [q] = standing(g).filter((v) => v !== e).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)); if (q) return [Math.round(q.x / 3) * 3, Math.round(q.z / 3) * 3, q.y]; } // together
    const t = g.tanks[o.aim ?? 0];
    return t && live(t) ? [...by(g, t)] : null;
  }
  e.post ??= [e.x, e.z, e.y];
  if (!o.alarm || (e.life < 2 && !o.phase && !o.seen.some(([x, z]) => Math.hypot(x - e.x, z - e.z) < ROUSED))) return e.post; // those who were there from the start keep to their posts until it comes to them
  if (o.phase && e.id % 2) return [...spread(g, e)];
  const left = guns(g);
  if (left.length && e.id % 6 === 0) return [...by(g, left[e.id % left.length])];
  const at = o.seen.reduce((p, q) => (!p || Math.hypot(q[0] - e.x, q[1] - e.z) < Math.hypot(p[0] - e.x, p[1] - e.z) ? q : p), null);
  if (!at) return null;
  const turn = (e.id % 6) * 1.047, off = Math.hypot(at[0] - e.x, at[1] - e.z) > 26 ? 15 : 0; // not all by the same way: six of them, round to every side
  return off ? handy(g, at[0] + Math.cos(turn) * off, at[1] + Math.sin(turn) * off) : [...at];
}
/** The nearest place to x, z that can be got to. */
function handy(g, x, z) {
  const whole = g.map.whole ?? g.map, key = `${Math.round(x / 4)},${Math.round(z / 4)}`;
  if (!ways.has(whole)) ways.set(whole, new Map());
  const got = ways.get(whole);
  if (!got.has(key)) got.set(key, clearings(whole).reduce((p, q) => (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(p[0] - x, p[1] - z) ? q : p)));
  return [...got.get(key)];
}
const ways = new WeakMap();
/** Before the alarm the Six use what is silenced, and hold their fire: until a person fires, or somebody is near or has seen them. */
export const creeping = (g, e) => six(g) && !e.team && !g.ops.alarm;
export const holding = (g, e, d) => creeping(g, e) && (d > 15 || (d > 7 && !(g.ops.sus > 0) && g.t - g.ops.free > 5 && standing(g).some((q) => !q.bot)));
/** Do they only stare, for now? */
export const staring = (g, e) => six(g) && !!e.team && !g.ops.alarm;
/** One of six places round the pick-up. */
function spread(g, e) { const [x, z] = g.map.six.out, a = (e.id % 6) * 1.047; return [x + Math.cos(a) * 3.5, z + Math.sin(a) * 3.5]; }
/** One of the guns that a bot of the Six should shoot at now: when it is near, can see it, and has nobody right in front of it. */
export function gunFor(g, e) {
  if (e.team || g.ops.phase || !g.ops.alarm || !e.rockets) return null;
  const foe = e.aim && g.ents[e.aim.id];
  if (foe && !foe.dead && (Math.hypot(foe.x - e.x, foe.z - e.z) < 9 || (Math.floor(g.t / 2) + e.id) % 3 === 0)) return null;
  return guns(g).find((t) => { const d = [t.x - e.x, t.y + 0.8 - e.y - 1.15, t.z - e.z], far = Math.hypot(...d); return far < 30 && far > 3 && rayWorld(g.map, e.x, e.y + 1.15, e.z, ...d.map((v) => v / far), far) > far - 1.6; }) ?? null;
}
/** What is told to the others in a match online, and back again. Untrusted when it comes in. */
const riders = (g) => Array.from({ length: SEATS }, (_, i) => (g.ops.phase === 2 ? (g.ents.find((e) => !e.team && !e.dead && e.boat === i + 1)?.id ?? -1) + 1 : 0));
export const pack = (g) => [g.ops.phase, g.ops.rank, Math.round(g.ops.next * 100) / 100, g.ops.alarm, Math.ceil(g.ops.left * 2) / 2, +(g.ops.sus > 0), Math.round(g.ops.away * 5) / 5, ...riders(g), ...g.tanks.map((t) => Math.round((t.work ?? 0) * 10) / 10)];
export function unpack(g, a) {
  if (!Array.isArray(a) || a.length !== 7 + SEATS + g.tanks.length || !a.every((v) => Number.isFinite(v) && v >= 0)) return;
  Object.assign(g.ops, { phase: Math.min(2, Math.floor(a[0])), rank: Math.floor(a[1]), next: a[2], alarm: +!!a[3], left: Math.min(LIFT, a[4]), sus: a[5], away: Math.min(GONE, a[6]) });
  if (g.ops.phase === 2) a.slice(7, 7 + SEATS).forEach((id, i) => { const e = g.ents[id - 1]; if (e) e.boat = i + 1; });
  g.tanks.forEach((t, i) => { t.work = Math.min(1, a[7 + SEATS + i]); });
}
