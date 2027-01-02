// The Flash Freezer: solid, brittle, and then thawed. And the charges of Cod Team Six, which tick.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FREEZER, FROST, MAX_HP, WEAPONS, createGame, fire, freeze, give, heading, kindOf, numberOf, step, wound } from '../sim.js';
import { cleanRules, keptRules } from '../rules.js';
import { FUSE, guns } from '../six.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: FREEZER, fire: false };
const run = (g, s, input = idle, each = () => {}) => { const seen = []; for (let t = 0; t < s; t += DT) { step(g, input, DT); each(); seen.push(...g.events.splice(0).map((e) => ({ ...e, t: g.t }))); } return seen; };
/** Us with a full one, and somebody that far ahead on bare ground. */
function pair(far = 4, more = {}) {
  const g = createGame({ map: 'flats', bots: 1, seed: 5, rules: cleanRules({ mode: 'solo', cods: 2, tour: 0, guns: 'all', gold: 0, ...more }) }), [me, it] = g.ents;
  g.map.boxes = []; g.map.cells = null; g.map.kegs = []; g.picks = []; g.golds = [];
  Object.assign(me, { x: 0, y: 0, z: 8, yaw: 0, w: FREEZER, shield: 0, cool: 0 });
  Object.assign(it, { bot: false, remote: true, x: 0, y: 0, z: 8 - far, yaw: 0, shield: 0, hp: MAX_HP, armor: 0 });
  return [g, me, it];
}
const blow = (g, s = 1) => run(g, s, { ...idle, fire: true });

test('its number, its name and its place in the settings', () => {
  assert.equal(WEAPONS[FREEZER].name, 'Flash Freezer'); assert.equal(kindOf(FREEZER), 'freeze'); assert.equal(numberOf('freeze'), FREEZER);
  assert.ok((cleanRules({}).arms >> FREEZER) & 1);
  assert.ok((keptRules({ sky: 1, crowd: 1, weapons: 18, arms: 2047 + (1 << 17) }).arms >> FREEZER) & 1, 'whoever had them all has this one too');
  assert.ok(!((keptRules({ sky: 1, crowd: 1, weapons: 18, arms: 3 }).arms >> FREEZER) & 1), 'and whoever picked a few has those');
  for (const map of ['flats', 'city', 'house']) assert.equal(createGame({ map, rules: cleanRules({}) }).picks.filter((p) => p.kind === 'freeze').length, 2, map);
});
test('under a second in its beam and a cod is solid: it can’t move or fire, and two seconds later it can', () => {
  const [g, me, it] = pair(), seen = blow(g), when = seen.find((e) => e.type === 'freeze');
  assert.deepEqual([when.id, when.by], [1, 0]); assert.ok(it.frozen > 0 && it.hp === MAX_HP && me.frost < FROST, 'cold, but not hurt');
  const thaw = run(g, 3, idle, () => {}); assert.ok(!thaw.some((e) => e.type === 'cod') && it.frozen === 0 && it.hp === MAX_HP);
  Object.assign(me, { remote: false }); freeze(g, me, 1); const at = [me.x, me.z], tried = run(g, 1, { ...idle, z: 1, fire: true, jump: true });
  assert.ok(Math.hypot(me.x - at[0], me.z - at[1]) < 0.05 && !tried.some((e) => e.type === 'frost'));
  run(g, 2); run(g, 1, { ...idle, z: 1 }); assert.ok(Math.hypot(me.x - at[0], me.z - at[1]) > 1, 'and off again');
});
test('once thawed it takes a while before anybody can be frozen again, and out of the beam one warms up', () => {
  const [g, , it] = pair(); blow(g); for (let i = 0; i < 200 && it.frozen > 0; i++) run(g, DT);
  assert.ok(it.thawed > 1); assert.ok(!blow(g, 1).some((e) => e.type === 'freeze')); assert.ok(blow(g, 2).some((e) => e.type === 'freeze'));
  const [q, , other] = pair(); blow(q, 0.3); assert.ok(other.cold > 0.2); run(q, 2.5); assert.equal(other.cold, 0);
});
test('frozen, the least thing is the end of it, shield and all, and it says what did it', () => {
  for (const how of ['shot', 'saw', 'slap']) {
    const [g, , it] = pair(); blow(g); g.events.length = 0; it.armor = 3; wound(g, it, 0, 0.5, 0, how);
    const e = g.events.find((q) => q.type === 'cod'); assert.deepEqual([e.id, e.by, e.how, e.with], [1, 0, 'shatter', how]);
  }
});
test('frozen in the air, it comes down in pieces, and that counts for whoever froze it. On the ground it stands', () => {
  const [g, , it] = pair(); Object.assign(it, { remote: false, y: 2.5, grounded: false }); freeze(g, it, 0); assert.ok(it.brittle);
  const e = run(g, 1.5).find((q) => q.type === 'cod'); assert.deepEqual([e.id, e.by, e.how, e.with], [1, 0, 'shatter', 'fall']);
  const [q, , low] = pair(); freeze(q, low, 0); assert.ok(!low.brittle && !run(q, 3).some((v) => v.type === 'cod'));
});
test('a microwave only thaws it, and walls and distance stop it', () => {
  const [g, me, it] = pair(); blow(g); give(me, 'zap', g); me.w = 5; me.cool = 0; fire(g, me, heading(0, 0)); run(g, 0.3); assert.ok(!(it.frozen > 0) && !it.dead);
  const [q] = pair(12); assert.ok(!blow(q).some((e) => e.type === 'freeze'));
  const [w] = pair(5); w.map.boxes = [{ x: 0, z: 6, w: 4, d: 0.2, h: 4 }]; w.map.cells = null; assert.ok(!blow(w).some((e) => e.type === 'freeze'));
});
test('bots freeze somebody and then reach for something else', () => {
  let froze = 0, broke = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = createGame({ map: 'quarry', level: 'hard', bots: 8, seed, ghost: true, rules: cleanRules({ mode: 'solo', cods: 8, tour: 0, guns: 'all', arms: 1 | (1 << 9) | (1 << FREEZER) }) });
    for (const e of run(g, 60)) { froze += e.type === 'freeze'; broke += e.type === 'cod' && e.how === 'shatter'; }
  }
  assert.ok(froze > 4 && broke > 2, `${froze} frozen, ${broke} broken`);
});
test('Cod Team Six: a charge that is set ticks, for everybody to hear, and then does for the gun', () => {
  const g = createGame({ map: 'codworth', seed: 3, rules: cleanRules({ mode: 'six', squad: 1, foes: 10, tour: 0 }) }), [me] = g.ents, t = guns(g)[0];
  for (const e of g.ents) if (e.team) Object.assign(e, { off: true });
  const stay = () => Object.assign(me, { boat: 0, x: t.x + 2.6, z: t.z, y: t.y, hp: 5, dead: 0 }); stay();
  const seen = run(g, 9, { ...idle, w: 15 }, stay), set = seen.find((e) => e.type === 'six' && e.what === 'set'); assert.ok(set && set.tank === t.i && set.s === FUSE); assert.ok(t.hp > 0, 'not yet');
  const more = run(g, FUSE, { ...idle, w: 15 }, stay), down = more.find((e) => e.type === 'tank' && e.what === 'down'); assert.ok(down && Math.abs(down.t - set.t - FUSE) < 0.2);
});
