import './plain.mjs';
// The cod shield, what gets round it, and how plates fly.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGore } from '../gore.js';
import { ARMOR, COOK, MAX_HP, PLATES, createGame, eyes, middle, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
/** Us, and somebody `gap` metres ahead with a shield, facing `yaw` (0 is away from us). */
function attack(w, yaw, { gap = 5, deep = false, seconds = 3, armor = ARMOR } = {}) {
  const g = createGame({ bots: 1, map: 'flats', rules: { guns: 'all' } }), [me, foe] = g.ents, seen = [];
  g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
  Object.assign(foe, { bot: false, remote: true, armor });
  Object.assign(me, { cool: 0 });
  let t = 0;
  for (; t < seconds && !foe.dead; t += DT) {
    Object.assign(me, { x: 0, z: 20, y: 0, vx: 0, vz: 0 });
    Object.assign(foe, { x: 0, z: 20 - gap, y: 0, yaw, shield: 0, vx: 0, vz: 0 });
    step(g, { ...idle, w, deep, fire: true, pitch: Math.atan2(middle(foe) - eyes(me), gap) }, DT);
    seen.push(...g.events.splice(0));
  }
  return { foe, seen, t };
}
const guards = (r) => r.seen.filter((e) => e.type === 'guard').length;
test('it covers the front and both sides, and nothing behind', () => {
  for (const yaw of [Math.PI, Math.PI / 2, -Math.PI / 2, 1.2]) assert.ok(guards(attack(0, yaw, { seconds: 0.6 })) >= 3, `${yaw}`);
  for (const yaw of [0, 0.8, -0.8]) { const r = attack(0, yaw); assert.ok(r.foe.dead && !guards(r), `${yaw}`); }
});
test('whoever dies behind it says which way it faced, so that the mess can stay in', () => {
  const died = (r) => r.seen.find((e) => e.type === 'cod');
  assert.equal(died(attack(0, 0.5)).ward, 0.5);
  assert.equal(died(attack(0, 0.5, { armor: 0 })).ward, undefined);
});
test('a microwave cooks what is behind it, no slower', () => {
  const [a, b] = [ARMOR, 0].map((armor) => attack(5, Math.PI, { armor }));
  assert.ok(a.foe.dead && Math.abs(a.t - b.t) < 0.02 && a.t < COOK + 0.2 && !guards(a), `${a.t} ${b.t}`);
});
test('blood stays inside a shield, and leaves by the open side', () => {
  const g = createGame({ bots: 0 }), e = { id: 1, x: -12, y: 0, z: 14, yaw: 0, vx: 0, vz: 0 };
  const where = (shielded) => {
    const gore = createGore();
    let ahead = 0, behind = 0;
    if (shielded) gore.ward(e, 0);
    gore.kill(e, 'shell', 0, -1, [1, 0.3, 0.2], 1); // shot from behind: it all goes forward
    for (let i = 0; i < 24; i++) gore.step(DT, g.map);
    const loose = [];
    gore.draw([], loose, []);
    for (let i = 0; i < loose.length; i += 24) { const z = loose[i + 14]; if (z < 12.4) ahead++; if (z > 14) behind++; }
    return { ahead, behind };
  };
  const [bare, kept] = [where(false), where(true)];
  assert.ok(kept.ahead < bare.ahead * 0.5, `${JSON.stringify([bare, kept])}`);
});
/** Where a plate goes: [x, y, z, vx, vy, vz] at each step. */
function throwPlate(deep, { pitch = 0, z = 0, yaw = 0 } = {}) {
  const g = createGame({ bots: 0, map: 'flats', rules: { guns: 'all' } }), [me] = g.ents, path = [];
  g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
  Object.assign(me, { x: 0, z, y: 0, cool: 0 });
  step(g, { ...idle, w: 4, deep, fire: true, pitch, yaw }, DT);
  for (let i = 0; i < 400 && g.shots.length; i++) { const [s] = g.shots; path.push([s.x, s.y, s.z, s.vx, s.vy, s.vz]); step(g, idle, DT); }
  assert.equal(me.plates, PLATES - 1);
  return path;
}
test('a level plate sinks as it goes, then swerves off to one side', () => {
  const p = throwPlate(false), low = p.findIndex((q) => q[4] > 0), at = (z) => p.find((q) => q[2] < z);
  assert.ok(at(-5)[1] > at(-10)[1] + 0.2, 'it drops');
  assert.ok(Math.abs(p[low - 1][2]) > 9 && Math.abs(p[low - 1][0]) < 0.5, `straight until it touches: ${p[low - 1]}`);
  assert.ok(Math.abs(p[low + 25][0]) > 1.5, `${p[low + 25]}`);
});
test('one on its edge is quicker, keeps straight, hops, and jumps up off walls', () => {
  const flat = throwPlate(false), edge = throwPlate(true), speed = (q) => Math.hypot(q[3], q[5]);
  assert.ok(speed(edge[5]) > speed(flat[5]) * 1.25);
  const wall = edge.findIndex((q) => q[5] > 0);
  assert.ok(edge.slice(0, wall).every((q) => Math.abs(q[0]) < 0.6) && edge.slice(0, wall).some((q) => q[4] > 1.5), 'straight, and hopping');
  assert.ok(edge[wall][4] > 5, `up off the wall: ${edge[wall]}`);
});
test('and it has to be closer to cut', () => {
  const cuts = (deep, aside) => {
    const g = createGame({ bots: 1, map: 'flats', rules: { guns: 'all', armor: 0 } }), [me, foe] = g.ents;
    g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
    Object.assign(me, { x: 0, z: 0, y: 0, cool: 0 });
    Object.assign(foe, { bot: false, remote: true });
    for (let i = 0; i < 40; i++) { Object.assign(foe, { x: aside, z: -6, y: 0, yaw: 0, shield: 0, vx: 0, vz: 0 }); step(g, { ...idle, w: 4, deep, fire: !i }, DT); }
    return MAX_HP - foe.hp;
  };
  assert.deepEqual([cuts(false, 0), cuts(true, 0)], [MAX_HP, MAX_HP]);
  assert.ok(cuts(false, 0.9) > 0 && cuts(true, 0.9) === 0, `${cuts(false, 0.9)} ${cuts(true, 0.9)}`);
});
