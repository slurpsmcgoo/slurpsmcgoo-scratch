// Riders, the codvee, and the Haul (tank.js and haul.js).
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOADING, carries, depotsOf, sitesOf } from '../haul.js';
import { MAPS, groundAt, slopeAt } from '../maps.js';
import { cleanRules } from '../rules.js';
import { WEAPONS, createGame, empty, eyes, fire, heading, step } from '../sim.js';
import { cleanLoadout, fitted } from '../arsenal.js';
import { MODELS, atWheel, ride, board, boardable, change, crewOf, dent, job, leave, modelOf, outside, roll, seatOf, sit, streets } from '../tank.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
/** A match where nobody does anything by themselves. */
const still = (cods = 12, rules = {}) => { const g = createGame({ map: 'farm', bots: cods - 1, seats: cods, seed: 5, rules: cleanRules({ mode: 'haul', cods, caps: 5, tour: 0, ...rules }) }); for (const e of g.ents) { e.bot = false; e.remote = e.id > 0; e.shield = 0; Object.assign(e, { x: -100 + e.id * 3, z: -60, y: groundAt(g.map, -100 + e.id * 3, -60) }); } return g; };
const run = (g, s, input = idle) => { const news = []; for (let i = 0; i < s * 60; i++) { step(g, input, DT); news.push(...g.events.splice(0)); } return news; };
const team = (g, t) => g.ents.filter((e) => e.team === t);
const at = (g, e, x, z) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), nx: undefined, vx: 0, vz: 0 });
const find = (g, kind) => g.tanks.find((t) => t.kind === kind);

