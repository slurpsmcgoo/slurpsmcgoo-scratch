import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RANKED, cleanRules, standard } from '../rules.js';
import { createGame, step } from '../sim.js';

const idle = { x: 0, z: 0, yaw: 0, pitch: 0 };

test('night is a choice that still counts, and never in ranked or at a party', () => {
  assert.equal(cleanRules({}).dark, 0);
  assert.equal(cleanRules({ dark: 1 }).dark, 1);
  assert.equal(cleanRules({ dark: 'yes' }).dark, 0);
  assert.ok(standard(cleanRules({ dark: 1 })));
  assert.equal(createGame({ rules: { mode: 'party', dark: 1 } }).rules.dark, 0);
  for (const r of Object.values(RANKED)) assert.equal(cleanRules(r.rules).dark, 0);
});
test('a match at night runs, and the bots still find each other', () => {
  const g = createGame({ map: 'reef', bots: 7, rules: { dark: 1, tour: 0 } });
  let shots = 0;
  for (let i = 0; i < 60 * 40; i++) { step(g, idle, 1 / 60); shots += g.events.filter((e) => e.type === 'shot').length; }
  assert.ok(shots > 5, `${shots} shots`);
});
