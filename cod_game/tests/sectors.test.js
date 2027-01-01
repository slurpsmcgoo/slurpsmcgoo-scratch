import './plain.mjs';
// Sector capture: where the sectors are, how one is taken, tickets, and coming back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS, mapById } from '../maps.js';
import { Guest, Host } from '../online.js';
import { onPlan } from '../plan.js';
import { cleanRules, describeRules, keptRules, played, standard, toKeep } from '../rules.js';
import { TAKE, homeward, placesAt, returnTo, ringOf, sectorsOf } from '../sectors.js';
import { createGame, flood, placeAt, step } from '../sim.js';
import { count, newTally } from '../stats.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
/** A match with nobody but those we put there. */
const field = (n = 4, rules = {}, map = 'flats') => { const g = createGame({ map, bots: n - 1, rules: { mode: 'sectors', kegs: 0, copter: 0, salvo: 0, ...rules }, seed: 2 }); for (const e of g.ents) Object.assign(e, { bot: false, remote: true, shield: 0 }); return g; };
const put = (g, e, s, off = 0) => Object.assign(e, { x: s.x + off, z: s.z, y: s.y, vx: 0, vz: 0, vy: 0, dead: 0, hp: 5 });
const away = (g, e, i) => Object.assign(e, { x: 21 - i * 1.5, z: 21, y: 0, dead: 0 });

