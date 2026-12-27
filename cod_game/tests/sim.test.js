import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS } from '../maps.js';
import { ARENA, FUSE, GOAL, MAG, MAX_HP, NADES, RADIUS, createGame, flood, heading, openWater, rayWorld, sees, step, target } from '../sim.js';

const FLATS = MAPS[0];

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
  assert.equal(sees(FLATS, a, b), false);
  assert.equal(sees(FLATS, { x: 5, y: 0, z: 8 }, { x: 5, y: 0, z: 0 }), true);
  assert.ok(Math.abs(rayWorld(FLATS, 0, 1, 8, ...heading(0), 40) - (8 - 2.6)) < 1e-9);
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
for (const map of MAPS) test(`${map.name}: every spawn and golden cod is clear and reachable`, () => {
  const n = ARENA * 2, cell = (x, z) => Math.floor(z + ARENA) * n + Math.floor(x + ARENA);
  const field = flood(map, ...map.spawns[0]);
  for (const [x, z] of [...map.spawns, ...map.golds]) {
    assert.ok(map.boxes.every((b) => Math.abs(x - b.x) > b.w + 0.8 || Math.abs(z - b.z) > b.d + 0.8), `${x},${z} is in a box`);
    assert.ok(field[cell(x, z)] >= 0, `${x},${z} is cut off`);
  }
  // No sealed pockets a bot could be sent to.
  field.forEach((v, c) => assert.ok(v >= 0 || openWater(map)[c], `pocket at cell ${c}`));
});
test('The Cannery tower can be climbed', () => {
  const g = createGame({ bots: 0, map: 'cannery' });
  Object.assign(g.ents[0], { x: 9, z: 0, y: 0 });
  for (let i = 0; i < 200; i++) step(g, { ...idle, yaw: Math.PI / 2, z: g.ents[0].x > 0.5 ? 1 : 0, jump: true }, DT);
  assert.ok(g.ents[0].y > 3.2, `y ${g.ents[0].y}`);
});
test('grenades: bounce, go off on time, hurt by distance, and boxes give cover', () => {
  const g = duel(7.5);
  let booms = 0;
  const seen = [];
  for (let i = 0; i < 150; i++) {
    still(g, { ...idle, pitch: -0.4, toss: i === 0 });
    for (const n of g.nades) assert.ok(n.y > 0 && Math.abs(n.x) < ARENA && Math.abs(n.z) < ARENA);
    for (const e of g.events.splice(0)) { if (e.type === 'boom') { booms++; assert.ok(Math.abs(g.t - FUSE) < 0.05); } if (e.type === 'splat' && e.blast) seen.push(e.id); }
  }
  assert.equal(booms, 1);
  assert.equal(g.ents[0].nades, NADES - 1);
  assert.ok(seen.includes(1) && g.ents[1].hp < MAX_HP);
  const c = createGame({ bots: 1 });
  Object.assign(c.ents[0], { x: 0, z: 3.4, y: 0, shield: 0 });
  Object.assign(c.ents[1], { x: 0, z: -3.4, y: 0, shield: 0 });
  c.nades.push({ id: 1, by: 1, x: 0, y: 0.2, z: 3.3, vx: 0, vy: 0, vz: 0, fuse: 0.01 });
  still(c, idle);
  assert.equal(c.ents[0].hp, 0);
  assert.equal(c.ents[1].hp, MAX_HP);
  assert.equal(c.ents[1].score, 1);
});
test('codding yourself with a grenade earns nothing', () => {
  const g = duel(12);
  g.nades.push({ id: 1, by: 0, x: -12, y: 0.2, z: 18, vx: 0, vy: 0, vz: 0, fuse: 0.01 });
  still(g, idle);
  assert.ok(g.ents[0].dead && g.ents[0].score === 0 && g.ents[0].lost === 1);
});

/** A whole match with nobody at the controls. */
function match(level, seed, map) {
  const g = createGame({ level, seed, map });
  let tosses = 0;
  let shots = 0;
  let hits = 0;
  let stuck = 0;
  while (!g.winner && g.t < 900) {
    step(g, idle, DT);
    for (const e of g.events.splice(0)) {
      if (e.type === 'shot') shots++;
      if (e.type === 'splat' && e.id >= 0 && !e.blast) hits++;
      if (e.type === 'toss') tosses++;
    }
    for (const e of g.ents) {
      assert.ok(Math.abs(e.x) <= ARENA && Math.abs(e.z) <= ARENA && e.y >= 0 && Number.isFinite(e.yaw), `${e.name} escaped`);
      for (const b of g.map.boxes) if (e.y < b.h - 0.2 && Math.abs(e.x - b.x) < b.w && Math.abs(e.z - b.z) < b.d) stuck++;
    }
  }
  return { time: g.t, accuracy: hits / shots, lost: g.ents[0].lost, winner: g.winner, stuck, tosses, scores: g.ents.map((e) => e.score) };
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
for (const map of MAPS.slice(1)) test(`${map.name}: bots finish a match here too`, () => {
  for (const seed of [1, 2]) {
    const r = match('medium', seed, map.id);
    assert.equal(r.winner?.score, GOAL);
    assert.equal(r.stuck, 0);
    assert.ok(r.tosses > 0, 'no grenades thrown');
  }
});
test('harder bots shoot straighter', () => {
  const mean = (l) => results[l].reduce((a, r) => a + r.accuracy, 0) / 3;
  assert.ok(mean('easy') < mean('medium') && mean('medium') < mean('hard'), ['easy', 'medium', 'hard'].map(mean).join());
});
