import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RANKED, cleanRules, played, settled, standard } from '../rules.js';
import { LISTS } from '../lists.js';
import { MAX_HP, WEAPONS, createGame, fire, heading, flyable, hushed, nearMiss, swish, unheard, spreadOf, step, wound } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
/** Two cod on open ground, ten metres apart. */
function pair(hard, more = {}) {
  const g = createGame({ seed: 4, map: 'flats', bots: 1, rules: { hard, cods: 2, dig: 0, tour: 0, ...more } }), [me, foe] = g.ents;
  g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
  Object.assign(foe, { bot: false, remote: true, x: 0, z: -10, y: 0, shield: 0, armor: 0, hp: MAX_HP, dead: 0 });
  Object.assign(me, { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, shield: 0, armor: 0, dead: 0 });
  return { g, me, foe };
}
test('Hard Cod: six kinds of gun and grenades, nothing from above, nothing to heal you, and not where the mode has its own rules', () => {
  for (const mode of ['solo', 'teams', 'flag', 'sectors', 'bomb', 'zombies']) {
    const r = played(cleanRules({ mode, hard: 1, arms: 2047 })), guns = WEAPONS.map((_, i) => i).filter((i) => (r.arms >> i) & 1);
    assert.deepEqual(guns, [0, 2, 3, 6, 7, 8]);
    assert.ok(r.nades > 0 && !r.armor && !r.gold && !r.copter && !r.salvo && !r.tanks && !r.streaks && !r.pads);
    assert.ok(settled(cleanRules({ mode, hard: 1 }), 'arms') && !settled(cleanRules({ mode }), 'arms'));
  }
  for (const mode of ['party', 'dinner', 'school']) assert.equal(played(cleanRules({ mode, hard: 1 })).hard, 0);
  assert.ok(!standard(cleanRules({ hard: 1 })));
  for (const { rules } of Object.values(RANKED)) assert.equal(played(cleanRules(rules)).hard, 0);
  assert.equal(createGame({ map: 'city', rules: { mode: 'teams', hard: 1, cods: 4 } }).tanks.length, 0);
});
test('two shots are enough, where it used to take five', () => {
  for (const [hard, want] of [[0, 5], [1, 2]]) {
    const { g, foe } = pair(hard);
    let n = 0;
    while (!foe.dead && n < 9) { wound(g, foe, 0, 1, 0, 'shot'); n++; }
    assert.equal(n, want);
  }
});
test('from the hip it goes wide, and down the sights where you look. The other button isn’t another way of firing', () => {
  const { g, me } = pair(1);
  for (const w of [0, 2, 3, 6, 7, 8]) { me.w = w; me.deep = false; const hip = spreadOf(me, 1); me.deep = true; assert.ok(hip >= 0.05 && spreadOf(me, 1) <= (w === 3 ? 0.06 : 0.02), `${w}: ${hip}`); }
  Object.assign(me, { w: 0, deep: true, cool: 0, burst: 0, mag: 12, bloom: 0 });
  fire(g, me, heading(0, 0));
  assert.ok(me.burst === 0 && me.cool < 0.2 && me.mag === 11, 'one shot, not three');
  Object.assign(me, { w: 2, rockets: 3, cool: 0 });
  fire(g, me, heading(0, 0));
  assert.ok(me.rockets === 2 && g.shots.at(-1).rocket && !g.shots.at(-1).big, 'a rocket, not the big one');
  Object.assign(me, { w: 3, shells: 8, barrels: 2, cool: 0 });
  fire(g, me, heading(0, 0));
  assert.ok(me.shells === 7 && me.barrels === 1, 'one barrel at a time');
  Object.assign(me, { w: 6, belt: 50, cool: 0, spin: 1 });
  fire(g, me, heading(0, 0));
  assert.equal(me.belt, 49, 'the minigun fires, sights or not');
  const far = (deep) => { const q = pair(1); for (let i = 0; i < 60; i++) step(q.g, { ...idle, z: 1, deep }, DT); return -q.me.z; };
  assert.ok(far(true) < far(false) * 0.8, 'and you go slower');
});
test('bots play it too, with nothing but what there is', () => {
  const g = createGame({ map: 'reef', bots: 9, seed: 2, rules: { hard: 1, cods: 10, tour: 0 } }), hows = new Set();
  g.ents[0].bot = true;
  for (let i = 0; i < 60 * 60; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) if (e.type === 'cod') hows.add(e.how); for (const e of g.ents) assert.ok([0, 2, 3, 6, 7, 8].includes(e.w)); }
  assert.ok(hows.size > 1 && [...hows].every((h) => ['shot', 'shell', 'smg', 'mini', 'snipe', 'rocket', 'nade', 'slap', 'keg', 'lob'].includes(h)), [...hows].join());
});
test('shots that go by make you duck: near ones, and not your own side’s. Bots aim worse for it, and it passes', () => {
  const { g, me, foe } = pair(1);
  assert.ok(nearMiss({ x: 1.2, y: 0, z: -10 }, { x: 0, y: 0.8, z: 0, vx: 0, vy: 0, vz: -380 }) && !nearMiss({ x: 3, y: 0, z: -10 }, { x: 0, y: 0.8, z: 0, vx: 0, vy: 0, vz: -380 }) && !nearMiss({ x: 0, y: 0, z: 10 }, { x: 0, y: 0.8, z: 0, vx: 0, vy: 0, vz: -380 }));
  Object.assign(foe, { bot: true, remote: false, x: 1.4 });
  Object.assign(me, { w: 0, cool: 0, mag: 12, deep: true });
  fire(g, me, heading(0, 0));
  assert.ok(foe.pinned > 0.1);
  for (let i = 0; i < 120; i++) step(g, idle, DT);
  assert.ok(!foe.pinned);
  const soft = pair(0);
  Object.assign(soft.foe, { bot: true, remote: false, x: 1.4 });
  fire(soft.g, soft.me, heading(0, 0));
  assert.ok(!soft.foe.pinned, 'only in Hard Cod');
});
test('Hard Cod is played with friendly fire on, unless somebody turns it off', () => {
  for (const key of ['hard', 'bighard', 'terloo']) for (const [rules] of LISTS[key].of) assert.equal(rules.friendly, 1);
  assert.equal(played(cleanRules({ hard: 1, friendly: 0 })).friendly, 0);
});
test('a slide in Hard Cod is once every ten seconds', () => {
  const count = (hard) => {
    const { g, me } = pair(hard);
    let n = 0, was = false;
    for (let i = 0; i < 60 * 21; i++) { if (i % 90 === 0) Object.assign(me, { x: 0, z: 0 }); Object.assign(me, { hp: MAX_HP, dead: 0 }); step(g, { ...idle, z: 1, slide: i % 90 > 30 }, DT); if (me.slide > 0 && !was) n++; was = me.slide > 0; }
    return n;
  };
  const hard = count(1);
  assert.ok(hard >= 2 && hard <= 3, `${hard}`);
  assert.ok(count(0) > 8);
});
test('whoever swims slowly can get behind a bot, and is heard at full speed', () => {
  const { g, me, foe } = pair(0);
  Object.assign(foe, { bot: true, remote: false, yaw: Math.PI * 0, aim: null, mem: null });
  Object.assign(me, { x: foe.x, z: foe.z + 6, vx: 0, vz: -2.5, loud: -9 }); // it looks towards -z, away
  assert.equal(swish(me), 0);
  assert.ok(unheard(g, foe, me));
  me.vz = -6.4;
  assert.ok(swish(me) === 1 && !unheard(g, foe, me));
  Object.assign(me, { vz: -2.5, loud: g.t });
  assert.ok(!unheard(g, foe, me), 'a shot gives it away');
  Object.assign(me, { loud: -9, z: foe.z - 6 });
  assert.ok(!unheard(g, foe, me), 'it is in front');
});
test('copters and tanks stay out of Hard Cod unless the match rules let them in, and never get into Codterloo', () => {
  const as = (more) => { const r = played(cleanRules({ mode: 'teams', hard: 1, ...more })); return [r.copter, r.tanks]; };
  assert.deepEqual([as({}), as({ heavy: 1 }), as({ heavy: 2 }), as({ heavy: 3 }), as({ hard: 2, heavy: 3 })], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 0]]);
  assert.ok(!settled(cleanRules({ hard: 1 }), 'heavy') && settled(cleanRules({}), 'heavy') && settled(cleanRules({ hard: 2 }), 'heavy'));
  assert.ok(createGame({ map: 'metro', rules: { mode: 'teams', hard: 1, heavy: 2, cods: 4 } }).tanks.length > 0);
  assert.ok(flyable(createGame({ map: 'metro', rules: { mode: 'teams', hard: 1, heavy: 1, cods: 4 } })) && !flyable(createGame({ map: 'metro', rules: { mode: 'teams', hard: 1, cods: 4 } })));
});
test('the silenced SMG carries in Hard Cod: three hits close by, four to 25 metres, more further off', () => {
  const hits = (hard, far) => { const { g, foe } = pair(hard); let n = 0; while (!foe.dead) { wound(g, foe, 0, hushed(g, far), 0, 'smg'); n++; } return n; };
  assert.deepEqual([8, 20, 40, 60].map((d) => hits(1, d)), [3, 4, 5, 7]);
  assert.ok(hits(0, 4) > 6);
});
test('a bullet nudges whoever it hits, and doesn’t throw them, however fast it is', () => {
  const { g, me, foe } = pair(0);
  Object.assign(foe, { remote: false, bot: true, z: -6 });
  Object.assign(me, { w: 0, cool: 0, mag: 12, deep: true });
  fire(g, me, heading(0, 0));
  let most = 0;
  for (let i = 0; i < 4; i++) { step(g, idle, DT); most = Math.max(most, -foe.vz); }
  assert.ok(foe.hp < MAX_HP && most > 0.5 && most < 8.5, `${most} m/s`);
});