test('every arena has somewhere to take, both teams alike, with a way there and room between', () => {
  for (const m of MAPS) {
    const all = sectorsOf(m);
    assert.ok(all.length >= 2 && all.length <= 7, `${m.id}: ${all.length}`);
    for (const [x, z] of all) {
      assert.ok(m.uneven || Math.hypot(x, z) < 3.8 || all.some(([a, b]) => Math.hypot(a + x, b + z) < 2.1), `${m.id} ${x},${z} has no twin`);
      const way = flood(m, x, z);
      for (const s of m.spawns) assert.ok(way[placeAt(m, ...s)] >= 0, `${m.id}: ${s} to ${x},${z}`);
      for (const [a, b] of all) if (a !== x || b !== z) assert.ok(Math.hypot(a - x, b - z) > ringOf(m) * 1.9, `${m.id} too close`);
    }
  }
  assert.equal(sectorsOf(mapById('metro')).length, 7);
});
test('one cod takes twice eight seconds, three are quicker, and one of theirs holds it up', () => {
  const take = (crew, foes) => {
    const g = field(8, {}), s = g.sectors.find((q) => q.own === 1), red = g.ents.filter((e) => e.team === 0), blue = g.ents.filter((e) => e.team === 1);
    let t = 0;
    const news = [];
    while (s.own !== 0 && t < 40) { g.ents.forEach((e, i) => away(g, e, i)); red.slice(0, crew).forEach((e, i) => put(g, e, s, i * 1.2 - 1.2)); blue.slice(0, foes).forEach((e, i) => put(g, e, s, -2.6 - i)); step(g, idle, DT); news.push(...g.events.splice(0).filter((e) => e.type === 'sector')); t += DT; }
    return [t, news, g];
  };
  const [one, news, g] = take(1, 0);
  assert.ok(Math.abs(one - TAKE * 2) < 0.3, `${one}`);
  assert.deepEqual(news.map((e) => e.what), ['lose', 'take']);
  assert.equal(g.ents[news[1].ids[0]].score, 2);
  assert.ok(Math.abs(take(3, 0)[0] - (TAKE * 2) / 3) < 0.3);
  assert.equal(take(2, 2)[2].sectors.at(-1).own, 1, 'contested');
  const tallies = new Map([[news[1].ids[0], newTally()]]);
  count(tallies, news, g.ents, g.teams);
  assert.equal([...tallies.values()][0].facts.sectors, 1);
});
test('tickets go with every cod, and with time for whoever holds fewer', () => {
  const g = field(4, { tickets: 100 });
  assert.deepEqual(g.teams, [100, 100]);
  for (let i = 0; i < 60 * 10; i++) { g.ents.forEach((e, k) => away(g, e, k)); step(g, idle, DT); }
  assert.deepEqual(g.teams, [100, 100], 'even: nothing lost');
  for (const s of g.sectors) Object.assign(s, { own: 1, lead: 1, lean: 1 });
  for (let i = 0; i < 60 * 60; i++) { g.ents.forEach((e, k) => away(g, e, k)); step(g, idle, DT); }
  assert.equal(g.teams[1], 100);
  assert.ok(g.teams[0] > 80 && g.teams[0] < 90, `${g.teams[0]}`);
  g.teams[0] = 1;
  g.owed[0] = 0.999;
  for (let i = 0; i < 600 && !g.winner; i++) { g.ents.forEach((e, k) => away(g, e, k)); step(g, idle, DT); }
  assert.equal(g.won, 1);
});
test('you come back where you chose, while it is yours, and otherwise near the fighting or at home', () => {
  const g = field(4, {}, 'city'), e = g.ents.find((q) => q.team === 0);
  g.t = 5; // at the very start everyone is at home
  Object.assign(g.sectors[2], { own: 0, lead: 0, lean: 1 });
  const back = () => { Object.assign(e, { hp: 0, dead: 0.01 }); step(g, idle, DT); return [e.x, e.z]; };
  const near = ([x, z], s) => Math.hypot(x - s.x, z - s.z) < ringOf(g.map) + 14;
  e.want = 0; assert.ok(near(back(), g.sectors[0]));
  e.want = 2; assert.ok(near(back(), g.sectors[2]));
  e.want = -1; assert.ok(back()[1] < -g.map.size * 0.7, 'home');
  g.sectors[2].own = 1; e.want = 2; assert.equal(returnTo(g, e), 0, 'lost: the next best');
  for (const s of g.sectors) s.own = 1;
  assert.equal(returnTo(g, e), -1);
  for (const m of MAPS) { const q = field(4, {}, m.id); for (const t of [0, 1]) for (let i = -1; i < q.sectors.length; i++) assert.ok(placesAt(q, t, i).length > 3, `${m.id} ${t} ${i}`); }
});
test('bots fight over them, on small arenas and on the biggest, until somebody runs out', () => {
  for (const [map, cods] of [['trenches', 12], ['metro', 64]]) {
    const g = createGame({ map, bots: cods - 1, rules: { mode: 'sectors', cods, tickets: 50 }, seed: 4 });
    g.ents[0].bot = true;
    let takes = 0;
    for (let i = 0; i < 60 * 240 && !g.winner; i++) { step(g, idle, DT); takes += g.events.splice(0).filter((e) => e.type === 'sector' && e.what === 'take').length; }
    assert.ok(g.winner && g.teams[1 - g.won] === 0, map);
    assert.ok(takes >= 2, `${map}: ${takes}`);
  }
});
test('online: a guest sees who holds what, the tickets, and picks where to come back', () => {
  let now = 0;
  const air = [], ends = [[], []], [a, b] = [0, 1].map((i) => ({ send: (m) => air.push({ at: now + 0.05, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: true, seed: 3 }), news = [];
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  const pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); if (guest.playing) news.push(...guest.step(idle, DT)); } };
  pass(0.3);
  host.start('hard', true, 'city', { mode: 'sectors', cods: 24 });
  pass(45);
  assert.ok(guest.g.sectors.filter((s, i) => s.own === host.g.sectors[i].own && Math.abs(s.lean - host.g.sectors[i].lean) < 0.2).length >= 4); // one may be changing just now
  assert.ok(guest.g.teams.every((n, i) => Math.abs(n - host.g.teams[i]) < 4), `${guest.g.teams} ${host.g.teams}`);
  assert.ok(news.some((e) => e.type === 'sector'));
  for (const s of [-1, 2, 99, 'x', null, 1.5]) b.send({ k: 'want', s });
  pass(0.3);
  assert.equal(host.g.ents[guest.seat].want, 2);
});
test('what it takes to win goes with the number of cod, unless somebody says', () => {
  const of = (r) => played(cleanRules(r));
  assert.equal(of({}).goal, 15);
  assert.equal(of({ mode: 'teams' }).goal, 15);
  assert.ok(of({ cods: 64 }).goal > 60 && of({ mode: 'teams', cods: 64 }).goal >= 300 && of({ mode: 'teams', cods: 32 }).goal > 100);
  assert.equal(of({ mode: 'teams', cods: 64, goal: 25 }).goal, 25);
  assert.ok(of({ mode: 'sectors', cods: 64 }).tickets > 600);
  for (const mode of ['solo', 'teams', 'sectors', 'zombies']) for (const cods of [7, 64]) { const r = createGame({ map: 'flats', bots: 1, rules: { mode, cods } }).rules; assert.deepEqual(describeRules(r, false).filter((t) => !/^Cod in/.test(t)), [], `${mode} ${cods}`); assert.equal(standard(r), mode === 'zombies' || cods === 7); }
  assert.equal(keptRules({ goal: 15, arms: 1023 }).goal, 0, 'the old normal is the new one');
  assert.equal(keptRules(toKeep(cleanRules({ goal: 15 }))).goal, 15);
});

