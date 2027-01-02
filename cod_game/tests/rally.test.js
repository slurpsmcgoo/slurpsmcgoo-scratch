// How a codvee slides (car.js), the course, and the race (rally.js).
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { SURFACES, drift, moving, parked } from '../car.js';
import { RALLY, groundAt } from '../maps.js';
import { GATES, SPUN, fuel, gateAt, grid, order, putBack, race, rallyBot, slotOf, trade, waiting } from '../rally.js';
import { cleanRules, played } from '../rules.js';
import { createGame, step } from '../sim.js';
import { crewOf, dent } from '../tank.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, DEG = 180 / Math.PI;
/** Drive on the flat. how(t) gives the controls. Returns [seconds, speed, how far sideways in degrees] for each step, and the car. */
const go = (how, s, on = 'gravel', v = 0) => { const t = { hull: 0, boost: 0, x: 0, z: 0, ...parked(), v }, all = []; for (let i = 0; i < s * 60; i++) { drift(t, { steer: 0, gas: 0, ...how(i / 60) }, SURFACES[on], DT); const [a, b] = moving(t); t.x += a * DT; t.z += b * DT; assert.ok([t.v, t.u, t.spin, t.hull].every(Number.isFinite)); all.push([i / 60, Math.hypot(t.v, t.u), Math.abs(t.slip) * DEG]); } return [all, t]; };
const most = (all, from = 0) => Math.max(...all.filter(([t]) => t >= from).map(([, , s]) => s));
const match = (more = {}, seed = 3) => { const g = createGame({ map: 'x', bots: 19, seats: 20, seed, rules: cleanRules({ mode: 'rally', cods: 20, caps: 1, tour: 0, ...more }) }); return g; };

