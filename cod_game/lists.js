// The kinds of match there are to play with one tap, and what comes next in each. They run by themselves, on the
// server or on this device: nobody hosts, and bots fill the empty places. Pure.
import { someSilly } from './silly.js';
import { cleanRules } from './rules.js';
import { HALLS, WILDS } from './maps.js';

const SMALL = ['arena', 'quarry', 'market', 'sewer', 'caves', 'roofs', 'maze', 'house', 'wreck'], CROWDED = ['market', 'quarry', 'harbour', 'terraces', 'forest', 'atlantis'];
const BLADED = ['arena', 'quarry', 'roofs', 'market', 'light', 'wreck', 'house', 'maze', 'cannery'];
const BLACK = ['house', 'sewer', 'caves', 'maze', 'cannery', 'factory'];
const TIGHT = ['light', 'arena', 'wreck', 'roofs', 'quarry', 'sewer', 'caves', 'reef', 'cannery', 'market', 'maze', 'house'];
const MIDDLING = ['harbour', 'trench', 'atlantis', 'terraces', 'highlands', 'caldera', 'forest', 'trenches', 'rig', 'seamount'];
const STREETS = ['city', 'fort', 'canyon'], WIDE = ['metro', 'farm'];
export const BREATHER = 15; // seconds between one match and the next
const DARK = 0.25; // how many are at night

