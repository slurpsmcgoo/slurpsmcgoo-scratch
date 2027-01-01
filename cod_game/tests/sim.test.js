import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VOICE } from '../voice.js';
import { DEEPEST } from '../dig.js';
import { OPTIONS, PRESETS, cleanRules, describeRules, keptRules, toKeep } from '../rules.js';
import { dig, floorAt, ownMap } from '../dig.js';
import { MAPS, groundAt, mapById } from '../maps.js';
import { ARMOR, BELT, BOUNCES, CHARGE, COOK, DEEP, FUSE, MAG, MAX_HP, PLATES, RADIUS, ROUND, SHELLS, SPECIALS, SPIN, STREAKS, WATTS, blastOn, blow, createGame, createRange, fire, flood, heading, hidden, levels, openWater, placeAt, rail, rayWorld, sees, sitesOf, land, slap, step, target } from '../sim.js';

const FLATS = MAPS[0], ARENA = FLATS.size, GOAL = 15, NADES = 2;
const ALL = { guns: 'all' };

const DT = 1 / 60;
const idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const duel = (gap) => {
  const g = createGame({ bots: 1, rules: ALL });
  Object.assign(g.ents[0], { x: -12, z: 18, y: 0, yaw: 0, shield: 0, cool: 0 });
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
for (const map of MAPS) test(`${map.name}: everything to reach is clear and reachable`, () => {
  const n = map.size * 2;
  const field = flood(map, ...map.spawns[0]);
  for (const [x, z, y = groundAt(map, x, z)] of [...map.spawns, ...map.golds, ...map.picks.map((p) => p.slice(1))]) {
    assert.ok(map.boxes.every((b) => b.h <= y + 0.05 || (b.under ?? -9) > y + 1.45 || Math.abs(x - b.x) > b.w + 0.75 || Math.abs(z - b.z) > b.d + 0.75), `${x},${z},${y} is in a box`);
    assert.ok(Math.abs(floorAt(map, x, z, y) - y) < 0.05, `${x},${z}: nothing to stand on at ${y}`);
    assert.ok(flood(map, x, z, y)[placeAt(map, ...map.spawns[0])] >= 0, `${x},${z},${y} can't be reached`);
    assert.ok(field[placeAt(map, x, z, y)] >= 0, `${x},${z},${y}: no way back`);
  }
  // No sealed pockets a bot could be sent to.
  const { L } = levels(map);
  openWater(map).forEach((shut, c) => assert.ok(shut || field[c * L] >= 0, `pocket at ${(c % n) - map.size + 0.5},${Math.floor(c / n) - map.size + 0.5}`));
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

test('blasts dig bowls and knock holes through boxes, and bots learn the new way', () => {
  const g = createGame({ bots: 1 }), m = g.map;
  const box = m.boxes[1]; // a long low wall
  const a = { x: box.x, y: 0, z: box.z + 3 }, b = { x: box.x, y: 0, z: box.z - 3 };
  assert.equal(sees(m, a, b), false);
  const c = Math.floor(box.z + m.size) * m.size * 2 + Math.floor(box.x + m.size);
  assert.equal(openWater(m)[c], 1);
  blow(g, box.x, 1.9, box.z + box.d);
  assert.ok(m.boxes.some((q) => q.part));
  for (let i = 0; i < 3; i++) blow(g, box.x + i - 1, 0.7, box.z);
  assert.equal(sees(m, a, b), true);
  assert.equal(openWater(m)[c], 0);
  assert.ok(groundAt(m, box.x, box.z + 1) < -0.5);
  for (let i = 0; i < 20; i++) blow(g, 10, 0, 10);
  assert.ok(groundAt(m, 10, 10) >= -DEEPEST - 1e-6);
  Object.assign(g.ents[0], { x: 10, y: 0, z: 10 });
  still(g, idle); for (let i = 0; i < 40; i++) still(g, idle);
  assert.ok(Math.abs(g.ents[0].y + DEEPEST) < 0.05, 'you stand in the bowl');
  assert.equal(MAPS[0].boxes[1].part, undefined, 'the arena itself is untouched');
  assert.equal(createGame().map.boxes.length, MAPS[0].boxes.length);
  const off = createGame({ rules: { dig: 0 } });
  blow(off, 0, 0, 10);
  assert.equal(off.map.digs.length, 0);
});

/** A whole match with nobody at the controls. */
function match(level, seed, map, rules) {
  const g = createGame({ level, seed, map, rules });
  let tosses = 0;
  let shots = 0;
  let hits = 0;
  let stuck = 0;
  while (!g.winner && g.t < (g.map.size > 70 ? 1800 : 900)) { // on the biggest, seven can take a while to find each other
    step(g, idle, DT);
    for (const e of g.events.splice(0)) {
      if (e.type === 'shot') shots++;
      if (e.type === 'splat' && e.id >= 0 && !e.blast) hits++;
      if (e.type === 'toss') tosses++;
    }
    for (const e of g.ents) {
      assert.ok(Math.abs(e.x) <= g.map.size && Math.abs(e.z) <= g.map.size && e.y >= -DEEPEST - 0.01 && Number.isFinite(e.yaw), `${e.name} escaped`);
      for (const b of g.map.boxes) if (e.y < b.h - 0.2 && e.y + 1.15 > (b.under ?? -9) && Math.abs(e.x - b.x) < b.w && Math.abs(e.z - b.z) < b.d) stuck++;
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
      assert.ok(r.stuck < 4, `${r.stuck}`);
      assert.ok(r.scores.slice(1).filter((s) => s > 0).length >= 4, `one-sided: ${r.scores}`);
    }
  });
for (const map of MAPS.slice(1)) test(`${map.name}: bots finish a match here too`, () => {
  for (const seed of [1, 2]) {
    const r = match('medium', seed, map.id);
    assert.equal(r.winner?.score, GOAL);
    assert.ok(r.stuck < 12, `${r.stuck}`);
    assert.ok(r.tosses > 0, 'no grenades thrown');
  }
});
test('harder bots shoot straighter', () => {
  const mean = (l) => results[l].reduce((a, r) => a + r.accuracy, 0) / 3;
  assert.ok(mean('easy') < mean('medium') && mean('medium') < mean('hard'), ['easy', 'medium', 'hard'].map(mean).join());
});

// ---------- weapons, sliding, hills and streaks ----------
const say = (g, type) => g.events.filter((e) => e.type === type);
test('a railcod needs its charge, then kills at once and spikes the body to the wall behind', () => {
  const g = duel(8);
  let t = 0;
  while (!g.ents[0].score && t < 2) { still(g, { ...idle, w: 1, fire: t < 0.1 }); t += DT; }
  assert.ok(t > CHARGE - 0.05 && t < CHARGE + 0.05, `took ${t}`);
  const [c] = say(g, 'cod');
  assert.equal(c.how, 'rail');
  assert.ok(rayWorld(FLATS, ...c.at, ...c.dir, 1) < 0.1 || Math.max(Math.abs(c.at[0]), Math.abs(c.at[2])) > ARENA - 0.1, `at ${c.at}`);
  assert.equal(g.ents[0].rails, SPECIALS - 1);
});
test('a railcod goes through a crowd but not through a box', () => {
  const g = createGame({ bots: 2, rules: ALL });
  const [a, b, c] = g.ents;
  Object.assign(a, { x: -12, y: 0, z: 18, yaw: 0 });
  Object.assign(b, { x: -12, y: 0, z: 14, shield: 0 });
  Object.assign(c, { x: -12, y: 0, z: 10, shield: 0 });
  rail(g, a, heading(0, -0.03));
  assert.equal(a.score, 2);
  const h = createGame({ bots: 1, rules: ALL });
  Object.assign(h.ents[0], { x: 0, y: 0, z: 8 });
  Object.assign(h.ents[1], { x: 0, y: 0, z: -8, shield: 0 });
  rail(h, h.ents[0], heading(0));
  assert.equal(h.ents[0].score, 0);
});
test('a slap hurts from the front and is fatal from behind', () => {
  for (const [yaw, hp] of [[Math.PI, MAX_HP - 3], [0, 0]]) {
    const g = duel(1.8);
    g.ents[1].yaw = yaw;
    slap(g, g.ents[0]);
    if (hp) { assert.equal(g.ents[1].hp, MAX_HP, 'it takes a moment'); land(g, g.ents[0]); }
    assert.equal(g.ents[1].hp, hp);
    assert.equal(slap(g, g.ents[0]), null, 'no slapping twice at once');
  }
  const far = duel(4);
  slap(far, far.ents[0]);
  assert.equal(far.ents[1].hp, MAX_HP);
});
test('rockets blow up on cod and on walls, and running out goes back to the cod gun', () => {
  const g = duel(8);
  for (let i = 0; i < 60 && !g.ents[0].score; i++) still(g, { ...idle, w: 2, fire: i < 2 });
  assert.equal(g.ents[0].score, 1);
  assert.equal(say(g, 'cod')[0].how, 'rocket');
  const h = duel(8);
  h.ents[1].x = 15;
  for (let i = 0; i < 60 * 8; i++) still(h, { ...idle, w: 2, fire: true, yaw: Math.PI / 2 });
  assert.equal(say(h, 'boom').length, SPECIALS);
  assert.ok(say(h, 'empty').length > 0);
});
test('a rocket at your own feet throws you up without killing you', () => {
  const g = duel(8);
  g.ents[1].x = 15;
  let top = 0;
  for (let i = 0; i < 90; i++) { still(g, { ...idle, w: 2, pitch: -1.3, fire: i < 2, jump: i < 2 }); top = Math.max(top, g.ents[0].y); }
  assert.ok(g.ents[0].hp > 0 && top > 1.5, `rose ${top}, hp ${g.ents[0].hp}`);
});
test('a slide is faster than walking, lower, and ends', () => {
  const run = (slide) => { const g = duel(8); g.ents[1].x = 15; Object.assign(g.ents[0], { x: -20, z: 20 }); let low = 0; for (let i = 0; i < 70; i++) { still(g, { ...idle, yaw: -Math.PI / 2, z: 1, slide: slide && i > 15 && i < 20 }); low = Math.max(low, g.ents[0].low); } return [g.ents[0].x + 20, low, g.ents[0].slide]; };
  const [a] = run(false), [b, low, left] = run(true);
  assert.ok(b > a + 1, `${a} then ${b}`);
  assert.ok(low > 0.8 && left === 0);
});
test('hills carry cod, stop shots and sight, and speed up slides', () => {
  const g = createGame({ bots: 1, map: 'seamount' });
  const m = g.map, [a, b] = g.ents;
  assert.equal(sees(m, { x: -9, y: groundAt(m, -9, 0), z: 0 }, { x: 9, y: groundAt(m, 9, 0), z: 0 }), false);
  Object.assign(a, { x: -9, y: groundAt(m, -9, 1), z: 1, shield: 0 });
  Object.assign(b, { x: 15, z: 15 });
  let off = 0;
  for (let i = 0; i < 150; i++) { still(g, { ...idle, yaw: -Math.PI / 2, z: 1 }); off = Math.max(off, Math.abs(a.y - groundAt(m, a.x, a.z))); }
  assert.ok(a.x > 3, `reached ${a.x}`);
  assert.ok(off < 0.05, `left the ground by ${off}`);
  const slide = (x, yaw) => { const h = createGame({ bots: 1, map: 'seamount' }); const e = h.ents[0]; Object.assign(h.ents[1], { x: 15, z: 15 }); Object.assign(e, { x, y: groundAt(m, x, 0), z: 0, vx: Math.sign(-yaw) * 6 }); for (let i = 0; i < 30; i++) still(h, { ...idle, yaw, z: 1, slide: i < 3 }); return Math.hypot(e.vx, e.vz); };
  assert.ok(slide(4, -Math.PI / 2) > slide(9, Math.PI / 2) + 3);
});
test('streaks are announced from three, restock you, and end when you do', () => {
  const g = duel(6);
  const [a, b] = g.ents;
  for (let n = 1; n <= 5; n++) {
    Object.assign(a, { rails: 1, nades: 0 });
    Object.assign(b, { hp: MAX_HP, dead: 0, shield: 0, x: -12, y: 0, z: 12 });
    rail(g, a, heading(0, -0.05));
    assert.equal(a.streak, n);
    if (n === 3) assert.equal(a.nades, NADES);
  }
  assert.deepEqual(say(g, 'streak').map((e) => e.n), [3, 4, 5]);
  Object.assign(b, { hp: MAX_HP, dead: 0, yaw: Math.PI });
  Object.assign(a, { shield: 0 });
  rail(g, b, heading(Math.PI, -0.05));
  assert.deepEqual([say(g, 'ended')[0].n, a.streak], [5, 0]);
});
test('the announcer has a recording for every streak', () => assert.deepEqual(Object.keys(VOICE), [...Object.keys(STREAKS), 'stolen', 'taken', 'home', 'score']));

// ---------- pickups, shields and match settings ----------
const onSpot = (g, kind) => { const p = g.picks.find((q) => q.kind === kind); Object.assign(g.ents[0], { x: p.x, z: p.z, y: groundAt(g.map, p.x, p.z) }); return p; };
test('big weapons have to be found, and come back later', () => {
  const g = createGame({ bots: 1, rules: { back: 8 } });
  const e = g.ents[0];
  still(g, { ...idle, w: 1, fire: true });
  assert.deepEqual([e.w, e.rails, e.rockets], [0, 0, 0]);
  const p = onSpot(g, 'rail');
  still(g, idle);
  assert.deepEqual([e.rails, say(g, 'pick')[0].kind], [SPECIALS, 'rail']);
  assert.ok(p.wait > 15, 'twice as long as most');
  e.rails = 0;
  still(g, idle);
  assert.equal(e.rails, 0, 'gone until it returns');
  for (let i = 0; i < 60 * 16; i++) { onSpot(g, 'rail'); e.hp = 5; still(g, idle); }
  assert.equal(e.rails, SPECIALS);
});
test('a cod shield takes three hits, but a railcod goes through it', () => {
  const g = duel(8), b = g.ents[1];
  Object.assign(b, { armor: ARMOR, yaw: Math.PI }); // facing us
  let guards = 0;
  for (let i = 0; i < 40 && b.hp === MAX_HP; i++) { still(g, { ...idle, fire: true }); guards += say(g, 'guard').length; g.events.length = 0; }
  assert.deepEqual([guards, b.armor], [ARMOR, 0]);
  const h = duel(8);
  h.ents[1].armor = ARMOR;
  rail(h, h.ents[0], heading(0, -0.04));
  assert.equal(h.ents[1].hp, 0);
});
test('rules: ammo, damage, speed, gravity, sliding, goal and time all do what they say', () => {
  const run = (rules, input, secs, set = {}) => { const g = createGame({ bots: 1, rules }); Object.assign(g.ents[0], { x: -20, z: 20, yaw: 0, shield: 0, cool: 0, ...set }); Object.assign(g.ents[1], { x: 15, z: -10 }); let top = 0, n = 0; for (let i = 0; i < secs * 60; i++) { still(g, { ...idle, yaw: -Math.PI / 2, ...input }); top = Math.max(top, g.ents[0].y); n += say(g, 'reload').length; g.events.length = 0; } return { g, e: g.ents[0], top, n }; };
  assert.equal(run({ ammo: 'bottomless' }, { fire: true }, 5).n, 0);
  assert.equal(run({ guns: 'all', ammo: 'endless' }, { fire: true, w: 2 }, 6).e.rockets, SPECIALS);
  assert.ok(run({ speed: 1.65 }, { z: 1 }, 1).e.x + 20 > 1.5 * (run({}, { z: 1 }, 1).e.x + 20));
  assert.ok(run({ gravity: 0.3 }, { jump: true }, 1).top > 2 * run({}, { jump: true }, 1).top);
  assert.ok(run({ slide: 0 }, { z: 1, slide: true }, 1).e.low === 0);
  const hurt = (damage) => { const g = createGame({ bots: 1, rules: { damage } }); Object.assign(g.ents[0], { x: -12, z: 18, yaw: 0, y: 0, cool: 0 }); Object.assign(g.ents[1], { x: -12, z: 11, y: 0, shield: 0 }); for (let i = 0; i < 25; i++) still(g, { ...idle, fire: i < 2 }); return MAX_HP - g.ents[1].hp; };
  assert.deepEqual([0.5, 1, 2, 5].map(hurt), [0.5, 1, 2, 5]);
  const g = createGame({ bots: 1, rules: { time: 3 } });
  g.t = 179.99;
  still(g, idle); still(g, idle);
  assert.equal(g.winner, null, 'a draw goes on');
  g.ents[1].score = 1;
  still(g, idle);
  assert.equal(g.winner, g.ents[1]);
});
test('rules from elsewhere are cleaned, and presets are valid', () => {
  assert.deepEqual(cleanRules({ goal: 1e9, guns: '<b>', speed: '1.3', extra: 1 }), cleanRules());
  for (const o of OPTIONS) assert.ok(o.id === 'silly' ? o.normal === 0 && o.flags.length > 9 : o.flags ? o.normal === 2 ** 11 - 1 && o.flags.length === 15 : // the guns of 1944 are for C-Day, unless somebody ticks them
     o.choices.some(([v]) => v === o.normal), o.id);
  for (const [name, r] of PRESETS) assert.equal(describeRules(cleanRules(r)).length, Object.keys(cleanRules(r)).filter((k) => cleanRules(r)[k] !== cleanRules()[k]).length, name);
});
for (const [name, rules] of [...PRESETS.slice(1), ['twelve cod, one hit', { cods: 12, damage: 5, speed: 1.65 }]]) test(`bots can finish a match: ${name}`, () => {
  for (const map of name === 'Big Hard Cod' ? ['fort'] : ['cannery', 'harbour', 'trench', 'atlantis']) {
    const r = match('medium', 3, map, rules);
    assert.ok(r.winner, `${map} never ended: ${r.scores}`);
    assert.ok(r.stuck < Math.max(12, (rules.cods ?? 7) * 1.3), `${r.stuck}`);
  }
});

// ---------- teams and flags ----------
test('teams are even, start on their own sides, and can’t hurt each other unless asked', () => {
  const g = createGame({ rules: { mode: 'teams', cods: 10 } });
  assert.deepEqual([0, 1].map((t) => g.ents.filter((e) => e.team === t).length), [5, 5]);
  for (const e of g.ents) assert.equal(e.z > 0, e.team === 1);
  for (const friendly of [0, 1]) {
    const h = createGame({ bots: 2, sides: { 0: 0, 1: 0, 2: 1 }, rules: { mode: 'teams', guns: 'all', friendly } });
    const [a, b, c] = h.ents;
    Object.assign(a, { x: -12, y: 0, z: 18, yaw: 0 });
    Object.assign(b, { x: -12, y: 0, z: 14, shield: 0 });
    Object.assign(c, { x: -12, y: 0, z: 10, shield: 0 });
    rail(h, a, heading(0, -0.03));
    assert.deepEqual([b.dead > 0, c.dead > 0, a.score, h.teams[0]], [!!friendly, true, 1, 1]);
    assert.equal(target(h, a, 0.3), null, 'no aim help towards friends');
  }
});
test('capture the cod: take, drop, return, score and win', () => {
  const g = createGame({ bots: 1, sides: { 0: 0, 1: 1 }, rules: { mode: 'flag', caps: 1 } });
  const [a, b] = g.ents, [home, away] = g.flags;
  const what = () => { const w = g.events.filter((e) => e.type === 'flag').map((e) => e.what); g.events.length = 0; return w; };
  const at = (e, [x, z]) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), hp: 5 });
  const far = () => { at(b, [15, 8]); still(g, idle); };
  far();
  assert.equal(home.out, false, 'your own is left alone');
  at(a, away.home); far();
  assert.equal(away.by, 0);
  at(a, [3, 3]); a.shield = 0; far();
  assert.ok(Math.hypot(away.x - a.x, away.z - a.z) < 0.5, 'it comes along');
  g.nades.push({ id: 9, by: 1, x: a.x, y: 0.2, z: a.z, vx: 0, vy: 0, vz: 0, fuse: 0.001 }); far();
  assert.ok(a.dead && away.by === -1 && away.out);
  assert.deepEqual(what(), ['take', 'drop']);
  at(b, [away.x, away.z]); still(g, idle);
  assert.deepEqual([away.out, what()], [false, ['home']]);
  Object.assign(a, { dead: 0, shield: 0 }); at(a, away.home); far();
  Object.assign(home, { out: true, x: 9, z: 9, wait: 99 }); // yours may be missing
  at(a, home.home); far();
  assert.deepEqual([g.winner, g.won, g.teams[0]], [a, 0, 1]);
});
test('a dropped cod goes home by itself', () => {
  const g = createGame({ bots: 1, rules: { mode: 'flag' } });
  Object.assign(g.flags[1], { out: true, x: 5, z: 7, wait: 0.5 });
  Object.assign(g.ents[1], { x: 15, z: 8 });
  for (let i = 0; i < 40; i++) still(g, idle);
  assert.equal(g.flags[1].out, false);
});
for (const mode of ['teams', 'flag']) test(`bots can finish a match: ${mode}, on every arena`, () => {
  for (const map of MAPS) {
    let g;
    for (const seed of [4, 5, 1, 7]) { // an even match can go on and on: that isn't being stuck, so they get another go
      g = createGame({ level: 'medium', seed, map: map.id, rules: { mode, cods: 10, caps: 1 } });
      g.ents[0].bot = true;
      while (!g.winner && g.t < 1500) { step(g, idle, DT); g.events.length = 0; }
      if (g.winner) break;
    }
    assert.ok(g.winner, `${map.name}: ${g.teams} after ${g.t | 0} s`);
    assert.equal(g.won, g.winner.team);
  }
});
test('every arena treats both teams alike', () => {
  for (const m of MAPS) for (const b of m.boxes) assert.ok(m.boxes.some((c) => c.x === -b.x && c.z === -b.z && c.w === b.w && c.d === b.d) || m.uneven || ['trawler', 'reef', 'cannery'].includes(m.id), `${m.name} ${b.x},${b.z}`);
  for (const m of MAPS.filter((q) => q.height && q.id !== 'dunes')) for (let i = 0; i < 200; i++) { const x = ((i * 7.3) % (m.size * 2)) - m.size, z = ((i * 11.9) % (m.size * 2)) - m.size; assert.ok(Math.abs(groundAt(m, x, z) - groundAt(m, -x, -z)) < 0.02, `${m.name} at ${x},${z}`); }
});

