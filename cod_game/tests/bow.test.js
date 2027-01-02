// The codbow, the railcod as it is now, the American machine gun, the minigun and the sticky grenade.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ASSAULTS, MAPS } from '../maps.js';
import { BOLTS, BOW, DRAW, MAX_HP, RAILS, WEAPONS, beatOf, createGame, fire, heading, kindOf, numberOf, other, rail, spreadOf, step } from '../sim.js';
import { CLINGER, NADES, cleanLoadout, gunOf } from '../arsenal.js';
import { Guest, packShot, unpackShot } from '../online.js';
import { dent } from '../tank.js';
import { cleanRules, keptRules } from '../rules.js';
import { manner } from '../gore.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: 0, fire: false };
/** An empty arena with a wall 20 m ahead of us, and cod at these distances. */
function row(...at) {
  const g = createGame({ bots: at.length, map: 'flats', rules: { guns: 'all', gold: 0 } });
  g.map.boxes = [{ x: 0, z: -12, w: 6, d: 0.2, h: 4 }]; g.map.cells = null; g.golds = []; g.picks = [];
  Object.assign(g.ents[0], { x: 0, y: 0, z: 8, yaw: 0, shield: 0, cool: 0 });
  at.forEach((d, i) => Object.assign(g.ents[i + 1], { bot: false, remote: true, yaw: 0, x: 0, y: 0, z: 8 - d, shield: 0, hp: MAX_HP, armor: 0 }));
  return g;
}
const run = (g, s, input = idle) => { const seen = []; for (let t = 0; t < s; t += DT) { step(g, input, DT); seen.push(...g.events.splice(0)); } return seen; };

