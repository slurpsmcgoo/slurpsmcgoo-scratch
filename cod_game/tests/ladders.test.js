import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dig, holds } from '../dig.js';
import { createGame, ladderAt, step } from '../sim.js';

const DT = 1 / 60, up = (l, more = {}) => ({ x: 0, z: 1, yaw: Math.atan2(-l.dx, -l.dz), pitch: 0, ...more });
const put = (g, l, y = 0, off = 1.6) => Object.assign(g.ents[0], { x: l.x - l.dx * off, z: l.z - l.dz * off, y, vx: 0, vy: 0, vz: 0, dead: 0, grounded: !y });
const city = (rules) => createGame({ map: 'city', bots: 0, rules });

test('every ladder in the city gets you onto the roof, and there are two to a building', () => {
  const g = city(), [e] = g.ents;
  assert.equal(g.map.ladders.length, 28);
  for (const l of g.map.ladders) {
    put(g, l);
    let on = false;
    for (let t = 0; t < 8 && !on; t += DT) { step(g, up(l), DT); on = e.grounded && e.y > l.top - 1.2 && (e.x - l.x) * l.dx + (e.z - l.z) * l.dz > 2.4; }
    assert.ok(on, `${l.x},${l.z}: ${e.y}`);
  }
});
test('stop and you hang on, back off or jump and you drop', () => {
  const g = city(), [e] = g.ents, l = g.map.ladders[4], still = { x: 0, z: 0, yaw: 0, pitch: 0 };
  put(g, l, 8, 0.1);
  for (let i = 0; i < 60; i++) step(g, still, DT);
  assert.ok(e.y > 7 && e.y < 8, `${e.y}`);
  for (let i = 0; i < 90; i++) step(g, up(l, { z: -1 }), DT);
  assert.ok(e.y < 0.5, `${e.y}`);
});
test('a ladder with no wall behind it holds nobody, and other matches keep theirs', () => {
  const g = city(), [e] = g.ents, l = g.map.ladders[4];
  put(g, l, 5, 0.1);
  assert.ok(ladderAt(g.map, e));
  dig(g.map, l.x + l.dx * 1.7, 5, l.z + l.dz * 1.7, 2.5);
  assert.ok(!holds(g.map, l, 5.3) && !ladderAt(g.map, e));
  const other = city();
  assert.ok(holds(other.map, l, 5.3));
});
test('zombies come up after you', () => {
  for (const n of [4, 16]) {
    const g = createGame({ seed: 3 + n, map: 'city', bots: 0, rules: { mode: 'zombies' } }), [e] = g.ents, l = g.map.ladders[n];
    let most = 0;
    for (let i = 0; i < 60 * 60 && most < 2; i++) {
      Object.assign(e, { hp: 5, dead: 0, shield: 0, x: l.x + l.dx * 5, z: l.z, vx: 0, vz: 0 });
      if (i < 2) e.y = l.top + 1;
      step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, DT);
      g.events.length = 0;
      most = Math.max(most, g.ents.filter((z) => z.zombie && !z.dead && z.y > l.top - 1.3).length);
    }
    assert.ok(most >= 2, `${n}: ${most}`);
  }
});