test('it goes straight when nobody turns, and stops when they brake', () => {
  const [all, t] = go(() => ({ gas: 1 }), 4);
  assert.ok(all.at(-1)[1] > 22 && most(all) < 0.5 && Math.abs(t.x) < 0.1 && t.z < -50);
  const after = (on) => go(() => ({ gas: -1 }), 1, on, 20)[0].at(-1)[1];
  assert.ok(after('tarmac') < 8 && after('mud') > after('tarmac') + 2, `longer on mud: ${after('tarmac')} ${after('mud')}`);
});
test('tarmac grips, gravel slides, mud slides more, and letting go of the wheel gathers it up', () => {
  const on = (s) => go((t) => ({ steer: t < 2 ? 1 : 0, gas: 1 }), 4.2, s, 15)[0], [tar, gravel, mud] = ['tarmac', 'gravel', 'mud'].map((s) => on(s));
  assert.ok(most(tar) < 9, `${most(tar)}`);
  assert.ok(most(gravel) > 18 && most(gravel) < 38, `${most(gravel)}`);
  assert.ok(most(mud) > most(gravel) + 6);
  for (const all of [tar, gravel]) assert.ok(most(all, 3.4) < 6);
});
test('the handbrake swings it round, a flick too, and neither spins it', () => {
  const [pull] = go((t) => ({ steer: t < 1.2 ? 1 : 0, gas: t > 0.55 ? 1 : 0, hand: t > 0.15 && t < 0.55 }), 4, 'gravel', 18), [without] = go((t) => ({ steer: t < 1.2 ? 1 : 0, gas: t > 0.55 ? 1 : 0 }), 4, 'gravel', 18), [flick] = go((t) => ({ steer: t < 0.35 ? -1 : t < 1.4 ? 1 : 0, gas: t < 0.5 ? -0.6 : 1 }), 4, 'gravel', 20);
  assert.ok(most(pull) > 38 && most(pull) < 75 && most(pull) > most(without) + 10, `${most(pull)} ${most(without)}`);
  assert.ok(most(flick) > 18 && most(flick) < 45);
  for (const all of [pull, flick]) assert.ok(most(all, 3.4) < 8, 'caught');
});
test('lifting off in a bend tightens it', () => {
  const turned = (lift) => { const t = { hull: 0, boost: 0, ...parked(), v: 18 }; for (let i = 0; i < 90; i++) drift(t, { steer: 0.6, gas: lift && i > 30 ? -0.5 : 0.8 }, SURFACES.gravel, DT); return Math.abs(t.hull); };
  assert.ok(turned(true) > turned(false) * 1.1);
});
test('sliding fills the boost, and the boost pushes', () => {
  const [, slid] = go((t) => ({ steer: t < 2 ? 1 : 0, gas: 1 }), 3, 'gravel', 15), [, straight] = go(() => ({ gas: 1 }), 3);
  assert.ok(slid.boost > 0.1 && straight.boost === 0);
  const t = { hull: 0, ...parked(), v: 15, boost: 1 }, u = { ...t, boost: 0 };
  for (let i = 0; i < 90; i++) for (const q of [t, u]) drift(q, { steer: 0, gas: 1, nitro: true }, SURFACES.tarmac, DT);
  assert.ok(t.v > u.v + 3 && t.boost < 0.5);
});
test('the course: a closed road that crosses itself once, with room, and nothing standing in it', () => {
  const { at, long, each } = RALLY.course, n = at.length;
  assert.ok(long > 800 && long < 1000);
  at.forEach((p, i) => { const q = at[(i + 1) % n]; assert.ok(Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - each) < 0.2 && Math.abs(p[0]) < 118 && Math.abs(p[1]) < 118); });
  for (const [x, z] of at) for (const b of RALLY.boxes) if (!(b.under > groundAt(RALLY, x, z) + 3)) assert.ok(Math.hypot(Math.max(0, Math.abs(b.x - x) - b.w), Math.max(0, Math.abs(b.z - z) - b.d)) > 6, `${b.x},${b.z} stands in the road at ${x},${z}`);
  let crossings = 0;
  at.forEach((p, i) => { for (let j = i + 40; j < n; j++) if (n - j + i > 40 && Math.hypot(p[0] - at[j][0], p[1] - at[j][1]) < each * 0.75) crossings++; });
  assert.ok(crossings >= 1 && crossings < 6);
  assert.deepEqual(new Set(at.map(([x, z]) => RALLY.surface(x, z))), new Set(['tarmac', 'gravel', 'mud']));
  assert.ok(at.some(([x, z], i) => groundAt(RALLY, x, z) - groundAt(RALLY, ...at[(i + 6) % n]) > 1), 'a jump');
});
test('four crews of five, all in their seats, and nobody moves or fires before the off', () => {
  const g = match(), r = played(cleanRules({ mode: 'rally' }));
  assert.ok(r.sides === 4 && r.cods === 20 && r.tanks === 1);
  assert.equal(g.tanks.length, 4);
  for (let i = 0; i < 200; i++) { step(g, { ...idle, z: 1, fire: true }, DT); assert.ok(waiting(g)); assert.ok(!g.events.splice(0).some((e) => e.type === 'shot')); }
  g.tanks.forEach((t, i) => { assert.equal(crewOf(g, t).length, 5); assert.ok(crewOf(g, t).every((e) => e.team === i)); const [x, z] = grid(g.map, slotOf(g, i)); assert.ok(Math.hypot(t.x - x, t.z - z) < 0.5); });
  assert.equal(g.tanks[g.ents[0].team].by, 0, 'a person has the wheel');
});
test('bots get round, over the jump, and somebody wins', () => {
  const g = match({}, 5);
  g.ents[0].bot = true;
  let air = 0, slid = 0, n = 0; const news = [];
  for (let i = 0; i < 60 * 130 && !g.winner; i++) { step(g, idle, DT); news.push(...g.events.splice(0).filter((e) => e.type === 'rally')); for (const t of g.tanks) { air = Math.max(air, t.air ?? 0); slid += Math.abs(t.slip ?? 0) > 0.2; n++; } }
  assert.ok(g.winner && g.t < 110, `${g.t}`);
  assert.equal(g.teams[g.won], Math.max(...g.teams));
  assert.ok(news.filter((e) => e.what === 'gate').length >= GATES * 2 && news.some((e) => e.what === 'home' && e.place === 0));
  assert.ok(air > 0.25, `${air}`);
  assert.ok(slid / n > 0.06 && slid / n < 0.45, `${slid / n}`);
});
test('shot to bits, it spins, is whole again, and can’t be shot for a moment', () => {
  const g = match();
  for (let i = 0; i < 300; i++) step(g, idle, DT);
  const t = g.tanks[1], foe = g.ents.find((e) => e.team === 2), was = g.teams[2], far = t.hull;
  t.v = 15;
  g.events.length = 0;
  dent(g, t, foe.id, 'mg', 500);
  assert.ok(t.hp === 16 && t.lost > g.t + SPUN - 0.1 && g.teams[2] === was + 3 && g.tanks[2].boost > 0.3);
  assert.ok(g.events.some((e) => e.type === 'rally' && e.what === 'spun'));
  dent(g, t, foe.id, 'mg', 5);
  assert.equal(t.hp, 16);
  for (let i = 0; i < 40; i++) step(g, idle, DT);
  assert.ok(Math.abs(Math.sin(t.hull - far)) + Math.abs(t.slip) > 0.25, 'round it goes');
  assert.ok(crewOf(g, t).length >= 4, 'nobody is thrown out');
});
test('whoever is behind has more engine, and nobody gets it for nothing', () => {
  const g = match();
  g.rally.cars.forEach((c, i) => { c.far = 300 - i * 60; });
  for (const t of g.tanks) { const [x, z] = g.map.course.at[0]; Object.assign(t, { x, z }); }
  g.rally.cars.forEach((c) => { c.at = 0; });
  step(g, idle, DT);
  const more = order(g).map((i) => g.rally.cars[i].more);
  assert.ok(more[0] < 1 && more[1] > more[0] && more[3] > more[1] && more[3] < 1.4, more.join());
  const t = g.tanks[0]; t.boost = 0.2; fuel(g, t, 5); assert.equal(t.boost, 1);
});
test('a person can take the wheel from a bot, and give it back for the gun', () => {
  const g = match();
  for (let i = 0; i < 5; i++) step(g, idle, DT);
  const me = g.ents[0], t = g.tanks[me.team];
  const sound = () => { const c = crewOf(g, t); assert.equal(new Set(c.map((e) => e.id)).size, 5); for (const e of c) assert.equal([e.tank, e.ride, e.aboard].filter(Boolean).length, 1); };
  assert.equal(t.by, 0);
  trade(g, me); sound(); assert.ok(me.ride && g.ents[t.by].bot);
  trade(g, me); sound(); assert.equal(t.by, 0);
  const mate = g.ents.find((e) => e.team === me.team && e.aboard); mate.bot = false;
  trade(g, mate); assert.equal(t.by, 0, 'not from another person');
});
test('stuck, or lost in a field, it is put back on the road', () => {
  const g = match();
  for (let i = 0; i < 260; i++) step(g, idle, DT);
  const t = g.tanks[0], { course } = g.map;
  t.x += 30; t.z += 30; t.v = 0;
  for (let i = 0; i < 200; i++) race(g, t, { steer: 0, gas: 0 }, DT, () => [0, 0]), g.t += DT, (g.rally.cars[0].off = course.along(t.x, t.z, g.rally.cars[0].at)[1]);
  assert.ok(course.near(t.x, t.z)[1] < 6);
  putBack(t, course, 100);
  assert.ok(Math.hypot(t.x - course.at[102][0], t.z - course.at[102][1]) < 0.01 && Number.isFinite(rallyBot(g, g.ents[t.by], t).steer));
  assert.equal(gateAt(g.map, 0), course.at[0]);
});
