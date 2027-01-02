import './plain.mjs';
// Two guns each: swapping one for another, and where the old one goes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS } from '../maps.js';
import { Guest, Host } from '../online.js';
import { cleanRules } from '../rules.js';
import { MAX_HP, PLATES, SHELLS, createGame, gunsOf, offered, slapping, step, swapGun, usable } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const at = (e, s) => Object.assign(e, { x: s.x, z: s.z, y: s.y, vx: 0, vz: 0, shield: 9 });
const fresh = (map = 'flats', rules = {}, more = {}) => createGame({ map, bots: 0, rules, ...more });
const pick = (g, kind) => g.picks.find((s) => s.kind === kind && !s.wait);
test('you start with the cod gun, find a second, and have to press for a third', () => {
  const g = fresh(), [me] = g.ents;
  assert.deepEqual(gunsOf(g, me), [0]);
  at(me, pick(g, 'shell')); step(g, idle, DT);
  assert.deepEqual(gunsOf(g, me), [0, 3]);
  const spot = pick(g, 'plate');
  at(me, spot); for (let i = 0; i < 30; i++) step(g, idle, DT);
  assert.deepEqual([gunsOf(g, me), spot.wait, offered(g, me).s], [[0, 3], 0, spot]);
  me.w = 3; me.shells = 5;
  step(g, { ...idle, w: 3, grab: true }, DT);
  assert.deepEqual([gunsOf(g, me), me.w, me.plates, spot.wait > 0], [[0, 4], 4, PLATES, true]);
  assert.deepEqual(g.drops.map((d) => [d.kind, d.n]), [['shell', 5]], 'with what was left in it');
  const [old] = g.drops;
  at(me, old); step(g, { ...idle, w: 0 }, DT);
  assert.deepEqual(gunsOf(g, me), [0, 4], 'not taken back unasked');
  me.plates = 0; step(g, idle, DT);
  assert.deepEqual([gunsOf(g, me), me.shells, g.drops.length], [[0, 3], 5, 0], 'but there is room now');
});
test('what you put down lies clear of every place a weapon appears, on every arena', () => {
  for (const m of MAPS) {
    const g = fresh(m.id), [me] = g.ents;
    for (const s of g.picks.filter((q) => !['armor', 'copter', 'salvo'].includes(q.kind))) {
      Object.assign(me, { gun: true, rails: 0, rockets: 0, shells: 0, bolts: 0, plates: 0, watts: 0, belt: 0, slugs: 0, rounds: 0, fuel: 0, frost: 0, flint: 0, [s.kind === 'smg' ? 'watts' : 'slugs']: 9, w: 0, charge: 0 });
      g.drops.length = 0; s.wait = 0;
      at(me, s);
      step(g, { ...idle, grab: true }, DT);
      const [d] = g.drops, near = Math.min(...g.picks.map((q) => Math.hypot(q.x - d.x, q.z - d.z) + Math.abs(q.y - d.y)));
      assert.ok(near >= 2.8, `${m.id} ${s.kind} at ${s.x},${s.z}: ${near.toFixed(1)}`);
      assert.ok(Math.hypot(d.x - s.x, d.z - s.z) < 8 && Math.abs(d.y - s.y) < 1.4, `${m.id}: out of reach`);
    }
  }
});
test('with nothing left to fire, you slap', () => {
  const g = fresh(), [me] = g.ents;
  at(me, pick(g, 'plate')); step(g, idle, DT);
  at(me, pick(g, 'shell')); step(g, { ...idle, w: 0, grab: true }, DT);
  assert.deepEqual([gunsOf(g, me), me.w], [[3, 4], 3]);
  Object.assign(me, { shells: 0, plates: 0, x: -12, z: 18, y: 0, cool: 0, slapped: 0 });
  const seen = [];
  for (let i = 0; i < 40; i++) { step(g, { ...idle, w: 3, fire: true }, DT); seen.push(...g.events.splice(0)); }
  assert.ok(slapping(g, me) && me.w === 0 && !gunsOf(g, me).length);
  assert.ok(seen.some((e) => e.type === 'slap') && !seen.some((e) => e.type === 'shot'));
  me.dead = 0.01; me.hp = 0;
  for (let i = 0; i < 10; i++) step(g, idle, DT);
  assert.ok(usable(g, me, 0) && !slapping(g, me), 'and the next life has a cod gun again');
});
test('no limit when you start with all of them, in a party, or if the rule is off', () => {
  for (const rules of [{ guns: 'all' }, { mode: 'party' }]) assert.ok(gunsOf(fresh('flats', rules), fresh('flats', rules).ents[0]).length > 4);
  const g = fresh('flats', { hands: 0 }), [me] = g.ents;
  for (const kind of ['shell', 'plate', 'smg']) { at(me, pick(g, kind)); step(g, idle, DT); }
  assert.equal(gunsOf(g, me).length, 4);
});
test('earned ones take the place of the one you aren’t holding', () => {
  const g = createGame({ bots: 1, map: 'flats', rules: { guns: 'streaks', streaks: 0, armor: 0, copter: 0, salvo: 0 } }), [a, b] = g.ents, had = [];
  Object.assign(b, { bot: false, remote: true });
  for (let k = 0; k < 6; k++) {
    Object.assign(a, { x: -12, z: 18, y: 0, vx: 0, vz: 0, cool: 0, slapped: 0, shield: 0, hp: MAX_HP });
    Object.assign(b, { x: -12, z: 16.4, y: 0, hp: 0.5, dead: 0, shield: 0 });
    step(g, { ...idle, slap: true }, DT);
    had.push(gunsOf(g, a).join());
  }
  assert.deepEqual(had, ['0', '0,7', '0,7', '0,4', '0,4', '0,9']);
});
test('bots keep to two as well, and swap up', () => {
  const g = createGame({ bots: 7, seed: 6, level: 'master' }), kinds = new Set();
  let swaps = 0;
  g.ents[0].dead = 1e6;
  for (let i = 0; i < 60 * 90; i++) { step(g, idle, DT); g.ents[0].dead = 1e6; for (const e of g.events.splice(0)) if (e.type === 'pick' && e.lost !== undefined) { swaps++; kinds.add(e.kind); } assert.ok(g.ents.every((e) => gunsOf(g, e).length <= 2)); }
  assert.ok(swaps > 1 && !kinds.has('smg'), `${swaps} ${[...kinds]}`);
});
test('online: a guest swaps, both sides agree, and everyone sees the old one lying there', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => []);
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  const pass = (s, input = {}, each = () => {}) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); each(); if (host.playing) host.step(idle, DT); if (guest.playing) guest.step({ ...idle, ...(i ? {} : input) }, DT); } };
  pass(0.4);
  host.start('easy', false, 'flats', cleanRules({}));
  pass(1.5);
  const me = () => guest.g.ents[guest.seat], there = () => host.g.ents[guest.seat], go = (kind) => { const s = host.g.picks.find((q) => q.kind === kind && !q.wait); Object.assign(me(), { x: s.x, z: s.z, y: s.y }); };
  go('shell'); pass(1);
  assert.deepEqual([gunsOf(guest.g, me()), gunsOf(host.g, there()), me().shells], [[0, 3], [0, 3], SHELLS]);
  go('plate'); pass(0.6);
  assert.equal(offered(guest.g, me()).s.kind, 'plate');
  pass(0.6, { grab: true, w: 0 });
  assert.deepEqual([gunsOf(guest.g, me()), gunsOf(host.g, there())], [[3, 4], [3, 4]]);
  assert.deepEqual([guest.g.drops.map((d) => d.kind), host.g.drops.map((d) => d.kind)], [['gun'], ['gun']]);
});
test('a gun somebody dies with is back where it appears at once', () => {
  const setup = (rules = {}) => { const g = createGame({ bots: 1, map: 'flats', seed: 3, rules }), [me, foe] = g.ents; Object.assign(foe, { bot: false, remote: true }); return { g, me, foe }; };
  const die = (g, me, foe) => { // slapped from behind
    Object.assign(foe, { x: -12, z: 16.4, y: 0, yaw: 0 }); Object.assign(me, { x: -12, z: 18, y: 0, yaw: 0, shield: 0, hp: 0.5 });
    g.nades.push({ id: 9e5, x: -12, y: 0.4, z: 17, vx: 0, vy: 0, vz: 0, fuse: 0.01, by: 1 });
    for (let i = 0; i < 6 && !me.dead; i++) step(g, idle, DT);
    assert.ok(me.dead);
  };
  for (const rules of [{}, { few: 1, back: 30 }]) {
    const { g, me, foe } = setup(rules), up = (kind) => g.picks.filter((s) => s.kind === kind && !s.wait).length, before = up('rail');
    at(me, pick(g, 'rail')); step(g, idle, DT);
    assert.equal(up('rail'), before - 1);
    die(g, me, foe);
    assert.equal(up('rail'), before, JSON.stringify(rules));
  }
  { // one used up keeps its time, and so does one that was swapped away
    const { g, me, foe } = setup(), spot = pick(g, 'shell'), other = pick(g, 'plate');
    at(me, spot); step(g, idle, DT); at(me, other); step(g, { ...idle, w: 3, grab: true }, DT);
    assert.deepEqual(gunsOf(g, me), [0, 4]);
    me.plates = 0;
    die(g, me, foe);
    assert.ok(spot.wait > 0 && other.wait > 0);
  }
  { // whoever picks up what another put down answers for it
    const { g, me, foe } = setup(), spot = pick(g, 'shell');
    at(foe, spot); step(g, idle, DT);
    at(foe, pick(g, 'plate')); step(g, idle, DT);
    assert.deepEqual(gunsOf(g, foe), [0, 3]);
    const lying = offered(g, foe); foe.w = 3; swapGun(g, foe, lying);
    at(me, g.drops[0]); Object.assign(foe, { x: 0, z: 0 }); step(g, idle, DT);
    assert.deepEqual([gunsOf(g, me), spot.wait > 0], [[0, 3], true]);
    die(g, me, foe);
    assert.equal(spot.wait, 0);
  }
});
