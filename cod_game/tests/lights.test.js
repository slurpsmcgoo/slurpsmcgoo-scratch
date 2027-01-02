// Lights Out: who can see whom when it is as good as black (sim.js), the night scope, and the flashlight.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { byCode, cleanLoadout, fits, fitted, gunWith } from '../arsenal.js';
import { LISTS, upNext } from '../lists.js';
import { groundAt } from '../maps.js';
import { cleanRules } from '../rules.js';
import { createGame, inBeam, lamped, lit, madeOut, step, target, torch } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const at = (g, e, x, z, yaw = 0) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), px: x, pz: z, vx: 0, vy: 0, vz: 0, yaw, pitch: 0, nx: undefined });
const black = (more = {}) => { const g = createGame({ map: 'flats', bots: 2, seats: 3, seed: 5, rules: cleanRules({ mode: 'solo', cods: 3, tour: 0, kits: 2, dark: 2, ...more }) }); g.map.boxes = []; g.ents.forEach((e, i) => { e.bot = false; e.remote = i > 0; e.shield = 0; at(g, e, i * 9, 12); }); return g; };

test('in the dark one sees what is lit, what shines, what fires and what is right there', () => {
  const g = black({ kits: 0 }), [a, b, c] = g.ents, far = (e, o) => madeOut(g, e, o, Math.hypot(e.x - o.x, e.z - o.z));
  assert.ok(g.ents.every((e) => e.torch === true && lit(e)), 'everybody has one where there are no guns to put it on, and it is on');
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
test('help with aiming, and firing by itself, only at what is lit or in a night scope', () => {
  const g = black(), [a, b, c] = g.ents, dark = cleanLoadout([2, 0, 9, 0, 0, 3]), none = () => target(g, a, 3)?.id; for (const e of g.ents) { e.lo = dark; e.w = 15; e.torch = undefined; } c.dead = 9;
  at(g, b, 0, 7); assert.equal(none(), undefined, 'nothing in the dark'); b.loud = g.t; assert.equal(none(), undefined, 'nor at a shot'); b.loud = -9;
  b.vx = 9; assert.ok(madeOut(g, a, b, 3) && none() === undefined, 'nor at what is heard'); b.vx = 0;
  at(g, b, 0, 9); assert.equal(none(), undefined, 'nor at what is right there');
  const lamp = cleanLoadout([2, fitted(0, 0, 2), 9, 0, 0, 3]); a.lo = lamp; a.torch = true; at(g, b, 0, 0); assert.equal(none(), 1, 'in our light');
  a.lo = dark; a.torch = undefined; b.lo = lamp; b.torch = true; assert.equal(none(), 1, 'with a light of its own'); b.lo = dark; b.torch = undefined; assert.equal(none(), undefined);
  a.lo = cleanLoadout([2, fitted(0, 3, 0), 9, 0, 0, 3]); assert.equal(none(), undefined, 'a night scope from the hip'); a.deep = true; assert.equal(none(), 1, 'and looked through');
});
test('a night scope sees without being seen, but only the way it points, and only looked through', () => {
  const g = black(), [a, b] = g.ents; a.lo = cleanLoadout([2, fitted(0, 3, 0), 9, 0, 0, 3]); a.w = 15; b.torch = false; at(g, b, 0, -8);
  assert.ok(gunWith(2, 6).nv && gunWith(2, 6).zoom === gunWith(2, 4).zoom && byCode(2 * 128 + 6).nv && !fits(9)[1].includes(3) && !fits(7)[1].includes(3));
  a.torch = undefined; a.deep = true; assert.ok(!lit(a));
  assert.ok(madeOut(g, a, b, 20)); a.deep = false; assert.ok(!madeOut(g, a, b, 20));
  g.ents[2].dead = 9; a.deep = true; at(g, b, 15, 5); assert.ok(!madeOut(g, a, b, 20));
  assert.equal(target(g, a, 3)?.id, undefined, 'and no help with aiming at what is not seen');
});
test('a light comes on a gun, and is always on; where there are no guns to put it on, it has a switch', () => {
  const g = black(), [a] = g.ents, press = (q) => step(q, { ...idle, torch: true }, DT);
  a.lo = cleanLoadout([2, 0, 9, 0, 0, 3]); a.w = 15; press(g);
  assert.ok(a.torch === undefined && !lit(a) && !lamped(g, a) && !g.events.some((e) => e.type === 'torch'), 'none on a gun, none at all');
  a.lo = cleanLoadout([2, fitted(0, 0, 2), 9, 0, 0, 3]); a.w = 15; step(g, idle, DT); assert.ok(a.torch && lit(a) && !a.deep, 'on without aiming');
  press(g); assert.ok(lit(a), 'and no switch');
  a.w = 16; assert.ok(!lit(a), 'out with the other gun in hand');
  const h = black({ kits: 0 }), [b] = h.ents; press(h); assert.ok(b.torch === false && h.events.some((e) => e.type === 'torch' && !e.on)); press(h); assert.equal(b.torch, true);
  const day = black({ dark: 1 }); assert.equal(torch(day, day.ents[0]), null);
});
test('a match with the lights out: bots find each other, and it is played on the list', () => {
  for (const mode of ['solo', 'bomb']) {
    const g = createGame({ map: 'sewer', bots: 9, seats: 10, seed: 3, level: 'hard', rules: cleanRules({ mode, cods: 10, kits: 2, dark: 2, tour: 0 }) }); g.ents[0].bot = true; let n = 0;
    for (let i = 0; i < 60 * 90; i++) { step(g, idle, DT); n += g.events.splice(0).filter((e) => e.type === 'cod').length; }
    assert.ok(n > 4, `${n} in ${mode}`);
  }
  let last = null; for (let i = 0; i < 6; i++) { last = upNext('lights', last); assert.equal(last.rules.dark, 2); } for (const k of ['teams', 'solo', 'bomb', 'stash', 'gilled', 'hard', 'zombies']) { const [r, maps] = LISTS[`lights-${k}`].of[0], rules = cleanRules(r); assert.ok(rules.dark === 2 && rules.kits === 2 && rules.cods <= 10 && maps.length, k); for (const [q, v] of Object.entries(r)) assert.equal(rules[q], v, `${k} ${q}`); }
  assert.ok(LISTS['lights-gilled'].of[0][1].includes('gilled') && LISTS['lights-hard'].of[0][0].hard);
});
