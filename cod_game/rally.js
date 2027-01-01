// The rally. Four codvees with full crews race round a course that crosses itself. Each place at each gate is worth points, and so is whoever you cod and
// whoever you spin out, so a crew that shoots well can beat one that drives well. What keeps it close: whoever is behind has a little more engine, and a
// crew's hits fill its driver's boost, as sliding does. Nobody is ever out: a codvee that is shot to bits spins, and is whole again. Rules, and bots at the
// wheel; car.js is how it drives, and main.js draws it.
import { SURFACES, drift, ground, moving, parked } from './car.js';
import { modelOf, mount, ride, sit } from './tank.js';

export const GATES = 6, PLACES = [4, 3, 2, 1], HOME = [10, 6, 3, 1], SPUN = 2.4, AFTER = 25, LOST = 2.2; // gates a lap, points at each, and at the end, seconds spent spinning, seconds the others have once one is home, and seconds stuck until it is put back
const HELP = 0.34, FAR = 100, HOLD = 0.45, FOR_SPIN = 3; // the most more engine, how far behind for all of it, how much of that again in grip, and points for a spin
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** On the line, before the off: nobody moves, and nobody fires. */
export const waiting = (g) => !!g.rally && !(g.t >= g.rally.go && g.rally.go > 0);
export const racing = (g) => !!g.rally;
/** cars: one for each team, in the order of g.tanks. */
export const newRally = (g) => ({ go: 0, over: 0, shift: (g.seed >>> 0) % 4, cars: g.teams.map(() => ({ at: 0, lap: 0, gate: 0, far: 0, place: 0, done: 0, more: 1 })), passed: {} });
/** Where they line up: two and two, behind the line. */
export const grid = (map, i) => { const { at, way, each } = map.course, k = (at.length - Math.round((7 + Math.floor(i / 2) * 7) / each)) % at.length, [x, z, ax, az] = at[k], s = i % 2 ? 2.4 : -2.4; return [x - az * s, z + ax * s, way[k]]; };
/** Which place on it a team has: not always the same, since the inside is a little better. */
export const slotOf = (g, team) => (team + g.rally.shift) % 4;
export const gateAt = (map, n) => map.course.at[Math.floor(((n % GATES) * map.course.at.length) / GATES)];
/** Who is in front, first to last: numbers of teams. */
export const order = (g) => g.rally.cars.map((c, i) => [c.done ? 1e6 - c.done : c.far, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
const tell = (g, what, more = {}) => g.events.push({ type: 'rally', what, id: -1, ...more });

/** Everybody belongs in their team's: people at the wheel first, then wherever there is room. */
function seatAll(g) {
  for (const e of [...g.ents].sort((a, b) => a.bot - b.bot || a.id - b.id)) {
    if (e.off || e.dead || e.tank || e.ride || e.aboard) continue;
    const t = g.tanks[e.team], n = t?.crew.indexOf(-1) ?? -1, from = -1;
    if (!t) continue;
    if (t.by < 0) { sit(g, t, e); g.events.push({ type: 'tank', what: 'in', id: e.id, tank: t.i, from }); } else if (t.gun < 0) { mount(g, t, e); g.events.push({ type: 'tank', what: 'gun', id: e.id, tank: t.i }); } else if (n >= 0) { ride(g, t, e, n); g.events.push({ type: 'tank', what: 'seat', id: e.id, tank: t.i, seat: n }); }
  }
}
/** Change places with a bot: the wheel for whoever isn't at it, and the gun for whoever is. */
export function trade(g, e) {
  const t = g.tanks[e.team], was = g.ents[e.tank ? t.gun : t.by];
  if (!was || was === e || !was.bot) return;
  const wheel = !!e.tank, n = t.crew.indexOf(e.id), put = (o, where) => { if (where === 'in') sit(g, t, o); else if (where === 'gun') mount(g, t, o); else ride(g, t, o, n); g.events.push({ type: 'tank', what: where, id: o.id, tank: t.i, ...(where === 'in' ? { from: -1 } : where === 'seat' ? { seat: n } : {}) }); };
  const mine = wheel ? 'in' : e.ride ? 'gun' : 'seat', theirs = wheel ? 'gun' : 'in';
  was.tank = was.ride = e.tank = e.ride = e.aboard = 0;
  if (n >= 0) t.crew[n] = -1;
  t.by = t.gun === was.id || t.gun === e.id ? t.by : t.by;
  if (mine === 'in' || theirs === 'in') t.by = -1;
  if (mine === 'gun' || theirs === 'gun') t.gun = -1;
  put(e, theirs); put(was, mine);
}
/** More in the tank for whoever drives t. Their own device keeps count of it, so it is told. */
export function fuel(g, t, n) { t.boost = clamp((t.boost ?? 0) + n, 0, 1); t.owed = (t.owed ?? 0) + n; }
/** Shot to bits. by: who did it. */
export function spinOut(g, t, by) {
  const from = g.ents[by]?.team, side = by % 2 ? 1 : -1;
  Object.assign(t, { hp: modelOf(t).tough, lost: g.t + SPUN, safe: g.t + SPUN + 2.5, spin: (t.spin ?? 0) + side * 4.5 });
  tell(g, 'spun', { by, tank: t.i, side });
  if (from !== undefined && from !== t.i) { g.teams[from] += FOR_SPIN; fuel(g, g.tanks[from], 0.4); }
}
const heard = new WeakSet();
export function runRally(g, dt, win) {
  const r = g.rally, { course } = g.map, all = course.at.length;
  if (!r.go) r.go = (g.head ?? 0) + 4;
  g.tanks.forEach((t, i) => { // how far round each is, on every device
    const c = r.cars[i], [k, off] = course.along(t.x, t.z, c.at), by = turnTo(0, ((k - c.at) / all) * Math.PI * 2) * (all / (Math.PI * 2));
    if (off < 30) { c.far = Math.max(c.far - 3, c.far + by); c.at = k; }
    c.off = off;
  });
  const places = order(g), first = Math.max(...r.cars.map((c) => c.far));
  r.cars.forEach((c, i) => { c.place = places.indexOf(i); c.more = 1 + HELP * clamp((first - c.far) * course.each / FAR, 0, 1) - (i === places[0] ? 0.04 : 0); });
  if (g.guest || g.winner) return;
  seatAll(g);
  for (const e of g.events) if (e.type === 'cod' && !heard.has(e)) { heard.add(e); const from = g.ents[e.by], to = g.ents[e.id]; if (from && to && from.team !== to.team) { g.teams[from.team]++; fuel(g, g.tanks[from.team], 0.22); } }
  for (const t of g.tanks) if (t.owed > 0.05) { tell(g, 'fuel', { tank: t.i, n: Math.round(t.owed * 100) / 100 }); t.owed = 0; }
  if (g.t < r.go) return;
  if (!r.off) { r.off = true; tell(g, 'go'); }
  r.cars.forEach((c, i) => {
    if (c.done || c.far < ((c.gate + 1) * all) / GATES) return;
    c.gate++;
    const n = (r.passed[c.gate] = (r.passed[c.gate] ?? 0) + 1) - 1, end = c.gate >= GATES * g.rules.caps;
    c.lap = Math.floor(c.gate / GATES);
    g.teams[i] += PLACES[n] ?? 0;
    for (const e of g.ents) if (e.team === i && !e.off) for (const k of ['slugs', 'shells', 'rounds', 'belt']) if (e[k] > 0) e[k] = Math.max(e[k], { slugs: 30, shells: 8, rounds: 5, belt: 60 }[k]); // and something to go on with
    if (end) { c.done = g.t; const q = r.cars.filter((o) => o.done).length - 1; g.teams[i] += HOME[q] ?? 0; if (!r.over) r.over = g.t + AFTER; tell(g, 'home', { team: i, place: q }); } else tell(g, 'gate', { team: i, place: n, gate: c.gate });
  });
  if (r.over && (g.t > r.over || r.cars.every((c) => c.done))) { const best = Math.max(...g.teams), i = order(g).find((k) => g.teams[k] === best); win(g.ents.find((e) => e.id === g.tanks[i].by) ?? g.ents.find((e) => !e.off && e.team === i)); }
}

/** One step for whoever is at the wheel, on their own device. bump(g, t): pushed out of whatever it is in, [x, z] of how far. */
export function race(g, t, c, dt, bump) {
  const { course } = g.map, r = g.rally, car = r.cars[t.i], lost = g.t < (t.lost ?? 0);
  if (t.steer === undefined) Object.assign(t, parked());
  const firm = SURFACES[g.map.surface(t.x, t.z)], what = { ...firm, grip: firm.grip * (1 + (car.more - 1) * HOLD) }, slope = t.slope ?? [0, 0];
  drift(t, { ...c, gas: g.t < r.go ? 0 : c.gas, nitro: c.nitro && g.t >= r.go }, what, dt, { more: car.more * (car.done ? 0.5 : 1), lost, slope });
  if (g.t < r.go) Object.assign(t, { v: 0, u: 0, spin: 0 });
  const [vx, vz] = moving(t);
  t.x += vx * dt; t.z += vz * dt;
  const [px, pz] = bump(g, t), deep = Math.hypot(px, pz);
  if (deep > 1e-4) { // off a wall, or another: lose what goes into it, and some of that comes back
    const nx = px / deep, nz = pz / deep, into = vx * nx + vz * nz;
    if (into < 0) { const s = Math.sin(t.hull), co = Math.cos(t.hull), [a, b] = [vx - nx * into * 1.3, vz - nz * into * 1.3]; t.v = -s * a - co * b; t.u = -co * a + s * b; t.spin += clamp((nx * co - nz * s) * into * 0.05, -1.2, 1.2); t.hit = Math.max(t.hit ?? 0, -into); }
  }
  t.slope = ground(g.map, t, dt);
  // Stuck, or off in a field somewhere: back onto the road.
  const away = (car.off ?? 0) > 20 || (car.off ?? 0) > 9 && Math.hypot(t.v, t.u) < 4, still = Math.hypot(t.v, t.u) < 1.6 && !car.done;
  t.stuck = g.t > r.go + 1 && !lost && (away || still) ? (t.stuck ?? 0) + dt : 0;
  if (t.stuck > LOST || c.again) putBack(t, course, car.at);
}
export function putBack(t, course, i) { const k = (i + 2) % course.at.length, [x, z] = course.at[k]; Object.assign(t, parked(), { v: 9, x, z, y: t.y + 1.2, hull: course.way[k], stuck: 0 }); }

/** A bot at the wheel: looks down the road, further the faster it goes, keeps to the inside of bends, brakes for the tightest one in reach, and corrects a slide. */
export function rallyBot(g, e, t) {
  const { course } = g.map, r = g.rally, car = r.cars[t.i], all = course.at.length, fast = Math.hypot(t.v, t.u ?? 0), skill = [0.86, 0.95, 1.02][g.grade] + ((e.id * 7) % 5) * 0.008;
  const ahead = (m) => (car.at + Math.round(m / course.each)) % all, look = 5.5 + fast * 0.5, k = ahead(look), [x, z, ax, az, bend] = course.at[k];
  let side = clamp(bend * 46, -2.6, 2.6) + [0.5, -0.5, -0.5, 0.5][t.i % 4]; // to the left is more than 0
  for (const o of g.tanks) if (o !== t) { const dx = o.x - t.x, dz = o.z - t.z, s = Math.sin(t.hull), c = Math.cos(t.hull), on = -dx * s - dz * c, by = -dx * c + dz * s; if (on > 0 && on < 13 && Math.abs(by) < 2.6) side += by > 0 ? -2.6 : 2.6; } // round whoever is in the way
  side = clamp(side, -3.9, 3.9);
  const tx = x + az * side, tz = z - ax * side, want = Math.atan2(-(tx - t.x), -(tz - t.z)), off = turnTo(t.hull + (t.slip ?? 0) * 0.35, want);
  let most = 40;
  for (let m = 3; m < 12 + fast * 2; m += 3) { const p = course.at[ahead(m)], grip = SURFACES[g.map.surface(p[0], p[1])].grip * (1 + (car.more - 1) * HOLD); most = Math.min(most, Math.sqrt((Math.sqrt((grip * 9.4) / Math.max(0.006, Math.abs(p[4]))) * skill) ** 2 + 2 * 8.2 * Math.max(0, m - 4))); }
  const back = fast < 2.5 && (t.stuck ?? 0) > 1.2, gas = back ? -1 : clamp((most - fast) / 2.5, -1, 1);
  return { steer: clamp(back ? -off * 2 : off * 2.3 - (t.spin ?? 0) * 0.1, -1, 1), gas, hand: Math.abs(off) > 0.95 && fast > 9 && fast < 17, nitro: (t.boost ?? 0) > (car.place ? 0.25 : 0.6) && Math.abs(off) < 0.12 && most > fast + 5 };
}
