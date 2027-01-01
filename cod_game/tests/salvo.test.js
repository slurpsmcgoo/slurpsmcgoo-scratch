import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS } from '../maps.js';
import { Guest, Host } from '../online.js';
import { cleanRules } from '../rules.js';
import { BARRAGE, DONE, WIDE, shellOf } from '../salvo.js';
import { MAX_HP, createGame as make, createRange, flood, placeAt, spotted, step, topAt } from '../sim.js';
/** With both everywhere, unless a test says otherwise: by themselves they are only on big arenas. */
const createGame = (o = {}) => make({ ...o, rules: { copter: 1, salvo: 1, ...o.rules } });

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const run = (g, s, input = {}, each = () => {}) => { const seen = []; for (let i = 0; i < s * 60; i++) { each(); step(g, { ...idle, ...input, strike: i ? null : input.strike }, DT); seen.push(...g.events.splice(0)); } return seen; };
const booms = (seen) => seen.filter((e) => e.type === 'boom' && e.huge);

test('shells: the first on the mark, the rest near it, and never three in a second', () => {
  for (let seed = 0; seed < 200; seed++) {
    assert.deepEqual([Math.abs(shellOf(seed, 0).x), Math.abs(shellOf(seed, 0).z)], [0, 0]);
    for (let i = 0; i < BARRAGE; i++) {
      const s = shellOf(seed, i);
      assert.ok(Math.hypot(s.x, s.z) <= WIDE && s.t < DONE && s.deep >= 0 && s.deep <= 1);
      if (i) assert.ok(s.t - shellOf(seed, i - 1).t > 1 / 3);
    }
  }
});
test('point, fire, wait, and it comes down where you pointed, once', () => {
  const g = createGame({ bots: 1, map: 'flats', rules: { mode: 'teams' } }), [me, mate] = g.ents;
  mate.team = me.team; mate.bot = false; mate.remote = true;
  g.map.boxes = g.map.boxes.filter((b) => b.rock); g.map.cells = null; g.map.kegs = [];
  Object.assign(me, { x: 0, z: 20, y: 0, salvo: 1 });
  const at = spotted(g, me, [0, -0.05, -1].map((v) => v / Math.hypot(0.05, 1)));
  assert.ok(at && Math.abs(at.x) < 0.1 && at.z < 0);
  assert.equal(spotted(g, me, [0, 1, 0]), null, 'not the sky');
  for (const bad of [{ x: 999, z: 0 }, { x: NaN, z: 0 }]) assert.equal(run(g, 0.1, { strike: bad }).filter((e) => e.type === 'salvo').length, 0);
  assert.equal(me.salvo, 1, 'and it isn’t used up');
  Object.assign(mate, { x: at.x, z: at.z, y: 0 });
  const seen = run(g, 3, { strike: at }, () => { mate.shield = 0; });
  assert.ok(seen.some((e) => e.type === 'salvo' && e.what === 'call') && !booms(seen).length && !me.salvo);
  const rest = run(g, DONE, { strike: at }, () => { mate.shield = 0; });
  assert.ok(booms(rest).length > BARRAGE * 0.6 && booms(rest).every((e) => Math.hypot(e.x - at.x, e.z - at.z) < WIDE + 0.1));
  assert.equal(mate.hp, MAX_HP, 'our side is safe');
  assert.ok(!g.salvo && g.map.height(at.x, at.z) < -0.8, 'a crater');
});
test('some burst on the roof, the rest go through it first and burst further down', () => {
  const kinds = Array.from({ length: 50 }, (_, s) => Array.from({ length: BARRAGE }, (_, i) => shellOf(s, i))).flat(), roof = kinds.filter((q) => !q.deep).length / kinds.length;
  assert.ok(roof > 0.3 && roof < 0.5, `${roof}`);
  assert.ok(kinds.every((q) => (q.deep ? q.lag > 0.1 && q.lag < 0.35 : q.lag === 0)));
  const g = createGame({ map: 'city', bots: 0 });
  g.salvo = { by: 0, from: g.t, seed: 41, next: 0, x: -39, y: 0, z: -39 };
  // The building is kept from falling (fall.js), which it would before the last of them.
  const was = topAt(g.map, -39, -39), seen = run(g, DONE + 0.2, {}, () => { g.ents[0].shield = 1; g.falls.length = 0; }), high = booms(seen).filter((e) => e.y > was - 1).length;
  assert.ok(high >= 1 && booms(seen).some((e) => e.y < was / 2), `${high}`);
  assert.ok(seen.some((e) => e.type === 'chip'), 'a hole where it went in');
});
test('it brings down buildings', () => {
  const g = createGame({ map: 'city', bots: 0 }), near = (b) => !b.rock && Math.abs(b.x + 39) < 8 && Math.abs(b.z + 39) < 7;
  const size = () => g.map.boxes.filter(near).reduce((n, b) => n + b.w * b.d * (b.h - (b.under ?? 0)), 0), was = size();
  g.salvo = { by: 0, from: g.t, seed: 41, next: 0, x: -39, y: 0, z: -39 };
  run(g, DONE + 0.2, {}, () => { g.ents[0].shield = 1; });
  assert.ok(size() < was * 0.35, `${size() / was}`);
  assert.ok(topAt(g.map, -39, -39) < 3);
});
test('who gets one: seven in a life, the best with zombies, nobody indoors or when it is off', () => {
  const kill = (g, n) => { const [a, b] = g.ents, seen = []; for (let i = 0; i < n; i++) { Object.assign(b, { hp: 0.5, dead: 0, shield: 0, armor: 0, x: 0, z: 10, y: 0 }); g.shots.push({ id: 1e6 + i, by: 0, ago: 0, x: 0, y: 0.8, z: 10.6, vx: 0, vy: 0, vz: -40, life: 0.2, spin: 0 }); a.hp = MAX_HP; a.dead = 0; seen.push(...run(g, 0.1)); } return seen.filter((e) => e.type === 'salvo' && e.what === 'give').length; };
  const start = (o = {}) => { const g = createGame({ bots: 1, map: 'flats', ...o, rules: { goal: 50, ...o.rules } }); g.map.boxes = []; g.map.cells = null; g.map.kegs = []; Object.assign(g.ents[1], { bot: false, remote: true }); return g; };
  const g = start();
  assert.deepEqual([kill(g, 6), kill(g, 1), g.ents[0].salvo], [0, 1, 1]);
  assert.equal(kill(start({ rules: { salvo: 0 } }), 8), 0);
  for (const m of MAPS) assert.equal(createGame({ map: m.id }).picks.some((p) => p.kind === 'salvo'), !m.inside, m.name);
  const z = createGame({ map: 'flats', rules: { mode: 'zombies' } });
  z.ents[2].score = 9;
  Object.assign(z.wave, { n: 5, rest: 0, left: 0 });
  run(z, 0.05);
  assert.deepEqual(z.ents.slice(0, 4).map((e) => +!!e.salvo), [0, 0, 1, 0]);
  const r = createRange();
  r.ents[0].salvo = 0; r.salvo = { by: 0, from: r.t, seed: 1, next: 0, x: 0, y: 0, z: -20 };
  run(r, DONE + 0.1);
  assert.equal(r.ents[0].salvo, 1, 'as many as you like on the range');
});
test('online, a guest calls one and ends up with the same holes', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => ({ msg: [] }));
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].msg.push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} }), seen = [];
  const pass = (s, input = {}) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); if (guest.playing) seen.push(...guest.step({ ...idle, ...input, strike: i ? null : input.strike }, DT)); } };
  pass(0.4);
  host.start('easy', false, 'city', cleanRules({}));
  pass(1);
  host.g.ents[1].salvo = guest.g.ents[1].salvo = 1;
  pass(1, { strike: { x: -30, z: 24 } });
  assert.deepEqual([host.g.salvo?.x, host.g.salvo?.z], [-30, 24]);
  assert.ok(host.g.salvo && guest.g.salvo && host.g.salvo.by === 1 && !guest.g.ents[1].salvo);
  assert.deepEqual([guest.g.salvo.x, guest.g.salvo.seed], [host.g.salvo.x, host.g.salvo.seed]);
  pass(DONE + 1);
  assert.ok(seen.some((e) => e.type === 'boom' && e.huge));
  assert.ok(host.g.map.digs.length > 8);
  assert.deepEqual(guest.g.map.digs, host.g.map.digs);
  assert.equal(guest.g.salvo, null);
});
test('it lies well away from the copter, in reach, on every arena', () => {
  for (const m of MAPS.filter((q) => !q.inside)) {
    const g = createGame({ map: m.id }), [a, b] = ['copter', 'salvo'].map((k) => g.picks.find((p) => p.kind === k)), way = flood(g.map, g.ents[0].x, g.ents[0].z);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > m.size * 0.25, `${m.name}: ${Math.hypot(a.x - b.x, a.z - b.z)}`);
    assert.ok(Math.abs(b.z) < m.size * 0.3, `${m.name}: as near for both sides`);
    assert.ok(way[placeAt(g.map, b.x, b.z)] >= 0, m.name);
  }
});
