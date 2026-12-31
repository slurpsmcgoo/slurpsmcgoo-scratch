// Whatever kinds of bot there are (styles.js), are they fit to play with? These look at many matches at once, never at one move in one
// match, so that better bots pass although they play differently. The nightly run has to get through this before it puts any forward.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS } from '../maps.js';
import { createGame, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, ARENAS = MAPS.filter((m) => m.id !== 'club').map((m) => m.id);
/** A match between bots, and what happened in it. */
function play(map, seed, rules, seconds, more = {}) {
  const g = createGame({ map, seed, level: 'medium', rules: { tour: 0, ...rules }, ...more }), saw = {};
  g.ents[0].bot = true;
  for (const e of g.ents) e.walked = 0;
  while (g.t < seconds && !g.winner) {
    step(g, idle, DT);
    for (const e of g.events.splice(0)) { const k = e.type === 'flag' ? `flag ${e.what}` : e.type; saw[k] = (saw[k] ?? 0) + 1; }
    for (const e of g.ents) if (!e.dead && !e.off) { e.walked += Math.hypot(e.vx, e.vz) * DT; if (e.fly > 0 && !e.was) saw.flew = (saw.flew ?? 0) + 1; e.was = e.fly > 0; }
  }
  return { g, saw };
}
test('they finish a fight on nearly every arena, throw grenades, and keep moving', () => {
  let done = 0, nades = 0, flew = 0;
  const slow = [];
  for (const [i, map] of ARENAS.entries()) {
    const { g, saw } = play(map, 20 + i, { mode: 'solo', cods: 10, goal: 10 }, 480);
    if (g.winner) done++; else slow.push(map);
    nades += saw.toss ?? 0; flew += saw.flew ?? 0;
    const lazy = g.ents.filter((e) => e.walked / g.t < 0.6);
    assert.ok(lazy.length < 3, `${map}: ${lazy.length} hardly moved`);
  }
  assert.ok(done >= ARENAS.length - 2, `not finished: ${slow}`);
  assert.ok(nades > ARENAS.length * 2, `${nades} grenades`);
  assert.ok(flew > 5, `${flew} flights off the pads`);
});
test('they capture the cod: taken nearly everywhere, and brought home on most arenas', () => {
  let taken = 0, home = 0;
  const never = [];
  for (const [i, map] of ARENAS.entries()) {
    const { saw } = play(map, 60 + i, { mode: 'flag', cods: 12, caps: 1 }, 600);
    if (saw['flag take']) taken++; else never.push(map);
    if (saw['flag score']) home++;
  }
  assert.ok(taken >= ARENAS.length * 0.85, `never taken on ${never}`);
  assert.ok(home >= ARENAS.length * 0.6, `home on ${home} of ${ARENAS.length}`);
});
test('they finish the other kinds of match as well', () => {
  const kinds = [[{ mode: 'teams', cods: 12, goal: 15 }, 420], [{ mode: 'bomb', cods: 10, rounds: 2 }, 900], [{ mode: 'sectors', cods: 16, tickets: 100 }, 900]];
  for (const [rules, seconds] of kinds) {
    const won = ['harbour', 'reef', 'atlantis', 'city'].filter((map, i) => play(map, 90 + i, rules, seconds).g.winner).length;
    assert.ok(won >= 3, `${rules.mode}: ${won} of 4`);
  }
});
test('they get somewhere against zombies', () => {
  const waves = [1, 2, 3].map((seed) => play('harbour', seed, { mode: 'zombies' }, 400).g.wave.n);
  assert.ok(waves.reduce((a, b) => a + b) >= 7, `${waves}`);
});
