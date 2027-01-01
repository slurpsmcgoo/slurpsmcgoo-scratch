// One shot for each pull of the trigger, for the guns that are like that.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMS, PRIMARY, cleanLoadout, holds } from '../arsenal.js';
import { groundAt } from '../maps.js';
import { cleanRules } from '../rules.js';
import { createGame, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0.5 };
const range = (i, more = {}) => { const g = createGame({ map: 'flats', bots: 1, seats: 2, seed: 5, rules: cleanRules({ mode: 'solo', cods: 2, tour: 0, kits: 2, ...more }) }), [a, b] = g.ents, main = PRIMARY.includes(i); b.bot = false; b.remote = true; Object.assign(b, { x: 15, z: 15 }); Object.assign(a, { lo: cleanLoadout([main ? i : 2, 0, main ? 9 : i, 0, 0, 3]), shield: 0, x: 0, z: 0, y: groundAt(g.map, 0, 0) }); const w = main ? 15 : 16;
  return (s, c) => { let n = 0; for (let t = 0; t < s - 1e-6; t += DT) { step(g, { ...idle, w, ...c }, DT); n += new Set(g.events.splice(0).filter((e) => ['shot', 'scatter'].includes(e.type) && e.id === 0).map(() => 1)).size; } return n; }; };

test('held down, a pistol, a marksman’s rifle, a shotgun and a bolt fire once; the others go on', () => {
  for (const [i, arm] of ARMS.entries()) { const go = range(i); go(1.5, {}); const n = go(2.5, { fire: true }); if (holds(i)) assert.ok(n > 8, `${arm.name} ${n}`); else assert.equal(n, 1, arm.name); }
  assert.deepEqual(ARMS.filter((a, i) => a.kind === 'pistol' && holds(i)).map((a) => a.name), ['Codetta 93']);
});
test('pulled again and again, as fast as the gun can, and a pull a moment too soon still counts', () => {
  const go = range(5); go(0.5, {}); let n = 0; for (let k = 0; k < 20; k++) { n += go(0.05, { fire: true }); n += go(0.05, {}); } assert.ok(n >= 6 && n <= 8, `${n} in two seconds`);
  const early = range(5); early(0.5, {}); assert.equal(early(0.05, { fire: true }) + early(0.13, {}) + early(0.03, { fire: true }) + early(0.2, {}), 2);
});
test('on a phone, where it fires by itself, it does so as often as it can', () => {
  const go = range(5); go(0.5, {}); assert.ok(go(2, { fire: true, itself: true }) >= 6);
});
