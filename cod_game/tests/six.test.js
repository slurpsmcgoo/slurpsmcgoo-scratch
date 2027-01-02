import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RAIDS, groundAt, mapById, placeFor } from '../maps.js';
import { cleanRules, played, tackled } from '../rules.js';
import { clearings, createGame, crossOver, equip, fire, flood, inClip, placeAt, spawn, step, toss, wound } from '../sim.js';
import { ARMS, BLAST, NADES, PHOSPHOR, PRIMARY, SIDEARM, SMOKE, bars, cleanFavourites, cleanLoadout, fitted, gunOf, gunWith, hurtAt, isGun, smoked } from '../arsenal.js';
import { packShot, unpackShot } from '../online.js';
import { CHARGE, FUSE, LIFT, TEAM, aboard, guns, heli, pack, places, silenced, softened, standing, unpack } from '../six.js';

const idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, rules = cleanRules({ mode: 'six', cods: 64, dark: 1 });
const raid = (more = {}) => createGame({ map: 'codworth', bots: 0, seats: 64, rules, seed: 5, ...more });
/** Everybody there, but nobody doing anything. */
const still = () => { const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules, seed: 5 }); for (const e of g.ents) { e.bot = false; e.remote = true; } return g; };
const run = (g, s) => { const all = []; for (let i = 0; i < s * 60 && !g.winner; i++) { step(g, idle, 1 / 60); all.push(...g.events.splice(0)); } return all; };

