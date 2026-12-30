import test from 'node:test';
import assert from 'node:assert/strict';
import { RANKED, cleanRules, played, settled, standard } from '../rules.js';
import { MAX_HP, WEAPONS, createGame, fire, heading, spreadOf, step, wound } from '../sim.js';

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
    const r = played(cleanRules({ mode, hard: 1, arms: 1023 })), guns = WEAPONS.map((_, i) => i).filter((i) => (r.arms >> i) & 1);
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
