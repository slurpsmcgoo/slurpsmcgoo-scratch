// All Gilled Up and what came with it: ghillie suits, bots that stalk, mines, bullets through walls, the big guns and their skins.
import './plain.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, createRange, equip, eyes, fire, flood, flyShots, flyable, helps, inRange, placeAt, punch, rayWorld, spawn, spots, step, target } from '../sim.js';
import { ARMS, CODMORE, HOPPER, NADES, OWN, WRAPS, botTackle, cleanLoadout, gunWith, wrapOf, wrapped } from '../arsenal.js';
import { cleanRules, tackled } from '../rules.js';
import { LISTS } from '../lists.js';
import { HALLS, WILDS, groundAt, mapById } from '../maps.js';
import { OPENING } from '../deaddrop.js';
import { weedOf } from '../ghillie.js';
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
  const rate = (arm) => { let n = 0; for (let id = 1; id <= 1000; id++) { const s = { id, by: 0, x: wall.x - 1, y: wall.h - 0.6, z: wall.z, vx: 700, vy: 0, vz: 0, life: 0.05, spin: 0, arm: arm * 128, x0: 0, z0: 0 }; g.shots = [s]; for (let k = 0; k < 4 && g.shots.length; k++) flyShots(g, 1 / 200, () => {}); n += !!s.thru; g.events.length = 0; } return n / 1000; };
  for (const [i, a] of ARMS.entries()) {
    const most = punch({ arm: i * 128 }), got = a.pierce ? 0 : rate(i);
    if (['smg', 'pistol', 'shotgun', 'rocket'].includes(a.kind)) assert.equal(most + got, 0, a.name); else if (!a.pierce) assert.ok(got > 0.05 && got <= most + 0.01, `${a.name} ${got}`);
  }
  assert.equal(punch({ arm: 257 }), punch({ arm: 256 }) / 2, 'half as often with a silencer');
  assert.equal(punch({ arm: 256, thru: 1 }), 0, 'never a second one');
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
  assert.equal(ARMS.filter((a) => a.bolt && !a.old).length, 2);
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
  assert.ok(wrapped(0, 0) && !wrapped(1, 9) && wrapped(1, 10) && !wrapped(WRAPS.length - 1, 2499) && wrapped(WRAPS.length - 1, 2500));
  assert.equal(wrapOf(3, 0), null);
  for (const [i] of ARMS.entries()) for (let w = 1; w < WRAPS.length; w++) assert.ok(wrapOf(i, w).skin.body && wrapOf(i, w).name.length > 2);
  assert.deepEqual(cleanLoadout([2, 0, 8, 0, 0, 1, 999, -1]).slice(6), [0, 0]);
});
test('the map: anybody can get anywhere on it from any start, and there is weed all over', () => {
  for (const id of WILDS) {
  const m = mapById(id);
  assert.ok(m.id === id && m.ghillie && m.size >= 90 && m.beds.length > 100 && m.tufts.length > 400);
  const way = flood(m, ...m.spawns[0]);
  for (const [x, z] of [...m.spawns, ...m.bases, ...m.golds, ...mapById(id).picks.map((p) => p.slice(1))]) assert.ok(way[placeAt(m, x, z, groundAt(m, x, z))] >= 0, `${id} ${x},${z}`);
  const high = []; for (let x = -90; x <= 90; x += 10) for (let z = -90; z <= 90; z += 10) high.push(groundAt(m, x, z));
  assert.ok(Math.max(...high) - Math.min(...high) > 4, 'hills');
  }
  assert.equal(new Set(WILDS.map((id) => `${weedOf(mapById(id)).tints[0]}`)).size, WILDS.length, 'a suit for each');
});
test('the practice range with a loadout: just those guns, changed at once, and never out of anything', () => {
  const g = createRange(3, [14, 0, 9, 0, 4, 5, 0, 0]), [me] = g.ents, { clip, spare } = ARMS[14];
  assert.deepEqual([me.lo, me.w, me.prime], [[14, 0, 9, 0, 4, 5, 0, 0], 15, clip * (1 + spare)]);
  let loads = 0;
  for (let i = 0; i < 60 * 60; i++) { step(g, { ...idle, w: 15, fire: true }, 1 / 60); loads += g.events.splice(0).filter((e) => e.type === 'reload' && e.id === 0).length; }
  assert.ok(loads >= 3 && me.prime > clip, `${loads} belts, ${me.prime} left`);
  assert.ok(equip(g, me, [19, 0, 9, 0, 0, 1, 0, 0]) && me.lo[0] === 19 && me.prime === ARMS[19].clip * (1 + ARMS[19].spare), 'at once');
  for (let i = 0; i < 60 * 12; i++) step(g, { ...idle, toss: i % 120 === 5, pitch: 0.3 }, 1 / 60);
  assert.ok(me.nades + me.nades2 > 1 && !g.ents.slice(1).some((e) => e.bot));
  assert.ok(createRange(3).ents[0].rockets > 0, 'and every weapon without one');
});
test('Hard Codern Warfare is Codern Warfare with the rules of Hard Cod', () => {
  for (const [i, [r]] of LISTS.hardbox.of.entries()) { const [easy] = LISTS.tackle.of[i]; assert.ok(tackled(cleanRules(r)) && r.hard === 1 && r.mode === easy.mode); }
  const g = createGame({ map: 'harbour', bots: 11, seed: 3, rules: cleanRules(LISTS.hardbox.of[0][0]) });
  g.ents[0].bot = true;
  let kills = 0;
  for (let i = 0; i < 60 * 60; i++) { step(g, idle, 1 / 60); kills += g.events.splice(0).filter((e) => e.type === 'cod').length; }
  assert.ok(kills > 5 && g.ents.every((e) => e.lo));
});
test('there is time to change a loadout: five seconds out, and twenty after coming back if nothing has been used', () => {
  const at = (rules) => createGame({ map: 'arena', bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'teams', cods: 2, ...rules }) });
  assert.deepEqual([at({ kits: 2 }).rules.respawn, at({ kits: 2, respawn: 1 }).rules.respawn, at({}).rules.respawn], [5, 1, 2.2]);
  const g = at({ kits: 2 }), [me] = g.ents, a = [2, 0, 9, 0, 0, 1, 0, 0], b = [6, 0, 9, 0, 0, 1, 0, 0];
  for (const e of g.ents) e.bot = false;
  g.t = 100; me.came = 85; me.loud = me.soft = -9;
  equip(g, me, b); assert.equal(me.lo[0], 6, 'nothing used');
  me.loud = 95; equip(g, me, a); assert.equal(me.lo[0], 6, 'fired: from the next life');
  me.loud = -9; me.came = 70; equip(g, me, a); assert.equal(me.lo[0], 6, 'too late');
});
test('mines can be shot, by either side, with anything that fires, and what they do is the shooter\u2019s doing', () => {
  const open = (g, me) => { for (let x = -15; x < 15; x++) for (let z = -5; z < 15; z++) { const y = groundAt(g.map, x, z); if (y < 0.1 && groundAt(g.map, x, z - 7) < 0.1 && [0.3, 1.1].every((h) => rayWorld(g.map, x, h, z, 0, 0, -1, 10) > 9.9 && [-0.5, 0.5, 1.5].every((s) => rayWorld(g.map, x + s, h, z, 0, 0, -1, 10) > 9.9))) return Object.assign(me, { x, y, z, vx: 0, vy: 0, vz: 0 }); } };
  for (const kind of [CODMORE, HOPPER]) for (const gun of [0, 2, 7, 14, 17, 19]) {
    const g = createGame({ map: 'arena', bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'teams', kits: 2, cods: 2 }) }), [me, it] = g.ents;
    for (const e of g.ents) Object.assign(e, { bot: false, shield: 0 });
    me.came = g.t; equip(g, me, [gun, 0, 9, 0, 0, 1, 0, 0]);
    open(g, me);
    const lie = (off) => { const m = { id: 900, by: it.id, kind, x: me.x, y: me.y - 0.5, z: me.z - 7 + off, yaw: Math.PI, t: g.t, hop: 0 }; m.y = groundAt(g.map, m.x, m.z); g.mines = [m]; Object.assign(it, { x: m.x, z: m.z + 1.6, y: m.y + 0.5, hp: 1, armor: 0, dead: 0, shield: 0 }); return m; };
    const m = lie(0), eye = me.y + eyes(me), to = [m.x - me.x, m.y + 0.2 - eye, m.z - me.z], far = Math.hypot(...to), dir = to.map((v) => v / far);
    Object.assign(it, { x: m.x + 1.3, z: m.z + 0.9 });
    const at = { ...idle, w: 15, yaw: Math.atan2(-dir[0], -dir[2]), pitch: Math.asin(dir[1]) };
    let boom = null, cod = null;
    for (let i = 0; i < 60 * 4 && !boom; i++) { Object.assign(me, { bloom: 0, vx: 0, vz: 0 }); step(g, { ...at, deep: true, fire: true }, 1 / 60); for (const e of g.events.splice(0)) { if (e.type === 'boom') boom = e; if (e.type === 'cod') cod = e; } }
    assert.ok(boom && !g.mines.length, `${NADES[kind].name} by ${ARMS[gun].name}`);
    if (cod) assert.equal(cod.by, me.id);
  }
  const g = createGame({ map: 'arena', bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'teams', kits: 2, cods: 2 }) }), [me] = g.ents;
  for (const e of g.ents) Object.assign(e, { bot: false, shield: 0 });
  me.came = g.t; equip(g, me, [2, 0, 9, 0, 0, 1, 0, 0]);
  open(g, me);
  g.mines = [{ id: 900, by: 1, kind: CODMORE, x: me.x + 1, y: groundAt(g.map, me.x, me.z - 7), z: me.z - 7, yaw: 0, t: g.t, hop: 0 }];
  for (let i = 0; i < 60; i++) step(g, { ...idle, w: 15, fire: true }, 1 / 60);
  assert.equal(g.mines.length, 1, 'but not by missing them');
});
test('bots bring every kind of gun, alike on both sides, and lay mines and shoot them', () => {
  for (const hidden of [false, true]) {
    const all = Array.from({ length: 32 }, (_, id) => botTackle(id, hidden));
    assert.ok(all.every((l) => `${cleanLoadout(l).slice(0, 6)}` === `${l}`), 'all of it fits');
    assert.ok(all.every((l, id) => id % 2 || `${l}` === `${all[id + 1]}`), 'the same for either side');
    assert.ok(new Set(all.map((l) => ARMS[l[0]].kind)).size > 4 && all.some((l) => l[4] === CODMORE) && all.some((l) => l.includes(HOPPER, 4)));
  }
  const g = createGame({ map: 'harbour', level: 'hard', bots: 15, seats: 16, seed: 5, rules: cleanRules({ mode: 'teams', cods: 16, kits: 2, goal: 500, time: 30 }) });
  g.ents[0].bot = true;
  let laid = 0, off = 0;
  for (let i = 0; i < 60 * 90; i++) { step(g, idle, 1 / 60); for (const e of g.events.splice(0)) { laid += e.type === 'mine'; off += e.type === 'boom' && NADES[e.kind]?.mine === true; } assert.ok(g.ents.every((e) => g.mines.filter((m) => m.by === e.id).length <= 2)); }
  assert.ok(laid > 5 && off > 1, `${laid} laid, ${off} went off`);
  const h = createGame({ map: 'arena', level: 'hard', bots: 1, seats: 2, seed: 4, rules: cleanRules({ mode: 'teams', kits: 2, cods: 2 }) }), [me, it] = h.ents;
  let shot = 0;
  for (let n = 0; n < 6; n++) {
    me.bot = false; Object.assign(me, { x: 0, y: -40, z: 0, shield: 99 });
    h.mines = [];
    for (let i = 0; i < 60 * 12 && !shot; i++) { me.y = -40; me.vy = 0; if (!h.mines.length) { const x = it.x - Math.sin(it.yaw) * 8, z = it.z - Math.cos(it.yaw) * 8; if (Math.abs(x) < 20 && Math.abs(z) < 20) h.mines = [{ id: 900 + n, by: me.id, kind: CODMORE, x, y: groundAt(h.map, x, z), z, yaw: 0, t: h.t, hop: 0 }]; } step(h, idle, 1 / 60); shot += h.mines.some((m) => m.shot === it.id); h.events.length = 0; }
  }
  assert.ok(shot, 'a bot shoots one it has seen');
});
test('dead drop: warning, then whoever stays beside it alone opens it, and the next one is far away', () => {
  const g = createGame({ map: 'gilled', bots: 3, seats: 4, seed: 4, rules: cleanRules({ mode: 'stash', kits: 2, cods: 4, caps: 3 }) }), news = [], run = (s, at = {}) => { for (let i = 0; i < s * 60 && !g.winner; i++) { for (const e of g.ents) { const p = at[e.id] ?? [90, 0, e.id * 3 - 60]; Object.assign(e, { x: p[0], z: p[2], y: p[1] || groundAt(g.map, p[0], p[2]) + 0.1, vx: 0, vy: 0, vz: 0, dead: 0, shield: 9 }); } step(g, idle, 1 / 60); news.push(...g.events.splice(0).filter((e) => e.type === 'stash')); } }, s = g.stash;
  for (const e of g.ents) e.bot = false;
  const [a, b] = [g.ents.find((e) => !e.team), g.ents.find((e) => e.team)], here = () => [s.x + 1, 0, s.z];
  run(1);
  assert.ok(news.at(-1).what === 'soon' && s.due > g.t + 15 && !s.down);
  run(5, { [a.id]: here() });
  assert.equal(s.work, 0, 'it has not landed');
  run(s.due - g.t + 0.1);
  run(OPENING / 2, { [a.id]: here() });
  assert.ok(s.by === a.team && Math.abs(s.work - OPENING / 2) < 0.4, `${s.work}`);
  const half = s.work;
  run(3, { [a.id]: here(), [b.id]: here() });
  assert.ok(Math.abs(s.work - half) < 0.1, 'both there: nothing moves');
  run(3, { [b.id]: here() });
  assert.ok(s.work < half / 2, 'undone first');
  const was = [s.x, s.z];
  run(OPENING + 5, { [b.id]: here() });
  assert.deepEqual([...g.teams], b.team ? [0, 1] : [1, 0]);
  assert.ok(b.score >= 3 && news.some((e) => e.what === 'took' && e.ids.join() === `${b.id}`));
  run(0.2);
  assert.ok(Math.hypot(s.x - was[0], s.z - was[1]) > 45 && s.work === 0, 'the next is somewhere else');
  run(s.due - g.t + 80);
  assert.ok(news.some((e) => e.what === 'gone'), 'and does not wait for ever');
  const h = createGame({ map: 'corn', level: 'medium', bots: 15, seats: 16, seed: 2, rules: cleanRules({ mode: 'stash', kits: 2, cods: 16, caps: 3, time: 15 }) });
  h.ents[0].bot = true;
  for (let i = 0; i < 60 * 60 * 10 && !h.winner; i++) { step(h, idle, 1 / 60); h.events.length = 0; }
  assert.ok(h.winner && Math.max(...h.teams) === 3, `${h.teams}`);
});
test('indoors: nothing comes from above, everywhere can be reached, and the church is as good from either end', () => {
  for (const id of HALLS) {
    const m = mapById(id);
    assert.ok(m.inside && !m.tanks && m.boxes.some((b) => b.roof) && m.boxes.every((b) => ['x', 'z', 'w', 'd', 'h'].every((k) => Number.isFinite(b[k]))), id);
    const g = createGame({ map: id, bots: 5, seed: 2, rules: cleanRules({ mode: 'teams', cods: 6 }) });
    assert.ok(!flyable(g) && !inRange(g) && !g.tanks.length && !g.picks.some((p) => ['copter', 'salvo'].includes(p.kind)), id);
    const way = flood(m, ...m.spawns[0]);
    for (const [x, z, y = 0] of [...m.spawns, ...m.bases, ...m.golds, ...m.kegs, ...m.picks.map((p) => p.slice(1))]) assert.ok(way[placeAt(m, x, z, y)] >= 0, `${id} ${x},${z},${y}`);
  }
  const kills = [0, 0];
  for (const seed of [1, 2, 3]) {
    const g = createGame({ map: 'church', level: 'medium', bots: 15, seats: 16, seed, rules: cleanRules({ mode: 'teams', cods: 16, goal: 500 }) });
    g.ents[0].bot = true;
    for (let i = 0; i < 60 * 150; i++) { step(g, idle, 1 / 60); for (const e of g.events.splice(0)) if (e.type === 'cod' && e.by >= 0 && e.by !== e.id) kills[g.ents[e.by].team]++; }
  }
  const share = kills[0] / (kills[0] + kills[1]);
  assert.ok(kills[0] + kills[1] > 100 && share > 0.38 && share < 0.62, `${kills}`);
});
