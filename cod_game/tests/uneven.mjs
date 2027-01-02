// How many of one side of Asymmetric Codfare are a match for one of the other? Bots against bots; what it says goes into `worth` in uneven.js.
//   node tests/uneven.mjs             every pair on the lists, at the number that suits it
//   node tests/uneven.mjs 0 4 2 3 4   railcods against cod guns (numbers in SETS), at 2, 3 and 4 to 1
import { createGame, step } from '../sim.js';
import { SETS, oddsOf } from '../uneven.js';
import { LISTS } from '../lists.js';

/** The share of all kills that the few get. Half is fair, because both sides need as many. */
export function share(few, many, odds, { maps = ['harbour', 'forest', 'terraces', 'fort'], minutes = 2.5, level = 'hard', cods = 12 } = {}) {
  const got = [0, 0];
  maps.forEach((map, k) => {
    const g = createGame({ map, level, seed: 11 + k * 2, bots: cods, ghost: true, rules: { mode: 'uneven', cods, elite: few, rabble: many, odds, tour: 0, goal: 500 } });
    for (let t = 0; t < minutes * 60; t += 1 / 60) { step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60); g.events.length = 0; }
    g.teams.forEach((n, i) => { got[i] += n; });
  });
  return [got[0] / Math.max(1, got[0] + got[1]), got];
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [few, many, ...odds] = process.argv.slice(2).map(Number), all = many === undefined ? LISTS.uneven.of.map(([r]) => [r.elite, r.rabble, [oddsOf(r.elite, r.rabble)]]) : [[few, many, odds.length ? odds : [oddsOf(few, many)]]];
  for (const [a, b, list] of all) for (const n of list) { const [s, got] = share(a, b, n); console.log(`${SETS[a].name} / ${SETS[b].name}, ${n} to 1: the few get ${Math.round(s * 100)}% (${got.join(' to ')})`); }
}
