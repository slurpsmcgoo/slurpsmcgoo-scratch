// Rocket launchers in loadouts, their four warheads, cod copters in their way, and a gun in each fin.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMS, HEADS, PRIMARY, PRIME, SIDEARM, cleanLoadout, fits, fitted, gunWith } from '../arsenal.js';
import { BOW, DRAW, MAX_HP, blastOn, createGame, fire, heading, holeBy, lefty, step, call } from '../sim.js';
import { packShot, unpackShot } from '../online.js';
import { cleanRules } from '../rules.js';
import { sillies } from '../silly.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: PRIME, fire: false }, TUBES = PRIMARY.filter((i) => ARMS[i].kind === 'rocket');
const run = (g, s, input = idle) => { const seen = []; for (let t = 0; t < s; t += DT) { step(g, input, DT); seen.push(...g.events.splice(0).map((e) => ({ ...e, at: g.t }))); } return seen; };
/** Us at z = 8 with that, a thin wall 8 m ahead, and somebody at each of these distances. */
function range(gun, head, at, more = {}, walls = [{ x: 0, z: 0, w: 8, d: 0.2, h: 4 }]) {
  const g = createGame({ map: 'flats', bots: at.length, seed: 5, rules: cleanRules({ mode: 'solo', cods: at.length + 1, tour: 0, kits: 2, gold: 0, ...more }) }), [me] = g.ents;
  g.map.boxes = walls; g.map.cells = null; g.map.kegs = []; g.golds = []; g.picks = []; g.drops = [];
  Object.assign(me, { lo: cleanLoadout([gun, fitted(0, 0, 0, head), 9, 0, 0, 3]), x: 0, y: 0, z: 8, vx: 0, vz: 0, yaw: 0, w: PRIME, prime: 6, shield: 0, cool: 0 });
  at.forEach((d, i) => Object.assign(g.ents[i + 1], { bot: false, remote: true, yaw: 0, x: 0, y: 0, z: 8 - d, shield: 0, hp: MAX_HP, armor: 0 }));
  return g;
}

test('a launcher is a primary, with a warhead to choose and nothing to bolt on', () => {
  assert.equal(TUBES.length, 2);
  for (const i of TUBES) {
    assert.ok(!SIDEARM.includes(i)); assert.deepEqual(fits(i), [[0], [0], [0], [0, 1, 2, 3]]);
    HEADS.forEach((h, n) => { const q = gunWith(i, fitted(0, 0, 0, n)); assert.equal(q.head, n); assert.ok(!q.pierces && !q.soft && !q.glows); assert.ok(Math.abs(q.speed - ARMS[i].speed * h.fast) < 1e-9); });
    assert.equal(cleanLoadout([i, fitted(1, 2, 1, 3), 9, 0, 0, 3])[1], fitted(0, 0, 0, 3));
  }
});

test('one rocket, one cod, and then it has to be loaded', () => {
  for (const i of TUBES) for (const n of HEADS.keys()) {
    const g = range(i, n, [6]), [me] = g.ents;
    fire(g, me, heading(0, 0)); assert.equal(me.prime, 5); assert.equal(me.cool, ARMS[i].load);
    const died = run(g, 1).filter((e) => e.type === 'cod');
    assert.deepEqual(died.map((e) => [e.id, e.how, e.arm]), [[1, 'rocket', i]], `${ARMS[i].name}, ${HEADS[n].name}`);
  }
});

test('each warhead reaches as far, and digs as much, as it says', () => {
  const g = range(TUBES[0], 0, [], {}, []), hit = (head, d) => blastOn(g.map, { x: 0, y: 0.5, z: 0, rocket: true, head }, { x: d, y: 0, z: 0 });
  assert.ok(hit(1, 3) === 0 && hit(0, 3) > 0 && hit(0, 5) === 0 && hit(2, 5) > 0);
  assert.ok(holeBy({ head: 3 }) > holeBy({ head: 0 }) && holeBy({ head: 0 }) > holeBy({ head: 1 }) && holeBy({ head: 1 }) > holeBy({ head: 2 }));
});

test('a bunker buster goes through the wall, and off half a second later. The others stop at it', () => {
  for (const n of HEADS.keys()) {
    const g = range(TUBES[0], n, []), [me] = g.ents, t = g.t;
    fire(g, me, heading(0, 0));
    const seen = run(g, 2), boom = seen.find((e) => e.type === 'boom'), met = 8 / gunWith(TUBES[0], fitted(0, 0, 0, n)).speed;
    assert.equal(boom.head, n);
    if (n < 3) assert.ok(boom.z > 0 && boom.at - t < met + 0.1, `${HEADS[n].name} ${boom.z}`);
    else { assert.ok(boom.z < -3 && boom.z > -9, `${boom.z}`); assert.ok(Math.abs(boom.at - t - met - 0.5) < 0.12, `${boom.at - t}`); assert.equal(seen.filter((e) => e.type === 'chip').length, 2, 'a hole on either side'); }
  }
});

