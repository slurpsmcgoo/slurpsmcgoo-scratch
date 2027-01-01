import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TOUGH } from '../copter.js';
import { LISTS } from '../lists.js';
import { MAPS } from '../maps.js';
import { packShot, unpackShot } from '../online.js';
import { cleanRules, played, settled } from '../rules.js';
import { battle, outFor } from '../sectors.js';
import { MAX_HP, RAM, call, copterNow, copterOf, createGame as make, fire, heading, lockOn, slap, step, wound } from '../sim.js';
/** With both everywhere, unless a test says otherwise: by themselves they are only on big arenas. */
const createGame = (o = {}) => make({ ...o, rules: { copter: 1, salvo: 1, ...o.rules } });

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
function pair(far = 10, rules = {}) {
  const g = createGame({ seed: 4, map: 'flats', bots: 1, rules: { cods: 2, dig: 0, tour: 0, goal: 50, ...rules } }), [me, foe] = g.ents;
  g.map.boxes = []; g.map.cells = null; g.map.kegs = []; g.picks = [];
  const back = () => { Object.assign(foe, { bot: false, remote: true, x: 0, z: -far, y: 0, shield: 0, armor: 0, hp: MAX_HP, dead: 0, nx: undefined }); Object.assign(me, { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, shield: 0, armor: 0, dead: 0, hp: MAX_HP, flint: 1, w: 10, cool: 0, slapped: 0 }); g.events.length = 0; };
  back();
  return { g, me, foe, back };
}
const hold = (g, me, s, w = 10, more = {}) => { for (let i = 0; i < s * 60; i++) { g.ents[1].hp = Math.max(g.ents[1].hp, 0); step(g, { ...idle, w, ...more }, DT); } };

