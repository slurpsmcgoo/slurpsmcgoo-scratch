// Lights Out: who can see whom when it is as good as black (sim.js), the night scope, and the flashlight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { byCode, cleanLoadout, fits, fitted, gunWith } from '../arsenal.js';
import { LISTS, upNext } from '../lists.js';
import { groundAt } from '../maps.js';
import { cleanRules } from '../rules.js';
import { createGame, inBeam, lit, madeOut, step, target, torch } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const at = (g, e, x, z, yaw = 0) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), px: x, pz: z, vx: 0, vy: 0, vz: 0, yaw, pitch: 0, nx: undefined });
const black = (more = {}) => { const g = createGame({ map: 'flats', bots: 2, seats: 3, seed: 5, rules: cleanRules({ mode: 'solo', cods: 3, tour: 0, kits: 2, dark: 2, ...more }) }); g.map.boxes = []; g.ents.forEach((e, i) => { e.bot = false; e.remote = i > 0; e.shield = 0; at(g, e, i * 9, 12); }); return g; };

test('in the dark one sees what is lit, what shines, what fires and what is right there', () => {
  const g = black(), [a, b, c] = g.ents, far = (e, o) => madeOut(g, e, o, Math.hypot(e.x - o.x, e.z - o.z));
  assert.ok(g.ents.every((e) => e.torch === true && lit(e)), 'everybody has one, and it is on');
  at(g, b, 0, 0, 0); b.torch = false; c.torch = false; at(g, c, 20, 20);
  assert.ok(inBeam(a, b) && far(a, b), 'in our own light');
  a.torch = false; assert.ok(!far(a, b), 'and not without it');
  b.torch = true; assert.ok(far(a, b), 'its own gives it away'); b.torch = false;
  b.loud = g.t; assert.ok(far(a, b), 'so does a shot'); b.loud = -9;
  at(g, c, 0, 2.4, 0); c.torch = true; assert.ok(far(a, b), 'and somebody else’s light'); c.torch = false; at(g, c, 20, 20);
  at(g, b, 0, 9.5); assert.ok(far(a, b), 'near enough to touch');
  at(g, b, 6, 2); a.torch = true; assert.ok(!far(a, b), 'the light is narrow');
  const day = black({ dark: 1 }); assert.ok(madeOut(day, day.ents[0], day.ents[1], 30) && day.ents[0].torch === undefined);
});
test('a night scope sees without being seen, but only the way it points, and only looked through', () => {
  const g = black(), [a, b] = g.ents; a.lo = cleanLoadout([2, fitted(0, 3, 0), 9, 0, 0, 3]); a.w = 15; b.torch = false; at(g, b, 0, -8);
  assert.ok(gunWith(2, 6).nv && gunWith(2, 6).zoom === gunWith(2, 4).zoom && byCode(2 * 128 + 6).nv && !fits(9)[1].includes(3) && !fits(7)[1].includes(3));
  a.torch = true; a.deep = true; assert.ok(!lit(a), 'the light goes out behind it');
  assert.ok(madeOut(g, a, b, 20)); a.deep = false; a.torch = false; assert.ok(!madeOut(g, a, b, 20));
  g.ents[2].dead = 9; a.deep = true; at(g, b, 15, 5); assert.ok(!madeOut(g, a, b, 20));
  assert.equal(target(g, a, 3)?.id, undefined, 'and no help with aiming at what is not seen');
});
test('the switch, and who starts with it off', () => {
  const g = black(), [a] = g.ents; step(g, { ...idle, torch: true }, DT); assert.ok(a.torch === false && g.events.some((e) => e.type === 'torch' && !e.on));
  step(g, { ...idle, torch: true }, DT); assert.equal(a.torch, true);
  assert.equal(torch(black({ dark: 1 }), black({ dark: 1 }).ents[0]), null);
});
test('a match with the lights out: bots find each other, and it is played on the list', () => {
  for (const mode of ['solo', 'bomb']) {
    const g = createGame({ map: 'sewer', bots: 9, seats: 10, seed: 3, level: 'hard', rules: cleanRules({ mode, cods: 10, kits: 2, dark: 2, tour: 0 }) }); g.ents[0].bot = true; let n = 0;
    for (let i = 0; i < 60 * 90; i++) { step(g, idle, DT); n += g.events.splice(0).filter((e) => e.type === 'cod').length; }
    assert.ok(n > 8, `${n} in ${mode}`);
  }
  let last = null; for (let i = 0; i < 6; i++) { last = upNext('lights', last); assert.equal(last.rules.dark, 2); } assert.equal(LISTS.lights.of.length, 3);
});
