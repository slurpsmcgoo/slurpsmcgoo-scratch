// All Gilled Up and what came with it: ghillie suits, bots that stalk, mines, bullets through walls, the big guns and their skins.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, equip, fire, flyShots, helps, punch, spawn, spots, step, target } from '../sim.js';
import { ARMS, CODMORE, HOPPER, NADES, OWN, WRAPS, cleanLoadout, gunWith, wrapOf, wrapped } from '../arsenal.js';
import { cleanRules } from '../rules.js';
import { groundAt, mapById } from '../maps.js';
import { leafy } from '../stalk.js';

const idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const pair = (map = 'gilled') => {
  const g = createGame({ map, bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'solo', kits: 2, cods: 2 }) }), [me, it] = g.ents;
  for (const e of g.ents) Object.assign(e, { bot: false, shield: 0 });
  g.t = 20;
  return [g, me, it];
};
const put = (g, e, x, z, more) => Object.assign(e, { x, z, px: x, pz: z, y: groundAt(g.map, x, z) + 0.5, vx: 0, vy: 0, vz: 0, dead: 0, loud: -9, soft: -9 }, more);

test('in a ghillie suit, keeping still is not being seen, and the aim help keeps the secret', () => {
  const [g, me, it] = pair();
  put(g, me, 0, 0, { yaw: 0 }); put(g, it, 0, -20);
  const seen = (more, d = 20) => { Object.assign(it, { vx: 0, loud: -9, soft: -9 }, more); return [spots(g, me, it, d), helps(g, it, d)]; };
  assert.deepEqual(seen({}), [false, false]);
  assert.deepEqual(seen({}, 3), [false, false], 'even close by');
  assert.deepEqual(seen({ vx: 3 })[1], false, 'nor for a slow swim');
  assert.deepEqual(seen({ vx: 5 }), [true, true]);
  assert.deepEqual(seen({ loud: g.t }), [true, true]);
  assert.deepEqual(seen({ soft: g.t }), [false, false], 'a silencer, from twenty metres');
  assert.deepEqual(seen({ soft: g.t }, 8), [true, true]);
  me.yaw = Math.PI;
  assert.equal(seen({ loud: g.t })[0], false, 'a bot looking the other way does not see who fired');
  const [h, a, b] = pair('arena');
  assert.ok(spots(h, a, b, 20) && helps(h, b, 20), 'and anywhere else nothing has changed');
});
test('bots there keep still in the weed, and still find each other', () => {
  const g = createGame({ map: 'gilled', level: 'medium', bots: 15, seats: 16, seed: 5, rules: cleanRules({ mode: 'teams', cods: 16, kits: 2, goal: 500, time: 30 }) });
  g.ents[0].bot = true;
  let still = 0, hid = 0, all = 0, kills = 0;
  for (let i = 0; i < 60 * 90; i++) {
    step(g, idle, 1 / 60);
    for (const e of g.events.splice(0)) kills += e.type === 'cod';
    if (i > 600 && i % 30 === 0) for (const e of g.ents) if (!e.dead) { all++; const s = Math.hypot(e.vx, e.vz) < 1.4; still += s; hid += s && leafy(g.map, e); }
  }
  assert.ok(still / all > 0.3 && still / all < 0.75 && hid / still > 0.55, `still ${still / all}, of that in weed ${hid / still}`);
  assert.ok(kills > 5, `${kills} codded`);
});
test('some bullets go through one wall of a building: from rifles and bigger, and weaker', () => {
  const [g] = pair('city');
  for (const e of g.ents) e.dead = 9;
  const wall = g.map.boxes.find((b) => !b.rock && b.w <= 0.3 && b.d > 1 && b.h - (b.under ?? 0) > 2);
  const rate = (arm) => { let n = 0; for (let id = 1; id <= 1000; id++) { const s = { id, by: 0, x: wall.x - 1, y: wall.h - 0.6, z: wall.z, vx: 700, vy: 0, vz: 0, life: 0.05, spin: 0, arm: arm * 32, x0: 0, z0: 0 }; g.shots = [s]; for (let k = 0; k < 4 && g.shots.length; k++) flyShots(g, 1 / 200, () => {}); n += !!s.thru; g.events.length = 0; } return n / 1000; };
  for (const [i, a] of ARMS.entries()) {
    const most = punch({ arm: i * 32 }), got = a.pierce ? 0 : rate(i);
    if (['smg', 'pistol', 'shotgun'].includes(a.kind)) assert.equal(most + got, 0, a.name); else if (!a.pierce) assert.ok(got > 0.05 && got <= most + 0.01, `${a.name} ${got}`);
  }
  assert.equal(punch({ arm: 65 }), punch({ arm: 64 }) / 2, 'half as often with a silencer');
  assert.equal(punch({ arm: 64, thru: 1 }), 0, 'never a second one');
  assert.ok(punch({}) === 0 && punch({ rocket: true }) === 0 && punch({ garand: true }) > 0);
});
test('the big one goes through every wall and whoever is behind it, and slows you down', () => {
  const [g, me, it] = pair('city'), big = ARMS.findIndex((a) => a.pierce), wall = g.map.boxes.find((b) => !b.rock && b.w <= 0.3 && b.d > 1 && b.h - (b.under ?? 0) > 2 && Math.abs((b.under ?? 0) - 0) < 0.1 && Math.abs(b.x) < 60 && Math.abs(b.z) < 60);
  me.came = g.t; assert.ok(equip(g, me, [big, 0, 8, 0, 0, 1, 0, 0]));
  put(g, me, wall.x - 3, wall.z, { yaw: -Math.PI / 2, w: 15 }); put(g, it, wall.x + 3, wall.z, { hp: 5, armor: 0 });
  it.y = me.y;
  assert.equal(fire(g, me, [1, 0, 0]), 'fire');
  for (let i = 0; i < 20; i++) flyShots(g, 1 / 60, () => assert.fail('it does not stop at anybody'));
  assert.ok(it.dead > 0 && g.events.some((e) => e.type === 'cod' && e.arm === big));
  assert.ok(gunWith(big, 0).weight < 0.75 && gunWith(big, 0).kick > 2 * gunWith(2, 0).kick);
  assert.equal(ARMS.filter((a) => a.bolt).length, 2);
});
test('mines: laid instead of thrown, theirs to walk into, not ours', () => {
  for (const kind of [CODMORE, HOPPER]) for (const friend of [false, true]) {
    const g = createGame({ map: 'arena', bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'teams', kits: 2, cods: 2 }) }), [me, it] = g.ents;
    for (const e of g.ents) Object.assign(e, { shield: 0 });
    it.bot = false; me.came = g.t; equip(g, me, [2, 0, 8, 0, kind, 0, 0, 0]);
    if (friend) it.team = me.team;
    const spot = [me.x, me.z];
    Object.assign(me, { yaw: 0, pitch: 0 });
    for (let i = 0; i < 40; i++) { step(g, { ...idle, toss: i === 5 }, 1 / 60); }
    assert.ok(NADES[kind].mine && g.mines.length === 1 && me.nades === NADES[kind].many - 1 && !g.nades.some((n) => n.by === me.id), `${NADES[kind].name} ${g.mines.length} ${me.nades}`);
    const m = g.mines[0], f = [-Math.sin(m.yaw), -Math.cos(m.yaw)];
    Object.assign(me, { x: spot[0] - f[0] * 12, z: spot[1] - f[1] * 12 });
    for (let i = 0; i < 100; i++) step(g, idle, 1 / 60);
    assert.equal(g.mines.length, 1, 'nobody near it');
    let hurt = 0;
    for (let i = 0; i < 90; i++) { Object.assign(it, { x: m.x + f[0] * 1.4 + Math.sin(i / 5) * 0.4, z: m.z + f[1] * 1.4, y: m.y + 0.5, vx: 4 }); step(g, idle, 1 / 60); hurt += g.events.splice(0).some((e) => e.type === 'cod' && e.id === it.id); }
    assert.equal(g.mines.length, friend ? 1 : 0, `${NADES[kind].name}, friend ${friend}`);
    assert.equal(hurt > 0, !friend);
  }
});
test('skins are won gun by gun, and each has one of its own', () => {
  assert.equal(OWN.length, ARMS.length);
  assert.equal(new Set(OWN.map((q) => q.name)).size, ARMS.length);
  assert.ok(WRAPS.every((q, w) => w === 0 || q.at > WRAPS[w - 1].at || q.at >= WRAPS[w - 1].at));
  assert.ok(wrapped(0, 0) && !wrapped(1, 9) && wrapped(1, 10) && !wrapped(WRAPS.length - 1, 999) && wrapped(WRAPS.length - 1, 1000));
  assert.equal(wrapOf(3, 0), null);
  for (const [i] of ARMS.entries()) for (let w = 1; w < WRAPS.length; w++) assert.ok(wrapOf(i, w).skin.body && wrapOf(i, w).name.length > 2);
  assert.deepEqual(cleanLoadout([2, 0, 8, 0, 0, 1, 999, -1]).slice(6), [0, 0]);
});
test('the map: anybody can get anywhere on it from any start, and there is weed all over', () => {
  const m = mapById('gilled');
  assert.ok(m.ghillie && m.size >= 90 && m.beds.length > 100 && m.tufts.length > 400);
  const high = []; for (let x = -90; x <= 90; x += 10) for (let z = -90; z <= 90; z += 10) high.push(groundAt(m, x, z));
  assert.ok(Math.max(...high) - Math.min(...high) > 4, 'hills');
});
