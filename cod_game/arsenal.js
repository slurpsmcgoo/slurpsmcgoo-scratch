// What the Six carry: modern guns with things to put on them, and four kinds of grenade. For Cod Team Six (six.js), and for any other
// match whose loadouts are modern (`kits` in rules.js). A loadout is six small numbers, [primary, what is on it, sidearm, what is on that, one grenade, the other], so that it
// travels as it is. Two more say what either gun wears, which is only for looks. Whatever a gun does follows from it, the same on every device. Pure. Lists only grow at the end.

/** What it is d metres off. */
const slope = (d, [near, far, up, down]) => up + (down - up) * Math.max(0, Math.min(1, (d - near) / (far - near)));
/** kind: which family. clip: how many in one, spare: how many more, every: seconds between shots, load: to change it, speed: metres a second.
 *  hurt: [metres at which it begins to fall, metres at which it is done falling, up close, far off], where a Codsket coat stands 2.5 (six.js), and anybody else 5 (`bite` in sim.js makes up for some of it).
 *  hip and aim: how far it may stray, in radians, and climb: how much more for each shot of a burst. kick: how it jumps. pellets: a shotgun's.
 *  look: how it is drawn (`modernGun` in props.js). */
export const ARMS = [
  { name: 'MP Cod5', says: 'Steady, quick to turn, and easy to hold down', kind: 'smg', clip: 30, spare: 6, every: 0.075, load: 2, speed: 400, hurt: [14, 40, 0.62, 0.36], hip: 0.036, aim: 0.012, climb: 0.0022, kick: 0.7 },
  { name: 'Codtor .45', says: 'Empties itself in a second and a quarter. Be close', kind: 'smg', clip: 25, spare: 7, every: 0.05, load: 1.8, speed: 285, hurt: [10, 28, 0.64, 0.3], hip: 0.036, aim: 0.013, climb: 0.0018, kick: 0.6 },
  { name: 'M4 Codbine', says: 'Good at everything, best at nothing', kind: 'rifle', clip: 30, spare: 5, every: 0.082, load: 2.2, speed: 880, hurt: [35, 85, 0.7, 0.52], hip: 0.05, aim: 0.007, climb: 0.0027, kick: 0.9 },
  { name: 'AK Cod7', says: 'Three hits instead of four, if you can hold it down', kind: 'rifle', clip: 30, spare: 5, every: 0.1, load: 2.5, speed: 715, hurt: [30, 75, 0.9, 0.64], hip: 0.056, aim: 0.009, climb: 0.0038, kick: 1.4 },
  { name: 'SCARcod-H', says: 'Two hits, near or far. Twenty in the clip, so count', kind: 'rifle', clip: 20, spare: 5, every: 0.105, load: 2.6, speed: 780, hurt: [45, 110, 1.25, 1.25], hip: 0.066, aim: 0.007, climb: 0.0075, kick: 1.9 },
  { name: 'Mk 14 Codder', says: 'Two hits as fast as you can pull the trigger', kind: 'dmr', clip: 20, spare: 4, every: 0.29, load: 2.6, speed: 850, hurt: [80, 160, 1.9, 1.5], hip: 0.085, aim: 0.0025, climb: 0.006, kick: 2.4 },
  { name: 'SR-2Cod5', says: 'One hit, one cod, as far as you can see', kind: 'dmr', clip: 10, spare: 5, every: 0.38, load: 2.8, speed: 790, hurt: [90, 170, 2.6, 2], hip: 0.11, aim: 0.0012, climb: 0.01, kick: 3.2 },
  { name: 'Codington 870', says: 'A pump, nine pellets, and nobody left in the doorway', kind: 'shotgun', clip: 7, spare: 5, every: 0.8, load: 3, speed: 400, pellets: 9, hurt: [8, 26, 0.67, 0.12], hip: 0.07, aim: 0.045, climb: 0, kick: 3.6 },
  { name: 'Codnelli M4', says: 'Loads itself. Weaker than the pump, and three times as fast', kind: 'shotgun', clip: 6, spare: 6, every: 0.27, load: 2.8, speed: 400, pellets: 8, hurt: [7, 24, 0.53, 0.1], hip: 0.075, aim: 0.05, climb: 0.004, kick: 2.8 },
  { name: 'Codlock 17', says: 'Seventeen in the clip, and light', kind: 'pistol', clip: 17, spare: 4, every: 0.12, load: 1.4, speed: 375, hurt: [14, 40, 0.9, 0.5], hip: 0.03, aim: 0.01, climb: 0.003, kick: 1 },
  { name: 'Codt 1911', says: 'Eight fat slow ones, which a silencer hardly weakens', kind: 'pistol', clip: 8, spare: 6, every: 0.17, load: 1.4, speed: 255, hurt: [16, 38, 1.3, 0.85], hip: 0.034, aim: 0.009, climb: 0.005, kick: 1.6 },
  { name: 'Codetta 93', says: 'A pistol that thinks it is a machine gun', kind: 'pistol', clip: 20, spare: 5, every: 0.055, load: 1.6, speed: 375, hurt: [10, 28, 0.6, 0.32], hip: 0.04, aim: 0.016, climb: 0.005, kick: 0.9 },
  { name: 'Desert Codgle', says: 'A hand cannon. Two hits, seven tries, and sore fins', kind: 'pistol', clip: 7, spare: 5, every: 0.42, load: 1.8, speed: 470, hurt: [18, 45, 1.9, 1.25], hip: 0.055, aim: 0.007, climb: 0.02, kick: 3, noise: 'cannon' },
  { name: 'Cod90', says: 'Fifty in the clip, lying on top of it. Never seems to end', kind: 'smg', clip: 50, spare: 4, every: 0.067, load: 2.7, speed: 715, hurt: [14, 36, 0.58, 0.36], hip: 0.035, aim: 0.012, climb: 0.002, kick: 0.6 },
  { name: 'M2Cod9', says: 'A belt of a hundred. Lie in wait, and nobody crosses', kind: 'lmg', clip: 100, spare: 2, every: 0.075, load: 5.2, speed: 915, hurt: [40, 100, 0.68, 0.54], hip: 0.075, aim: 0.0105, climb: 0.0024, kick: 1, belt: true },
  { name: 'PKCod', says: 'Slower, and every one hurts. A belt of seventy-five', kind: 'lmg', clip: 75, spare: 2, every: 0.096, load: 5.6, speed: 825, hurt: [45, 110, 0.88, 0.7], hip: 0.09, aim: 0.011, climb: 0.0034, kick: 1.5, belt: true },
  { name: 'RPCod', says: 'Half a rifle, half a machine gun. Forty-five, and a clip to change', kind: 'lmg', clip: 45, spare: 4, every: 0.092, load: 3.1, speed: 745, hurt: [35, 90, 0.84, 0.64], hip: 0.066, aim: 0.0085, climb: 0.0036, kick: 1.3 },
  { name: 'Codington 700', says: 'A bolt to work after every shot. One hit is enough, so take your time', kind: 'sniper', clip: 5, spare: 6, every: 1.1, load: 2.8, speed: 900, hurt: [150, 250, 4, 3.8], hip: 0.15, aim: 0.0012, climb: 0, kick: 3.6, bolt: true },
  { name: 'AWCod', says: 'Slower than the other bolt, and goes through a cod shield as well as the cod', kind: 'sniper', clip: 5, spare: 5, every: 1.45, load: 3.2, speed: 940, hurt: [200, 300, 7, 7], hip: 0.17, aim: 0.0007, climb: 0, kick: 4.4, bolt: true },
  { name: 'Codrett .50', says: 'Goes through walls, and whoever is behind them. You can hardly swim with it, and it kicks like a horse mackerel', kind: 'sniper', clip: 8, spare: 3, every: 0.95, load: 4, speed: 850, hurt: [200, 300, 7, 7], hip: 0.22, aim: 0.0012, climb: 0.012, kick: 6.5, pierce: true, weight: 0.66 },
  { name: 'Cod Garand', says: 'Eight hard ones, and a ping when they are gone', kind: 'dmr', old: true, clip: 8, spare: 7, every: 0.21, load: 1.8, speed: 850, hurt: [45, 120, 1.5, 1.15], hip: 0.07, aim: 0.0045, climb: 0.008, kick: 2.2, noise: 'garand' },
  { name: 'Tommy cod', says: 'Heavy, slow to change, and it hits like a door', kind: 'smg', old: true, clip: 30, spare: 5, every: 0.086, load: 2.6, speed: 285, hurt: [12, 34, 0.76, 0.38], hip: 0.042, aim: 0.0145, climb: 0.0028, kick: 0.9, noise: 'tommy' },
  { name: 'Codabiner 98', says: 'A bolt and five. One hit close by, two from further off', kind: 'sniper', old: true, clip: 5, spare: 7, every: 1.2, load: 2.7, speed: 760, hurt: [60, 140, 3.9, 3], hip: 0.12, aim: 0.0016, climb: 0, kick: 3.2, bolt: true, noise: 'karbine' },
  { name: 'MP Cod 40', says: 'Slow and steady. Easier to hold on somebody than anything new', kind: 'smg', old: true, clip: 32, spare: 5, every: 0.118, load: 2.2, speed: 380, hurt: [15, 40, 0.8, 0.5], hip: 0.032, aim: 0.0105, climb: 0.0018, kick: 0.7, noise: 'mp' },
  { name: 'Codsket', says: 'One ball, which is the end of anybody, and then nine seconds of loading. Slap with the codonet on it meanwhile. It was the best there was in 1815', kind: 'sniper', old: true, clip: 1, spare: 24, every: 0.5, load: 9, speed: 450, hurt: [300, 400, 12, 12], hip: 0.055, aim: 0.012, climb: 0, kick: 3.8, noise: 'musket', stab: true },
  { name: 'Codvolver', says: 'Six in the wheel, two to do the job. Do you feel plucky, cod?', kind: 'pistol', wheel: true, clip: 6, spare: 6, every: 0.36, load: 2.5, speed: 430, hurt: [26, 60, 2.3, 1.5], hip: 0.045, aim: 0.0045, climb: 0.009, kick: 2.6, noise: 'cannon' },
  { name: 'RPG-Cod7', says: 'One rocket, a lot of smoke, and no doubt about where it came from. Follows a cod copter', kind: 'rocket', clip: 1, spare: 5, every: 0.95, load: 3.2, speed: 34, hurt: [60, 100, 5, 5], hip: 0.03, aim: 0.008, climb: 0, kick: 3.4 },
  { name: 'Carl Codstaf', says: 'Faster and straighter, and longer to fill. Like swimming with a drainpipe. Follows a cod copter', kind: 'rocket', clip: 1, spare: 4, every: 0.95, load: 4.4, speed: 56, hurt: [90, 160, 5, 5], hip: 0.045, aim: 0.003, climb: 0, kick: 4.6, weight: 0.8 },
];
/** Does it keep firing while the trigger is held? The others fire once for each pull. */
export const holds = (i) => ['smg', 'rifle', 'lmg'].includes(ARMS[i]?.kind) || ARMS[i]?.kind === 'pistol' && ARMS[i].every < 0.1;
/** How it fires, in words. */
export const actionOf = (i) => (holds(i) ? 'Automatic' : ARMS[i].bolt ? 'Bolt action' : ARMS[i].clip === 1 ? 'Single shot' : ARMS[i].kind === 'shotgun' && ARMS[i].every > 0.6 ? 'Pump action' : 'Semi-automatic');
export const KINDS_OF = { smg: 'Submachine cod', rifle: 'Assault cod', dmr: 'Marksman cod', sniper: 'Sniper cod', shotgun: 'Shotcod', lmg: 'Machine cod', rocket: 'Rocket cod', old: 'Old cod', pistol: 'Pistol' };
/** How fast somebody swims with one in hand, next to anybody else, and how much steadier it is down the sights for somebody who keeps still. */
export const WEIGHT = { lmg: 0.86, dmr: 0.95, sniper: 0.9, rocket: 0.9 }, STILL = { lmg: 0.45 };
/** The family it is shown with. */
export const familyOf = (i) => (ARMS[i].old ? 'old' : ARMS[i].kind);
/** Which guns go in which hand. */
export const PRIMARY = ARMS.map((_, i) => i).filter((i) => ARMS[i].kind !== 'pistol').sort((p, q) => Object.keys(KINDS_OF).indexOf(familyOf(p)) - Object.keys(KINDS_OF).indexOf(familyOf(q)) || p - q), SIDEARM = ARMS.map((_, i) => i).filter((i) => ARMS[i].kind === 'pistol');