test('a codvee holds a driver, a gunner and three more, a half-track six more', () => {
  for (const [kind, seats] of [['codvee', 3], ['track', 6]]) {
    const g = still(20), t = find(g, kind), us = team(g, 0), them = team(g, 1);
    Object.assign(t, { x: 0, z: -96, y: groundAt(g.map, 0, -96) });
    for (const e of us.slice(0, seats + 2)) { at(g, e, 2.5, -96); assert.equal(boardable(g, e), t); board(g, e, t); }
    assert.equal(crewOf(g, t).length, seats + 2);
    assert.equal(job(g, us[seats + 2], t), null, 'full');
    assert.equal(job(g, them[0], t), null, 'not theirs');
    Object.assign(t, { x: 10, hull: 1 });
    run(g, 0.1);
    for (const e of us.slice(1, seats + 2)) assert.ok(Math.hypot(e.x - t.x, e.z - t.z) < 2.6 && e.y > t.y, 'they go along');
    const rider = us[seats + 1];
    leave(g, rider);
    assert.ok(!rider.aboard && seatOf(t, rider) < 0 && Math.hypot(rider.x - t.x, rider.z - t.z) > 1.5);
  }
});
test('in other games the farm has them too, and C-Day’s half-tracks take people', () => {
  const g = createGame({ map: 'farm', bots: 7, rules: cleanRules({ mode: 'teams', cods: 8 }) });
  assert.deepEqual(['codvee', 'track', undefined].map((k) => g.tanks.filter((t) => t.kind === k).length), [4, 2, 8]);
  const h = createGame({ map: 'beach', bots: 31, seats: 32, seed: 2, rules: cleanRules({ mode: 'landing', cods: 32, tour: 0 }) }), t = h.tanks.find((q) => q.kind === 'track'), us = h.ents.filter((e) => e.team === t.side).slice(0, 4);
  Object.assign(t, { x: 0, y: 0, z: 0, hull: 0, hp: 15, wait: 0 });
  us.forEach((e, i) => { e.bot = i > 1; e.boat = 0; });
  sit(h, t, us[2]); t.gun = us[3].id; us[3].ride = t.i + 1;
  const [me] = us, [, , , , bot] = h.ents.filter((e) => e.team === t.side);
  assert.notEqual(job(h, me, t), null);
  us[3].bot = false;
  assert.equal(job(h, me, t), 'seat');
  assert.ok(bot.bot && job(h, bot, t) !== 'seat', 'bots go up the beach as they always have');
});
test('people turn bots out of seats, never each other', () => {
  const g = still(20), t = find(g, 'codvee'), us = team(g, 0);
  for (const e of us.slice(0, 5)) { at(g, e, t.x + 2, t.z); board(g, e, t); }
  const bot = g.ents[t.crew[1]], late = us[6];
  bot.bot = true;
  at(g, late, t.x + 2, t.z);
  assert.equal(job(g, late, t), 'seat');
  board(g, late, t);
  assert.ok(t.crew[1] === late.id && !bot.aboard);
});
test('the seats go round, and to the gun when it is free', () => {
  const g = still(20), t = find(g, 'codvee'), [a, b] = team(g, 0);
  for (const e of [a, b]) { at(g, e, t.x + 2, t.z); board(g, e, t); }
  assert.equal(t.gun, b.id);
  const seen = [];
  for (let i = 0; i < 5; i++) { change(g, b); seen.push(t.gun === b.id ? 'gun' : seatOf(t, b)); assert.equal(crewOf(g, t).length, 2); }
  assert.deepEqual(seen, [0, 1, 2, 'gun', 0]);
});
test('out of a window one can only fire on that side; from a half-track, anywhere', () => {
  const g = still(), t = find(g, 'codvee');
  t.hull = 0.7;
  const right = t.hull - Math.PI / 2;
  assert.ok(outside(t, 0, right) && outside(t, 2, right + 1) && !outside(t, 0, right + Math.PI) && outside(t, 1, right + Math.PI));
  const k = find(g, 'track');
  for (let a = 0; a < 6; a++) assert.ok(outside(k, a, a));
});
test('a rider can be hit over the side, but not through it', () => {
  for (const [low, hurt] of [[1.75, true], [1.1, false]]) {
    const g = still(), t = find(g, 'track'), [a, b, c] = team(g, 0), foe = team(g, 1)[0];
    Object.assign(t, { x: 0, z: -96, hull: 0, y: groundAt(g.map, 0, -96) });
    for (const e of [a, b, c]) { at(g, e, 2.5, -96); board(g, e, t); }
    run(g, 0.05);
    const was = c.hp, hull = t.hp;
    g.shots.push({ id: 999, ago: 0, by: foe.id, x: c.x + 6, y: t.y + low, z: c.z, vx: -200, vy: 0, vz: 0, life: 1, spin: 0 });
    run(g, 0.1);
    assert.equal(c.hp < was, hurt, `${low}`);
    assert.equal(t.hp < hull, !hurt);
  }
});
test('a wreck takes everybody in it, and leaves the crate in the road', () => {
  const g = still(20), t = find(g, 'codvee'), us = team(g, 0).slice(0, 5), foe = team(g, 1)[0];
  run(g, 0.1);
  for (const e of us) { at(g, e, t.x + 2, t.z); board(g, e, t); }
  const s = g.haul.loads[0];
  Object.assign(s, { due: 0, on: t.i }); t.cargo = s.i + 1;
  run(g, 0.1);
  dent(g, t, foe.id, 'dart', 1);
  assert.ok(t.hp > 0, 'one from a tank isn’t the end of it');
  dent(g, t, foe.id, 'dart', 1);
  assert.ok(t.hp <= 0 && us.every((e) => e.dead && !e.aboard && !e.ride && !e.tank) && t.crew.every((i) => i < 0));
  const news = run(g, 0.1);
  assert.ok(news.some((e) => e.what === 'spilt') && s.on === -1 && !t.cargo && Math.hypot(s.x - t.x, s.z - t.z) < 1);
});
test('load it, drive it home, and the next comes down elsewhere', () => {
  const g = still(20), t = find(g, 'codvee'), [a, b] = team(g, 0);
  run(g, 0.1);
  const [s, other] = g.haul.loads;
  assert.ok(Math.abs(s.x + other.x) + Math.abs(s.z + other.z) < 0.01, 'the first two are as far from either team');
  const from = [s.x, s.z];
  Object.assign(t, { x: s.x + 3, z: s.z, y: groundAt(g.map, s.x + 3, s.z) });
  at(g, a, t.x, t.z); sit(g, t, a); a.hull = t.hull;
  run(g, 5);
  assert.equal(s.work, 0, 'it isn’t down yet');
  s.due = g.t;
  run(g, 1.5);
  const alone = s.work;
  at(g, b, s.x - 2, s.z);
  run(g, 1.5);
  assert.ok(alone > 1.3 && s.work - alone > alone * 1.2, 'quicker with two');
  run(g, LOADING);
  assert.ok(s.on === t.i && t.cargo === s.i + 1);
  const [x, z] = depotsOf(g.map, 0)[0];
  const news = (Object.assign(a, { x, z, y: groundAt(g.map, x, z), hull: t.hull }), a.remote ? run(g, 0.2) : (Object.assign(t, { x, z }), run(g, 0.2)));
  assert.ok(news.some((e) => e.what === 'home' && e.team === 0 && e.ids.includes(a.id)) && g.teams[0] === 1 && !t.cargo);
  assert.ok(Math.hypot(s.x - from[0], s.z - from[1]) > 5 && s.due > g.t + 10);
});
test('nobody loads while both sides have something there, and a tank can’t carry', () => {
  const g = still(20), [t, u] = g.tanks.filter((q) => q.kind === 'codvee'), [a] = team(g, 0), [b] = team(g, 1);
  run(g, 0.1);
  const s = g.haul.loads[0]; s.due = 0;
  for (const [q, e, d] of [[t, a, 4], [u, b, -4]]) { Object.assign(q, { x: s.x + d, z: s.z, y: groundAt(g.map, s.x + d, s.z) }); at(g, e, q.x, q.z); sit(g, q, e); e.hull = q.hull; }
  run(g, 3);
  assert.equal(s.work, 0);
  assert.ok(!carries({}) && carries({ kind: 'codvee' }) && carries({ kind: 'track' }));
});
test('a big one comes down in the middle towards the end', () => {
  const g = still();
  run(g, 0.1);
  assert.equal(g.haul.loads.length, 2);
  g.teams[1] = 3;
  run(g, 0.1);
  const big = g.haul.loads[2];
  assert.ok(big.worth === 2 && Math.hypot(big.x, big.z) < 1);
  run(g, 1);
  assert.equal(g.haul.loads.length, 3, 'only once');
});
test('a codvee is quick on the road, slower off it, and slower still with a crate', () => {
  const fast = (more, x = 0, z = -96, kind = 'codvee') => { const g = still(), t = Object.assign(find(g, kind), { x, z, hull: Math.PI, y: groundAt(g.map, x, z) }, more); g.map.height = () => 0; g.map.boxes = []; let most = 0; for (let i = 0; i < 150; i++) { roll(g, t, 0, 1, DT); Object.assign(t, { x, z }); most = Math.max(most, t.v); } return most; };
  const g = still(), on = g.map.road(0, 0), [rx, rz] = [0, 0], off = [[40, 50], [60, 70], [30, 60]].find(([x, z]) => !g.map.road(x, z));
  assert.ok(on);
  const road = fast({}, rx, rz), field = fast({}, ...off), laden = fast({ cargo: 1 }, rx, rz);
  assert.ok(road > 15.5 && field < road * 0.85 && laden < road * 0.7 && laden > 9, `${road} ${field} ${laden}`);
  assert.ok(fast({}, ...off, 'track') > 8.5 && MODELS.track.fast < MODELS.codvee.fast);
});
test('crates, depots and vehicles have room, are on the roads bots know, and are even', () => {
  for (const m of MAPS.filter((q) => q.haul)) {
    const net = streets(m), onNet = ([x, z]) => net.nodes.some(([a, b], k) => net.links[k].length && Math.hypot(a - x, b - z) < 1), clear = (x, z, r) => !m.boxes.some((b) => !b.leaf && Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r);
    for (const p of [...sitesOf(m), ...depotsOf(m, 0), ...depotsOf(m, 1), m.haul.middle]) { assert.ok(onNet(p), `${p} is on the way`); assert.ok(clear(...p, 2), `${p} is clear`); assert.ok(Math.hypot(...slopeAt(m, ...p)) < 0.45, `${p} is level`); }
    const all = [...m.haul.cars, ...m.cars];
    for (const [x, z, hull, kind] of all) {
      assert.ok(clear(x, z, modelOf({ kind }).long + 0.3), `${kind} at ${x},${z}`);
      assert.ok(m.haul.cars.some(([a, b, h, k]) => a === -x && b === -z && k === kind && Math.abs(Math.cos(h - hull) + 1) < 0.01), 'the same across from it');
      for (const s of m.spawns) assert.ok(Math.hypot(s[0] - x, s[1] - z) > 4, `${kind} at ${x},${z} is on a spawn`);
    }
  }
});
test('bots load crates, drive them home, and ride along', () => {
  const g = createGame({ map: 'farm', level: 'medium', bots: 23, seats: 24, seed: 3, rules: cleanRules({ mode: 'haul', cods: 24, caps: 10, time: 10, tour: 0 }) });
  g.ents[0].bot = true;
  let most = 0;
  const news = [];
  for (let i = 0; i < 60 * 240 && !g.winner; i++) { step(g, idle, DT); news.push(...g.events.splice(0).filter((e) => e.type === 'haul')); if (i % 30 === 0) most = Math.max(most, ...g.tanks.map((t) => crewOf(g, t).length)); for (const t of g.tanks) assert.ok(crewOf(g, t).every((e) => e.tank === t.i + 1 || e.ride === t.i + 1 || e.aboard === t.i + 1)); }
  const many = (what) => news.filter((e) => e.what === what).length;
  assert.ok(many('taken') > 3 && many('home') > 0 && most >= 4, JSON.stringify([many('taken'), many('home'), most]));
  for (const e of g.ents) if (e.aboard) empty(e);
  step(g, idle, DT);
  assert.ok(g.tanks.every((t) => (t.crew ?? []).every((i) => i < 0 || g.ents[i].aboard)), 'somebody who leaves the match leaves their seat');
});
test('codvees and half-tracks on every big arena: clear of walls and starts, and the same for both sides', () => {
  for (const id of ['city', 'fort', 'canyon', 'metro', 'farm']) {
    const m = MAPS.find((q) => q.id === id), all = [...m.tanks, ...m.cars];
    assert.ok(m.cars.some((c) => c[3] === 'codvee') && m.cars.some((c) => c[3] === 'track'), id);
    for (const [x, z, , kind] of m.cars) {
      const r = modelOf({ kind }).long + 0.3;
      assert.ok(!m.boxes.some((b) => !b.leaf && Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r), `${id}: ${kind} at ${x},${z} is clear`);
      assert.ok(Math.hypot(...slopeAt(m, x, z)) < 0.45 && m.spawns.every((s) => Math.hypot(s[0] - x, s[1] - z) > 4), `${id}: ${kind} at ${x},${z}`);
      assert.ok(all.every((t) => (t[0] === x && t[1] === z) || Math.hypot(t[0] - x, t[1] - z) > 5) && m.cars.some((t) => t[0] === -x && t[1] === -z && t[3] === kind));
    }
  }
});
test('everybody in a codvee can be shot: at a window by anything, through a door or the windscreen by what pierces steel, and through the engine by nothing', () => {
  /** Who six careful shots from there hit, aimed at somebody. alone: nobody in the way. */
  const shoot = (arm, who, [dx, dz], alone = true) => {
    const g = createGame({ map: 'farm', bots: 9, seats: 10, seed: 3, rules: cleanRules({ mode: 'teams', cods: 10, kits: 2, tour: 0 }) }), t = find(g, 'codvee'), us = team(g, 0), foe = team(g, 1)[0];
    for (const e of g.ents) { Object.assign(e, { bot: false, remote: true, shield: 0, armor: 0 }); at(g, e, 60 + e.id * 3, 60); }
    g.map.boxes.length = 0;
    Object.assign(t, { x: 0, z: -90, y: groundAt(g.map, 0, -90), hull: 0 });
    for (const e of us.slice(0, alone ? 2 : 5)) { at(g, e, 2, -90); board(g, e, t); }
    if (who === 'rider') ride(g, t, us[1], 0);
    step(g, idle, DT);
    const driver = us.find((e) => e.tank), other = who === 'gunner' ? us.find((e) => e.ride) : us.find((e) => e.aboard), q = who === 'driver' ? atWheel(g, driver) : other, aim = who === 'door' ? [t.x - 0.42, t.y + 0.9, t.z - 0.1] : who === 'engine' ? [t.x, t.y + 0.8, t.z - 1.8] : [q.x, q.y + (who === 'driver' ? 0.69 : 0.8), q.z], hit = {};
    at(g, foe, t.x + dx, t.z + dz); foe.lo = cleanLoadout([...arm, 9, 0, 0, 3]); foe.w = 15; foe[WEAPONS[15].special] = 90;
    for (let i = 0; i < 6; i++) {
      const v = [aim[0] - foe.x, aim[1] - foe.y - eyes(foe), aim[2] - foe.z], yaw = Math.atan2(-v[0], -v[2]), pitch = Math.atan2(v[1], Math.hypot(v[0], v[2]));
      Object.assign(foe, { yaw, pitch, cool: 0, reload: 0, bloom: 0, deep: true }); for (const e of us) if (!e.dead) e.hp = 5;
      t.hp = modelOf(t).tough; fire(g, foe, heading(yaw, pitch));
      for (const e of run(g, 0.15)) if (e.type === 'splat') { const k = e.id < 0 ? 'steel' : e.id === driver.id ? 'driver' : e.id === other?.id ? who : 'other'; hit[k] = (hit[k] ?? 0) + 1; }
    }
    return { ...hit, hurt: driver.dead || driver.hp < 5 };
  };
  const ball = [2, 0], ap = [2, fitted(0, 0, 0, 1)], FRONT = [-0.42, -15], LEFT = [-12, -0.1], RIGHT = [12, -0.1], BACK = [-0.42, 15];
  for (const from of [LEFT, RIGHT, BACK]) { const r = shoot(ball, 'driver', from); assert.ok(r.driver >= 5 && r.hurt, `${from}: ${JSON.stringify(r)}`); }
  for (const from of [FRONT, LEFT, BACK]) { const r = shoot(ball, 'gunner', from); assert.ok(r.gunner >= 5, `gunner ${from}: ${JSON.stringify(r)}`); }
  assert.ok(shoot(ball, 'rider', RIGHT).rider >= 5);
  let r = shoot(ball, 'driver', FRONT); assert.ok(r.steel === 6 && !r.driver && !r.hurt, `the windscreen: ${JSON.stringify(r)}`);
  r = shoot(ball, 'door', LEFT); assert.ok(r.steel === 6 && !r.driver, `a door: ${JSON.stringify(r)}`);
  r = shoot(ap, 'driver', FRONT); assert.ok(r.driver >= 3 && r.steel >= 5 && r.hurt, `through the windscreen: ${JSON.stringify(r)}`);
  r = shoot(ap, 'door', LEFT); assert.ok(r.driver >= 5, `through a door: ${JSON.stringify(r)}`);
  r = shoot([19, 0], 'driver', FRONT); assert.ok(r.driver >= 1, `the big rifle: ${JSON.stringify(r)}`);
  r = shoot(ap, 'engine', [0, -15]); assert.ok(r.steel >= 6 && !r.driver, `the engine: ${JSON.stringify(r)}`);
  assert.ok(shoot(ball, 'driver', LEFT, false).other >= 5, 'whoever is at the window is in the way');
});
