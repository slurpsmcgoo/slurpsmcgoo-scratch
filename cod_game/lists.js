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
  squads: { name: 'Squads', says: 'Team games, up to six a side', most: 12, dark: DARK, of: [[{ mode: 'teams', cods: 12, goal: 50, time: 10 }, MIDDLING], [{ mode: 'flag', cods: 12, time: 10 }, MIDDLING], [{ mode: 'sectors', cods: 12, time: 10 }, MIDDLING]] },
  zombies: { name: 'Zombies', says: 'Survive the waves together', most: 8, dark: 0.5, of: [[{ mode: 'zombies' }, ['forest', 'city', 'fort', 'harbour', 'atlantis', 'reef']]] },
  road: { name: 'The Roe-d', says: 'Zombies, all the way up a mountain', most: 8, dark: 0, of: [[{ mode: 'road' }, ['roed']]] },
  six: { name: 'Cod Team Six', says: 'Six of you, by night, against 58 Codskets', most: 64, dark: 1, of: [[{ mode: 'six', cods: 64, time: 20 }, ['codworth']]] },
  gilled: { name: 'All Gilled Up', says: 'Ghillie suits, silencers, and a lot of weed', most: 16, dark: 0, of: [[{ mode: 'stash', cods: 16, caps: 5, time: 15, kits: 2 }, WILDS], [{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2 }, WILDS], [{ mode: 'sectors', cods: 16, time: 10, kits: 2 }, WILDS], [{ mode: 'solo', cods: 12, time: 10, kits: 2 }, WILDS]] },
  small: { name: 'Small Fry', says: 'Five odd games for 2 to 8', most: 8, dark: 0, of: [[{ mode: 'shoal', cods: 7 }, SMALL], [{ mode: 'food', cods: 7 }, SMALL], [{ mode: 'murk', cods: 7 }, SMALL], [{ mode: 'king', cods: 7 }, SMALL], [{ mode: 'crowd', cods: 8 }, CROWDED]] },
  melee: { name: 'Cold Cod Steel', says: 'Melee only. You can block', most: 12, dark: DARK, of: [[{ mode: 'solo', cods: 8, arms: 0, nades: 0, speed: 1.3, time: 10 }, BLADED], [{ mode: 'teams', cods: 12, arms: 512, nades: 0, speed: 1.3, goal: 50, time: 10 }, BLADED]] }, // the second has Codsaws lying about
  rally: { name: 'Codmarsh Rally', says: 'Four codvees, four crews, mostly sideways', most: 16, dark: 0, of: [[{ mode: 'rally', cods: 20, sides: 4, caps: 3 }, ['codmarsh']]] },
  uneven: { name: 'Asymmetric Codfare', says: 'A few with the good guns against a crowd', most: 16, dark: DARK, of: [
    [{ mode: 'uneven', cods: 14, elite: 0, rabble: 4, time: 10 }, [...MIDDLING, ...STREETS]], [{ mode: 'uneven', cods: 12, elite: 1, rabble: 3, time: 10 }, [...MIDDLING, ...STREETS]], [{ mode: 'uneven', cods: 12, elite: 8, rabble: 10, time: 10 }, [...MIDDLING, ...STREETS]],
    [{ mode: 'uneven', cods: 12, elite: 4, rabble: 7, time: 10 }, MIDDLING], [{ mode: 'uneven', cods: 14, elite: 8, rabble: 4, time: 10 }, [...MIDDLING, ...STREETS]], [{ mode: 'uneven', cods: 15, elite: 11, rabble: 6, time: 10 }, MIDDLING], [{ mode: 'uneven', cods: 12, elite: 1, rabble: 4, time: 10 }, [...MIDDLING, ...STREETS]]] },
  haul: { name: 'The Haul', says: 'Load fish, drive it home, wreck theirs', most: 16, dark: 0, of: [[{ mode: 'haul', cods: 32, caps: 10, time: 15 }, ['farm']]] },
  indoors: { name: 'Indoors', says: 'Mall, church, power station, factory', most: 16, dark: 0, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10 }, HALLS], [{ mode: 'flag', cods: 16, time: 10 }, HALLS], [{ mode: 'sectors', cods: 16, time: 10 }, HALLS], [{ mode: 'stash', cods: 16, caps: 5, time: 10 }, HALLS], [{ mode: 'solo', cods: 12, time: 10 }, HALLS]] },
  tackle: { name: 'Codern Warfare', says: 'Pick your own guns', most: 16, dark: DARK, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'sectors', cods: 16, time: 10, kits: 2 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'stash', cods: 16, caps: 5, time: 10, kits: 2 }, [...STREETS, ...WILDS]], [{ mode: 'solo', cods: 10, time: 10, kits: 2 }, TIGHT], [{ mode: 'flag', cods: 16, time: 10, kits: 2 }, [...MIDDLING, ...HALLS]], [{ mode: 'bomb', cods: 12, kits: 2 }, MIDDLING]] },
  hardbox: { name: 'Hard Codern Warfare', says: 'Pick your own guns, Hard Cod rules', most: 16, dark: DARK, of: [[{ mode: 'teams', cods: 16, goal: 50, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'sectors', cods: 16, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...WILDS, ...HALLS]], [{ mode: 'stash', cods: 16, caps: 5, time: 10, kits: 2, hard: 1, friendly: 1 }, [...STREETS, ...WILDS]], [{ mode: 'solo', cods: 10, time: 10, kits: 2, hard: 1, friendly: 1 }, TIGHT], [{ mode: 'flag', cods: 16, time: 10, kits: 2, hard: 1, friendly: 1 }, [...MIDDLING, ...HALLS]], [{ mode: 'bomb', cods: 12, kits: 2, hard: 1, friendly: 1 }, MIDDLING]] },
  silly: { name: 'Silly Cod', says: 'Three random modifiers every match', most: 12, dark: 0, some: 3, of: [[{ mode: 'solo', cods: 8, time: 5 }, MIDDLING], [{ mode: 'teams', cods: 12, time: 5 }, MIDDLING], [{ mode: 'flag', cods: 12, caps: 3, time: 10 }, MIDDLING]] },
  dinner: { name: 'Microwave dinner', says: 'Tanks, sniper rifles and microwaves', most: 16, dark: DARK, of: [[{ mode: 'dinner', cods: 16, time: 10 }, [...STREETS, ...WIDE]]] },
  hard: { name: 'Hard Cod', says: 'No crosshair, no aim help, less health', most: 12, dark: DARK, of: [[{ mode: 'teams', cods: 12, goal: 50, time: 10, hard: 1, friendly: 1 }, [...MIDDLING, ...STREETS, ...HALLS]], [{ mode: 'solo', cods: 10, time: 10, hard: 1, friendly: 1 }, TIGHT]] },
  bighard: { name: 'Big Hard Cod', says: 'Hard Cod for 32 to 64, on huge arenas', most: 64, dark: DARK, of: [[{ mode: 'teams', cods: 64, time: 15, hard: 1, friendly: 1 }, WIDE], [{ mode: 'sectors', cods: 32, time: 15, hard: 1, friendly: 1 }, STREETS], [{ mode: 'flag', cods: 48, time: 15, hard: 1, friendly: 1 }, WIDE]] },
  landing: { name: 'C-Day', says: 'Storm the beach. 64 cod, 1944', most: 64, dark: 0, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0 }, ['codmandy']]] },
  bulge: { name: 'Battle of the Bilge', says: 'Snow, tanks and a thin line. 1944', most: 64, dark: 0, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0 }, ['codennes']]] },
  drop: { name: 'The Night Drop', says: 'By parachute, to silence the guns. 1944', most: 64, dark: 1, of: [[{ mode: 'landing', cods: 64, hard: 1, friendly: 0, time: 10 }, ['morue']]] },
  terloo: { name: 'Codterloo', says: 'Codskets, codonets, and ground to take', most: 24, dark: 0, of: [[{ mode: 'sectors', cods: 24, time: 10, hard: 2, friendly: 1 }, ['trenches', 'seamount', 'caldera', 'fort', 'highlands', 'dunes', 'terraces', 'trench']]] },
  school: { name: 'Cod School', says: 'Answer cod questions to get guns', most: 10, dark: 0, of: [[{ mode: 'school', cods: 10, time: 15 }, TIGHT]] },
  party: { name: 'Cod party', says: 'Fire on the beat', most: 12, dark: 0, of: [[{ mode: 'party', cods: 12, song: 'techno' }, ['club']], [{ mode: 'party', cods: 12, song: 'breaks' }, ['club']]] },
};
// One game type at a time in ghillie suits, for whoever wants just that. kind: what to call it on the page of All Gilled Up.
for (const [k, kind, rules, most = 16] of [['stash', 'Dead drop', { caps: 5, time: 15 }], ['teams', 'Team deathmatch', { goal: 50, time: 10 }], ['flag', 'Capture the cod', { caps: 3, time: 15 }], ['sectors', 'Sectors', { time: 10 }], ['bomb', 'Search and destroy', { cods: 12 }, 12], ['solo', 'Every cod for itself', { cods: 12, time: 10 }, 12], ['zombies', 'Zombies', {}, 8]]) LISTS[`gilled-${k}`] = { name: 'All Gilled Up', kind, says: kind, most, dark: 0, of: [[{ mode: k, ...(k === 'zombies' ? {} : { cods: 16 }), kits: 2, ...rules }, WILDS]] };
// Lights Out: few cod, and as good as black. Nobody has a light who hasn't put one on a gun. All of it in turn, or one kind at a time.
const dim = (rules) => ({ cods: 8, time: 10, kits: 2, ...rules, dark: 2 }), SNUFFED = [['teams', 'Team deathmatch', {}, BLACK], ['solo', 'Every cod for itself', { cods: 6 }, BLACK], ['bomb', 'Search and destroy', { time: 0 }, BLACK], ['stash', 'Dead drop', { caps: 3, time: 10 }, BLACK],
  ['gilled', 'All Gilled Up', { mode: 'teams', cods: 10, time: 10 }, WILDS], ['hard', 'Hard Cod', { mode: 'teams', hard: 1, friendly: 1 }, BLACK], ['zombies', 'Zombies', { time: 0 }, BLACK]].map(([k, kind, rules, maps]) => [k, kind, dim({ mode: k, ...rules }), maps]);
