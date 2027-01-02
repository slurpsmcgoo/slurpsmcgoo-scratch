import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sillies } from '../silly.js';
import { ready } from '../road.js';
import { burns } from '../fire.js';
import { cleanLoadout } from '../arsenal.js';
import { cleanRules, seated, settled } from '../rules.js';
import { BOUNCES, createGame, empty, equip, SPEEDS, wound } from '../sim.js';
import { groundAt } from '../maps.js';
import { Guest, Host, VERSION, cleanName, SEATS, pace, packAll, packCod, packShot, unpackAll, unpackShot } from '../online.js';
import { storeysOf } from '../fall.js';
import { ignite, target } from '../sim.js';
import { fromWire, toWire } from '../wire.js';
import { fuel, rallyBot } from '../rally.js';
import { schoolOf, trail } from '../shoal.js';
import { grow } from '../food.js';
import { extra, outed } from '../murk.js';
import { dent, mount, ride, sit } from '../tank.js';
const NADES = 2;

const DT = 1 / 60;
const idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };

/** A pretend internet: `lag` seconds each way, some jitter, some fast messages lost. */
function network(lag = 0.06, jitter = 0.03, loss = 0.05) {
  let now = 0;
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const air = [];
  const pair = () => {
    const ends = [0, 1].map(() => ({ msg: [], bye: [], shut: false, due: 0 }));
    return ends.map((me, i) => {
      const them = ends[1 - i];
      return {
        send(m, fast) {
          if (me.shut || (fast && random() < loss)) return;
          let at = now + lag + random() * jitter;
          if (!fast) at = them.due = Math.max(them.due, at); // in order
          air.push({ at, n: air.length, go: () => them.msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) });
        },
        onMessage: (f) => me.msg.push(f),
        onClose: (f) => me.bye.push(f),
        close() { if (me.shut) return; me.shut = them.shut = true; [...me.bye, ...them.bye].forEach((f) => f()); },
      };
    });
  };
  return { pair, run(dt) { now += dt; const due = air.filter((a) => a.at <= now).sort((a, b) => a.at - b.at); for (const d of due) { air.splice(air.indexOf(d), 1); d.go(); } } };
}
const quiet = { joined() {}, go() {}, who() {}, gone() {} };
function room({ guests = 1, lag, bots = true, level = 'medium', seed = 7 } = {}) {
  const net = network(lag);
  const host = new Host({ name: 'Host', bots, level, seed });
  const all = Array.from({ length: guests }, (_, i) => {
    const [a, b] = net.pair();
    host.accept(a);
    return new Guest(b, `Guest ${i + 1}`, { ...quiet });
  });
  const pass = (s, each = () => {}) => { for (let i = 0; i < s * 60; i++) { net.run(DT); each(i); } };
  pass(0.5);
  return { net, host, all, pass };
}
const calm = (host) => { for (const e of host.g.ents) if (e.bot) { e.think = 1e9; e.aim = null; e.field = null; } };