// ---------- the railcod's other shot ----------
test('a deep shot takes its time, then goes through boxes, hills and shields', () => {
  const g = createGame({ bots: 1, rules: ALL });
  const [a, b] = g.ents;
  const aim = Object.assign(a, { x: 0, y: 0, z: 8, yaw: 0, cool: 0, shield: 0 });
  Object.assign(b, { x: 0, y: 0, z: -8, shield: 0, armor: ARMOR, hp: MAX_HP });
  assert.equal(sees(g.map, a, b), false);
  Object.assign(a, { w: 1, deep: true, charge: 1 });
  assert.equal(target(g, a, 0.1), null, 'no aim help through walls, even while charging');
  Object.assign(a, { w: 0, deep: false, charge: 0 });
  let t = 0;
  while (!aim.score && t < 4) { still(g, { ...idle, w: 1, deep: true, fire: t < 0.1, pitch: -0.02 }); t += DT; }
  assert.ok(Math.abs(t - DEEP) < 0.06, `took ${t}`);
  assert.equal(say(g, 'cod')[0].how, 'deep');
  assert.ok(say(g, 'cod')[0].at.every(Number.isFinite), 'spiked to something');
  assert.ok(say(g, 'rail')[0].tz < -21.9, 'all the way to the edge');
  const h = createGame({ bots: 1, map: 'seamount', rules: ALL });
  const at = (e, x) => Object.assign(e, { x, z: 0, y: groundAt(h.map, x, 0), shield: 0 });
  at(h.ents[0], -9); at(h.ents[1], 9);
  h.ents[0].deep = true;
  const drop = h.ents[1].y + 0.8 - h.ents[0].y - 1.15;
  rail(h, h.ents[0], heading(-Math.PI / 2, Math.atan2(drop, 18)));
  assert.equal(h.ents[0].score, 1, 'through the hill');
});
test('the way of firing can’t be switched half way through a charge', () => {
  const g = duel(8);
  still(g, { ...idle, w: 1, fire: true });
  for (let i = 0; i < 65; i++) still(g, { ...idle, w: 1, deep: true });
  assert.equal(say(g, 'rail')[0].deep, false);
});

