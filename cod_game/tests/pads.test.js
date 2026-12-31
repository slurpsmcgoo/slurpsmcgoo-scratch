import './plain.mjs';
// Jump pads: every one of them, flown.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAPS, groundAt } from '../maps.js';
import { Guest, Host } from '../online.js';
import { RANKED, cleanRules } from '../rules.js';
import { PAD, createGame, flood, placeAt, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const fly = (map, p, off = [0, 0], rules = {}) => {
  const g = createGame({ map, bots: 0, rules: { kegs: 0, ...rules } }), [e] = g.ents, x = p.x + off[0], z = p.z + off[1];
  Object.assign(e, { x, z, y: groundAt(g.map, x, z), vx: 0, vz: 0, vy: 0, shield: 0 });
  let t = 0, top = 0, fast = 0;
  do { step(g, idle, DT); t += DT; top = Math.max(top, e.y); fast = Math.max(fast, Math.hypot(e.vx, e.vz)); } while (!e.grounded && t < 9);
  return { e, t, top, fast };
};
test('only the big arenas have them, and none that ranked matches use', () => {
  const has = MAPS.filter((m) => m.jumps.length).map((m) => m.id);
  assert.equal(has.length, 12);
  assert.ok(MAPS.every((m) => !m.jumps.length || (m.size >= 34 && !m.inside)));
  assert.ok(Object.values(RANKED).every((r) => r.maps.every((id) => !has.includes(id))));
});
test('each throws you clear across, from wherever you stand on it, slower than the server believes in', () => {
  for (const m of MAPS) for (const p of createGame({ map: m.id, bots: 0 }).map.pads) for (const off of [[0, 0], [PAD * 0.8, 0], [0, -PAD * 0.8]]) {
    const { e, t, fast } = fly(m.id, p, off);
    assert.ok(far([e.x, e.z], [p.tx, p.tz]) < 1.5 && Math.abs(e.y - p.ty) < 1, `${m.id} ${p.x},${p.z}: ${e.x.toFixed(1)},${e.y.toFixed(1)},${e.z.toFixed(1)}`);
    assert.ok(t < 3 && fast < 36, `${m.id} ${t.toFixed(1)} s ${fast.toFixed(0)} m/s`);
  }
});
test('they work with less gravity, and can be turned off', () => {
  const p = createGame({ map: 'harbour', bots: 0 }).map.pads[0], { e } = fly('harbour', p, [0, 0], { gravity: 0.3 });
  assert.ok(far([e.x, e.z], [p.tx, p.tz]) < 1.5);
  assert.equal(createGame({ map: 'harbour', bots: 0, rules: { pads: 0 } }).map.pads.length, 0);
});
test('bots know the way over one, and use it', () => {
  const g = createGame({ map: 'city', bots: 6, seed: 4, level: 'hard' }), [p] = g.map.pads, there = flood(g.map, p.tx, p.tz, p.ty);
  assert.equal(there[placeAt(g.map, p.x, p.z, p.y)], 10);
  g.ents[0].dead = 1e6;
  let up = 0;
  for (let i = 0; i < 60 * 120; i++) { step(g, idle, DT); g.events.length = 0; g.ents[0].dead = 1e6; for (const e of g.ents) if (e.bot && e.fly > 0 && !e.was) up++; for (const e of g.ents) e.was = e.fly > 0; }
  assert.ok(up > 2, `${up} flights`);
});
test('a guest flies too, and the host sees it land', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => []);
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  const pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); if (guest.playing) guest.step(idle, DT); } };
  pass(0.4);
  host.start('easy', false, 'harbour', cleanRules({}));
  pass(1.5);
  const p = guest.g.map.pads[0], me = guest.g.ents[guest.seat];
  Object.assign(me, { x: p.x, z: p.z, y: p.y });
  pass(3);
  for (const e of [me, host.g.ents[guest.seat]]) assert.ok(far([e.x, e.z], [p.tx, p.tz]) < 1.5, `${e.x}, ${e.z}`);
});
