import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_HP, SPEEDS, createGame, fire, heading, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const pair = (far, x = 0) => {
  const g = createGame({ seed: 4, map: 'flats', bots: 1, rules: { cods: 2, dig: 0, tour: 0 } }), [me, foe] = g.ents;
  g.map.boxes = []; g.map.cells = null; g.map.kegs = []; g.picks = [];
  Object.assign(foe, { bot: false, remote: true, x, z: -far, y: 0, shield: 0, armor: 0, hp: MAX_HP, dead: 0 });
  Object.assign(me, { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, shield: 0, cool: 0, dead: 0, spin: 1, fired: 0 });
  return { g, me, foe };
};
test('bullets are as fast as real ones, and hit whoever is anywhere along the way', () => {
  assert.ok(SPEEDS.shot > 300 && SPEEDS.smg > 300 && SPEEDS.mini > 700);
  for (const [w, more] of [[0, { mag: 12, deep: true }], [7, { slugs: 50 }], [6, { belt: 50 }]]) for (const far of [2, 3.3, 5, 7.7, 11, 15]) {
    const { g, me, foe } = pair(far);
    Object.assign(me, { w, ...more });
    let hits = 0;
    for (let i = 0; i < 12; i++) { Object.assign(me, { cool: 0, burst: 0, mag: 12, bloom: 0, spin: 1 }); fire(g, me, heading(0, -0.01)); step(g, { ...idle, w }, DT); step(g, { ...idle, w }, DT); if (foe.hp < MAX_HP || foe.dead) hits++; Object.assign(foe, { hp: MAX_HP, dead: 0, x: 0, z: -far, y: 0, shield: 0 }); Object.assign(me, { x: 0, z: 0, y: 0 }); }
    assert.ok(hits >= 9, `weapon ${w} at ${far} m: ${hits} of 12`);
  }
});
test('the silenced one still only reaches 17 metres, and is weaker towards the end', () => {
  const hurt = (far) => { const { g, me, foe } = pair(far); Object.assign(me, { w: 7, slugs: 90 }); for (let i = 0; i < 20 && foe.hp === MAX_HP; i++) { me.cool = 0; fire(g, me, heading(0, -0.01)); for (let k = 0; k < 6; k++) step(g, { ...idle, w: 7 }, DT); Object.assign(me, { x: 0, z: 0 }); } return MAX_HP - foe.hp; };
  assert.ok(hurt(4) > hurt(13) && hurt(13) > 0 && hurt(21) === 0);
});
test('with the last shot gone, the other gun is in your hands at once', () => {
  const { g, me } = pair(30, 20);
  Object.assign(me, { w: 2, rockets: 1, gun: true, shield: 0 });
  step(g, { ...idle, w: 2, fire: true }, DT);
  step(g, { ...idle, w: 2 }, DT);
  assert.ok(me.rockets === 0 && me.w === 0 && me.cool <= 0.3 && g.events.some((e) => e.type === 'empty' && e.id === 0));
});
