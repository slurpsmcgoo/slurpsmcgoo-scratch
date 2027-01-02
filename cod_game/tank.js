// Tanks: they stand in the street, and whoever climbs in first drives. The device that drives one moves it (`roll`), as with any
// cod; the host decides who is in, what it runs over and how much it can take. Whoever is inside can't be hurt, except by a
// microwave. Bots drive too, along the streets, and a person can turn out a bot on their own team. Pure.
import { around, floorAt } from './dig.js';
import { PASSAGE, bySea, front, lands, open, sheltering } from './landing.js';
import { groundAt, slopeAt } from './maps.js';
import { six } from './six.js';
import { haulDrive } from './haul.js';
import { moving } from './car.js';
import { fuel, grid, race, rallyBot, slotOf, spinOut, trade, waiting } from './rally.js';
import { CHUNK, EYE, MAX_HP, allies, blow, carrying, fire, heading, hurtKeg, kegs, middle, rayWorld, roofGun, sees, usable as ready, wound } from './sim.js';

export const TOUGH = 40; // what one can take
export const LONG = 2.5, WIDE = 1.62, HIGH = 2.55; // half its length, half its width, and how high it is
export const LOAD = 2.8; // seconds between shells
export const SWITCH = 3.3; // and to change from one kind to the other. Longer, or changing would be a quicker way to load
export const REACH = 1.7; // how near its side you have to be to climb in
const FAST = 6.4, BACKWARDS = 4.5, SHOVE = 7, SWING = 1.9; // metres a second (as fast as a cod swims), how quickly it gets there, and radians a second
// Two kinds of shell. High explosive is for cod and buildings: a wide blast. The other kind is for tanks: a dart that goes through
// anything but the ground and the edge of the arena, other tanks too, and hurts only what it hits.
export const DART = 120;
const SHELL = 62, MOUTH = 3.7, RISE = 2.15; // how fast a shell goes, and where the mouth of its gun is from the middle
const BACK = 40, SOON = 15, LEFT = 45; // seconds until a wrecked one is replaced (SOON: with a microwave dinner), and until one left somewhere goes home
export const FRESH = 6; // the same on the test range
const HOLDOFF = 12; // seconds a free one is kept for people before a bot takes it
/** What each weapon does to it. A shot from the cod gun does 1 to a cod; one from a rocket, 5. */
const DENT = { shot: 0.25, smg: 0.12, mini: 0.16, mg: 0.16, shell: 0.12, both: 0.12, plate: 1.5, snipe: 2.5, musket: 2.5, garand: 0.3, tommy: 0.12, karbine: 0.5, mp: 0.12, codonet: 0.6, rail: 8, deep: 14, bow: 1.5, sticky: 9, copter: 0.12, saw: 0.5, slap: 0.3, rocket: 10, lob: 18, nade: 8, teller: 18, charge: 13, codotov: 0.35, rubble: 13, keg: 8, salvo: 20, tank: 8.5, dart: 14, fifty: 3, lmg: 0.16, rifle: 0.2, dmr: 0.4, sniper: 1, shotgun: 0.12, pistol: 0.1 }; // five of one, three of the other
/** Everything somebody can get into or behind. tough: what it can take. long, wide: half its size. fast: metres a second, 0 for what stands
 *  still. wheel: is there a place inside, and top: one at a machine gun, which can be hit? shell: does whoever is inside have a cannon?
 *  soft: how much more bullets do to it. seats: how many more can ride in it (SEATS says where), with their own guns. field: how much slower it is off the
 *  road. laden: and with a crate on it. open: bullets go in at the windows (`part`). C-Day has its own (`kit` in maps.js), and other arenas what `cars` says. */
export const MODELS = {
  tank: { name: 'Tank', tough: TOUGH, long: LONG, wide: WIDE, high: HIGH, fast: FAST, wheel: true, top: true, shell: true, load: LOAD, mouth: MOUTH, rise: RISE },
  track: { name: 'Codtrack', tough: 15, long: 2.5, wide: 1.25, high: 1.95, fast: 9.2, wheel: true, top: true, seats: 6, laden: 0.8 },
  codvee: { name: 'Codvee', tough: 16, long: 2.15, wide: 1.1, high: 1.85, fast: 16, wheel: true, top: true, seats: 3, field: 0.78, laden: 0.64, soft: 1.5, open: true },
  car: { name: 'Armoured car', tough: 17, long: 2.1, wide: 1.15, high: 2.1, fast: 10.5, wheel: true, shell: true, load: 1.15, weak: 0.45, mouth: 2.5, rise: 1.7 },
  cannon: { name: 'Cannon', tough: 14, long: 1.3, wide: 0.85, high: 1.2, fast: 0, soft: 0.2 }, // nobody gets on it: it is what Cod Team Six come for
  nest: { name: 'MG cod 42', tough: 7, long: 0.4, wide: 0.4, high: 0.62, fast: 0, top: true },
  gun: { name: 'Anti-tank gun', tough: 12, long: 1.3, wide: 0.95, high: 1.45, fast: 0, wheel: true, shell: true, load: 5, slow: 7.5, mouth: 2.4, rise: 1.12, soft: 2 },
};
export const modelOf = (t) => MODELS[t.kind] ?? MODELS.tank;
/** Where riders are: [to the right, up, ahead]. On two benches in the open back of a half-track, where they can look and fire all round and be hit by
 *  anything that comes over the sides; or half out of a window of a codvee, where they can only fire on their own side. sill: below that, steel stops a shot. */
