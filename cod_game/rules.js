// Everything about a match that the menu can change. The first choice in each list isn't
// always the normal one: `normal` is. Values are plain, so they travel to guests as they are.
import { SONGS } from './party.js';
import { SILLY, gamey, sillies } from './silly.js';
import { HELPERS, undead } from './zombies.js';
import { LEAST, MOST as CROWD, SETS, oddsOf, uneven } from './uneven.js';

export const OPTIONS = [
  { id: 'mode', name: 'Mode', normal: 'solo', choices: [['solo', 'Every cod for itself'], ['teams', 'Team deathmatch'], ['uneven', 'Asymmetric Codfare'], ['flag', 'Capture the cod'], ['sectors', 'Sector capture'], ['bomb', 'Search and destroy'], ['stash', 'Dead drop'], ['haul', 'The Haul'], ['rally', 'Rally'], ['shoal', 'School Run'], ['food', 'Food Chain'], ['king', 'Juggernaut'], ['murk', 'Murk'], ['crowd', 'Spot the Cod'], ['party', 'Cod party'], ['dinner', 'Microwave dinner'], ['zombies', 'Zombies'], ['school', 'Cod School'], ['landing', 'Assault, 1944'], ['six', 'Cod Team Six'], ['road', 'The Roe-d']] },
  { id: 'sides', name: 'Teams', normal: 2, choices: [[2, 'Two'], [3, 'Three'], [4, 'Four']] }, // in team matches and sector capture
  { id: 'elite', name: 'Weapons of the few', normal: 0, choices: SETS.map((s, i) => [i, s.name]) }, // Asymmetric Codfare: uneven.js
  { id: 'rabble', name: 'Weapons of the many', normal: 4, choices: SETS.map((s, i) => [i, s.name]) },
  { id: 'odds', name: 'How many against one', normal: 0, choices: [[0, 'Suits the weapons'], ...Array.from({ length: CROWD - LEAST + 1 }, (_, i) => [i + LEAST, `${i + LEAST} to 1`])] },
  { id: 'song', name: 'Song', normal: 'techno', choices: SONGS.map((q) => [q.id, q.name]) },
  { id: 'caps', name: 'Captures to win', normal: 3, choices: [[1, '1'], [3, '3'], [5, '5'], [10, '10']] },
  { id: 'rounds', name: 'Rounds to win', normal: 4, choices: [[2, '2'], [4, '4'], [6, '6'], [8, '8']] },
  { id: 'tickets', name: 'Tickets for each team', normal: 0, choices: [[0, 'Suits the number of cod'], [50, '50'], [100, '100'], [200, '200'], [300, '300'], [500, '500'], [800, '800'], [1200, '1,200']] }, // sector capture
  { id: 'friendly', name: 'Friendly fire', normal: 0, choices: [[0, 'Off'], [1, 'On']] },
  { id: 'goal', name: 'Win at', normal: 0, choices: [[0, 'Suits the number of cod'], [5, '5'], [10, '10'], [15, '15'], [25, '25'], [50, '50'], [100, '100'], [200, '200'], [300, '300'], [500, '500']] },
  { id: 'time', name: 'Time limit', normal: 0, choices: [[0, 'None'], [3, '3 minutes'], [5, '5 minutes'], [10, '10 minutes'], [15, '15 minutes'], [20, '20 minutes'], [30, '30 minutes']] },
  { id: 'bots', name: 'Bots', normal: -1, choices: [[-1, 'Fill the empty places'], [0, 'None'], ...Array.from({ length: 63 }, (_, i) => [i + 1, String(i + 1)])] }, // a number: always that many, however many people there are. See `seated`
  { id: 'cods', name: 'Cod in the match', normal: 7, choices: Array.from({ length: 64 }, (_, i) => [i + 1, String(i + 1)]) }, // people and bots together
  { id: 'squad', name: 'Cod in Cod Team Six', normal: 6, choices: [[1, 'One'], [2, 'Two'], [3, 'Three'], [4, 'Four'], [5, 'Five'], [6, 'Six']] },
  { id: 'foes', name: 'Against them', normal: 0, choices: [[0, 'Suits the squad'], [10, '10'], [20, '20'], [30, '30'], [45, '45'], [63, 'As many as there is room for']] },
  { id: 'arms', name: 'Weapons in the match', normal: 2047 + (1 << 17) + (1 << 18), flags: ['Cod gun', 'Railcod', 'Rockets', 'Shotgun', 'Plates', 'Microwave', 'Minigun', 'Silenced SMG', 'Sniper', 'Chainsaw', 'Codsket', 'Cod Garand', 'Tommy cod', 'Codabiner', 'MP cod', null, null, 'Codbow', 'Flash Freezer'] }, // one bit each, in the order of WEAPONS, where two aren't to be picked here. None: nothing but blades
  { id: 'guns', name: 'How you get weapons', normal: 'pickups', choices: [['pickups', 'Find them'], ['streaks', 'Earn them with kills'], ['all', 'Start with all']] },
  { id: 'hands', name: 'Guns you can carry', normal: 2, choices: [[2, 'Two'], [0, 'All you find']] }, // means nothing if you start with all
  { id: 'ammo', name: 'Ammo', normal: 'normal', choices: [['normal', 'Normal'], ['bottomless', 'Bottomless clip'], ['endless', 'Endless everything']] },
  { id: 'nades', name: 'Grenades', normal: 2, choices: [[0, 'None'], [2, '2'], [5, '5']] },
  { id: 'back', name: 'Pickups come back in', normal: 20, choices: [[8, '8 seconds'], [20, '20 seconds'], [30, '30 seconds'], [45, '45 seconds']] },
  { id: 'few', name: 'Weapons on the map', normal: 0, choices: [[0, 'Plenty'], [1, 'One of each, moving around']] },
  { id: 'armor', name: 'Cod shields', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'gold', name: 'Golden cod', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'dig', name: 'Destruction', normal: 1, choices: [[0, 'Off'], [1, 'On'], [1.6, 'Massive']] },
  { id: 'kegs', name: 'Exploding barrels', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'pads', name: 'Jump pads on big maps', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'speed', name: 'Movement speed', normal: 1, choices: [[0.75, 'Slow'], [1, 'Normal'], [1.3, 'Fast'], [1.65, 'Very fast']] },
  { id: 'gravity', name: 'Gravity', normal: 1, choices: [[0.3, 'Moon'], [0.6, 'Low'], [1, 'Normal'], [1.6, 'Heavy']] },
  { id: 'slide', name: 'Sliding', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'damage', name: 'Damage', normal: 1, choices: [[0.5, 'Half'], [1, 'Normal'], [2, 'Double'], [5, 'One hit']] },
  { id: 'respawn', name: 'Respawn after', normal: 2.2, choices: [[1, '1 second'], [2.2, '2 seconds'], [5, '5 seconds'], [8, '8 seconds']] },
  { id: 'copter', name: 'Cod copters', normal: 2, choices: [[2, 'On big arenas'], [1, 'On every arena'], [0, 'Off']] }, // see `roomFor` in sim.js
  { id: 'salvo', name: 'Artillery for 7 kills in one life', normal: 2, choices: [[2, 'On big arenas'], [1, 'On every arena'], [0, 'Off']] },
  { id: 'tanks', name: 'Tanks, where there are any', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'dark', name: 'Time of day', normal: 0, choices: [[0, 'Day'], [1, 'Night'], [2, 'Lights out']] }, // the last: as good as black, and the only flashlights are those on guns
  { id: 'tour', name: 'Show the arena first', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'streaks', name: 'Killstreaks', normal: 1, choices: [[1, 'On'], [0, 'Off']] },
  { id: 'hard', name: 'Hard Cod', normal: 0, choices: [[0, 'Off'], [1, 'On'], [2, 'Codterloo: codskets only']] }, // see HARD
  { id: 'kits', name: 'Loadouts', normal: 0, choices: [[0, 'Normal'], [1, '1944: pick a class'], [2, 'Codern: pick your guns']] }, // what everybody has on C-Day, in other modes
  { id: 'silly', name: 'Silly modifiers', normal: 0, flags: SILLY.map((s) => s.name) }, // one bit each: silly.js
  { id: 'heavy', name: 'Allow in Hard Cod', normal: 0, choices: [[0, 'No cod copters or tanks'], [1, 'Cod copters'], [2, 'Tanks'], [3, 'Cod copters and tanks']] },
];
/** Ranked matches: the same for everyone, nothing for whoever is behind, and nothing left to luck but where you start.
 *  Small arenas that treat all sides alike, most of them made for this (`tight` in maps.js). least and most: how many people. */
