// What each person did in a match, and the points it earns. Pure. The server counts for accounts, and
// only its points can be trusted to buy things with later. A device counts the rest for itself.
// Every fact is a number under a name: new ones need no change to the database. Names that
// start with "best." keep the highest; the rest add up.
import { ARMS } from './arsenal.js';

export const POINTS = { kill: 10, bot: 2, capture: 25, sector: 10, plant: 15, defuse: 15, drop: 15, finish: 10, win: 25, wave: 8 };
const BOTS_AT_MOST = 60; // points a match can give for codding bots: enough to be worth it, too few to farm
const PLAYED = 60; // seconds in a match before finishing or winning it counts

export const newTally = () => ({ facts: {}, life: 0 });
const add = (t, name, n = 1) => { t.facts[name] = (t.facts[name] ?? 0) + n; };
const best = (t, name, n) => { t.facts[name] = Math.max(t.facts[name] ?? 0, n); };

/** Note what just happened. tallies: seat -> tally, for people only. ents: everyone in the match. */
export function count(tallies, events, ents, teams, fair = true) { // fair: with the normal rules
  for (const e of events) {
    if (fair && e.type === 'wave' && e.what === 'clear') for (const t of tallies.values()) { best(t, 'best.wave', e.n); add(t, 'waves'); }
    if (e.type === 'sector' && e.what === 'take') for (const id of e.ids) if (tallies.has(id)) add(tallies.get(id), 'sectors');
    if (e.type === 'stash' && e.what === 'took') for (const id of e.ids) if (tallies.has(id)) add(tallies.get(id), 'drops');
    const mine = tallies.get(e.id);
    if (e.type === 'cod') {
      if (mine) { add(mine, 'deaths'); mine.life = 0; }
      const by = tallies.get(e.by);
      if (!by || e.by === e.id || (teams && ents[e.by].team === ents[e.id].team)) continue;
      add(by, ents[e.id].zombie ? 'kills.zombies' : ents[e.id].bot ? 'kills.bots' : 'kills.people');
      add(by, `with.${e.how}`);
      if (ARMS[e.arm]) add(by, `arm.${e.arm}`); // for what that gun can wear (arsenal.js)
      best(by, 'best.streak', ++by.life);
    } else if (!mine) continue;
    else if (e.type === 'rush') add(mine, 'coddayums');
    else if (e.type === 'flag' && e.what === 'score') add(mine, 'captures');
    else if (e.type === 'bomb' && ['plant', 'defuse'].includes(e.what)) add(mine, `${e.what}s`);
  }
}
/** What a match shows somebody has tried: names for reckon. */
export const triedIn = (g, ranked = false) => [`on.${g.map.doc ? 'made' : g.map.id}`, `in.${g.rules.mode}`, ...(ranked ? ['in.ranked'] : [])];
export const POUNDS = 10; // what a cod weighs, near enough: a grown one is 5 to 15
/** Everyone somebody has codded, however they did it: people, bots and zombies. */
export const codOf = (facts) => ['people', 'bots', 'zombies'].reduce((n, k) => n + (Number(facts?.[`kills.${k}`]) || 0), 0);
/** The facts of a match to keep, and the points for it. ended: it was played to the end. at: the arena and kind of match, which
 *  count as tried after a minute. */
export function reckon(tally, seconds, ended, won, at = null) {
  const f = tally.facts, n = (name) => f[name] ?? 0, stayed = ended && seconds >= PLAYED;
  const facts = { ...f, seconds: Math.round(seconds), ...(ended || seconds >= PLAYED ? { matches: 1 } : {}), ...(stayed ? { finished: 1 } : {}), ...(ended && won ? { wins: 1 } : {}), ...(at && seconds >= PLAYED ? Object.fromEntries(at.map((k) => [k, 1])) : {}) };
  const points = n('kills.people') * POINTS.kill + Math.min(BOTS_AT_MOST, n('kills.bots') * POINTS.bot) + n('captures') * POINTS.capture + n('sectors') * POINTS.sector + n('drops') * POINTS.drop + n('plants') * POINTS.plant + n('defuses') * POINTS.defuse + n('waves') * POINTS.wave + (stayed ? POINTS.finish + (won ? POINTS.win : 0) : 0);
  return { facts, points };
}
