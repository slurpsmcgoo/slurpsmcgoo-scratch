// The smoke over a wreck, and rounds that bounce.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BURNS, CLIMB, TOP, glance, puffs } from '../trails.js';

const p = { x: 5, y: 1, z: -3, k: 1, t: 100 };

test('a plume climbs from nothing, stands for a while and is gone', () => {
  const high = (now) => Math.max(0, ...puffs(p, now, 150).map((q) => q.at[1] - p.y));
  assert.equal(puffs(p, 100, 150).length, 0);
  assert.ok(high(102) > 2 && high(102) < TOP / 2);
  assert.ok(high(100 + CLIMB + 1) > TOP * 0.95);
  assert.ok(puffs(p, 120, 150).length >= 148);
  const last = puffs(p, 100 + BURNS + CLIMB / 2, 150);
  assert.ok(last.length > 0 && last.every((q) => q.up > 0.45), 'what is left is high up');
  assert.equal(puffs(p, 100 + BURNS + CLIMB + 0.1, 150).length, 0);
});

test('a cod behind the bottom of a plume can be seen past it', () => {
  for (const q of puffs(p, 120, 150)) if (q.at[1] - p.y < 2) assert.ok(Math.hypot(q.at[0] - p.x, q.at[2] - p.z) < 0.8);
});

test('half of them bounce, and only where there is room', () => {
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const off = glance(Math.random, [0, 0, -1], (way) => (way[2] > 0 ? 14 : 0));
    if (!off) continue;
    n++;
    assert.ok(Math.abs(Math.hypot(...off.way) - 1) < 1e-9 && off.way[2] > 0 && off.far > 2 && off.far <= 14);
  }
  assert.ok(n > 1700 && n < 2200, `${n} of 4000`);
  for (let i = 0; i < 50; i++) assert.equal(glance(Math.random, [0, -1, 0], () => 0), null);
});