const SEATS = { track: { sill: 1.4, at: [[0.62, 0.86, -0.4], [-0.62, 0.86, -0.4], [0.62, 0.86, -1.2], [-0.62, 0.86, -1.2], [0.62, 0.86, -2], [-0.62, 0.86, -2]] }, codvee: { sill: 0.95, side: true, at: [[1, 0.42, 0.3], [-1, 0.42, -0.95], [1, 0.42, -0.95]] } };
const nobody = (t) => (modelOf(t).seats ? { crew: Array(modelOf(t).seats).fill(-1) } : {});
/** The one somebody rides in, without driving it or having its gun. */
export const liftOf = (g, e) => (e.aboard ? g.tanks[e.aboard - 1] : undefined);
export const seatOf = (t, e) => (t.crew ? t.crew.indexOf(e.id) : -1);
/** Everybody in or on it. */
export const crewOf = (g, t) => [t.by, t.gun, ...(t.crew ?? [])].map((i) => g.ents[i]).filter(Boolean);
/** Can whoever is in that seat fire that way? Out of a window, only on their own side. */
export const outside = (t, n, yaw) => { const s = SEATS[t.kind]; return !s?.side || !s.at[n] || Math.abs(turnTo((-Math.sign(s.at[n][0]) * Math.PI) / 2, yaw - t.hull)) < 1.45; };
/** Is a shot at height y stopped by the side of what e rides in? */
export const walled = (g, e, y) => { const t = liftOf(g, e); return !!t && y < t.y + (SEATS[t.kind]?.sill ?? 0); };
/** Seconds between its shells. slow: in Hard Cod. */
export const loadOf = (g, t) => (g.rules.hard && modelOf(t).slow) || modelOf(t).load;
const r2 = (v) => Math.round(v * 100) / 100;
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** The tanks of a match, each at home. */
export const park = (g) => (six(g) ? g.map.six.guns.map((home, i) => begin(g, { i, kind: 'cannon', side: 1, home })) : front(g) ? g.map.front.kit.map(([kind, side, ...homes], i) => fresh(g, { i, kind, side, homes })) : g.rally ? g.teams.map((_, i) => fresh(g, { i, kind: 'codvee', sport: true, boost: 0.3, home: grid(g.map, slotOf(g, i)) })) : g.haul ? g.map.haul.cars.map(([x, z, hull, kind], i) => fresh(g, { i, kind, home: [x, z, hull] })) : g.rules.tanks && ['solo', 'teams', 'flag', 'sectors', 'dinner'].includes(g.rules.mode) ? [...(g.map.tanks ?? []), ...(g.rules.mode === 'dinner' ? g.map.feast ?? [] : g.map.cars ?? [])].map(([x, z, hull, kind], i) => fresh(g, { i, ...(kind ? { kind } : {}), home: [x, z, hull] })) : []);
const fresh = (g, t) => {
  if (t.homes) t.home = !g.rules.tanks && modelOf(t).fast ? null : t.homes[g.line ?? 0]; // without vehicles there are still guns to get on
  if (t.home) return bySea(g, t) ? Object.assign(begin(g, t), t.sailed ? { wait: PASSAGE } : { wait: lands(t), first: true, sailed: true }) : begin(g, t); // out at sea, to begin with
  return Object.assign(t, { ...(t.x === undefined ? { x: 0, y: -50, z: 0, hull: 0, v: 0, plan: null } : {}), hp: 0, by: -1, gun: -1, ...nobody(t), cargo: 0, wait: Infinity }); // not in this part of the match
};
/** The next line: whatever was wrecked or left behind is where it is needed now. What the other side left can still be used. */
export function moveUp(g) {
  for (const t of g.tanks) {
    t.home = !g.rules.tanks && modelOf(t).fast ? null : t.homes[g.line];
    if (usable(t)) { if (t.home && t.by < 0 && t.gun < 0) fresh(g, t); } else Object.assign(t, { wait: t.home ? 2 : Infinity, first: false });
  }
}
const begin = (g, t) => Object.assign(t, { x: t.home[0], z: t.home[1], y: floorAt(g.map, t.home[0], t.home[1], 0.3), hull: t.home[2], v: 0, hp: modelOf(t).tough, by: -1, gun: -1, ...nobody(t), cargo: 0, wait: 0, ap: false, free: g.t, crunch: 0, went: 0, plan: null });
export const usable = (t) => t.hp > 0 && !(t.wait > 0);
/** The one somebody is in. */
export const tankOf = (g, e) => (e.tank ? g.tanks[e.tank - 1] : undefined);
/** And the one somebody is on top of, at its machine gun. */
export const rideOf = (g, e) => (e.ride ? g.tanks[e.ride - 1] : undefined);
/** A place as the tank sees it: [to its right, ahead of it]. */
const local = (t, x, z) => { const s = Math.sin(t.hull), c = Math.cos(t.hull), dx = x - t.x, dz = z - t.z; return [dx * c - dz * s, -dx * s - dz * c]; };
/** How far a place is from its sides. 0 inside. */
export const offTank = (t, x, z) => { const [r, a] = local(t, x, z); return Math.hypot(Math.max(0, Math.abs(r) - modelOf(t).wide), Math.max(0, Math.abs(a) - modelOf(t).long)); };
export const within = (t, x, y, z, more = 0) => usable(t) && y > t.y - 0.1 - more && y < t.y + modelOf(t).high + more && offTank(t, x, z) <= more;
/** Would shots of `by` go through it? Their own does, and their team's. */
const ours = (g, t, by) => { if (t.by === by || t.gun === by || t.crew?.includes(by)) return true; const [who] = crewOf(g, t); return !!who && !g.rules.friendly && allies(g, who, g.ents[by]); };
/** What of an open vehicle is at a place: its engine, which nothing gets through; a door, its roof or its windscreen, which armour-piercing bullets do; or null, for a window or the air over the bonnet. */
export function part(t, x, y, z) {
  const [r, a] = local(t, x, z), u = y - t.y, { long, wide, high } = modelOf(t);
  if (Math.abs(r) > wide + 0.12 || Math.abs(a) > long + 0.12 || u < -0.1 || u > high + 0.05) return null;
  if (u < 0.98) return a > 1.05 ? 'engine' : 'door';
  if (a > 1.05 && u < 1.12) return 'engine';
  if (u > 1.68) return a > -1.55 && a < 0.85 ? 'roof' : null;
  return a > 0.62 && a < 1.2 && Math.abs(r) < 0.88 ? 'glass' : null;
}
/** Does that stop a bullet? */
export const halts = (t, x, y, z, ap) => { const p = part(t, x, y, z); return !!p && !(ap && p !== 'engine'); };
/** Is somebody at the wheel of one whose windows are open? */
export const cabbed = (g, e) => !!e.tank && !g.rally && !!tankOf(g, e) && !!modelOf(tankOf(g, e)).open;
/** And where they are behind it, as somebody to be hit. q: where the vehicle was taken to be. */
export function atWheel(g, e, q = e) { const { hull } = tankOf(g, e), s = Math.sin(hull), c = Math.cos(hull), r = -0.42, a = 0.1; return { x: q.x + c * r - s * a, y: q.y + 0.6, z: q.z - s * r - c * a, yaw: hull, big: 0.8, low: 0 }; }
/** The first tank a line meets: [how far, which, how far to the other side], or [max, null]. been: numbers of tanks to leave out. shot: { ap } for a bullet, which an open one may let through. */
export function rayTank(g, x, y, z, d, max, by, been = [], shot = null) {
  let best = [max, null];
  for (const t of g.tanks) {
    if (!usable(t) || ours(g, t, by) || been.includes(t.i)) continue;
    const { long, wide, high } = modelOf(t), s = Math.sin(t.hull), c = Math.cos(t.hull), o = [...local(t, x, z), y - t.y - high / 2], w = [d[0] * c - d[2] * s, -d[0] * s - d[2] * c, d[1]], half = [wide, long, high / 2];
    let near = 0, far = Infinity;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(w[k]) < 1e-9) { if (Math.abs(o[k]) > half[k]) far = -1; continue; }
      const p = (-half[k] - o[k]) / w[k], q = (half[k] - o[k]) / w[k];
      near = Math.max(near, Math.min(p, q)); far = Math.min(far, Math.max(p, q));
    }
    if (shot && modelOf(t).open && near <= far) { let k = near; while (k <= far && !halts(t, x + d[0] * k, y + d[1] * k, z + d[2] * k, shot.ap)) k += 0.06; if (k > far) continue; near = k; }
    if (near <= far && near < best[0]) best = [near, t, far];
  }
  return best;
}
/** Every tank on a line, nearest first: [how far, which, how far to the other side]. A dart goes through them all. */
export function skewer(g, x, y, z, d, max, by, been = []) {
  const all = [];
  for (let hit; (hit = rayTank(g, x, y, z, d, max, by, [...been, ...all.map((h) => h[1].i)]))[1];) all.push(hit);
  return all;
}
/** The tank a shot at x, y, z has met. */
export const metTank = (g, x, y, z, by) => g.tanks.find((t) => within(t, x, y, z, 0.15) && !ours(g, t, by));