test('a railcod shot through walls takes a full load', () => {
  const fresh = (rails) => { const g = createGame({ bots: 1, seed: 3, rules: { guns: 'all' } }); const e = g.ents[0]; Object.assign(e, { w: 1, deep: true, rails, cool: 0 }); return [g, e]; };
  const [g, e] = fresh(3);
  assert.equal(fire(g, e, [0, 0, -1]), 'charge');
  e.charge = 0;
  rail(g, e, [0, 0, -1]);
  assert.equal(e.rails, 0);
  const [g2, e2] = fresh(2);
  assert.equal(fire(g2, e2, [0, 0, -1]), null);
  assert.equal(e2.rails, 2);
  assert.ok(g2.events.some((v) => v.type === 'short'));
  e2.cool = 0; e2.deep = false;
  assert.equal(fire(g2, e2, [0, 0, -1]), 'charge', 'the ordinary shot still works');
});

const shotgun = (z, rules = {}) => {
  const g = createGame({ bots: 1, seed: 4, rules: { guns: 'all', ...rules } }), [a, b] = g.ents;
  Object.assign(a, { x: -12, z: 14, y: 0, yaw: 0, w: 3, cool: 0, deep: false });
  Object.assign(b, { x: -12, z: 14 - z, y: 0, yaw: 1.5, shield: 0, hp: MAX_HP, bot: false });
  g.events.length = 0;
  return [g, a, b];
};
test('the shotgun kills up close, wounds from afar, and reloads after two', () => {
  let [g, a, b] = shotgun(2.5);
  assert.equal(fire(g, a, heading(0, -0.1)), 'fire');
  assert.ok(b.dead, 'one barrel at arm’s length');
  assert.deepEqual([a.shells, a.barrels], [SHELLS - 1, 1]);
  a.cool = 0;
  fire(g, a, heading(0, 0));
  assert.equal(a.barrels, 2);
  assert.ok(a.cool > 1, 'broken open');
  [g, a, b] = shotgun(14);
  fire(g, a, heading(0, -0.03));
  assert.ok(b.hp > 0 && b.hp < MAX_HP, `far off: ${b.hp}`);
  [g, a, b] = shotgun(14);
  Object.assign(a, { deep: true });
  fire(g, a, heading(0, -0.03));
  assert.deepEqual([a.shells, a.barrels, g.events.find((e) => e.type === 'scatter').to.length], [SHELLS - 2, 2, 54]);
  assert.ok(a.vz > 5, 'it kicks');
});
test('three kills in two seconds is a coddayum', () => {
  const spree = (gap) => {
    const g = createGame({ bots: 5, seed: 4, rules: { guns: 'all', dig: 0 } }), a = g.ents[0], got = [];
    for (let i = 1; i < 6; i++) Object.assign(g.ents[i], { bot: false, shield: 0, x: 0, z: -90, hp: 1 });
    for (let i = 1; i < 4; i++) {
      const b = g.ents[i];
      Object.assign(a, { x: -12, z: 14, y: 0, yaw: 0, w: 3, cool: 0, dead: 0 });
      Object.assign(b, { x: -12, z: 12, y: 0, shield: 0, armor: 0, dead: 0, hp: 1 });
      fire(g, a, heading(0, -0.1));
      assert.ok(b.dead);
      got.push(...g.events.splice(0).filter((e) => e.type === 'rush'));
      g.t += gap;
    }
    return got.length;
  };
  assert.equal(spree(0.9), 1);
  assert.equal(spree(1.1), 0);
});