/** most: how many people. of: what is played, [rules, arenas]. The first of them is what somebody new gets. */
export const LISTS = {
  big: { name: 'Big battle', says: '32 cod, tanks, huge arenas', most: 32, dark: DARK, of: [[{ mode: 'teams', cods: 32, time: 15 }, [...STREETS, ...WIDE]], [{ mode: 'sectors', cods: 32, time: 15 }, [...STREETS, ...WIDE]], [{ mode: 'flag', cods: 32, time: 15 }, STREETS]] }, // the widest take too long to cross with a flag
  quick: { name: 'Quick fight', says: 'Every cod for itself', most: 10, dark: DARK, of: [[{ mode: 'solo', cods: 10, time: 10 }, TIGHT]] },
  squads: { name: 'Squads', says: 'Teams of six', most: 12, dark: DARK, of: [[{ mode: 'teams', cods: 12, goal: 50, time: 10 }, MIDDLING], [{ mode: 'flag', cods: 12, time: 10 }, MIDDLING], [{ mode: 'sectors', cods: 12, time: 10 }, MIDDLING]] },
  zombies: { name: 'Zombies', says: 'All together, wave by wave', most: 8, dark: 0.5, of: [[{ mode: 'zombies' }, ['forest', 'city', 'fort', 'harbour', 'atlantis', 'reef']]] },
  six: { name: 'Cod Team Six', says: 'Six of you, by night, against 58 Codskets', most: 64, dark: 1, of: [[{ mode: 'six', cods: 64, time: 20 }, ['codworth']]] },
  gilled: { name: 'All Gilled Up', says: 'Ghillie suits, silencers, and a lot of weed', most: 16, dark: 0, of: [[{ mode: 'stash', cods: 16, caps: 5, time: 15, kits: 2 }, WILDS], [{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2 }, WILDS], [{ mode: 'sectors', cods: 16, time: 10, kits: 2 }, WILDS], [{ mode: 'solo', cods: 12, time: 10, kits: 2 }, WILDS]] },
  small: { name: 'Small Fry', says: 'Five odd games for 2 to 8', most: 8, dark: 0, of: [[{ mode: 'shoal', cods: 7 }, SMALL], [{ mode: 'food', cods: 7 }, SMALL], [{ mode: 'murk', cods: 7 }, SMALL], [{ mode: 'king', cods: 7 }, SMALL], [{ mode: 'crowd', cods: 8 }, CROWDED]] },
  melee: { name: 'Cold Cod Steel', says: 'Blades only, and they block each other', most: 12, dark: DARK, of: [[{ mode: 'solo', cods: 8, arms: 0, nades: 0, speed: 1.3, time: 10 }, BLADED], [{ mode: 'teams', cods: 12, arms: 512, nades: 0, speed: 1.3, goal: 50, time: 10 }, BLADED]] }, // the second has Codsaws lying about
  rally: { name: 'Codmarsh Rally', says: 'Four codvees, four crews, mostly sideways', most: 16, dark: 0, of: [[{ mode: 'rally', cods: 20, sides: 4, caps: 3 }, ['codmarsh']]] },
  haul: { name: 'The Haul', says: 'Load fish, drive it home, wreck theirs', most: 16, dark: 0, of: [[{ mode: 'haul', cods: 32, caps: 10, time: 15 }, ['farm']]] },
  indoors: { name: 'Indoors', says: 'A mall, a church, a power station, a fish factory', most: 16, dark: 0, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10 }, HALLS], [{ mode: 'flag', cods: 16, time: 10 }, HALLS], [{ mode: 'sectors', cods: 16, time: 10 }, HALLS], [{ mode: 'stash', cods: 16, caps: 5, time: 10 }, HALLS], [{ mode: 'solo', cods: 12, time: 10 }, HALLS]] },
  tackle: { name: 'Tackle Box', says: 'Bring your own guns. Any arena, any game', most: 16, dark: DARK, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'sectors', cods: 16, time: 10, kits: 2 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'stash', cods: 16, caps: 5, time: 10, kits: 2 }, [...STREETS, ...WILDS]], [{ mode: 'solo', cods: 10, time: 10, kits: 2 }, TIGHT], [{ mode: 'flag', cods: 16, time: 10, kits: 2 }, [...MIDDLING, ...HALLS]], [{ mode: 'bomb', cods: 12, kits: 2 }, MIDDLING]] },
  hardbox: { name: 'Hard Tackle Box', says: 'Bring your own guns, and Hard Cod’s rules', most: 16, dark: DARK, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'sectors', cods: 16, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'stash', cods: 16, caps: 5, time: 10, kits: 2, hard: 1, friendly: 1 }, [...STREETS, ...WILDS]], [{ mode: 'solo', cods: 10, time: 10, kits: 2, hard: 1, friendly: 1 }, TIGHT], [{ mode: 'flag', cods: 16, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...HALLS]], [{ mode: 'bomb', cods: 12, kits: 2, hard: 1, friendly: 1 }, MIDDLING]] },
  silly: { name: 'Silly Cod', says: 'Three silly things at once, new each time', most: 12, dark: 0, some: 3, of: [[{ mode: 'solo', cods: 8, time: 5 }, MIDDLING], [{ mode: 'teams', cods: 12, time: 5 }, MIDDLING], [{ mode: 'flag', cods: 12, caps: 3, time: 10 }, MIDDLING]] },
  dinner: { name: 'Microwave dinner', says: 'Tanks, sniper rifles and microwaves', most: 16, dark: DARK, of: [[{ mode: 'dinner', cods: 16, time: 10 }, [...STREETS, ...WIDE]]] },
  hard: { name: 'Hard Cod', says: 'No crosshair, no aim help, less health', most: 12, dark: DARK, of: [[{ mode: 'teams', cods: 12, goal: 50, time: 10, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...HALLS]], [{ mode: 'solo', cods: 10, time: 10, hard: 1, friendly: 1 }, TIGHT]] },
  bighard: { name: 'Big Hard Cod', says: 'Hard Cod for 32 to 64, on huge arenas', most: 64, dark: DARK, of: [[{ mode: 'teams', cods: 64, time: 15, hard: 1, friendly: 1 }, WIDE], [{ mode: 'sectors', cods: 32, time: 15, hard: 1, friendly: 1 }, STREETS], [{ mode: 'flag', cods: 48, time: 15, hard: 1, friendly: 1 }, WIDE]] },
  landing: { name: 'C-Day', says: 'Storm the beach. 64 cod, 1944', most: 64, dark: 0, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0 }, ['codmandy']]] },
  bulge: { name: 'Battle of the Bilge', says: 'Snow, tanks and a thin line. 1944', most: 64, dark: 0, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0 }, ['codennes']]] },
  drop: { name: 'The Night Drop', says: 'By parachute, to silence the guns. 1944', most: 64, dark: 1, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0, time: 10 }, ['morue']]] },
  terloo: { name: 'Codterloo', says: 'Codskets, codonets, and ground to take', most: 24, dark: 0, of: [[{ mode: 'sectors', cods: 24, time: 10, hard: 2, friendly: 1 }, ['trenches', 'seamount', 'caldera', 'fort', 'highlands', 'dunes', 'terraces', 'trench']]] },
  school: { name: 'Cod School', says: 'Right answers get you guns', most: 10, dark: 0, of: [[{ mode: 'school', cods: 10, time: 15 }, TIGHT]] },
  party: { name: 'Cod party', says: 'Fire on the beat. Experimental', most: 12, dark: 0, of: [[{ mode: 'party', cods: 12, song: 'techno' }, ['club']], [{ mode: 'party', cods: 12, song: 'breaks' }, ['club']]] },
};
// One game type at a time in ghillie suits, for whoever wants just that. kind: what to call it on the page of All Gilled Up.
for (const [k, kind, rules, most = 16] of [['stash', 'Dead drop', { caps: 5, time: 15 }], ['teams', 'Team deathmatch', { goal: 50, time: 10 }], ['flag', 'Capture the cod', { caps: 3, time: 15 }], ['sectors', 'Sectors', { time: 10 }], ['bomb', 'Search and destroy', { cods: 12 }, 12], ['solo', 'Every cod for itself', { cods: 12, time: 10 }, 12], ['zombies', 'Zombies', {}, 8]]) LISTS[`gilled-${k}`] = { name: 'All Gilled Up', kind, says: kind, most, dark: 0, of: [[{ mode: k, ...(k === 'zombies' ? {} : { cods: 16 }), kits: 2, ...rules }, WILDS]] };
// Lights Out: few cod, and as good as black. Nobody has a light who hasn't put one on a gun. All of it in turn, or one kind at a time.
const dim = (rules) => ({ cods: 8, time: 10, kits: 2, ...rules, dark: 2 }), SNUFFED = [['teams', 'Team deathmatch', {}, BLACK], ['solo', 'Every cod for itself', { cods: 6 }, BLACK], ['bomb', 'Search and destroy', { time: 0 }, BLACK], ['stash', 'Dead drop', { caps: 3, time: 10 }, BLACK],
  ['gilled', 'All Gilled Up', { mode: 'teams', cods: 10, time: 10 }, WILDS], ['hard', 'Hard Cod', { mode: 'teams', hard: 1, friendly: 1 }, BLACK]].map(([k, kind, rules, maps]) => [k, kind, dim({ mode: k, ...rules }), maps]);