const TIGHT = { mode: 'solo', arms: 1 | 2 | 4 | 8 | 16 | 128, few: 1, back: 30, copter: 0, salvo: 0, kegs: 0, dig: 0, streaks: 0 };
export const RANKED = {
  duel: { name: 'Duel', least: 2, most: 2, says: 'First to 10, one on one', rules: { ...TIGHT, goal: 10, time: 5, cods: 2 }, maps: ['light', 'wreck', 'roofs', 'quarry', 'arena', 'caves', 'sewer', 'market', 'cannery', 'reef'] },
  school: { name: 'Cod School', least: 2, most: 8, says: 'Know your cod. First to 10', rules: { mode: 'school', kegs: 0, dig: 0, goal: 10, time: 15, cods: 7 }, maps: ['sewer', 'caves', 'arena', 'quarry', 'light', 'wreck', 'roofs', 'market', 'cannery', 'reef'] },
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
  ['Melee only', { arms: 0, nades: 0, speed: 1.3 }],
  ['Big battle', { cods: 64 }],
  ['Big Hard Cod', { cods: 64, hard: 1, friendly: 1 }],
  ['1944', { kits: 1, hard: 1, friendly: 1 }],
  ['Bobbleheads', { silly: sillies('eyes', 'tiny', 'squeak', 'hop') }],
  ['Curling', { arms: 0, nades: 0, silly: sillies('ice', 'shove', 'hats') }],
];
const OLD = { gun: 1, rails: 2, rockets: 4, shells: 8, plates: 16, watts: 32, slaps: 0 }; // how these were once saved
const fits = (o, v) => (o.flags ? Number.isInteger(v) && v >= 0 && v < 1 << o.flags.length && o.flags.every((f, i) => f !== null || !((v >> i) & 1)) : o.choices.some(([c]) => c === v));
/** A full set of rules from a partial, old or untrusted one. */
export function cleanRules(from) {
  if (from && Object.hasOwn(OLD, from.guns)) from = { ...from, arms: OLD[from.guns], guns: 'all' };
  return Object.fromEntries(OPTIONS.map((o) => [o.id, fits(o, from?.[o.id]) ? from[o.id] : o.normal]));
}
/** Settings kept on a device, perhaps since before there were as many weapons. Someone who had them all still does. */
export function keptRules(from) {
  if (from && !from.sky) from = { ...from, copter: from.copter === 1 ? 2 : from.copter, salvo: from.salvo === 1 ? 2 : from.salvo }; // on was the normal one before it went by the arena
  const weapons = OPTIONS.find((o) => o.flags), had = from?.weapons ?? 6;
  if (from && !from.crowd && from.goal === 15) from = { ...from, goal: 0 }; // it was the normal one before there were crowds
  return cleanRules(had < weapons.flags.length && (from?.arms === (1 << had) - 1 || from?.arms === 2047 || (had === 18 && from?.arms === 2047 + (1 << 17))) ? { ...from, arms: weapons.normal } : from);
}
export const toKeep = (rules) => ({ ...rules, crowd: 1, sky: 1, weapons: OPTIONS.find((o) => o.flags).flags.length });
/** Only what differs from normal: shorter to send, and cleanRules puts the rest back. */
export const briefRules = (rules) => Object.fromEntries(OPTIONS.filter((o) => rules[o.id] !== o.normal).map((o) => [o.id, rules[o.id]]));
const said = (o, v) => (['elite', 'rabble'].includes(o.id) ? lowered(SETS[v].name) : said2(o, v));
const lowered = (s) => s[0].toLowerCase() + s.slice(1), said2 = (o, v) => (o.flags ? o.flags.filter((f, i) => f && (v >> i) & 1).join(', ') || 'melee only' : o.choices.find(([c]) => c === v)?.[1] ?? String(v)).toLowerCase();
// In a party the song decides these, whatever was picked for other modes. No rockets, and no barrels.
const PARTY = { dark: 0, tour: 0, arms: 127 - 4, copter: 0, salvo: 0, kegs: 0, guns: 'all', ammo: 'endless', nades: 0, dig: 0, time: 0, friendly: 0 };
// A microwave dinner: tanks, sniper rifles and microwaves, which never run out. Nothing else.
const DINNER = { arms: 32 | 256, guns: 'all', ammo: 'endless', nades: 0, tanks: 1, copter: 0, salvo: 0, kegs: 0, streaks: 0 };
// Cod School: the guns are earned by knowing about cod, so there are none lying about.
const SCHOOL = { guns: 'pickups', nades: 0, copter: 0, salvo: 0, streaks: 0, tanks: 0 };
// Hard Cod, on top of any mode that isn't fixed: two and a half times the damage, which is two health instead of five, and nothing to
// win it back. A cod gun, shotgun, SMG, minigun, sniper rifle, rockets and grenades, and nothing else that kills from above or inside
// (unless `heavy` lets copters and tanks in). The rest of it is on the screen: no crosshair, no help with aiming, sights to look down (`deep` says so), and no colour to speak of.
const HARD = { arms: 1 | 4 | 8 | 64 | 128 | 256, armor: 0, gold: 0, copter: 0, salvo: 0, tanks: 0, pads: 0, streaks: 0 };
const TERLOO = { ...HARD, arms: 1024, guns: 'all', nades: 0, few: 0, hands: 0, kegs: 0 }; // 1815, with nothing but Codskets, and hats (main.js)
const harsh = (rules) => (rules.hard === 2 ? TERLOO : HARD);
export const HARDER = 2.5;
// C-Day: what everybody has goes with their side and their kind of cod (CLASSES in landing.js). It can be Hard Cod, and by its lists it is.
const LANDING = { arms: 4 | 256 | 2048 | 4096 | 8192 | 16384, guns: 'all', ammo: 'normal', hands: 0, armor: 0, gold: 0, copter: 0, salvo: 0, pads: 0, kegs: 0, streaks: 0, few: 0, heavy: 0 }; // everything else can be changed
// The same loadouts elsewhere, on top of the rest. What lies about to be picked up is only what isn't a weapon.
const KITTED = { arms: LANDING.arms, guns: 'all', ammo: 'normal', hands: 0 }, KITTING = ['solo', 'teams', 'flag', 'sectors', 'bomb', 'stash', 'haul', 'rally'];
/** Does everybody pick a class? */
export const kitted = (rules) => ['landing', 'road'].includes(rules.mode) || (!!rules.kits && (KITTING.includes(rules.mode) || (rules.kits === 2 && rules.mode === 'zombies')) && rules.hard !== 2);
/** Two hands with whatever somebody picked for them (arsenal.js), and nothing else about but ammunition. */
const TACKLE = 0b11000000000000000, CHANGE = 5; // with guns to pick, there is time to pick them, unless somebody has set another
export const tackled = (rules) => rules.mode === 'road' || (rules.kits === 2 && rules.mode !== 'landing' && kitted(rules));
// Cod Team Six: what everybody has is in six.js.
const SIX = { arms: 0b11000010000000000, guns: 'pickups', ammo: 'normal', hands: 0, nades: 4, copter: 1, salvo: 1, streaks: 0, tanks: 0, few: 0, back: 45, pads: 0, friendly: 0, armor: 1, gold: 1 };
// The rally: four crews of five, with something to fire out of a window. Nobody chooses how many, or what lies about.
const RALLYING = { sides: 4, cods: 20, tanks: 1, copter: 0, salvo: 0, streaks: 0, pads: 0, dig: 1, friendly: 0, nades: 2 }, FOUR = { arms: 1 | 8 | 128, guns: 'all', ammo: 'normal', hands: 0 };
// Asymmetric Codfare: everybody has what their side is given (uneven.js), and nothing lies about but shields and ammunition.
const ISSUED = { arms: TACKLE, guns: 'all', ammo: 'normal', hands: 0, few: 0, back: 20, kits: 2, sides: 2 };
// The Roe-d: guns of their own choosing, as far as they are unlocked (road.js), and ordinary ones lying along the way.
const ROADIE = { arms: TACKLE | 0b1100000011111111110, guns: 'pickups', ammo: 'normal', hands: 0, kits: 2, few: 0, copter: 0, salvo: 0, tanks: 0, pads: 0, hard: 0, friendly: 0, back: 45, time: 0, nades: 2 };
const FIXED = ['party', 'dinner', 'school', 'six', 'road'];
/** Can somebody say how many bots there are? Not where the sides are made up in some other way. */
export const counts = (rules) => !['six', 'rally', 'crowd', 'landing'].includes(rules.mode);
const MOST = { party: 12, zombies: 8, road: 8 };
/** How many cod the match is for, with so many people in it when it begins and as many bots as were asked for. */
export const seated = (rules, people = 1) => (rules.bots >= 0 && counts(rules) ? { ...rules, cods: Math.max(1, Math.min(MOST[rules.mode] ?? 64, rules.bots + people)) } : rules);
export const hardly = (rules) => !!rules.hard && !FIXED.includes(rules.mode);
const UNUSED = ['goal', 'caps', 'rounds', 'tickets', 'back', 'few']; // and these mean nothing there
const SIDED = ['teams', 'sectors']; // what more than two teams can play
/** Which settings each mode decides by itself, whatever is picked for them. */
const OWN = {
  landing: [...Object.keys(LANDING), 'song', 'sides', 'goal', 'caps', 'rounds', 'back', 'nades'],
  party: [...Object.keys(PARTY), 'sides', ...UNUSED],
  school: [...Object.keys(SCHOOL), 'song', 'sides', 'caps', 'rounds', 'tickets', 'back', 'few', 'respawn'],
  dinner: [...Object.keys(DINNER), 'song', 'sides', 'caps', 'rounds', 'tickets', 'hands', 'back', 'few'],
  six: [...Object.keys(SIX), 'cods', 'song', 'sides', 'goal', 'caps', 'rounds', 'tickets', 'respawn'],
  rally: [...Object.keys(RALLYING), ...Object.keys(FOUR), 'song', 'goal', 'rounds', 'tickets', 'time', 'back', 'few', 'gold', 'kegs'],
  murk: ['copter', 'salvo', 'dark', 'caps', 'rounds', 'tickets', 'song', 'sides'],
  crowd: ['copter', 'salvo', 'tanks', 'arms', 'guns', 'streaks', 'nades', 'kegs', 'hands', 'caps', 'rounds', 'tickets', 'song', 'sides'],
  road: [...Object.keys(ROADIE), 'song', 'sides', 'goal', 'caps', 'rounds', 'tickets', 'respawn', 'cods'],
  zombies: ['goal', 'caps', 'rounds', 'tickets', 'time', 'respawn', 'cods', 'few'],
};
/** Is this one decided already, so that there is nothing to choose? */
export function settled(rules, id) {
  const { mode } = rules;
  if (id === 'squad' || id === 'foes') return mode !== 'six';
  if (['elite', 'rabble', 'odds'].includes(id)) return !uneven(rules);
  if (uneven(rules) && (id in ISSUED || ['caps', 'rounds', 'tickets', 'song'].includes(id))) return true;
  if (id === 'bots') return !counts(rules);
  if (id === 'cods' && rules.bots >= 0 && counts(rules)) return true;
  if (id === 'kits') return !(KITTING.includes(mode) || mode === 'zombies') || rules.hard === 2;
  if (mode === 'landing') return OWN.landing.includes(id);
  if (kitted(rules) && (id in KITTED || ['nades', 'few'].includes(id))) return true;
  if (hardly(rules) && id in harsh(rules)) return true;
  if (id === 'heavy') return !(hardly(rules) && rules.hard === 1);
  if (id === 'hard' && FIXED.includes(mode)) return true;
  if (FIXED.includes(mode)) return OWN[mode].includes(id);
  return id === 'song' || (id === 'sides' && !SIDED.includes(mode)) || !!OWN[mode]?.includes(id);
}
// What is left to the number of cod: how much it takes to win. With seven it is 15, as it always was.
/** Small games in which everybody is for themselves. */
export const ALONE = ['shoal', 'food', 'king', 'murk', 'crowd'];
const few = (most) => (n) => most * Math.min(1, 0.34 + 0.11 * n); // less to do with two or three of you
const GOALS = { shoal: few(100), food: few(120), king: few(20), murk: few(20), crowd: few(10), solo: (n) => 15 + Math.max(0, n - 7) * 1.05, teams: (n) => 15 * Math.max(1, n / 7) ** 1.48, uneven: (n) => 15 * Math.max(1, n / 7) ** 1.48, dinner: (n) => 15 * Math.max(1, n / 7) ** 1.48 }, neat = (n) => (n < 40 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10);
export const TICKETS = 12; // for each cod in the match
const LIVES = 8.3; // attackers' tickets on C-Day, for each cod in the match
const filled = (rules) => ({ ...rules, goal: rules.goal || neat(((GOALS[rules.mode] ?? GOALS.solo)(rules.cods) * (rules.mode === 'teams' ? 2 : rules.sides)) / rules.sides), tickets: rules.tickets || (rules.mode === 'landing' ? neat(rules.cods * LIVES) : 0) || Math.max(60, neat((rules.cods * TICKETS * 2) / rules.sides)), respawn: ['sectors', 'landing'].includes(rules.mode) && rules.respawn === 2.2 ? 5 : rules.respawn });
/** The rules as they are played. */
export const played = (rules) => (rules.mode === 'landing' ? { ...stern(filled(teamed(rules))), ...LANDING, kits: 1, tanks: rules.tanks, hard: rules.hard ? 1 : 0 } : { ...usually(rules), ...(kitted(rules) ? KITTED : {}), ...(tackled(rules) ? { ...(rules.respawn === 2.2 ? { respawn: CHANGE } : {}), arms: TACKLE } : {}), kits: kitted(rules) ? rules.kits : 0, ...(uneven(rules) ? { ...ISSUED, odds: rules.odds || oddsOf(rules.elite, rules.rabble) } : {}), ...(rules.mode === 'murk' ? { copter: 0, salvo: 0, dark: 0 } : rules.mode === 'crowd' ? { hunters: Math.min(8, rules.cods), cods: 40, copter: 0, salvo: 0, tanks: 0, arms: 1, guns: 'pickups', streaks: 0, nades: 0, kegs: 0 } : rules.mode === 'haul' ? { tanks: 1 } : rules.mode === 'rally' ? { ...RALLYING, ...(kitted(rules) ? {} : FOUR), respawn: rules.respawn === 2.2 ? 3 : rules.respawn } : rules.mode === 'road' ? ROADIE : {}) }); // no Haul without anything to haul in
const usually = (rules) => stern(filled(teamed(rules.mode === 'party' ? { ...rules, ...PARTY, cods: Math.min(12, rules.cods) } : rules.mode === 'school' ? { ...rules, ...SCHOOL } : rules.mode === 'dinner' ? { ...rules, ...DINNER } : rules.mode === 'six' ? { ...rules, ...SIX, time: rules.time || 20, cods: Math.min(64, rules.squad + (rules.foes || 16 + 7 * rules.squad)) } : undead(rules) ? { ...rules, time: 0, cods: rules.bots >= 0 ? Math.min(MOST.zombies, rules.cods) : HELPERS } : rules)));
const stern = (rules) => (hardly(rules) ? { ...rules, ...harsh(rules), ...(rules.hard === 1 ? { copter: rules.heavy & 1, tanks: rules.heavy >> 1 } : {}) } : { ...rules, hard: 0 });
const teamed = (rules) => ({ ...rules, sides: SIDED.includes(rules.mode) ? Math.max(2, Math.min(rules.sides, rules.cods)) : 2 });
/** Is this what it is when nobody touches it? What goes with the number of cod may have been worked out already. */
const usual = (rules, o) => rules[o.id] === o.normal || (!['cods', 'sides'].includes(o.id) && rules[o.id] === filled({ ...cleanRules(), mode: rules.mode, cods: rules.cods, sides: rules.sides })[o.id]);
/** Is nothing that matters in this mode changed? Records are only for those. */
export const standard = (rules) => OPTIONS.every((o) => (o.id === 'silly' ? !gamey(rules.silly) : false) || ['mode', 'sides', 'tour', 'dark', 'bots'].includes(o.id) || usual(rules, o) || settled(rules, o.id));
/** What differs from normal, in words. */
export const describeRules = (rules, mode = true) => OPTIONS.filter((o) => (o.id === 'mode' ? rules.mode !== o.normal : !usual(rules, o)) && !settled(rules, o.id) && (mode || o.id !== 'mode')).map((o) => `${o.name}: ${said(o, rules[o.id])}`);
const ORDINARY = ['mode', 'goal', 'caps', 'rounds', 'tickets', 'time', 'cods', 'bots', 'squad', 'foes', 'tour', 'song', 'sides', 'kits', 'silly', 'elite', 'rabble', 'odds']; // said elsewhere, or seen at once
/** What is out of the ordinary in a match, for before it starts: [is it a silly one, in words]. */
export const oddities = (rules) => [
  ...OPTIONS.filter((o) => !ORDINARY.includes(o.id) && !usual(rules, o) && !settled(rules, o.id) && !(o.id === 'respawn' && (rules.kits || rules.mode === 'rally'))).map((o) => { const v = said(o, rules[o.id]); return [false, o.id === 'hard' ? (rules.hard === 2 ? 'Codskets only' : 'Hard Cod') : o.id === 'dark' ? v[0].toUpperCase() + v.slice(1) : o.id === 'arms' ? `Weapons: ${v}` : `${o.name}: ${v}`]; }),
  ...SILLY.filter((_, i) => (rules.silly >> i) & 1).map((q) => [true, q.name]),
];
const ONE = (n, what, many = `${what}s`) => `${n} ${n === 1 ? what : many}`;
/** What there is to do in a mode, in a sentence or two. side: for one side of a match, 'attack' or 'defend', or 'middle' where there is only that to hold. */
export function explain(rules, side = '') {
  const { mode, goal, caps, rounds } = rules, last = (n, what, many) => `First to ${ONE(n, what, many)} wins.`, team = `First team to ${ONE(goal, 'kill')} wins.`;
  return {
    solo: last(goal, 'kill'), teams: team, uneven: `A few with ${lowered(SETS[rules.elite].name)}. ${rules.odds || oddsOf(rules.elite, rules.rabble)} times as many with ${lowered(SETS[rules.rabble].name)}. ${team}`, dinner: `Microwaves, sniper rifles and tanks. ${team}`, flag: `Steal their cod and bring it home. ${last(caps, 'capture')}`,
    sectors: side === 'middle' ? 'Take the middle and hold it.' : 'Hold more sectors than they do and their tickets run out.',
    bomb: `${{ attack: 'Plant the bomb at A or B.', defend: 'Keep the bomb away from A and B.' }[side] ?? 'One side plants the bomb at A or B. The other stops them.'} One life a round. ${last(rounds, 'round')}`,
    stash: `Open the canister, then race to where the next one drops. ${last(caps, 'canister')}`, haul: `Drive crates to your depot. ${last(caps, 'crate')}`,
    rally: 'Race round the course. Gates, hits and spin-outs all score.', shoal: 'Cod you hit follow you. Lead them to the ring to score.', food: 'Cod somebody and eat them to grow. Bigger is stronger, and slower.',
    king: 'First to cod somebody becomes the juggernaut. Everyone else hunts them.', murk: 'You can’t see far. Rings show where others are.', crowd: 'Eight of these cod are players. Cod the wrong one and you’re revealed.',
    party: 'Every gun is an instrument, and fires on the beat.', zombies: 'They keep coming. Hold out as long as you can.', road: 'Clear an area, blow the rocks, move up. Six areas to the top.', school: `No guns until you answer three questions about cod. ${last(goal, 'kill')}`,
    landing: 'One side storms the place line by line. The other holds on to it.', six: { attack: 'Blow up the three guns, then get out.', defend: 'Protect the three guns.' }[side] ?? 'A few against a garrison: blow up their three guns, then get out.',
  }[mode] ?? '';
}
