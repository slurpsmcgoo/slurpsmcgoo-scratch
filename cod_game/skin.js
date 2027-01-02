// What a cod looks like. Pure data: gl.js paints it, main.js edits it, online.js passes it on.
// To add a choice, extend a list below and, for a pattern, paint it in gl.js. Lists only ever
// grow at the end, because skins are saved and sent by position.
import { BLADES, EDGES } from './melee.js';
import { REWARDS } from './levels.js';

export const PATTERNS = ['Cod speckles', 'Plain', 'Tiger', 'Bands', 'Zebra', 'Big spots', 'Koi', 'Scales', 'Checks', 'Flames', 'Lightning', 'Galaxy',
  'Rotten', 'Bones', 'Slime', 'Heat', 'Neon', 'Frost', 'Inferno', 'Phantom', 'Dragon', 'Cosmos', 'Camouflage', 'Racing stripes', 'Starry', 'Bullseye', 'Pixels', 'Tide'];
export const FREE = 12, FREE_GEAR = 2; // the ones after these have to be won: see TROPHIES
/** Builds: how much wider, taller and longer. Only looks: everyone is as easy to hit. */
export const BUILDS = [['Regular', 1, 1, 1], ['Slim', 0.78, 0.88, 1.08], ['Chonky', 1.28, 1.16, 0.94], ['Long', 0.9, 0.84, 1.2], ['Flat', 0.62, 1.22, 1]];
/** What it wears, drawn by gear.js. */
export const GEAR = ['Nothing', 'Santa suit', 'Ice spikes', 'Flames', 'Horns and wings', 'Crown', 'Party hat', 'Top hat', 'Scarf', 'Halo', 'Knight’s helmet',
  'Cod cap', 'Backwards cap', 'Fedora', 'Beret', 'Hard hat', 'Captain’s hat', 'Cowboy hat', 'Chef’s hat', 'Propeller beanie', 'Headphones', 'Wizard hat', 'Scholar’s cap', 'Summa cod laude gown',
  'Horned helmet', 'Pirate hat', 'Traffic cone', 'Fez', 'Tinfoil hat', 'Bucket', 'Bobble hat', 'Sombrero', 'Birthday cake']; // these are won: feats.js, and see LAUDE
/** What it has over its eyes or in its mouth, whatever else it wears. */
export const FACES = ['Nothing', 'Ski goggles', 'Sunglasses', 'Corn cod pipe', 'Eyepatch', 'Moustache', 'Monocle'];
/** Tattoos, drawn by ink.js: which, in what ink, and where. Free for anybody. */
export const TATTOOS = ['Nothing', 'Anchor', 'Star', 'Mum', 'Skull', 'Lightning', 'Hook', 'Fishbone', 'Dagger', 'Compass', 'Ship’s wheel', 'Trident', 'Waves', 'Tribal', 'Web', 'Rose', 'Crown', 'Eight ball', 'Moon and stars', 'Tally', 'Barcode', 'Smile', 'Two fish', 'Cod for life', 'Sea snake'];
export const INKS = [['Ink', '#14202e'], ['White', '#f6f6f2'], ['Red', '#c4212b'], ['Blue', '#1f5fd0'], ['Green', '#17804a'], ['Gold', '#eab021'], ['Pink', '#f04fa0'], ['Teal', '#19b8b0']];
export const SPOTS = ['Flank', 'Cheek', 'Tail', 'All over'];
/** The badges of the sides in Hard Codern Warfare, and of each cod where there are none: shape and colour go together. */
export const BADGES = 7;
/** Finishes for the cod gun, and what it fires: name, colour, and how much it glows. The last one changes colour. */
export const FINISHES = [['Cod', null], ['Copper', '#d9743a'], ['Mint', '#7fe0b4'], ['Midnight', '#34407f'], ['Bubblegum', '#ff86c4'], ['Ice', '#a8ecff', 0.25], ['Toxic', '#7dff3a', 0.35], ['Magma', '#ff5a1f', 0.4], ['Chrome', '#e4ebf2', 0.12], ['Gold', '#ffc72e', 0.25], ['Rainbow', '#ff5fae', 0.3],
  ['Lavender', '#b79cff'], ['Coral', '#ff7d6b'], ['Kelp', '#4f7f3c'], ['Lemon', '#fff04a', 0.1], ['Rose gold', '#f0a890', 0.12], ['Deep sea', '#1450ff', 0.35], ['Ghost', '#f2f6ff', 0.45], ['Blood orange', '#ff3a14', 0.2], ['Void', '#120a1e'], ['Plutonium', '#3dffb0', 0.55]];