const bombMatch = (more = {}) => {
  const g = createGame({ bots: 3, seed: 2, rules: { mode: 'bomb', rounds: 2, dig: 0, ...more } });
  for (const e of g.ents) Object.assign(e, { bot: false, remote: true });
  const run = (s) => { const got = []; for (let i = 0; i < s * 60; i++) { step(g, idle, DT); got.push(...g.events.splice(0).filter((e) => e.type === 'bomb')); } return got; };
  const side = (t) => g.ents.filter((e) => e.team === t);
  const put = (e, [x, z]) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), nx: undefined });
  g.events.length = 0;
  return { g, b: g.bomb, run, side, put };
};
test('search and destroy: plant, defuse, and one life a round', () => {
  const { g, b, run, side, put } = bombMatch();
  assert.equal(run(0.1)[0].what, 'start');
  assert.equal(b.attack, 0);
  const holder = g.ents[b.by], [a, z] = sitesOf(g.map, 1);
  assert.equal(holder.team, 0);
  put(holder, a);
  assert.equal(run(2.5).length, 0, 'not planted yet');
  put(holder, [0, 0]); run(0.1); put(holder, a);
  assert.equal(run(2.5).length, 0, 'walking away starts it over');
  assert.deepEqual(run(1).map((e) => [e.what, e.site]), [['plant', 0]]);
  side(0).forEach((e) => put(e, z));
  put(side(1)[0], a);
  assert.deepEqual(run(5.2).map((e) => e.what), ['defuse', 'round']);
  assert.deepEqual(g.teams, [0, 1]);
  // the next round: sides have changed, everyone is back, and the bomb goes off
  side(0)[0].hp = 0; side(0)[0].dead = 1;
  run(4.6);
  assert.equal(b.attack, 1);
  assert.ok(g.ents.every((e) => !e.dead), 'all back');
  const second = g.ents[b.by];
  put(second, sitesOf(g.map, 0)[1]);
  run(3.2);
  assert.equal(b.planted, 1);
  side(0).forEach((e, i) => put(e, [i, -20])); side(1).forEach((e, i) => put(e, [i + 4, 20]));
  Object.assign(side(1)[0], { hp: 0, dead: 1 }); Object.assign(side(1)[1], { hp: 0, dead: 1 });
  assert.equal(run(20).length, 0, 'still ticking with the attackers all out, and nobody respawns');
  assert.ok(side(1).every((e) => e.dead));
  assert.deepEqual(run(16).map((e) => e.what), ['boom', 'round']);
  assert.equal(g.won, 1);
});
test('search and destroy: time runs out, the bomb is dropped, and the last one standing', () => {
  let { g, b, run, side, put } = bombMatch();
  run(0.1);
  assert.deepEqual(run(ROUND + 0.1).map((e) => [e.what, e.team, e.why]), [['round', 1, 'time']]);
  ({ g, b, run, side, put } = bombMatch());
  run(0.1);
  const holder = g.ents[b.by], other = side(0).find((e) => e !== holder);
  put(holder, [-5, -12]); run(0.1);
  Object.assign(holder, { hp: 0, dead: 1 });
  assert.deepEqual(run(0.1).map((e) => e.what), ['drop']);
  put(other, [-5, -12]);
  assert.equal(run(0.1)[0].what, 'take');
  Object.assign(other, { hp: 0, dead: 1 });
  assert.deepEqual(run(0.1).filter((e) => e.what === 'round').map((e) => [e.team, e.why]), [[1, 'cods']]);
});
test('every arena has two sites that can be reached', () => {
  for (const m of MAPS) for (const team of [0, 1]) {
    const spots = sitesOf(m, team), from = flood(m, ...m.spawns[0]);
    assert.ok(Math.hypot(spots[0][0] - spots[1][0], spots[0][1] - spots[1][1]) > 12, m.id);
    for (const [x, z] of spots) assert.ok(from[placeAt(m, x, z)] >= 0, `${m.id} ${x} ${z}`);
  }
});

