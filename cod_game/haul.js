// The Haul. Crates of fish come down on the farms, too heavy to swim with. Stop a codvee or a half-track beside one to load it, drive it to one of your own
// two depots, and it counts. Wreck whoever has one and it lies in the road for anybody. So both teams are the convoy and the ambush, and change places all the
// time. Towards the end one worth two comes down in the middle. Rules and bots' plans only: main.js draws it.
import { floorAt } from './dig.js';
import { modelOf, usable } from './tank.js';

export const NOTICE = 12, LOADING = 6, NEAR = 6.5, DROP = 7.5, FALLS = 7; // seconds from hearing of one until it lands, and to load it alone, how near to stop, how near a depot, and how long it is in the sky
const NEXT = 4, LONELY = 50, CREEP = 1.5; // seconds until the next after one is home, how long one lies in the road before it is taken back, and the speed that counts as standing still
export const hauling = (g) => !!g.haul;
/** loads: each is waited for until `due`, then lies there (on: -1), or is on vehicle number `on`. worth: what it counts. */
export const newHaul = () => ({ loads: [], n: 0, big: false });
/** Somebody's own two depots. */
export const depotsOf = (map, team) => map.haul.depots.map(([x, z]) => (team ? [-x, -z] : [x, z]));
/** Everywhere one can come down. */
export const sitesOf = (map) => map.haul.sites.flatMap(([x, z]) => [[x, z], [-x, -z]]);
/** What a vehicle has on it. */
export const cargoOf = (g, t) => g.haul?.loads.find((s) => s.on === t.i) ?? null;
export const falling = (g, s) => { const left = s.due - g.t; return left > 0 && left < FALLS ? left / FALLS : 0; };
const down = (g, s) => s.on < 0 && g.t >= s.due;
const aboardOf = (g, t) => [t.by, t.gun, ...(t.crew ?? [])].map((i) => g.ents[i]).filter(Boolean);
/** Whose it is: the side of whoever is in it, or -1. */
export const sideOf = (g, t) => aboardOf(g, t)[0]?.team ?? -1;
const away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const say = (g, what, s, more = {}) => g.events.push({ type: 'haul', what, id: -1, load: s.i, x: s.x, z: s.z, ...more });
/** Where the next comes down: not where one is, and on the other half from the one that is out, so that neither team is always nearer. */
function put(g, s, random, at) {
  const others = g.haul.loads.filter((o) => o !== s), free = sitesOf(g.map).filter(([x, z]) => others.every((o) => Math.hypot(o.x - x, o.z - z) > 30) && Math.hypot((s.sx ?? 999) - x, (s.sz ?? 999) - z) > 5), lean = others.reduce((n, o) => n + Math.sign(o.sz ?? 0), 0), fair = free.filter(([, z]) => z * lean <= 0), from = fair.length ? fair : free;
  const [x, z] = at ?? from[Math.floor(random() * from.length)] ?? sitesOf(g.map)[0];
  Object.assign(s, { x, z, sx: x, sz: z, y: floorAt(g.map, x, z, 60), due: g.t + NOTICE, on: -1, work: 0, by: -1, since: g.t + NOTICE, told: false });
  say(g, 'soon', s, { worth: s.worth });
}
export function runHaul(g, dt, { random, win }) {
  const h = g.haul;
  if (g.guest) return;
  if (!h.loads.length) for (const i of [0, 1]) { const s = { i, worth: 1 }; h.loads.push(s); put(g, s, random, i ? [-h.loads[0].x, -h.loads[0].z] : undefined); }
  const late = (g.rules.time && g.t > g.rules.time * 40) || Math.max(...g.teams) >= g.rules.caps - 2;
  if (!h.big && late && g.rules.caps > 2) { h.big = true; const s = { i: 2, worth: 2 }; h.loads.push(s); put(g, s, random, g.map.haul.middle); }
  for (const s of h.loads) {
    if (g.t < s.due) continue;
    if (!s.told) { s.told = true; say(g, 'down', s); }
    if (s.on >= 0) {
      const t = g.tanks[s.on], team = sideOf(g, t);
      if (!usable(t)) { Object.assign(s, { on: -1, work: 0, by: -1, since: g.t }); t.cargo = 0; s.y = floorAt(g.map, s.x, s.z, s.y + 1); say(g, 'spilt', s); continue; } // it lies where that was wrecked
      Object.assign(s, { x: t.x, y: t.y, z: t.z });
      if (team < 0 || !depotsOf(g.map, team).some(([x, z]) => Math.hypot(x - t.x, z - t.z) < DROP)) continue;
      const crew = aboardOf(g, t);
      g.teams[team] += s.worth;
      for (const e of crew) e.score += 3 * s.worth;
      t.cargo = 0;
      say(g, 'home', s, { team, worth: s.worth, ids: crew.map((e) => e.id) });
      if (g.teams[team] >= g.rules.caps) return win([...crew].sort((a, b) => b.score - a.score)[0]);
      if (s.worth > 1) { h.loads.splice(h.loads.indexOf(s), 1); return; }
      put(g, s, random);
      s.due = s.since = g.t + NOTICE + NEXT;
      continue;
    }
    s.y = floorAt(g.map, s.x, s.z, s.y + 0.5);
    const by = g.tanks.filter((t) => usable(t) && carries(t) && !t.cargo && t.by >= 0 && Math.abs(t.v) < CREEP && away(t, s) < NEAR && Math.abs(t.y - s.y) < 3), sides = new Set(by.map((t) => sideOf(g, t)));
    if (sides.size !== 1) { if (!by.length) { s.work = Math.max(0, s.work - dt * 0.5); if (!s.work) s.by = -1; if (g.t - s.since > LONELY && (s.x !== s.sx || s.z !== s.sz)) { say(g, 'gone', s); put(g, s, random, s.worth > 1 ? g.map.haul.middle : undefined); } } continue; } // nobody at it, or both
    const [team] = sides, t = by.sort((a, b) => away(a, s) - away(b, s))[0], hands = g.ents.filter((e) => !e.dead && !e.off && e.team === team && away(e, s) < NEAR).length;
    if (s.by !== team) { s.by = team; s.work = 0; say(g, 'load', s, { team }); }
    s.since = g.t;
    if ((s.work += dt * Math.min(2.4, 1 + 0.35 * (hands - 1))) < LOADING) continue;
    Object.assign(s, { on: t.i, work: 0 });
    t.cargo = s.i + 1;
    for (const e of aboardOf(g, t)) e.score += 1;
    say(g, 'taken', s, { team, ids: aboardOf(g, t).map((e) => e.id) });
  }
}
/** Can this kind take a crate? Not a tank. */
export const carries = (t) => !!modelOf(t).seats;

