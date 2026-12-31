import './plain.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openAccounts } from '../server/accounts.js';
import { openRooms } from '../server/rooms.js';
import { VERSION } from '../online.js';
import { POINTS, count, newTally, reckon } from '../stats.js';

const cod = (by, id, how = 'shot') => ({ type: 'cod', by, id, how });
test('counting: people, bots, weapons, streaks, and nothing for friends or yourself', () => {
  const ents = [{ team: 0 }, { team: 1 }, { team: 1, bot: true }, { team: 0 }], t = newTally(), tallies = new Map([[0, t]]);
  count(tallies, [cod(0, 1), cod(0, 2, 'zap'), cod(1, 0), cod(0, 1, 'zap'), cod(0, 0, 'nade'), cod(0, 3), { type: 'rush', id: 0 }, { type: 'rush', id: 1 }, { type: 'flag', what: 'score', id: 0 }, { type: 'flag', what: 'take', id: 0 }, { type: 'bomb', what: 'plant', id: 0 }], ents, [0, 0]);
  assert.deepEqual(t.facts, { 'kills.people': 2, 'kills.bots': 1, 'with.shot': 1, 'with.zap': 2, 'best.streak': 2, deaths: 2, coddayums: 1, captures: 1, plants: 1 });
  const { facts, points } = reckon(t, 90.4, true, true);
  assert.equal(points, 2 * POINTS.kill + POINTS.bot + POINTS.capture + POINTS.plant + POINTS.finish + POINTS.win);
  assert.deepEqual([facts.seconds, facts.matches, facts.finished, facts.wins], [90, 1, 1, 1]);
});
test('points can’t be farmed from bots or very short matches', () => {
  assert.equal(reckon({ facts: { 'kills.bots': 500 } }, 50, true, true).points, 60);
  assert.equal(reckon({ facts: {} }, 20, false, false).points, 0);
});
test('stats add up, the best is kept, points are a ledger, and all of it outlives a restart', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cod-')), file = join(dir, 'x.sqlite');
  try {
    let a = openAccounts(file);
    const { me: { id }, token } = await a.signUp('Tally', 'password one');
    assert.deepEqual({ ...a.stats(id) }, { points: 0, earned: 0, stats: {} });
    assert.equal(a.record(id, { facts: { deaths: 2, 'best.streak': 5 }, points: 40 }), 40);
    assert.equal(a.record(id, { facts: { deaths: 1, 'best.streak': 3 }, points: 25 }), 65);
    assert.equal(a.record(id, { facts: {}, points: -50 }, 'bought a hat'), 15);
    a.close();
    a = openAccounts(file);
    assert.deepEqual({ ...a.stats(id) }, { points: 15, earned: 65, stats: { 'best.streak': 5, deaths: 3 } });
    await a.leave(token, 'password one');
    assert.deepEqual({ ...a.stats(id) }, { points: 0, earned: 0, stats: {} });
    assert.equal(a.record(id, { facts: { deaths: 1 }, points: 5 }), null, 'nobody there any more');
    a.close();
  } finally { rmSync(dir, { recursive: true }); }
});
test('a room counts for those with accounts, when it ends or when they leave, and once only', async () => {
  const a = openAccounts(':memory:'), rooms = openRooms(a), room = rooms.create(), told = [];
  const join = (token) => { const l = { hears: [], ends: [], send: (m) => told.push([token, m]), onMessage: (f) => l.hears.push(f), onClose: (f) => l.ends.push(f), close() {} }; room.accept(l); l.hears[0]({ k: 'hello', v: VERSION, name: 'x', token }); return l; };
  const [one, two] = [await a.signUp('One', 'password one'), await a.signUp('Two', 'password two')];
  const links = [join(one.token), join(two.token), join('nobody')];
  room.start('easy', true, 'flats', { cods: 4, goal: 5 });
  const kill = (by, id) => { const v = room.g.ents[id]; Object.assign(v, { hp: 0 }); room.g.events.push({ type: 'cod', by, id, how: 'shot' }); Object.assign(v, { hp: 5 }); room.step({ x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60); };
  room.g.t = 100;
  kill(0, 1); kill(0, 1); kill(1, 0); kill(2, 0);
  links[1].ends[0](); // Two goes home
  assert.deepEqual([a.stats(two.me.id).points, a.stats(two.me.id).stats['kills.people'], a.stats(two.me.id).stats.finished], [POINTS.kill, 1, undefined]);
  assert.equal(a.stats(one.me.id).points, 0, 'not until it ends');
  room.g.ents[0].score = 5;
  room.g.rules.time = 1e-4;
  room.step({ x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60);
  assert.ok(room.g.winner);
  const s = a.stats(one.me.id);
  assert.deepEqual([s.points, s.stats.wins, s.stats.matches], [2 * POINTS.kill + POINTS.finish + POINTS.win, 1, 1]);
  assert.deepEqual(told.filter(([, m]) => m.k === 'earned').map(([t, m]) => [t === one.token, m.points, m.total]), [[true, s.points, s.points]]);
  links[0].ends[0]();
  assert.equal(a.stats(one.me.id).points, s.points, 'not again when they leave');
  rooms.close(); a.close();
});
