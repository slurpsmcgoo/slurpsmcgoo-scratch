import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const play = (map, cods, seed) => { const g = createGame({ seed, map, level: 'medium', rules: { mode: 'flag', cods, caps: 10, tour: 0 } }); g.ents[0].bot = true; return g; };
test('capture the cod: teams spread out, and still take it and bring it home', () => {
  let packed = 0, all = 0, takes = 0, scores = 0;
  for (const [map, cods, seconds] of [['city', 32, 100], ['harbour', 12, 120]]) {
    const g = play(map, cods, 3);
    for (let i = 0; i < 60 * seconds; i++) {
      step(g, idle, DT);
      for (const e of g.events.splice(0)) if (e.type === 'flag') { if (e.what === 'take') takes++; if (e.what === 'score') scores++; }
      if (i % 60 || g.t < 15) continue;
      for (const e of g.ents) if (!e.dead && !e.off) { all++; if (g.ents.filter((o) => o !== e && !o.dead && !o.off && o.team === e.team && Math.hypot(o.x - e.x, o.z - e.z) < 7).length >= 3) packed++; }
    }
  }
  assert.ok(packed / all < 0.08, `${packed / all}`);
  assert.ok(takes > 4 && scores > 0, `${takes} taken, ${scores} home`);
});
test('they go by more than one way, and only a few follow whoever has it', () => {
  const g = play('harbour', 12, 5), goals = (team) => new Set(g.ents.filter((e) => e.team === team && !e.dead && e.goal).map((e) => e.goal.slice(0, 2).map((v) => Math.round(v / 6)).join()));
  for (let i = 0; i < 90; i++) step(g, idle, DT);
  assert.ok(goals(0).size >= 3 && goals(1).size >= 3, `${[...goals(0)]}`);
  const who = g.ents.find((e) => e.team === 0), theirs = g.flags[1];
  let with1 = 0;
  for (let i = 0; i < 240; i++) { Object.assign(who, { x: 0, z: 0, hp: 5, dead: 0, shield: 9 }); Object.assign(theirs, { by: who.id, out: true }); step(g, idle, DT); with1 = Math.max(with1, g.ents.filter((e) => e !== who && e.team === 0 && !e.dead && e.goal && Math.hypot(e.goal[0] - who.x, e.goal[1] - who.z) < 1).length); }
  assert.ok(with1 <= 3, `${with1} follow`);
});