/** What can be put on: a muzzle, an optic, and something under the barrel. Each has a price. */
export const MUZZLES = [{ name: 'Bare gills', what: 'Nothing', says: 'Loud, full range' }, { name: 'Hushcod', what: 'Silencer', says: 'A cough instead of a bang, and hardly a flash. Less damage at long range' }];
export const OPTICS = [{ name: 'Fish eyes', what: 'Iron sights', says: 'Nothing in the way' }, { name: 'Red codeye', what: 'Red dot', says: 'A little zoom, and steadier when you aim' }, { name: 'Codscope', what: '4× scope', says: '4× zoom and steadiest when you aim. Slower to raise, and worse from the hip' }, { name: 'Night codeye', what: 'Night vision, 4×', says: 'Everything as clear as day, in green, and nobody can tell. But only through the scope' }];
export const RAILS = [{ name: 'Clean belly', what: 'Nothing', says: 'Nothing fitted' }, { name: 'Cod liver laser', what: 'Laser', says: 'Much more accurate from the hip. Guards see it from further off' }, { name: 'Lanterncod', what: 'Flashlight', says: 'Lights the way and dazzles people, but gives you away. Always on in Lights Out' }];
/** What can be loaded. Shotguns have two of their own, in the places of the first two. bore: how much likelier it goes through a wall. */
export const AMMO = [{ name: 'Fresh cod', what: 'Normal', says: 'No special effect' }, { name: 'Cod piercing', what: 'Armour piercing', says: 'Goes through thin walls more often. A little less damage' },
  { name: 'Hollow cod', what: 'Hollow point', says: 'More damage up close, much less at range. Never goes through walls' }, { name: 'Glow-worm', what: 'Tracer', says: 'Glowing bullets. More accurate from the hip, but everyone sees where you are' }];
