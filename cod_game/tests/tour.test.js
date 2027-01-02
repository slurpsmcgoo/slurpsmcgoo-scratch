import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../maps.js';
import { Guest, Host } from '../online.js';
import { OPTIONS, cleanRules, oddities, standard } from '../rules.js';
import { PICKS, TOUR, alone, createGame, cutShort, step, touring } from '../sim.js';
import { NAMES, howTo, tourAt, tourOf } from '../tour.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const run = (g, s, input = {}) => { for (let i = 0; i < s * 60; i++) step(g, { ...idle, ...input }, DT); return g; };

test('everybody waits at their start for ten seconds, and then it begins', () => {
  const g = createGame({ map: 'reef', bots: 7, tour: true }), at = () => g.ents.map((e) => [e.x, e.z]), was = at();
  run(g, TOUR - 0.2, { z: 1, fire: true });
  assert.ok(touring(g) && g.shots.length === 0);
  assert.deepEqual(at(), was);
  run(g, 1.5, { z: 1 });
  assert.ok(!touring(g) && g.ents.filter((e, i) => Math.hypot(e.x - was[i][0], e.z - was[i][1]) > 1).length >= 5);
});
test('it isn’t taken off the match, and an option turns it off', () => {
  const ends = (tour) => { const g = createGame({ map: 'flats', bots: 1, tour: true, rules: { time: 3, goal: 50, tour } }); g.ents[1].bot = false; g.ents[1].remote = true; g.ents[0].score = 1; let t = 0; while (!g.winner && t < 400) { step(g, idle, DT); g.events.length = 0; t += DT; } return t; };
  assert.ok(Math.abs(ends(1) - ends(0) - TOUR) < 0.2);
  assert.ok(standard(cleanRules({ tour: 0 })), 'the results still count');
  assert.ok(!touring(createGame({ tour: true, rules: { mode: 'party' } })) && !touring(createGame()));
});
test('only somebody alone with bots can skip it', () => {
  const g = createGame({ map: 'flats', bots: 3, tour: true });
  assert.ok(alone(g));
  cutShort(g);
  assert.ok(!touring(g));
  g.ents[2].bot = false;
  assert.ok(!alone(g));
});
test('the views: a few, all sound, on every arena in every mode, ending with your own side', () => {
  for (const m of MAPS) for (const mode of ['solo', 'teams', 'sectors', 'flag', 'bomb', 'zombies']) {
    const g = createGame({ map: m.id, tour: true, rules: { mode, cods: 8 } }), list = tourOf(g, g.ents[0]);
    assert.ok(list.length >= 2 && list.length <= 6, `${m.name} ${mode}: ${list.length}`);
    assert.ok(list.at(-1).tags.some((q) => q[3] === 'You') && list.every((q) => q.say === undefined));
    if (g.tanks.length && !(mode === 'bomb')) assert.ok(list.some((s) => s.tags?.some((q) => q[3] === 'Tank')), `${m.name} ${mode}`);
    for (let t = 0; t <= TOUR; t += 0.5) { const { eye, yaw, pitch, i } = tourAt(list, t); assert.ok([...eye, yaw, pitch].every(Number.isFinite) && list[i] && Math.abs(pitch) < 1.4 && Math.abs(eye[0]) < m.size + 40 && Math.abs(eye[2]) < m.size + 40, `${m.name} ${mode} ${list[i].say} ${eye}`); }
  }
});
test('every mode says how it is won, and whatever is out of the ordinary is listed', () => {
  for (const [mode] of OPTIONS[0].choices) if (mode !== 'landing') { // whose own words are on its map
    const g = createGame({ map: mode === 'six' ? 'city' : mode === 'rally' || mode === 'haul' ? 'farm' : 'flats', tour: true, rules: { mode, cods: 8 } });
    assert.match(howTo(g, g.ents[0]), /\.$/, mode);
    assert.ok(!/undefined|NaN/.test(howTo(g, g.ents[0])), mode);
    assert.deepEqual(oddities(g.rules), [], `${mode}: nothing odd about it`);
  }
  const odd = oddities(createGame({ rules: { mode: 'teams', gravity: 0.3, nades: 0, silly: 1 | 4 } }).rules);
  assert.deepEqual(odd, [[false, 'Grenades: none'], [false, 'Gravity: moon'], [true, 'Big eyes'], [true, 'Long cod']]);
});
test('online: they all look round together, a second person stops it being skipped, and alone you may', () => {
  const start = (n) => {
    let now = 0;
    const air = [], host = new Host({ name: 'Host', bots: true, seed: 3, headless: true, tour: true }), guests = [];
    const join = () => {
      const ends = [[], []], [a, b] = [0, 1].map((i) => ({ sent: [], send: (m) => air.push({ at: now + 0.05, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
      host.accept(a);
      const g = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
      g.wire = b;
      guests.push(g);
    };
    for (let i = 0; i < n; i++) join();
    const pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); for (const p of guests) if (p.playing) p.step({ ...idle, z: 1, fire: true }, DT); } };
    pass(0.3);
    host.start('easy', true, 'reef', cleanRules({ mode: 'solo', cods: 4, dark: 1 }));
    pass(1);
    return { host, guests, pass, join };
  };
  const two = start(2), where = () => two.host.g.ents.map((e) => [e.x, e.z]);
  assert.ok(touring(two.host.g) && two.guests.every((p) => touring(p.g)));
  assert.ok(two.guests.every((p) => p.g.rules.dark === 1), 'it is night for everybody');
  const was = where();
  two.guests[0].wire.send({ k: 'skip' });
  two.pass(1);
  assert.ok(touring(two.host.g));
  assert.deepEqual(where(), was, 'and nobody moves');
  two.join();
  two.pass(1);
  assert.ok(touring(two.guests[2].g), 'somebody who comes in the middle sees the rest');
  two.pass(TOUR);
  assert.ok(!touring(two.host.g) && two.guests.every((p) => !touring(p.g)));
  const one = start(1);
  one.guests[0].wire.send({ k: 'skip' });
  one.pass(0.6);
  assert.ok(!touring(one.host.g) && !touring(one.guests[0].g));
});
test('everything that lies about has a name to show', () => { for (const k of Object.keys(PICKS)) assert.ok(NAMES[k], k); });