test('the Codsket: one ball is the end of anybody, and then it takes fifteen seconds, in your hands', () => {
  const { g, me, foe, back } = pair();
  assert.equal(fire(g, me, heading(0, -0.02)), 'fire');
  assert.ok(foe.dead && g.events.some((e) => e.type === 'cod' && e.how === 'musket') && me.ram === RAM && RAM === 15);
  back();
  me.gun = true;
  hold(g, me, 5, 0);
  assert.ok(me.ram > RAM - 0.1, 'not while it is on your back');
  hold(g, me, 14.8);
  assert.ok(me.ram > 0 && me.ram < 0.5);
  hold(g, me, 0.5);
  assert.equal(me.ram, 0);
  back();
  assert.equal(fire(g, me, heading(0, -0.02)), 'fire');
});
test('the codonet: one stab, loaded or not, but only close, and not at once again', () => {
  const near = pair(2.2);
  near.me.ram = 9;
  assert.equal(fire(near.g, near.me, heading(0, 0)), 'slap', 'the trigger stabs until it is loaded');
  assert.ok(near.foe.dead && near.g.events.some((e) => e.type === 'cod' && e.how === 'codonet') && near.me.ram === 9);
  near.back();
  near.me.slapped = 0.4;
  assert.equal(slap(near.g, near.me), null);
  const far = pair(4);
  far.me.ram = 9;
  fire(far.g, far.me, heading(0, 0));
  assert.ok(!far.foe.dead);
  const fish = pair(2.2);
  fish.me.w = 0;
  fish.foe.yaw = Math.PI;
  slap(fish.g, fish.me);
  assert.ok(!fish.foe.dead, 'a wet fish from the front isn’t enough');
});
test('two lie on every arena, turned half way round, and one that somebody dropped isn’t loaded', () => {
  for (const m of MAPS.filter((q) => q.id !== 'club')) {
    const two = createGame({ map: m.id }).picks.filter((p) => p.kind === 'musket');
    assert.ok(two.length === 2 && two[0].x === -two[1].x && two[0].z === -two[1].z, m.name);
  }
  assert.equal(createGame({ map: 'reef', rules: { arms: 1 | 2 } }).picks.filter((p) => p.kind === 'musket').length, 0);
  const { g, me } = pair();
  Object.assign(me, { flint: 0, ram: 0, w: 0 });
  g.drops.push({ id: 1, kind: 'musket', n: 1, x: 0, y: 0, z: 0, t: g.t });
  step(g, idle, DT);
  assert.ok(me.flint === 1 && me.ram > RAM - 0.1);
});
test('Codterloo: nothing but Codskets, for everybody, under the rules of Hard Cod', () => {
  const r = played(cleanRules({ mode: 'teams', hard: 2 }));
  assert.ok(r.arms === 1024 && r.guns === 'all' && r.nades === 0 && !r.kegs && !r.tanks && !r.copter && settled(cleanRules({ mode: 'teams', hard: 2 }), 'guns'));
  const g = createGame({ map: 'dunes', bots: 23, seed: 2, rules: { mode: 'teams', cods: 24, hard: 2, goal: 100, tour: 0 } }), hows = {};
  g.ents[0].bot = true;
  for (let i = 0; i < 60 * 90; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) if (e.type === 'cod') hows[e.how] = (hows[e.how] ?? 0) + 1; }
  assert.deepEqual(Object.keys(hows).sort(), ['codonet', 'musket'], JSON.stringify(hows));
  assert.ok(g.ents.every((e) => e.w === 10));
});
test('rockets lock on to an enemy’s cod copter, and it takes three on average to bring it down, in Hard Cod as well', () => {
  let rockets = 0, downs = 0;
  const { g, me, foe } = pair(10);
  const up = () => { Object.assign(foe, { dead: 0, copter: true }); call(g, foe); g.t += 6; };
  up();
  const way = (off = 0) => { const p = copterNow(g), d = [p.x - me.x, p.y - me.y - 0.8, p.z - me.z], yaw = Math.atan2(-d[0], -d[2]) + off; return heading(yaw, Math.atan2(d[1], Math.hypot(d[0], d[2]))); };
  assert.ok(lockOn(g, me, way(0.1)) === g.copters[0] && !lockOn(g, me, way(0.5)) && !lockOn(g, foe, way()));
  for (let i = 0; i < 400; i++) {
    if (!copterOf(g, foe)) { downs++; up(); }
    g.copters[0].from = g.t - 6; // it stays
    Object.assign(me, { w: 2, rockets: 3, cool: 0, dead: 0, hp: MAX_HP, shield: 9, x: 0, z: 0, y: 0 });
    fire(g, me, way(0.1));
    rockets++;
    assert.equal(g.shots.at(-1).seek, foe.id);
    for (let k = 0; k < 150 && g.shots.length; k++) { Object.assign(foe, { dead: 0, hp: MAX_HP, shield: 9, x: 20, z: 20 }); step(g, { ...idle, w: 2 }, DT); }
  }
  assert.ok(rockets / downs > 2.6 && rockets / downs < 3.4, `${rockets / downs} rockets each, of ${TOUGH}`);
  assert.equal(lockOn({ ...g, rules: { ...g.rules, hard: 1 } }, me, way()), g.copters[0] ?? null);
  for (const more of [{}, { seek: 5 }, { seek: 63, slip: true }]) { const s = { id: 3, by: 1, x: 1, y: 2, z: 3, vx: 4, vy: 5, vz: 6, life: 3, spin: 0, rocket: true, ...more }; assert.deepEqual(unpackShot(packShot({ id: 1, shot: s })).shot, s); }
});
test('Codterloo is a battle for the middle: nobody comes back there, the fallen return in ranks, and holding it wears them down', () => {
  for (const [rules, maps] of LISTS.terloo.of) for (const map of maps) {
    const g = createGame({ map, bots: 23, seed: 4, rules: cleanRules({ ...rules, tour: 0 }) }), all = g.sectors;
    assert.ok(battle(g) && all.length >= 1 && all.length <= 2 && all.every((s) => s.own === -1 && Math.hypot(s.x, s.z) < 12), `${map}: ${all.length}`);
    assert.ok(all.length === 1 || Math.hypot(all[0].x + all[1].x, all[0].z + all[1].z) < 0.1, `${map}: both sides are as near`);
  }
  assert.ok(!battle(createGame({ map: 'dunes', bots: 7, rules: cleanRules({ mode: 'sectors', hard: 1 }) })));
  const g = createGame({ map: 'seamount', bots: 23, seed: 4, rules: cleanRules({ ...LISTS.terloo.of[0][0], tour: 0 }) }), [s] = g.sectors;
  g.ents.forEach((e) => { e.bot = false; e.remote = true; });
  for (const t of [0.5, 3, 7, 7.6, 9.9]) { g.t = t; const back = t + outFor(g); assert.ok(Math.abs(back / 10 - Math.round(back / 10)) < 1e-9 && outFor(g) >= 2.5 && outFor(g) <= 12.5, `${t} ${back}`); }
  g.t = 3;
  const gone = g.ents.filter((e) => e.team === 0).slice(0, 5);
  for (const e of gone) { e.shield = 0; wound(g, e, g.ents.find((o) => o.team).id, 9, 0, 'codonet'); for (let i = 0; i < 24; i++) step(g, idle, DT); }
  s.own = s.lead = 0; s.lean = 1;
  const had = [...g.teams], news = [];
  while (g.t < 10.2) { step(g, idle, DT); for (const e of g.events.splice(0)) if (e.type === 'spawn') news.push([g.t, e]); }
  assert.ok(news.length === 5 && news.every(([t]) => Math.abs(t - 10) < 0.1), `${news.map(([t]) => t.toFixed(1))}`);
  assert.ok(news.every(([, e]) => Math.hypot(e.x - s.x, e.z - s.z) > 8), 'from home, though they hold the middle');
  assert.ok(g.teams[0] === had[0] && g.teams[1] < had[1], 'it costs the others');
});
test('a Codsket is only put in your hands when there is nothing else', () => {
  const g = createGame({ map: 'flats', bots: 0 }), [me] = g.ents, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
  Object.assign(me, { gun: false, flint: 1, garand: 8, shells: 1, w: 3, cool: 0, shield: 0 });
  me.shells = 0; // the last of them
  step(g, { ...idle, w: 3 }, 1 / 60);
  assert.equal(me.w, 11);
  me.garand = 0;
  step(g, { ...idle, w: 11 }, 1 / 60);
  assert.equal(me.w, 10);
});
