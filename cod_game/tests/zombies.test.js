import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Guest, Host } from '../online.js';
import { cleanRules, describeRules, standard } from '../rules.js';
import { MAX_HP, allies, createGame, folk, might, step, target } from '../sim.js';
import { BOSS, CRAB, FIRST, JELLY, KINDS, LOOKS, PUFFER, SPITTER, TIERS, waveOf } from '../zombies.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const start = (more = {}, opts = {}) => createGame({ seed: 4, level: 'medium', ...opts, rules: { mode: 'zombies', ...more } });
const them = (g) => g.ents.filter((e) => e.zombie && !e.dead);
/** Run for a while. each(g) before every step. */
const run = (g, seconds, each = () => {}, input = idle) => { const seen = []; for (let t = 0; t < seconds; t += DT) { each(g); step(g, input, DT); seen.push(...g.events.splice(0)); } return seen; };

test('waves grow, and get runners and then brutes', () => {
  for (let n = 1; n < 20; n++) { const a = waveOf(n, 4), b = waveOf(n + 1, 4); assert.ok(b.total > a.total && b.hp >= a.hp && b.pace >= a.pace && b.every <= a.every); }
  assert.deepEqual([waveOf(2, 4).kinds[1], waveOf(4, 4).kinds[2]], [0, 0]);
  assert.ok(waveOf(3, 4).kinds[1] > 0 && waveOf(5, 4).kinds[2] > 0);
  assert.ok(waveOf(5, 8).total > waveOf(5, 1).total && waveOf(5, 4, 0).hp < waveOf(5, 4, 2).hp);
  assert.ok(waveOf(99, 32, 2).most <= 24);
});
test('four defend together, zombies come up away from them, and nobody shoots a friend', () => {
  const g = start();
  assert.deepEqual([folk(g).length, g.ents.length, g.teams], [4, 32, null]);
  const [me] = g.ents;
  for (const e of folk(g)) assert.ok(Math.hypot(e.x - me.x, e.z - me.z) < 15, 'side by side');
  assert.ok(allies(g, me, g.ents[1]) && !allies(g, me, g.ents[FIRST]));
  assert.equal(them(g).length, 0);
  let near = 99;
  run(g, 14, () => { for (const e of folk(g)) e.shield = 1; for (const e of g.events) if (e.type === 'spawn') near = Math.min(near, ...folk(g).map((o) => Math.hypot(o.x - e.x, o.z - e.z))); });
  assert.ok(g.wave.n === 1 && them(g).length > 0);
  assert.ok(near > 8, `${near}`);
});
test('left alone they reach you, bite, and that is the end of it', () => {
  const g = start({}, { bots: 0, seed: 2 }), seen = run(g, 90);
  assert.ok(seen.some((e) => e.type === 'bite'));
  assert.ok(seen.some((e) => e.type === 'cod' && e.id === 0 && e.how === 'bite'));
  assert.ok(g.winner?.zombie && seen.some((e) => e.what === 'lost'));
});
test('whoever is down waits for the wave to end, then everyone is mended and armed', () => {
  const g = start({}, { bots: 1 }), [me, mate] = g.ents;
  run(g, 9);
  Object.assign(me, { hp: 0, dead: 2 });
  mate.hp = 1;
  run(g, 5, () => { mate.shield = 1; });
  assert.ok(me.dead, 'still down');
  g.wave.left = 0;
  for (const e of them(g)) Object.assign(e, { hp: 0, dead: 0.5 });
  const seen = run(g, 0.1);
  assert.ok(seen.some((e) => e.type === 'wave' && e.what === 'clear'));
  assert.deepEqual([me.dead, me.hp, mate.hp], [0, MAX_HP, MAX_HP]);
  assert.ok(g.wave.rest > 5);
  Object.assign(g.wave, { n: 2, rest: 0, left: 0, kind: waveOf(2, 2) });
  assert.ok(run(g, 0.1).some((e) => e.type === 'pick' && e.id === 0), 'a weapon every second wave');
});
test('there is no last wave, and every one is worse than the one before', () => {
  for (const grade of [0, 1, 2]) for (let n = 1; n < 80; n++) {
    const a = waveOf(n, 4, grade), b = waveOf(n + 1, 4, grade);
    assert.ok(b.total > a.total && b.hp > a.hp && b.bite >= a.bite && b.pace >= a.pace && b.every <= a.every, `${n}`);
    assert.ok(b.pace < 0.92 && b.kinds.every((v) => v >= 0) && b.kinds[0] > 0.09 && Math.abs(b.kinds.reduce((p, q) => p + q) - 1) < 1e-9, `${n}`);
  }
  const g = start();
  Object.assign(g.wave, { n: 40, rest: 0, left: 0, kind: waveOf(40, 4) });
  assert.ok(run(g, 0.05).some((e) => e.type === 'wave' && e.what === 'clear'));
  assert.ok(!g.winner && g.wave.rest > 5);
});
test('getting up on something isn’t safe: they spit', () => {
  const g = start({}, { bots: 0, map: 'flats' }), [me] = g.ents;
  let spat = 0;
  run(g, 40, () => { Object.assign(me, { x: 0, z: 0, y: 2.6, hp: 5 }); spat += g.events.filter((e) => e.type === 'shot' && e.shot.spit).length; }).forEach((e) => { if (e.type === 'shot' && e.shot.spit) spat++; });
  assert.ok(spat > 2, `${spat}`);
});
test('stragglers don’t hold a wave up for ever', () => {
  const g = start({}, { map: 'city', bots: 0 }), [me] = g.ents;
  run(g, 9, () => { me.shield = 1; });
  g.wave.left = 0;
  const [one, ...rest] = them(g);
  for (const e of rest) Object.assign(e, { hp: 0, dead: 0.5 });
  Object.assign(one, { x: -me.x, z: -me.z, y: 0, pace: 0 });
  run(g, 20, () => { me.shield = 1; });
  assert.ok(Math.hypot(one.x - me.x, one.z - me.z) < 70 && one.pace > 0, 'it came up again nearer');
});
test('a brute is bigger, tougher, and hit where it is seen', () => {
  const g = start({}, { bots: 0 }), [me] = g.ents, z = g.ents[FIRST];
  Object.assign(me, { x: -12, z: 18, y: 0, yaw: 0, pitch: 0 });
  const shoot = (kind, up) => {
    Object.assign(z, { dead: 0, hp: 20, score: kind, big: KINDS[kind].big, x: -12, z: 12, y: 0, yaw: 1.57, vx: 0, vz: 0, rise: 9, low: 0, shield: 0 });
    g.shots = [{ id: 1, by: 0, ago: 0, x: -12, y: up, z: 13.4, vx: 0, vy: 0, vz: -50, life: 0.1, spin: 0 }];
    g.past = [];
    g.t = 3;
    for (let i = 0; i < 4; i++) step(g, idle, DT);
    return z.hp < 20;
  };
  assert.deepEqual([shoot(0, 0.8), shoot(0, 1.9), shoot(2, 1.9)], [true, false, true]);
  assert.equal(target(g, me, 0.3)?.id, FIRST);
});
test('the menu shows only what counts', () => {
  assert.deepEqual(describeRules(cleanRules({ mode: 'zombies', goal: 5, time: 3, gravity: 0.3 })), ['Mode: zombies', 'Gravity: moon']);
  assert.ok(standard(cleanRules({ mode: 'zombies', goal: 5 })) && !standard(cleanRules({ mode: 'zombies', ammo: 'endless' })));
});
test('online: a guest defends too, sees them where they are, and can take any seat', () => {
  let now = 0;
  const air = [], pair = () => { const ends = [0, 1].map(() => ({ msg: [], bye: [] })); return ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.06, go: () => ends[1 - i].msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].msg.push(f), onClose: (f) => ends[i].bye.push(f), close() { ends[1 - i].bye.forEach((f) => f()); } })); };
  const host = new Host({ name: 'Host', bots: true, seed: 3 }), news = [];
  const [a, b] = pair();
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  const pass = (s, each = () => {}) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); each(); if (host.playing) host.step(idle, DT); if (guest.playing) news.push(...guest.step(idle, DT)); } };
  pass(0.4);
  host.start('medium', true, 'flats', cleanRules({ mode: 'zombies' }));
  const safe = () => { for (const e of folk(host.g)) e.shield = 1; };
  pass(16, safe);
  assert.deepEqual([folk(host.g).length, folk(guest.g).length, guest.g.wave.n], [4, 4, 1]);
  assert.ok(news.some((e) => e.type === 'wave' && e.what === 'start'));
  const up = them(host.g);
  assert.ok(up.length > 1);
  for (const e of up) { const seen = guest.g.ents[e.id]; if (host.g.t - guest.g.t < 0.4 && !seen.dead) assert.ok(seen.zombie && Math.hypot(seen.x - e.x, seen.z - e.z) < 2.5, `${seen.x},${seen.z} and ${e.x},${e.z}`); }
  // Somebody in a seat that zombies use, and gone again.
  host.sit(FIRST + 1, { name: 'Late', skin: null });
  assert.ok(!host.g.ents[FIRST + 1].zombie && allies(host.g, host.g.ents[0], host.g.ents[FIRST + 1]));
  assert.ok(host.g.ents[FIRST + 1].dead, 'in from the next wave');
  host.vacate(FIRST + 1);
  assert.ok(host.g.ents[FIRST + 1].zombie);
});

