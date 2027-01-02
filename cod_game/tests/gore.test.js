import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGore, manner } from '../gore.js';
import { ARMS, CODMORE } from '../arsenal.js';
import { BURN, CRATER, CUT, EACH, HOLE, ROWS, STUMP, SLICE, TAILLESS, THROUGH, USUAL, bore, newHarm, placeOn, tall } from '../harm.js';
import { SILLY, silly, someSilly } from '../silly.js';

const cod = { id: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0 };
test('a railcod leaves no body behind: it is on the wall', () => {
  for (const spot of [{}, { along: 0.6 }, { along: -0.6 }, { up: 0.3 }, { up: -0.3 }]) {
    const gore = createGore(); gore.level = 1;
    gore.kill({ ...cod, ...spot }, 'rail', 0, 1, [1, 0.5, 0], 6);
    assert.equal(gore.count.bodies, 0);
    assert.ok(gore.count.drops > 40);
  }
  const shot = createGore();
  shot.kill(cod, 'shot', 0, 1, [1, 0.5, 0], 6);
  assert.equal(shot.count.bodies, 1, 'the ordinary gun does');
});

const arm = (name) => ARMS.find((a) => a.name.includes(name));
const dead = (level, how, far = 9) => { const gore = createGore(); gore.level = level; gore.hit(cod, 'shot', 0.3, 0.8, 0, -1, 0, [1, 0.5, 0], [1, 1, 0]); gore.kill({ ...cod }, how, 0, 1, [1, 0.5, 0], far); return gore.count; };
test('as usual, small arms leave a body and not much else; full gore and red tide, more and more', () => {
  const [calm, full, tide] = [0, 1, 2].map((l) => { let drops = 0; for (let i = 0; i < 30; i++) drops += dead(l, 'shot').drops; return drops / 30; });
  assert.ok(calm < 20 && full > calm * 2.5 && tide > full * 1.3, `${calm} ${full} ${tide}`);
  for (let i = 0; i < 20; i++) { const c = dead(0, 'shot'); assert.equal(c.bodies, 1); assert.equal(c.ropes, 0); assert.ok(c.chunks <= 2); }
  for (const how of ['slap', 'nade', 'rocket']) assert.equal(dead(0, how).bodies, 1, how);
});
test('what ought to blow somebody to pieces still does', () => {
  for (const [how, far] of [['shell', 2], ['both', 4], ['huge', 60], ['rocket', 1], ['nade', 1]]) { const c = dead(0, how, far); assert.equal(c.bodies, 0, how); assert.ok(c.chunks >= 8, `${how} ${c.chunks}`); }
  assert.equal(dead(0, 'shell', 9).bodies, 1, 'but not a shotgun from over there');
  assert.ok(dead(0, 'plate', 0).chunks >= 2, 'in half'); assert.equal(dead(0, 'plate', 0).bodies, 0);
  assert.equal(dead(0, 'squash').bodies, 0); assert.ok(dead(0, 'squash').chunks >= 3, 'flat, and both eyes');
});
test('every cause of death is one of the ways to go', () => {
  assert.equal(manner('sniper', arm('.50')), 'huge'); assert.equal(manner('sniper', arm('AWCod')), 'shot'); assert.equal(manner('nade', arm('.50')), 'nade');
  assert.equal(manner('shotgun', arm('870')), 'shell'); assert.equal(manner('slap', null, true), 'plate'); assert.equal(manner('slap'), 'slap');
  for (const how of ['salvo', 'tank', 'lob', 'keg', 'charge']) assert.equal(manner(how), 'rocket'); for (const how of ['codmore', 'codty']) assert.equal(manner(how), 'nade');
  assert.equal(manner('squash'), 'squash'); assert.equal(manner('zap'), 'zap'); assert.equal(manner('rubble'), 'shot'); assert.ok(CODMORE);
});
test('a hit lands where it landed: nose at -0.5, and on the side it came from', () => {
  const e = { x: 5, y: 1, z: 5, yaw: 0 }, size = [0.72, 0.95, 2.1]; // facing -z
  const p = placeOn(e, size, [5.3, 1.1, 5 - 0.8], -1, 0); assert.ok(Math.abs(p.z + 0.8 / 2.1) < 1e-9 && p.side === 1 && p.y > 0);
  assert.equal(placeOn(e, size, [4.7, 1, 5], 1, 0).side, -1); assert.ok(placeOn(e, size, [5, 1, 5.9], 0, -1).z > 0.4);
  const q = placeOn({ ...e, yaw: Math.PI / 2 }, size, [5 - 0.8, 1, 5], 0, 1); assert.ok(Math.abs(q.z + 0.8 / 2.1) < 1e-9, 'facing -x'); assert.equal(q.side, 1);
  assert.ok(placeOn(e, size, [5, 9, 5], 1, 0).y <= tall(0) * 1.25 + 1e-9);
});
test('each has a row of wounds, which its body keeps and which makes room for the newest', () => {
  const h = newHarm(), at = { z: 0, y: 0, side: -1 };
  assert.equal(h.row(3), 0); h.add(3, CRATER, at, 0.06); const r = h.row(3); assert.ok(r > 0); assert.ok(h.data[(r * EACH) * 4 + 2] < 0, 'the left side');
  for (let i = 0; i < 30; i++) h.add(3, HOLE, at, 0.02);
  assert.equal(h.count(3), USUAL); assert.ok(h.kinds(3).includes(CRATER), 'holes make room first');
  h.add(3, TAILLESS, { ...at, z: STUMP }, 0.01); h.add(3, TAILLESS, { ...at, z: STUMP }, 0.01); assert.equal(h.kinds(3).filter((k) => k === TAILLESS).length, 1, 'one tail each'); assert.ok(h.tailless(3));
  assert.deepEqual(h.fresh(), [r]); assert.deepEqual(h.fresh(), []);
  assert.equal(h.leave(3), r); assert.equal(h.row(3), 0); h.add(3, CUT, at, 0.1); assert.notEqual(h.row(3), r, 'a new life, a new row');
  const mine = h.row(3); for (let i = 10; i < 10 + ROWS * 3; i++) { h.add(i, BURN, at, 0.1); h.leave(i); } assert.equal(h.row(3), mine); assert.equal(h.kinds(3)[0], CUT, 'never taken from the living');
});
test('bigger guns make bigger holes, and some go right through', () => {
  const r = (n) => bore(15, arm(n)).r; assert.ok(r('MP Cod5') < r('M4') && r('M4') < r('AWCod') && r('AWCod') < r('.50')); assert.ok(bore(15, arm('.50')).through && !bore(15, arm('M4')).through); assert.ok(bore(8, null).through);
  const gore = createGore(); gore.hit(cod, 'shot', 0.3, 0.8, 0, -1, 0, [1, 1, 1], [1, 1, 1], 1, undefined, { bore: bore(15, arm('AWCod')) }); assert.deepEqual(gore.harm.kinds(1), [THROUGH]);
  gore.marking = false; gore.hit(cod, 'shot', 0.3, 0.8, 0, -1, 0, [1, 1, 1], [1, 1, 1]); assert.equal(gore.harm.count(1), 0, 'and none with the switch off');
});
test('full gore and red tide are only ever asked for, and only look different', () => {
  for (const id of ['gore', 'gush']) assert.ok(SILLY.find((s) => s.id === id).looks);
  for (let i = 0; i < 300; i++) { const n = someSilly(3); assert.ok(!silly({ silly: n }, 'gore') && !silly({ silly: n }, 'gush')); }
});