const facing = (w, z, more = {}, rules = {}) => {
  const g = createGame({ bots: 1, seed: 4, rules: { guns: 'all', dig: 0, ...rules } }), [a, b] = g.ents;
  Object.assign(a, { x: -12, z: 14, y: 0, yaw: 0, w, cool: 0, deep: false, ...more });
  Object.assign(b, { x: -12, z: 14 - z, y: 0, yaw: 1.5, shield: 0, hp: MAX_HP, bot: false, remote: true });
  g.events.length = 0;
  const run = (s, input) => { const got = []; for (let i = 0; i < s * 60; i++) { step(g, { ...idle, w, ...input }, DT); got.push(...g.events.splice(0)); } return got; };
  return { g, a, b, run };
};
test('the cod gun sprays when held, and fires tight bursts of three', () => {
  const wander = (input, s) => { const { a, run } = facing(0, 90, {}, { ammo: 'endless' }); a.fired = 0; const shots = run(s, input).filter((e) => e.type === 'shot').map((e) => Math.atan2(-e.shot.vx, -e.shot.vz)); return [shots.length, Math.max(...shots) - Math.min(...shots)]; };
  const [n, held] = wander({ fire: true }, 2), [m, tight] = wander({ fire: true, deep: true }, 2);
  assert.ok(n >= 12 && m >= 9 && m % 3 === 0, `${n} and ${m}`);
  assert.ok(held > tight * 3, `${held} against ${tight}`);
  const { a, run } = facing(0, 90);
  assert.equal(run(1 / 60, { fire: true, deep: true }).filter((e) => e.type === 'shot').length, 1);
  assert.equal(run(0.3, {}).filter((e) => e.type === 'shot').length, 2, 'one tap, three shots');
  assert.equal(a.mag, MAG - 3);
});
test('a plate cuts through everyone, bounces, and breaks in the end', () => {
  const { g, a, b, run } = facing(4, 6);
  fire(g, a, heading(0, -0.02));
  const got = run(6, {});
  assert.deepEqual(got.filter((e) => e.type === 'cod').map((e) => [e.id, e.how]), [[1, 'plate']]);
  const clinks = got.filter((e) => e.type === 'clink');
  assert.ok(clinks.length > 1 && clinks.length <= BOUNCES + 1, `${clinks.length}`);
  assert.equal(clinks.filter((e) => e.last).length, 1);
  assert.equal(g.shots.length, 0);
  assert.equal(b.lost, 1);
  assert.equal(a.plates, PLATES - 1);
});
test('a microwave takes a moment, and only up close', () => {
  const near = facing(5, 4), far = facing(5, 14);
  const got = near.run(COOK + 0.3, { fire: true });
  assert.equal(got.find((e) => e.type === 'cod')?.how, 'zap');
  assert.ok(near.a.watts < WATTS);
  assert.equal(facing(5, 4).run(COOK * 0.6, { fire: true }).some((e) => e.type === 'cod'), false);
  assert.equal(far.run(3, { fire: true }).some((e) => e.type === 'cod'), false);
});

test('where a blast goes off decides what is left of the wall', () => {
  // A wall 8 m long, 3.3 m tall and 0.4 m thick, standing on its own.
  const wall = () => { const m = ownMap({ ...mapById('flats'), id: 'wall', boxes: [{ x: 0, z: 0, w: 4, d: 0.2, h: 3.3 }] }); m.fallen = []; return m; };
  const through = (m, x, y) => rayWorld(m, x, y, 3, 0, 0, -1, 6) > 5.9;
  const high = wall();
  dig(high, 0, 2.4, 0.4);
  assert.ok(through(high, 0, 2.4) && !through(high, 0, 0.3) && !through(high, 3, 2.4), 'a hole where it went off, and the foot still there');
  const low = wall();
  dig(low, 0, 0.3, 0.4);
  assert.ok(through(low, 0, 0.5) && !through(low, 3.2, 0.5));
  assert.ok(!through(low, 0, 3), 'the top bridges a narrow hole');
  for (const x of [-2.2, -1, 1, 2.2]) dig(low, x, 0.3, 0.4);
  assert.ok(through(low, 0, 3), 'but comes down when the hole is wide');
  assert.ok(low.fallen.some((f) => f[4]) && low.fallen.some((f) => !f[4]));
  const corner = wall();
  dig(corner, 4, 3.2, 0.4);
  assert.ok(through(corner, 3.7, 3) && !through(corner, 2, 3) && !through(corner, 3.7, 0.5), 'a bite out of the corner');
  const away = wall();
  dig(away, 0, 1.5, 3);
  assert.equal(away.fallen.length, 0, 'too far off to break it');
  // everyone who has heard the same blasts has the same wall
  const [p, q] = [wall(), wall()];
  for (const m of [p, q]) for (const [x, y] of [[1, 1], [-2, 2.8], [3, 0.2]]) dig(m, x, y, 0.4);
  assert.deepEqual(p.boxes, q.boxes);
});
test('a floor falls when what holds it up has gone', () => {
  const m = ownMap({ ...mapById('flats'), id: 'deck', levels: true, boxes: [...[[-3, 0], [3, 0]].map(([x, z]) => ({ x, z, w: 0.4, d: 0.4, h: 3 })), { x: -2, z: 0, w: 2, d: 2, h: 3.4, under: 3 }, { x: 2, z: 0, w: 2, d: 2, h: 3.4, under: 3 }] });
  m.fallen = [];
  assert.equal(floorAt(m, 0.5, 0, 4), 3.4);
  assert.equal(floorAt(m, 0.5, 0, 1), 0);
  const g = createGame({ bots: 1 });
  Object.assign(g.map, { boxes: m.boxes, levels: true, walls: [], cells: null });
  Object.assign(g.ents[0], { x: 0.5, z: 0.8, y: 3.4 });
  still(g, idle);
  assert.equal(g.ents[0].y, 3.4, 'standing on it');
  dig(m, -3, 0.8, 0.6);
  assert.equal(floorAt(m, -1.5, 0.5, 4), 3.4, 'one leg gone: the other half holds it');
  dig(m, 3, 0.8, 0.6);
  assert.ok(floorAt(m, -1.5, 0.5, 4) <= 0 && floorAt(m, 1.5, 0.5, 4) <= 0, 'both gone: down it comes');
});