LISTS.lights = { name: 'Lights Out', says: 'Pitch black, few cod, and hardly a light', most: 8, dark: 1, of: [SNUFFED[0], SNUFFED[1], SNUFFED[2], SNUFFED[3]].map(([, , rules, maps]) => [rules, maps]) };
for (const [k, kind, rules, maps] of SNUFFED) LISTS[`lights-${k}`] = { name: 'Lights Out', kind, says: kind, most: rules.cods, dark: 1, of: [[rules, maps]] };
// And each of the small games by itself. kind: what to call it, and says: how it goes, on the page of Small Fry.
for (const [mode, kind, says] of [['shoal', 'School Run', 'Whoever you cod swims behind you. Get them home'], ['food', 'Food Chain', 'Eat what is left, and grow'], ['murk', 'Murk', 'Thick water. Feel for the others'], ['king', 'Juggernaut', 'One against everybody'], ['crowd', 'Spot the Cod', 'Hide among the others, and find who is playing']]) LISTS[`small-${mode}`] = { ...LISTS.small, kind, says, of: LISTS.small.of.filter(([r]) => r.mode === mode) };
/** What the first page shows instead of all of them: a few shelves, each opening onto its own. Every list is on one, but for those that are a choice on another's page. */
export const SHELVES = [
  { id: 'battles', name: 'Battles', says: 'Quick fights, squads, 32 cod', of: ['quick', 'silly', 'squads', 'big', 'indoors'] },
  { id: 'box', name: 'Tackle Box', says: 'Bring your own guns', of: ['tackle', 'lights', 'gilled', 'hardbox'] },
  { id: 'missions', name: 'Missions', says: '1944, Cod Team Six, zombies', of: ['assault', 'six', 'zombies'] },
  { id: 'odd', name: 'Odd games', says: 'Blades, races, hauling, hiding', of: ['small', 'melee', 'rally', 'haul', 'school', 'dinner', 'party'] },
  { id: 'hard', name: 'Hard Cod', says: 'No crosshair, no aim help, two hits', of: ['hard', 'bighard', 'terloo'] },
];
/** The matches to show on the first page: the fullest there is still room in, from what the server says is open. Whatever it says is checked. */
export const fullest = (rooms, n = 3) => (Array.isArray(rooms) ? rooms : []).filter((m) => m && typeof m.code === 'string' && !m.ranked && m.people > 0 && m.people < m.most).sort((a, b) => b.people - a.people || b.playing - a.playing).slice(0, n);
export const isList = (key) => typeof key === 'string' && Object.hasOwn(LISTS, key);
/** What is played next: { rules, map }. Another arena than the last one, and another kind of match where there are several. */
export function upNext(key, last = null, random = Math.random) {
  const { of, dark, some } = LISTS[key], pick = (all) => all[Math.min(all.length - 1, Math.floor(random() * all.length))];
  const was = of.findIndex(([r]) => last && r.mode === last.rules.mode && (r.song ?? last.rules.song) === last.rules.song), [rules, maps] = of[(was + 1) % of.length];
  return { rules: cleanRules({ ...rules, ...(some ? { silly: someSilly(some, random) } : {}), dark: rules.dark ?? (random() < dark ? 1 : 0) }), map: pick(maps.length > 1 ? maps.filter((m) => m !== last?.map) : maps) };
}
