// The Roe-d: the mountain, the rocks across the road, what is unlocked where, and how it goes.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROAD, groundAt, mapById, placeFor } from '../maps.js';
import { clearOfRocks, areaAt, PASSES, offRoad, through } from '../roed.js';
import { AREAS, BOXES, FUSE, SET, SUMMIT, allowed, atBox, groundsIn, ready, spot, stageOf, unlockedIn } from '../road.js';
import { blow, clearings, createGame, equip, flood, gate, levels, step } from '../sim.js';
import { ARMS } from '../arsenal.js';
import { ownMap } from '../dig.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: 15, fire: false };
const game = (o = {}) => createGame({ map: 'roed', seed: 3, rules: { mode: 'road', bots: 0, tour: 0, ...o }, bots: o.bots ?? 0 });
const run = (g, s, each) => { const all = []; for (let i = 0; i < s * 60; i++) { each?.(); step(g, idle, DT); all.push(...g.events.splice(0)); } return all; };
const at = (g, e, [x, z]) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), vx: 0, vz: 0, px: x, pz: z });
/** Which areas can be got to from one, on foot. */
function within(map, a) {
  const [x, z] = ROAD.starts[a], to = new Set(), N = map.size * 2, { L } = levels(map);
  for (let b = 0; b < 6; b++) { const [p, q] = ROAD.starts[b], f = flood(map, p, q, groundAt(map, p, q)), c = Math.floor(z + map.size) * N + Math.floor(x + map.size); if (f[c * L] >= 0) to.add(b); }
  return [...to];
}
/** Kill whatever is about, until the area is clear. */
function clear(g) { const all = []; for (let i = 0; i < 60 * 90 && !(g.wave.n && g.wave.rest > 0) && !g.winner; i++) { for (const e of g.ents) if (e.zombie && !e.dead) { e.hp = 0; e.dead = 1; } g.ents[0].hp = 5; step(g, idle, DT); all.push(...g.events.splice(0)); } return all; }