// ---------- barrels, the test range, and watching ----------
const settled = () => {
  const g = createRange();
  g.ents.forEach((e, i) => { if (i) { e.dummy.sway = 0; Object.assign(e, { hp: 0, dead: 1e9, x: 200, z: 200 }); } });
  return g;
};
const booms = (g, seconds, input = idle) => { let n = 0; for (let t = 0; t < seconds; t += DT) n += step(g, input, DT).events.splice(0).filter((e) => e.type === 'boom' && e.keg !== undefined).length; return n; };
const aimKeg = (g, i, w, back = 6) => { const k = g.map.kegs[i], e = g.ents[0]; Object.assign(e, { x: k.x, z: k.z + back, y: 0, vx: 0, vz: 0, shield: 0, cool: 0, w }); return { ...idle, w, pitch: Math.atan2(0.6 - 0.95, back) }; };

test('one shot sets a barrel burning, and a second sets it off', () => {
  const g = settled(), look = aimKeg(g, 9, 0), k = g.map.kegs[9];
  fire(g, g.ents[0], heading(0, look.pitch));
  assert.equal(booms(g, 1, look), 0);
  assert.ok(k.hp === 1 && k.fuse > 0, 'alight');
  assert.equal(booms(g, 2.5, look), 1, 'it goes by itself');
  const h = settled(), at = aimKeg(h, 9, 0);
  fire(h, h.ents[0], heading(0, at.pitch));
  booms(h, 0.3, at);
  h.ents[0].cool = 0;
  fire(h, h.ents[0], heading(0, at.pitch));
  assert.equal(booms(h, 0.3, at), 1);
});
test('every weapon can set off a barrel', () => {
  for (const w of [0, 1, 2, 3, 4, 5]) {
    const g = settled(), look = aimKeg(g, 9, w, 4);
    assert.equal(booms(g, 5, { ...look, fire: true }), 1, `weapon ${w}`);
  }
  const g = settled(), k = g.map.kegs[9];
  g.nades.push({ id: 900, by: 0, x: k.x + 1.5, y: 0.3, z: k.z, vx: 0, vy: 0, vz: 0, fuse: 0.05 });
  assert.equal(booms(g, 1), 1, 'a grenade');
});
test('barrels set each other off, wound whoever is near, credit the shooter, and come back', () => {
  const g = createRange(), k = g.map.kegs[2];
  Object.assign(k, { fuse: 0.01, by: 0 });
  assert.equal(booms(g, 2), 4);
  const beside = g.ents.find((e) => e.dummy?.at[0] === 16.6);
  Object.assign(g.map.kegs[0], { fuse: 0.01, by: 0 });
  const was = g.ents[0].score;
  booms(g, 1);
  assert.ok(beside.dead > 0 && beside.how !== 'nade' && g.ents[0].score > was);
  booms(g, 26);
  assert.ok(g.map.kegs.every((q) => q.hp === 2));
});
test('barrels are solid, stop shots, and fall with the floor', () => {
  const g = settled(), k = g.map.kegs[9], e = g.ents[0];
  Object.assign(e, { x: k.x + 0.02, z: k.z + 3, y: 0 });
  for (let t = 0; t < 2; t += DT) { step(g, { ...idle, z: 1 }, DT); assert.ok(Math.hypot(e.x - k.x, e.z - k.z) > 0.7); }
  k.y = 3;
  booms(g, 1);
  assert.equal(k.y, 0);
});
test('arenas place barrels fairly, in the open, and clear of what matters', () => {
  assert.ok(MAPS.filter((m) => m.kegs).length > 8);
  for (const m of MAPS.filter((q) => q.kegs)) {
    const g = createGame({ map: m.id, bots: 1, rules: { mode: 'bomb' } }), where = m.kegs.map(([x, z]) => `${x || 0},${z || 0}`);
    for (const [x, z] of m.kegs) {
      const at = `${m.id} ${x},${z}`, y = groundAt(m, x, z);
      assert.ok(m.uneven || where.includes(`${-x || 0},${-z || 0}`), `${at} has a twin`);
      assert.ok(!m.boxes.some((b) => Math.abs(x - b.x) < b.w + 0.5 && Math.abs(z - b.z) < b.d + 0.5 && y < b.h && y + 1.35 > (b.under ?? -9)), `${at} is in a box`);
      for (const [px, pz] of [...m.spawns, ...m.bases, ...sitesOf(g.map, 0), ...sitesOf(g.map, 1)]) assert.ok(Math.hypot(px - x, pz - z) > 4, `${at} is too near something`);
    }
  }
  assert.equal(createGame({ rules: { kegs: 0 } }).map.kegs.length, 0);
});
test('on the test range the targets stay put, never fire, and come back in their place', () => {
  const g = createRange(), seen = [];
  assert.ok(!MAPS.includes(mapById('range')), 'not an arena to pick');
  const it = g.ents[1], [x, z] = it.dummy.at;
  it.hp = 0.5;
  Object.assign(g.ents[0], { x, z: z + 3, shield: 0, cool: 0 });
  for (let t = 0; t < 6; t += DT) seen.push(...step(g, { ...idle, fire: t < 0.5 }, DT).events.splice(0));
  assert.ok(seen.some((e) => e.type === 'cod' && e.id === 1) && seen.some((e) => e.type === 'dent' && e.id === 1 && e.left === 0));
  assert.ok(!seen.some((e) => ['shot', 'slap', 'toss'].includes(e.type) && e.id > 0));
  assert.ok(!it.dead && it.x === x && it.z === z && !g.winner);
  for (const e of g.ents.slice(1)) assert.ok(!e.off);
});
test('bots play a whole match with nobody in our seat', () => {
  for (const mode of ['solo', 'teams', 'flag', 'bomb']) {
    const g = createGame({ rules: { mode, goal: 5, caps: 1, rounds: 2 }, bots: 7, ghost: true, level: 'hard' });
    assert.ok(g.ents[0].off && g.ents.filter((e) => !e.off).length === 7);
    const touched = [];
    for (let t = 0; t < 900 && !g.winner; t += DT) touched.push(...step(g, idle, DT).events.splice(0).filter((e) => !['copter', 'salvo'].includes(e.type) && (e.id === 0 || e.by === 0)));
    assert.ok(g.winner && g.winner.id !== 0, mode);
    assert.equal(touched.length, 0, `${mode}: ${JSON.stringify(touched[0])}`);
  }
});