// ---------- getting in and out ----------
// Two can be in one: a driver, who is safe inside, and somebody at the machine gun on the roof, who can be hit. Climbing in goes
// a step at a time: an empty tank gives you the wheel, one that is driven gives you the gun, and from the gun you can take the
// wheel if nobody has it, or a bot, who then takes the gun.
/** What somebody climbing in would do: 'wheel', 'gun', or null if they can't. */
export function job(g, e, t) {
  const driver = g.ents[t.by], gunner = g.ents[t.gun], sits = (o) => o && o !== e, m = modelOf(t);
  if (e.bot && t.side !== undefined && t.side !== e.team) return null; // people may use what the others left
  if (!m.wheel && !m.top) return null;
  if (g.range && driver?.dummy) return gunner || e.ride ? null : 'gun'; // so that there is somewhere to try it
  if (crewOf(g, t).some((o) => sits(o) && !allies(g, o, e))) return null;
  if (!m.wheel) return !gunner || (gunner.bot && !e.bot) ? 'gun' : null;
  if (!driver) return 'wheel';
  if (!m.top) return driver.bot && !e.bot ? 'wheel' : null;
  if (e.ride) return driver.bot && !e.bot ? 'wheel' : null;
  if (!gunner || (gunner.bot && !e.bot)) return 'gun';
  if (!e.aboard && room(g, t, e) >= 0) return 'seat';
  return driver.bot && !e.bot ? 'wheel' : null;
}
/** A seat for e, after number `from`: a free one, or for a person one that a bot has. -1: none. */
function room(g, t, e, from = -1) {
  if (!t.crew || (e.bot && t.side !== undefined)) return -1; // on C-Day bots go up the beach by themselves, as they always have
  const order = t.crew.map((_, i) => (i + from + 1) % t.crew.length);
  return order.find((i) => t.crew[i] < 0) ?? (e.bot ? -1 : order.find((i) => g.ents[t.crew[i]].bot) ?? -1);
}
/** The tank somebody could climb into. */
export function boardable(g, e, reach = REACH) {
  if (!g.tanks.length || e.tank || e.ride || e.aboard || e.dead || e.off || g.winner || e.charge > 0 || carrying(g, e)) return null;
  return g.tanks.find((t) => usable(t) && Math.abs(e.y - t.y) < 3 && offTank(t, e.x, e.z) < reach && job(g, e, t)) ?? null;
}
const settle = { slide: 0, low: 0, burst: 0, shield: 0, grounded: true, launch: false, fly: 0, heat: 0, reload: 0, nx: undefined, goal: null, aim: null };
/** Out of whatever place they had in it, for another. */
function shift(t, e) {
  if (e.ride) { t.gun = -1; e.ride = 0; }
  if (e.aboard) { const n = seatOf(t, e); if (n >= 0) t.crew[n] = -1; e.aboard = 0; }
}
export function sit(g, t, e) {
  shift(t, e);
  t.by = e.id;
  Object.assign(e, settle, { tank: t.i + 1, x: t.x, y: t.y, z: t.z, vx: 0, vy: 0, vz: 0, hull: t.hull });
  e.cool = Math.max(e.cool, 0.5);
}
/** Where whoever has the machine gun is: sitting on the hatch. */
export function seat(t, e) {
  const s = Math.sin(t.hull), c = Math.cos(t.hull);
  if (!modelOf(t).wheel) return void Object.assign(e, { x: t.x + s * 1.05, y: t.y, z: t.z + c * 1.05, vx: 0, vy: 0, vz: 0, nx: undefined, grounded: true }); // behind it, on the ground
  Object.assign(e, { x: t.x + s * 0.35, y: t.y + modelOf(t).high + 0.05, z: t.z + c * 0.35, vx: -s * t.v, vy: 0, vz: -c * t.v, nx: undefined, grounded: true });
}
/** And where a rider is. */
export function perch(t, e) {
  const [r, u, a] = SEATS[t.kind].at[Math.max(0, seatOf(t, e))], s = Math.sin(t.hull), c = Math.cos(t.hull);
  Object.assign(e, { x: t.x + c * r - s * a, y: t.y + u, z: t.z - s * r - c * a, vx: moving(t)[0], vy: 0, vz: moving(t)[1], nx: undefined, grounded: true, low: 0, slide: 0 });
}
/** Into seat n. */
export function ride(g, t, e, n) {
  shift(t, e);
  t.crew[n] = e.id;
  Object.assign(e, { slide: 0, low: 0, grounded: true, launch: false, fly: 0, nx: undefined, goal: null, aim: null, aboard: t.i + 1 });
  perch(t, e);
}
export function mount(g, t, e) {
  shift(t, e);
  t.gun = e.id;
  Object.assign(e, settle, { ride: t.i + 1, cool: 0.3 });
  seat(t, e);
}
export function take(g, e, t, n) {
  const was = g.ents[t.crew[n]];
  if (was && was !== e) leave(g, was);
  ride(g, t, e, n);
  g.events.push({ type: 'tank', what: 'seat', id: e.id, tank: t.i, seat: n });
}
export function board(g, e, t) {
  const from = t.by, was = g.ents[from], up = t.gun, what = job(g, e, t);
  if (what === 'seat') return take(g, e, t, room(g, t, e));
  if (what === 'gun') {
    if (up >= 0) leave(g, g.ents[up]);
    mount(g, t, e);
    g.events.push({ type: 'tank', what: 'gun', id: e.id, tank: t.i });
    return;
  }
  if (was && ((up >= 0 && up !== e.id) || !modelOf(t).top)) leave(g, was); else if (was) was.tank = 0;
  sit(g, t, e);
  Object.assign(t, { v: 0, plan: null });
  g.events.push({ type: 'tank', what: 'in', id: e.id, tank: t.i, from });
  if (was && t.gun < 0 && modelOf(t).top) { mount(g, t, was); g.events.push({ type: 'tank', what: 'gun', id: was.id, tank: t.i }); }
}
/** The controls of whoever is at the machine gun. */
export function man(g, e, input, dt, told) {
  const t = rideOf(g, e);
  Object.assign(e, { yaw: input.yaw, pitch: input.pitch });
  seat(t, e);
  if (waiting(g)) input = { ...input, fire: false };
  if (input.fire && roofGun(g, e, heading(e.yaw, e.pitch))) told('fire');
  if (input.grab) { if (!g.guest) climb(g, e); told('grab'); } else if (input.jump && t.crew && g.t > (e.moved ?? 0)) { e.moved = g.t + 0.5; if (!g.guest) change(g, e); told('shift'); }
}
/** The controls of a rider, before those of whatever they hold: nowhere to swim to, and out of a window only one way to fire. Returns null once they are out. */
export function riding(g, e, input, dt, told) {
  const t = liftOf(g, e);
  perch(t, e);
  if (input.grab) { if (!g.guest) climb(g, e); told('grab'); return null; }
  if (input.jump && g.t > (e.moved ?? 0)) { e.moved = g.t + 0.5; if (!g.guest) change(g, e); told('shift'); }
  const free = !waiting(g) && outside(t, seatOf(t, e), input.yaw);
  return { ...input, x: 0, z: 0, jump: false, slide: false, call: false, strike: null, ...(free ? {} : { fire: false, toss: false, slap: false }) };
}
/** To the next place that is free: round the seats, and then the gun. */
export function change(g, e) {
  const t = rideOf(g, e) ?? liftOf(g, e);
  if (!t?.crew) return;
  const n = e.aboard ? seatOf(t, e) : -1, free = t.crew.findIndex((i, k) => k > n && i < 0);
  if (free >= 0) return take(g, e, t, free);
  if (e.aboard && (t.gun < 0 || (g.ents[t.gun].bot && !e.bot))) { const was = g.ents[t.gun]; if (was) { shift(t, was); } const spot = seatOf(t, e); mount(g, t, e); g.events.push({ type: 'tank', what: 'gun', id: e.id, tank: t.i }); if (was) take(g, was, t, spot); return; }
  const first = t.crew.findIndex((i) => i < 0);
  if (first >= 0) take(g, e, t, first);
}
/** From the gun or a seat: to the wheel, or out. */
export function climb(g, e) { if (g.rally) return trade(g, e); const t = rideOf(g, e) ?? liftOf(g, e); if (e.ride ? job(g, e, t) === 'wheel' : t.by < 0 && modelOf(t).wheel) board(g, e, t); else leave(g, e); }
/** Out, beside it, wherever there is room. */
export function leave(g, e) {
  const t = tankOf(g, e) ?? rideOf(g, e) ?? liftOf(g, e), s = Math.sin(t.hull), c = Math.cos(t.hull), lim = g.map.size - 0.6, { wide, long, high, wheel } = modelOf(t);
  let at = wheel ? [t.x, t.y + high + 0.05, t.z] : [e.x, e.y, e.z]; // on top, if it is hemmed in
  if (wheel) for (const [r, a] of [[-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.5], [0, 1.5]]) {
    const x = t.x + c * r * (wide + 0.75) - s * a * (long * 0.62), z = t.z - s * r * (wide + 0.75) - c * a * (long * 0.62);
    if (Math.abs(x) > lim || Math.abs(z) > lim || (r === 0 && offTank(t, x, z) < 0.5) || around(g.map, x, z).some((b) => b.h > t.y + 0.4 && (b.under ?? -9) < t.y + 1.5 && Math.abs(x - b.x) < b.w + 0.58 && Math.abs(z - b.z) < b.d + 0.58)) continue;
    at = [x, floorAt(g.map, x, z, t.y + 0.4), z];
    break;
  }
  if (e.ride || e.aboard) shift(t, e); else out(g, t, e);
  Object.assign(e, { x: at[0], y: at[1], z: at[2], px: at[0], py: at[1], pz: at[2], vx: 0, vy: 0, vz: 0, nx: undefined });
  g.events.push({ type: 'tank', what: 'out', id: e.id, tank: t.i, x: r2(at[0]), y: r2(at[1]), z: r2(at[2]) });
}
function out(g, t, e) { if (e) e.tank = 0; Object.assign(t, { by: -1, free: g.t, v: 0, plan: null }); }