LISTS.lights = { name: 'Lights Out', says: 'Stealth in the dark', most: 8, dark: 1, of: [SNUFFED[0], SNUFFED[1], SNUFFED[2], SNUFFED[3]].map(([, , rules, maps]) => [rules, maps]) };
for (const [k, kind, rules, maps] of SNUFFED) LISTS[`lights-${k}`] = { name: 'Lights Out', kind, says: kind, most: rules.cods, dark: 1, of: [[rules, maps]] };
// And each of the small games by itself. kind: what to call it, and says: how it goes, on the page of Small Fry.
for (const [mode, kind, says] of [['shoal', 'School Run', 'Collect cod and bank them'], ['food', 'Food Chain', 'Eat cod to grow'], ['murk', 'Murk', 'Nobody can see far'], ['king', 'Juggernaut', 'One against the rest'], ['crowd', 'Spot the Cod', 'Hide among the others, and find who is playing']]) LISTS[`small-${mode}`] = { ...LISTS.small, kind, says, of: LISTS.small.of.filter(([r]) => r.mode === mode) };
/** What the first page shows instead of all of them: a few shelves, each opening onto its own. Every list is on one, but for those that are a choice on another's page. */
export const SHELVES = [
  { id: 'battles', name: 'Battles', says: 'Quick fights, squads, 32 cod', of: ['quick', 'silly', 'squads', 'big', 'indoors'] },
  { id: 'box', name: 'Codern Warfare', says: 'Pick your own guns', of: ['tackle', 'uneven', 'lights', 'gilled', 'hardbox'] },
  { id: 'missions', name: 'Missions', says: '1944, Cod Team Six, zombies', of: ['assault', 'six', 'road', 'zombies', 'lights-zombies'] },
  { id: 'odd', name: 'Odd games', says: 'Melee, racing, party games', of: ['small', 'melee', 'rally', 'haul', 'school', 'dinner', 'party'] },
  { id: 'hard', name: 'Hard Cod', says: 'No crosshair, no aim help, two hits', of: ['hard', 'bighard', 'terloo'] },
];
/** The matches to show on the first page: the fullest there is still room in, from what the server says is open. Whatever it says is checked. */
export const fullest = (rooms, n = 3) => (Array.isArray(rooms) ? rooms : []).filter((m) => m && typeof m.code === 'string' && !m.ranked && m.people > 0 && m.people < m.most).sort((a, b) => b.people - a.people || b.playing - a.playing).slice(0, n);
/** How many cod there is room for in a deathmatch without it being a scrum: [every cod for itself, in teams]. By how much open floor there is, smallest first. An arena that isn't here has room enough. */
export const ROOM = Object.fromEntries([['caves sewer roofs wreck barrel', 5, 6], ['arena light market maze quarry', 6, 6], ['house carpark club trawler cannery church reef', 7, 8], ['flats seamount dunes factory rig trenches mall plant harbour', 8, 10], ['terraces atlantis caldera highlands trench forest', 10, 12]].flatMap(([ids, solo, teams]) => ids.split(' ').map((id) => [id, { solo, teams }])));
/** The rules, with no more cod than that. People can still come in when it is full: only the bots are fewer. */
export const roomy = (rules, map) => { const most = ROOM[map]?.[rules.mode]; return most && rules.cods > most ? { ...rules, cods: most } : rules; };
export const isList = (key) => typeof key === 'string' && Object.hasOwn(LISTS, key);
/** What is played next: { rules, map }. Another arena than the last one, and another kind of match where there are several. */
export function upNext(key, last = null, random = Math.random) {
  const { of, dark, some } = LISTS[key], pick = (all) => all[Math.min(all.length - 1, Math.floor(random() * all.length))];
  const was = !last && of.every(([r]) => r.mode === 'uneven') ? Math.floor(random() * of.length) : of.findIndex(([r]) => last && r.mode === last.rules.mode && (r.elite ?? last.rules.elite) === last.rules.elite && (r.rabble ?? last.rules.rabble) === last.rules.rabble && (r.song ?? last.rules.song) === last.rules.song), [rules, maps] = of[(was + 1) % of.length];
  const map = pick(maps.length > 1 ? maps.filter((m) => m !== last?.map) : maps);
  return { rules: roomy(cleanRules({ ...rules, ...(some ? { silly: someSilly(some, random) } : {}), dark: rules.dark ?? (random() < dark ? 1 : 0) }), map), map };
}