export const RAINBOW = 10; // that one goes round
/** What comes out of whoever you cod, as well as the usual: name, colours, and how it flies. */
export const BURSTS = [['Nothing extra'], ['Bubbles', ['#c9f3ff', '#8fdcff', '#ffffff'], { lift: 15, power: 2.4 }], ['Confetti', ['#ff4d5e', '#ffd23c', '#4dd0ff', '#7dff7a', '#c77dff'], { lift: 9, power: 6 }], ['Snow', ['#ffffff', '#dff4ff'], { lift: 11.5, power: 4 }], ['Coins', ['#ffc72e', '#ffe27a'], { power: 6.5 }], ['Embers', ['#ff5a14', '#ffb02e', '#ffe98a'], { lift: 16, power: 3, flash: 1 }], ['Northern lights', ['#3affc3', '#5a8cff', '#c05aff'], { lift: 13, power: 5, flash: 1 }], ['Fireworks', ['#ff4d8d', '#ffe14d', '#5affea', '#ffffff'], { lift: 10, power: 9, flash: 1, n: 30 }],
  ['Jelly beans', ['#ff5a6e', '#ffd23c', '#6fd06a', '#5aa8ff', '#ffffff', '#b06ae0'], { power: 7, n: 28 }], ['Ink', ['#1a1430', '#2c2250', '#0c0a18'], { lift: 13, power: 3.5, n: 26 }], ['Popcorn', ['#fff6d8', '#ffe9a0', '#ffffff'], { power: 9, n: 26 }], ['Seaweed', ['#3f7f3a', '#6fae4a', '#28582c'], { lift: 13, power: 3 }],
  ['Lava', ['#ff3a0c', '#ff8a1f', '#3a120a'], { power: 8, flash: 1, n: 26 }], ['Ghosts', ['#dff0ff', '#ffffff', '#b8d4ff'], { lift: 18, power: 1.6, flash: 0.6, n: 12 }], ['Supernova', ['#ffffff', '#ffe14d', '#ff5fae', '#5affea', '#7a5aff'], { lift: 15, power: 11, flash: 1, n: 40 }]];
export const COLOURS = [['body', 'Body'], ['belly', 'Belly'], ['marks', 'Markings'], ['fins', 'Fins'], ['eyes', 'Eyes']];
const make = (body, belly, marks, fins, eyes, pattern, build = 0, gear = 0) => ({ body, belly, marks, fins, eyes, pattern, build, gear });
export const THEMES = [
  ['Classic cod', make('#c98f3c', '#fff5de', '#8f6526', '#a87630', '#ffffff', 0)],
  ['Santa cod', make('#d9a04c', '#fff5de', '#96692a', '#b98232', '#ffffff', 0, 0, 1)],
  ['Tiger', make('#ff8a1f', '#fff0d0', '#24160c', '#e06a10', '#fff27a', 2)],
  ['Clown', make('#ff6a1a', '#ff8a3c', '#ffffff', '#24160c', '#ffffff', 3)],
  ['Koi', make('#fff4ec', '#ffffff', '#e8412c', '#ffd9cc', '#ffffff', 6)],
  ['Zebra', make('#ffffff', '#f2f2f2', '#15151c', '#2a2a33', '#ffffff', 4, 1)],
  ['Lava', make('#2a1210', '#ff5a14', '#ff7a1a', '#c22a10', '#ffe14d', 9)],
  ['Storm', make('#2b3f8c', '#9fc3ff', '#ffe95c', '#1b2a66', '#dff1ff', 10)],
  ['Galaxy', make('#2a1650', '#5a2a86', '#ff7ad9', '#7a4ae0', '#9ff0ff', 11)],
  ['Bubblegum', make('#ff8fc8', '#ffe3f2', '#ffffff', '#ff5fae', '#ffffff', 5, 2)],
  ['Golden', make('#ffc72e', '#fff1b0', '#c98a08', '#ffab0f', '#ffffff', 7)],
  ['Race day', make('#e8232c', '#ffffff', '#ffffff', '#1a1a22', '#ffffff', 8, 1)],
  ['Swamp', make('#5f8f3e', '#d9e6a0', '#2f5224', '#3f6e2c', '#ffd24a', 5, 2)],
];
/** One for each ten waves of zombies beaten, better every time. */
export const TROPHIES = [
  [10, 'Rotten cod', make('#6f8f57', '#a9b487', '#3a1f24', '#55683f', '#ff4a30', 12)],
  [20, 'Bone cod', make('#15151c', '#1d1d27', '#f4efe0', '#c9c3b0', '#ff3a2a', 13, 1)],
  [30, 'Toxic cod', make('#2b2440', '#3c3160', '#7dff3a', '#5ad42a', '#eaff6a', 14)],
  [40, 'Thermal cod', make('#2a1a8c', '#5a1fb0', '#ff5a1f', '#ffd23c', '#ffffff', 15)],
  [50, 'Neon cod', make('#0b0f24', '#101a3a', '#22f0ff', '#ff2fd0', '#ffffff', 16, 1)],
  [60, 'Frost cod', make('#7cc8f0', '#e8fbff', '#ffffff', '#4a9ad8', '#d8ffff', 17, 0, 2)],
  [70, 'Inferno cod', make('#1a0a08', '#3a0f08', '#ff7a1a', '#ff4a10', '#ffe14d', 18, 0, 3)],
  [80, 'Phantom cod', make('#9fd8ff', '#e8f8ff', '#5a7aff', '#7ab8ff', '#ffffff', 19, 3)],
  [90, 'Dragon cod', make('#5a0f1a', '#a8201c', '#ffc23c', '#d4581a', '#ffe14d', 20, 2, 4)],
  [100, 'Codalmighty', make('#1a0f4a', '#3a1f8a', '#ffd75a', '#ffcf3a', '#ffffff', 21, 2, 5)],
];
/** The halo is codgod's: the owner's account wears it, and nobody can win it. The server takes it off anyone else. */
export const HALO = 9;
export const unhallowed = (skin) => (skin?.gear === HALO ? { ...skin, gear: 0 } : skin);
/** Summa cod laude: whoever is top of the Cod School ladder, and nobody else, may wear the gown, and has `title` on their skin, which
 *  the server puts there and takes away. When somebody passes them, both go to the new one. */