// ---------- choosing the weapons ----------
test('only the ticked weapons are in the match', () => {
  const g = createGame({ map: 'harbour', rules: { arms: 1 | 8, copter: 1, salvo: 1 } }); // cod gun and shotgun
  assert.deepEqual([...new Set(g.picks.map((p) => p.kind))].sort(), ['armor', 'copter', 'salvo', 'shell']);
  const all = createGame({ rules: { guns: 'all', arms: 1 | 4 | 32 } }).ents[0];
  assert.deepEqual([all.rails, all.rockets > 0, all.shells, all.plates, all.watts > 0, all.w], [0, true, 0, 0, true, 0]);
  assert.match(describeRules(g.rules).join(), /cod gun, shotgun/);
});
test('without the cod gun you slap until you find something, and fall back on what is left', () => {
  const g = createGame({ bots: 1, rules: { arms: 4 } }), [a, b] = g.ents;
  assert.equal(a.w, 0);
  Object.assign(a, { x: -12, z: 18, y: 0, yaw: 0, shield: 0, cool: 0 });
  Object.assign(b, { x: -12, z: 16.4, y: 0, shield: 0, bot: false });
  const seen = step(g, { ...idle, fire: true }, DT).events.splice(0).map((e) => e.type);
  assert.ok(seen.includes('slap') && !seen.includes('shot'));
  const h = createGame({ bots: 1, rules: { arms: 2 | 4, guns: 'all' } }), e = h.ents[0];
  assert.equal(e.w, 1);
  Object.assign(e, { rails: 0, cool: 0 });
  step(h, { ...idle, w: 1, fire: true }, DT);
  assert.equal(e.w, 2);
});
test('settings saved before there were checkboxes still work', () => {
  for (const [guns, arms] of [['gun', 1], ['rails', 2], ['slaps', 0]]) assert.equal(cleanRules({ guns }).arms, arms);
  for (const arms of [2 ** 15, -1, 1.5, '3', null]) assert.equal(cleanRules({ arms }).arms, 2047);
  assert.equal(cleanRules({ arms: 0 }).arms, 0);
  assert.equal(keptRules({ arms: 63 }).arms, 2047, 'all of them then is all of them now');
  assert.equal(keptRules(toKeep(cleanRules({ arms: 63 }))).arms, 63, 'but leaving out the minigun is remembered');
  assert.equal(keptRules({ arms: 2047, weapons: 11 }).arms, 2047);
  for (const arms of [2 ** 15 - 1, 2047, 2048]) assert.equal(keptRules(toKeep(cleanRules({ arms }))).arms, arms, 'and so is ticking the guns of 1944, or not');
  assert.equal(keptRules({ arms: 9 }).arms, 9);
  assert.deepEqual(keptRules(null), cleanRules());
});
test('bots finish a match with any choice of weapons', () => {
  for (const arms of [0, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 2 | 32, 4 | 8 | 16]) for (const guns of ['pickups', 'streaks', 'all']) {
    const g = createGame({ level: 'hard', map: 'cannery', seed: 2, rules: { arms, guns, goal: 5 } });
    g.ents[0].bot = true;
    while (!g.winner && g.t < 900) { step(g, idle, DT); g.events.length = 0; }
    assert.ok(g.winner, `weapons ${arms}, ${guns}: ${g.ents.map((e) => e.score)}`);
  }
});
test('huge arenas aren’t square, nobody gets out, and their edge can’t be broken', () => {
  const huge = MAPS.filter((m) => m.rock);
  assert.deepEqual([huge.filter((m) => !m.tight).length, huge.filter((m) => m.tight).length], [11, 7]);
  for (const m of huge) {
    const g = createGame({ map: m.id, bots: 0 }), e = g.ents[0], [x, z] = [m.rock[0].x, m.rock[0].z];
    assert.ok(!m.within(x, z, 0));
    const way = Math.atan2(-x, -z); // from the middle, straight at it
    const far = rayWorld(g.map, 0, 12, 0, -Math.sin(way), 0, -Math.cos(way), 200);
    assert.ok(far < Math.hypot(x, z), 'shots stop at it');
    for (let i = 0; i < 20; i++) blow(g, -Math.sin(way) * far, 3, -Math.cos(way) * far);
    assert.equal(g.map.boxes.filter((b) => b.rock).length, m.rock.length);
    Object.assign(e, { x: -Math.sin(way) * (far - 1), z: -Math.cos(way) * (far - 1), y: 12 });
    for (let t = 0; t < 4; t += DT) step(g, { ...idle, yaw: way, z: 1, jump: true }, DT);
    assert.ok(m.within(e.x, e.z, 1.5), `${m.name} ${e.x},${e.z}`);
  }
});
test('weapons can be earned: one with every second kill in a life, then a refill', () => {
  const g = createGame({ bots: 1, map: 'flats', rules: { guns: 'streaks', hands: 0, arms: 1 | 8 | 16, streaks: 0, armor: 0, copter: 0, salvo: 0 } }), [a, b] = g.ents;
  assert.equal(g.picks.length, 0);
  const kill = () => {
    Object.assign(a, { x: -12, z: 18, y: 0, yaw: 0, hp: MAX_HP, dead: 0, shield: 0, cool: 0, slapped: 0, w: 0, reload: 0, mag: MAG });
    Object.assign(b, { x: -12, z: 16.4, y: 0, hp: 0.5, dead: 0, shield: 0, bot: false, heat: 0 });
    const was = a.score, seen = [];
    for (let t = 0; t < 1 && a.score === was; t += DT) seen.push(...step(g, { ...idle, fire: true }, DT).events.splice(0));
    assert.equal(a.score, was + 1);
    return seen.filter((e) => e.type === 'pick');
  };
  assert.deepEqual([kill().length, kill()[0].kind, a.plates], [0, 'plate', PLATES]);
  kill(); kill();
  assert.equal(a.shells, SHELLS);
  a.plates = 1;
  a.shells = 1;
  kill();
  assert.deepEqual(kill().map((e) => [e.kind, e.full]), [['plate', true], ['shell', true]]);
  assert.deepEqual([a.plates, a.shells], [PLATES, SHELLS]);
});

