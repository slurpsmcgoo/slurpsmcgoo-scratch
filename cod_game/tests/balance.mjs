// How strong is each weapon? Eight master bots play free-for-all on the ranked arenas with nothing lying about. At the start
// of each life everyone is handed one weapon, fully loaded, in turn, with the cod gun to fall back on.
//   npm run balance            five minutes on each arena, twice, at three qualities of aim
//   npm run balance -- 2 0.06  two minutes, one quality of aim (the error in radians; a master bot's is 0.024)
import { LEVELS, WEAPONS, createGame, give, step } from '../sim.js';
import { RANKED } from '../rules.js';

const KINDS = [null, 'rail', 'rocket', 'shell', 'plate', 'zap', 'mini', 'smg', 'snipe', 'saw'];
const FROM = { shot: 0, rail: 1, deep: 1, rocket: 2, lob: 2, shell: 3, both: 3, plate: 4, zap: 5, mini: 6, smg: 7, snipe: 8, saw: 9 };
const [minutes = 5, errors = '0.024,0.06,0.11'] = process.argv.slice(2), DT = 1 / 60;
for (const error of String(errors).split(',').map(Number)) {
  const all = WEAPONS.map(() => ({ kills: 0, deaths: 0, time: 0, own: 0, loads: 0 }));
  for (const map of RANKED.dm.maps) for (const seed of [17, 1008]) {
    const g = createGame({ seed, map, bots: 7, rules: { ...RANKED.dm.rules, arms: 1023, time: 0, cods: 8 } }), skill = { ...LEVELS.master, error, every: 0.15, reaction: 0.16 + error }, lives = [], full = [];
    g.rules.goal = 1e9;
    g.picks.length = 0;
    const seats = g.ents.filter((e) => !e.off), left = (e) => (e.only ? e[WEAPONS[e.only].special] : 0);
    for (const e of seats) Object.assign(e, { bot: true, level: skill, only: 0 });
    for (let n = seed; g.t < minutes * 60;) {
      for (const e of seats) {
        if (e.dead) continue;
        if (lives[e.id] !== e.life) { lives[e.id] = e.life; e.only = n++ % WEAPONS.length; if (e.only) give(e, KINDS[e.only]); full[e.id] = left(e); }
        all[e.only].time += DT;
      }
      const was = seats.map(left);
      step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, DT);
      seats.forEach((e, i) => { if (!e.dead && left(e) < was[i]) all[e.only].loads += (was[i] - left(e)) / full[e.id]; });
      for (const v of g.events) if (v.type === 'cod') {
        all[g.ents[v.id].only].deaths++;
        if (v.by === v.id) continue;
        const { only } = g.ents[v.by];
        all[only].kills++;
        if (FROM[v.how] === only) all[only].own++;
      }
      g.events.length = 0;
    }
  }
  console.log(`\naim error ${error}\n${'weapon'.padEnd(22)}kills per death   kills a minute   kills with it per load`);
  all.forEach((s, i) => console.log(WEAPONS[i].name.padEnd(22), (s.kills / s.deaths).toFixed(2).padStart(8), ((s.kills / s.time) * 60).toFixed(1).padStart(16), (i ? (s.own / s.loads).toFixed(1) : '').padStart(16)));
}
