import './plain.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Guest, Host } from '../online.js';
import { cleanRules } from '../rules.js';
import { ARMOR, MAX_HP, createGame, handIn, step } from '../sim.js';
import { EACH, LESSON, QUESTIONS, READ, SOURCES, THINK, deal, mark } from '../trivia.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };

test('every question is whole: four different answers, something to say, a source, and it fits on a phone', () => {
  assert.ok(QUESTIONS.length >= 100);
  assert.equal(new Set(QUESTIONS.map((q) => q[2])).size, QUESTIONS.length, 'none twice');
  for (const [, source, ask, picks, fact] of QUESTIONS) {
    assert.ok(SOURCES[source], ask);
    assert.equal(new Set(picks).size, 4, ask);
    assert.ok(picks.every((p) => p && p.length <= 46) && ask.length <= 110 && fact.length > 10 && fact.length <= 160, ask);
    assert.match(ask, /\?$/);
  }
  const longest = QUESTIONS.filter(([, , , [a, ...rest]]) => a.length > Math.max(...rest.map((r) => r.length))).length;
  assert.ok(longest < QUESTIONS.length * 0.36, `the right one is the longest ${longest} times: that gives it away`);
});
test('none comes round again until all have been, and the three are about different things', () => {
  const asked = [], seen = new Set(), rounds = Math.floor(QUESTIONS.length / EACH);
  let alike = 0;
  for (let i = 0; i < rounds; i++) {
    const three = deal(asked);
    if (new Set(three.map((q) => QUESTIONS[q][0])).size < 3) alike++;
    for (const q of three) { assert.ok(!seen.has(q)); seen.add(q); }
  }
  assert.ok(alike < rounds * 0.35, `${alike} of ${rounds}`);
  const last = asked.slice(-EACH * 3), next = deal(asked);
  assert.ok(next.every((q) => !last.includes(q)), 'nor straight away after that');
});
test('marking believes nothing', () => {
  assert.equal(mark([[0, 0], [1, 0], [2, 0]]), 3);
  assert.equal(mark([[0, 0], [0, 0], [0, 0]]), 1, 'the same one three times');
  assert.equal(mark([[0, 1], [1, 0], [2, -1]]), 1);
  for (const bad of [null, 5, 'x', {}, [[]], [[1e9, 0]], [['0', 0]], [null], [[0.5, 0]]]) assert.equal(mark(bad), 0);
  assert.equal(mark(Array.from({ length: 50 }, (_, i) => [i, 0])), 3);
});
const die = (g, e) => { Object.assign(e, { hp: 0, dead: g.rules.respawn, grade: null, sat: 0 }); };
const run = (g, s) => { const seen = []; for (let i = 0; i < s * 60; i++) { step(g, idle, DT); seen.push(...g.events.splice(0)); } return seen; };
const start = (more = {}) => { const g = createGame({ map: 'reef', bots: 2, seed: 4, rules: { mode: 'school' }, ...more }); for (const e of g.ents.slice(1)) Object.assign(e, { bot: false, remote: true }); for (const e of g.ents) Object.assign(e, { dead: 0, hp: MAX_HP }); return g; };
test('you wait until you have answered, and what you get depends on how you did', () => {
  for (let n = 0; n <= 3; n++) {
    const g = start(), me = g.ents[0];
    assert.equal(g.picks.length, 0, 'no guns lying about');
    die(g, me);
    run(g, 6);
    assert.ok(me.dead, 'not before you have answered');
    handIn(g, me, [0, 1, 2].map((q) => [q, q < n ? 0 : 1]));
    const grade = run(g, 3).find((e) => e.type === 'grade');
    assert.ok(!me.dead && grade.n === n);
    assert.deepEqual([me.nades, me.armor], [n ? 2 : 0, n > 1 ? ARMOR : 0]);
    const guns = ['rails', 'rockets', 'shells', 'plates', 'watts', 'belt', 'slugs', 'rounds', 'bolts'].filter((k) => me[k] > 0);
    assert.equal(guns.length, n > 1 ? 1 : 0);
    assert.ok(n < 2 || (n === 3 ? ['rocket', 'mini', 'snipe', 'bow', 'rail'] : ['smg', 'plate', 'shell', 'zap']).includes(grade.kind));
  }
});
test('nobody is in the water until they have answered, not even at the start', () => {
  const g = createGame({ map: 'reef', bots: 3, seed: 4, rules: { mode: 'school' } }), [me, ...bots] = g.ents;
  run(g, 1);
  assert.ok(g.ents.every((e) => e.dead));
  run(g, 14);
  assert.ok(me.dead && bots.every((e) => !e.dead || e.lost), 'bots have had time to think');
  handIn(g, me, [[0, 0], [1, 0], [2, 0]]);
  run(g, 1);
  assert.ok(!me.dead && me.hp === MAX_HP && me.nades === 2);
});
test('there is a limit, and time for everybody to use what they have', () => {
  assert.ok(THINK >= 12 && THINK <= 20 && LESSON > EACH * (THINK + READ) + 2 && LESSON < 90);
  const g = start(), me = g.ents[0];
  die(g, me);
  run(g, LESSON - 1);
  assert.ok(me.dead);
  const seen = run(g, 4);
  assert.ok(!me.dead && seen.find((e) => e.type === 'grade').n === 0);
});
test('the same question doesn’t count twice, and nobody can answer while they are alive', () => {
  const g = start(), me = g.ents[0], all = [[0, 0], [1, 0], [2, 0]];
  handIn(g, me, all);
  assert.equal(me.grade ?? null, null);
  die(g, me); handIn(g, me, all); assert.equal(me.grade, 3);
  run(g, 3);
  die(g, me); handIn(g, me, all); assert.equal(me.grade, 0);
});
test('bots sit it too: better ones know more, and a match gets finished', () => {
  const marks = (level) => { const g = createGame({ map: 'reef', bots: 7, seed: 9, level, rules: { mode: 'school', goal: 100, cods: 8 } }), got = []; g.ents[0].bot = true; for (let i = 0; i < 60 * 150 && !g.winner; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) if (e.type === 'grade') got.push(e.n); } return got.reduce((a, b) => a + b, 0) / got.length; };
  const [easy, master] = [marks('easy'), marks('master')];
  assert.ok(master > easy + 0.4, `${easy} ${master}`);
  const g = createGame({ map: 'reef', bots: 7, seed: 2, rules: { mode: 'school', cods: 8, goal: 10 } });
  g.ents[0].bot = true;
  let t = 0;
  while (!g.winner && t < 600) { step(g, idle, DT); g.events.length = 0; t += DT; }
  assert.ok(g.winner, 'somebody wins');
});
test('online: the host marks it, and both know what was won', () => {
  let now = 0;
  const air = [], ends = [[], []], [a, b] = [0, 1].map((i) => ({ send: (m) => air.push({ at: now + 0.05, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
  const pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); if (guest.playing) guest.step(idle, DT); } };
  pass(0.3);
  host.start('easy', false, 'reef', cleanRules({ mode: 'school', cods: 2 }));
  pass(1);
  const there = host.g.ents[guest.seat], here = guest.g.ents[guest.seat];
  assert.ok(there.dead && here.dead, 'they start with questions');
  b.send({ k: 'quiz', a: [[7, 0], [41, 1], [81, 1]] });
  pass(1.5);
  assert.ok(!there.dead && !here.dead && here.nades === 2 && !here.armor);
  die(host.g, there);
  host.g.events.push({ type: 'cod', id: guest.seat, by: 0, how: 'shot' });
  pass(4);
  assert.ok(there.dead && here.dead);
  b.send({ k: 'quiz', a: [[5, 0], [40, 0], [80, 0]] });
  pass(1);
  assert.ok(!there.dead && !here.dead);
  const held = (e) => ['rails', 'rockets', 'belt', 'rounds', 'bolts'].filter((k) => e[k] > 0).join();
  assert.ok(held(there) && held(there) === held(here), `${held(there)} ${held(here)}`);
  assert.deepEqual([here.nades, here.armor], [2, ARMOR]);
  const late = [[], []], [c, d] = [0, 1].map((i) => ({ send: (m) => air.push({ at: now + 0.05, go: () => late[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => late[i].push(f), onClose() {}, close() {} }));
  host.accept(c);
  const third = new Guest(d, 'Late', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
  for (let i = 0; i < 90; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); host.step(idle, DT); if (third.playing) third.step(idle, DT); }
  assert.ok(third.playing && third.g.ents[third.seat].dead && host.g.ents[third.seat].dead, 'whoever comes later has questions first as well');
});