// ---------- the big one ----------
const heave = (more = {}, pitch = 0.1) => {
  const g = createGame({ bots: 1, rules: { ...ALL, ...more } }), [a, b] = g.ents;
  Object.assign(a, { x: -12, z: 18, y: 0, yaw: 0, shield: 0, cool: 0 });
  Object.assign(b, { x: 0, z: -18, y: 0, bot: false, shield: 0 });
  const seen = [];
  let t = 0;
  for (; t < 6 && !seen.some((e) => e.type === 'boom'); t += DT) seen.push(...step(g, { ...idle, w: 2, deep: true, pitch, fire: t < 0.1 }, DT).events.splice(0));
  return { g, a, b, seen, t, boom: seen.find((e) => e.type === 'boom') };
};
test('the big one takes three rockets, and won’t go with fewer', () => {
  const { a, seen, boom, t } = heave();
  assert.equal(a.rockets, 0);
  assert.ok(boom.big && boom.rocket && seen.filter((e) => e.type === 'shot').length === 1);
  const far = 18 - boom.z;
  assert.ok(far > 8 && far < 20 && far / t < 13, `slow: ${far} m in ${t} s`);
  assert.equal(heave({ ammo: 'endless' }).a.rockets, SPECIALS);
  const g = createGame({ bots: 1, rules: ALL }), e = g.ents[0];
  Object.assign(e, { rockets: 2, cool: 0, w: 2 });
  const ev = step(g, { ...idle, w: 2, deep: true, fire: true }, DT).events;
  assert.ok(ev.some((v) => v.type === 'short') && e.rockets === 2 && !g.shots.length);
});
test('the big one reaches the cube root of three times as far, and digs about three times as much', () => {
  const map = ownMap(FLATS), at = (d, big) => blastOn(map, { x: -12, y: 0.5, z: 18, big }, { x: -12 + d, y: 0, z: 18 });

  assert.deepEqual([at(3.5), at(3.5, true), at(5.5), at(5.5, true), at(6.5, true)], [1, 3, 0, 1, 0]);
  const bricks = (big) => { const g = createGame({ bots: 0, map: 'house' }); blow(g, -18, 1.5, -9, big); return g.map.walls.reduce((n, w) => n + (w ? w.up.length - w.left : 0), 0); };
  const [small, large] = [bricks(false), bricks(true)];
  assert.ok(large > small * 1.8, `${small} and ${large} bricks`);
  const pit = (big) => { const g = createGame({ bots: 0 }); blow(g, -12, 0, 18, big); let v = 0; for (let x = -18; x < -6; x += 0.25) for (let z = 12; z < 21; z += 0.25) v -= groundAt(g.map, x, z); return v; };
  assert.ok(pit(true) / pit(false) > 2.5 && pit(true) / pit(false) < 3.5, `${pit(true) / pit(false)}`);
});
test('it hurts its thrower more than a rocket does, but not to death', () => {
  const { a } = heave({}, -1.3);
  assert.ok(a.hp === MAX_HP - 3 && a.vy !== 0 || a.y > 0, `hp ${a.hp}`);
});
test('the minigun spins up, then pours; the other trigger only spins it', () => {
  const run = (input, seconds, more = {}) => {
    const g = createGame({ bots: 1, rules: { ...ALL, ...more } }), [a, b] = g.ents, seen = [];
    Object.assign(a, { x: -12, z: 18, y: 0, yaw: 0, shield: 0, cool: 0 });
    Object.assign(b, { x: 19, z: 19, y: 0, bot: false, shield: 0 });
    for (let t = 0; t < seconds; t += DT) for (const e of step(g, { ...idle, w: 6, ...(typeof input === 'function' ? input(t) : input) }, DT).events.splice(0)) if (e.type === 'shot' && e.id === 0) seen.push(t);
    return { a, seen, g };
  };
  const { seen, a } = run({ fire: true, pitch: 0.3 }, 3);
  assert.ok(Math.abs(seen[0] - SPIN) < 0.05, `first after ${seen[0]}`);
  const rate = (seen.length - 1) / (seen.at(-1) - seen[0]);
  assert.ok(rate > 13 && rate < 18, `${rate} a second`);
  assert.equal(a.belt, BELT - seen.length);
  assert.equal(run({ fire: true, deep: true }, 2).seen.length, 0);
  const ready = run((t) => ({ fire: true, deep: t < 1 }), 1.5).seen;
  assert.ok(ready[0] < 1.05, 'at once when it is already spinning');
  assert.equal(run({ fire: true, pitch: 0.3 }, 12).a.belt, 0);
  assert.equal(run({ fire: true, pitch: 0.3 }, 9, { ammo: 'endless' }).a.belt, BELT);
  const swim = (w) => { const g = createGame({ bots: 0, rules: ALL }), e = g.ents[0]; Object.assign(e, { x: -12, z: 18, y: 0 }); for (let t = 0; t < 1.5; t += DT) step(g, { ...idle, w, z: 1, fire: true, deep: w === 6, pitch: 0.5 }, DT); return 18 - e.z; };
  assert.ok(swim(6) < swim(0) * 0.8, 'and it is heavy');
});
test('the minigun is heavy: slower in your hands, slower still when it spins', () => {
  const pace = (w, spin) => { const g = createGame({ bots: 0, map: 'flats' }), e = g.ents[0]; g.map.boxes = []; g.map.cells = null; Object.assign(e, { x: 0, z: 15, y: 0, w, belt: 99, spin }); for (let i = 0; i < 40; i++) { e.spin = spin; step(g, { ...idle, z: 1, w }, DT); } return Math.hypot(e.vx, e.vz); };
  const free = pace(0, 0), held = pace(6, 0), spun = pace(6, 1);
  assert.ok(held < free * 0.8 && held > free * 0.7 && spun < held * 0.85, `${free} ${held} ${spun}`);
});
test('the minigun cods someone in under two seconds, half a health at a time', () => {
  const g = duel(6), [a, b] = g.ents;
  a.belt = BELT;
  let t = 0;
  const seen = [];
  while (!a.score && t < 4) { Object.assign(b, { x: -12, z: 12, vx: 0, vz: 0 }); seen.push(...step(g, { ...idle, w: 6, fire: true, pitch: -0.03 }, DT).events.splice(0)); t += DT; }
  assert.ok(t > SPIN + 0.35 && t < 2.2, `${t} s`);
  assert.equal(seen.find((e) => e.type === 'cod').how, 'mini');
});
test('a tower comes down when its legs go, and a tree when its trunk does', () => {
  const g = createGame({ map: 'city', bots: 0 }), high = () => g.map.boxes.filter((b) => !b.rock && Math.abs(b.x + 13) < 8 && Math.abs(b.z + 13) < 8 && b.h > 10).reduce((n, b) => n + b.w * b.d * (b.h - (b.under ?? 0)), 0);
  const before = high();
  for (let r = 0; r < 3; r++) for (let x = -19; x <= -7; x += 2) for (const z of [-19, -16, -13, -10, -7]) blow(g, x, 1 + r * 0.8, z);
  assert.ok(high() < before * 0.35, `${high()} of ${before}`);
  const f = createGame({ map: 'forest', bots: 0 }), crown = f.map.boxes.find((b) => b.leaf && b.under > 2 && b.x === -7), there = () => f.map.boxes.some((b) => b.of === crown.of);
  assert.ok(there());
  for (let i = 0; i < 4; i++) blow(f, -7, groundAt(f.map, -7, -14) + 1 + i * 0.6, -14);
  assert.ok(!there());
});
test('bots overlook whoever keeps still in the weed, unless they are close, or it has been blown away', () => {
  const g = createGame({ map: 'forest', bots: 1 }), [me, bot] = g.ents, [x, z] = g.map.beds[0];
  Object.assign(me, { x, z, y: groundAt(g.map, x, z), cool: 0, charge: 0 });
  assert.ok(hidden(g, me));
  assert.equal(hidden(g, { ...me, x: x + 5 }), false);
  assert.equal(hidden(g, { ...me, cool: 0.1 }), false, 'shooting gives you away');
  const notices = (d) => { Object.assign(bot, { x, z: z + d, y: groundAt(g.map, x, z + d), aim: null, think: 0, dead: 0 }); g.map.boxes = g.map.boxes.filter((b) => b.rock); Object.assign(me, { x, z, y: groundAt(g.map, x, z), vx: 0, vz: 0, cool: 0, shield: 9 }); step(g, idle, DT); return !!bot.aim; };
  assert.deepEqual([notices(9), notices(3)], [false, true]);
  blow(g, x, groundAt(g.map, x, z) + 0.3, z);
  assert.equal(hidden(g, me), false);
});

test('a bot straight above another can fire both barrels at it and still be somewhere', () => {
  const g = createGame({ map: 'sewer', bots: 2, seed: 9, level: 'master', rules: { guns: 'all' } }), [, a, b] = g.ents;
  g.ents[0].dead = 1e6;
  let fired = 0;
  for (let i = 0; i < 300; i++) {
    Object.assign(a, { x: -8.55, z: 23.45, y: 3, vx: 0, vz: 0, hp: 5, dead: 0, shield: 0, cool: 0, charge: 0, w: 3, shells: 8, barrels: 2, yaw: Math.PI, pitch: -1.5, goal: null, aim: { id: 2, wait: 0 } });
    Object.assign(b, { x: -8.55, z: 23.45, y: 0, vx: 0, vz: 0, hp: 5, dead: 0, shield: 0, bot: false, remote: true });
    step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60);
    fired += g.events.filter((e) => e.type === 'scatter').length;
    g.events.length = 0;
    assert.ok([a.x, a.y, a.z, a.vx, a.vz, a.yaw, a.pitch].every(Number.isFinite), `frame ${i}`);
  }
  assert.ok(fired > 0, 'it did fire');
});
