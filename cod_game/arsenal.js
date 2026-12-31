// What the Six carry: modern guns with things to put on them, and four kinds of grenade. For Cod Team Six (six.js), and for any other
// match whose loadouts are modern (`kits` in rules.js). A loadout is six small numbers, [primary, what is on it, sidearm, what is on that, one grenade, the other], so that it
// travels as it is. Whatever a gun does follows from it, the same on every device. Pure. Lists only grow at the end.

/** What it is d metres off. */
const slope = (d, [near, far, up, down]) => up + (down - up) * Math.max(0, Math.min(1, (d - near) / (far - near)));
/** kind: which family. clip: how many in one, spare: how many more, every: seconds between shots, load: to change it, speed: metres a second.
 *  hurt: [metres at which it begins to fall, metres at which it is done falling, up close, far off], where a Codsket coat stands 2.5 (six.js), and anybody else 5 (`bite` in sim.js makes up for some of it).
 *  hip and aim: how far it may stray, in radians, and climb: how much more for each shot of a burst. kick: how it jumps. pellets: a shotgun's.
 *  look: how it is drawn (`modernGun` in props.js). */
export const ARMS = [
  { name: 'MP Cod5', says: 'Steady, quick to turn, and easy to hold down', kind: 'smg', clip: 30, spare: 6, every: 0.075, load: 2, speed: 400, hurt: [14, 40, 0.62, 0.36], hip: 0.036, aim: 0.012, climb: 0.0022, kick: 0.7 },
  { name: 'Codtor .45', says: 'Empties itself in a second and a quarter. Be close', kind: 'smg', clip: 25, spare: 7, every: 0.05, load: 1.8, speed: 285, hurt: [9, 26, 0.58, 0.26], hip: 0.04, aim: 0.015, climb: 0.0018, kick: 0.6 },
  { name: 'M4 Codbine', says: 'Good at everything, best at nothing', kind: 'rifle', clip: 30, spare: 5, every: 0.082, load: 2.2, speed: 880, hurt: [35, 85, 0.7, 0.52], hip: 0.05, aim: 0.007, climb: 0.0027, kick: 0.9 },
  { name: 'AK Cod7', says: 'Three hits instead of four, if you can hold it down', kind: 'rifle', clip: 30, spare: 5, every: 0.1, load: 2.5, speed: 715, hurt: [30, 75, 0.9, 0.64], hip: 0.056, aim: 0.01, climb: 0.0046, kick: 1.4 },
  { name: 'SCARcod-H', says: 'Two hits, near or far. Twenty in the clip, so count', kind: 'rifle', clip: 20, spare: 5, every: 0.105, load: 2.6, speed: 780, hurt: [45, 110, 1.3, 1.25], hip: 0.066, aim: 0.007, climb: 0.0075, kick: 1.9 },
  { name: 'Mk 14 Codder', says: 'Two hits as fast as you can pull the trigger', kind: 'dmr', clip: 20, spare: 4, every: 0.24, load: 2.6, speed: 850, hurt: [80, 160, 1.9, 1.5], hip: 0.085, aim: 0.0025, climb: 0.006, kick: 2.4 },
  { name: 'SR-2Cod5', says: 'One hit, one cod, as far as you can see', kind: 'dmr', clip: 10, spare: 5, every: 0.5, load: 2.8, speed: 790, hurt: [90, 170, 2.6, 2], hip: 0.11, aim: 0.0012, climb: 0.01, kick: 3.2 },
  { name: 'Codington 870', says: 'A pump, nine pellets, and nobody left in the doorway', kind: 'shotgun', clip: 7, spare: 5, every: 0.8, load: 3, speed: 400, pellets: 9, hurt: [6, 20, 0.62, 0.08], hip: 0.075, aim: 0.055, climb: 0, kick: 3.6 },
  { name: 'Codnelli M4', says: 'Loads itself. Weaker than the pump, and three times as fast', kind: 'shotgun', clip: 6, spare: 6, every: 0.27, load: 2.8, speed: 400, pellets: 8, hurt: [5, 16, 0.42, 0.05], hip: 0.085, aim: 0.065, climb: 0.004, kick: 2.8 },
  { name: 'Codlock 17', says: 'Seventeen in the clip, and light', kind: 'pistol', clip: 17, spare: 4, every: 0.13, load: 1.4, speed: 375, hurt: [12, 35, 0.65, 0.35], hip: 0.03, aim: 0.01, climb: 0.003, kick: 1 },
  { name: 'Codt 1911', says: 'Eight fat slow ones, which a silencer hardly weakens', kind: 'pistol', clip: 8, spare: 6, every: 0.17, load: 1.4, speed: 255, hurt: [14, 32, 1.05, 0.65], hip: 0.034, aim: 0.009, climb: 0.005, kick: 1.6 },
  { name: 'Codetta 93', says: 'A pistol that thinks it is a machine gun', kind: 'pistol', clip: 20, spare: 5, every: 0.055, load: 1.6, speed: 375, hurt: [8, 24, 0.5, 0.24], hip: 0.045, aim: 0.02, climb: 0.005, kick: 0.9 },
  { name: 'Desert Codgle', says: 'A hand cannon. Two hits, seven tries, and sore fins', kind: 'pistol', clip: 7, spare: 5, every: 0.3, load: 1.8, speed: 470, hurt: [18, 45, 1.9, 1.25], hip: 0.055, aim: 0.007, climb: 0.02, kick: 3 },
];
export const KINDS_OF = { smg: 'Submachine cod', rifle: 'Assault cod', dmr: 'Marksman cod', shotgun: 'Shotcod', pistol: 'Pistol' };
/** Which guns go in which hand. */
export const PRIMARY = ARMS.map((_, i) => i).filter((i) => ARMS[i].kind !== 'pistol'), SIDEARM = ARMS.map((_, i) => i).filter((i) => ARMS[i].kind === 'pistol');

