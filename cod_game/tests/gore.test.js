import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGore } from '../gore.js';

const cod = { id: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0 };
test('a railcod leaves no body behind: it is on the wall', () => {
  for (const spot of [{}, { along: 0.6 }, { along: -0.6 }, { up: 0.3 }, { up: -0.3 }]) {
    const gore = createGore();
    gore.kill({ ...cod, ...spot }, 'rail', 0, 1, [1, 0.5, 0], 6);
    assert.equal(gore.count.bodies, 0);
    assert.ok(gore.count.drops > 40);
  }
  const shot = createGore();
  shot.kill(cod, 'shot', 0, 1, [1, 0.5, 0], 6);
  assert.equal(shot.count.bodies, 1, 'the ordinary gun does');
});