// ---------- driving ----------
/** What it can't push aside: rock, and anything taller than a car that reaches down to it. */
const solid = (t, b) => b.h > t.y + 0.45 && (b.under ?? -9) < t.y + modelOf(t).high + 0.25;
/** One step, wanting to go along wx, wz (0 to 1). It turns its hull that way, and backs up if that is behind it. */
export function roll(g, t, wx, wz, dt) {
  const { long, wide, fast, field = 1, laden = 1 } = modelOf(t), pace = fast * (field < 1 && g.map.road && !g.map.road(t.x, t.z) ? field : 1) * (t.cargo ? laden : 1);
  if (!fast) return void (t.v = 0);
  const want = Math.min(1, Math.hypot(wx, wz));
  let speed = 0;
  if (want > 0.08) {
    const way = Math.atan2(-wx, -wz), off = turnTo(t.hull, way), back = Math.abs(off) > (t.v < -0.3 ? 1.5 : 2.1), aim = back ? turnTo(t.hull, way + Math.PI) : off;
    t.hull += Math.max(-SWING * dt, Math.min(SWING * dt, aim));
    const [a, b] = lean(g.map, t); // slower uphill
    const up = (back ? 1 : -1) * (a * Math.sin(t.hull) + b * Math.cos(t.hull));
    speed = Math.max(0.35, Math.min(1.15, 1 - up * 0.9)) * want * g.rules.speed * (back ? -BACKWARDS : pace) * Math.max(0, Math.cos(aim)) ** 2;
  }
  t.hull = turnTo(0, t.hull);
  const most = SHOVE * dt * (want > 0.08 ? 1 : 1.6);
  t.v += Math.max(-most, Math.min(most, speed - t.v));
  const s = Math.sin(t.hull), c = Math.cos(t.hull), was = [t.x, t.z];
  t.x -= s * t.v * dt;
  t.z -= c * t.v * dt;
  bump(g, t);
  if (Math.hypot(t.x - was[0], t.z - was[1]) < Math.abs(t.v) * dt * 0.4) t.v *= Math.exp(-3 * dt); // up against something, and pushing
  const floor = bed(g.map, t);
  t.y = floor > t.y ? Math.min(floor, t.y + 3 * dt) : Math.max(floor, t.y - 8 * dt);
}
/** Out of whatever it is in: how far, along x and z. */
function bump(g, t) {
  const { long, wide } = modelOf(t), from = [t.x, t.z], s = Math.sin(t.hull), c = Math.cos(t.hull);
  for (let k = 0; k < 2; k++) for (const a of [long - wide + 0.05, 0, wide - long - 0.05]) { // three circles along it
    const x = t.x - s * a, z = t.z - c * a;
    let px = 0, pz = 0;
    const push = (cx, cz, room) => { const dx = x + px - cx, dz = z + pz - cz, d = Math.hypot(dx, dz); if (d < room && d > 1e-6) { px += (dx / d) * (room - d); pz += (dz / d) * (room - d); } };
    const seen = new Set();
    for (const [i, j] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) for (const b of around(g.map, x + i, z + j)) if (!seen.has(b) && solid(t, b)) { seen.add(b); push(Math.max(b.x - b.w, Math.min(b.x + b.w, x)), Math.max(b.z - b.d, Math.min(b.z + b.d, z)), wide); }
    for (const o of g.tanks) if (o !== t && usable(o)) { const m = modelOf(o); for (const q of [m.long - m.wide, 0, m.wide - m.long]) push(o.x - Math.sin(o.hull) * q, o.z - Math.cos(o.hull) * q, wide + m.wide); }
    t.x += px; t.z += pz;
  }
  const lim = g.map.size - long;
  t.x = Math.max(-lim, Math.min(lim, t.x));
  t.z = Math.max(-lim, Math.min(lim, t.z));
  return [t.x - from[0], t.z - from[1]];
}
/** How the ground under it slopes, from end to end and side to side: how much it rises along x and along z. */
export function lean(map, t) {
  if (!map.height) return [0, 0];
  const s = Math.sin(t.hull), c = Math.cos(t.hull), at = (r, a) => groundAt(map, t.x + c * r - s * a, t.z - s * r - c * a);
  const ahead = (at(0, LONG) - at(0, -LONG)) / (LONG * 2), side = (at(WIDE, 0) - at(-WIDE, 0)) / (WIDE * 2);
  return [-s * ahead + c * side, -c * ahead - s * side];
}
/** How high it stands: over a hump on the hump, over a dip on its two ends. */
const bed = (map, t) => { const mid = floorAt(map, t.x, t.z, t.y + 0.3); if (!map.height) return mid; const s = Math.sin(t.hull) * LONG * 0.8, c = Math.cos(t.hull) * LONG * 0.8; return Math.max(mid, (groundAt(map, t.x - s, t.z - c) + groundAt(map, t.x + s, t.z + c)) / 2); };
/** Put its driver where it is. */
export function carry(t, e) { Object.assign(e, { x: t.x, y: t.y, z: t.z, vx: moving(t)[0], vy: 0, vz: moving(t)[1], hull: t.hull, grounded: true }); }
/** Where its driver looks from: above and behind, nearer if something is in the way. */
export function lookout(map, t, yaw, pitch) {
  const { high, wheel } = modelOf(t), k = high / HIGH, d = heading(yaw, pitch), high2 = map.course ? 1.6 : 0, to = [-d[0] * (7.8 + high2), 2.7 + high2 - d[1] * 5.5, -d[2] * (7.8 + high2)].map((v) => v * (0.35 + 0.65 * k)), far = Math.hypot(...to), at = [t.x, t.y + 2.4 * (wheel ? 0.3 + 0.7 * k : 1), t.z];
  const free = Math.max(1.2, rayWorld(map, ...at, ...to.map((v) => v / far), far) - 0.35);
  return at.map((v, i) => v + (to[i] / far) * Math.min(far, free));
}
/** Down the gunner's sight in Hard Cod: from just over the barrel, in front of the turret. */
export const sight = (t, yaw, pitch) => { const { rise = 1.6, long } = modelOf(t), d = heading(yaw, pitch); return [t.x + d[0] * long * 0.55, t.y + rise + 0.55 + d[1] * long * 0.55, t.z + d[2] * long * 0.55]; };
export const mouth = (t, d) => { const { mouth: m, rise } = modelOf(t); return [t.x + d[0] * m, t.y + rise + d[1] * m, t.z + d[2] * m]; };
/** Change to the other kind of shell. It can't fire until that is loaded. */
export function reload(g, e, ap = !tankOf(g, e)?.ap) {
  const t = tankOf(g, e);
  if (!t || t.ap === ap || !modelOf(t).shell) return null;
  t.ap = ap;
  e.cool = Math.max(e.cool, SWITCH, loadOf(g, t) + 0.5);
  g.events.push({ type: 'load', id: e.id });
  return 'load';
}
/** How far along a line the ground is, or the rock round the arena, for something that nothing else stops. */
export function rayGround(map, x, y, z, d, max) {
  for (let t = 0; t < max; t += 0.4) {
    const p = [x + d[0] * t, y + d[1] * t, z + d[2] * t];
    if (Math.abs(p[0]) > map.size || Math.abs(p[2]) > map.size || p[1] < groundAt(map, p[0], p[2]) - 0.05 || around(map, p[0], p[2]).some((b) => b.rock && Math.abs(p[0] - b.x) < b.w && Math.abs(p[2] - b.z) < b.d)) return t;
  }
  return max;
}
/** Fire at what is in the middle of the driver's view, or at a place. */
export function cannon(g, e, dir, ago = 0, at = null) {
  const t = tankOf(g, e);
  if (!t || e.cool > 0 || !modelOf(t).shell) return null;
  const { mouth: muzzle, rise, weak } = modelOf(t);
  if (!at) {
    const down = g.rules.hard && e.deep, eye = down ? sight(t, e.yaw, e.pitch) : lookout(g.map, t, e.yaw, e.pitch), skip = down ? 1.5 : Math.hypot(eye[0] - t.x, eye[2] - t.z) + 2, from = eye.map((v, i) => v + dir[i] * skip);
    let far = (t.ap ? rayGround(g.map, ...from, dir, 160) : rayWorld(g.map, ...from, ...dir, 160));
    [far] = rayTank(g, ...from, dir, far, e.id);
    for (const o of g.ents) {
      if (o === e || o.dead || o.off || o.tank || allies(g, o, e)) continue;
      const q = [o.x - from[0], o.y + middle(o) - from[1], o.z - from[2]], along = q[0] * dir[0] + q[1] * dir[1] + q[2] * dir[2];
      if (along > 0 && along < far && Math.hypot(...q.map((v, i) => v - dir[i] * along)) < 0.8) far = along;
    }
    at = from.map((v, i) => v + dir[i] * far);
  }
  const top = [t.x, t.y + rise, t.z], to = at.map((v, i) => v - top[i]), len = Math.hypot(...to) || 1, way = to.map((v) => v / len), free = t.ap ? muzzle : rayWorld(g.map, ...top, ...way, muzzle + 0.3) - 0.3, fast = t.ap ? DART : SHELL;
  const from = top.map((v, i) => v + way[i] * Math.max(0.2, Math.min(muzzle, free)));
  e.cool = loadOf(g, t);
  e.loud = g.t;
  const s = { id: ++g.shotId, ago, by: e.id, x: from[0], y: from[1], z: from[2], vx: way[0] * fast, vy: way[1] * fast, vz: way[2] * fast, life: t.ap ? 2 : 2.8, spin: 0, ...(t.ap ? { dart: true } : { rocket: true, tank: true }), ...(weak ? { weak } : {}) };
  g.shots.push(s);
  g.events.push({ type: 'shot', id: e.id, shot: { ...s } });
  return 'fire';
}
/** Whoever is nearest the middle of the driver's view, like `target` for somebody on foot: how far off, and how big they look. */
export function sighted(g, e, cone) {
  const t = tankOf(g, e), eye = lookout(g.map, t, e.yaw, e.pitch);
  let best = null;
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.shield > 0 || allies(g, o, e)) continue;
    const d = [o.x - eye[0], o.y + (o.tank ? 1.1 : middle(o)) - eye[1], o.z - eye[2]], dist = Math.hypot(...d), wide = o.tank ? 1.5 : 0.8;
    const yaw = turnTo(e.yaw, Math.atan2(-d[0], -d[2])), pitch = Math.asin(d[1] / dist) - e.pitch, off = Math.hypot(yaw, pitch);
    if (off < cone + wide / dist && (!best || off < best.off) && offTank(t, o.x, o.z) > 3 && sees(g.map, { x: t.x, y: t.y + (modelOf(t).rise ?? 1.6) - EYE, z: t.z }, o)) best = { id: o.id, yaw, pitch, off, dist, size: Math.atan(wide / dist) };
  }
  return best;
}
/** What the driver's controls do for one step. */
export function drive(g, e, input, dt, told) {
  const t = tankOf(g, e), [fx, , fz] = heading(input.yaw);
  Object.assign(e, { yaw: input.yaw, pitch: input.pitch, deep: !!input.deep });
  if (g.rally) race(g, t, { steer: -input.x, gas: input.z, hand: !!input.jump, nitro: !!(input.fire || input.slide), again: !!input.load }, dt, bump);
  else roll(g, t, fx * input.z - fz * input.x, fz * input.z + fx * input.x, dt);
  carry(t, e);
  if (input.load && reload(g, e)) told('load', { ap: t.ap });
  if (input.fire && cannon(g, e, heading(e.yaw, e.pitch))) told('fire');
  if (input.grab) { if (!g.guest) { if (g.rally) trade(g, e); else leave(g, e); } told('grab'); }
}