test('three and four teams: every arena has room for them, each starts together, apart from the others, with as many sectors', () => {
  for (const m of MAPS) for (const sides of [2, 3, 4]) {
    const cods = m.size > 70 ? 64 : m.size < 30 ? 12 : 32, g = createGame({ map: m.id, bots: cods - 1, rules: { mode: 'sectors', sides, cods }, seed: 5 }), say = `${m.id} ${sides}`;
    assert.equal(g.teams.length, sides);
    const size = g.teams.map((_, t) => g.ents.filter((e) => e.team === t).length), held = g.teams.map((_, t) => g.sectors.filter((s) => s.own === t).length);
    assert.ok(Math.max(...size) - Math.min(...size) <= 1 && new Set(held).size === 1, `${say} ${size} ${held}`);
    assert.ok(g.sectors.length >= 2 && g.sectors.length <= 9, say);
    for (const s of g.sectors) { const way = flood(m, s.x, s.z); assert.ok(g.teams.every((_, t) => placesAt(g, t, -1, true).every(([x, z]) => way[placeAt(m, x, z)] >= 0)), `${say} ${s.x},${s.z}`); }
    for (let t = 0; t < sides; t++) {
      const us = g.ents.filter((e) => e.team === t), x = us.reduce((n, e) => n + e.x, 0) / us.length, z = us.reduce((n, e) => n + e.z, 0) / us.length;
      const off = us.map((e) => Math.hypot(e.x - x, e.z - z)).sort((p, q) => p - q);
      assert.ok(off[Math.floor(off.length * 0.8)] < 17, `${say}: spread over ${off.at(-1)}`);
      const [u, v] = onPlan(g, t, ...homeward(g, t).map((h) => h * m.size));
      assert.ok(v > 0.9 && u > 0.1 && u < 0.9, `${say}: home is at the bottom of the map: ${u} ${v}`);
    }
  }
});
test('with four teams: taking one off another, the most tickets wins, and an empty team is not in it', () => {
  const g = field(8, { sides: 4, tickets: 100 }), s = g.sectors.find((q) => q.own === 3), reds = g.ents.filter((e) => e.team === 0), news = [];
  const run = (secs, ours, theirs = 0) => { for (let i = 0; i < secs * 60; i++) { g.ents.forEach((e, k) => away(g, e, k)); reds.slice(0, ours).forEach((e, k) => put(g, e, s, k * 1.2)); g.ents.filter((e) => e.team === 1).slice(0, theirs).forEach((e, k) => put(g, e, s, -1.5 - k)); step(g, idle, DT); news.push(...g.events.splice(0).filter((e) => e.type === 'sector')); } };
  run(TAKE + 0.2, 1);
  assert.deepEqual([s.own, s.lead], [-1, 0]);
  run(2, 1, 1);
  assert.ok(s.lean < 0.1, 'contested by a third team');
  run(TAKE + 0.2, 1);
  assert.deepEqual([s.own, s.lead, s.lean], [0, 0, 1]);
  assert.deepEqual(news.map((e) => [e.what, e.team]), [['lose', 3], ['take', 0]]);
  for (const e of g.ents) if (e.team === 2) e.off = true;
  g.teams = [50, 60, 100, 0.0];
  run(0.1, 0);
  assert.equal(g.won, 1, 'not the empty one, though it has most');
});
test('team deathmatch with three: first to the goal, shorter with fewer in each, and time up goes to the one leader', () => {
  const g = createGame({ map: 'flats', bots: 8, rules: { mode: 'teams', sides: 3, cods: 9, time: 3 }, seed: 2 });
  for (const e of g.ents) Object.assign(e, { bot: false, remote: true });
  g.teams = [4, 4, 2]; g.t = 180;
  step(g, idle, DT);
  assert.equal(g.winner, null, 'a tie goes on');
  g.teams = [4, 4, 6];
  step(g, idle, DT);
  assert.equal(g.won, 2);
  const of = (r) => played(cleanRules(r));
  assert.ok(of({ mode: 'teams', sides: 4, cods: 32 }).goal < of({ mode: 'teams', cods: 32 }).goal);
  assert.equal(of({ mode: 'flag', sides: 4 }).sides, 2);
  assert.equal(of({ mode: 'teams', sides: 4, cods: 2 }).sides, 2);
  assert.deepEqual(describeRules(of({ mode: 'teams', sides: 3 }), false), ['Teams: three']);
  assert.deepEqual(describeRules(cleanRules({ mode: 'bomb', sides: 3 }), false), []);
});
test('online with four teams: people are spread out, can change, and everybody is told where home is', () => {
  let now = 0;
  const air = [], host = new Host({ name: 'Host', bots: false, seed: 3 }), guests = [];
  for (let n = 0; n < 3; n++) {
    const ends = [[], []], [a, b] = [0, 1].map((i) => ({ send: (m) => air.push({ at: now + 0.05, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
    host.accept(a);
    guests.push(Object.assign(new Guest(b, `Guest${n}`, { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} }), { b }));
  }
  const pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); for (const q of guests) if (q.playing) q.step(idle, DT); } };
  pass(0.3);
  const rules = { mode: 'sectors', sides: 4, cods: 24 };
  host.plan(rules, 'city');
  pass(0.3);
  assert.deepEqual(Object.values(host.sides).sort(), [0, 1, 2, 3]);
  assert.deepEqual(guests[0].g.ents.slice(0, 4).map((e) => e.team), host.g.ents.slice(0, 4).map((e) => e.team));
  const was = host.sides[1];
  guests[0].b.send({ k: 'swap' });
  pass(0.2);
  assert.equal(host.sides[1], (was + 1) % 4);
  host.start('hard', true, 'city', rules);
  pass(6);
  for (const q of guests) { assert.deepEqual(q.g.homes, host.g.homes); assert.equal(q.g.teams.length, 4); assert.deepEqual(q.g.sectors.map((s) => s.own), host.g.sectors.map((s) => s.own)); assert.ok(q.g.sectors.some((s) => s.own > 1)); }
  host.g.winner = host.g.ents[0];
  host.plan({ mode: 'teams' }, 'city');
  assert.ok(Object.values(host.sides).every((s) => s < 2), 'back to two');
});