export const SHOT = [{ name: 'Cod roe', what: 'Buckshot', says: 'Lots of small pellets' }, { name: 'One big egg', what: 'Slug', says: 'A single heavy one: no cloud, but it reaches as far as a rifle. Aim' }];
/** What a rocket launcher can be loaded with, in the same places. wide: how far it reaches, hole: how much of a wall it takes, tank: what it does to a codvee or a tank, next to an ordinary rocket,
 *  fast: how quick it flies, bust: seconds from going through the first wall it meets to going off. */
export const HEADS = [{ name: 'High-explocod', what: 'High explosive', wide: 1, hole: 1, tank: 1, fast: 1, says: 'A bit of everything: cod, walls, and things with wheels' },
  { name: 'Cod piercing', what: 'Armour piercing', wide: 0.55, hole: 0.55, tank: 1.9, fast: 1.3, says: 'Nearly twice as much to tanks and codvees, and quicker to get there. Hardly any blast, so hit what you aim at' },
  { name: 'Scrambled eggs', what: 'Fragmentation', wide: 1.45, hole: 0.35, tank: 0.3, fast: 1, says: 'Reaches the furthest. Any wall will stop it, and a tank won’t notice' },
  { name: 'Knock, knock', what: 'Bunker buster', wide: 1.15, hole: 1.7, tank: 0.8, fast: 0.9, bust: 0.5, says: 'Goes through the first wall it meets, and off half a second later. Nobody asks who’s there' }];