test('a guest gets a seat, a name, and a place when the match starts', () => {
  const { host, all: [a], pass } = room();
  assert.equal(a.seat, 1);
  assert.equal(host.g.ents[1].name, 'Guest 1');
  host.start();
  pass(1, () => { host.step(idle, DT); if (a.playing) a.step(idle, DT); });
  assert.ok(a.playing && a.g.ents[1].life > 0);
  assert.ok(Math.hypot(a.g.ents[1].x - host.g.ents[1].x, a.g.ents[1].z - host.g.ents[1].z) < 0.2);
});
for (let seed = 1; seed <= 25; seed++) test(`host and guest agree where everyone is, match ${seed}`, () => {
  const { host, all: [a], pass } = room({ seed });
  host.start();
  let worst = 0;
  const trail = [];
  pass(8, (i) => {
    host.step({ ...idle, z: 1, yaw: i / 50 }, DT);
    trail.push({ t: host.g.t, x: host.g.ents[0].x, z: host.g.ents[0].z, life: host.g.ents[0].life, dead: host.g.ents[0].dead });
    a.step({ ...idle, z: 1, yaw: -i / 60 }, DT);
    if (i < 90) return;
    const past = trail.findLast((p) => p.t <= a.t);
    const seen = a.g.ents[0];
    if (past.life === trail.at(-1).life && !trail.at(-1).dead && !seen.dead) worst = Math.max(worst, Math.hypot(seen.x - past.x, seen.z - past.z));
  });
  assert.ok(worst < 0.75, `out by ${worst.toFixed(2)} m`);
});
test('lag compensation: a guest who aims true hits a moving cod', () => {
  for (const lag of [0.02, 0.08, 0.15]) {
    const { host, all: [a], pass } = room({ lag });
    host.start('easy');
    calm(host);
    for (const e of host.g.ents) if (e.id > 1) { e.dead = 1e6; e.hp = 0; }
    Object.assign(host.g.ents[0], { x: -19, z: 18, shield: 0 });
    let shots = 0;
    let hits = 0;
    pass(9, (i) => {
      host.g.ents[0].hp = 5;
      for (const e of host.step({ ...idle, x: Math.sin(i / 40) > 0 ? 1 : -1 }, DT)) if (e.by === 1 && e.id === 0) hits++;
      const me = a.g.ents[1];
      if (i === 60) { Object.assign(me, { x: -19, z: 8, y: 0 }); a.aim = { ...idle, yaw: Math.PI }; }
      if (i <= 60) return void a.step(idle, DT);
      const foe = a.g.ents[0];
      const d = Math.hypot(foe.x - me.x, foe.z - me.z), lead = d / SPEEDS.shot;
      a.aim.yaw = Math.atan2(-(foe.x + foe.vx * lead - me.x), -(foe.z + foe.vz * lead - me.z));
      a.aim.pitch = -0.01;
      shots += a.step({ ...a.aim, fire: true, deep: true }, DT).filter((e) => e.type === 'shot' && e.id === 1).length;
    });
    assert.ok(shots > 20 && hits / shots > 0.7, `lag ${lag}: ${hits} of ${shots}`);
  }
});
test('the map and grenades reach everyone', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 });
  host.start('medium', false, 'reef');
  pass(1.5, () => { host.step(idle, DT); a.step(idle, DT); b.step(idle, DT); });
  assert.equal(a.g.map.id, 'reef');
  const me = a.g.ents[a.seat];
  Object.assign(me, { x: 0, z: 19, y: 0 });
  pass(0.3, () => { host.step(idle, DT); a.step(idle, DT); b.step(idle, DT); });
  const v = host.g.ents[0];
  Object.assign(v, { x: 0, z: 16, shield: 0 });
  const log = { a: [], b: [], host: [] };
  pass(3, (i) => {
    log.host.push(...host.step(idle, DT));
    log.a.push(...a.step({ ...idle, pitch: -0.9, toss: i === 0 }, DT));
    log.b.push(...b.step(idle, DT));
  });
  for (const [who, l] of Object.entries(log)) for (const type of ['toss', 'boom']) assert.equal(l.filter((e) => e.type === type).length, 1, `${who} ${type}`);
  assert.ok(v.hp < 5 || v.dead, 'missed');
  assert.equal(me.nades, NADES - 1);
  assert.equal(host.g.ents[a.seat].nades, NADES - 1);
  assert.equal(a.g.nades.length + b.g.nades.length + host.g.nades.length, 0);
});
test('being codded and coming back reaches the guest', () => {
  const { host, all: [a], pass } = room();
  host.start();
  calm(host);
  pass(1.5, () => { host.step(idle, DT); a.step(idle, DT); });
  const seen = [];
  Object.assign(host.g.ents[1], { hp: 1, shield: 0 });
  Object.assign(host.g.ents[0], { x: a.g.ents[1].x + (a.g.ents[1].x > 0 ? -6 : 6), z: a.g.ents[1].z });
  pass(4, () => {
    const h = host.g.ents[0], v = host.g.ents[1];
    host.step({ ...idle, yaw: Math.atan2(h.x - v.x, h.z - v.z), pitch: -0.05, fire: h.score < 1 }, DT);
    seen.push(...a.step(idle, DT).filter((e) => e.id === 1).map((e) => e.type));
  });
  assert.ok(seen.includes('cod') && seen.includes('spawn'), seen.join());
  assert.equal(a.g.ents[1].dead, 0);
  assert.equal(a.g.ents[1].life, host.g.ents[1].life);
});
test('eight can play, the ninth is turned away, and a leaver becomes a bot', () => {
  const { net, host, all, pass } = room({ guests: 7 });
  assert.deepEqual(all.map((a) => a.seat).sort(), [1, 2, 3, 4, 5, 6, 7]);
  const [x, y] = net.pair();
  let why;
  host.accept(x);
  new Guest(y, 'Late', { ...quiet, gone: (w) => { why = w; } });
  pass(0.5);
  assert.equal(why, 'full');
  all.find((a) => a.seat === 3).close();
  pass(0.5);
  assert.equal(host.g.ents[3].bot, true);
  assert.equal(all.find((a) => a.seat === 1).g.ents[3].name, 'Codwin');
});
test('without bots the other seats stay empty, and joining mid-match works', () => {
  const { net, host, all: [a], pass } = room({ bots: false });
  host.start();
  pass(1, () => { host.step(idle, DT); a.step(idle, DT); });
  assert.deepEqual(host.g.ents.map((e) => e.off), [false, false, ...Array(SEATS - 2).fill(true)]);
  const [x, y] = net.pair();
  host.accept(x);
  const late = new Guest(y, 'Late', quiet);
  pass(1.5, () => { host.step(idle, DT); a.step(idle, DT); if (late.playing) late.step(idle, DT); });
  assert.equal(late.seat, 2);
  assert.ok(late.g.ents[2].life > 0 && !late.g.ents[2].dead && !a.g.ents[2].off);
});
test('nonsense from the network is ignored', () => {
  const { net, host, all: [a], pass } = room();
  host.start();
  const [x, y] = net.pair();
  host.accept(x);
  const junk = [null, 5, 'x', {}, { k: 'at' }, { k: 'fire', life: 1, x: 'a' }, { k: 'at', life: 1, n: 1, x: NaN, y: 0, z: 1e9, yaw: 0, pitch: 0 }];
  for (const j of junk) { y.send(j); a.link.send(j); }
  y.send({ k: 'hello', v: VERSION + 1, name: 'Old' });
  for (const j of [null, { k: 'now', b: [1, 2], t: 1 }, { k: 'st', t: 1, d: { tab: ['x', 1, 2], picks: 5, bomb: [1], flags: [[]], gold: 'no', drops: [[1]] } }, { k: 'ev', ev: [null, [1], [1, [null, { type: 'splat' }, { type: 'cod', id: 99, by: 0 }, { type: 'shot', id: 1 }]]] }, { k: 'who', who: 'x' }]) a.hear(j);
  pass(2, () => { host.step(idle, DT); a.step(idle, DT); });
  assert.ok(host.g.ents.every((e) => Number.isFinite(e.x)) && a.g.ents.every((e) => Number.isFinite(e.x)));
  assert.equal(host.guests.size, 1);
  assert.equal(cleanName('<img src=x onerror=alert(1)>'), 'img srcx one');
});
test('a whole match with three guests playing ends the same for all, then restarts', () => {
  const { host, all, pass } = room({ guests: 3, level: 'hard' });
  host.start();
  const play = (a) => {
    const me = a.g.ents[a.seat];
    const t = target(a.g, me, 3.2);
    a.look ??= { yaw: 0, pitch: 0 };
    if (t) { a.look.yaw = me.yaw + t.yaw * 0.2; a.look.pitch = me.pitch + t.pitch * 0.2; }
    a.step({ ...idle, ...a.look, x: Math.sin(a.t + a.seat), z: 0.5, fire: !!t && t.off < 0.08 }, DT);
  };
  let ticks = 0;
  while (!host.g.winner && ticks++ < 600) pass(1, () => { host.step(idle, DT); all.forEach(play); });
  pass(1, () => { host.step(idle, DT); all.forEach(play); });
  for (const a of all) {
    assert.equal(a.g.winner?.id, host.g.winner.id);
    assert.deepEqual(a.g.ents.map((e) => e.score), host.g.ents.map((e) => e.score));
  }
  assert.ok(all.some((a) => host.g.ents[a.seat].score > 0), 'no guest scored');
  host.start('easy');
  pass(1, () => { host.step(idle, DT); all.forEach((a) => a.step(idle, DT)); });
  assert.ok(all.every((a) => !a.g.winner && a.g.ents[a.seat].score === 0 && a.g.ents[a.seat].life > 0));
});
test('a guest’s new weapons work, the charge can’t be skipped, and everyone hears the streak', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 });
  host.start('easy', false, 'dunes', { guns: 'all' });
  const heard = [[], [], []];
  let act = idle;
  const go = (s, each = () => {}) => pass(s, (i) => { each(i); heard[0].push(...host.step(idle, DT)); heard[1].push(...a.step(act, DT)); heard[2].push(...b.step(idle, DT)); });
  go(1.6);
  const [h, me] = [host.g.ents[0], a.g.ents[1]];
  const put = () => { Object.assign(h, { x: 14, z: 19, y: 0, hp: 5, dead: 0, shield: 0 }); for (const g of [host.g, b.g]) Object.assign(g.ents[2], { x: -19, z: -19, hp: 5 }); Object.assign(me, { x: 6, z: 19, y: 0, rails: 2 }); host.g.ents[1].rails = 2; };
  for (let n = 1; n <= 3; n++) {
    put();
    act = { ...idle, yaw: -Math.PI / 2, w: 1 };
    go(0.6, put);
    act = { ...act, fire: true };
    go(0.3);
    act = { ...act, fire: false };
    assert.equal(host.g.ents[1].score, n - 1, 'not before the charge');
    go(2.6);
    assert.equal(host.g.ents[1].score, n);
  }
  for (const list of heard) assert.deepEqual(list.filter((e) => e.type === 'streak').map((e) => e.n), [3]);
  assert.ok(heard[2].some((e) => e.type === 'cod' && e.how === 'deep' && e.dir.length === 3));
  // A cheat that sends the shot without the charge gets nothing.
  put();
  const e = host.g.ents[1];
  host.hear(1, { k: 'rail', w: 1, life: e.life, x: 6, y: 0, z: 19, yaw: -Math.PI / 2, pitch: 0, t: host.g.t });
  assert.equal(host.g.ents[1].score, 3);
});
test('rules, pickups and shields reach guests, and late joiners', () => {
  const { net, host, all: [a], pass } = room();
  host.start('easy', false, 'atlantis', { gravity: 0.3, back: 8, cods: 12 });
  const go = (s, each = () => {}) => pass(s, (i) => { each(i); host.step(idle, DT); a.step(idle, DT); });
  go(1.5);
  assert.deepEqual(a.g.rules, host.g.rules);
  assert.equal(a.g.map.size, 40);
  const me = a.g.ents[1];
  for (const kind of ['rocket', 'armor']) {
    const p = a.g.picks.find((q) => q.kind === kind);
    Object.assign(me, { x: p.x, z: p.z, y: 0 });
    go(0.8);
  }
  assert.deepEqual([me.rockets, me.armor, host.g.ents[1].armor], [3, 3, 3]);
  assert.ok(a.g.picks.some((p) => p.wait), 'the guest sees it gone');
  const [x, y] = net.pair();
  host.accept(x);
  const late = new Guest(y, 'Late', { ...quiet });
  go(0.5);
  assert.equal(late.g.rules.gravity, 0.3);
  host.start('easy', true, 'flats', { cods: 4 });
  go(1);
  assert.equal(host.g.ents.filter((e) => !e.off).length, 4);
  assert.equal(a.g.ents.filter((e) => !e.off).length, 4);
});
test('teams, flags and sides reach guests, and sides can be swapped between matches', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 });
  const plans = [];
  a.on.plan = (r, m) => plans.push([r.mode, m]);
  host.plan({ mode: 'flag' }, 'caldera');
  assert.deepEqual(Object.values(host.sides).sort(), [0, 0, 1]);
  a.link.send({ k: 'swap' });
  pass(0.3);
  const side = host.sides[1];
  assert.deepEqual(plans, [['flag', 'caldera']]);
  host.start('easy', false, 'caldera', { mode: 'flag', caps: 1 });
  a.link.send({ k: 'swap' });
  const heard = [];
  const go = (s, each = () => {}) => pass(s, (i) => { each(i); host.step(idle, DT); heard.push(...a.step(idle, DT)); b.step(idle, DT); });
  go(1.5);
  assert.equal(host.sides[1], side, 'not during a match');
  assert.equal(a.g.ents[1].team, side);
  const me = a.g.ents[1], goal = a.g.flags[1 - side], own = a.g.flags[side];
  const at = ([x, z]) => Object.assign(me, { x, z, y: 0 });
  at(goal.home);
  go(0.8);
  assert.deepEqual([host.g.flags[1 - side].by, a.g.flags[1 - side].by, b.g.flags[1 - side].by], [1, 1, 1]);
  at(own.home);
  go(0.8);
  assert.equal(host.g.won, side);
  assert.deepEqual([a.g.won, a.g.teams[side]], [side, 1]);
  assert.deepEqual(heard.filter((e) => e.type === 'flag').map((e) => e.what), ['take', 'score']);
});
test('a finished match is ranked once, and everyone agrees on the board', () => {
  const ids = ['hhhhhhhhhhhh', 'gggggggggggg'];
  const net = network();
  let ranked = [];
  const host = new Host({ id: ids[0], name: 'Host', bots: false, seed: 3, ranked: (board, change) => { if (change) ranked.push(change); } });
  const [x, y] = net.pair();
  host.accept(x);
  let last;
  const a = new Guest(y, 'Gill', { ...quiet, ranked: (board, change) => { last = [board, change]; } }, { id: ids[1], board: { [ids[1]]: { name: 'Gill', rating: 1200, games: 9, wins: 5, kills: 50, deaths: 40 } } });
  const pass = (s) => { for (let i = 0; i < s * 60; i++) { net.run(DT); if (host.playing) host.step(idle, DT); if (a.playing) a.step(idle, DT); } };
  pass(0.5);
  assert.equal(host.board[ids[1]].rating, 1200, 'the guest brought its own standing');
  host.start('easy', false);
  pass(1);
  host.g.ents[0].score = 15;
  host.g.winner = null;
  host.g.rules.time = 0.001;
  pass(1);
  assert.equal(ranked.length, 1);
  assert.ok(ranked[0][ids[0]] > 16 && ranked[0][ids[1]] < -16);
  assert.deepEqual(last, [host.board, ranked[0]]);
  assert.equal(host.board[ids[1]].games, 10);
});
test('everyone has the same holes, and so do late joiners', () => {
  const { net, host, all: [a], pass } = room({ lag: 0.09 });
  host.start('hard', true, 'highlands', { guns: 'rockets', cods: 12, goal: 50 });
  pass(25, () => { host.step(idle, DT); a.step(idle, DT); });
  assert.ok(host.g.map.digs.length > 20, `${host.g.map.digs.length} blasts`);
  const [x, y] = net.pair();
  host.accept(x);
  const late = new Guest(y, 'Late', { ...quiet });
  host.g.shots.length = host.g.nades.length = 0;
  host.g.salvo = null;
  for (const e of host.g.ents) if (e.bot) { e.dead = 1e6; e.hp = 0; }
  pass(1, () => { host.step(idle, DT); a.step(idle, DT); if (late.playing) late.step(idle, DT); });
  for (const g of [a.g, late.g]) {
    assert.equal(g.map.digs.length, host.g.map.digs.length);
    assert.deepEqual(g.map.boxes, host.g.map.boxes);
    assert.deepEqual(g.map.dents, host.g.map.dents);
  }
});
test('a guest’s deep shot works through a wall, and its charge can’t be skipped', () => {
  const { host, all: [a], pass } = room();
  host.start('easy', false, 'flats', { guns: 'all' });
  const heard = [];
  let act = idle;
  const [h, me] = [() => host.g.ents[0], () => a.g.ents[1]];
  const put = () => { Object.assign(h(), { x: 0, z: -8, y: 0, hp: 5, shield: 0 }); Object.assign(me(), { x: 0, z: 8, y: 0 }); };
  const go = (s, each = () => {}) => pass(s, (i) => { each(i); host.step(idle, DT); heard.push(...a.step(act, DT)); });
  go(1.6); put();
  act = { ...idle, yaw: 0, w: 1, deep: true, pitch: -0.02 };
  go(0.6, put);
  const e = host.g.ents[1], from = { life: e.life, x: 0, y: 0, z: 8, yaw: 0, pitch: -0.02 };
  act = { ...act, fire: true };
  go(0.2, put);
  act = { ...act, fire: false };
  go(0.8, put);
  host.hear(1, { k: 'rail', w: 1, deep: true, ...from, t: host.g.t }); // too soon
  assert.equal(e.score, 0);
  go(1.6, put);
  assert.equal(e.score, 1);
  assert.ok(heard.some((v) => v.type === 'cod' && v.how === 'deep'));
});
test('search and destroy online: everyone sees the bomb, and latecomers wait a round', () => {
  const { net, host, all: [a], pass } = room();
  host.start('medium', true, 'flats', { mode: 'bomb', cods: 4 });
  const seen = [];
  let late = null;
  const all = (s) => pass(s, () => { calm(host); host.step(idle, DT); seen.push(...a.step(idle, DT).filter((e) => e.type === 'bomb').map((e) => e.what)); if (late?.playing) late.step(idle, DT); });
  all(1.5);
  assert.ok(seen.includes('start'));
  assert.deepEqual([a.g.bomb.by, a.g.bomb.attack, a.g.bomb.round], [host.g.bomb.by, host.g.bomb.attack, 1]);
  assert.ok(Math.abs(a.g.bomb.left - host.g.bomb.left) < 0.5);
  const [x, y] = net.pair();
  host.accept(x);
  late = new Guest(y, 'Late', quiet);
  all(1.5);
  assert.ok(host.g.ents[2].dead && late.g.ents[2].dead && !host.g.ents[2].off, 'out until the next round');
  // the guest is codded: no second life this round
  Object.assign(host.g.ents[1], { hp: 0, dead: 2 });
  host.tell({ k: 'ev', ev: [[host.g.t, [{ type: 'cod', id: 1, by: 0, how: 'shot' }]]] });
  all(5);
  if (host.g.bomb.round === 1) { assert.ok(a.g.ents[1].dead); host.g.bomb.left = 0; }
  all(6);
  assert.equal(host.g.bomb.round, 2);
  assert.ok(seen.includes('round'));
  assert.ok(!a.g.ents[1].dead && !late.g.ents[2].dead, 'everyone back');
  assert.equal(a.g.teams[0] + a.g.teams[1], 1);
});
test('the cod gun strays the same way for the shooter and for the host', () => {
  const { host, all: [a], pass } = room({ lag: 0.06 });
  host.start('medium', false, 'flats');
  const mine = [], theirs = [];
  pass(4, (i) => {
    theirs.push(...host.step(idle, DT).filter((e) => e.type === 'shot' && e.id === 1).map((e) => e.shot));
    mine.push(...a.step({ ...idle, yaw: 0.4, fire: i > 40, deep: i > 130 }, DT).filter((e) => e.type === 'shot' && e.id === 1).map((e) => e.shot));
  });
  assert.ok(theirs.length > 10);
  const way = (s) => [Math.atan2(s.vx, s.vz), s.vy / SPEEDS.shot];
  theirs.forEach((s, i) => { const [p, q] = way(s), [r, t] = way(mine[i]); assert.ok(Math.abs(p - r) < 0.004 && Math.abs(q - t) < 0.004, `shot ${i}: ${p - r} ${q - t}`); });
});
test('everyone sees which weapon you hold, and who you are cooking', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 });
  host.start('medium', false, 'flats', { guns: 'all' });
  const go = (s, input) => pass(s, () => { host.step(idle, DT); a.step({ ...idle, ...input }, DT); b.step(idle, DT); });
  go(2, {});
  for (let w = 0; w < 6; w++) { go(0.5, { w }); assert.deepEqual([host.g.ents[1].w, b.g.ents[1].w], [w, w]); }
  const put = (g) => { Object.assign(g.ents[1], { x: -12, z: 14, y: 0, vx: 0, vz: 0 }); Object.assign(g.ents[2], { x: -12, z: 10.5, y: 0, vx: 0, vz: 0 }); };
  put(host.g); put(a.g); put(b.g);
  Object.assign(host.g.ents[1], { nx: undefined }); Object.assign(host.g.ents[2], { nx: undefined, shield: 0 });
  go(0.3, { w: 5 });
  go(0.8, { w: 5, fire: true });
  assert.ok(host.g.ents[2].heat > 0.3 && b.g.ents[2].heat > 0.3, `${host.g.ents[2].heat} ${b.g.ents[2].heat}`);
});

