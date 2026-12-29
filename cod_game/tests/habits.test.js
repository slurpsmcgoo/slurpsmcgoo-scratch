import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HABITS, PLAIN, habitsOf, styled } from '../habits.js';
import { createGame, step } from '../sim.js';
import { STYLES } from '../styles.js';

const run = (habits, seconds = 25, map = 'flats', mode = 'teams') => {
  const g = createGame({ map, seed: 5, level: 'medium', bots: 7, rules: { mode, cods: 7, time: 0 } });
  for (const e of g.ents) if (habits) e.habits = habitsOf(habits);
  g.ents[0].bot = true;
  for (let i = 0; i < seconds * 60; i++) { step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60); g.events.length = 0; }
  assert.ok(g.ents.every((e) => [e.x, e.y, e.z, e.yaw, e.pitch].every(Number.isFinite)));
  return g.ents.map((e) => [e.x, e.z, e.score]).join();
};
test('styles: names, known habits only, and all within bounds', () => {
  assert.ok(STYLES.length && new Set(STYLES.map((s) => s.name)).size === STYLES.length);
  for (const s of STYLES) for (const [k, v] of Object.entries(s.habits)) assert.ok(HABITS[k] && v >= HABITS[k][1] && v <= HABITS[k][2], `${s.name} ${k}`);
  for (let i = 0; i < 32; i++) assert.deepEqual(Object.keys(styled(i)), Object.keys(HABITS));
  assert.deepEqual(habitsOf({ flank: 9, nonsense: 1, far: NaN }), { ...PLAIN, flank: 1 });
});
test('habits change what bots do, and the usual ones change nothing', () => {
  assert.equal(run(PLAIN), run({}));
  assert.notEqual(run({}), run({ far: 26, close: 14, give: 1 }));
});
test('no habits, however extreme, break a match', () => {
  const ends = [1, 2].map((i) => Object.fromEntries(Object.entries(HABITS).map(([k, v]) => [k, v[i]])));
  for (const h of ends) for (const mode of ['solo', 'teams', 'flag', 'bomb']) run(h, 15, mode === 'flag' ? 'fort' : 'harbour', mode);
});