/** One of a kind, 'gap' metres in front of us, with nothing in the way. */
function meet(kind, gap, more = {}) {
  const g = start({}, { bots: 0, map: 'flats' }), [me] = g.ents, z = g.ents[FIRST];
  g.map.boxes = []; g.map.cells = null; g.map.kegs = []; g.picks = [];
  Object.assign(g.wave, { n: 1, rest: 0, left: 5, kind: { ...waveOf(1, 1), most: 0 } });
  Object.assign(me, { x: 0, z: 10, y: 0, shield: 0 });
  Object.assign(z, { dead: 0, hp: 9, score: kind, big: KINDS[kind].big, lift: KINDS[kind].lift ?? 0, x: 0, z: 10 - gap, y: 0, yaw: Math.PI, rise: 0, pace: 0.4, fuse: 0, wind: 0, next: 0, gnaw: 0, think: 0, stuck: 0, far: 0, from: [0, 0], foe: null, vx: 0, vz: 0, shield: 0, ...more });
  return { g, me, z };
}
test('there is a look for every kind, and every kind turns up', () => {
  assert.equal(KINDS.length, LOOKS.length);
  const g = start({}, { bots: 0, seed: 9 }), seen = new Set();
  Object.assign(g.wave, { n: 29, rest: 0.01, left: 0 });
  run(g, 60, () => { g.ents[0].shield = 1; for (const e of them(g)) { seen.add(e.score); if (g.wave.alive > 14) Object.assign(e, { hp: 0, dead: 0.2 }); } });
  assert.equal(seen.size, KINDS.length, [...seen].join());
  assert.equal(g.wave.n, 30);
});
test('a puffer goes off beside you, and takes its friends with it when it is shot', () => {
  const near = meet(PUFFER, 1.6), seen = run(near.g, 1.2);
  assert.ok(seen.some((e) => e.type === 'swell') && seen.some((e) => e.type === 'boom') && near.me.hp < MAX_HP && near.z.dead);
  const far = meet(PUFFER, 9, { hp: 0.5 }), friend = far.g.ents[FIRST + 1];
  Object.assign(friend, { ...far.z, id: FIRST + 1, score: 0, big: 1, hp: 1, x: 1.4 });
  far.g.shots.push({ id: 1, by: 0, ago: 0, x: 0, y: 0.8, z: 2.5, vx: 0, vy: 0, vz: -50, life: 0.2, spin: 0 });
  run(far.g, 0.3);
  assert.ok(far.z.dead && friend.dead && far.me.hp === MAX_HP);
  assert.equal(far.me.score, 2);
});
test('a spitter keeps away and spits', () => {
  const { g, z } = meet(SPITTER, 9);
  const seen = run(g, 5);
  assert.ok(seen.filter((e) => e.type === 'shot' && e.shot.spit).length >= 3);
  assert.ok(Math.hypot(z.x, z.z - 10) > 6);
});
test('a crab is hard from the front, not from behind', () => {
  const hit = (yaw) => { const { g, z } = meet(CRAB, 6, { yaw, rise: 9 }); g.shots.push({ id: 1, by: 0, ago: 0, x: 0, y: 0.9, z: 6, vx: 0, vy: 0, vz: -50, life: 0.2, spin: 0 }); run(g, 0.2); return 9 - z.hp; };
  assert.ok(Math.abs(hit(Math.PI) - 0.2) < 0.01 && hit(0) === 1, `${hit(Math.PI)} ${hit(0)}`);
});
test('a jelly comes over a wall', () => {
  const { g, z } = meet(JELLY, 12);
  g.map.boxes = [{ of: 0, x: 0, z: 4, w: 30, d: 0.5, h: 3 }]; g.map.cells = null;
  let top = 0;
  const seen = run(g, 9, () => { top = Math.max(top, z.y); });
  assert.ok(top > 2.5 && seen.some((e) => e.type === 'bite'), `${top}`);
});
test('the big one slams, and a jump saves you', () => {
  for (const jump of [false, true]) {
    const { g, me } = meet(BOSS, 6, { hp: 99 });
    let reared = 9;
    const seen = [];
    for (let t = 0; t < 1.6; t += DT) { step(g, { ...idle, jump: jump && t > reared + 0.7 }, DT); const ev = g.events.splice(0); if (ev.some((e) => e.type === 'rear')) reared = t; seen.push(...ev); if (ev.some((e) => e.type === 'slam')) break; }
    assert.ok(seen.some((e) => e.type === 'slam'));
    assert.equal(me.hp < MAX_HP, !jump);
  }
});
test('better guns turn up as the waves go by', () => {
  const g = start({}, { bots: 0, map: 'flats' }), out = () => new Set(g.picks.filter((p) => !p.wait && TIERS[p.kind]).map((p) => p.kind));
  assert.equal(out().size, 0);
  for (const n of [2, 5, 15]) {
    for (let i = g.wave.n + 1; i <= n; i++) { Object.assign(g.wave, { n: i - 1, rest: 0.001, left: 0 }); for (const e of them(g)) Object.assign(e, { hp: 0, dead: 0.5 }); step(g, idle, DT); }
    const want = Object.keys(TIERS).filter((k) => TIERS[k] <= n).length;
    assert.equal(out().size, want, `wave ${n}: ${[...out()]}`);
  }
});

test('the more people, the bigger the waves, and a bot is half of one', () => {
  const wave = (people, bots) => { const g = start({}, { bots: 0 }); for (let i = 1; i < people + bots; i++) Object.assign(g.ents[i], { zombie: false, off: false, bot: i >= people, dead: 0, hp: 5 }); g.wave.rest = 0.001; assert.equal(might(g), people + bots / 2); step(g, idle, DT); return g.wave.kind.total; };
  const sizes = [wave(1, 0), wave(1, 3), wave(2, 2), wave(3, 1), wave(4, 0), wave(8, 0)];
  assert.ok(sizes.every((v, i) => !i || v > sizes[i - 1]), sizes.join());
});