test('a juggernaut has room for many holes, each the size the bullet makes, and blades take slices off it', () => {
  const big = { ...cod, big: 2.2 }, dims = [1.6, 2.1, 4.6], [small, large] = [createGore(), createGore()], b = bore(15, arm('.50'));
  small.hit(cod, 'shot', 0.3, 0.8, 0, -1, 0, [1, 1, 1], [1, 1, 1], 1, undefined, { bore: b }); const r1 = small.harm.data[small.harm.row(1) * EACH * 4 + 2] * 2.1;
  for (let i = 0; i < 40; i++) large.hit(big, 'shot', 0.3, 1.4, -1.5 + i * 0.07, -1, 0, [1, 1, 1], [1, 1, 1], 1, undefined, { dims, mid: 1.4, bore: b });
  assert.equal(large.harm.count(1), EACH); assert.ok(large.harm.kinds(1).every((k) => k === THROUGH)); assert.ok(Math.abs(large.harm.data[large.harm.row(1) * EACH * 4 + 2] * dims[2] - r1) < 1e-6, 'the same width in metres');
  large.clear(); for (let i = 0; i < 12; i++) large.hit(big, 'slap', 0.3, 1.6, 0, -1, 0, [1, 1, 1], [1, 1, 1], 1, undefined, { dims, mid: 1.4, cuts: true }); assert.ok(large.harm.kinds(1).includes(SLICE) && !large.harm.tailless(1));
});

test('a gilled suit stays on a body, and on each piece of one', () => {
  const weed = { tints: [[0.3, 0.4, 0.2], [0.5, 0.5, 0.2]], tall: 1, wide: 1, suit: [0.3, 0.3, 0.2] };
  for (const how of ['shot', 'huge', 'plate', 'nade']) for (let luck = 1; luck <= 20; luck++) {
    const drawn = (suit) => { const real = Math.random; let k = luck * 7919; Math.random = () => (k = (k * 16807) % 2147483647) / 2147483647; try { return count(suit); } finally { Math.random = real; } }; // the same luck for both, or one may fly into more pieces
    const count = (suit) => { const gore = createGore(); gore.kill({ ...cod }, how, 0, 1, [0.3, 0.3, 0.2], how === 'shot' ? 9 : 1, suit ? { suit: weed, build: 0 } : null); const list = []; gore.draw(list, [], []); return list.length / 24; };
    assert.ok(drawn(true) > drawn(false) + 12, `${how} ${luck}`);
  }
});