/** The warhead of a shot, or undefined if it isn't one from a launcher. */
export const headOf = (s) => (s.rocket && s.arm !== undefined ? HEADS[byCode(s.arm).head] : undefined);
/** The grenades, and what else goes in a pouch. many: how many of each. mine: set down. stick: stays where it lands until you set it off. */
export const NADES = [
  { name: 'Frag roe', what: 'Frag', many: 2, says: 'Bursts into a thousand sharp little eggs. Reaches furthest, but walls stop it' },
  { name: 'High-explocod', what: 'High explosive', many: 2, says: 'Smaller, and goes through walls by removing them. Two of them do for a big gun' },
  { name: 'White phosphocod', what: 'White phosphorus', many: 2, says: 'Burning smoke for 8 seconds' },
  { name: 'Smoked cod', what: 'Smoke', many: 3, says: 'Blocks the view for 15 seconds' },
  { name: 'Codmore', what: 'Claymore', many: 2, mine: true, says: 'Goes off when somebody passes in front. Place it facing them' },
  { name: 'Bouncing codty', what: 'Bouncing mine', many: 2, mine: true, says: 'Hops up and explodes when somebody is near. Slide to dodge it' },
  { name: 'Flash in the pan', what: 'Flashbang', many: 3, says: 'Blinds whoever is looking, for up to four seconds. You as well, so turn away' },
  { name: 'Tellercod', what: 'Anti-vehicle mine', many: 2, mine: true, says: 'Cod swim right over it. Anything with an engine does not' },
  { name: 'C-Cod', what: 'Sticky charge', many: 3, stick: true, says: 'Sticks to whatever it lands on: a wall, a tank, a cod. They all go off when you press the detonator' },
  { name: 'Codotov tail', what: 'Fire bottle', many: 2, says: 'Sets the floor on fire for 7 seconds' },
  { name: 'Stickleback', what: 'Sticky grenade', many: 2, stick: true, says: 'Clings to whatever it touches, cod included. Two seconds later neither of them is there' },
];
export const FRAG = 0, BLAST = 1, PHOSPHOR = 2, SMOKE = 3, CODMORE = 4, HOPPER = 5, FLASH = 6, TELLER = 7, CHARGE = 8, CODOTOV = 9, CLINGER = 10, DUST = 99, SOOT = 98; // the last is what a heavy shell leaves: not to be carried

