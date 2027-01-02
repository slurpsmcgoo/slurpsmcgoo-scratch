// The small games: Food Chain and Juggernaut (food.js), Murk and Spot the Cod (murk.js).
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL, KING, grow, hide, isKing, pace, sizeOf } from '../food.js';
import { LISTS, upNext } from '../lists.js';
import { groundAt } from '../maps.js';
import { FELT, PULSE, SIGHT, extra, lostIn, outed, pulses, suspects } from '../murk.js';
import { cleanRules, played } from '../rules.js';
import { allies, createGame, folk, move, step, wound } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const at = (g, e, x, z, yaw = 0) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), px: x, pz: z, vx: 0, vy: 0, vz: 0, yaw, nx: undefined });
const still = (mode, cods = 6, more = {}) => { const g = createGame({ map: 'flats', bots: cods - 1, seats: cods, seed: 4, rules: cleanRules({ mode, cods, tour: 0, ...more }) }); g.map.boxes = []; g.ents.forEach((e, i) => { if (mode !== 'crowd') e.bot = false; e.remote = i > 0; e.shield = 0; at(g, e, -16 + (i % 9) * 4, 16 - Math.floor(i / 9) * 3); }); return g; };
const run = (g, s) => { const news = []; for (let i = 0; i < s * 60; i++) { step(g, idle, DT); news.push(...g.events.splice(0)); } return news; };
const bots = (mode, seed, map = 'quarry', cods = 7) => { const g = createGame({ map, level: 'medium', bots: cods - 1, seats: cods, seed, rules: cleanRules({ mode, cods, tour: 0 }) }); g.ents[0].bot = true; const seen = {}; for (let i = 0; i < 60 * 900 && !g.winner; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) { const k = e.what ?? e.type; seen[k] = (seen[k] ?? 0) + 1; } } return [g, seen]; };