test('barrels burn, blow and come back for everyone, whoever shot them', () => {
  const { net, host, all: [a], pass } = room();
  host.start('easy', true, 'flats', { cods: 2 });
  const go = (s, input = idle) => pass(s, () => { host.step(idle, DT); a.step(input, DT); });
  go(1);
  calm(host);
  for (const e of host.g.ents) if (e.bot) Object.assign(e, { dead: 1e6, hp: 0 });
  const mine = a.g.map.kegs[4], theirs = host.g.map.kegs[4], me = a.g.ents[a.seat];
  assert.deepEqual([mine.x, mine.z, mine.hp], [theirs.x, theirs.z, 2]);
  for (const k of [mine, theirs]) Object.assign(k, { x: -12, z: 13 }); // a clear lane
  Object.assign(host.g.ents[a.seat], { x: mine.x, z: mine.z + 5, y: 0, shield: 0 });
  Object.assign(me, { x: mine.x, z: mine.z + 5, y: 0, shield: 0 });
  const look = { ...idle, pitch: Math.atan2(-0.35, 5) };
  go(0.1, { ...look, fire: true }); // one shot from the guest
  go(0.6, look);
  assert.ok(theirs.hp === 1 && mine.hp === 1, 'alight for both');
  go(4, look);
  assert.ok(theirs.hp === 0 && mine.hp === 0, 'gone for both');
  assert.equal(host.g.map.digs.length, 1);
  assert.deepEqual(a.g.map.digs, host.g.map.digs);
  const [x, y] = net.pair();
  host.accept(x);
  const late = new Guest(y, 'Late', { ...quiet });
  pass(1, () => { host.step(idle, DT); a.step(idle, DT); if (late.playing) late.step(idle, DT); });
  assert.equal(late.g.map.kegs[4].hp, 0);
  go(26);
  assert.ok(theirs.hp === 2 && mine.hp === 2, 'back for both');
});