const muzzleOf = (m) => m & 1, opticOf = (m) => (m >> 1) & 3, railOf = (m) => (m >> 3) & 3, ammoOf = (m) => (m >> 5) & 3;
export const parts = (m) => [muzzleOf(m), opticOf(m), railOf(m), ammoOf(m)];
export const fitted = (muzzle, optic, rail, ammo = 0) => muzzle + optic * 2 + rail * 8 + ammo * 32;
const PARTS = 128; // how many ways there are to fit one out
/** What goes on this gun, as numbers: [muzzles, optics, rails, ammunition]. No scope on a shotgun or a pistol, and hardly anything on an old one. */
export const fits = (i) => { const a = ARMS[i], short = ['shotgun', 'pistol'].includes(a.kind); if (a.kind === 'rocket') return [[0], [0], [0], [0, 1, 2, 3]]; return [a.wheel ? [0] : [0, 1], short ? [0, 1] : [0, 1, 2, 3], [0, 1, 2], a.pierce ? [0] : a.kind === 'shotgun' ? [0, 1] : [0, 1, 2, 3]]; }; // a silencer does nothing for a revolver: it leaks at the wheel
/** Parts that this gun can have, from any. */
export const cleanParts = (i, m) => (Number.isInteger(m) && m >= 0 && m < PARTS ? fitted(...parts(m).map((n, k) => (fits(i)[k].includes(n) ? n : 0))) : 0);
export const USUAL = [2, fitted(1, 1, 0), 9, fitted(1, 0, 0), FRAG, SMOKE];
/** A loadout from one that isn't to be trusted. */
export function cleanLoadout(v) {
  const a = Array.isArray(v) ? v : [], p = PRIMARY.includes(a[0]) ? a[0] : USUAL[0], s = SIDEARM.includes(a[2]) ? a[2] : USUAL[2], nade = (n, or) => (NADES[n] ? n : or);
  return [p, cleanParts(p, PRIMARY.includes(a[0]) ? a[1] : USUAL[1]), s, cleanParts(s, SIDEARM.includes(a[2]) ? a[3] : USUAL[3]), nade(a[4], USUAL[4]), nade(a[5], USUAL[5]), ...[a[6], a[7]].map((w) => (Number.isInteger(w) && WRAPS[w] ? w : 0))];
}
/** The favourites somebody has kept: always FAVOURITES places, each a loadout or null. */
export const FAVOURITES = 5;
export const cleanFavourites = (v) => Array.from({ length: FAVOURITES }, (_, i) => (Array.isArray(v) && Array.isArray(v[i]) ? cleanLoadout(v[i]) : null));
// ---------- skins ----------
const wrap = (name, at, body, belly, marks, fins, pattern, glow = 0) => ({ name, at, glow, skin: { body, belly, marks, fins, eyes: '#ffffff', pattern, build: 0, gear: 0 } });
/** What a gun can wear, and how many it takes with that gun. The fifth is the gun's own: see OWN. Patterns are those of skin.js. */
export const WRAPS = [{ name: 'As it came', at: 0 },
  wrap('Kelp camo', 10, '#4b5d36', '#7d8a55', '#2b3821', '#39482a', 22), wrap('Tiger cod', 25, '#d9822b', '#f3d9a6', '#20150d', '#9c5718', 2), wrap('Carbon scales', 50, '#23262c', '#3a3f48', '#0f1114', '#16181c', 7),
  { name: '', at: 75 },
  wrap('Koi', 100, '#f4eee6', '#ffffff', '#e2452d', '#e8b9a8', 6), wrap('Frostbite', 150, '#8fd3f2', '#eafaff', '#ffffff', '#5aa8dc', 17, 0.08), wrap('Magma', 250, '#26100c', '#4a160b', '#ff7a1a', '#ff4a10', 18, 0.12),
  wrap('Neon', 400, '#0b0f24', '#101a3a', '#22f0ff', '#ff2fd0', 16, 0.12), wrap('Solid gold', 600, '#f2b92a', '#ffe9a0', '#c48a10', '#ffcf3a', 7, 0.14), wrap('Codsmos', 1000, '#1a0f4a', '#3a1f8a', '#ffd75a', '#b07cff', 21, 0.16),
  wrap('Phantom', 1500, '#9fd8ff', '#e8f8ff', '#5a7aff', '#7ab8ff', 19, 0.12), wrap('Dragon', 2500, '#5a0f1a', '#a8201c', '#ffc23c', '#d4581a', 20, 0.14)];
