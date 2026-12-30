import test from 'node:test';
import assert from 'node:assert/strict';
import { around } from '../dig.js';
import { MAPS, groundAt, mapById } from '../maps.js';
import { Guest, Host } from '../online.js';
import { createGame, createRange, fire, flood, heading, placeAt, step } from '../sim.js';
import { HIGH, LOAD, LONG, TOUGH, WIDE, board, boardable, leave, lookout, offTank, SWITCH, reload, rayTank, sighted, streets, tankOf, usable } from '../tank.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: 0 };
/** Codopolis with cod that do nothing. The first two are on one team and the next two on the other. */
function city(rules = {}, cods = 4) {
  const g = createGame({ map: 'metro', bots: cods - 1, rules: { mode: 'teams', cods, ...rules }, seed: 4 });
  g.ents.forEach((e, i) => { e.team = i < cods / 2 ? 0 : 1; Object.assign(e, { shield: 0, x: 90, z: -20 + i * 4, y: 0 }); if (i) hold(e); });
  g.picks.length = 0;
  return g;
}
const hold = (e) => Object.assign(e, { bot: false, remote: true });
const run = (g, secs, input = {}) => { const news = []; for (let i = 0; i < secs * 60; i++) { step(g, { ...idle, ...input }, DT); news.push(...g.events.splice(0)); input = { ...input, grab: false }; } return news; };
const beside = (g, e, t = g.tanks[0]) => Object.assign(e, { x: t.x + WIDE + 0.8, z: t.z, y: 0, shield: 0 });

