// Hats and glasses for trying everything there is. Pure. Each looks at the same stats as levels do, so what the server counted
// and what this device counted add up. Looks only. Numbers here never go up: nobody loses a hat they have won.
import { MAPS } from './maps.js';
import { BLADES, EDGES } from './melee.js';

const MODES = [['solo', 'every cod for itself'], ['teams', 'teams'], ['flag', 'capture the cod'], ['sectors', 'sector capture'], ['bomb', 'search and destroy'], ['party', 'cod party'], ['zombies', 'zombies']];
const GUNS = [['the cod gun', 'shot'], ['the Railcod', 'rail', 'deep'], ['rockets', 'rocket', 'lob'], ['the shotgun', 'shell', 'both'], ['plates', 'plate'], ['the microwave', 'zap'], ['the minigun', 'mini'], ['the SMG', 'smg'], ['the sniper', 'snipe'], ['the chainsaw', 'saw'], ['a grenade', 'nade'], ['a slap', 'slap']];
const n = (s, k) => Number(s?.[k]) || 0;
const arenas = (s) => MAPS.filter((m) => n(s, `on.${m.id}`));
const count = (key, need) => (s) => [Math.min(need, n(s, key)), need];
/** prize: which part of a skin, and which one. how: what to do. at: how far along, [so far, of]. left: what is missing, if that helps. */
export const FEATS = [
  { prize: ['gear', 11], how: 'Play on 10 different arenas', at: (s) => [Math.min(10, arenas(s).length), 10] },
  { prize: ['gear', 12], how: 'Play on every arena', at: (s) => [Math.min(33, arenas(s).length), 33], left: (s) => MAPS.filter((m) => !n(s, `on.${m.id}`)).map((m) => m.name) },
  { prize: ['gear', 13], how: 'Play every game type', at: (s) => [MODES.filter(([m]) => n(s, `in.${m}`)).length, MODES.length], left: (s) => MODES.filter(([m]) => !n(s, `in.${m}`)).map(([, name]) => name) },
  { prize: ['gear', 14], how: 'Make an arena, and play on it for a minute', at: count('made.own', 1) },
  { prize: ['gear', 15], how: 'Share an arena you made', at: count('best.shared', 1) },
  { prize: ['gear', 16], how: 'Help take 10 sectors', at: count('sectors', 10) },
  { prize: ['gear', 17], how: 'Play a ranked match', at: count('in.ranked', 1) },
  { prize: ['gear', 18], how: 'Cook 25 cod with the microwave', at: count('with.zap', 25) },
  { prize: ['gear', 19], how: 'Cod 5 from the cod copter', at: count('with.copter', 5) },
  { prize: ['gear', 20], how: 'Play three cod parties', at: count('in.party', 3) },
  { prize: ['gear', 21], how: 'Cod somebody with everything there is', at: (s) => [GUNS.filter(([, ...ways]) => ways.some((w) => n(s, `with.${w}`))).length, GUNS.length], left: (s) => GUNS.filter(([, ...ways]) => !ways.some((w) => n(s, `with.${w}`))).map(([name]) => name) },
  { prize: ['gear', 22], how: 'Win a ranked Cod School match with every answer right, at least six', at: count('best.perfect', 1) },
  { prize: ['face', 3], how: 'Cod 10 with the guns of 1944', at: (s) => [Math.min(10, ['garand', 'tommy', 'karbine', 'mp', 'mg'].reduce((k, w) => k + n(s, `with.${w}`), 0)), 10] },
  { prize: ['face', 2], how: 'Cod 10 in one life', at: count('best.streak', 10) },
  ...BLADES.slice(1).map((b, i) => ({ prize: ['blade', i + 1], how: `Cod ${b.at} with a slap`, at: count('with.slap', b.at) })),
  ...EDGES.slice(1).map((b, i) => ({ prize: ['edge', i + 1], how: `Cod ${b.at} with a slap`, at: count('with.slap', b.at) })),
];
/** What somebody with these stats has won: 'gear:11' and so on. */
export const wonBy = (stats) => new Set(FEATS.filter((f) => { const [have, need] = f.at(stats); return have >= need; }).map((f) => f.prize.join(':')));
/** The one that brings this, if any. */
export const featFor = (part, i) => FEATS.find((f) => f.prize[0] === part && f.prize[1] === i);