/** Each gun's own, in the order of ARMS. */
export const OWN = [
  wrap('Embassy night', 75, '#1c2a44', '#39507e', '#d8c27a', '#121b2e', 3), wrap('Wind-up fish', 75, '#e6d13c', '#fff6b8', '#2d2d33', '#3a8fd9', 8), wrap('Stars and scales', 75, '#2f4f9e', '#f2f2f2', '#d8313b', '#d8313b', 24), wrap('Red October', 75, '#a3201f', '#e7c06a', '#f0c23a', '#6e1413', 24),
  wrap('Desert flatfish', 75, '#c9a871', '#ead9b4', '#8c6d43', '#a88757', 22), wrap('Old oak', 75, '#7a4a26', '#b98452', '#4b2a14', '#5c351a', 3), wrap('Ice fisher', 75, '#dfe9ee', '#ffffff', '#9fb6c4', '#b9ccd6', 22), wrap('Duck season', 75, '#6d5a34', '#a08d5c', '#33401f', '#4a5a2c', 5),
  wrap('Hazard tape', 75, '#f0c320', '#fff0a8', '#17171a', '#17171a', 3), wrap('Bubblegum', 75, '#ff86c4', '#ffe3f2', '#ffffff', '#ff5fae', 5), wrap('Pearl and nickel', 75, '#dfe3ea', '#ffffff', '#aeb6c4', '#c7cedb', 7), wrap('Miami tide', 75, '#19c7c0', '#ffd6ec', '#ff5fae', '#ff5fae', 9),
  wrap('Pharaoh', 75, '#1f5fae', '#f2c33a', '#f2c33a', '#d99a12', 3), wrap('Goldfish bowl', 75, '#ff9a3c', '#d8f4ff', '#ffffff', '#7fd4f2', 5), wrap('Sandstorm', 75, '#b8925a', '#dcc394', '#7c5c34', '#94713f', 23), wrap('Iron curtain', 75, '#4d5a52', '#8b978c', '#c0392b', '#38433c', 23), wrap('Shark mouth', 75, '#5d6e7c', '#f1f1f1', '#d8313b', '#3f4c58', 2),
  wrap('Deer season', 75, '#6b4a2c', '#a87f4f', '#33421f', '#4a3018', 22), wrap('Arctic char', 75, '#e9f1f5', '#ffffff', '#c9563f', '#b7cbd8', 5), wrap('Fifty shades of cod', 75, '#6f7680', '#a4abb5', '#3c4148', '#555b64', 23),
  wrap('Ration box', 75, '#6a6b42', '#a8a777', '#e8e4c8', '#4c4d2e', 3), wrap('Pinstripe', 75, '#23242c', '#3b3d49', '#d8d8de', '#16171d', 23), wrap('Winter wood', 75, '#e4e6e2', '#ffffff', '#8b6a48', '#b9bdb6', 22), wrap('Field grey', 75, '#6d7468', '#9aa192', '#3a3f36', '#535a4e', 5), wrap('Grand Old Cod', 75, '#a3221f', '#f3efe2', '#f0d060', '#7c1715', 23),
  wrap('Sheriff cod', 75, '#5b3a22', '#d9b36a', '#d9b36a', '#3d2615', 24),
  wrap('Village fete', 75, '#3f6d3a', '#e8d9a0', '#d8313b', '#2c4d29', 5), wrap('Flat-pack', 75, '#1f5fae', '#f2c33a', '#f2c33a', '#174a88', 3)
];
/** Wrap w on gun i, or null for none. */
export const wrapOf = (i, w) => (!w || !WRAPS[w] ? null : WRAPS[w].skin ? WRAPS[w] : OWN[i] ?? null);
/** Which of them somebody has with so many. */
export const wrapped = (w, kills) => !!WRAPS[w] && WRAPS[w].at <= kills;

/** What the bots bring, by seat: somebody for every distance, all silenced. */
export const CREW = [
  { name: 'Pointman', lo: [0, fitted(1, 1, 1), 9, 1, FRAG, SMOKE] }, { name: 'Rifleman', lo: [2, fitted(1, 1, 0), 9, 1, BLAST, SMOKE] }, { name: 'Marksman', lo: [6, fitted(1, 2, 0), 10, 1, FRAG, SMOKE] },
  { name: 'Demolitions', lo: [3, fitted(1, 1, 0), 9, 1, BLAST, PHOSPHOR] }, { name: 'Breacher', lo: [7, fitted(1, 1, 1), 11, 1, BLAST, FRAG] }, { name: 'Overwatch', lo: [5, fitted(1, 2, 0), 10, 1, PHOSPHOR, SMOKE] },
];

