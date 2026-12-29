// Everything about a match that the menu can change. The first choice in each list isn't
// always the normal one: `normal` is. Values are plain, so they travel to guests as they are.
import { SONGS } from './party.js';
import { HELPERS } from './zombies.js';

export const OPTIONS = [
  { id: 'mode', name: 'Mode', normal: 'solo', choices: [['solo', 'Every cod for itself'], ['teams', 'Teams'], ['flag', 'Capture the cod'], ['bomb', 'Search and destroy'], ['party', 'Cod party (experimental)'], ['zombies', 'Zombies']] },
  { id: 'song', name: 'Song', normal: 'techno', choices: SONGS.map((q) => [q.id, q.name]) },
  { id: 'caps', name: 'Captures to win', normal: 3, choices: [[1, '1'], [3, '3'], [5, '5'], [10, '10']] },
  { id: 'rounds', name: 'Rounds to win', normal: 4, choices: [[2, '2'], [4, '4'], [6, '6'], [8, '8']] },
  { id: 'friendly', name: 'Friendly fire', normal: 0, choices: [[0, 'Off'], [1, 'On']] },
  { id: 'goal', name: 'Win at', normal: 15, choices: [[5, '5'], [10, '10'], [15, '15'], [25, '25'], [50, '50']] },
  { id: 'time', name: 'Time limit', normal: 0, choices: [[0, 'None'], [3, '3 minutes'], [5, '5 minutes'], [10, '10 minutes']] },
  { id: 'cods', name: 'Cod in the match', normal: 7, choices: [[2, '2'], [4, '4'], [7, '7'], [10, '10'], [12, '12'], [16, '16'], [24, '24'], [32, '32'], [48, '48'], [64, '64']] },
  { id: 'arms', name: 'Weapons in the match', normal: 1023, flags: ['Cod gun', 'Railcod', 'Rockets', 'Shotgun', 'Plates', 'Microwave', 'Minigun', 'Silenced SMG', 'Sniper', 'Chainsaw'] }, // one bit each, in the order of WEAPONS. None: slaps only
  { id: 'guns', name: 'Getting weapons', normal: 'pickups', choices: [['pickups', 'Find them'], ['streaks', 'Earn them with kills'], ['all', 'Start with all']] },
  { id: 'hands', name: 'Guns you can carry', normal: 2, choices: [[2, 'Two'], [0, 'All you find']] }, // means nothing if you start with all
  { id: 'ammo', name: 'Ammo', normal: 'normal', choices: [['normal', 'Normal'], ['bottomless', 'Bottomless clip'], ['endless', 'Endless everything']] },
  { id: 'nades', name: 'Grenades', normal: 2, choices: [[0, 'None'], [2, '2'], [5, '5']] },
  { id: 'back', name: 'Pickups return in', normal: 20, choices: [[8, '8 seconds'], [20, '20 seconds'], [30, '30 seconds'], [45, '45 seconds']] },
  { id: 'few', name: 'Weapons lying about', normal: 0, choices: [[0, 'Plenty'], [1, 'One of each, moving round']] },
  { id: 'armor', name: 'Cod shields', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'gold', name: 'Golden cod', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'dig', name: 'Destruction', normal: 1, choices: [[0, 'Off'], [1, 'On'], [1.6, 'Massive']] },
  { id: 'kegs', name: 'Exploding barrels', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'pads', name: 'Jump pads on big maps', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'speed', name: 'Movement speed', normal: 1, choices: [[0.75, 'Slow'], [1, 'Normal'], [1.3, 'Fast'], [1.65, 'Very fast']] },
  { id: 'gravity', name: 'Gravity', normal: 1, choices: [[0.3, 'Moon'], [0.6, 'Low'], [1, 'Normal'], [1.6, 'Heavy']] },
  { id: 'slide', name: 'Sliding', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'damage', name: 'Damage', normal: 1, choices: [[0.5, 'Half'], [1, 'Normal'], [2, 'Double'], [5, 'One hit']] },
  { id: 'respawn', name: 'Respawn after', normal: 2.2, choices: [[1, '1 second'], [2.2, '2 seconds'], [5, '5 seconds']] },
  { id: 'copter', name: 'Cod copter for whoever is behind', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'salvo', name: 'Artillery for seven in one life', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'streaks', name: 'Killstreaks', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
];
/** Ranked matches: the same for everyone, nothing for whoever is behind, and nothing left to luck but where you start.
 *  Small arenas that treat all sides alike, most of them made for this (`tight` in maps.js). least and most: how many people. */
const TIGHT = { mode: 'solo', arms: 1 | 2 | 4 | 8 | 16 | 128, few: 1, back: 30, copter: 0, salvo: 0, kegs: 0, dig: 0, streaks: 0 };
export const RANKED = {
  duel: { name: 'Duel', least: 2, most: 2, says: 'First to 10, one on one', rules: { ...TIGHT, goal: 10, time: 5, cods: 2 }, maps: ['light', 'wreck', 'roofs', 'quarry', 'arena', 'caves', 'sewer', 'market', 'cannery', 'reef'] },
  dm: { name: 'Deathmatch', least: 3, most: 8, says: 'Every cod for itself, first to 15', rules: { ...TIGHT, goal: 15, time: 10, cods: 7 }, maps: ['sewer', 'caves', 'arena', 'quarry', 'light', 'wreck', 'roofs', 'rig', 'terraces', 'trenches'] },
};
export const PRESETS = [
  ['Normal', {}],
  ['Insta-cod', { arms: 2, guns: 'all', nades: 0, armor: 0, respawn: 1, speed: 1.3 }],
  ['Moon rockets', { arms: 4, guns: 'all', gravity: 0.3 }],
  ['Shotgun party', { arms: 8, guns: 'all', nades: 0, respawn: 1 }],
  ['Dinner time', { arms: 16, guns: 'all', nades: 0, respawn: 1 }],
  ['Sharpshooters', { arms: 256, guns: 'all', nades: 0, armor: 0 }],
  ['Codsaw massacre', { arms: 512, guns: 'all', nades: 0, speed: 1.3, respawn: 1 }],
  ['Slapfest', { arms: 0, nades: 0, speed: 1.3 }],
];
const OLD = { gun: 1, rails: 2, rockets: 4, shells: 8, plates: 16, watts: 32, slaps: 0 }; // how these were once saved
const fits = (o, v) => (o.flags ? Number.isInteger(v) && v >= 0 && v < 1 << o.flags.length : o.choices.some(([c]) => c === v));
/** A full set of rules from a partial, old or untrusted one. */
export function cleanRules(from) {
  if (from && Object.hasOwn(OLD, from.guns)) from = { ...from, arms: OLD[from.guns], guns: 'all' };
  return Object.fromEntries(OPTIONS.map((o) => [o.id, fits(o, from?.[o.id]) ? from[o.id] : o.normal]));
}
/** Settings kept on a device, perhaps since before there were as many weapons. Someone who had them all still does. */
export function keptRules(from) {
  const weapons = OPTIONS.find((o) => o.flags), had = from?.weapons ?? 6;
  return cleanRules(from?.arms === (1 << had) - 1 ? { ...from, arms: weapons.normal } : from);
}
export const toKeep = (rules) => ({ ...rules, weapons: OPTIONS.find((o) => o.flags).flags.length });
/** Only what differs from normal: shorter to send, and cleanRules puts the rest back. */
export const briefRules = (rules) => Object.fromEntries(OPTIONS.filter((o) => rules[o.id] !== o.normal).map((o) => [o.id, rules[o.id]]));
const said = (o, v) => (o.flags ? o.flags.filter((_, i) => (v >> i) & 1).join(', ') || 'slaps only' : o.choices.find(([c]) => c === v)[1]).toLowerCase();
// In a party the song decides these, whatever was picked for other modes. No rockets, and no barrels.
const PARTY = { arms: 127 - 4, copter: 0, salvo: 0, kegs: 0, guns: 'all', ammo: 'endless', nades: 0, dig: 0, time: 0, friendly: 0 };
const UNUSED = ['goal', 'caps', 'rounds', 'back', 'few']; // and these mean nothing there
export const settled = (rules, id) => (rules.mode === 'party' ? id in PARTY || UNUSED.includes(id) : id === 'song' || (rules.mode === 'zombies' ? ['goal', 'caps', 'rounds', 'time', 'respawn', 'cods', 'few'].includes(id) : false));
/** The rules as they are played. */
export const played = (rules) => (rules.mode === 'party' ? { ...rules, ...PARTY, cods: Math.min(12, rules.cods) } : rules.mode === 'zombies' ? { ...rules, time: 0, cods: HELPERS } : rules);
/** Is nothing that matters in this mode changed? Records are only for those. */
export const standard = (rules) => OPTIONS.every((o) => o.id === 'mode' || rules[o.id] === o.normal || settled(rules, o.id));
/** What differs from normal, in words. */
export const describeRules = (rules, mode = true) => OPTIONS.filter((o) => rules[o.id] !== o.normal && !settled(rules, o.id) && (mode || o.id !== 'mode')).map((o) => `${o.name}: ${said(o, rules[o.id])}`);
