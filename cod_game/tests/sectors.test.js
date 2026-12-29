// Sector capture: where the sectors are, how one is taken, tickets, and coming back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS, mapById } from '../maps.js';
import { Guest, Host } from '../online.js';
import { cleanRules, describeRules, keptRules, played, standard, toKeep } from '../rules.js';
import { TAKE, placesAt, returnTo, ringOf, sectorsOf } from '../sectors.js';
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
      assert.ok(Math.hypot(x, z) < 3.8 || all.some(([a, b]) => Math.hypot(a + x, b + z) < 2.1), `${m.id} ${x},${z} has no twin`);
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
  for (const s of g.sectors) Object.assign(s, { own: 1, lean: 1 });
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
  Object.assign(g.sectors[2], { own: 0, lean: -1 });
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