export const LAUDE = 23, HONOURS = 'summa cod laude';
export const unlaurelled = (skin) => { if (!skin || (skin.gear !== LAUDE && !skin.title)) return skin; const { title, ...rest } = skin; return rest.gear === LAUDE ? { ...rest, gear: 0 } : rest; };
export const laurelled = (skin) => ({ ...(skin ?? THEMES[0][1]), title: 1 });
/** The ski goggles are for those who had an account by this moment, 29 December 2026, 7:26 in the evening in Detroit. Never for
 *  anyone else, and it never changes. The server takes them off anyone who came later. */
export const GOGGLES = 1, FOUNDED = Date.UTC(2026, 11, 30, 0, 26, 59);
export const ungoggled = (skin) => { if (skin?.face !== GOGGLES) return skin; const { face, ...rest } = skin; return rest; };
/** Which patterns, gear and so on somebody who has beaten so many waves and reached this level may use. */
const brought = (level, part, i) => REWARDS.some(([n, p, v]) => n <= level && p === part && v === i);
/** won: what feats have brought, as feats.js has it. */
export const mayUse = (beaten, { pattern = 0, gear = 0, gun = 0, burst = 0, face = 0, blade = 0, edge = 0 }, level = 1, won = new Set()) => (!blade || won.has(`blade:${blade}`)) && (!edge || won.has(`edge:${edge}`)) && (!face || won.has(`face:${face}`)) && (!gun || brought(level, 'gun', gun)) && (!burst || brought(level, 'burst', burst)) && (pattern < FREE || brought(level, 'pattern', pattern) || TROPHIES.some(([w, , t]) => w <= beaten && t.pattern === pattern)) && (gear < FREE_GEAR || won.has(`gear:${gear}`) || brought(level, 'gear', gear) || TROPHIES.some(([w, , t]) => w <= beaten && t.gear === gear));
/** The next one to win: [wave, name, skin], or undefined with nothing left. */
export const nextTrophy = (beaten) => TROPHIES.find(([w]) => w > beaten);
const isColour = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const within = (v, list) => (Number.isInteger(v) && v >= 0 && v < list.length ? v : 0);
/** The tattoo, the gun's finish, the burst and the glasses, left out when there is none. They stay when the colours change. */
export const extras = (from) => { const gun = within(from?.gun, FINISHES), burst = within(from?.burst, BURSTS), face = within(from?.face, FACES), blade = within(from?.blade, BLADES), edge = within(from?.edge, EDGES), tattoo = within(from?.tattoo, TATTOOS), ink = within(from?.ink, INKS), spot = within(from?.spot, SPOTS); return { ...(tattoo ? { tattoo, ...(ink ? { ink } : {}), ...(spot ? { spot } : {}) } : {}), ...(gun ? { gun } : {}), ...(burst ? { burst } : {}), ...(blade ? { blade } : {}), ...(edge ? { edge } : {}), ...(face ? { face } : {}) }; };
/** About how many colours people can tell apart: Pointer and Attridge, 1998. A screen has 16,777,216 numbers for them, but most of those look the same as the next. */
const SEEN = 2279381n;
/** How many different cod there can be, to look at: five colours, times everything else that can be picked. A tattoo has an ink and a place; no tattoo has neither. */
export const allCod = () => SEEN ** BigInt(COLOURS.length) * [PATTERNS, BUILDS, GEAR, FACES, FINISHES, BURSTS, BLADES, EDGES].reduce((n, l) => n * BigInt(l.length), 1n) * BigInt(1 + (TATTOOS.length - 1) * INKS.length * SPOTS.length);
/** The same, short enough to read: 5.2×10⁴³. */
export function fishInTheSea() { const s = String(allCod()), lead = Math.round(Number(s.slice(0, 3)) / 10) / 10; return `${lead}×10${[...String(s.length - 1)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`; }
/** The name of a level's reward. */
export const rewardName = ([, part, i]) => ({ gun: `${FINISHES[i]?.[0]} cod gun`, burst: `${BURSTS[i]?.[0]} when you cod someone`, gear: GEAR[i], face: FACES[i], blade: BLADES[i]?.name, edge: `${EDGES[i]?.name} blade`, pattern: `${PATTERNS[i]} pattern` })[part];
/** A whole skin from a saved, old or untrusted one; null if there is nothing usable. */
export function cleanSkin(from) {
  if (!from || typeof from !== 'object' || !isColour(from.body)) return null;
  const base = THEMES[0][1];
  return { ...Object.fromEntries(COLOURS.map(([k]) => [k, isColour(from[k]) ? from[k].toLowerCase() : base[k]])), pattern: within(from.pattern, PATTERNS), build: within(from.build, BUILDS), gear: within(from.gear, GEAR), ...extras(from), ...(from.title === 1 ? { title: 1 } : {}) };
}
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const whole = (hex) => parseInt(hex.slice(1), 16) || 1; // a 24-bit number, which a float holds exactly; never 0
const packed = new Map();
/** Four numbers that tell gl.js how to paint a skin, and `ink`, another for its tattoo. fins: a team's colour, to use instead. badge: 1 to BADGES, for one on its shoulder. */
export function packSkin(skin, fins, badge = 0) {
  if (!skin) return null;
  const key = `${Object.values(skin)}|${Object.keys(skin).length}|${skin.tattoo ?? 0},${skin.ink ?? 0},${skin.spot ?? 0}|${fins ?? ''}|${badge}`;
  if (!packed.has(key)) {
    if (packed.size > 200) packed.clear();
    const [r, g, b] = rgb(skin.eyes).map((v) => Math.round(v * 31));
    packed.set(key, Object.assign([whole(skin.belly), whole(skin.marks), fins ? (Math.round(fins[0] * 255) << 16) + (Math.round(fins[1] * 255) << 8) + Math.round(fins[2] * 255) : whole(skin.fins), 2 + skin.pattern + 64 * (r * 1024 + g * 32 + b) + 2097152 * badge], { ink: skin.tattoo ? skin.tattoo + 32 * (skin.ink ?? 0) + 256 * (skin.spot ?? 0) : 0 }));
  }
  return packed.get(key);
}
const hex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
/** What to wear so as not to be seen on an arena: its own ground, its green or its walls, in patches. n: which of a few, so that not everybody is the same. from: their own skin, whose tattoo and build they keep. */
export function camouflage(map, n = 0, from = null) {
  const ground = map.floor ?? [0.5, 0.5, 0.45], other = map.leaves?.length ? map.leaves[n % map.leaves.length] : map.wall ?? ground, mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t), k = 0.84 + (n % 3) * 0.06;
  const body = mix(ground, other, 0.18 + (n % 4) * 0.08).map((v) => v * k), marks = mix(other, ground, 0.2).map((v) => v * 0.7), { tattoo, ink, spot, build = 0 } = from ?? {};
  return { body: hex(body), belly: hex(mix(ground, [0.8, 0.78, 0.7], 0.25).map((v) => v * 0.82)), marks: hex(marks), fins: hex(mix(body, marks, 0.5)), eyes: '#d8d4c4', pattern: 22, build, gear: 0, ...(tattoo ? { tattoo, ink, spot } : {}) };
}
/** Something nobody has picked before. */
export function randomSkin(random = Math.random) {
  const hue = (h, s, l) => { const f = (n) => { const k = (n + h * 12) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
  const h = random(), away = [0.08, 0.33, 0.5, 0.6][Math.floor(random() * 4)], dark = random() < 0.35;
  return { body: hue(h, 0.6 + random() * 0.4, dark ? 0.24 : 0.5 + random() * 0.18), belly: hue((h + away / 2) % 1, 0.7, 0.85), marks: hue((h + away) % 1, 0.8, dark ? 0.62 : 0.2 + random() * 0.6), fins: hue((h + away * 0.7) % 1, 0.8, 0.45), eyes: random() < 0.6 ? '#ffffff' : hue(random(), 0.9, 0.75), pattern: Math.floor(random() * FREE), build: Math.floor(random() * BUILDS.length), gear: 0 };
}