// ---------- what it does to others, and they to it ----------
const BULLETS = new Set(['shot', 'smg', 'mini', 'mg', 'shell', 'garand', 'tommy', 'karbine', 'mp']);
/** Something has hit it. amount: how many shots, bites or pellets, or how much of the blast. */
export function dent(g, t, by, how, amount = 1) {
  if (g.guest || !usable(t) || ours(g, t, by) || (six(g) && g.ents[by]?.team)) return;
  if (g.rally && g.t < (t.safe ?? 0)) return;
  const driver = g.ents[t.by];
  const was = t.hp;
  t.hp -= amount * (DENT[how] ?? 0.2) * (BULLETS.has(how) ? modelOf(t).soft ?? 1 : 1) * g.rules.damage;
  if (g.range && by === 0) g.events.push({ type: 'dent', id: 0, tank: t.i, amount: was - Math.max(0, t.hp), left: Math.max(0, t.hp) });
  t.hurt = g.t;
  if (g.rally) { const from = g.tanks[g.ents[by]?.team]; if (from && from !== t) fuel(g, from, (was - Math.max(0, t.hp)) * 0.028); if (t.hp <= 0) spinOut(g, t, by); return; }
  for (const e of [driver, g.ents[t.gun]]) if (e?.bot && !e.aim) e.aim = { id: by, wait: 0.6 };
  if (t.hp > 0) return;
  Object.assign(t, { hp: 0, wait: six(g) ? Infinity : g.range ? FRESH : g.rules.mode === 'dinner' ? SOON : t.homes && !t.home ? Infinity : BACK });
  const gunner = g.ents[t.gun], riders = (t.crew ?? []).map((i) => g.ents[i]).filter(Boolean);
  for (const e of riders) { shift(t, e); e.shield = 0; }
  if (driver) { driver.tank = 0; driver.shield = 0; }
  if (gunner) { gunner.ride = 0; gunner.shield = 0; t.gun = -1; }
  out(g, t, driver);
  g.events.push({ type: 'tank', what: 'down', id: by, tank: t.i, x: r2(t.x), y: r2(t.y), z: r2(t.z) });
  for (const e of [driver, gunner, ...riders]) if (e) wound(g, e, by, 99, Math.atan2(e.x - g.ents[by].x, e.z - g.ents[by].z), how, { tank: true });
  (g.bangs ??= []).push({ by, x: t.x, y: t.y + 1, z: t.z });
}
/** A blast near one. reach: how far it goes. sparing: not what stands still. */
export function rock(g, n, how, reach, weak = 1, sparing = false) {
  for (const t of g.tanks) {
    if (!usable(t) || (sparing && !modelOf(t).fast) || Math.abs(n.y - t.y - 1) > reach + 1) continue;
    const d = offTank(t, n.x, n.z), up = Math.max(0, n.y - t.y - modelOf(t).high, t.y - n.y), off = Math.hypot(d, up);
    if (off < reach * 0.9) dent(g, t, n.by, how, weak * (off < 0.8 ? 1 : 0.6 * (1 - off / reach)));
  }
}
/** On the host, each step: the drivers who are elsewhere, what is run over, and wrecks. */
export function runTanks(g, dt) {
  for (const t of g.tanks) {
    if (t.wait > 0) {
      if (t.first) t.wait = Math.max(1e-6, (g.head ?? 0) + lands(t) - g.t); else t.wait -= dt;
      if (t.wait > 1e-6 || !t.home) continue;
      if (bySea(g, t)) { begin(g, t); Object.assign(t, { first: false, ashore: g.t }); } // the ramp is down
      else if (g.ents.some((e) => !e.off && !e.dead && Math.hypot(e.x - t.home[0], e.z - t.home[1]) < 4)) t.wait = 1; else { fresh(g, t); g.events.push({ type: 'tank', what: 'back', id: 0, tank: t.i }); }
      continue;
    }
    let e = g.ents[t.by];
    if (e && (e.dead || e.off || e.tank !== t.i + 1)) out(g, t, e.tank === t.i + 1 ? e : null);
    const up = g.ents[t.gun];
    if (up && (up.dead || up.off || up.ride !== t.i + 1)) { t.gun = -1; if (up.ride === t.i + 1) up.ride = 0; }
    else if (up?.bot && t.by < 0 && modelOf(t).wheel && g.t - t.free > 1.5) board(g, up, t); // nobody at the wheel
    if (t.crew) {
      t.crew.forEach((id, n) => { const o = g.ents[id]; if (id >= 0 && (!o || o.dead || o.off || o.aboard !== t.i + 1)) { t.crew[n] = -1; if (o?.aboard === t.i + 1) o.aboard = 0; } });
      const next = t.by < 0 && t.gun < 0 && g.t - t.free > 1.5 && g.ents[t.crew.find((id) => g.ents[id]?.bot)];
      if (next) board(g, next, t);
    }
    const settled = () => { if (t.gun >= 0) seat(t, g.ents[t.gun]); for (const id of t.crew ?? []) if (id >= 0) perch(t, g.ents[id]); };
    if (t.by < 0) {
      t.y = Math.max(bed(g.map, t), t.y - 8 * dt);
      if (crewOf(g, t).length) { settled(); continue; }
      if (!t.cargo && t.home && g.t - t.free > LEFT && Math.hypot(t.x - t.home[0], t.z - t.home[1]) > 6 && !g.ents.some((o) => !o.off && !o.dead && Math.hypot(o.x - t.x, o.z - t.z) < 14)) fresh(g, t);
      continue;
    }
    e = g.ents[t.by]; // somebody may have slid over to the wheel just now
    if (e.remote) Object.assign(t, { x: e.x, y: e.y, z: e.z, hull: e.hull ?? t.hull, v: -e.vx * Math.sin(e.hull ?? t.hull) - e.vz * Math.cos(e.hull ?? t.hull), ...(g.rally ? { u: -e.vx * Math.cos(e.hull ?? t.hull) + e.vz * Math.sin(e.hull ?? t.hull) } : {}) });
    crush(g, t, e, dt);
    settled();
  }
}
function crush(g, t, e, dt) {
  t.crunch = Math.max(0, t.crunch - dt);
  const s = Math.sin(t.hull), c = Math.cos(t.hull), way = Math.sign(t.v), fast = Math.abs(t.v);
  if (fast > 2) for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.tank || o.ride || o.aboard || o.shield > 0 || Math.abs(o.y - t.y) > 1.5 || (!g.rules.friendly && allies(g, o, e)) || offTank(t, o.x, o.z) > 0.62) continue;
    if (local(t, o.x, o.z)[1] * way < modelOf(t).long * 0.4) continue; // beside it or behind
    g.events.push({ type: 'splat', x: r2(o.x), y: r2(o.y + 0.6), z: r2(o.z), id: o.id, by: e.id, shot: -1, hurt: true });
    wound(g, o, e.id, 99, Math.atan2(-s * way, -c * way), 'squash');
  }
  for (const k of kegs(g)) if (Math.abs(k.y - t.y) < 1.5 && offTank(t, k.x, k.z) < 0.7 && fast > 1) hurtKeg(g, k, e.id, 9);
  if (!g.rules.dig || t.crunch > 0 || fast < 1) return;
  for (const r of [0, -0.95, 0.95]) { // cars, crates, fences, hedges, trees and thin posts give way
    const { long, high } = modelOf(t), x = t.x - s * way * (long + 0.35) + c * r, z = t.z - c * way * (long + 0.35) - s * r;
    const b = around(g.map, x, z).find((q) => !q.rock && !q.trap && Math.abs(x - q.x) < q.w + 0.1 && Math.abs(z - q.z) < q.d + 0.1 && q.h > t.y + 0.45 && (q.under ?? -9) < t.y + high && (q.h < t.y + 2.4 || q.leaf || q.bark || (q.w < 0.6 && q.d < 0.6)));
    if (!b) continue;
    t.crunch = 0.16;
    const at = [x, Math.max(t.y + 0.7, (b.under ?? -9) + 0.2), z].map(r2);
    g.events.push({ type: 'chip', id: e.id, x: at[0], y: at[1], z: at[2] });
    g.blame = t.by >= 0 ? t.by : g.blame;
    blow(g, ...at, false, CHUNK);
    break;
  }
}