/** What bots bring where everybody picks: with every kind of gun among them, and somebody with mines. HIDDEN: where they lie in the weed, with more to reach across it. Primary, its parts, sidearm, its parts, and what to throw or lay. */
const OWNED = [
  [2, fitted(1, 1, 0), 9, 1, FRAG, SMOKE], [13, fitted(1, 1, 1), 9, 1, FRAG, CODMORE], [3, fitted(1, 1, 0), 10, 1, BLAST, CLINGER], [14, fitted(0, 1, 0), 9, 1, CODMORE, FRAG], [7, fitted(0, 1, 1), 11, 1, HOPPER, BLAST], [17, fitted(1, 2, 0), 10, 1, HOPPER, SMOKE],
  [4, fitted(1, 1, 0), 9, 1, FRAG, PHOSPHOR], [0, fitted(1, 1, 1), 12, 0, FRAG, HOPPER], [16, fitted(0, 1, 0), 9, 1, BLAST, FRAG], [6, fitted(1, 2, 0), 10, 1, CODMORE, SMOKE], [8, fitted(0, 1, 1), 11, 1, FRAG, BLAST], [1, fitted(1, 1, 1), 9, 1, BLAST, HOPPER], [15, fitted(0, 1, 0), 10, 1, FRAG, CODMORE],
  [26, fitted(0, 0, 0, 0), 9, 1, FRAG, SMOKE], [27, fitted(0, 0, 0, 2), 11, 1, SMOKE, FRAG], [26, fitted(0, 0, 0, 3), 9, 0, BLAST, FLASH],
  [20, fitted(0, 0, 0), 10, 0, FRAG, CODOTOV], [2, fitted(0, 1, 0, 3), 9, 0, FLASH, FRAG], [21, fitted(0, 0, 0, 2), 12, 0, CODOTOV, FRAG], [22, fitted(0, 2, 0), 10, 0, FRAG, HOPPER], [7, fitted(0, 1, 0, 1), 9, 0, FLASH, CLINGER], [3, fitted(0, 1, 0, 1), 9, 0, CODOTOV, FLASH],
];
const HIDDEN = [
  [17, fitted(1, 2, 0), 10, 1, CODMORE, SMOKE], [2, fitted(1, 2, 0), 9, 1, FRAG, SMOKE], [6, fitted(1, 2, 0), 10, 1, HOPPER, FRAG], [15, fitted(1, 1, 0), 9, 1, BLAST, FRAG], [5, fitted(1, 2, 0), 9, 1, HOPPER, SMOKE],
  [18, fitted(1, 2, 0), 11, 1, CODMORE, FRAG], [13, fitted(1, 1, 0), 9, 1, FRAG, HOPPER], [4, fitted(1, 1, 0), 10, 1, FRAG, PHOSPHOR], [19, fitted(0, 2, 0), 9, 1, FRAG, SMOKE], [16, fitted(1, 1, 0), 9, 1, FRAG, HOPPER], [3, fitted(1, 1, 0), 10, 1, BLAST, FRAG],
];
/** Those of bot number id: the same on either side, whose numbers take turns. */
export const botTackle = (id, hidden) => { const all = hidden ? HIDDEN : OWNED; return [...all[((id >> 1) * (hidden ? 5 : 7)) % all.length]]; };

