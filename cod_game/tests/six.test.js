import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RAIDS, groundAt, mapById, placeFor } from '../maps.js';
import { cleanRules, played } from '../rules.js';
import { clearings, createGame, crossOver, fire, flood, inClip, placeAt, spawn, step, wound } from '../sim.js';
import { CHARGE, LIFT, TEAM, aboard, guns, heli, pack, places, silenced, softened, standing, unpack } from '../six.js';

const idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, rules = cleanRules({ mode: 'six', cods: 64, dark: 1 });
const raid = (more = {}) => createGame({ map: 'codworth', bots: 0, seats: 64, rules, seed: 5, ...more });
/** Everybody there, but nobody doing anything. */
const still = () => { const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules, seed: 5 }); for (const e of g.ents) { e.bot = false; e.remote = true; } return g; };
const run = (g, s) => { const all = []; for (let i = 0; i < s * 60 && !g.winner; i++) { step(g, idle, 1 / 60); all.push(...g.events.splice(0)); } return all; };

test('six against the rest, with what each side has', () => {
  const g = still(), us = g.ents.filter((e) => !e.team), them = g.ents.filter((e) => e.team);
  assert.deepEqual([us.length, them.length], [TEAM, 58]);
  assert.ok(us.every((e) => e.boat && e.slugs && e.armor && e.gun && e.w === 7) && new Set(us.map((e) => JSON.stringify([e.shells, e.belt, e.rounds, e.rockets, e.rails]))).size === 6);
  assert.deepEqual([us.filter((e) => e.salvo).length, us.filter((e) => e.copter).length], [1, 1]);
  assert.ok([0, 3, 7, 8].every((w) => silenced(g, us[0], w)) && !silenced(g, us[0], 2) && !silenced(g, them[0], 0));
  assert.ok(them.every((e) => e.flint === 1 && !e.gun && !e.copter && !e.salvo && !e.nades && e.w === 10));
  assert.equal(played(rules).cods, 64);
  assert.equal(placeFor('six', 'flats'), 'codworth');
});
test('the fort can be crossed: from where they begin to every gun, every camp and the jetty', () => {
  for (const m of RAIDS) {
    const { from, guns: all, out, camps, posts } = m.six, way = flood(m, from[0], from[1]);
    for (const [x, z] of [...all, out, ...camps, ...posts]) assert.ok(clearings(m).some(([a, b]) => Math.hypot(a - x, b - z) < 4 && way[placeAt(m, a, b, groundAt(m, a, b))] >= 0), `${m.id}: ${x}, ${z}`);
  }
});
test('nobody knows until they are heard; a silenced gun isn’t', () => {
  const g = still(), [me] = g.ents;
  run(g, 13);
  assert.equal(g.ops.alarm, 0);
  me.loud = g.t; // too far from anybody
  Object.assign(me, { x: 0, z: -114 });
  for (const e of g.ents) if (e.team) e.z = 86;
  run(g, 0.1);
  assert.equal(g.ops.alarm, 0);
  me.loud = g.t; me.z = 66;
  assert.ok(run(g, 0.1).some((e) => e.type === 'six' && e.what === 'alarm') && g.ops.alarm === 1);
});
test('the black copter sets them down, however many there are, and then goes', () => {
  for (const squad of [1, 2, 6]) {
    const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules: { ...rules, squad }, seed: 5 }), us = g.ents.filter((e) => !e.team), [x, z] = g.map.six.from;
    for (const e of g.ents) { e.bot = false; e.remote = true; }
    assert.equal(us.length, squad);
    assert.ok(us.some((e) => e.salvo) && us.some((e) => e.copter));
    run(g, 5);
    assert.ok(us.every((e) => e.boat && e.y > 15) && heli(g));
    run(g, 9);
    assert.ok(us.every((e) => !e.boat && Math.hypot(e.x - x, e.z - z) < 6 && Math.abs(e.y - groundAt(g.map, e.x, e.z)) < 0.6 && !aboard(g, { ...e })));
    run(g, 9);
    assert.equal(heli(g), null);
  }
});
test('as many against them as somebody likes, up to a full match', () => {
  for (const [squad, foes, many] of [[1, 63, 63], [6, 63, 58], [1, 0, 23], [6, 0, 58], [2, 10, 10]]) {
    const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules: { ...rules, squad, foes }, seed: 5 }), there = g.ents.filter((e) => !e.off);
    assert.deepEqual([there.filter((e) => !e.team).length, there.filter((e) => e.team).length], [squad, many]);
  }
});
test('no rank comes back by the pick-up once the guns are silent', () => {
  const g = still(), foe = g.ents.find((e) => e.team), [x, z] = g.map.six.out;
  g.ops.phase = 1;
  for (const e of standing(g)) for (const at of [[0, 60], [x, z], [40, 100]]) { [e.x, e.z] = at; assert.ok(places(g, foe).every(([a, b]) => Math.hypot(a - x, b - z) > 48)); }
});
test('the silenced SMG has thirty in its clip', () => {
  const g = still(), [me] = g.ents;
  run(g, 14);
  Object.assign(me, { slugs: 90, cool: 0 });
  let n = 0;
  while (me.cool < 1 && n < 99) { me.cool = 0; assert.equal(fire(g, me, [0, 0.5, -0.8]), 'fire'); n++; }
  assert.deepEqual([n, me.slugs, inClip(me, 7)], [30, 60, 30]);
});
test('a charge takes a while, and then every gun has to go before the copter comes', () => {
  const g = still(), us = g.ents.filter((e) => !e.team);
  run(g, 14);
  for (const [i, t] of g.tanks.entries()) {
    for (const e of us) Object.assign(e, { x: t.x + 3, z: t.z, y: t.y, hp: 2 });
    us.slice(1).forEach((e) => { e.x = t.x + 30; });
    const news = run(g, CHARGE - 1);
    assert.equal(guns(g).length, 3 - i);
    news.push(...run(g, 1.2));
    assert.equal(guns(g).length, 2 - i, 'gone');
    assert.ok(us.every((e) => e.hp === 5), 'and they are patched up');
    assert.equal(news.some((e) => e.what === 'clear'), i === 2);
  }
  run(g, 60);
  assert.ok(g.tanks.every((t) => t.hp === 0) && !g.winner, 'they stay gone');
  const [x, z] = g.map.six.out;
  Object.assign(us[2], { x, z });
  assert.ok(run(g, LIFT - 2).some((e) => e.what === 'lift') && !g.winner);
  run(g, 3);
  assert.ok(us[2].boat && !us[0].boat && !g.winner, 'on board');
  run(g, 6);
  assert.deepEqual([g.won, g.winner], [0, us[2]]);
});
test('one life for each of the Six, and the others come back in ranks', () => {
  const g = still(), [a, b] = g.ents, them = g.ents.filter((e) => e.team);
  wound(g, a, a.id, 99, 0, 'nade');
  a.shield = 0; wound(g, a, a.id, 99, 0, 'nade');
  for (const e of them.slice(0, 9)) { e.shield = 0; wound(g, e, b.id, 99, 0, 'nade'); }
  assert.ok(a.dead && them.slice(0, 9).every((e) => e.dead));
  const back = run(g, 45).filter((e) => e.type === 'spawn');
  assert.ok(a.dead && back.length === 9);
  assert.equal(standing(g).length, 5);
  assert.deepEqual(crossOver(g, a, 1), [a.id]); // but may fight on for the others
  assert.ok(!a.dead && a.team === 1 && a.w === 10 && !a.copter);
  assert.equal(standing(g).length, 5);
  for (const e of g.ents) if (!e.team) { e.shield = 0; wound(g, e, them[0].id, 99, 0, 'nade'); e.hp = 0; e.dead ||= 1; }
  run(g, 0.1);
  assert.equal(g.won, 1);
});
test('no crowd can stab one of the Six to death in a moment, but a crowd does it in the end', () => {
  const g = still(), [me] = g.ents, foe = g.ents.find((e) => e.team), hits = [];
  g.t = 20;
  for (let i = 0; i < 20; i++) { hits.push(softened(g, me, foe.id, 5, 'codonet')); g.t += 0.1; }
  assert.equal(hits.filter((v) => v > 0).length, 2);
  assert.ok(softened(g, me, foe.id, 5, 'musket') < 2);
  assert.equal(softened(g, foe, me.id, 1, 'smg'), 2);
});
test('a whole match with bots comes to an end, and its news fits through the wire', () => {
  const g = createGame({ map: 'codworth', bots: 64, seats: 64, rules: { ...rules, time: 10 }, seed: 154, level: 'medium' });
  g.ents[0].bot = true;
  const news = [], copy = raid();
  for (let i = 0; i < 60 * 601 && !g.winner; i++) { step(g, idle, 1 / 60); news.push(...g.events.splice(0)); }
  assert.ok(g.winner && news.some((e) => e.what === 'alarm') && news.some((e) => e.shot?.ball) && news.every((e) => ['x', 'y', 'z'].every((k) => e[k] === undefined || Number.isFinite(e[k]))));
  unpack(copy, JSON.parse(JSON.stringify(pack(g))));
  assert.deepEqual([copy.ops.phase, copy.ops.rank, copy.ops.alarm], [g.ops.phase, g.ops.rank, g.ops.alarm]);
  for (const bad of [null, [1], [NaN, ...pack(g).slice(1)], ['x', ...pack(g).slice(1)], [0, -1, ...pack(g).slice(2)]]) { const was = JSON.stringify(copy.ops); unpack(copy, bad); assert.equal(JSON.stringify(copy.ops), was); }
  assert.ok(places(g, g.ents.find((e) => e.team)).length > 5 && mapById('codworth').id === 'codworth' && spawn);
});