test('Food Chain: dinner is what is left of them, and whoever eats it grows', () => {
  const g = still('food'), [a, b] = g.ents;
  assert.ok(!g.teams && g.rules.goal === 120);
  grow(b, 5); at(g, b, 5, 0);
  wound(g, b, a.id, 50, 0);
  assert.ok(g.food.bits.length === 6 && b.mass === 0 && a.score === 0, 'the bigger, the more');
  run(g, 0.5);
  for (const f of [...g.food.bits]) { at(g, a, f.x, f.z); run(g, DT); }
  assert.ok(a.mass === 6 && a.score === 6 && !g.food.bits.length && Math.abs(a.big - sizeOf(6)) < 1e-9);
  run(g, 16);
  assert.ok(a.mass < 6, 'and it gets hungry');
  grow(a, 99); assert.equal(a.mass, FULL);
});
test('big takes more, and is slower and wider', () => {
  const g = still('food'), [a, b, c] = g.ents, fast = (e) => { at(g, e, 0, 0); for (let i = 0; i < 40; i++) move(g, e, 0, -1, false, DT); return Math.hypot(e.vx, e.vz); };
  grow(b, 8);
  for (const e of [b, c]) { e.hp = 5; wound(g, e, a.id, 2, 0); }
  assert.ok(5 - b.hp < (5 - c.hp) / 2);
  assert.ok(fast(b) < fast(c) * 0.85 && pace(g, c) > 1);
  g.map.boxes = [-1, 1].map((s) => ({ x: s * 2.7, z: 0, w: 2, d: 0.5, h: 3 })); // a gap of 1.4 m
  const through = (e) => { at(g, e, 0, 3); for (let i = 0; i < 90; i++) move(g, e, 0, -1, false, DT); return e.z < -1; };
  assert.ok(through(c) && !through(b), 'too wide for it');
});
test('Juggernaut: the first to cod somebody, then whoever brings it down', () => {
  const g = still('king'), [a, b, c] = g.ents;
  assert.ok(!allies(g, a, b), 'nobody is on a side yet');
  wound(g, b, a.id, 50, 0);
  assert.ok(isKing(g, a) && a.mass === KING && a.score === 0);
  assert.ok(allies(g, b, c) && !allies(g, a, c) && !allies(g, c, a));
  c.hp = 5; wound(g, c, 3, 2, 0); assert.equal(c.hp, 5, 'the others do each other no harm');
  wound(g, c, a.id, 50, 0); assert.equal(a.score, 1);
  assert.ok(hide(g, a) > 4);
  const d = g.ents[3]; a.hp = 5; a.shield = 0; wound(g, a, d.id, 99, 0);
  assert.ok(isKing(g, d) && d.score === 2 && !a.mass);
  wound(g, d, d.id, 99, 0);
  assert.equal(g.king.id, -1, 'its own fault: anybody can have it');
  assert.ok(hide(Object.assign(still('king', 2), { king: { id: 0 } }), { id: 0 }) < 2, 'less of it against one');
});
test('Murk: nobody is seen far off but for a flash, and everybody gives a ring now and then', () => {
  const g = still('murk', 4), [a] = g.ents;
  g.t = 50;
  assert.ok(lostIn(g, SIGHT + 1, a) && !lostIn(g, SIGHT - 1, a));
  a.loud = 49.9; assert.ok(!lostIn(g, SIGHT + 8, a) && lostIn(g, FELT + 1, a));
  for (const e of g.ents) { let n = 0; for (let i = 0; i < 60 * PULSE * 4; i++) n += pulses(e, i * DT, (i + 1) * DT); assert.equal(n, 4); }
  assert.ok(played(cleanRules({ mode: 'murk', copter: 1 })).copter === 0);
});
test('Spot the Cod: forty of them, of whom eight play, and the wrong one costs a point', () => {
  const g = still('crowd', 8);
  assert.equal(g.ents.length, 40);
  assert.equal(folk(g).length, 8);
  const [a, b] = g.ents, one = g.ents[20];
  assert.ok(extra(g, one) && !extra(g, a) && !extra(g, b));
  a.score = 3;
  wound(g, one, a.id, 50, 0);
  assert.ok(a.score === 2 && outed(g, a));
  wound(g, b, a.id, 50, 0); assert.equal(a.score, 3);
  run(g, 7); assert.ok(!outed(g, a));
  assert.ok(!suspects(g, one, a, 3, 0), 'the others are after nobody');
  b.aim = null;
  assert.ok(!suspects(g, b, a, 10, 0.9) && suspects(g, b, Object.assign(a, { outed: g.t + 1 }), 30, 0.9));
  const more = createGame({ map: 'market', bots: 2, seats: 3, rules: cleanRules({ mode: 'crowd', cods: 4, tour: 0 }) });
  assert.ok(more.ents.length === 40 && folk(more).length === 4);
});
test('those who only swim about never fire', () => {
  const g = createGame({ map: 'quarry', level: 'hard', bots: 39, seats: 40, seed: 7, rules: cleanRules({ mode: 'crowd', cods: 8, tour: 0 }) }), far = g.ents.map(() => 0);
  for (let i = 0; i < 60 * 40; i++) { const was = g.ents.map((e) => [e.x, e.z]); step(g, idle, DT); for (const e of g.events.splice(0)) if (['shot', 'slap', 'toss'].includes(e.type)) assert.ok(!extra(g, g.ents[e.id]), 'one of them fired'); g.ents.forEach((e, k) => { far[k] += Math.min(0.5, Math.hypot(e.x - was[k][0], e.z - was[k][1])); }); }
  assert.ok(far.slice(8).filter((d) => d > 25).length > 24, 'and they do swim about');
});
for (const [mode, least, most] of [['food', 90, 700], ['king', 90, 800], ['murk', 90, 700], ['crowd', 60, 800]]) test(`bots finish a match: ${mode}`, () => {
  const [g, seen] = bots(mode, 5);
  assert.ok(g.winner && g.winner.score >= g.rules.goal && g.t > least && g.t < most, `${g.t} ${JSON.stringify(seen)}`);
  assert.ok(!extra(g, g.winner));
});
test('Small Fry: each of them in turn, and each by itself', () => {
  let last = null; const seen = new Set();
  for (let i = 0; i < 10; i++) { last = upNext('small', last); seen.add(last.rules.mode); }
  assert.equal(seen.size, 5);
  for (const m of seen) { assert.ok(LISTS[`small-${m}`].kind && LISTS[`small-${m}`].says); assert.equal(upNext(`small-${m}`).rules.mode, m); }
});