// ---------- bots at the wheel ----------
// They keep to the streets: a net of crossings, `roads` metres apart, and the stretches between them that are wide enough.
const nets = new WeakMap();
function netOf(map) {
  const whole = map.whole ?? map;
  if (!nets.has(whole)) {
    const w = whole.roads ?? 34, n = Math.floor((whole.size - 8) / w), nodes = [], links = [];
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { nodes.push([i * w, j * w]); links.push([]); }
    const tall = (x, z) => { if (whole.front && Math.hypot(...slopeAt(whole, x, z)) > 0.75) return true; for (const [i, j] of [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (around(whole, x + i, z + j).some((b) => solid({ y: groundAt(whole, x, z) }, b) && (b.rock || (b.h > groundAt(whole, x, z) + 2.4 && !b.leaf && !b.bark) || b.trap || b.under !== undefined) && Math.abs(x - b.x) < b.w + WIDE + 0.15 && Math.abs(z - b.z) < b.d + WIDE + 0.15)) return true; return false; };
    const m = n * 2 + 1;
    nodes.forEach(([x, z], k) => { for (const [i, j] of [[1, 0], [0, 1]]) {
      const o = k + i + j * m;
      if ((i && (k % m) === m - 1) || !nodes[o]) continue;
      const side = [0, 1.6, -1.6, 2.6, -2.6].find((q) => { for (let a = 0; a <= w; a++) if (tall(x + i * a + j * q, z + j * a + i * q)) return false; return true; });
      if (side !== undefined) { links[k].push([o, side]); links[o].push([k, side]); }
    } });
    nets.set(whole, { nodes, links });
  }
  return nets.get(whole);
}
export const streets = netOf;
const nearest = (net, x, z) => { let best = 0, least = Infinity; net.nodes.forEach(([a, b], k) => { const d = Math.hypot(a - x, b - z); if (net.links[k].length && d < least) [least, best] = [d, k]; }); return best; };
/** The next crossing on the way from one to another. */
function towards(net, from, to) {
  if (from === to) return null;
  const back = new Map([[to, null]]), queue = [to];
  while (queue.length) { const k = queue.shift(); for (const [o] of net.links[k]) if (!back.has(o)) { back.set(o, k); if (o === from) return k; queue.push(o); } }
  return null;
}
/** A free one that a bot might fetch. */
export function spare(g, e) {
  if (!g.tanks.length || six(g) || e.tank || e.ride || e.aboard || e.only !== undefined || carrying(g, e) || sheltering(g, e)) return null;
  const fetched = (q) => { const o = g.ents[q.fetch]; return o && o !== e && !o.dead && !o.off && !o.tank && !o.ride && !o.aboard && q.asked > g.t - 2; }; // somebody is on their way
  const t = g.tanks.find((q) => usable(q) && q.by < 0 && q.gun < 0 && (q.side === undefined || (q.side === e.team && q.homes[g.line])) && !(q.crew?.some((i) => i >= 0)) && g.t - q.free > (q.homes ? 2 : g.haul ? 5 : HOLDOFF) && Math.hypot(q.x - e.x, q.z - e.z) < (q.homes && modelOf(q).fast ? 16 : q.homes && modelOf(q).top ? 48 : 34) && (!q.homes || !fetched(q)));
  if (!t || fetched(t)) return null;
  Object.assign(t, { fetch: e.id, asked: g.t });
  return t;
}
export function botDrive(g, e, dt, random) {
  if (g.rally) { const q = tankOf(g, e); race(g, q, rallyBot(g, e, q), dt, bump); carry(q, e); e.yaw = q.hull; return; }
  const t = tankOf(g, e), { fast, shell, rise = 1.6 } = modelOf(t), L = e.level ?? g.level, net = netOf(g.map), p = (t.plan ??= { at: nearest(net, t.x, t.z + (g.map.front?.craft && t.z < -60 ? 15 : 0)), to: -1, side: 0, look: 0, stuck: [t.x, t.z, g.t], back: 0 });
  if ((p.look -= dt) <= 0) {
    p.look = 0.4 + random() * 0.3;
    let best = null, near = (g.rules.dark ? 42 : 58) + (fast ? 0 : 30);
    for (const o of g.ents) {
      if (o === e || o.dead || o.off || o.shield > 0 || allies(g, o, e)) continue;
      const d = Math.hypot(o.x - t.x, o.z - t.z) - (o.tank ? 15 : 0) - (e.aim?.id === o.id ? 5 : 0);
      if (d < near && sees(g.map, { x: t.x, y: t.y + rise - EYE, z: t.z }, o)) [near, best] = [d, o];
    }
    if (!best) e.aim = null; else if (e.aim?.id !== best.id) e.aim = { id: best.id, wait: L.reaction + 0.5 + random() * 0.6 };
  }
  // The way: from crossing to crossing, to a sector that isn't ours, or to where the others are.
  const plan = g.haul ? haulDrive(g, e, t) : null;
  const [ax, az] = net.nodes[p.at], there = Math.hypot(ax - t.x, az - t.z);
  if (p.to < 0 && there < 5) {
    const far = (q) => Math.hypot(q.x - t.x, q.z - t.z), goals = plan ? [plan] : g.sectors.length ? g.sectors.filter((s, i) => (front(g) ? open(g, i) && (e.team || s.own) : s.own !== e.team)) : g.ents.filter((o) => o !== e && !o.dead && !o.off && !allies(g, o, e)), goal = goals.sort((a, b) => far(a) - far(b))[0];
    const next = goal ? towards(net, p.at, nearest(net, goal.x, goal.z)) : null, ways = net.links[p.at].map(([k]) => k), others = ways.filter((k) => k !== p.from);
    p.to = next ?? (others.length ? others : ways)[Math.floor(random() * (others.length || ways.length))] ?? p.at;
    p.side = net.links[p.at].find(([k]) => k === p.to)?.[1] ?? 0;
  }
  if (!fast) { carry(t, e); return aimAnd(); }
  let wx, wz;
  const left = plan ? Math.hypot(plan.x - t.x, plan.z - t.z) : Infinity, straight = left < 34 && open2(g, t, plan); // the last of the way, if nothing is in it
  if (plan?.hold) { p.stuck = [t.x, t.z, g.t]; p.to = -1; p.at = nearest(net, t.x, t.z); roll(g, t, 0, 0, dt); carry(t, e); return aimAnd(); }
  if (straight) { [wx, wz] = [plan.x - t.x, plan.z - t.z]; p.to = -1; p.at = nearest(net, t.x, t.z); } else if (p.to < 0) [wx, wz] = [ax - t.x, az - t.z]; else {
    const [bx, bz] = net.nodes[p.to], len = Math.hypot(bx - ax, bz - az) || 1, u = [(bx - ax) / len, (bz - az) / len], along = (t.x - ax) * u[0] + (t.z - az) * u[1];
    if (along > len - 3) [p.from, p.at, p.to] = [p.at, p.to, -1];
    const a = Math.min(len + 1, along + Math.max(6, t.v * 0.55)); // for a point a little further along the street
    [wx, wz] = [ax + u[0] * a + Math.abs(u[1]) * p.side - t.x, az + u[1] * a + Math.abs(u[0]) * p.side - t.z];
  }
  const foe = e.aim && g.ents[e.aim.id], len = Math.hypot(wx, wz) || 1, d = foe ? Math.hypot(foe.x - t.x, foe.z - t.z) : 0;
  let pace = plan ? (straight ? Math.min(0.95, 0.12 + Math.max(0, left - plan.near) / 16) : 0.95) : foe && d > 14 ? 0.35 : 0.75;
  if (g.t < p.back) { [wx, wz] = [Math.sin(t.hull), Math.cos(t.hull)].map((v) => v * len); pace = 0.8; }
  if (Math.hypot(t.x - p.stuck[0], t.z - p.stuck[1]) > 1) p.stuck = [t.x, t.z, g.t];
  else if (g.t - p.stuck[2] > 3) { Object.assign(p, { stuck: [t.x, t.z, g.t], back: g.t + 1.3, to: -1, at: random() < 0.5 && p.from >= 0 ? p.from : nearest(net, t.x, t.z) }); }
  roll(g, t, (wx / len) * pace, (wz / len) * pace, dt);
  carry(t, e);
  aimAnd();
  // The gun.
  function aimAnd() {
  const foe = e.aim && g.ents[e.aim.id], d = foe ? Math.hypot(foe.x - t.x, foe.z - t.z) : 0;
  let want = t.hull;
  if (foe && !foe.dead && shell) {
    e.aim.wait -= dt;
    if (!!foe.tank !== t.ap && e.cool <= 0 && e.aim.wait <= 0) reload(g, e, !!foe.tank);
    const quick = t.ap ? DART : SHELL, at = [foe.x, foe.y + (foe.tank ? 1.1 : 0.45), foe.z], q = [at[0] - t.x, at[1] - t.y - rise, at[2] - t.z];
    want = Math.atan2(-q[0], -q[2]);
    e.pitch = Math.atan2(q[1], d);
    if (e.aim.wait <= 0 && e.cool <= 0 && d > 5 && Math.abs(turnTo(e.yaw, want)) < 0.06 && !(foe.shield > 0) && sees(g.map, { x: t.x, y: t.y + rise - EYE, z: t.z }, foe)) {
      const miss = () => (random() + random() - 1) * L.error * d * 0.9;
      cannon(g, e, null, 0, [at[0] + foe.vx * (d / quick) * L.lead + miss(), at[1] + miss() * 0.3, at[2] + foe.vz * (d / quick) * L.lead + miss()]);
      e.cool = loadOf(g, t) + 0.6 + random() * 1.2; // slower than a person could
    }
  }
  const most = Math.min(L.turn, 2.2) * dt;
  e.yaw += Math.max(-most, Math.min(most, turnTo(e.yaw, want)));
  }
}
/** Is the ground clear for it from here to there? */
function open2(g, t, to) {
  const dx = to.x - t.x, dz = to.z - t.z, d = Math.hypot(dx, dz) || 1, { wide } = modelOf(t);
  for (let a = 1.5; a < d; a += 1.5) for (const s of [-1, 1]) { const x = t.x + (dx * a - dz * s * wide) / d, z = t.z + (dz * a + dx * s * wide) / d; if (around(g.map, x, z).some((b) => solid({ ...t, y: groundAt(g.map, x, z) }, b) && Math.abs(x - b.x) < b.w + 0.3 && Math.abs(z - b.z) < b.d + 0.3)) return false; }
  return true;
}
/** A bot along for the ride: shoots at whoever it can see on its side, with what it has. */
export function botAlong(g, e, dt, random) {
  const t = liftOf(g, e), L = e.level ?? g.level, n = seatOf(t, e);
  perch(t, e);
  if (waiting(g)) return;
  if ((e.think -= dt) <= 0) {
    e.think = 0.35 + random() * 0.3;
    let best = null, near = g.rules.dark ? 34 : 48;
    for (const o of g.ents) {
      if (o === e || o.dead || o.off || o.tank || o.shield > 0 || allies(g, o, e)) continue;
      const d = Math.hypot(o.x - e.x, o.z - e.z) - (e.aim?.id === o.id ? 5 : 0);
      if (d < near && outside(t, n, Math.atan2(e.x - o.x, e.z - o.z)) && sees(g.map, e, o)) [near, best] = [d, o];
    }
    if (!best) e.aim = null; else if (e.aim?.id !== best.id) e.aim = { id: best.id, wait: L.reaction + random() * 0.4 };
    if (!ready(g, e, e.w)) e.w = 0;
    if (!g.haul && !g.rally && !e.aim && Math.abs(t.v) < 0.5 && random() < 0.15) return void leave(g, e); // it isn't going anywhere
  }
  const foe = e.aim && g.ents[e.aim.id];
  if (!foe || foe.dead || foe.tank) { e.yaw += turnTo(e.yaw, t.hull - (Math.sign(SEATS[t.kind].at[Math.max(0, n)][0]) * Math.PI) / 2) * Math.min(1, dt * 3); e.pitch *= 0.95; return; }
  const d = Math.hypot(foe.x - e.x, foe.z - e.z), wob = L.error * 1.15, want = Math.atan2(e.x - foe.x - foe.vx * (d / 330) * L.lead, e.z - foe.z - foe.vz * (d / 330) * L.lead) + Math.sin(g.t * 3.3 + e.id) * wob, most = L.turn * dt, off = turnTo(e.yaw, want);
  e.yaw += Math.max(-most, Math.min(most, off));
  e.pitch = Math.atan2(foe.y + middle(foe) - e.y - EYE, d) + Math.sin(g.t * 2.3 + e.id * 2) * wob * 0.5;
  if ((e.aim.wait -= dt) <= 0 && Math.abs(off) < 0.1 && e.w !== 2 && outside(t, n, e.yaw) && (g.t + e.id * 0.37) % 1.3 < 0.8) { e.deep = false; fire(g, e, heading(e.yaw, e.pitch)); }
}
/** A bot at the machine gun: whoever is nearest and not inside something, in bursts. One dug in on three legs hardly stops: it goes from one
 *  to the next, and when nobody shows, it rakes the place where somebody went to ground. */
export function botGun(g, e, dt, random) {
  const t = rideOf(g, e), L = e.level ?? g.level;
  seat(t, e);
  if (waiting(g)) return;
  const nest = !modelOf(t).wheel, warm = nest && g.t - (t.shot ?? -99) < 3;
  if ((e.think -= dt) <= 0) {
    e.think = nest ? 0.2 + random() * 0.15 : 0.35 + random() * 0.3;
    let best = null, near = (g.rules.dark ? 34 : 48) + (modelOf(t).wheel ? 0 : 36);
    for (const o of g.ents) {
      if (o === e || o.dead || o.off || o.tank || o.shield > 0 || allies(g, o, e)) continue;
      const d = Math.hypot(o.x - e.x, o.z - e.z) - (e.aim?.id === o.id ? 5 : 0);
      if (d < near && sees(g.map, e, o)) [near, best] = [d, o];
    }
    if (!best) e.aim = null; else if (e.aim?.id !== best.id) e.aim = { id: best.id, wait: (L.reaction + random() * 0.4) * (warm ? 0.35 : 1) };
    if (best) e.rake = null; else if (nest) e.rake = hiding(g, e, near);
  }
  const foe = e.aim && g.ents[e.aim.id];
  if (!foe && t.homes && !t.homes[g.line] && random() < dt * 0.3) return void leave(g, e); // the fighting has moved on
  if (!foe && e.rake) { // to and fro over it, low
    const [x, y, z] = e.rake, off = turnTo(e.yaw, Math.atan2(-(x - e.x), -(z - e.z)) + Math.sin(g.t * 2.2 + e.id) * 0.06), most = L.turn * 0.6 * dt;
    e.yaw += Math.max(-most, Math.min(most, off));
    e.pitch = Math.atan2(y - e.y - EYE, Math.hypot(x - e.x, z - e.z));
    if (Math.abs(off) < 0.12 && (g.t + e.id * 0.37) % 1.6 < 0.7) roofGun(g, e, heading(e.yaw, e.pitch));
    return;
  }
  if (!foe || foe.dead || foe.tank) return;
  const d = Math.hypot(foe.x - e.x, foe.z - e.z), lead = (d / (nest ? 850 : 80)) * L.lead, wob = L.error * (nest ? 0.65 : 1.1); // on three legs it hardly moves
  const want = Math.atan2(-(foe.x + foe.vx * lead - e.x), -(foe.z + foe.vz * lead - e.z)) + Math.sin(g.t * 3.1 + e.id) * wob, most = L.turn * dt, off = turnTo(e.yaw, want);
  e.yaw += Math.max(-most, Math.min(most, off));
  e.pitch = Math.atan2(foe.y + middle(foe) - e.y - EYE, d) + Math.sin(g.t * 2.3 + e.id * 2) * wob * 0.5;
  if ((e.aim.wait -= dt) <= 0 && Math.abs(off) < 0.1 && (g.t + e.id * 0.37) % 1.3 < (nest ? 1 : 0.8)) roofGun(g, e, heading(e.yaw, e.pitch));
}
/** Where the nearest of those who are out of sight went to ground, in front of a gun: [x, y, z], or null. */
function hiding(g, e, near) {
  let best = null;
  const [fx, , fz] = heading(rideOf(g, e).hull);
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.tank || o.boat || o.chute || o.shield > 0 || allies(g, o, e)) continue;
    const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz);
    if (d < near && d > 8 && (dx * fx + dz * fz) / d > 0.4) [near, best] = [d, [o.x, o.y + 0.9, o.z]];
  }
  return best;
}
/** Where a dart will go in and out of things on a line, nearest first: [how far, ...]. Things that touch count as one. */
export function pierces(map, [x, y, z], d, far) {
  const seen = new Set(), spans = [];
  for (let a = 0; a <= far; a += 0.5) for (const b of around(map, x + d[0] * a, z + d[2] * a)) {
    if (seen.has(b) || b.rock) continue;
    seen.add(b);
    let from = 0, to = far;
    for (const [o, w, low, high] of [[x, d[0], b.x - b.w, b.x + b.w], [y, d[1], b.under ?? groundAt(map, b.x, b.z) - 1, b.h], [z, d[2], b.z - b.d, b.z + b.d]]) {
      if (Math.abs(w) < 1e-9) { if (o < low || o > high) to = -1; continue; }
      const [p, q] = [(low - o) / w, (high - o) / w];
      from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q));
    }
    if (to > from && to > 0.01) spans.push([from, to]);
  }
  spans.sort((p, q) => p[0] - q[0]);
  const all = [];
  for (const s of spans) if (all.length && s[0] < all.at(-1)[1] + 0.25) all.at(-1)[1] = Math.max(all.at(-1)[1], s[1]); else all.push(s);
  return all.flat().filter((v) => v > 0.05 && v < far - 0.05);
}
/** On the test range: somebody who drives round and round, `far` metres from home. */
export function circle(g, e, i, far, dt) {
  const t = g.tanks[i];
  if (!t) return;
  if (!e.tank) { if (usable(t) && t.by < 0) { Object.assign(t, { x: t.home[0] + far, z: t.home[1], hull: 0, v: 0 }); sit(g, t, e); } return; }
  const dx = t.x - t.home[0], dz = t.z - t.home[1], d = Math.hypot(dx, dz) || 1, pull = (far - d) * 0.25;
  roll(g, t, ((dz + dx * pull) / d) * 0.6, ((-dx + dz * pull) / d) * 0.6, dt);
  carry(t, e);
  e.yaw = t.hull;
}
/** Which way to jump out of the way of one: [x, z], or null. */
export function dodge(g, e) {
  for (const t of g.tanks) {
    if (t.by < 0 || Math.abs(t.v) < 1.5 || Math.abs(e.y - t.y) > 1.5 || allies(g, g.ents[t.by], e)) continue;
    const [r, a] = local(t, e.x, e.z), ahead = a * Math.sign(t.v);
    if (ahead < 0 || ahead > 10 || Math.abs(r) > modelOf(t).wide + 1.2) continue;
    const k = r < 0 ? -1 : 1;
    return [Math.cos(t.hull) * k, -Math.sin(t.hull) * k];
  }
  return null;
}
/** For somebody on foot: pushed out of the side of any they are in, and what they stand on if they are on top. */
export function beside(g, e) {
  let top = -Infinity;
  for (const t of g.tanks) {
    const { wide, long, high } = modelOf(t);
    if (!usable(t) || e.y > t.y + high + 3) continue;
    const [r, a] = local(t, e.x, e.z), room = 0.5, over = [wide + room - Math.abs(r), long + room - Math.abs(a)];
    if (over[0] <= 0 || over[1] <= 0) continue;
    if (e.y > t.y + high - 0.35) { top = Math.max(top, t.y + high); continue; }
    if (e.y < t.y - 1.5) continue;
    const s = Math.sin(t.hull), c = Math.cos(t.hull);
    if (over[0] < over[1]) { const k = (r < 0 ? -1 : 1) * over[0]; e.x += c * k; e.z -= s * k; } else { const k = (a < 0 ? -1 : 1) * over[1]; e.x -= s * k; e.z -= c * k; }
  }
  return top;
}
