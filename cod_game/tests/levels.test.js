import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TITLES, levelOf, pointsFor, together } from '../levels.js';
import { POINTS, count, newTally, reckon } from '../stats.js';

test('levels: each takes more than the one before, and the edges are exact', () => {
  assert.deepEqual(levelOf(0), { level: 1, title: 'Roe', into: 0, span: pointsFor(2) });
  for (let n = 1; n < 300; n++) {
    assert.ok(pointsFor(n + 2) - pointsFor(n + 1) > pointsFor(n + 1) - pointsFor(n));
    assert.equal(levelOf(pointsFor(n)).level, n);
    assert.equal(levelOf(pointsFor(n + 1) - 1).level, n);
    const { into, span } = levelOf(pointsFor(n) + 7);
    assert.ok(into === 7 && span > 7);
  }
  for (const bad of [-5, NaN, undefined, 'x']) assert.equal(levelOf(bad).level, 1);
  assert.deepEqual(TITLES.map(([n]) => n), TITLES.map(([n]) => n).toSorted((a, b) => a - b));
});
test('stats from two places add up, and the best is the better', () => {
  assert.deepEqual(together({ wins: 2, 'best.streak': 5 }, null, { wins: 1, deaths: 4, 'best.streak': 3, odd: 'x' }), { wins: 3, deaths: 4, 'best.streak': 5 });
});
test('zombies earn by the wave, not by the head', () => {
  const t = newTally(), ents = [{}, { zombie: true, bot: true }], all = new Map([[0, t]]), clear = (n) => ({ type: 'wave', what: 'clear', id: 0, n });
  count(all, [...Array(50).fill({ type: 'cod', by: 0, id: 1, how: 'shot' }), clear(1), clear(2)], ents, null);
  count(all, [clear(3)], ents, null, false); // with changed rules
  assert.deepEqual([t.facts['kills.zombies'], t.facts['kills.bots'], t.facts.waves, t.facts['best.wave']], [50, undefined, 2, 2]);
  assert.equal(reckon(t, 90, true, false).points, 2 * POINTS.wave + POINTS.finish);
});