const SLUG = { 7: [22, 70, 4.1, 2], 8: [18, 55, 2.9, 1.3] }; // what one big one does, out of either shotgun
const made = new Map();
/** Everything about a gun with those things on it. code: gun and parts in one number, which is what a shot carries. */
export function gunWith(i, m) {
  const code = i * PARTS + m;
  if (made.has(code)) return made.get(code);
  const a = ARMS[i], [muzzle, optic, rail, ammo] = parts(m), slug = a.kind === 'shotgun' && ammo === 1, load = ['shotgun', 'rocket'].includes(a.kind) ? 0 : ammo, base = slug ? SLUG[i] : a.hurt, [far, hard, weak] = [[1, 1, 1], [1, 0.85, 0.85], [0.6, 1.2, 0.8], [1, 1, 1]][load], heavy = a.speed < 300; // what is slower than sound already loses little
  const k = muzzle ? (heavy ? 0.95 : 0.8) : 1;
  const out = { ...a, i, m, code, how: a.kind, quiet: !!muzzle && !a.pierce, capped: !!muzzle, kick: a.kick * (muzzle && a.pierce ? 0.75 : 1), optic, laser: rail === 1, light: rail === 2,
    ammo, ...(a.kind === 'rocket' ? { head: ammo } : {}), pierces: load === 1, soft: load === 2, glows: load === 3, ...(slug ? { pellets: undefined, slug: true } : {}), hurt: [base[0] * k * far, base[1] * k * far, base[2] * hard, base[3] * weak * (muzzle ? (heavy ? 0.97 : 0.88) : 1)], speed: a.speed * (muzzle ? 0.9 : 1) * (a.kind === 'rocket' ? HEADS[ammo].fast : 1),
    hip: a.hip * (rail === 1 ? 0.5 : 1) * (load === 3 ? 0.67 : 1) * (optic > 1 ? 1.25 : 1), aim: (slug ? 0.008 : a.aim) * [1, 0.6, 0.35, 0.4][optic], climb: a.climb * (muzzle ? 0.88 : 1),
    nv: optic === 3, zoom: [0.3, 0.42, 0.76, 0.76][optic], raise: [14, 13, 6.5, 6][optic] * (a.kind === 'lmg' ? 0.55 : a.pierce ? 0.6 : 1), weight: a.weight ?? WEIGHT[a.kind] ?? 1, still: STILL[a.kind] ?? 1 }; // how much of the view aiming takes away, and how quickly it comes up
  made.set(code, out);
  return out;
}
export const isGun = (code) => Number.isInteger(code) && code >= 0 && code < ARMS.length * PARTS && cleanParts(Math.floor(code / PARTS), code % PARTS) === code % PARTS;
export const byCode = (code) => gunWith(Math.floor(code / PARTS), code % PARTS);
/** How hard one hits, d metres off. */
export const hurtAt = (gun, d) => slope(d, gun.hurt);
/** Weapon numbers of the two hands, in WEAPONS (sim.js). */
export const PRIME = 15, SIDE = 16;
/** The gun in a cod's hand, or null if it is one of the others. */
export const gunOf = (e, w = e.w) => (!e.lo || w < PRIME || w > SIDE ? null : gunWith(e.lo[(w - PRIME) * 2], e.lo[(w - PRIME) * 2 + 1]));
/** What somebody has of everything with this loadout. */
export const stock = (lo) => ({ prime: ARMS[lo[0]].clip * (1 + ARMS[lo[0]].spare), sidearm: ARMS[lo[2]].clip * (1 + ARMS[lo[2]].spare), nades: NADES[lo[4]].many, nades2: NADES[lo[5]].many });
/** Out of 100, for the bars in the menu: what it does to a coat each second, how far that lasts, how steady it is down the sights and from the hip, and how hard it is to hear. */
export function bars(gun) {
  const each = gun.hurt[2] * (gun.pellets ?? 1), pct = (v) => Math.round(Math.max(4, Math.min(100, v)));
  return [['Damage', pct((each / 5) * 100 + 8)], ['Fire rate', pct((1 / gun.every) * 5)], ['Range', pct(((gun.hurt[0] + gun.hurt[1]) / 2 / 130) * 100)], ['Accuracy', pct(100 - (gun.aim + gun.climb * 4) * 1500)], ['From the hip', pct(100 - gun.hip * 850)], ['Quiet', gun.quiet ? 95 : 6]];
}

// ---------- what a grenade leaves behind ----------
export const LASTS = { [SMOKE]: 15, [PHOSPHOR]: 8, [DUST]: 16, [SOOT]: 11, [CODOTOV]: 7 }, WIDTH = { [SMOKE]: 5.2, [PHOSPHOR]: 3.4, [CODOTOV]: 3.2, [DUST]: 5.4, [SOOT]: 2.8 };
/** How big a cloud is now: it swells for a second or so, and thins at the end. */
export const cloudSize = (c, t) => { const age = t - c.t, all = LASTS[c.kind]; return age < 0 || age > all ? 0 : WIDTH[c.kind] * Math.min(1, 0.25 + age * 0.6) * Math.min(1, (all - age) / 2 + 0.3); };
/** How it goes, to look at: [how wide it is, how much of its last three seconds is left, 1 to 0]. It keeps its width to the end, and fades. */
export const cloudLook = (c, t) => { const age = t - c.t, all = LASTS[c.kind]; return age < 0 || age > all ? [0, 0] : [WIDTH[c.kind] * Math.min(1, 0.25 + age * 0.6), Math.min(1, (all - age) / 3)]; };
/** Is there smoke between two places? */
export function smoked(clouds, t, a, b) {
  for (const c of clouds) {
    if (c.kind === PHOSPHOR || c.kind === CODOTOV) continue; // thin enough to see through
    const r = cloudSize(c, t) * 0.85;
    if (!r) continue;
    const d = [b.x - a.x, b.y - a.y, b.z - a.z], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1, k = Math.max(0, Math.min(1, ((c.x - a.x) * d[0] + (c.y - a.y) * d[1] + (c.z - a.z) * d[2]) / l));
    if (Math.hypot(a.x + d[0] * k - c.x, (a.y + d[1] * k - c.y) * 0.8, a.z + d[2] * k - c.z) < r) return true;
  }
  return false;
}