test('a bolt is slow, falls, and takes everybody in line to the wall with it', () => {
  const g = row(6, 9, 12), [me] = g.ents;
  me.w = BOW; fire(g, me, heading(0, 0.01));
  assert.equal(me.bolts, BOLTS - 1);
  assert.equal(run(g, 0.04).filter((e) => e.type === 'cod').length, 0, 'not there yet');
  const got = run(g, 0.5), down = got.filter((e) => e.type === 'cod');
  assert.deepEqual(down.map((e) => [e.id, e.how]), [[1, 'bow'], [2, 'bow'], [3, 'bow']]);
  for (const e of down) assert.ok(Math.abs(e.at[2] + 11.8) < 0.05, `in the wall: ${e.at}`);
  const end = got.find((e) => e.type === 'splat' && e.id === -1); assert.ok(end.way[1] < -0.02 && Math.abs(end.z + 11.8) < 0.1, 'and the bolt sticks in it');
  const far = row(); far.map.boxes = []; far.map.cells = null; Object.assign(far.ents[0], { w: BOW, z: 20 }); fire(far, far.ents[0], [0, 0, -1]);
  const land = run(far, 1.5).find((e) => e.type === 'splat'); assert.ok(land && land.z > -14 && land.z < 2, `down after ${20 - land?.z} m`);
});
test('a bolt is stopped by a shield, and by a wall', () => {
  const g = row(6, 9); g.ents[1].armor = 3; g.ents[1].yaw = Math.PI; g.ents[0].w = BOW; fire(g, g.ents[0], heading(0, 0));
  const all = run(g, 0.5); assert.ok(!all.some((e) => e.type === 'cod')); assert.equal(g.shots.length, 0);
  const h = row(24); h.ents[0].w = BOW; fire(h, h.ents[0], heading(0, 0.02)); assert.ok(!run(h, 0.8).some((e) => e.type === 'cod'));
});
test('a codbow is drawn again between bolts, lies on every arena, and its number comes and goes', () => {
  const g = row(), shots = run(g, DRAW * 2 + 0.5, { ...idle, w: BOW, fire: true }).filter((e) => e.type === 'shot'); assert.equal(shots.length, 2 + +(0.5 > 0.4));
  assert.deepEqual([kindOf(BOW), numberOf('bow'), WEAPONS[BOW].name, gunOf({ lo: [0, 0, 9, 0, 0, 3, 0, 0], w: BOW })], ['bow', BOW, 'Codbow', null]);
  const s = { id: 3, by: 1, x: 1, y: 2, z: 3, vx: 4, vy: 5, vz: 6, life: 3, spin: 0, bolt: true }; assert.deepEqual(unpackShot(packShot({ id: 1, shot: s })).shot, s);
  let none = 0;
  for (const m of MAPS) { const at = createGame({ bots: 0, map: m.id }).picks.filter((p) => p.kind === 'bow'); if (at.length) { assert.equal(at.length, 2, m.id); assert.ok(Math.abs(at[0].x + at[1].x) + Math.abs(at[0].z + at[1].z) < 1e-9, m.id); } else none++; }
  assert.ok(none < MAPS.length / 5, `${none} arenas without`);
});
test('settings: the codbow can be turned off, two places mean nothing, and old settings gain it', () => {
  const all = cleanRules({}).arms; assert.ok((all >> BOW) & 1);
  assert.equal(cleanRules({ arms: all - (1 << BOW) }).arms, all - (1 << BOW));
  for (const bit of [15, 16]) assert.equal(cleanRules({ arms: 1 + (1 << bit) }).arms, all);
  assert.equal(keptRules({ arms: 2047, weapons: 15, crowd: 1, sky: 1 }).arms, all); assert.equal(keptRules({ arms: 5, weapons: 15, crowd: 1, sky: 1 }).arms, 5);
});
test('a railcod has one way of firing: through every wall, with no help, and few of them', () => {
  const g = row(6, 24, 27), [me] = g.ents;
  assert.deepEqual([me.rails, other(g, 1)], [RAILS, false]);
  rail(g, me, heading(0, -0.01));
  assert.deepEqual(g.events.filter((e) => e.type === 'cod').map((e) => [e.id, e.how, e.at]), [[1, 'deep', undefined], [2, 'deep', undefined], [3, 'deep', undefined]]);
  const h = row(); rail(h, h.ents[0], heading(0)); assert.equal(h.ents[0].rails, RAILS - 1);
  assert.deepEqual([manner('deep'), manner('bow'), manner('sticky')], ['hole', 'rail', 'rocket']);
});
test('the defenders of the Bilge have the American machine gun: half as fast, and each round hits harder', () => {
  const at = (map) => createGame({ bots: 10, map, rules: { mode: 'landing', cods: 64, hard: 1 } }).tanks.filter((t) => t.kind === 'nest');
  const ours = at('codennes'), theirs = at(ASSAULTS.find((m) => !m.front.swap).id);
  assert.ok(ours.length > 5 && ours.every((t) => t.slow) && theirs.length > 5 && theirs.every((t) => !t.slow));
  assert.ok(beatOf(ours[0]) > beatOf(theirs[0]) * 2);
});
test('a minigun is wild while you swim, and steadier standing still', () => {
  const e = { w: 6, bloom: 6, vx: 0, vz: 0 }; const still = spreadOf(e); e.vz = 7; assert.ok(spreadOf(e) > still * 2);
});
test('a sticky grenade stays on whoever it hits, goes along with them, and two seconds later is the end of them', () => {
  const g = createGame({ bots: 2, map: 'flats', rules: { kits: 2, gold: 0 } }); g.map.boxes = []; g.map.cells = null; g.picks = []; g.golds = [];
  const [a, b, c] = g.ents; for (const e of g.ents) { e.next = cleanLoadout([2, 0, 9, 0, CLINGER, 3]); e.bot = false; }
  Object.assign(a, { x: 0, y: 0, z: 8, shield: 0, lo: a.next, nades: 2, tossed: 0 }); Object.assign(b, { x: 0, y: 0, z: 1, shield: 0, hp: 5 }); Object.assign(c, { x: 9, y: 0, z: 1, shield: 0, hp: 5 });
  assert.equal(NADES[a.lo[4]].name, 'Stickleback');
  const first = [...run(g, 0.02, { ...idle, toss: true, w: 15 }), ...run(g, 1.2, { ...idle, w: 15 })], stuck = first.find((e) => e.type === 'stuck');
  assert.deepEqual([stuck.on, stuck.kind], [1, CLINGER]);
  b.x = 6; run(g, 0.1); assert.ok(Math.abs(g.mines.find((m) => m.on === 1).x - 6) < 1, 'it goes along');
  const end = run(g, 1.6), cod = end.find((e) => e.type === 'cod' && e.id === 1); assert.deepEqual([cod.how, cod.by], ['sticky', 0]); assert.ok(!g.mines.some((m) => m.by === 0));
});

test('whoever is in a codvee when a railcod or a bolt wrecks it dies with it, and guests are told', () => {
  for (const how of ['deep', 'bow']) {
    const g = createGame({ map: 'city', bots: 2, rules: cleanRules({ mode: 'solo', cods: 3, tour: 0 }) }), [me, it] = g.ents, t = g.tanks.find((q) => q.kind === 'codvee');
    me.shield = it.shield = 0; t.by = it.id; it.tank = t.i + 1; g.events.length = 0;
    dent(g, t, me.id, how, 99);
    const e = g.events.find((q) => q.type === 'cod');
    assert.deepEqual([e.id, e.by, e.how, e.tank, e.dir], [it.id, me.id, how, true, undefined]);
    assert.ok(Guest.prototype.sound.call({ g }, e), 'a guest takes it for a proper message');
  }
});
