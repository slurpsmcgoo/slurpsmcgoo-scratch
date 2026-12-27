import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ARENA, BOXES, GOAL, MAG, MAX_HP, RADIUS, SPAWNS, createGame, heading, rayWorld, sees, step, target } from '../sim.js';

const DT = 1 / 60;
const idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const duel = (gap) => {
  const g = createGame({ bots: 1 });
  Object.assign(g.ents[0], { x: -12, z: 18, y: 0, yaw: 0, shield: 0 });
  Object.assign(g.ents[1], { x: -12, z: 18 - gap, y: 0, shield: 0, bot: false });
  return g;
};
/** Step while keeping the second cod still. */
const still = (g, input) => { const e = g.ents[1]; e.bot = true; e.think = 9; e.aim = null; e.field = null; step(g, input, DT); };

test('holding fire at a still cod takes it out in MAX_HP hits', () => {
  const g = duel(8);
  let hits = 0;
  for (let i = 0; i < 240 && !g.ents[0].score; i++) {
    still(g, { ...idle, fire: true });
    hits += g.events.splice(0).filter((e) => e.type === 'splat' && e.id === 1).length;
  }
  assert.equal(g.ents[0].score, 1);
  assert.equal(hits, MAX_HP);
});
test('the gun empties, reloads by itself, and refills', () => {
  const g = duel(8);
  g.ents[1].x = 12;
  let reloads = 0;
  for (let i = 0; i < 60 * 5; i++) {
    still(g, { ...idle, yaw: Math.PI / 2, fire: true });
    reloads += g.events.splice(0).filter((e) => e.type === 'reload' && e.id === 0).length;
    assert.ok(g.ents[0].mag >= 0 && g.ents[0].mag <= MAG);
  }
  assert.ok(reloads >= 1);
});
test('boxes stop shots and sight', () => {
  const a = { x: 0, y: 0, z: 8 }, b = { x: 0, y: 0, z: -8 };
  assert.equal(sees(a, b), false);
  assert.equal(sees({ x: 5, y: 0, z: 8 }, { x: 5, y: 0, z: 0 }), true);
  assert.ok(Math.abs(rayWorld(0, 1, 8, ...heading(0), 40) - (8 - 2.6)) < 1e-9);
});
test('looking and walking agree: forward goes where you aim', () => {
  for (const yaw of [0, 1, 2.5, -2]) {
    const g = duel(8);
    Object.assign(g.ents[0], { x: -13, z: 13 });
    for (let i = 0; i < 20; i++) still(g, { ...idle, yaw, z: 1 });
    const [fx, , fz] = heading(yaw);
    const dx = g.ents[0].x + 13, dz = g.ents[0].z - 13;
    assert.ok((dx * fx + dz * fz) / Math.hypot(dx, dz) > 0.99);
  }
});
test('aim help finds a cod in front and ignores one behind', () => {
  const g = duel(8);
  assert.equal(target(g, g.ents[0], 0.1)?.id, 1);
  g.ents[0].yaw = Math.PI;
  assert.equal(target(g, g.ents[0], 0.1), null);
});
test('you can hop onto low boxes but not through them', () => {
  const g = createGame({ bots: 0 });
  Object.assign(g.ents[0], { x: -15, z: 7, y: 0 });
  for (let i = 0; i < 60; i++) step(g, { ...idle, z: 1 }, DT);
  assert.ok(g.ents[0].z > 3 + 1.3 + RADIUS - 0.01);
  for (let i = 0; i < 40; i++) step(g, { ...idle, z: 1, jump: i === 0 }, DT);
  assert.ok(g.ents[0].y >= 1.09, `y ${g.ents[0].y}`);
});
test('spawn points are clear of boxes', () => {
  for (const [x, z] of SPAWNS) assert.ok(BOXES.every((b) => Math.abs(x - b.x) > b.w + 1 || Math.abs(z - b.z) > b.d + 1));
});

/** A whole match with nobody at the controls. */
function match(level, seed) {
  const g = createGame({ level, seed });
  let shots = 0;
  let hits = 0;
  let stuck = 0;
  while (!g.winner && g.t < 900) {
    step(g, idle, DT);
    for (const e of g.events.splice(0)) {
      if (e.type === 'shot') shots++;
      if (e.type === 'splat' && e.id >= 0) hits++;
    }
    for (const e of g.ents) {
      assert.ok(Math.abs(e.x) <= ARENA && Math.abs(e.z) <= ARENA && e.y >= 0 && Number.isFinite(e.yaw), `${e.name} escaped`);
      for (const b of BOXES) if (e.y < b.h - 0.2 && Math.abs(e.x - b.x) < b.w && Math.abs(e.z - b.z) < b.d) stuck++;
    }
  }
  return { time: g.t, accuracy: hits / shots, lost: g.ents[0].lost, winner: g.winner, stuck, scores: g.ents.map((e) => e.score) };
}
const results = {};
for (const level of ['easy', 'medium', 'hard'])
  test(`${level}: bots finish a match, stay in bounds and out of boxes`, () => {
    results[level] = [1, 2, 3].map((s) => match(level, s));
    for (const r of results[level]) {
      assert.equal(r.winner?.score, GOAL);
      assert.equal(r.stuck, 0);
      assert.ok(r.scores.slice(1).filter((s) => s > 0).length >= 4, `one-sided: ${r.scores}`);
    }
  });
test('harder bots shoot straighter', () => {
  const mean = (l) => results[l].reduce((a, r) => a + r.accuracy, 0) / 3;
  assert.ok(mean('easy') < mean('medium') && mean('medium') < mean('hard'), ['easy', 'medium', 'hard'].map(mean).join());
});
