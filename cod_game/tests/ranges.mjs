// Which weapon wins at which distance? One master bot with it against one with the cod gun, on open ground, both weaving but
// keeping to a set distance, so that it is the weapon that is measured and not the footwork.
//   npm run ranges           300 fights for each weapon at each distance, with middling aim
//   npm run ranges -- 0.11   the same with poor aim
//   npm run ranges -- 0.06 300 7   only weapon 7
// What we want: a little better than the cod gun where it belongs (60 to 70%), about even next to that, and worse elsewhere.
import { LEVELS, WEAPONS, createGame, give, step } from '../sim.js';
import { RANKED } from '../rules.js';

const KINDS = [null, 'rail', 'rocket', 'shell', 'plate', 'zap', 'mini', 'smg', 'snipe', 'saw'], AT = [2.5, 5, 8, 12, 18, 26, 34];
const [error = 0.06, fights = 300, just] = process.argv.slice(2).map(Number);
console.log(`% won against the cod gun, aim error ${error}\n${''.padEnd(22)}${AT.map((d) => `${d} m`.padStart(7)).join('')}`);
for (let w = 1; w < WEAPONS.length; w++) {
  if (just && w !== just) continue;
  const row = AT.map((far) => {
    let won = 0, all = 0;
    for (let i = 0; i < fights; i++) {
      const g = createGame({ seed: i * 37 + 5, map: 'flats', bots: 1, rules: { ...RANKED.dm.rules, arms: 1023, cods: 2, nades: 0, time: 0 } }), skill = { ...LEVELS.master, error, every: 0.15, reaction: 0.25 };
      g.map.boxes = g.map.boxes.filter((b) => b.border);
      g.picks.length = g.golds.length = 0;
      const [a, b] = i % 2 ? g.ents : [...g.ents].reverse(), turn = (i * 2.4) % 6.283; // the one with it isn't always the first to be moved
      for (const [e, side, only] of [[a, 1, w], [b, -1, 0]]) Object.assign(e, { bot: true, level: skill, only, keep: far, shield: 0, cool: 0.2, x: (Math.sin(turn) * far * side) / 2, z: (Math.cos(turn) * far * side) / 2, y: 0, yaw: side > 0 ? turn : turn + Math.PI, hp: 5 });
      give(a, KINDS[w]);
      a.w = w;
      while (!a.dead && !b.dead && g.t < 30) { step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60); g.events.length = 0; }
      if (a.dead || b.dead) { all++; won += b.dead ? (a.dead ? 0.5 : 1) : 0; }
    }
    return all > fights / 3 ? Math.round((won / all) * 100) : NaN;
  });
  console.log(WEAPONS[w].name.padEnd(22) + row.map((v) => (Number.isNaN(v) ? '-' : `${v}%`).padStart(7)).join(''));
}