/** What can be put on: a muzzle, an optic, and something under the barrel. Each has a price. */
export const MUZZLES = [{ name: 'Bare gills', what: 'Nothing', says: 'Loud, and hits as far as it can' }, { name: 'Hushcod', what: 'Silencer', says: 'Nobody hears it and it hardly flashes. It hurts less from further off, and the shots are slower' }];
export const OPTICS = [{ name: 'Fish eyes', what: 'Iron sights', says: 'Nothing in the way' }, { name: 'Red codeye', what: 'Red dot', says: 'Steadier down the sights, and looks a little closer' }, { name: 'Codscope', what: '4× scope', says: 'Steadiest, and very close. Slower to bring up, and wilder from the hip' }];
export const RAILS = [{ name: 'Clean belly', what: 'Nothing', says: 'Nothing to give you away' }, { name: 'Cod liver laser', what: 'Laser', says: 'Half as wild from the hip. A lookout sees the beam from further off' }, { name: 'Lanterncod', what: 'Flashlight', says: 'On while you aim or fire. Lights the way and dazzles whoever is in it, but they see you from far away' }];
/** The four grenades. many: how many of each. */
export const NADES = [
  { name: 'Frag roe', what: 'Frag', many: 2, says: 'Bursts into a thousand sharp little eggs. Reaches furthest, but walls stop it' },
  { name: 'High-explocod', what: 'High explosive', many: 2, says: 'Smaller, and goes through walls by removing them. Two of them do for a big gun' },
  { name: 'White phosphocod', what: 'White phosphorus', many: 2, says: 'Burns whoever swims into it, for eight seconds' },
  { name: 'Smoked cod', what: 'Smoke', many: 3, says: 'Nobody sees through it, for fifteen seconds' },
];
export const FRAG = 0, BLAST = 1, PHOSPHOR = 2, SMOKE = 3, DUST = 4; // the last is what a heavy shell leaves: not to be carried

const muzzleOf = (m) => m & 1, opticOf = (m) => (m >> 1) & 3, railOf = (m) => (m >> 3) & 3;
export const parts = (m) => [muzzleOf(m), opticOf(m), railOf(m)];
export const fitted = (muzzle, optic, rail) => muzzle + optic * 2 + rail * 8;
/** How many kinds of optic go on this gun: no scope on a shotgun or a pistol. */
export const opticsFor = (i) => (['shotgun', 'pistol'].includes(ARMS[i].kind) ? 2 : 3);
const cleanParts = (i, m) => { if (!Number.isInteger(m) || m < 0) return 0; const [a, b, c] = parts(m); return fitted(a, b < opticsFor(i) ? b : 0, c < 3 ? c : 0); };
export const USUAL = [2, fitted(1, 1, 0), 9, fitted(1, 0, 0), FRAG, SMOKE];
/** A loadout from one that isn't to be trusted. */
export function cleanLoadout(v) {
  const a = Array.isArray(v) ? v : [], p = PRIMARY.includes(a[0]) ? a[0] : USUAL[0], s = SIDEARM.includes(a[2]) ? a[2] : USUAL[2], nade = (n, or) => (NADES[n] ? n : or);
  return [p, cleanParts(p, PRIMARY.includes(a[0]) ? a[1] : USUAL[1]), s, cleanParts(s, SIDEARM.includes(a[2]) ? a[3] : USUAL[3]), nade(a[4], USUAL[4]), nade(a[5], USUAL[5])];
}
/** What the bots bring, by seat: somebody for every distance, all silenced. */
export const CREW = [
  { name: 'Pointman', lo: [0, fitted(1, 1, 1), 9, 1, FRAG, SMOKE] }, { name: 'Rifleman', lo: [2, fitted(1, 1, 0), 9, 1, BLAST, SMOKE] }, { name: 'Marksman', lo: [6, fitted(1, 2, 0), 10, 1, FRAG, SMOKE] },
  { name: 'Demolitions', lo: [3, fitted(1, 1, 0), 9, 1, BLAST, PHOSPHOR] }, { name: 'Breacher', lo: [7, fitted(1, 1, 1), 11, 1, BLAST, FRAG] }, { name: 'Overwatch', lo: [5, fitted(1, 2, 0), 10, 1, PHOSPHOR, SMOKE] },
];