test('everyone’s state survives being packed small, and nonsense is refused', () => {
  const g = createGame({ bots: 6, seats: SEATS });
  Object.assign(g.ents[0], { x: -39.99, y: 12.34, z: 39.5, yaw: 40, pitch: -1.3, hp: 2.5, score: 12, w: 5, armor: 1.5 });
  Object.assign(g.ents[1], { hp: 0, dead: 2.17 });
  g.ents[3].off = true;
  const bytes = packAll(g.ents.flatMap((e, i) => (e.off ? [] : [packCod(e, i)]))), all = new Map(unpackAll(bytes)), [x, y, z, yaw, pitch, hp, dead, , armor, pose, life] = all.get(0);
  assert.deepEqual([x, y, z, pitch, hp, dead, life, pose & 7, armor], [-39.99, 12.34, 39.5, -1.3, 2.5, 0, 1, 5, 1.5]);
  assert.ok(Math.abs(Math.sin(yaw - 40)) < 0.001);
  assert.ok(Math.abs(all.get(1)[6] - 2.17) < 0.03);
  assert.ok(!all.has(3) && all.size === 6 && bytes.length === 6 * 17);
  assert.deepEqual(unpackAll(JSON.parse(JSON.stringify(bytes))), unpackAll(bytes), 'as text too');
  const there = fromWire(toWire({ n: 7, t: 1.25, b: bytes }).buffer);
  assert.deepEqual([there.k, there.n, there.t, unpackAll(there.b)], ['now', 7, 1.25, unpackAll(bytes)]);
  for (const bad of [null, 5, {}, 'zz!', 'AAAA', 'A'.repeat(5000), new Uint8Array(16), new Uint8Array(17).fill(255), new Uint8Array(17 * 65)]) assert.equal(unpackAll(bad), null);
  for (const bad of [null, 'x', new ArrayBuffer(3), new ArrayBuffer(40)]) assert.equal(fromWire(bad), null);
});
test('in a crowd, those far off are sent less often, but never those you aim at, and nobody is forgotten', () => {
  const me = { x: 0, z: 0, yaw: 0, hp: 5 };
  assert.deepEqual([[10, 10], [45, 0], [120, 5], [2, -150], [40, -150]].map(([x, z]) => pace(me, { x, z })), [1, 2, 4, 1, 4]);
  const host = new Host({ name: '', headless: true, seed: 3 }), [a, b] = [[], []], seen = new Map();
  const link = { send(m) { if (m.k === 'now') { a.push(m.b.length); for (const [i] of unpackAll(m.b)) seen.set(i, (seen.get(i) ?? 0) + 1); } else b.push(m); }, onMessage(f) { this.hear = f; }, onClose() {}, close() {} };
  host.accept(link);
  link.hear({ k: 'hello', v: VERSION, name: 'A' });
  host.start('easy', true, 'city', { mode: 'teams', cods: 64 });
  for (let i = 0; i < 1200; i++) host.step(idle, DT);
  assert.equal(seen.size, 64);
  assert.ok(Math.min(...seen.values()) >= 80, 'at least every fifth of a second');
  const mean = a.reduce((p, q) => p + q, 0) / a.length;
  assert.ok(mean < 64 * 17 * 0.85, `${mean} bytes`);
});
test('sixty-four people can play at once', () => {
  const net = network(), host = new Host({ name: '', headless: true, seed: 3 });
  const all = Array.from({ length: SEATS + 1 }, (_, i) => { const [a, b] = net.pair(); host.accept(a); return new Guest(b, `P${i}`, { ...quiet }); });
  const pass = (s, each = () => {}) => { for (let i = 0; i < s * 60; i++) { net.run(DT); each(i); } };
  pass(0.5);
  assert.equal(host.guests.size, SEATS);
  const seated = all.filter((p) => p.seat >= 0); // the last to arrive found it full
  host.start('medium', true, 'flats', { guns: 'all', ammo: 'endless', goal: 50 });
  pass(0.5);
  pass(12, (i) => { host.step(idle, DT); seated.forEach((p, n) => p.step({ x: 0, z: 1, yaw: i / 60 + n, pitch: 0, w: n % 5, fire: true }, DT)); });
  for (const p of seated) assert.ok(p.playing && p.g.ents.every((e) => !e.off));
  assert.ok(host.g.ents.reduce((n, e) => n + e.lost, 0) > 10);
  const places = new Set(host.g.ents.map((e) => `${Math.round(e.x)},${Math.round(e.z)}`));
  assert.ok(places.size > 20, 'spread out');
});
test('big holes are the same size for everyone, late joiners too', () => {
  const { net, host, all: [a], pass } = room({ lag: 0.09 });
  host.start('hard', true, 'highlands', { guns: 'rockets', cods: 12, goal: 50 });
  pass(25, () => { host.step(idle, DT); a.step(idle, DT); });
  assert.ok(host.g.map.digs.length > 20, `${host.g.map.digs.length} blasts`);
  for (const [bx, bz] of [[4, 6], [-9, 3], [5, 7]]) { const n = host.g.ents.find((e) => !e.off); host.g.shots.push({ id: 9000 + bx, by: n.id, ago: 0, x: bx, y: groundAt(host.g.map, bx, bz) + 1, z: bz, vx: 0.01, vy: -1, vz: 0, life: 3, spin: 0, rocket: true, big: true }); pass(1, () => { host.step(idle, DT); a.step(idle, DT); }); }
  assert.ok(host.g.map.digs.filter((d) => d[3] > 1.2).length >= 3);
  const [x, y] = net.pair();
  host.accept(x);
  const late = new Guest(y, 'Late', { ...quiet });
  host.g.shots.length = host.g.nades.length = 0;
  host.g.salvo = null;
  for (const e of host.g.ents) if (e.bot) { e.dead = 1e6; e.hp = 0; }
  pass(1, () => { host.step(idle, DT); a.step(idle, DT); if (late.playing) late.step(idle, DT); });
  for (const g of [a.g, late.g]) {
    assert.equal(g.map.digs.length, host.g.map.digs.length);
    assert.deepEqual(g.map.boxes, host.g.map.boxes);
    assert.deepEqual(g.map.dents, host.g.map.dents);
  }
});
test('a guest’s minigun fires for everyone, but no faster than it can', () => {
  const { host, all: [a], pass } = room();
  host.start('easy', false, 'flats', { guns: 'all' });
  pass(1, () => { host.step(idle, DT); a.step(idle, DT); });
  const me = a.g.ents[a.seat], there = host.g.ents[a.seat], was = there.belt;
  pass(3, () => { host.step(idle, DT); a.step({ ...idle, w: 6, fire: true, pitch: 0.4 }, DT); });
  pass(0.5, () => { host.step(idle, DT); a.step(idle, DT); });
  assert.ok(was - me.belt > 25 && Math.abs(there.belt - me.belt) <= 3, `${me.belt} and ${there.belt}`);
  const before = there.belt;
  pass(1, (i) => { host.step(idle, DT); for (let k = 0; k < 4; k++) a.link.send({ k: 'fire', w: 6, n: i, deep: false, x: there.x, y: there.y, z: there.z, yaw: 0, pitch: 0.4, life: there.life, t: host.g.t }); });
  assert.ok(before - there.belt < 52, `${before - there.belt} in a second`);
});
test('shots survive being packed small, whatever they are', () => {
  const s = { id: 41, by: 3, x: -39.994, y: 1.2, z: 7, vx: 50, vy: -2.25, vz: 0, life: 1.5, spin: 4.21 };
  for (const kind of [{}, { mini: true }, { tight: true }, { rocket: true }, { rocket: true, big: true }, { plate: true, left: BOUNCES }, { plate: true, edge: true, left: BOUNCES }]) {
    const back = unpackShot(JSON.parse(JSON.stringify(packShot({ type: 'shot', id: 3, shot: { ...s, ...kind, ago: 0.1 } }))));
    assert.deepEqual(back, { type: 'shot', id: 3, shot: { ...s, x: -39.99, spin: 4.2, ...kind } });
  }
  for (const bad of [{}, { s: 5 }, { s: [1, 2] }, { s: Array(11).fill('x') }]) assert.notEqual(unpackShot(bad).type, 'shot');
});
test('others can be seen to load: a Codsket after its ball, and a cod gun after its magazine', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', false, 'flats', { hard: 2, cods: 2 });
  const go = (s, input = {}) => pass(s, () => { host.step({ ...idle, w: 10, ...input }, DT); a.step({ ...idle, w: 10 }, DT); });
  go(1.6); go(0.1, { fire: true }); go(0.6);
  const { ram } = a.g.ents[0];
  assert.ok(ram > 10 && Math.abs(ram - host.g.ents[0].ram) < 0.5, `${ram} ${host.g.ents[0].ram}`);
  host.start('medium', false, 'flats', { cods: 2 });
  const shoot = (s, input) => pass(s, () => { host.step({ ...idle, ...input }, DT); a.step(idle, DT); });
  shoot(1.6, {}); shoot(0.3, { fire: true }); shoot(0.05, { refill: true }); shoot(0.3, {});
  assert.ok(a.g.ents[0].reload > 0.3, `${a.g.ents[0].reload}`);
});
test('what a guest picks to carry reaches everybody, with its shots, its clips and its smoke', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 }), both = () => { host.step(idle, DT); };
  host.start('easy', true, 'harbour', cleanRules({ mode: 'teams', kits: 2, tour: 0 }));
  calm(host);
  for (const e of host.g.ents) if (e.bot) empty(e);
  pass(0.6, () => { both(); a.step(idle, DT); b.step(idle, DT); });
  const mine = [6, 5, 12, 0, 3, 1, 5, 2], me = a.g.ents[a.seat];
  assert.ok(equip(a.g, me, mine));
  a.link.send({ k: 'lo', l: mine });
  a.link.send({ k: 'lo', l: 'nonsense' });
  pass(1, () => { both(); a.step({ ...idle, w: 15 }, DT); b.step(idle, DT); });
  const there = host.g.ents[a.seat], seen = b.g.ents[a.seat];
  assert.deepEqual([there.lo, me.lo, seen.lo, there.prime], [mine, mine, mine, 60]);
  const heard = [];
  pass(9, (i) => { both(); a.step({ ...idle, w: 15, fire: i % 2 === 0, pitch: 0.4 }, DT); heard.push(...b.step(idle, DT)); }); // one shot a pull
  assert.ok(heard.filter((e) => e.type === 'shot' && e.shot.arm === 6 * 128 + 5).length > 8);
  assert.ok(there.prime < 52 && Math.abs(there.prime - me.prime) <= 2, `${there.prime} ${me.prime}`);
  pass(3, (i) => { both(); a.step({ ...idle, w: 16, toss: i === 5 }, DT); b.step(idle, DT); });
  assert.equal(there.w, 16);
  assert.equal(seen.w, 16, 'the sidearm');
  for (const g of [host.g, a.g, b.g]) assert.ok(g.clouds.length === 1 && g.clouds[0].kind === 3);
});
test('mines, the big one and whoever gives themselves away look the same to everybody', () => {
  const { host, all: [a, b], pass } = room({ guests: 2 }), both = () => { host.step(idle, DT); };
  host.start('easy', true, 'gilled', cleanRules({ mode: 'solo', kits: 2, cods: 3 }));
  calm(host);
  pass(0.6, () => { both(); a.step(idle, DT); b.step(idle, DT); });
  const mine = [19, 0, 9, 0, 4, 5, 10, 0];
  equip(a.g, a.g.ents[a.seat], mine);
  a.link.send({ k: 'lo', l: mine });
  pass(1, () => { both(); a.step({ ...idle, w: 15 }, DT); b.step(idle, DT); });
  pass(1.5, (i) => { both(); a.step({ ...idle, w: 15, toss: i === 5 }, DT); b.step(idle, DT); });
  for (const g of [host.g, a.g, b.g]) { const ours = g.mines.filter((m) => m.by === a.seat); assert.ok(ours.length === 1 && ours[0].kind === 4, JSON.stringify(g.mines)); }
  const heard = [];
  pass(1, (i) => { both(); a.step({ ...idle, w: 15, fire: i < 3, pitch: 0.4 }, DT); heard.push(...b.step(idle, DT)); });
  assert.ok(heard.some((e) => e.type === 'shot' && e.shot.dart && e.shot.arm === 19 * 128));
  for (const g of [host.g, b.g]) assert.ok(g.t - g.ents[a.seat].loud < 1.5, 'heard');
  assert.deepEqual(b.g.ents[a.seat].lo, mine);
});
test('dead drop is the same for a guest', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'winter', cleanRules({ mode: 'stash', kits: 2, cods: 4, caps: 3, tour: 0 }));
  calm(host);
  const heard = [], go = (s) => pass(s, () => { host.step(idle, DT); heard.push(...a.step(idle, DT).filter((e) => e.type === 'stash')); });
  go(1.5);
  const [s, t] = [host.g.stash, a.g.stash];
  assert.ok(heard[0]?.what === 'soon' && Math.hypot(s.x - t.x, s.z - t.z) < 0.1 && Math.abs((s.due - host.g.t) - (t.due - a.g.t)) < 0.3, JSON.stringify([s, t]));
  s.due = host.g.t + 0.2;
  Object.assign(host.g.ents[0], { x: s.x, z: s.z, y: s.y + 0.2, shield: 99 });
  for (const e of host.g.ents.slice(1)) if (e.bot) empty(e);
  go(4);
  assert.ok(t.down && t.by === 0 && Math.abs(t.work - s.work) < 0.5 && t.work > 2, JSON.stringify([s, t]));
});

