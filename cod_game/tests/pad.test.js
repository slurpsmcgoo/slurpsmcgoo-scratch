import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, bind, cleanPad, eased, isSony, nameOf, nextBox, readPad, wants } from '../pad.js';

const pad = (down = [], axes = [0, 0, 0, 0], more = {}) => ({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)', mapping: 'standard', axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i), value: +down.includes(i) })), ...more });
test('sticks and buttons do what they should, on Xbox and PlayStation', () => {
  const w = wants(readPad(pad([7, 0], [0, -1, 1, 0])), cleanPad(null));
  assert.ok(w.move[1] > 0.99 && Math.abs(w.move[0]) < 1e-9 && w.look[0] > 0.99, 'ahead, and looking right');
  assert.ok(w.down.fire && w.down.jump && !w.down.slide);
  assert.ok(wants(readPad(pad([], [0, 0, 0, -1])), cleanPad(null)).look[1] > 0.9, 'up is up');
  assert.ok(wants(readPad(pad([], [0, 0, 0, -1])), cleanPad({ flip: true })).look[1] < -0.9);
  assert.ok(wants(readPad(pad([], [1, 0, 0, 0])), cleanPad({ swap: true })).look[0] > 0.9);
  const half = pad(); half.buttons[7] = { pressed: false, value: 0.5 };
  assert.ok(readPad(half).buttons[7], 'half a pull will do');
  assert.ok(isSony('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)') && isSony('Wireless Controller Extended Gamepad') && !isSony('Xbox Wireless Controller Extended Gamepad'));
  assert.deepEqual([nameOf(0, 'xbox'), nameOf(0, 'DualSense'), nameOf(7, 'DualSense'), nameOf(30, '')], ['A', 'Cross', 'R2', 'Button 31']);
});
test('a PlayStation controller that comes as it is wired works as well', () => {
  const raw = { id: '054c-0ce6-Wireless Controller', mapping: '', axes: [0, 0, 1, -1, -1, 0, 0, 0, 0, -1], buttons: Array.from({ length: 14 }, (_, i) => ({ pressed: i === 1, value: +(i === 1) })) };
  const r = readPad(raw);
  assert.ok(r.buttons[0] && !r.buttons[1] && !r.buttons[2], 'cross is the bottom one');
  assert.deepEqual(r.look, [1, 0]);
  assert.ok(r.buttons[12] && !r.buttons[13], 'D-pad up');
  assert.ok(!readPad({ ...raw, axes: [0, 0, 0, -1, -1, 0, 0, 0, 0, 1.28] }).buttons.slice(12, 16).some(Boolean), 'and nothing when it is let go');
});
test('a stick at rest is at rest, however worn', () => {
  assert.deepEqual(eased([0.1, -0.05], 0.14), [0, 0]);
  assert.ok(Math.hypot(...eased([0.72, 0.72], 0.14)) <= 1.0001 && eased([0.2, 0], 0.14)[0] < 0.1);
});
test('buttons can be put anywhere, never two things on one, and what was kept is checked', () => {
  const s = bind(cleanPad(null), 'fire', 5);
  assert.deepEqual([s.on.fire, s.on.toss], [5, 7]);
  assert.equal(new Set(Object.values(s.on)).size, ACTIONS.length);
  assert.deepEqual(cleanPad(JSON.parse(JSON.stringify(s))), s);
  for (const bad of [null, 5, 'x', { on: { fire: 'x', jump: -4 } }, { on: { fire: 0 } }, { speed: 1e9, dead: NaN }]) { const c = cleanPad(bad); assert.equal(new Set(Object.values(c.on)).size, ACTIONS.length); assert.ok(c.speed <= 300 && c.dead === 14); }
});
test('the menu is gone about as it looks', () => {
  const grid = [[0, 0], [100, 0], [0, 50], [100, 50], [0, 100]].map(([x, y]) => ({ x, y, w: 90, h: 40 })); grid[4].w = 190;
  assert.deepEqual([nextBox(grid, 0, [1, 0]), nextBox(grid, 0, [0, 1]), nextBox(grid, 3, [0, 1]), nextBox(grid, 4, [0, -1]), nextBox(grid, 1, [1, 0]), nextBox(grid, -1, [0, 1]), nextBox([], 0, [0, 1])], [1, 2, 4, 2, 1, 0, -1]);
});