test('a buster kills whoever is behind the wall, and in the ground or a second wall it waits its half second', () => {
  const g = range(TUBES[0], 3, [14]); fire(g, g.ents[0], heading(0, 0));
  assert.deepEqual(run(g, 2).filter((e) => e.type === 'cod').map((e) => e.id), [1]);
  for (const [walls, pitch] of [[[], -0.3], [[{ x: 0, z: 0, w: 8, d: 0.2, h: 4 }, { x: 0, z: -3, w: 8, d: 0.2, h: 4 }], 0], [[{ x: 0, z: -6, w: 8, d: 6, h: 4 }], 0]]) {
    const q = range(TUBES[0], 3, [], {}, walls), t = q.t; fire(q, q.ents[0], heading(0, pitch));
    const seen = run(q, 2), booms = seen.filter((e) => e.type === 'boom'), met = seen.find((e) => e.type === 'splat' && e.shot === -5);
    assert.equal(booms.length, 1); assert.ok(booms[0].at - met.at > 0.4 && booms[0].at - t < 1.3); assert.ok(booms[0].z > -3.1, `${booms[0].z}`);
  }
});

test('one travels online with its warhead and what it follows', () => {
  const g = range(TUBES[1], 2, []); fire(g, g.ents[0], heading(0, 0));
  const e = g.events.find((q) => q.type === 'shot');
  for (const more of [{}, { seek: 3 }, { seek: 5, slip: true }]) { const { shot } = unpackShot(packShot({ ...e, shot: { ...e.shot, ...more } })); assert.ok(shot.rocket && shot.arm === e.shot.arm); assert.equal(shot.seek, more.seek); assert.equal(!!shot.slip, !!more.slip); }
});

test('a launcher brings down a cod copter, and bots who have one try to', () => {
  const shots = (bot) => {
    const g = createGame({ map: 'flats', bots: 1, seed: 9, rules: cleanRules({ mode: 'solo', cods: 2, tour: 0, kits: 2, gold: 0, copter: 1 }) }), [me, it] = g.ents; let fired = 0, down = 0;
    g.map.boxes = []; g.map.cells = null;
    me.copter = true; call(g, me);
    for (let t = 0; t < 40 && !down; t += DT) {
      Object.assign(me, { x: 15, z: 15, hp: MAX_HP, shield: 2, dead: 0 }); Object.assign(it, { hp: MAX_HP, dead: 0, lo: cleanLoadout([TUBES[0], 0, 9, 0, 0, 3]), prime: bot ? it.prime || 6 : 0, sidearm: 0, nades: 0, nades2: 0 });
      step(g, { ...idle, x: 0, z: 0 }, DT);
      for (const e of g.events.splice(0)) { if (e.type === 'shot' && e.id === 1 && e.shot.seek === 0) fired++; if (e.type === 'copter' && e.what === 'down') { down++; assert.equal(e.by, 1); } }
    }
    return [fired, down];
  };
  const [fired, down] = shots(true); assert.ok(fired >= 2 && down === 1, `${fired} ${down}`);
  assert.deepEqual(shots(false), [0, 0]);
});

test('a gun in each fin: they take turns, twice as quickly, and it costs as much as one', () => {
  const two = { silly: sillies('twins') };
  { const g = range(2, 0, [], two), [me] = g.ents, was = me.prime = 180; const at = [];
    for (let i = 0; i < 20; i++) { const left = lefty(g, me); while (me.cool > 0) run(g, DT); g.events.length = 0; fire(g, me, heading(0, 0)); const s = g.events.find((e) => e.type === 'shot').shot; assert.ok(left ? s.x < 0 : s.x > 0); at.push(g.t); }
    assert.equal(was - me.prime, 10); assert.ok((at.at(-1) - at[0]) / 19 < ARMS[2].every * 0.75, 'quicker'); }
  { const g = range(TUBES[0], 0, [], two), [me] = g.ents; // two rockets before there is any loading
    fire(g, me, heading(0, 0)); assert.equal(me.prime, 6); assert.ok(me.cool < 0.5 && !g.events.some((e) => e.type === 'reload'));
    me.cool = 0; fire(g, me, heading(0, 0)); assert.equal(me.prime, 5); assert.equal(me.cool, ARMS[TUBES[0]].load); }
  { const g = createGame({ map: 'flats', bots: 1, rules: cleanRules({ mode: 'solo', cods: 2, tour: 0, guns: 'all', ...two }) }), [me] = g.ents; Object.assign(me, { w: BOW, shield: 0, cool: 0 });
    const n = me.bolts; fire(g, me, heading(0, 0)); assert.ok(me.bolts === n && me.cool === DRAW / 2); me.cool = 0; fire(g, me, heading(0, 0)); assert.equal(me.bolts, n - 1); }
  { const g = range(2, 0, []), [me] = g.ents; fire(g, me, heading(0, 0)); assert.ok(!me.hand && !lefty(g, me)); }
});