test('a guest can ride in a codvee, fire from it, change seats and get out, and sees what it carries', () => {
  const { host, all: [a, b], pass } = room({ guests: 2, lag: 0.03 });
  host.start('medium', true, 'farm', cleanRules({ mode: 'haul', cods: 6, caps: 3, tour: 0 }));
  calm(host);
  for (const e of host.g.ents) if (e.bot) empty(e);
  const go = (s, more = {}) => { const heard = []; pass(s, (i) => { host.step(idle, DT); a.step({ ...idle, ...(typeof more === 'function' ? more(i) : more) }, DT); heard.push(...b.step(idle, DT)); }); return heard; };
  go(1);
  const H = host.g, me = H.ents[a.seat], t = H.tanks.find((q) => q.kind === 'codvee'), mate = H.ents.find((e) => !e.off && e !== me);
  mate.team = me.team; for (const g of [a.g, b.g]) g.ents[mate.id].team = me.team;
  Object.assign(t, { x: 0, z: -96, y: 0 }); // in the open
  sit(H, t, mate); mount(H, t, mate); t.by = -1; mate.tank = 0;
  ride(H, t, me, 0);
  H.events.push({ type: 'tank', what: 'seat', id: me.id, tank: t.i, seat: 0 });
  go(1);
  for (const g of [H, a.g, b.g]) { assert.equal(g.ents[a.seat].aboard, t.i + 1); assert.deepEqual(g.tanks[t.i].crew, [a.seat, -1, -1]); }
  assert.ok(Math.hypot(a.g.ents[a.seat].x - me.x, a.g.ents[a.seat].z - me.z) < 0.5);
  const out = t.hull - Math.PI / 2, heard = go(0.6, { yaw: out, fire: true }).filter((e) => e.type === 'shot' && e.id === a.seat); // to the right
  assert.ok(heard.length > 2, 'fires out of its window');
  assert.ok(!go(0.6, { yaw: out + Math.PI, fire: true }).some((e) => e.type === 'shot' && e.id === a.seat && e.shot.id > heard.at(-1).shot.id + 2), 'but not across the car');
  go(0.4, (i) => ({ yaw: out, jump: i < 2 }));
  for (const g of [H, a.g, b.g]) assert.deepEqual(g.tanks[t.i].crew, [-1, a.seat, -1]);
  H.haul.loads[0].on = t.i; H.haul.loads[0].due = 0; t.cargo = 1;
  go(0.6);
  for (const g of [a.g, b.g]) assert.ok(g.tanks[t.i].cargo === 1 && g.haul.loads.length === 2 && g.haul.loads[0].on === t.i);
  H.ents[mate.id].ride = 0; t.gun = -1; t.by = mate.id; mate.tank = t.i + 1; mate.hull = t.hull;
  go(0.5);
  go(0.5, (i) => ({ grab: i === 1 }));
  for (const g of [H, a.g, b.g]) assert.ok(!g.ents[a.seat].aboard && g.tanks[t.i].crew.every((i) => i < 0), 'out');
});
test('a guest races: it drives its own, sees the others, hears of the off, a spin and its boost', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'codmarsh', cleanRules({ mode: 'rally', cods: 20, caps: 1, tour: 0 }));
  const heard = [], go = (s, c = {}) => pass(s, () => { host.step(idle, DT); heard.push(...a.step({ ...idle, ...(typeof c === 'function' ? c() : c) }, DT).filter((e) => e.type === 'rally')); });
  go(2);
  const H = host.g, me = a.g.ents[a.seat], t = H.tanks[H.ents[a.seat].team], mine = a.g.tanks[t.i];
  assert.ok(t.by === a.seat && mine.by === a.seat && me.tank === t.i + 1, 'at the wheel');
  assert.ok(Math.abs(a.g.rally.go - H.rally.go) < 0.01);
  go(9, () => { const c = rallyBot(a.g, me, mine); return { x: -c.steer, z: c.gas, jump: c.hand, fire: c.nitro }; });
  assert.ok(heard.some((e) => e.what === 'go'));
  assert.ok(a.g.rally.cars[t.i].far > 25 && Math.abs(a.g.rally.cars[t.i].far - H.rally.cars[t.i].far) < 14, `${a.g.rally.cars[t.i].far} ${H.rally.cars[t.i].far}`);
  assert.ok(Math.hypot(t.x - mine.x, t.z - mine.z) < 8, 'and the host has it nearly there');
  for (const q of H.tanks) if (q !== t) assert.ok(Math.hypot(q.x - a.g.tanks[q.i].x, q.z - a.g.tanks[q.i].z) < 9, 'the others too');
  const foe = H.ents.find((e) => e.team !== H.ents[a.seat].team && !e.off);
  t.safe = 0; mine.boost = 0;
  dent(H, t, foe.id, 'mg', 900);
  fuel(H, t, 0.5);
  go(0.5);
  assert.ok(mine.lost > a.g.t && Math.abs(mine.spin) + Math.abs(mine.slip) > 0.3 && mine.boost > 0.4, `${mine.lost} ${mine.boost}`);
  assert.ok(heard.some((e) => e.what === 'spun' && e.tank === t.i));
});
test('School Run is the same for a guest: schools, what is loose, the ring, and being thrown', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'flats', cleanRules({ mode: 'shoal', cods: 5, tour: 0 }));
  calm(host);
  const heard = [], go = (s, c = {}) => pass(s, () => { host.step(idle, DT); heard.push(...a.step({ ...idle, ...c }, DT)); });
  go(1);
  const H = host.g, me = H.ents[a.seat];
  H.shoal.schools[a.seat] = [0, 2, 3]; H.shoal.schools[0] = [4];
  H.shoal.loose.push({ id: 99, of: 2, x: 9, y: 0, z: 9, t: H.t, hold: H.t + 50 });
  Object.assign(H.shoal, { x: 15, z: 15 });
  go(1.5, { z: 1 });
  assert.deepEqual(schoolOf(a.g, a.g.ents[a.seat]), [0, 2, 3]);
  assert.deepEqual(schoolOf(a.g, a.g.ents[0]), [4]);
  assert.ok(a.g.shoal.loose.some((f) => f.id === 99) && Math.abs(a.g.shoal.x - 15) < 0.1);
  assert.ok(Math.hypot(trail(a.g, a.g.ents[a.seat])[1][0] - trail(H, me)[1][0], trail(a.g, a.g.ents[a.seat])[1][2] - trail(H, me)[1][2]) < 2, 'in about the same places');
  Object.assign(me, { shield: 0 }); a.g.ents[a.seat].shield = 0;
  const mine = a.g.ents[a.seat], was = [mine.x, mine.z];
  H.events.push({ type: 'knock', id: a.seat, x: mine.x + 1, z: mine.z, n: 2.3 });
  go(0.5);
  assert.ok(Math.hypot(mine.x - was[0], mine.z - was[1]) > 1.5, 'thrown');
});