test('tanks: only where an arena has them, in the modes that suit them, and not when they are off', () => {
  assert.equal(city().tanks.length, 2);
  for (const [rules, map] of [[{ tanks: 0 }, 'metro'], [{ mode: 'bomb' }, 'metro'], [{ mode: 'zombies' }, 'metro'], [{ mode: 'party' }, 'metro'], [{}, 'city']]) assert.equal(createGame({ map, rules: { cods: 4, ...rules } }).tanks.length, 0);
  for (const m of MAPS.filter((q) => q.tanks)) {
    const at = m.tanks.map(([x, z]) => `${x},${z}`);
    for (const [x, z] of m.tanks) {
      assert.ok(at.includes(`${-x},${-z}`), 'the same turned half way round');
      for (const [i, j] of [[0, 0], [1.6, 2.5], [-1.6, 2.5], [1.6, -2.5], [-1.6, -2.5]]) assert.ok(!around(m, x + i, z + j).some((b) => (b.under ?? 0) < HIGH && Math.abs(x + i - b.x) < b.w + 0.3 && Math.abs(z + j - b.z) < b.d + 0.3), 'room to stand');
    }
  }
});
test('somebody climbs in, drives off, and gets out beside it', () => {
  const g = city(), me = g.ents[0], t = g.tanks[0];
  assert.equal(boardable(g, me), null, 'too far');
  beside(g, me);
  assert.equal(boardable(g, me), t);
  let news = run(g, 0.1, { grab: true });
  assert.ok(news.some((e) => e.type === 'tank' && e.what === 'in' && e.id === 0) && me.tank === 1 && t.by === 0);
  const from = [t.x, t.z];
  run(g, 2.5, { z: 1, yaw: Math.PI });
  assert.ok(t.z - from[1] > 10 && Math.abs(t.x - from[0]) < 0.5, `down the street: ${t.x} ${t.z}`);
  assert.deepEqual([me.x, me.z], [t.x, t.z]);
  run(g, 2.5, { z: 1, yaw: Math.PI / 2 });
  assert.ok(Math.abs(Math.sin(t.hull) - 1) < 0.02, 'it has turned that way');
  news = run(g, 0.1, { grab: true });
  assert.ok(news.some((e) => e.what === 'out') && !me.tank && t.by === -1);
  assert.ok(offTank(t, me.x, me.z) > 0.5 && offTank(t, me.x, me.z) < 1.5);
  assert.ok(!around(g.map, me.x, me.z).some((b) => b.h > 0.6 && (b.under ?? 0) < 1 && Math.abs(me.x - b.x) < b.w + 0.5 && Math.abs(me.z - b.z) < b.d + 0.5));
});
test('people turn out bots on their own team, but never enemies or each other', () => {
  const g = city(), [me, mate, foe] = g.ents, t = g.tanks[0];
  mate.bot = true;
  beside(g, mate);
  board(g, mate, t);
  beside(g, me);
  assert.equal(boardable(g, me), t);
  g.events.length = 0;
  const news = run(g, 0.02, { grab: true });
  assert.deepEqual(news.filter((e) => e.type === 'tank').map((e) => [e.what, e.id]), [['out', 1], ['in', 0]]);
  assert.ok(!mate.tank && me.tank && t.by === 0);
  leave(g, me);
  foe.bot = true;
  beside(g, foe);
  board(g, foe, t);
  beside(g, me);
  assert.equal(boardable(g, me), null, 'an enemy is in it');
  g.teams = null;
  assert.equal(boardable(g, me), null, 'and with every cod for itself they all are');
  g.teams = [0, 0];
  leave(g, foe);
  hold(mate);
  beside(g, mate);
  board(g, mate, t);
  beside(g, me);
  assert.equal(boardable(g, me), null, 'that is a person');
  me.bot = true;
  mate.bot = true;
  assert.equal(boardable(g, me), null, 'and bots leave each other be');
});
test('its shells burst where the crosshair is, and one every so often', () => {
  const g = city(), [me, , foe] = g.ents, t = g.tanks[0];
  beside(g, me);
  board(g, me, t);
  Object.assign(foe, { x: t.x + 1, z: t.z + 26, y: 0, nx: undefined });
  const eye = lookout(g.map, t, Math.PI, 0), d = [foe.x - eye[0], 0.8 - eye[1], foe.z - eye[2]], yaw = Math.atan2(-d[0], -d[2]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  Object.assign(me, { yaw, pitch, cool: 0 });
  const seen = sighted(g, me, 0.1);
  assert.ok(seen?.id === 2 && seen.off < 0.05);
  let news = run(g, 1.2, { fire: true, yaw, pitch });
  assert.equal(news.filter((e) => e.type === 'shot').length, 1);
  assert.ok(news.some((e) => e.type === 'boom' && e.tank) && news.some((e) => e.type === 'cod' && e.id === 2 && e.how === 'tank'));
  news = run(g, LOAD * 3, { fire: true, yaw, pitch });
  assert.ok(news.filter((e) => e.type === 'shot').length <= 3);
});
test('whoever is inside is safe until it goes, and then goes with it. A microwave cooks them in it', () => {
  const g = city(), [me, , foe] = g.ents, t = g.tanks[0];
  beside(g, foe);
  board(g, foe, t);
  Object.assign(me, { x: t.x, z: t.z + 12, y: 0 });
  const shoot = (n, w, more = {}) => { for (let i = 0; i < n && !foe.dead; i++) { Object.assign(me, { w, cool: 0, reload: 0, mag: 12, charge: 0, yaw: 0, pitch: 0, ...more }); fire(g, me, heading(0, 0.02)); run(g, 0.5); } };
  shoot(4, 0);
  assert.ok(foe.hp === 5 && t.hp < TOUGH && t.hp > TOUGH - 2, `the cod gun hardly dents it: ${t.hp}`);
  shoot(1, 2, { rockets: 3 });
  assert.ok(t.hp < TOUGH - 8 && t.hp > TOUGH - 14, `a rocket does: ${t.hp}`);
  shoot(9, 2, { rockets: 3 });
  assert.ok(foe.dead && !foe.tank && t.by === -1 && t.wait > 0 && !usable(t));
  assert.equal(me.score, 1);
  run(g, 41);
  assert.ok(usable(t) && t.hp === TOUGH && t.x === t.home[0], 'another one, at home');
  Object.assign(foe, { dead: 0, hp: 5, shield: 0 });
  beside(g, foe);
  board(g, foe, t);
  Object.assign(me, { x: t.x, z: t.z + 6, y: 0 });
  let n = 0;
  while (!foe.dead && n++ < 40) { Object.assign(me, { w: 5, watts: 60, cool: 0, yaw: 0, pitch: 0 }); fire(g, me, heading(0, 0)); run(g, 0.1); }
  assert.ok(foe.dead && n > 10 && n < 25, `after ${n / 10} s`);
  run(g, 0.05);
  assert.ok(usable(t) && t.by === -1 && t.hp > 0, 'and the tank is free');
});
test('it runs over enemies, not team mates, and crushes cars', () => {
  const g = city(), [me, mate, foe] = g.ents, t = g.tanks[0];
  beside(g, me);
  board(g, me, t);
  Object.assign(foe, { x: t.x, z: t.z + 8, nx: undefined });
  Object.assign(mate, { x: t.x + 0.4, z: t.z + 10, nx: undefined });
  const news = run(g, 2, { z: 1, yaw: Math.PI });
  assert.ok(news.some((e) => e.type === 'cod' && e.id === 2 && e.how === 'squash') && !mate.dead);
  const car = g.map.boxes.find((b) => !b.rock && b.h > 0.8 && b.h < 2 && !(b.under > 0) && Math.abs(b.x + 36.5) < 1.5 && Math.abs(b.z + 46) < 3);
  Object.assign(t, { x: -36.5, z: -56, hull: Math.PI, v: 0 });
  const digs = g.map.digs.length;
  run(g, 4, { z: 1, yaw: Math.PI });
  assert.ok(car && g.map.digs.length > digs && t.z > -44, `through it: ${t.z}`);
});
test('it stays out of buildings and in the arena, whatever its driver does', () => {
  const g = city(), me = g.ents[0], t = g.tanks[0];
  beside(g, me);
  board(g, me, t);
  let r = 7;
  for (let k = 0; k < 60; k++) {
    r = (r * 16807) % 2147483647;
    run(g, 1, { z: 1, yaw: (r % 628) / 100 });
    assert.ok([t.x, t.y, t.z, t.hull, t.v].every(Number.isFinite) && Math.abs(t.x) < 100 && Math.abs(t.z) < 100 && t.y > -2 && t.y < 3);
    for (const b of around(g.map, t.x, t.z)) assert.ok(b.h < 2.5 || (b.under ?? 0) > 2 || Math.abs(t.x - b.x) > b.w + 0.7 || Math.abs(t.z - b.z) > b.d + 0.7, `inside something at ${t.x} ${t.z}`);
  }
});
test('the streets join up, and bots drive along them, fight and are fought', () => {
  const net = streets(mapById('metro')), seen = new Set([0]), queue = [0];
  while (queue.length) for (const [o] of net.links[queue.shift()]) if (!seen.has(o)) { seen.add(o); queue.push(o); }
  assert.ok(seen.size >= 22, `${seen.size} crossings`);
  const g = createGame({ map: 'metro', bots: 31, rules: { mode: 'teams', cods: 32 }, seed: 2 }), was = g.tanks.map((t) => [t.x, t.z]);
  g.ents[0].bot = true;
  let far = 0, shells = 0, driven = 0;
  for (let i = 0; i < 60 * 100; i++) {
    step(g, idle, DT);
    for (const e of g.events.splice(0)) if (e.type === 'shot' && e.shot.tank) shells++;
    g.tanks.forEach((t, k) => { if (t.by >= 0) { driven++; assert.equal(g.ents[t.by].tank, k + 1); far += Math.min(1, Math.hypot(t.x - was[k][0], t.z - was[k][1])); } was[k] = [t.x, t.z]; });
    for (const e of g.ents) if (e.tank) assert.ok(tankOf(g, e).by === e.id && !e.dead);
  }
  assert.ok(driven > 60 * 40 && far > 100 && shells > 5, `${driven / 60} s, ${far} m, ${shells} shells`);
});
test('online: a guest gets in, drives and fires, and everybody agrees where it is', () => {
  let now = 0;
  const air = [], host = new Host({ name: 'Host', bots: false, seed: 3 }), guests = [];
  for (let n = 0; n < 2; n++) {
    const ends = [[], []], [a, b] = [0, 1].map((i) => ({ send: (m) => air.push({ at: now + 0.06, go: () => ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].push(f), onClose() {}, close() {} }));
    host.accept(a);
    guests.push(new Guest(b, `Guest${n}`, { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} }));
  }
  let drive = {}, news = [];
  const [q, other] = guests, pass = (s) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) news.push(...host.step(idle, DT)); for (const p of guests) if (p.playing) p.step(p === q ? { ...idle, ...drive } : idle, DT); drive = { ...drive, grab: false }; } };
  pass(0.3);
  host.start('hard', false, 'metro', { mode: 'solo', cods: 4 });
  pass(1);
  const me = q.g.ents[q.seat], t = host.g.tanks[0];
  Object.assign(me, { x: t.x + WIDE + 0.9, z: t.z, y: 0 });
  pass(0.5);
  drive = { grab: true };
  pass(0.5);
  assert.ok(t.by === q.seat && me.tank === 1 && other.g.tanks[0].by === q.seat && other.g.ents[q.seat].tank === 1);
  drive = { z: 1, yaw: Math.PI };
  pass(2);
  assert.ok(t.z > t.home[1] + 6, `${t.z}`);
  drive = { yaw: Math.PI };
  pass(1.5);
  for (const g of [q.g, other.g]) assert.ok(Math.hypot(g.tanks[0].x - t.x, g.tanks[0].z - t.z) < 0.3 && Math.abs(Math.sin(g.tanks[0].hull - t.hull)) < 0.08);
  news = [];
  drive = { yaw: Math.PI, pitch: -0.12, fire: true };
  pass(0.2);
  drive = { yaw: Math.PI };
  pass(2.5);
  assert.equal(news.filter((e) => e.type === 'shot' && e.shot.tank).length, 1);
  const holes = (g) => g.map.digs.map((d) => d.map((v) => Math.round(v * 100)).join()).join(' ');
  assert.ok(holes(host.g).length && holes(host.g) === holes(other.g) && holes(host.g) === holes(q.g), 'the same holes');
  drive = { grab: true, yaw: Math.PI };
  pass(0.8);
  assert.ok(t.by === -1 && !me.tank && !host.g.ents[q.seat].tank && offTank(t, me.x, me.z) > 0.3 && Math.hypot(me.x - host.g.ents[q.seat].x, me.z - host.g.ents[q.seat].z) < 0.3);
  drive = { grab: true };
  pass(0.5);
  t.hp = 0.1;
  const foe = host.g.ents[other.seat];
  Object.assign(host.g.ents[q.seat], { shield: 0 });
  Object.assign(foe, { x: t.x, z: t.z + 4, nx: undefined, yaw: 0, w: 0, cool: 0 });
  fire(host.g, foe, heading(0, 0));
  pass(0.5);
  assert.ok(host.g.ents[q.seat].dead > 0 && !me.tank && other.g.tanks[0].wait > 0);
});
test('a line meets it where it is, whichever way it is turned', () => {
  const g = city(), t = g.tanks[0];
  Object.assign(t, { x: 0, z: 0, y: 0, hull: Math.PI / 2 });
  assert.ok(Math.abs(rayTank(g, 10, 1, 0, [-1, 0, 0], 50, 0)[0] - (10 - LONG)) < 1e-6);
  assert.ok(Math.abs(rayTank(g, 0, 1, 10, [0, 0, -1], 50, 0)[0] - (10 - WIDE)) < 1e-6);
  assert.equal(rayTank(g, 10, HIGH + 0.1, 0, [-1, 0, 0], 50, 0)[1], null);
});