const made = new Map();
/** Everything about a gun with those things on it. code: gun and parts in one number, which is what a shot carries. */
export function gunWith(i, m) {
  const code = i * 32 + m;
  if (made.has(code)) return made.get(code);
  const a = ARMS[i], [muzzle, optic, rail] = parts(m), heavy = a.speed < 300; // what is slower than sound already loses little
  const k = muzzle ? (heavy ? 0.95 : 0.8) : 1;
  const out = { ...a, i, m, code, how: a.kind, quiet: !!muzzle, optic, laser: rail === 1, light: rail === 2,
    hurt: [a.hurt[0] * k, a.hurt[1] * k, a.hurt[2], a.hurt[3] * (muzzle ? (heavy ? 0.97 : 0.88) : 1)], speed: a.speed * (muzzle ? 0.9 : 1),
    hip: a.hip * (rail === 1 ? 0.5 : 1) * (optic === 2 ? 1.25 : 1), aim: a.aim * [1, 0.6, 0.35][optic], climb: a.climb * (muzzle ? 0.88 : 1),
    zoom: [0.3, 0.42, 0.76][optic], raise: [14, 13, 6.5][optic] }; // how much of the view aiming takes away, and how quickly it comes up
  made.set(code, out);
  return out;
}
export const isGun = (code) => Number.isInteger(code) && code >= 0 && code < ARMS.length * 32 && cleanParts(code >> 5, code & 31) === (code & 31);
export const byCode = (code) => gunWith(code >> 5, code & 31);
/** How hard one hits, d metres off. */
export const hurtAt = (gun, d) => slope(d, gun.hurt);
/** Weapon numbers of the two hands, in WEAPONS (sim.js). */
export const PRIME = 15, SIDE = 16;
/** The gun in a cod's hand, or null if it is one of the others. */
export const gunOf = (e, w = e.w) => (!e.lo || w < PRIME ? null : gunWith(e.lo[(w - PRIME) * 2], e.lo[(w - PRIME) * 2 + 1]));
/** What somebody has of everything with this loadout. */
export const stock = (lo) => ({ prime: ARMS[lo[0]].clip * (1 + ARMS[lo[0]].spare), sidearm: ARMS[lo[2]].clip * (1 + ARMS[lo[2]].spare), nades: NADES[lo[4]].many, nades2: NADES[lo[5]].many });
/** Out of 100, for the bars in the menu: what it does to a coat each second, how far that lasts, how steady it is down the sights and from the hip, and how hard it is to hear. */
export function bars(gun) {
  const each = gun.hurt[2] * (gun.pellets ?? 1), pct = (v) => Math.round(Math.max(4, Math.min(100, v)));
  return [['Damage', pct((each / 5) * 100 + 8)], ['Fire rate', pct((1 / gun.every) * 5)], ['Range', pct(((gun.hurt[0] + gun.hurt[1]) / 2 / 130) * 100)], ['Accuracy', pct(100 - (gun.aim + gun.climb * 4) * 1500)], ['From the hip', pct(100 - gun.hip * 850)], ['Quiet', gun.quiet ? 95 : 6]];
}

// ---------- what a grenade leaves behind ----------
export const LASTS = { [SMOKE]: 15, [PHOSPHOR]: 8, [DUST]: 16 }, WIDTH = { [SMOKE]: 5.2, [PHOSPHOR]: 3.4, [DUST]: 5.4 };
/** How big a cloud is now: it swells for a second or so, and thins at the end. */
export const cloudSize = (c, t) => { const age = t - c.t, all = LASTS[c.kind]; return age < 0 || age > all ? 0 : WIDTH[c.kind] * Math.min(1, 0.25 + age * 0.6) * Math.min(1, (all - age) / 2 + 0.3); };
/** Is there smoke between two places? */
export function smoked(clouds, t, a, b) {
  for (const c of clouds) {
    const r = cloudSize(c, t) * 0.85;
    if (!r) continue;
    const d = [b.x - a.x, b.y - a.y, b.z - a.z], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1, k = Math.max(0, Math.min(1, ((c.x - a.x) * d[0] + (c.y - a.y) * d[1] + (c.z - a.z) * d[2]) / l));
    if (Math.hypot(a.x + d[0] * k - c.x, (a.y + d[1] * k - c.y) * 0.8, a.z + d[2] * k - c.z) < r) return true;
  }
  return false;
}