test('the small games are the same for a guest: who is how big, dinner, the juggernaut, and who got the wrong one', () => {
  for (const mode of ['food', 'king', 'crowd', 'murk']) {
    const { host, all: [a], pass } = room({ lag: 0.03 });
    host.start('medium', true, 'flats', cleanRules({ mode, cods: 6, tour: 0 }));
    calm(host);
    const go = (s) => pass(s, () => { host.step(idle, DT); for (const e of host.g.ents) if (e.bot) Object.assign(e, { think: 9, aim: null }); a.step(idle, DT); });
    go(1);
    const H = host.g, G = a.g, me = H.ents[a.seat];
    assert.equal(G.ents.length, H.ents.length, mode);
    if (mode === 'food') { grow(me, 4); H.food.bits.push({ id: 7, of: 2, x: 15, z: 15, y: 0, t: H.t }); go(0.6); assert.ok(G.ents[a.seat].mass === 4 && Math.abs(G.ents[a.seat].big - me.big) < 0.01 && G.food.bits.some((b) => b.id === 7)); }
    if (mode === 'king') { for (const e of H.ents) e.shield = 0; wound(H, H.ents[3], a.seat, 99, 0); go(0.6); assert.ok(G.king.id === a.seat && G.ents[a.seat].mass === 8); }
    if (mode === 'crowd') { const e = H.ents[20]; e.shield = 0; wound(H, e, a.seat, 99, 0); go(0.5); assert.ok(outed(G, G.ents[a.seat]) && extra(G, G.ents[20]) && !extra(G, G.ents[0])); }
    if (mode === 'murk') assert.ok(G.murk && !G.teams);
  }
});
test('a guest’s blade and the host’s meet, and both hear of it', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'flats', cleanRules({ mode: 'solo', cods: 2, arms: 0, tour: 0 }));
  calm(host);
  const heard = [], go = (s, c = {}, h = {}) => pass(s, () => { host.step({ ...idle, ...h }, DT); heard.push(...host.g.events.filter((e) => e.type === 'parry').map(() => 'host'), ...a.step({ ...idle, ...c }, DT)); });
  go(1);
  const H = host.g, [me, them] = [H.ents[0], H.ents[a.seat]], own = a.g.ents[a.seat];
  H.map.boxes = []; a.g.map.boxes = [];
  const y = me.y, face = () => { Object.assign(me, { x: 0, z: 0, yaw: 0, shield: 0, vx: 0, vz: 0 }); for (const e of [them, own]) Object.assign(e, { x: 0, y, z: -1.8, yaw: Math.PI, vx: 0, vz: 0, shield: 0 }); };
  face(); go(0.4, { yaw: Math.PI }); face();
  const before = [me.hp, them.hp];
  go(DT, { yaw: Math.PI, slap: true }); go(0.06, { yaw: Math.PI }); go(DT, { yaw: Math.PI }, { slap: true }); go(0.05, { yaw: Math.PI });
  go(0.5, { yaw: Math.PI });
  assert.ok(heard.some((e) => e.type === 'parry' && [e.id, e.o].includes(a.seat)), 'heard');
  assert.deepEqual([me.hp, them.hp], before);
});
test('a guest throws a charge, sees where it is stuck, and sets it off; and is blinded like anybody else', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'flats', cleanRules({ mode: 'solo', cods: 4, kits: 2, tour: 0 }));
  calm(host);
  const heard = [], go = (s, c = {}) => pass(s, () => { host.step(idle, DT); heard.push(...a.step({ ...idle, w: 15, ...c }, DT)); });
  go(1);
  const H = host.g, me = H.ents[a.seat], own = a.g.ents[a.seat], foe = H.ents[a.seat === 2 ? 3 : 2];
  for (const e of H.ents) e.shield = 0; own.shield = 0;
  for (const e of [me, own]) { e.lo = cleanLoadout([2, 32 * 3, 9, 0, 8, 6]); Object.assign(e, { nades: 3, nades2: 3, second: 0 }); }
  H.map.boxes = []; a.g.map.boxes = [];
  const stay = (d) => Object.assign(foe, { x: own.x, z: own.z - d, y: own.y, yaw: Math.PI, vx: 0, vz: 0, dead: 0, off: false });
  stay(5); go(0.5); stay(5);
  go(DT, { toss: true, pitch: 0.05 }); go(1.2);
  const ours = (g) => g.mines.filter((q) => q.by === a.seat), [m] = ours(a.g); // bots lay some too
   assert.ok(m && m.kind === 8 && m.by === a.seat, 'there it is');
  if (m.on >= 0) { foe.x += 3; go(0.4); const [now] = ours(a.g); assert.ok(Math.hypot(now.x - a.g.ents[m.on].x, now.z - a.g.ents[m.on].z) < 1.2); }
  go(DT, { blast: true }); go(0.6);
  assert.ok(!ours(a.g).length && !ours(H).length && heard.some((e) => e.type === 'boom' && e.kind === 8) && heard.filter((e) => e.type === 'press').length === 1);
  H.events.push({ type: 'flash', id: 0, x: own.x, y: own.y + 1, z: own.z - 3, nade: 1, hit: [a.seat, 2.5] }); go(0.3);
  assert.ok(own.dazed > 1.8 && own.dazed < 2.5);
});
test('fire: a guest sees what has caught, and one who comes late what is burning and what has burnt', () => {
  const { net, host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'house', cleanRules({ mode: 'solo', cods: 2, tour: 0 })); calm(host);
  const go = (s) => pass(s, () => { host.step(idle, DT); a.step(idle, DT); }), all = host.g.map.whole.boxes.map((b, i) => [b, i]).filter(([b, i]) => b.under > 1 && burns(host.g.map, i));
  go(0.5); const [[b, of], [c, other]] = all; assert.ok(ignite(host.g, of, b.x, b.h, b.z, 0)); go(0.5);
  assert.deepEqual(a.g.fires.map((f) => [f.of, f.x, f.by]), host.g.fires.map((f) => [f.of, f.x, f.by]));
  (host.g.map.burnt ??= new Set()).add(other); assert.ok(c);
  const [x, y] = net.pair(), late = new Guest(y, 'Late', { ...quiet }); host.accept(x); go(0.5); for (let i = 0; i < 30; i++) { pass(DT, () => { host.step(idle, DT); late.step(idle, DT); }); }
  assert.ok(late.g.map.burnt.has(other) && late.g.fires.some((f) => f.of === of && Math.abs(f.t - host.g.fires[0].t) < 1e-9));
});
test('The Roe-d: a guest hears of the charge and the rocks, and so does one who comes late', () => {
  const { net, host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'roed', cleanRules({ mode: 'road', tour: 0, bots: 0 }));
  const go = (s) => pass(s, () => { host.step(idle, DT); a.step(idle, DT); }), solid = (g) => g.map.boxes.some((b) => Math.abs(b.x) < 2 && Math.abs(b.z - 86) < 4 && !b.leaf);
  go(1); assert.ok(a.g.road && a.g.map.id === 'roed' && a.g.wave.rest > 5 && solid(a.g));
  Object.assign(host.g.wave, { n: 1, left: 0, rest: 1e6 }); for (const e of host.g.ents) if (!e.zombie && !e.off) Object.assign(e, { x: -4.4, z: 86, y: 2.2 });
  go(1); assert.ok(ready(a.g) && host.g.road.work > 0.2); go(2.5); assert.ok(a.g.road.fuse > a.g.t && Math.abs(a.g.road.fuse - host.g.road.fuse) < 0.2, 'it ticks for both');
  for (const e of host.g.ents) if (!e.zombie && !e.off) Object.assign(e, { x: -20, z: 86, y: 1.6 }); go(6.5);
  assert.ok(!solid(host.g) && !solid(a.g) && a.g.road.at === 1 && a.g.road.open === 1);
  const [x, y] = net.pair(), late = new Guest(y, 'Late', { ...quiet }); host.accept(x); go(0.5); for (let i = 0; i < 60; i++) pass(DT, () => { host.step(idle, DT); late.step(idle, DT); });
  assert.ok(!solid(late.g) && late.g.road.at === 1);
});
test('silly stuff for a guest: everybody’s size, and what it may not be', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'flats', cleanRules({ mode: 'solo', cods: 4, tour: 0, silly: sillies('tiny', 'feast', 'eyes') }));
  calm(host);
  const go = (s) => pass(s, () => { host.step(idle, DT); a.step(idle, DT); });
  go(1); assert.ok(a.g.rules.silly === host.g.rules.silly && a.g.ents.slice(0, 4).every((e) => e.big === 0.5 && e.small < 1));
  const e = host.g.ents.find((q) => q.id !== a.seat); e.streak = 5; go(0.5); assert.ok(Math.abs(a.g.ents[e.id].big - e.big) < 0.01 && e.big > 0.9);
});
test('Lights Out for a guest: whose light is on, its own switch, and the host hears of it', () => {
  const { host, all: [a], pass } = room({ lag: 0.03 });
  host.start('medium', true, 'flats', cleanRules({ mode: 'solo', cods: 4, dark: 2, tour: 0 }));
  calm(host);
  const go = (s, c = {}) => pass(s, () => { host.step(idle, DT); a.step({ ...idle, ...c }, DT); });
  go(1);
  const own = a.g.ents[a.seat], me = host.g.ents[a.seat], other = host.g.ents.find((e) => e.id !== a.seat);
  assert.ok(a.g.rules.dark === 2 && typeof own.torch === 'boolean' && own.torch === me.torch);
  const was = own.torch; go(DT, { torch: true }); assert.equal(own.torch, !was, 'at once'); go(0.4);
  assert.ok(own.torch === !was && me.torch === !was);
  other.torch = false; go(0.3); assert.equal(a.g.ents[other.id].torch, false); other.torch = true; go(0.3); assert.equal(a.g.ents[other.id].torch, true);
});
test('a building falls for a guest as it does for the host, and for whoever comes after', () => {
  const r = room({ lag: 0.03 }), { host, all: [a], pass } = r;
  host.start('medium', true, 'codchester', cleanRules({ mode: 'solo', cods: 5, tour: 0 }));
  calm(host);
  const heard = [], go = (s) => pass(s, () => { host.step(idle, DT); heard.push(...a.step(idle, DT)); });
  go(1);
  const H = host.g, s = storeysOf(H.map).filter((q) => q.ground).sort((p, q) => q.above.length - p.above.length)[0];
  H.falls.push({ n: s.n, at: H.t + 0.3, by: 0 }); H.events.push({ type: 'groan', id: 0, n: s.n, s: 0.3 });
  go(1.5);
  assert.ok(heard.some((e) => e.type === 'groan') && heard.some((e) => e.type === 'fall' && e.n === s.n));
  const shape = (m) => JSON.stringify(m.boxes.map((q) => [q.of, q.x, q.z, q.h, q.under]));
  assert.ok(a.g.map.down.has(s.n) && shape(a.g.map) === shape(H.map) && a.g.map.dents.every((v, i) => v === H.map.dents[i]));
  assert.ok(Math.abs(H.map.digs.at(-1)[1] + 1000 + s.n) < 1e-9);
});
test('as many bots as were asked for, whoever comes and goes, and more or fewer in the middle of it', () => {
  for (const [mode, map] of [['solo', 'flats'], ['teams', 'flats'], ['flag', 'market'], ['bomb', 'market'], ['zombies', 'market']]) for (const headless of [false, true]) {
    const net = network(0.02), host = new Host({ name: 'Host', headless, bots: true, seed: 3 }), join = () => { const [x, y] = net.pair(); host.accept(x); return [new Guest(y, 'Pal', { ...quiet }), y]; };
    const pass = (s) => { for (let i = 0; i < s * 60; i++) { net.run(DT); if (host.playing) host.step(idle, DT); for (const p of pals) if (p[0].playing) p[0].step(idle, DT); } };
    const pals = [join()]; pass(0.3);
    const bots = (g = host.g) => g.ents.filter((e) => !e.off && e.bot && !e.zombie).length, people = () => host.g.ents.filter((e) => !e.off && !e.bot && !e.zombie).length, here = headless ? 0 : 1, why = `${mode} ${headless}`;
    host.start('easy', true, map, cleanRules({ mode, bots: 5, tour: 0, kegs: 0, damage: 0.5 })); pass(0.6);
    assert.deepEqual([bots(), people()], [5, 1 + here], why);
    pals.push(join()); pass(0.6); assert.deepEqual([bots(), people(), bots(pals[1][0].g), bots(pals[0][0].g)], [5, 2 + here, 5, 5], `${why}: one more came`);
    if (host.g.teams) { const size = [0, 1].map((t) => host.g.ents.filter((e) => !e.off && e.team === t).length); assert.ok(Math.abs(size[0] - size[1]) <= 2, `${why} ${size}`); }
    pals.pop()[1].close(); pass(0.6); assert.deepEqual([bots(), people()], [5, 1 + here], `${why}: and left`);
    const many = mode === 'zombies' ? 7 - here : 12; // eight defend, and no more
    host.setBots(12); pass(0.6); assert.deepEqual([bots(), bots(pals[0][0].g)], [many, many], why);
    host.setBots(0); pass(0.6); assert.deepEqual([bots(), people(), bots(pals[0][0].g)], [0, 1 + here, 0], why);
    for (const n of [-1, 64, 2.5, 'x', NaN, undefined]) host.setBots(n); assert.equal(bots(), 0);
    host.setBots(3); pass(2); assert.equal(bots(), 3);
  }
});
test('as it was: without a number, bots fill the places that are empty, and a friend takes one of them', () => {
  const { host, pass } = room(); host.start('easy', true, 'flats', cleanRules({ mode: 'solo', cods: 6, tour: 0 })); pass(0.3, () => host.step(idle, DT));
  assert.deepEqual([host.g.ents.filter((e) => !e.off && e.bot).length, host.g.ents.filter((e) => !e.off).length], [4, 6]);
  const r = cleanRules({ bots: 63, cods: 5 }); assert.deepEqual([seated(r, 1).cods, seated(r, 4).cods, seated(cleanRules({ cods: 5 }), 3).cods, seated(cleanRules({ mode: 'six', bots: 2 }), 1).cods], [64, 64, 5, 7]);
  assert.ok(settled(r, 'cods') && !settled(cleanRules(), 'cods') && settled(cleanRules({ mode: 'six' }), 'bots'));
});
