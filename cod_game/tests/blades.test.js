import './plain.mjs';
// The Long cod (a bolt-action sniper rifle) and the Codsaw.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Guest, Host } from '../online.js';
import { cleanRules } from '../rules.js';
import { BOLT, FUEL, MAX_HP, ROUNDS, createGame, createRange, eyes, middle, step } from '../sim.js';
import { FIRST, KINDS } from '../zombies.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
/** Us and one other, `gap` metres ahead, facing `turn`. */
function duel(w, gap, { turn = Math.PI / 2, deep = true, aim = 0, up = 0, rules = {}, seconds = 0.1, map = 'dunes' } = {}) {
  const g = createGame({ bots: 1, map: 'flats', rules: { guns: 'all', armor: 0, ...rules } }), [me, foe] = g.ents, seen = [];
  g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
  Object.assign(foe, { bot: false, remote: true });
  for (let t = 0; t < seconds; t += DT) {
    Object.assign(me, { x: 0, z: 20, y: 0, vx: 0, vz: 0 });
    Object.assign(foe, { x: aim, z: 20 - gap, y: 0, yaw: turn, shield: 0, vx: 0, vz: 0 });
    if (!t) me.cool = 0;
    step(g, { ...idle, w, deep, fire: true, pitch: Math.atan2(middle(foe) + up - eyes(me), gap) }, DT);
    seen.push(...g.events.splice(0));
    if (foe.dead) break;
  }
  return { g, me, foe, seen };
}
test('the Long cod: one shot nearly does it, one in the eye always does, however far', () => {
  const body = duel(8, 40);
  assert.deepEqual([body.foe.hp, body.me.rounds], [1, ROUNDS - 1]);
  assert.equal(duel(8, 36, { aim: 0.6 }).foe.hp, 1, 'the head is no better than the rest'); // facing left, so its head is to the left of its middle
  const eye = duel(8, 36, { aim: 0.81, up: 0.19 }), died = eye.seen.find((e) => e.type === 'cod');
  assert.ok(eye.foe.dead && died.head && died.how === 'snipe' && eye.seen.some((e) => e.type === 'splat' && e.eye));
  assert.equal(duel(8, 36, { aim: 0.81, up: -0.25 }).foe.dead, 0, 'nor is the chin');
  assert.equal(duel(8, 36, { aim: 3 }).foe.hp, MAX_HP);
});
test('others can put an eye out, which changes nothing but its looks, and not from behind or through a shield', () => {
  const shot = (o = {}) => duel(0, 6, { aim: 0.81, up: 0.19, deep: false, seconds: 0.3, ...o }).seen.filter((e) => e.type === 'splat' && e.id === 1);
  assert.ok(shot().some((e) => e.eye === 1 || e.eye === -1), JSON.stringify(shot()[0]));
  const [left] = shot().filter((e) => e.eye), [right] = shot({ turn: -Math.PI / 2, aim: -0.81 }).filter((e) => e.eye);
  assert.equal(left.eye, -right.eye, 'the side that is turned to us');
  assert.ok(!shot({ turn: 0, aim: 0.21 }).some((e) => e.eye), 'from behind');
});
test('it has a bolt to work, and from the hip it is wild', () => {
  const shots = (o) => duel(8, 30, { aim: 9, seconds: BOLT * 2 + 0.1, ...o }).seen.filter((e) => e.type === 'snipe');
  assert.equal(shots().length, 3);
  const off = (s) => Math.abs(s.tx) / Math.hypot(s.tx, s.tz - 20);
  assert.ok(shots().every((s) => off(s) < 0.002));
  assert.ok(Math.max(...shots({ deep: false }).map(off)) > 0.005);
});
test('you are slow with your eye to the scope', () => {
  const go = (deep) => { const g = createGame({ bots: 0, rules: { guns: 'all' } }), [e] = g.ents; g.map.boxes = []; g.map.cells = null; Object.assign(e, { x: 0, z: 15, y: 0 }); for (let i = 0; i < 60; i++) step(g, { ...idle, w: 8, deep, z: 1 }, DT); return 15 - e.z; };
  assert.ok(go(true) < go(false) * 0.6);
});
test('it goes on through zombies', () => {
  const g = createGame({ bots: 0, map: 'flats', rules: { mode: 'zombies', guns: 'all' } }), [me] = g.ents;
  g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
  Object.assign(me, { x: 0, z: 20, y: 0, cool: 0 });
  const row = [0, 1, 2].map((i) => Object.assign(g.ents[FIRST + i], { dead: 0, hp: 5, score: 0, big: KINDS[0].big, x: 0, z: 14 - i * 3, y: 0, yaw: 1.57, rise: 9, low: 0, shield: 0, from: [0, 0] }));
  step(g, { ...idle, w: 8, deep: true, fire: true, pitch: Math.atan2(middle(row[0]) - eyes(me), 9) }, DT);
  assert.ok(row.every((z) => z.dead), row.map((z) => z.hp).join());
});
test('the Codsaw: quick up close, no reach at all, and it runs dry', () => {
  const close = duel(9, 1.8, { seconds: 2 });
  assert.ok(close.foe.dead && close.seen.find((e) => e.type === 'cod').how === 'saw');
  const bites = close.seen.filter((e) => e.type === 'saw');
  assert.ok(bites.length === MAX_HP && bites.every((e) => e.hit), `${bites.length}`);
  assert.equal(duel(9, 3.4, { seconds: 1 }).foe.hp, MAX_HP);
  const dry = duel(9, 20, { seconds: 14 });
  assert.equal(dry.me.fuel, 0);
  assert.ok(dry.seen.filter((e) => e.type === 'saw').length === FUEL && dry.me.w !== 9);
});
test('it goes through walls, if they can be broken', () => {
  for (const [dig, n] of [[1, true], [0, false]]) {
    const g = createRange(), [e] = g.ents;
    g.rules.dig = dig;
    Object.assign(e, { x: -17, z: 13.6, y: 0 });
    let holes = 0;
    for (let t = 0; t < 4; t += DT) { step(g, { ...idle, w: 9, fire: true, z: 1 }, DT); holes += g.events.splice(0).filter((q) => q.type === 'chip').length; }
    assert.equal(holes > 0 && g.map.digs.length > 0, n);
  }
});
test('online, a guest can use both, and others see which they hold', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => ({ msg: [] }));
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].msg.push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 }), told = [];
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  let hostHolds = 0;
  const pass = (s, input = {}, each = () => {}) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); each(); if (host.playing) told.push(...host.step({ ...idle, w: hostHolds }, DT)); if (guest.playing) guest.step({ ...idle, ...input }, DT); } };
  pass(0.4);
  host.start('easy', false, 'flats', cleanRules({ guns: 'all', armor: 0 }));
  pass(1.5);
  hostHolds = 9;
  const line = (gap) => () => { Object.assign(host.g.ents[0], { x: -12, z: 18 - gap, y: 0, yaw: 1.57, shield: 0, vx: 0, vz: 0 }); for (const g of [host.g, guest.g]) Object.assign(g.ents[1], { x: -12, z: 18, y: 0, nx: -12, ny: 0, nz: 18 }); };
  pass(0.6, { w: 8, deep: true }, line(6));
  assert.deepEqual([host.g.ents[1].w, guest.g.ents[0].w], [8, 9]);
  host.g.ents[0].hp = MAX_HP;
  pass(0.5, { w: 8, deep: true, fire: true, pitch: Math.atan2(middle(host.g.ents[0]) - eyes(host.g.ents[1]), 6) }, line(6));
  assert.equal(host.g.ents[0].hp, 1);
  host.g.ents[0].hp = MAX_HP;
  pass(2.1, { w: 9, fire: true }, line(1.8));
  assert.ok(told.some((e) => e.type === 'cod' && e.id === 0 && e.by === 1 && e.how === 'saw'));
  const fast = told.filter((e) => e.type === 'saw' && e.id === 1).length;
  assert.ok(fast >= 5 && fast <= 11, `${fast}`);
});
