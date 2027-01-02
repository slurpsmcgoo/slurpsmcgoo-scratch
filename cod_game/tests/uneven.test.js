// Asymmetric Codfare: who is on which side, what they are given, and what the settings say.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMS, PRIME, SIDE, gunOf } from '../arsenal.js';
import { LISTS } from '../lists.js';
import { Host } from '../online.js';
import { cleanRules, explain, played, settled } from '../rules.js';
import { carries, createGame, equip, give, gunsOf, kit, picksOwn, slapping, step, usable } from '../sim.js';
import { LEAST, MOST, SETS, dealt, evener, oddsOf } from '../uneven.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: 0, fire: false };
const game = (more = {}, top = {}) => createGame({ map: 'harbour', bots: (more.cods ?? 12) - 1, seed: 3, rules: cleanRules({ mode: 'uneven', cods: 12, tour: 0, ...more }), ...top });
const sizes = (g) => [0, 1].map((t) => g.ents.filter((e) => !e.off && e.team === t).length);

test('the few are never more than one to two, however many there are, and never nobody', () => {
  for (const odds of [0, 2, 3, 5, 8]) for (let cods = 3; cods <= 24; cods++) for (const seed of [3, 4]) {
    const g = game({ odds, cods }, { seed }), [few, many] = sizes(g); assert.ok(few >= 1 && many >= few * 2 && few + many === cods, `${odds}: ${few} to ${many} of ${cods}`);
    if (few > 1) assert.ok(many >= few * g.rules.odds, `${few} to ${many} at ${g.rules.odds}`);
  }
  assert.ok(game({}, { seed: 3 }).ents[0].team === 0 && game({}, { seed: 4 }).ents[0].team === 1, 'you are not always one of the few');
  assert.equal(evener({ mode: 'teams' }, [3, 2]), 1);
});
test('every side has what it was given, and only that', () => {
  for (const [i, s] of SETS.entries()) {
    const g = game({ elite: i, rabble: 4 }), few = g.ents.filter((e) => e.team === 0), other = g.ents.find((e) => e.team === 1);
    assert.deepEqual(gunsOf(g, other), [0]); assert.ok(!carries(g, other));
    for (const e of few) {
      if (!s.lo) { const want = Array.from({ length: 19 }, (_, w) => w).filter((w) => (s.arms >> w) & 1); assert.deepEqual(gunsOf(g, e), want, s.name); assert.ok(want.length ? usable(g, e, e.w) : slapping(g, e), s.name); continue; }
      assert.ok(carries(g, e) && !picksOwn(g, e) && !equip(g, e, [0, 0, 9, 0, 0, 3]), 'nobody picks their own');
      assert.ok(s.lo.some((l) => l.every((v, k) => e.lo[k] === v)), 'one of theirs'); assert.deepEqual(gunsOf(g, e), s.small ? [SIDE] : [PRIME, SIDE]); assert.equal(e.armor > 0, !!s.armor);
      if (s.small) { give(e, 'ammo', g); assert.equal(e.prime, 0); assert.equal(ARMS[gunOf(e).i].kind, 'pistol'); }
      const was = e.lo; e.life++; kit(g, e); assert.notDeepEqual(e.lo, was, 'another every life');
    }
    assert.ok(!g.picks.some((p) => !['armor', 'copter', 'salvo'].includes(p.kind)), 'no guns lie about');
  }
});
test('what the fallen leave fills up what one came with', () => {
  const g = game({ elite: 1, rabble: 3 }), e = g.ents.find((q) => q.team === 0), b = g.ents.find((q) => q.team === 1);
  const full = { ...e }; e.belt = e.rockets = 0; give(e, 'ammo', g); assert.ok(e.belt === full.belt / 2 && e.rockets > 0 && e.slugs === 0);
  b.slugs = 0; give(b, 'ammo', g); assert.ok(b.slugs > 0 && b.belt === 0);
});
test('the settings: both sides and how many, only in this mode, and the usual number goes with the weapons', () => {
  for (const id of ['elite', 'rabble', 'odds']) { assert.ok(!settled(cleanRules({ mode: 'uneven' }), id)); assert.ok(settled(cleanRules({ mode: 'teams' }), id)); }
  for (const id of ['arms', 'guns', 'kits', 'sides']) assert.ok(settled(cleanRules({ mode: 'uneven' }), id), id);
  for (const a of SETS.keys()) for (const b of SETS.keys()) { const n = oddsOf(a, b); assert.ok(n >= LEAST && n <= MOST && Number.isInteger(n)); }
  assert.equal(played(cleanRules({ mode: 'uneven', elite: 1, rabble: 3 })).odds, 3); assert.equal(played(cleanRules({ mode: 'uneven', odds: 8 })).odds, 8);
  const once = played(cleanRules({ mode: 'uneven', elite: 8, rabble: 10 })); assert.deepEqual(played(cleanRules(once)), once, 'guests get the same');
  assert.match(explain(once), /2 times as many/);
});
test('a match goes on to its end, with kills on both sides', () => {
  for (const [r] of LISTS.uneven.of) {
    const g = game({ ...r, goal: 50 }, { ghost: true, level: 'hard' }); for (let i = 0; i < 60 * 110; i++) { step(g, idle, DT); g.events.length = 0; }
    assert.ok(g.teams[0] > 0 && g.teams[1] > 0, `${SETS[r.elite].name}: ${g.teams}`);
  }
});
test('online, people are spread the same way', () => {
  const size = [0, 0]; for (let i = 0; i < 12; i++) size[evener(played(cleanRules({ mode: 'uneven', odds: 3 })), size)]++;
  assert.deepEqual(size, [3, 9]); assert.equal(typeof Host.prototype.smallest, 'function');
});
