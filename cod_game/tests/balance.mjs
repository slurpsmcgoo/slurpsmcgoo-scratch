// How good is each weapon in a real match? Master bots on the ranked arenas, moving as they like, with nothing lying about.
//   npm run balance                 all three below, with middling aim
//   npm run balance -- duel         one with the weapon, one with only the cod gun, on every duel arena
//   npm run balance -- dm           eight, everyone for themselves, each handed a different weapon in turn every life
//   npm run balance -- teams 0.11   the same, four against four, with poor aim (in radians; a master bot's own is 0.024)
// Everyone has the cod gun to fall back on, as a player does. See tests/ranges.mjs for which distance each weapon is for.
import { LEVELS, WEAPONS, createGame, give, step } from '../sim.js';
import { RANKED } from '../rules.js';

const KINDS = [null, 'rail', 'rocket', 'shell', 'plate', 'zap', 'mini', 'smg', 'snipe', 'saw'], DT = 1 / 60;
const args = process.argv.slice(2), error = Number(args.find((a) => +a > 0)) || 0.06, wanted = args.filter((a) => /[a-z]/.test(a));
const skill = { ...LEVELS.master, error, every: 0.15, reaction: 0.16 + error };
const none = () => WEAPONS.map(() => ({ kills: 0, deaths: 0, on: {} }));
/** Play for so many minutes. pick: which weapon somebody has for their next life. */
function play(all, map, seed, minutes, rules, bots, pick) {
  const g = createGame({ seed, map, bots, rules: { ...RANKED.dm.rules, arms: 1023, time: 0, cods: bots + 1, ...rules } }), lives = [], here = none();
  g.rules.goal = 1e9;
  g.picks.length = 0;
  const seats = g.ents.filter((e) => !e.off);
  for (const e of seats) Object.assign(e, { bot: true, level: skill, only: 0 });
  while (g.t < minutes * 60) {
    for (const e of seats) if (!e.dead && lives[e.id] !== e.life) { lives[e.id] = e.life; e.only = pick(e); if (e.only) give(e, KINDS[e.only]); }
    step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, DT);
    for (const v of g.events) if (v.type === 'cod') { here[g.ents[v.id].only].deaths++; if (v.by !== v.id) here[g.ents[v.by].only].kills++; }
    g.events.length = 0;
  }
  here.forEach((h, w) => { all[w].kills += h.kills; all[w].deaths += h.deaths; const m = (all[w].on[map] ??= { kills: 0, deaths: 0 }); m.kills += h.kills; m.deaths += h.deaths; });
}
const share = (s) => `${Math.round((100 * s.kills) / (s.kills + s.deaths))}%`.padStart(6);
/** Share of its fights won: overall, and on its worst and best arena. */
function tell(name, all) {
  console.log(`\n${name}, aim error ${error}\n${''.padEnd(22)}fights won   worst arena        best arena`);
  all.forEach((s, w) => { if (!s.kills) return; const maps = Object.entries(s.on).map(([id, m]) => [m.kills / (m.kills + m.deaths || 1), id]).sort((a, b) => a[0] - b[0]); const at = (m) => (m ? `${m[1].padEnd(9)}${Math.round(m[0] * 100)}%` : '').padEnd(19); console.log(`${WEAPONS[w].name.padEnd(22)}${share(s)}       ${at(maps[0])}${at(maps.at(-1))}`); });
}
if (!wanted.length || wanted.includes('duel')) {
  const all = none();
  for (let w = 1; w < WEAPONS.length; w++) for (const map of RANKED.duel.maps) for (const seed of [17, 1008]) play(all, map, seed, 2.5, {}, 1, (e) => (e.id === seed % 2 ? w : 0));
  all[0] = none()[0]; // it is what all the others are measured against
  tell('Duels against the cod gun', all);
}
for (const [id, name, rules] of [['dm', 'Deathmatch, eight cod', {}], ['teams', 'Team deathmatch, four against four', { mode: 'teams' }]]) if (!wanted.length || wanted.includes(id)) {
  const all = none();
  for (const map of RANKED.dm.maps) for (const seed of [17, 1008]) { let n = seed; play(all, map, seed, 4, rules, 7, () => n++ % WEAPONS.length); }
  tell(name, all);
}