// ---------- bots ----------
const near = (list, t) => list.map(([x, z]) => [x, z, Math.hypot(x - t.x, z - t.z)]).sort((a, b) => a[2] - b[2])[0];
/** Where a bot at the wheel goes: { x, z, hold: stand still, near: how near is near enough }. */
export function haulDrive(g, e, t) {
  const mine = cargoOf(g, t), loads = g.haul.loads, full = () => aboardOf(g, t).length > 1 + modelOf(t).seats;
  if (mine) { const [x, z] = near(depotsOf(g.map, e.team), t); return { x, z, near: 3 }; }
  const held = (team) => loads.filter((s) => s.on >= 0 && (sideOf(g, g.tanks[s.on]) === e.team) === team);
  if (!carries(t)) { // a tank: after whoever has one of theirs, or to where one lies
    const s = [...held(false), ...loads.filter((q) => q.on < 0)].sort((a, b) => away(a, t) - away(b, t))[0];
    return s ? { x: s.x, z: s.z, near: 14, hold: away(s, t) < 14 } : null;
  }
  // A moment for others to climb in, before leaving home.
  if (Math.hypot(t.x - t.home[0], t.z - t.home[1]) < 8 && !full()) {
    t.ready ??= g.t;
    if (g.t - t.ready < 7 && g.ents.some((o) => o !== e && o.team === e.team && !o.dead && !o.off && !o.tank && !o.ride && !o.aboard && away(o, t) < 16)) return { x: t.x, z: t.z, hold: true };
  } else t.ready = undefined;
  // One each, as far as they go: whoever is nearest to it.
  const rivals = g.tanks.filter((o) => o !== t && usable(o) && carries(o) && !o.cargo && o.by >= 0 && sideOf(g, o) === e.team), open = loads.filter((s) => s.on < 0), mineNow = open.filter((s) => rivals.filter((o) => away(o, s) < away(t, s)).length < (s.worth > 1 ? 2 : 1)).sort((a, b) => away(a, t) - away(b, t))[0];
  if (mineNow) return { x: mineNow.x, z: mineNow.z, near: NEAR - 2.5, hold: away(mineNow, t) < NEAR - 2 && Math.abs(mineNow.y - t.y) < 3 };
  const thief = held(false).sort((a, b) => away(a, t) - away(b, t))[0];
  if (thief) { // cut them off: to a place on the way to the depot they are making for
    const [x, z] = near(depotsOf(g.map, 1 - e.team), thief), k = away(thief, t) < 30 ? 0.1 : 0.55;
    return { x: thief.x + (x - thief.x) * k, z: thief.z + (z - thief.z) * k, near: 6 };
  }
  const friend = held(true)[0]; // go along with ours
  if (friend) return { x: friend.x, z: friend.z, near: 10, hold: away(friend, t) < 12 };
  const s = open[t.i % Math.max(1, open.length)];
  return s ? { x: s.x, z: s.z, near: 12, hold: away(s, t) < 13 } : null;
}
/** Where a bot on its own fins goes: to a lift, or to lie in wait for whoever has a crate, or to the nearest crate. */
export function haulOrders(g, e) {
  const lift = g.tanks.find((t) => usable(t) && carries(t) && Math.abs(t.v) < 3 && away(t, e) < 32 && (t.crew ?? []).some((i) => i < 0) && t.by >= 0 && sideOf(g, t) === e.team);
  if (lift) return [lift.x, lift.z, lift.y];
  const s = [...g.haul.loads].sort((a, b) => away(a, e) - away(b, e))[e.id % 5 ? 0 : g.haul.loads.length - 1];
  if (!s) return null;
  if (s.on >= 0) {
    const team = sideOf(g, g.tanks[s.on]);
    if (team >= 0 && team !== e.team) { const [x, z] = near(depotsOf(g.map, team), s), k = 0.35 + (e.id % 4) * 0.12; return away(s, e) < 22 ? null : [s.x + (x - s.x) * k, s.z + (z - s.z) * k]; }
  }
  const a = e.id * 2.4, r = 5 + (e.id % 3) * 3;
  return away(s, e) < 13 ? null : [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r];
}