test('six against the rest, with what each side has', () => {
  const g = still(), us = g.ents.filter((e) => !e.team), them = g.ents.filter((e) => e.team);
  assert.deepEqual([us.length, them.length], [TEAM, 58]);
  assert.ok(us.every((e) => e.boat && e.prime && e.sidearm && e.nades && e.nades2 && e.armor && !e.gun && e.w === 15) && new Set(us.map((e) => `${e.lo}`)).size === 6);
  assert.deepEqual([us.filter((e) => e.salvo).length, us.filter((e) => e.copter).length], [1, 1]);
  assert.ok([15, 16].every((w) => us.every((e) => silenced(g, e, w))) && !silenced(g, them[0]));
  assert.ok(them.every((e) => e.flint === 1 && !e.gun && !e.copter && !e.salvo && !e.nades && e.w === 10));
  assert.equal(played(rules).cods, 64);
  assert.equal(placeFor('six', 'flats'), 'codworth');
});
test('the fort can be crossed: from where they begin to every gun, every camp and the jetty', () => {
  for (const m of RAIDS) {
    const { from, guns: all, out, camps, posts } = m.six, way = flood(m, from[0], from[1]);
    for (const [x, z] of [...all, out, ...camps, ...posts]) assert.ok(clearings(m).some(([a, b]) => Math.hypot(a - x, b - z) < 4 && way[placeAt(m, a, b, groundAt(m, a, b))] >= 0), `${m.id}: ${x}, ${z}`);
  }
});
test('nobody knows until they are heard; a silenced gun isn’t', () => {
  const g = still(), [me] = g.ents;
  run(g, 13);
  assert.equal(g.ops.alarm, 0);
  me.loud = g.t; // too far from anybody
  Object.assign(me, { x: 0, z: -114 });
  for (const e of g.ents) if (e.team) e.z = 86;
  run(g, 0.1);
  assert.equal(g.ops.alarm, 0);
  me.loud = g.t; me.z = 66;
  assert.ok(run(g, 0.1).some((e) => e.type === 'six' && e.what === 'alarm') && g.ops.alarm === 1);
});
test('the black copter sets them down, however many there are, and then goes', () => {
  for (const squad of [1, 2, 6]) {
    const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules: { ...rules, squad }, seed: 5 }), us = g.ents.filter((e) => !e.team), [x, z] = g.map.six.from;
    for (const e of g.ents) { e.bot = false; e.remote = true; }
    assert.equal(us.length, squad);
    assert.ok(us.some((e) => e.salvo) && us.some((e) => e.copter));
    run(g, 5);
    assert.ok(us.every((e) => e.boat && e.y > 15) && heli(g));
    run(g, 9);
    assert.ok(us.every((e) => !e.boat && Math.hypot(e.x - x, e.z - z) < 6 && Math.abs(e.y - groundAt(g.map, e.x, e.z)) < 0.6 && !aboard(g, { ...e })));
    run(g, 9);
    assert.equal(heli(g), null);
  }
});
test('as many against them as somebody likes, up to a full match', () => {
  for (const [squad, foes, many] of [[1, 63, 63], [6, 63, 58], [1, 0, 23], [6, 0, 58], [2, 10, 10]]) {
    const g = createGame({ map: 'codworth', bots: 63, seats: 64, rules: { ...rules, squad, foes }, seed: 5 }), there = g.ents.filter((e) => !e.off);
    assert.deepEqual([there.filter((e) => !e.team).length, there.filter((e) => e.team).length], [squad, many]);
  }
});
test('no rank comes back by the pick-up once the guns are silent', () => {
  const g = still(), foe = g.ents.find((e) => e.team), [x, z] = g.map.six.out;
  g.ops.phase = 1;
  for (const e of standing(g)) for (const at of [[0, 60], [x, z], [40, 100]]) { [e.x, e.z] = at; assert.ok(places(g, foe).every(([a, b]) => Math.hypot(a - x, b - z) > 48)); }
});
test('every gun fires its clip and changes it, with anything on it', () => {
  const g = still(), [me] = g.ents;
  run(g, 14);
  for (const [i, gun] of ARMS.entries()) for (const m of [0, fitted(1, 1, 1), fitted(1, 2, 2)]) {
    const first = gun.kind !== 'pistol', w = first ? 15 : 16, special = first ? 'prime' : 'sidearm';
    me.came = g.t;
    assert.ok(equip(g, me, first ? [i, m, 9, 0, 0, 3] : [0, 0, i, m, 0, 3]));
    const mine = gunOf(me, w), all = me[special];
    assert.ok(mine.name === gun.name && mine.optic < 2 + +['smg', 'rifle', 'dmr', 'lmg', 'sniper'].includes(gun.kind) + (gun.kind === 'sniper') && all === gun.clip * (1 + gun.spare));
    Object.assign(me, { w, cool: 0, loud: -9 });
    let n = 0;
    while (me.cool <= mine.every && n < 199) { me.cool = 0; assert.equal(fire(g, me, [0, 0.5, -0.8]), 'fire'); n++; }
    assert.deepEqual([n, me[special], inClip(me, w), me.cool], [gun.clip, all - gun.clip, gun.clip, gun.load]);
    assert.equal(me.loud > 0, !mine.quiet, 'heard, but for a silencer');
    for (const e of g.events.splice(0)) if (e.type === 'shot') { const sent = packShot(e), back = unpackShot(JSON.parse(JSON.stringify(sent))); assert.ok(back.shot.arm === mine.code && e.shot.arm === mine.code); }
    g.shots.length = 0;
  }
});
test('five favourites, whatever has been written where they are kept', () => {
  const one = [19, fitted(1, 2, 0), 12, 0, 4, 5, 3, 0];
  assert.deepEqual(cleanFavourites([one, null, 'x', [99]]), [one, null, null, cleanLoadout([99]), null]);
  for (const bad of [null, 'x', 7, {}]) assert.deepEqual(cleanFavourites(bad), [null, null, null, null, null]);
  assert.equal(cleanFavourites(Array(50).fill(one)).length, 5);
});
test('what goes on a gun does what it says', () => {
  for (const [i, a] of ARMS.entries()) {
    const bare = gunWith(i, 0), hush = gunWith(i, fitted(1, 0, 0)), dot = gunWith(i, fitted(0, 1, 0)), scope = gunWith(i, fitted(0, 2, 0)), laser = gunWith(i, fitted(0, 0, 1)), far = a.hurt[1];
    assert.ok(hush.quiet === !a.pierce && !bare.quiet && hush.speed < bare.speed && hurtAt(hush, far) < hurtAt(bare, far) && hurtAt(hush, 0) === hurtAt(bare, 0));
    assert.ok(dot.aim < bare.aim && dot.zoom > bare.zoom && scope.aim < dot.aim && scope.hip > bare.hip && scope.raise < bare.raise);
    assert.ok(laser.hip < bare.hip * 0.6 && gunWith(i, fitted(0, 0, 2)).light && bars(bare).every(([, v]) => v >= 4 && v <= 100));
  }
  for (const bad of [null, 'x', [], [99, 99, 99, 99, 99, 99], [9, 0, 0, 0, -1, 1.5], [7, fitted(1, 2, 3), 9, 5, 0, 0]]) { const l = cleanLoadout(bad); assert.ok(PRIMARY.includes(l[0]) && SIDEARM.includes(l[2]) && isGun(l[0] * 128 + l[1]) && isGun(l[2] * 128 + l[3]) && NADES[l[4]] && NADES[l[5]]); }
});
test('four grenades: smoke hides, phosphorus burns, and high explosive does for a gun', () => {
  const g = still(), [me] = g.ents, foe = g.ents.find((e) => e.team), throwOne = (kind, x, z) => { me.came = g.t; Object.assign(me, { boat: 0, shield: 9 }); equip(g, me, [2, 0, 9, 0, kind, 3]); Object.assign(me, { tossed: 0, second: 0 }); const n = toss(g, me, [0, 1, 0]); assert.equal(n.kind, kind); Object.assign(n, { x, y: groundAt(g.map, x, z) + 0.3, z, fuse: 0.01, vx: 0, vy: 0, vz: 0 }); return run(g, 0.05); };
  run(g, 14);
  const at = (e, x, z) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), shield: 0, hp: 5, dead: 0 });
  at(foe, 0, 10);
  assert.ok(throwOne(SMOKE, 0, 6).some((e) => e.type === 'cloud') && foe.hp === 5);
  run(g, 1.5);
  assert.ok(!smoked([{ ...g.clouds[0], kind: PHOSPHOR }], g.t, { x: 0, y: foe.y + 1, z: 0 }, { x: 0, y: foe.y + 1, z: 12 }), 'one can see through phosphorus');
  assert.ok(smoked(g.clouds, g.t, { x: 0, y: foe.y + 1, z: 0 }, { x: 0, y: foe.y + 1, z: 12 }) && !smoked(g.clouds, g.t, { x: 20, y: 5, z: 0 }, { x: 20, y: 5, z: 12 }));
  assert.equal(run(g, 15).length >= 0 && g.clouds.length, 0);
  at(foe, 0, 10);
  throwOne(PHOSPHOR, 1.5, 11.5); foe.hp = 5; foe.dead = 0; at(foe, 0, 10);
  run(g, 3);
  assert.ok(foe.dead > 0, 'burnt');
  const [t] = g.tanks;
  for (const n of [0, 1]) { assert.ok(t.hp > 0); me.nades = 2; throwOne(BLAST, t.x + 1.5, t.z); assert.ok(n || t.work > 0.4); }
  run(g, 0.1);
  assert.equal(t.hp, 0);
});
test('a charge takes a while, and then every gun has to go before the copter comes', () => {
  const g = still(), us = g.ents.filter((e) => !e.team);
  run(g, 14);
  for (const [i, t] of g.tanks.entries()) {
    for (const e of us) Object.assign(e, { x: t.x + 3, z: t.z, y: t.y, hp: 2 });
    us.slice(1).forEach((e) => { e.x = t.x + 30; });
    const news = run(g, CHARGE - 1);
    assert.ok(!t.fuse, 'not yet');
    assert.equal(guns(g).length, 3 - i);
    news.push(...run(g, 1.2));
    assert.ok(t.fuse > g.t && guns(g).length === 3 - i, 'set, and ticking');
    news.push(...run(g, FUSE));
    assert.equal(guns(g).length, 2 - i, 'gone');
    assert.ok(us.every((e) => e.hp === 5), 'and they are patched up');
    assert.equal(news.some((e) => e.what === 'clear'), i === 2);
  }
  run(g, 60);
  assert.ok(g.tanks.every((t) => t.hp === 0) && !g.winner, 'they stay gone');
  const [x, z] = g.map.six.out;
  Object.assign(us[2], { x, z });
  assert.ok(run(g, LIFT - 2).some((e) => e.what === 'lift') && !g.winner);
  run(g, 3);
  assert.ok(us[2].boat && !us[0].boat && !g.winner, 'on board');
  run(g, 6);
  assert.deepEqual([g.won, g.winner], [0, us[2]]);
});
test('one life for each of the Six, and the others come back in ranks', () => {
  const g = still(), [a, b] = g.ents, them = g.ents.filter((e) => e.team);
  wound(g, a, a.id, 99, 0, 'nade');
  a.shield = 0; wound(g, a, a.id, 99, 0, 'nade');
  for (const e of them.slice(0, 9)) { e.shield = 0; wound(g, e, b.id, 99, 0, 'nade'); }
  assert.ok(a.dead && them.slice(0, 9).every((e) => e.dead));
  const back = run(g, 45).filter((e) => e.type === 'spawn');
  assert.ok(a.dead && back.length === 9);
  assert.equal(standing(g).length, 5);
  assert.deepEqual(crossOver(g, a, 1), [a.id]); // but may fight on for the others
  assert.ok(!a.dead && a.team === 1 && a.w === 10 && !a.copter);
  assert.equal(standing(g).length, 5);
  for (const e of g.ents) if (!e.team) { e.shield = 0; wound(g, e, them[0].id, 99, 0, 'nade'); e.hp = 0; e.dead ||= 1; }
  run(g, 0.1);
  assert.equal(g.won, 1);
});
test('no crowd can stab one of the Six to death in a moment, but a crowd does it in the end', () => {
  const g = still(), [me] = g.ents, foe = g.ents.find((e) => e.team), hits = [];
  g.t = 20;
  for (let i = 0; i < 20; i++) { hits.push(softened(g, me, foe.id, 5, 'codonet')); g.t += 0.1; }
  assert.equal(hits.filter((v) => v > 0).length, 2);
  assert.ok(softened(g, me, foe.id, 5, 'musket') < 2);
  assert.equal(softened(g, foe, me.id, 1, 'smg'), 2);
});
test('a whole match with bots comes to an end, and its news fits through the wire', () => {
  const g = createGame({ map: 'codworth', bots: 64, seats: 64, rules: { ...rules, time: 10 }, seed: 154, level: 'medium' });
  g.ents[0].bot = true;
  const news = [], copy = raid();
  for (let i = 0; i < 60 * 601 && !g.winner; i++) { step(g, idle, 1 / 60); news.push(...g.events.splice(0)); }
  assert.ok(g.winner && news.some((e) => e.what === 'alarm') && news.some((e) => e.shot?.ball) && news.every((e) => ['x', 'y', 'z'].every((k) => e[k] === undefined || Number.isFinite(e[k]))));
  unpack(copy, JSON.parse(JSON.stringify(pack(g))));
  assert.deepEqual([copy.ops.phase, copy.ops.rank, copy.ops.alarm], [g.ops.phase, g.ops.rank, g.ops.alarm]);
  for (const bad of [null, [1], [NaN, ...pack(g).slice(1)], ['x', ...pack(g).slice(1)], [0, -1, ...pack(g).slice(2)]]) { const was = JSON.stringify(copy.ops); unpack(copy, bad); assert.equal(JSON.stringify(copy.ops), was); }
  assert.ok(places(g, g.ents.find((e) => e.team)).length > 5 && mapById('codworth').id === 'codworth' && spawn);
});
test('the same guns anywhere else: a loadout for everybody, and only ammunition to find', () => {
  for (const [mode, map] of [['teams', 'city'], ['solo', 'arena'], ['sectors', 'harbour'], ['flag', 'harbour'], ['bomb', 'harbour'], ['zombies', 'forest'], ['teams', 'reef']]) {
    const g = createGame({ map, bots: 9, seats: mode === 'zombies' ? 32 : 10, rules: cleanRules({ mode, kits: 2, cods: 10 }), seed: 7, level: 'hard' }), [me] = g.ents, hows = new Set();
    assert.ok(tackled(g.rules) && g.ents.every((e) => e.off || e.zombie || (e.lo && e.prime && e.sidearm && !e.gun && e.w === 15)), mode);
    assert.ok(g.picks.every((p) => !['rail', 'rocket', 'shell', 'plate', 'zap', 'mini', 'smg', 'snipe', 'saw', 'musket', 'gun'].includes(p.kind)) && !equip(g, { ...me, zombie: true }, []));
    me.bot = true;
    for (let i = 0; i < 60 * 50 && !g.winner; i++) { step(g, idle, 1 / 60); for (const e of g.events.splice(0)) { if (e.type === 'cod') hows.add(e.how); assert.ok(e.type !== 'pick' || ['ammo', 'armor', 'copter', 'salvo'].includes(e.kind), e.kind); } }
    assert.ok(['smg', 'rifle', 'dmr', 'shotgun', 'pistol'].filter((h) => hows.has(h)).length > 1, `${mode}: ${[...hows]}`);
  }
  const g = createGame({ map: 'city', bots: 1, rules: cleanRules({ mode: 'teams', kits: 2 }), seed: 3 }), [me] = g.ents;
  g.t = 30; me.came = 0;
  const had = `${me.lo}`;
  assert.ok(equip(g, me, [6, 1, 12, 0, 2, 3]) && `${me.lo}` === had, 'from the next life');
  spawn(g, me);
  assert.deepEqual([me.lo, me.prime], [[6, 1, 12, 0, 2, 3, 0, 0], 60]);
});