test('the mode is always on its own arena, and that goes up all the way', () => {
  assert.equal(placeFor('road', 'flats'), 'roed'); assert.equal(mapById('roed'), ROAD); assert.equal(AREAS.length, 6);
  const high = [0, 1, 2, 3, 4, 5].flatMap((a) => through(a)).map(([x, z]) => groundAt(ROAD, x, z));
  high.forEach((h, i) => assert.ok(!i || h > high[i - 1] - 0.6, `${i}: ${high[i - 1]} then ${h}`)); assert.ok(high.at(-1) > 34);
});
test('the rocks shut every area off from the next, and a charge opens one of them', () => {
  const g = game();
  for (let a = 0; a < 6; a++) assert.deepEqual(within(g.map, a), [a]);
  for (const [n] of PASSES.entries()) { gate(g, n, true); assert.ok(within(g.map, n).includes(n + 1) && within(g.map, n + 1).includes(n), `${n}`); gate(g, n, false); assert.deepEqual(within(g.map, n), [n]); }
  blow(g, ...PASSES[0].slice(0, 1), groundAt(g.map, 0, 86) + 1, 86, true, 3); assert.deepEqual(within(g.map, 0), [0], 'no rocket does it');
  const late = { ...g, map: ownMap(ROAD), routes: null }; gate(g, 2, true);
  for (const d of g.map.digs) blow(late, ...d.slice(0, 3)); // as whoever comes late hears of it
  assert.deepEqual(within(late.map, 2).sort(), [2, 3]);
});
test('everything lying about can be got to, and so can the boxes', () => {
  const g = game(), ok = ([x, z]) => clearings(g.map).some(([a, b]) => Math.hypot(a - x, b - z) < 1.3);
  for (const [, x, z] of ROAD.picks) assert.ok(ok([x, z]), `${x}, ${z}`);
  for (const p of [...ROAD.golds, ...BOXES, ...PASSES.slice(0, 5).map((_2, i) => spot(i, 5))]) assert.ok(ok(p) || offRoad(...p) < 1, `${p}`);
  for (let a = 0; a < 6; a++) { assert.ok(groundsIn(g.map, a).length > 4000); assert.ok(groundsIn(g.map, a).every(([x, z]) => clearOfRocks(x, z) && areaAt(x, z) === a)); }
});
test('an area at a time: clear it, set a charge, wait for the bang, and then the next lot', () => {
  const g = game(), e = g.ents[0]; assert.ok(g.road && g.wave.rest > 10 && !ready(g));
  assert.ok(g.picks.every((p) => (areaAt(p.x, p.z) ? p.wait === Infinity : !p.wait)), 'only what is in the first area');
  run(g, 15.2); assert.equal(g.wave.n, 1);
  run(g, 3); assert.ok(g.ents.filter((o) => o.zombie && !o.dead).every((o) => areaAt(o.x, o.z) === 0));
  clear(g); assert.ok(ready(g)); run(g, 30); assert.ok(ready(g) && g.wave.n === 1, 'they wait for us');
  at(g, e, spot(0, 4.3)); let news = run(g, SET - 0.5); assert.ok(!g.road.fuse && g.road.work > 0.7);
  news = run(g, 0.7); assert.ok(g.road.fuse > g.t && news.some((v) => v.type === 'road' && v.what === 'set'));
  at(g, e, spot(0, 16)); news = run(g, FUSE - 0.5); assert.equal(g.road.open, 0);
  news = run(g, 1); assert.ok(news.some((v) => v.what === 'blow' && v.n === 0) && g.road.open === 1 && g.road.at === 1 && within(g.map, 0).includes(1));
  assert.ok(!ready(g)); run(g, 5); assert.equal(g.wave.n, 2); assert.ok(g.picks.some((p) => areaAt(p.x, p.z) === 1 && !p.wait));
});
test('you can go back one area and no further, and nobody is shut in', () => {
  const g = game(), e = g.ents[0]; Object.assign(g.road, { at: 1, open: 1 }); gate(g, 0, true); Object.assign(g.wave, { n: 2, rest: 1e6 });
  gate(g, 1, true); Object.assign(g.road, { at: 2, open: 2 }); at(g, e, [-60, 80]); run(g, 1); assert.equal(g.road.shut, 0, 'not while somebody is there');
  at(g, e, [50, 100]); const news = run(g, 0.5); assert.ok(g.road.shut === 1 && news.some((v) => v.what === 'shut' && v.n === 0) && !within(g.map, 1).includes(0)); assert.ok(within(g.map, 1).includes(2));
  g.home = spot(1, 6); e.prime = 7; at(g, e, [-60, 80]); run(g, 2.4); assert.ok(areaAt(e.x, e.z) >= 1 && e.prime === 7, 'put back on the road, with what they had');
});
test('guns are unlocked along the way, and only changed at a tackle box while it is quiet', () => {
  for (const [i] of ARMS.entries()) assert.ok(AREAS.some((a) => a.guns.includes(i)), ARMS[i].name);
  for (let s = 0; s < 6; s++) for (const [i, a] of ARMS.entries()) { const got = allowed(s, a.kind === 'pistol' ? [0, 0, i, 0, 0, 3] : [i, 0, 9, 0, 0, 3]); assert.ok(unlockedIn(got[0]) <= s && unlockedIn(got[2]) <= s); if (unlockedIn(i) <= s) assert.ok(got[0] === i || got[2] === i); }
  const g = game(), e = g.ents[0]; at(g, e, [-60, 80]); run(g, 7);
  equip(g, e, [22, 0, 10, 0, 0, 3]); assert.notEqual(e.lo[0], 22, 'not out here'); at(g, e, BOXES[0]); assert.ok(atBox(g, e)); equip(g, e, [22, 0, 10, 0, 0, 3]); assert.deepEqual([e.lo[0], e.lo[2]], [22, 10]);
  equip(g, e, [19, 0, 9, 0, 0, 3]); assert.ok(unlockedIn(e.lo[0]) === 0, 'not yet'); g.road.at = g.road.open = SUMMIT; assert.equal(stageOf(g), SUMMIT); equip(g, e, [19, 0, 9, 0, 0, 3]); assert.equal(e.lo[0], 19);
  Object.assign(g.wave, { n: 6, rest: 0, left: 5, wait: 9, kind: { most: 1, every: 9 } }); assert.ok(!atBox(g, e));
});
test('the top is the end of it, and so is everybody going down', () => {
  const g = game(); Object.assign(g.road, { at: SUMMIT, open: SUMMIT, shut: 4 }); Object.assign(g.wave, { n: 5, rest: 0.1 }); g.home = [56, -88]; at(g, g.ents[0], [56, -84]);
  run(g, 0.3); assert.ok(g.wave.boss || g.ents.some((e) => e.zombie && e.score === 8), 'Codthulhu is up there'); clear(g); assert.equal(g.winner, g.ents[0]);
  const h = game(); run(h, 15.5); h.ents[0].hp = 0; h.ents[0].dead = 1; run(h, 0.2); assert.ok(h.winner?.zombie);
});
test('bots get up it by themselves', () => {
  const g = game({ bots: 4 }); g.ents[0].bot = true; let furthest = 0;
  for (let i = 0; i < 60 * 260 && !g.winner; i++) { step(g, null, DT); g.events.length = 0; furthest = Math.max(furthest, g.road.at); }
  assert.ok(furthest >= 2, `area ${furthest + 1}`);
});
