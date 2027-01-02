// Asymmetric Codfare: a few with good guns against many with worse ones. What either side is given, and how many there should be for each of the few. Pure.
// Team 0 is the small one. The lists only grow at the end, because settings are saved by number.
import { BLAST, CLINGER, CODMORE, CODOTOV, FLASH, FRAG, HOPPER, SMOKE, cleanLoadout, fitted } from './arsenal.js';

const bits = (...w) => w.reduce((n, k) => n | (1 << k), 0);
/** What a side can be given. arms: weapons of the ordinary kind, one bit each in the order of WEAPONS (sim.js). lo: or loadouts, dealt out in turn, another every life. small: of those, only the sidearm.
 *  worth: how many with nothing but a cod gun one of these is a match for, by what bots make of it (tests/uneven.mjs). armor: a cod shield to start with. */
export const SETS = [
  { name: 'Railcods, codbows and snipers', arms: bits(1, 8, 17), worth: 7 },
  { name: 'Miniguns and rockets', arms: bits(2, 6), worth: 5 },
  { name: 'Every gun there is', arms: bits(0, 1, 2, 3, 4, 5, 6, 7, 8, 17, 18), worth: 7 },
  { name: 'Shotguns and silenced SMGs', arms: bits(3, 7), worth: 3.3 },
  { name: 'Cod guns', arms: bits(0), worth: 1 },
  { name: 'Plates and microwaves', arms: bits(4, 5), worth: 3.7 },
  { name: 'Codskets', arms: bits(10), worth: 0.8 },
  { name: 'Blades, and nothing else', arms: 0, bare: true, worth: 0.2 },
  { name: 'Codern: the best there is, and a shield', armor: true, worth: 6.5, lo: [[4, fitted(1, 1, 1), 12, 0, BLAST, FLASH], [18, fitted(1, 2, 0), 11, 1, CODMORE, SMOKE], [14, fitted(0, 1, 0), 11, 1, BLAST, FRAG], [2, fitted(1, 1, 1, 1), 12, 0, FRAG, CLINGER], [8, fitted(0, 1, 1), 11, 1, FLASH, BLAST], [27, fitted(0, 0, 0, 0), 11, 1, HOPPER, SMOKE]] },
  { name: 'Codern: rocket launchers, and a shield', armor: true, worth: 2.5, lo: [[26, fitted(0, 0, 0, 0), 9, 0, SMOKE, FRAG], [27, fitted(0, 0, 0, 2), 9, 0, SMOKE, FRAG], [26, fitted(0, 0, 0, 3), 9, 0, SMOKE, BLAST]] },
  { name: 'Codern: plain rifles and SMGs', worth: 3.2, lo: [[2, 0, 9, 0, FRAG, SMOKE], [0, 0, 9, 0, FRAG, SMOKE], [3, 0, 9, 0, FRAG, SMOKE], [13, 0, 9, 0, FRAG, FLASH]] },
  { name: 'Codern: what Grandad had', worth: 3.2, lo: [[20, 0, 10, 0, FRAG, CODOTOV], [21, 0, 10, 0, FRAG, SMOKE], [22, 0, 10, 0, FRAG, CODOTOV], [23, 0, 10, 0, FRAG, SMOKE]] },
  { name: 'Codern: pistols', worth: 3.2, small: true, lo: [[0, 0, 9, 0, FRAG, SMOKE], [0, 0, 10, 0, FRAG, FLASH], [0, 0, 25, 0, FRAG, SMOKE]] },
];
export const LEAST = 2, MOST = 8; // how many to one
// Pairs that have been played out, bots against bots, and how many to one came nearest to even. It can't all be had from `worth`: shotguns do better against blades than against rockets, say.
const MEASURED = { '0,4': 6, '0,3': 4, '1,4': 5, '1,3': 3, '2,4': 7, '4,7': 4, '5,4': 4, '3,4': 4, '8,4': 6, '8,10': 2, '8,11': 2, '8,12': 2, '11,6': 4 };
/** How many to one suits these two: never fewer than two. */
export const oddsOf = (few, many) => MEASURED[`${few},${many}`] ?? Math.max(LEAST, Math.min(MOST, Math.round(SETS[few].worth / SETS[many].worth)));
export const uneven = (rules) => rules.mode === 'uneven';
/** What e's side is given, or null in any other match. */
export const issue = (g, e) => (uneven(g.rules) && e ? SETS[e.team ? g.rules.rabble : g.rules.elite] : null);
/** The loadout e has for this life. */
export const dealt = (set, e) => cleanLoadout(set.lo[(e.id * 5 + (e.life || 0)) % set.lo.length]);
/** Which side the next one goes to. size: how many there are on each. In an ordinary match, the smaller. Here, one goes to the few only if there are enough against them. */
export const evener = (rules, size) => (uneven(rules) ? +!(size[0] < 1 || (size[0] + 1) * rules.odds <= size[1]) : size.indexOf(Math.min(...size)));
