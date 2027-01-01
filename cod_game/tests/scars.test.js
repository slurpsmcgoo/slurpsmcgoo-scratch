// Bullet holes, scorch marks and slashes: they lie on what was hit, there are only so many, and they go with their wall.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newScars, surface } from '../scars.js';

const wall = { x: 0, z: -3, w: 2, d: 0.5, h: 3 }; // its near face is at z = -2.5
const world = (boxes = [wall]) => ({ map: { size: 20, boxes, hills: [], digs: [] }, near: (map) => map.boxes });
const half = () => 0.5;

test('a mark lies just off the face that was hit, and there is none in the open', () => {
  const { map, near } = world(), s = newScars(near);
  assert.ok(s.hole(map, 0.5, 1.5, -2.45, 1, half));
  for (const [at] of s.list()) { assert.ok(at[2] > -2.5 && at[2] < -2.4, `off the wall at ${at}`); assert.ok(Math.abs(at[0] - 0.5) < 1e-9 && Math.abs(at[1] - 1.5) < 1e-9); }
  assert.deepEqual(surface(map, near, 0, 1, -2.5).n, [0, 0, 1]);
  assert.deepEqual(surface(map, near, 2, 1, -3).n, [1, 0, 0]);
  assert.deepEqual(surface(map, near, 0, 3, -3).n, [0, 1, 0]);
  assert.deepEqual(surface(map, near, 9, 0.05, 9).n, [0, 1, 0]);
  const n = s.count;
  assert.equal(s.hole(map, 8, 4, 8), false);
  assert.equal(s.slash(map, 8, 4, 8), false);
  assert.equal(s.count, n);
});

test('leaves and glass take no marks, and outside the arena there is nothing', () => {
  for (const kind of ['leaf', 'bark', 'glass']) { const { map, near } = world([{ ...wall, [kind]: true }]); assert.equal(newScars(near).hole(map, 0, 1.5, -2.5), false, kind); }
  const { map } = world(); assert.equal(newScars(() => undefined).hole(map, 0, 5, 900), false);
});

test('a second bullet through the same hole makes no new one', () => {
  const { map, near } = world(), s = newScars(near);
  s.hole(map, 0, 1, -2.5); const n = s.count;
  assert.equal(s.hole(map, 0.02, 1, -2.5), false); assert.equal(s.count, n);
  assert.ok(s.hole(map, 0.3, 1, -2.5));
});

test('the oldest go first once there are enough', () => {
  const { map, near } = world(), s = newScars(near, 20);
  for (let i = 0; i < 50; i++) s.hole(map, -1.5 + i * 0.07, 1, -2.5, 1, half);
  assert.equal(s.count, 20);
  assert.ok(s.list().every(([at]) => at[0] > 1.2), 'the newest are kept');
});

test('a blast blackens the floor and the wall beside it, and nothing when high in the air', () => {
  const { map, near } = world(), s = newScars(near);
  assert.ok(s.scorch(map, 0, 0.3, -2, 1, half));
  const sizes = s.list().map(([, , size]) => size);
  assert.ok(sizes.some((v) => v[1] === 0.02) && sizes.some((v) => v[0] === 0.02), 'some flat on the floor, some on the wall');
  assert.equal(newScars(near).scorch(map, 8, 9, 8, 1), false);
});

test('marks go with their wall, and those on the ground stay', () => {
  const { map, near } = world(), s = newScars(near);
  s.slash(map, 0, 1, -2.5, false, half); s.hole(map, 6, 0, 6, 1, half); s.changed();
  s.check(map, 0, 0, Infinity); assert.equal(s.count, 3); assert.equal(s.changed(), false, 'nothing to redraw');
  map.boxes = []; s.check(map, 0, 0, Infinity);
  assert.equal(s.count, 2); assert.equal(s.changed(), true);
  s.clear(); assert.equal(s.count, 0);
});

test('there is a switch for them, on unless someone turns it off', () => {
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /id="scars"[^>]*aria-checked="true"[^>]*>Bullet holes and scars: on</);
});