test('the farm: eight tanks, all driven at once, over hills, without leaving the ground or the arena', () => {
  const g = createGame({ map: 'farm', bots: 15, rules: { mode: 'teams', cods: 16 }, seed: 5 });
  assert.equal(g.tanks.length, 8);
  g.ents[0].bot = true;
  g.tanks.forEach((t, i) => { const e = g.ents[i * 2]; Object.assign(e, { x: t.x, z: t.z, y: t.y }); board(g, e, t); });
  const far = g.tanks.map(() => 0), was = g.tanks.map((t) => [t.x, t.z]);
  let most = 0;
  for (let i = 0; i < 60 * 40; i++) {
    step(g, idle, DT);
    g.events.length = 0;
    most = Math.max(most, g.tanks.filter((t) => t.by >= 0).length);
    g.tanks.forEach((t, k) => {
      if (usable(t)) assert.ok(Math.abs(t.x) < 130 && Math.abs(t.z) < 130 && t.y > groundAt(g.map, t.x, t.z) - 0.6 && t.y < groundAt(g.map, t.x, t.z) + 1.6, `${t.x} ${t.y} ${t.z}`);
      if (t.by >= 0) far[k] += Math.min(0.3, Math.hypot(t.x - was[k][0], t.z - was[k][1]));
      was[k] = [t.x, t.z];
    });
  }
  assert.equal(most, 8);
  assert.ok(far.filter((d) => d > 30).length >= 6, far.map(Math.round).join());
});
test('the test range: a tank to drive, one to shoot at, and one going round, and every target can be reached', () => {
  const g = createRange(), [me] = g.ents, [mine, still, moving] = g.tanks, way = flood(g.map, me.x, me.z);
  for (const e of g.ents.slice(1)) if (!e.dummy.round && !e.dummy.at[2]) assert.ok(way[placeAt(g.map, e.x, e.z)] >= 0, `${e.dummy.at}`);
  assert.ok(Math.hypot(mine.x - me.x, mine.z - me.z) < 16, 'near where you start');
  const seen = new Set();
  for (let i = 0; i < 60 * 20; i++) { step(g, idle, DT); g.events.length = 0; seen.add(Math.floor((Math.atan2(moving.x - 34, moving.z + 44) + Math.PI) / 1.6)); }
  assert.ok(seen.size >= 4 && moving.by > 0, 'all the way round');
  beside(g, me, mine);
  run(g, 0.1, { grab: true });
  assert.equal(me.tank, 1);
  const news = [];
  for (const t of [still, moving]) {
    for (let k = 0; k < 9 && usable(t); k++) { Object.assign(me, { cool: 0 }); Object.assign(mine, { x: t.x, z: t.z + 9, y: 0 }); g.shots.push({ id: ++g.shotId, ago: 0, by: 0, x: t.x, y: t.y + 1, z: t.z + 3, vx: 0, vy: 0, vz: -60, life: 1, spin: 0, rocket: true, tank: true }); news.push(...run(g, 0.2)); }
    assert.ok(!usable(t));
  }
  assert.ok(news.some((e) => e.type === 'dent' && e.tank === 1 && e.left === 0) && news.some((e) => e.type === 'cod' && g.ents[e.id].dummy.round));
  Object.assign(mine, { x: 12, z: 30 }); // out of the way
  run(g, 8);
  assert.ok(usable(still) && usable(moving) && moving.by > 0, 'and they are soon back');
});
/** One tank, me in it, and a line of things to the north of it. */
function duel() {
  const g = city(), [me, , foe, other] = g.ents, [t, u] = g.tanks;
  g.map.boxes = g.map.boxes.filter((b) => b.rock); g.map.cells = null; g.map.kegs = [];
  Object.assign(t, { x: 0, z: 40, hull: 0 }); Object.assign(u, { x: 0, z: 10, hull: 0 });
  beside(g, me, t); board(g, me, t);
  beside(g, foe, u); board(g, foe, u);
  Object.assign(me, { yaw: 0, cool: 0 });
  const aim = (x, y, z) => { const eye = lookout(g.map, t, me.yaw, me.pitch), d = [x - eye[0], y - eye[1], z - eye[2]]; return { yaw: Math.atan2(-d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])) }; };
  const shoot = (x, y, z) => { me.cool = 0; Object.assign(me, aim(x, y, z)); Object.assign(me, aim(x, y, z)); const at = { yaw: me.yaw, pitch: me.pitch }; return [...run(g, 0.03, { ...at, fire: true }), ...run(g, 1, at)]; };
  return { g, me, foe, other, t, u, shoot };
}
test('two kinds of shell: three darts wreck a tank and five of the others do', () => {
  for (const [ap, want] of [[true, 3], [false, 5]]) {
    const { t, u, foe, shoot } = duel();
    t.ap = ap;
    let n = 0;
    while (usable(u) && n < 9) { shoot(u.x, 1.2, u.z); n++; }
    assert.deepEqual([n, foe.dead > 0], [want, true], ap ? 'darts' : 'high explosive');
  }
});
test('a dart goes through walls and cod, with no blast. The other kind bursts on the wall', () => {
  for (const ap of [true, false]) {
    const { g, t, u, other, shoot } = duel();
    t.ap = ap;
    g.map.boxes.push({ of: 0, x: 0, z: 26, w: 6, d: 0.5, h: 6 }, { of: 0, x: 0, z: 22, w: 6, d: 0.5, h: 6 }, { of: 0, x: 0, z: 24, w: 1, d: 1, h: 1.1 }); g.map.cells = null;
    Object.assign(other, { x: 0, z: 24, y: 1.1, shield: 0 });
    const news = shoot(0, 1, 10);
    assert.equal(u.hp < TOUGH, ap, 'the tank behind it');
    assert.equal(news.some((e) => e.type === 'boom'), !ap);
    if (ap) assert.ok(news.some((e) => e.type === 'cod' && e.id === 3 && e.how === 'dart'), 'and the cod in between');
  }
  const { g, t, u, other, shoot } = duel(), z = 25;
  u.x = 60;
  t.ap = true;
  Object.assign(other, { x: 1.8, z, y: 0 });
  shoot(0, 0.05, z);
  assert.equal(other.hp, 5, 'a near miss does nothing');
  t.ap = false;
  shoot(0, 0.05, z);
  assert.ok(other.dead > 0 || g.ents[3].hp < 5, 'where the other kind would');
});
test('changing shells takes a while, and it can’t fire meanwhile', () => {
  const { g, me, t } = duel();
  assert.ok(!t.ap);
  let news = run(g, DT, { load: true });
  assert.ok(t.ap && news.some((e) => e.type === 'load') && me.cool > SWITCH - 0.1);
  news = run(g, SWITCH - 0.2, { fire: true });
  assert.ok(!news.some((e) => e.type === 'shot'));
  news = run(g, 0.4, { fire: true });
  assert.ok(news.some((e) => e.type === 'shot' && e.shot.dart));
  assert.equal(reload(g, me, true), null, 'it already is');
  assert.equal(reload(g, g.ents[1]), null, 'nobody else can');
});
test('as fast as a cod', () => {
  const { g, t } = duel(), swim = createGame({ map: 'flats', bots: 0 }), e = swim.ents[0];
  swim.map.boxes = []; swim.map.cells = null;
  Object.assign(e, { x: 0, z: 14, y: 0 });
  run(g, 1, { z: 1 }); run(swim, 0.5, { z: 1 });
  const from = [t.z, e.x, e.z];
  g.tanks[1].x = 60;
  run(g, 1.5, { z: 1 }); const a = t.z; run(g, 1, { z: 1 });
  run(swim, 1, { z: 1 });
  const tank = Math.abs(t.z - a), cod = Math.hypot(e.x - from[1], e.z - from[2]);
  assert.ok(Math.abs(tank - cod) < cod * 0.12, `${tank} and ${cod}`);
});
