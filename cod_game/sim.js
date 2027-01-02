// The rules of Cod: arena, movement, shots and bots. Pure: no DOM, drawing or audio.
// Metres and seconds. Yaw 0 looks along -z, and yaw grows to the left.

import { GATE, collapse, dug, holds, DEEPEST, along, around, dig, floorAt, ownMap, swing } from './dig.js';
import { FELL, HALF as HALF_LEFT, WARNING, inside, shaken, standing, storeysOf } from './fall.js';
import { DULL, SEEN, aboard, begin as muster, creeping, facing, flownIn, heli, holding, seatIn, silenced, staring, support, places, runSix, six, sixOrders, softened, outfitOf } from './six.js';
import { layOut, lose, placesAt, returnTo, runSectors, sectorOrders, settleIn, outFor } from './sectors.js';
import { EACH, LESSON, QUESTIONS, mark } from './trivia.js';
import { girth, silly, sized } from './silly.js';
import { MOST as ALIGHT, blaze, jumps, kindle, lasts, nearest } from './fire.js';
import { dealt, evener, issue, uneven } from './uneven.js';
import { lurk, stalk } from './stalk.js';
import { newStash, runStash, stashOrders } from './deaddrop.js';
import { haulOrders, newHaul, runHaul } from './haul.js';
import { newRally, runRally } from './rally.js';
import { BLADES, WIND, bladeOf, lookOf } from './melee.js';
import { fell as eaten, foodOrders, heft, hide, newFood, newKing, pace as gait, runFood, together as sided } from './food.js';
import { extra, fell as mistaken, lostIn, HUNTERS, PULSE, FELT, suspects } from './murk.js';
import { chop, drag, fell, newShoal, runShoal, schoolOf, shoalOrders } from './shoal.js';
import { RANGE as YARD, groundAt, mapById, placeFor, slopeAt } from './maps.js';
import { ALONE, HARDER, cleanRules, played } from './rules.js';
import { songOf } from './party.js';
import { BOSS, BREAK as LULL, CRAB, EEL, FIRST, JELLY, KINDS as BREEDS, LOOKS, PUFFER, RISE, SPITTER, TIERS, undead, waveOf } from './zombies.js';
import { AREAS, SUMMIT, STAND, allowed, atBox, firstRest, forBot, groundsIn, newRoad, outfit, stageOf, roadOrders, runRoad } from './road.js';
import { areaAt } from './roed.js';
import { PLAIN, styled } from './habits.js';
import { atWheel, cabbed, halts, modelOf as kindOfTank, part, beside, board, boardable, botAlong, botDrive, botGun, leave, man, circle, dent, dodge, drive, metTank, offTank, usable as drivable, park, rayGround, rayTank, rideOf, riding, rock, runTanks, skewer, spare, walled } from './tank.js';
import { SOOT, HEADS, headOf, CHARGE as STICKY, CLINGER, CODOTOV, FLASH, TELLER, BLAST as HE, CODMORE, DUST, FRAG, HOPPER, NADES as KNACKS, LASTS, PHOSPHOR, PRIME, SIDE, SMOKE, botTackle, byCode, cleanLoadout, cleanParts, cloudSize, gunOf, hurtAt, smoked, stock, holds as sprays } from './arsenal.js';
import { BARRAGE, DONE, HOLE, HUGE, shellOf } from './salvo.js';
import { CLASSES, armsOf, classOf, ferry, front, sheltering, landAt, seatFor, stray as strayShell, SHARE, inbound } from './landing.js';
import { storm } from './storm.js';
import { SLUMP, STAY, TOUGH, busy, copterAt, sway, volley } from './copter.js';

export const RADIUS = 0.55;
export const EYE = 1.15;
const TALL = 1.5; // room a cod needs above its feet
const STEP = 0.62; // it can swim up this much without jumping
export const MAX_HP = 5;
export const MAG = 12;
const SPEED = 6.4;
const slope = (d, a, b, p, q) => p + (q - p) * Math.max(0, Math.min(1, (d - a) / (b - a)));
/** What one shot of the silenced SMG does, d metres off. In Hard Cod three hits kill to 12 metres, four to 25, and up to seven far off; otherwise it is for close by. */
export const hushed = (g, d) => (!g.rules.hard ? slope(d, 6, 12, 0.55, 0.25) : d < 25 ? slope(d, 12, 13, 0.68, 0.53) : slope(d, 25, 60, 0.53, 0.3));
const JUMP = 6.6;
const GRAVITY = 17;
export const SPEEDS = { shot: 380, smg: 330, mini: 850, mg: 850 }; // metres a second, as a pistol, a silenced one and a machine gun fire
const SHOT_LIFE = 1.3;
// Plates. Level, one is wide and deadly, but sinks as it goes, and swerves off to the side once it has touched anything.
// On its edge it is quicker and hops along, and has to be on target: it is only as wide as it is thick.
const PLATE_SPEED = 27, ROLL_SPEED = 36, SAG = 8, FADE = 2.6; // metres a second, how fast a level one drops, and how sharply it swerves
const DISH = 0.75, RIM = 0.48, SQUARE = 0.5, NEAT = 0.3; // how near each has to pass to cut, and to cut right through, if it hasn't bounced
export const BOUNCES = 1; // a plate bounces once; the next thing it hits breaks it. One on its edge may hop along the ground as well
const RELOAD = 1.1;
const SHIELD = 1.3; // seconds of safety after a respawn
/** Hits a cod shield takes for you. */
export const ARMOR = 3;
/** How far round to each side of its nose a cod shield reaches. Behind it there is nothing. */
export const COVER = (Math.PI * 2) / 3;
const covered = (e, from) => Math.cos(from - e.yaw) > Math.cos(COVER);
export const FUSE = 1.6;
const BLAST = 4.2; // metres
/** Weapons, in the order of the number keys. special: where the big two keep their shots. */
export const WEAPONS = [{ name: 'Cod gun' }, { name: 'Railcod', special: 'rails' }, { name: 'Rocket cod', special: 'rockets' }, { name: 'Double-barrelled cod', special: 'shells' }, { name: 'Plate of cod', special: 'plates' }, { name: 'Microwave', special: 'watts' }, { name: 'Cod minigun', special: 'belt' }, { name: 'Whispercod', special: 'slugs' }, { name: 'Long cod', special: 'rounds' }, { name: 'Codsaw', special: 'fuel' }, { name: 'Codsket', special: 'flint' }, { name: 'Cod Garand', special: 'garand' }, { name: 'Tommy cod', special: 'tommy' }, { name: 'Codabiner', special: 'karbine' }, { name: 'MP cod', special: 'mp' }, { name: 'Primary', special: 'prime' }, { name: 'Sidearm', special: 'sidearm' }, { name: 'Codbow', special: 'bolts' }, { name: 'Flash Freezer', special: 'frost' }]; // which guns the last two are goes by who has them (arsenal.js)
/** The guns of 1944. clip: how many before it has to be loaded, every: seconds between shots, load: to put another clip in, speed: metres a
 *  second, hurt(d): what a hit does d metres off. How many are left in the clip follows from how many are left in all, so nothing else is kept. */
export const WAR = {
  11: { how: 'garand', clip: 8, every: 0.2, load: 2.2, speed: 850, hurt: () => 1.2 },
  12: { how: 'tommy', clip: 30, every: 0.088, load: 2.6, speed: 285, hurt: (d) => slope(d, 10, 45, 0.7, 0.4) },
  13: { how: 'karbine', clip: 5, every: 1.2, load: 2.8, speed: 760, hurt: () => 2.6 },
  14: { how: 'mp', clip: 32, every: 0.115, load: 2.6, speed: 380, hurt: (d) => slope(d, 14, 55, 0.75, 0.45) },
};
const WARLIKE = Object.values(WAR);
/** How many are in the clip of the gun in hand. */
/** What a gun with clips does, in somebody's hand. */
export const warOf = (e, w = e.w) => WAR[w] ?? gunOf(e, w);
export const clipOf = (w, e) => WAR[w]?.clip ?? (w === 7 ? CLIP : w >= PRIME && e ? gunOf(e, w)?.clip ?? 0 : 0);
export const inClip = (e, w = e.w) => { const n = e[WEAPONS[w].special], clip = clipOf(w, e); return n > 0 ? n % clip || clip : 0; };
export const ROUNDS = 5; // for the Long cod, a bolt-action sniper rifle
export const BOLT = 1.25; // seconds to work its bolt
export const RAM = 15; // seconds to load a Codsket again: powder, ball and ramrod. Only while it is in your hands
const CODONET = 2.8; // how far the blade on the end of it reaches
export const FUEL = 90; // bites in a full Codsaw
const TOOTH = 0.12, BLADE = 2.8; // seconds between them, and how far it reaches
export const SLUGS = 90; // in a full Whispercod, which is silenced, quick, weak, and only good up close
const NUDGE = 50; // metres a second: past this a shot pushes no harder
export const CLIP = 30, SWAP = 2; // how many of those are in a clip, and seconds to change it
export const HUSH = 0.065;
const CLOSE = 17 / 330; // seconds between its shots, and how long each flies: 17 metres
export const BELT = 240; // cod in a full minigun
export const SPIN = 0.5; // seconds until it is fast enough to fire
export const PLATES = 4;
export const WATTS = 60; // tenths of a second in a full microwave
export const COOK = 0.68; // seconds in the beam until a cod is done
export const OVEN = 9; // metres it reaches
export const FREEZER = 18, FROST = 60; // the Flash Freezer's number in WEAPONS, and tenths of a second in a full one. It reaches as far as the microwave
const CHILL = 0.62, THAW = 2.2, WARMED = 1.6; // seconds in its beam until a cod is solid, seconds until it has thawed, and for how long after that it can't be frozen again
/** Which weapons have another way of firing. */
export const other = (g, w, e = null) => (w ? [2, 3, 4, 6, 8, 10].includes(w) : e ? hasGun(g, e) : allows(g, 0));
export const SHELLS = 8;
const RUSH = 2; // seconds to get three kills in, for a "coddayum"
export const BREAK = 1.05; // seconds to put two more in
const RANGE = 20; // how far its pellets carry
export const SPECIALS = 3;
export const CHARGE = 2; // seconds a railcod hums before it goes off
export const RAILS = 2; // and how many shots there are in a full one
export const BOW = 17, BOLTS = 6, DRAW = 1.5; // the codbow's number in WEAPONS, how many bolts there are, and the seconds to draw it again
const FLIES = 58, DROPS = 11; // metres a second, and how fast a bolt falls
/** How long e's railcod needs, as it is set. */
export const chargeOf = () => CHARGE;
/** How many rockets it takes: the big one needs a full load. */
export const costOf = (e) => (e.deep ? SPECIALS : 1);
const ROCKET_SPEED = 32;
// The big one: a rocket's other way of firing. Three rockets' worth of blast fills three times the
// room, so it reaches the cube root of three times as far.
export const BIG = Math.cbrt(3);
const LOB = 11, LOFT = 4.5, SINK = 10; // how fast it leaves, how much of that is extra upwards, and how fast it falls
const SLAP_REACH = 2.4;
const SLIDE = 0.75;
/** What the announcer shouts at this many codded in one life. */
export const STREAKS = { 3: 'Oh my cod', 4: 'In cod we trust', 5: 'Codtastrophe', 6: 'Cod complex', 7: 'Act of cod', 8: 'Wrath of cod', 10: 'The Codfather', 12: 'Cod almighty' };

/** How good bots are. wits: 1 they know which weapon is for which distance, go after someone who gets
 *  away, and don't stand still; 2 they also know when the good weapons are back, hear shots, dodge, and reload behind
 *  something; 3 they also throw things round the corner you went round. Lower ones have none: they wander and shoot. */
export const LEVELS = {
  easy: { reaction: 1.1, error: 0.2, every: 1.15, turn: 3, lead: 0, toss: 0.02, fancy: 0.12, onPlayer: 1, cannon: [7, 2.8, 7, 0.8] },
  medium: { reaction: 0.7, error: 0.12, every: 0.85, turn: 5, lead: 0.5, toss: 0.07, fancy: 0.3, onPlayer: 2, plan: 1, cannon: [5.8, 3.1, 6, 0.9] },
  hard: { reaction: 0.35, error: 0.05, every: 0.6, turn: 8, lead: 0.95, toss: 0.13, fancy: 0.5, onPlayer: 3, wits: 1, plan: 1, pace: 0.85, cannon: [3.4, 4.2, 4, 1.2] },
  expert: { reaction: 0.24, error: 0.036, every: 0.42, turn: 11, lead: 1, toss: 0.25, fancy: 0.75, onPlayer: 4, wits: 2, plan: 1, pace: 0.94, cannon: [2.5, 5, 3, 1.6] },
  master: { reaction: 0.16, error: 0.024, every: 0.3, turn: 15, lead: 1, toss: 0.4, fancy: 0.95, onPlayer: 6, wits: 3, plan: 1, pace: 1, cannon: [1.8, 6, 2, 2] },
};
export const NAMES = ['Codrick', 'Codette', 'Codwin', 'Codelia', 'Codney', 'Codimir', 'Codrey', 'Codfrey', 'Codwina', 'Coddington', 'Codrum', 'Codsworth', 'Codbury', 'Codrina', 'Codstance', 'Codmund', 'Codabel', 'Codolph', 'Codbeard', 'Codzilla', 'Codina', 'Codlet', 'Codston', 'Codwyn', 'Codeline', 'Codthony', 'Codith', 'Codgar', 'Codessa', 'Codvin', 'Codley', 'Codmilla', 'Codsby', 'Codetta', 'Codwell', 'Codella', 'Codford', 'Codrietta', 'Codcliffe', 'Codwig', 'Codbert II', 'Codlin', 'Codhilda', 'Codson', 'Codworth', 'Codabella', 'Codgate', 'Codriana', 'Codmore', 'Codfish', 'Codlaide', 'Codbrook', 'Codrey II', 'Codingham', 'Codissa', 'Codstock', 'Codlyn', 'Codmarsh', 'Codnelia', 'Codhart', 'Codvira', 'Codstead', 'Codrow', 'Codwick'];

const random = (g) => {
  g.seed = (g.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(g.seed ^ (g.seed >>> 15), 1 | g.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const heading = (yaw, pitch = 0) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** How far along a ray (0..max) the first box or the floor is. */
export function rayWorld(map, ox, oy, oz, dx, dy, dz, max) {
  let best = max;
  if (dy < 0) best = Math.min(best, -(oy + (map.dents ? DEEPEST : 0)) / dy);
  // A step along nothing at all would divide by zero; one along next to nothing is fine.
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
  along(map, ox, oz, dx, dz, max, (b) => {
    const ax = (b.x - b.w - ox) * ix, bx = (b.x + b.w - ox) * ix;
    let near = ax < bx ? ax : bx, far = ax < bx ? bx : ax;
    if (far < 0 || near > best) return best;
    const az = (b.z - b.d - oz) * iz, bz = (b.z + b.d - oz) * iz;
    near = Math.max(near, az < bz ? az : bz);
    far = Math.min(far, az < bz ? bz : az);
    if (near > far) return best;
    const ay = ((b.under ?? -2) - oy) * iy, by = (b.h - oy) * iy;
    near = Math.max(near, ay < by ? ay : by, 0);
    far = Math.min(far, ay < by ? by : ay, best);
    if (near <= far) best = near;
    return best;
  });
  if (map.height) { // feel along the hills, then home in on where the ray goes under
    for (let t = 0.3; t < best; t += 0.5) {
      if (oy + dy * t >= map.height(ox + dx * t, oz + dz * t)) continue;
      let a = Math.max(0, t - 0.5), b = t;
      for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (oy + dy * m < map.height(ox + dx * m, oz + dz * m)) b = m; else a = m; }
      best = a;
    }
  }
  return Math.max(0, best);
}
/** The same, but the arena's outer walls count too. */
function rayWalls(map, ox, oy, oz, dx, dy, dz) {
  let far = 130;
  if (Math.abs(dx) > 1e-6) far = Math.min(far, (Math.sign(dx) * map.size - ox) / dx);
  if (Math.abs(dz) > 1e-6) far = Math.min(far, (Math.sign(dz) * map.size - oz) / dz);
  return rayWorld(map, ox, oy, oz, dx, dy, dz, far);
}
/** How far to the edge of the arena, whatever is in the way. */
function rayEdge(map, ox, oy, oz, dx, dy, dz) {
  let far = 130;
  if (Math.abs(dx) > 1e-6) far = Math.min(far, (Math.sign(dx) * map.size - ox) / dx);
  if (Math.abs(dz) > 1e-6) far = Math.min(far, (Math.sign(dz) * map.size - oz) / dz);
  if (dy < -1e-6) far = Math.min(far, -(oy + 8) / dy); // no need to follow it to the middle of the earth
  return Math.max(0, far);
}
/** Height of a cod's middle and eyes above its feet: lower while sliding. */
export const middle = (e) => 0.8 - 0.36 * (e.low || 0) + (e.lift || 0) + ((e.big || 1) - 1) * 0.55;
/** In a party everybody hops to the beat, unless sliding. It comes from the clock alone, so all agree on it, and
 *  hits follow it. Whoever is aiming keeps a steady eye: only what others see and hit goes up and down. */
export const hop = (g) => { if (g.song) for (const e of g.ents) e.lift = e.dead ? 0 : g.song.hopAt(g.t) * (1 - (e.low || 0)); };
export const eyes = (e) => (EYE - 0.52 * (e.low || 0)) * (e.small || 1); // small: only where everybody is tiny
/** As big as the silly stuff makes them. */
export function resize(e, big) { e.big = big; e.small = big < 1 ? 0.25 + 0.75 * big : 1; }
/** Can a see b? */
export function sees(map, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return rayWorld(map, a.x, a.y + EYE, a.z, dx / len, dy / len, dz / len, len) >= len - 0.01;
}

// Where every cod was over the last half second, so shots from far away players
// can be judged against what those players saw.
const PAST = 0.5;
function remember(g) {
  g.past.push({ t: g.t, at: g.ents.map((e) => ({ x: e.x, y: e.y, z: e.z, yaw: e.yaw, low: e.low, lift: e.lift, big: e.big })) });
  while (g.past[0].t < g.t - PAST) g.past.shift();
}
/** A cod as it was `ago` seconds back. */
function seenAs(g, e, ago) {
  if (!ago) return e;
  const p = g.past.findLast((q) => q.t <= g.t - ago) ?? g.past[0];
  return p ? p.at[e.id] : e;
}

const QUIET = 3.3; // metres a second, about half speed: any slower and nobody hears you swim
/** How much noise its swimming makes: 0 none, 1 at full speed. Down the sights is quiet, and slow is silent. */
export const swish = (e) => (e.dead || e.off || e.tank || e.ride || e.aboard ? 0 : Math.min(1.3, Math.max(0, Math.hypot(e.vx, e.vz) - QUIET) / (SPEED - QUIET)));
const EARSHOT = 15; // how far off bots hear somebody at full speed, round corners as well
/** Has somebody quiet got behind a bot? It doesn't notice them until they are very near, make a noise or shoot. */
export const unheard = (g, e, o) => {
  if (swish(o) > 0 || g.t - (o.loud ?? -9) < 1.5 || e.aim?.id === o.id || e.mem?.id === o.id || o.tank || o.zombie) return false;
  const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz), [fx, , fz] = heading(e.yaw);
  return d > 2.5 && fx * dx + fz * dz < -0.2 * d;
};

/** Is it in a bed of weed, and keeping quiet? Bots don't notice it unless they are close. A silenced gun doesn't give it away. */
/** Would e notice o, d metres off? Anybody, but for where everybody wears a ghillie suit (`ghillie` in maps.js): there one who keeps still is a tuft of weed. What
 *  gives them away is moving, or a shot while somebody looks their way, and with a silencer that somebody has to be near as well. */
/** Is everybody dressed for the arena: Hard Codern Warfare, where nobody wears their team's colour? */
export const drab = (g) => g.rules.hard === 1 && g.rules.kits === 2 && !six(g);
/** Does e wear a ghillie suit? Everybody, where the weed is made for it. In Hard Codern Warfare, whoever has a sniper rifle, anywhere. */
export const suited = (g, e) => !e.zombie && (!!g.map.ghillie || (drab(g) && !!e.lo && gunOf(e, PRIME)?.kind === 'sniper'));
export function spots(g, e, o, d) {
  if (!suited(g, o) || o.tank || d < (g.map.ghillie ? 2 : 13)) return true; // rags are not weed: from near, one sees through them
  const dx = o.x - e.x, dz = o.z - e.z, facing = -Math.sin(e.yaw) * dx - Math.cos(e.yaw) * dz > 0.6 * Math.hypot(dx, dz), fast = Math.hypot(o.vx || 0, o.vz || 0) / SPEED;
  if (fast > 0.22 && d < (weedy(g, o) ? 22 : 42) * Math.min(1, fast + 0.25)) return true;
  return facing && (g.t - (o.loud ?? -9) < 0.5 ? d < 60 : g.t - (o.soft ?? -9) < 0.35 && d < 12);
}
/** May the game help a player's aim onto o, d metres off? In a ghillie suit only once it moves faster than a slow swim, or fires: help that pulls towards a tuft
 *  of weed says who is in it. With a silencer, a shot gives it away only from near. */
export const helps = (g, o, d) => !suited(g, o) || !!o.tank || Math.hypot(o.vx || 0, o.vz || 0) > QUIET || g.t - (o.loud ?? -9) < 0.5 || (d < 12 && g.t - (o.soft ?? -9) < 0.35);
const weedy = (g, e) => g.map.beds.some(([x, z, r]) => Math.hypot(e.x - x, e.z - z) < r);
export const hidden = (g, e) => !(e.cool > 0 && e.w !== 7 && !silenced(g, e)) && !(e.charge > 0) && g.map.beds.some(([x, z, r]) => Math.abs(e.x - x) < r && Math.abs(e.z - z) < r && Math.hypot(e.x - x, e.z - z) < r) && e.y - groundAt(g.map, e.x, e.z) < 0.8 && !dug(g.map, e.x, e.z);
/** Are these two cod on the same side? */
export const allies = (g, a, b) => (g.wave ? !a.zombie === !b.zombie : g.king ? sided(g, a, b) : !!g.teams && a.team === b.team);
/** Is e safe from by, a teammate? Their shots pass straight through. */
const spared = (g, e, by) => !g.rules.friendly && by !== e.id && allies(g, e, g.ents[by]);
const hurts = (g, e, by) => !(e.shield > 0) && !spared(g, e, by);
/** The other team's cod that e is carrying, if any. */
export const carrying = (g, e) => g.flags.find((f) => f.by === e.id);

/** Which eye something flying from `from` along dir goes into: 1 for its right, -1 for its left, 0 for neither. wide: how near is
 *  near enough. Only an eye that is turned towards it: the far one is behind the rest of the head. */
export function eyeHit(e, from, dir, wide = 0.17) {
  const [fx, , fz] = heading(e.yaw), rx = Math.cos(e.yaw), rz = -Math.sin(e.yaw), k = e.big || 1;
  let side = 0, least = Infinity;
  for (const s of [1, -1]) {
    const c = [e.x + (rx * s * 0.21 + fx * 0.81) * k, e.y + middle(e) + 0.19 * k, e.z + (rz * s * 0.21 + fz * 0.81) * k], to = c.map((v, i) => v - from[i]), t = to[0] * dir[0] + to[1] * dir[1] + to[2] * dir[2];
    if (t < 0 || t > least || Math.hypot(...to.map((v, i) => v - dir[i] * t)) > wide * k) continue;
    if ((rx * s * 0.75 + fx * 0.55) * dir[0] + 0.35 * dir[1] + (rz * s * 0.75 + fz * 0.55) * dir[2] < 0.1) [side, least] = [s, t];
  }
  return side;
}
/** The same for a shot that somebody is about to feel: { eye } for the news, or nothing. A shield in the way saves it. */
const inTheEye = (g, e, ago, from, dir, wide) => { const eye = e.armor > 0 && covered(e, Math.atan2(dir[0], dir[2])) ? 0 : eyeHit(seenAs(g, e, ago), from, dir, wide); return eye ? { eye } : {}; };
/** Is o out of reach of bullets, inside something? Not at the wheel of a codvee. */
const shut = (g, o) => !!o.tank && !cabbed(g, o);
/** Where o is to be hit, as whoever fired so long ago saw it. */
const hitAt = (g, o, ago) => (o.tank ? atWheel(g, o, seenAs(g, o, ago)) : seenAs(g, o, ago));
/** Does a shot go through steel? */
const piercing = (s) => { const q = s.arm === undefined ? null : byCode(s.arm); return !!q && !!(q.pierces || q.pierce); };
/** Squared distance from a point to a cod, treated as a line along its body. */
function bodyDistance(e, x, y, z) {
  const [fx, , fz] = heading(e.yaw);
  const rx = x - e.x, rz = z - e.z;
  const s = Math.max(-0.55 * (e.big || 1), Math.min(0.55 * (e.big || 1), rx * fx + rz * fz));
  return ((rx - fx * s) ** 2 + (y - e.y - middle(e)) ** 2 + (rz - fz * s) ** 2) / (e.big || 1) ** 2;
}

/** open: leave seats empty rather than filling them with bots. seats: how many there are
 *  in all; those beyond the bots stay empty. sides: { id: team } for those who have chosen. */
export function createGame({ level = 'medium', rules, bots = played(cleanRules(rules)).cods - 1, seats = undead(rules) ? 32 : bots + 1, seed = 1, open = false, map = 'flats', sides = {}, ghost = false, tour = false } = {}) { // ghost: seat 0 is nobody, for watching
  rules = played(cleanRules(rules));
  if (rules.mode === 'crowd') [bots, seats] = [rules.cods - 1, Math.max(seats, rules.cods)]; // those who are only swimming about
  if (['six', 'rally'].includes(rules.mode)) bots = Math.min(bots, rules.cods - 1); // fewer of them against a smaller squad
  const place = ownMap(mapById(placeFor(rules.mode, map)));
  place.pads = rules.pads ? (place.jumps ?? []).map(([x, z, tx, tz, time]) => ({ x, z, y: groundAt(place, x, z), tx, tz, ty: groundAt(place, tx, tz), time })) : [];
  place.kegs = rules.kegs ? (place.kegs ?? []).map(([x, z, y = groundAt(place, x, z)], i) => ({ i, x, y, z, hp: KEG, wait: 0, fuse: 0, by: 0, heat: 0 })) : [];
  const g = { t: 0, falls: [], seed, shotId: 0, past: [], nades: [], drops: [], copters: [], fires: [], kindling: [], map: place, level: LEVELS[undead(rules) || !Object.hasOwn(LEVELS, level) ? 'medium' : level], grade: { easy: 0, medium: 1 }[level] ?? 2, ents: [], shots: [], events: [], clouds: [], mines: [], tanks: [], winner: null, rules, song: rules.mode === 'party' ? songOf(rules.song) : null, teams: ['solo', 'party', 'zombies', 'road', 'school', ...ALONE].includes(rules.mode) ? null : Array.from({ length: rules.sides }, () => 0), won: null, bomb: null, stash: null, salvo: null, wave: undead(rules) ? { n: 0, left: 0, rest: rules.mode === 'road' ? firstRest : 7, wait: 0, alive: 0 } : null, road: rules.mode === 'road' ? newRoad() : null, flags: [], golds: rules.gold ? place.golds.map(([x, z, y = groundAt(place, x, z)]) => ({ x, y, z, wait: 0 })) : [], picks: place.picks.map(([kind, ...at]) => [rules.few && !((rules.arms >> KINDS.snipe) & 1) && kind === 'snipe' ? 'rail' : kind, ...at]).filter(([kind]) => (kind === 'armor' ? rules.armor : rules.guns === 'pickups' && (rules.arms >> KINDS[kind]) & 1)).map(([kind, x, z, y = groundAt(place, x, z)]) => ({ kind, x, y, z, wait: 0 })) };
  for (let i = 0; i < seats; i++) {
    g.ents.push({ id: i, name: i ? NAMES[i - 1] : 'You', bot: i > 0 && i <= bots, remote: false, off: false, life: 0, score: 0, lost: 0, streak: 0, team: sides[i] ?? 0 });
    if (i ? open || i > bots : ghost) empty(g.ents[i]);
  }
  // Even up the teams: those who chose stay, and the rest fill the smaller side.
  const size = Array.from({ length: g.teams?.length ?? 2 }, (_, t) => g.ents.filter((e) => !e.off && sides[e.id] === t).length);
  const turns = uneven(rules) && seed % 2 === 0 ? [...g.ents.slice(1), g.ents[0]] : g.ents; // one of the few every other time, or nearly
  for (const e of turns) if (!(sides[e.id] < size.length)) { e.team = six(g) ? +(size[0] >= rules.squad) : front(g) ? +(size[0] * (8 - SHARE) > size[1] * SHARE) : evener(rules, size); if (!e.off) size[e.team]++; }
  if (rules.mode === 'flag') g.flags = place.bases.map(([x, z], team) => ({ team, x, y: groundAt(place, x, z), z, home: [x, z], by: -1, out: false, wait: 0 }));
  if (g.teams) g.homes = settleIn(g.teams.length, () => random(g));
  g.sectors = [];
  g.haul = rules.mode === 'haul' ? newHaul() : null;
  g.rally = rules.mode === 'rally' ? newRally(g) : null;
  g.tanks = park(g);
  if (g.map.front?.swap) for (const t of g.tanks) if (t.kind === 'nest') t.slow = true; // theirs are American
  if (rules.mode === 'sectors' || front(g)) layOut(g);
  if (six(g)) muster(g);
  if (rules.mode === 'bomb') g.bomb = { round: 0, attack: 0, over: 0, by: -1, x: 0, y: -50, z: 0, planted: -1, fuse: 0, left: ROUND, who: -1, work: 0, aim: 0, idle: true };
  if (rules.mode === 'stash') g.stash = newStash();
  g.shoal = rules.mode === 'shoal' ? newShoal() : null;
  g.food = rules.mode === 'food' ? newFood() : null;
  g.king = rules.mode === 'king' ? newKing() : null;
  g.murk = rules.mode === 'murk';
  if (g.rules.dig) storeysOf(g.map); // worked out now, and not at the first bang
  g.crowd = rules.mode === 'crowd' ? { n: rules.hunters } : null;
  if (allows(g, KINDS.musket) && rules.guns === 'pickups' && !rules.few && !six(g) && !g.road && map !== YARD.id) for (const [x, z] of oldGuns(g.map)) g.picks.push({ kind: 'musket', x, z, y: groundAt(place, x, z), wait: 0 });
  if (allows(g, BOW) && rules.guns === 'pickups' && !rules.few && !six(g) && !g.road && map !== YARD.id) for (const [x, z] of oldGuns(g.map, 0.3, oldGuns(g.map))) g.picks.push({ kind: 'bow', x, z, y: groundAt(place, x, z), wait: 0 });
  if (allows(g, FREEZER) && rules.guns === 'pickups' && !rules.few && !six(g) && !g.road && map !== YARD.id) for (const [x, z] of oldGuns(g.map, 0.72, [...oldGuns(g.map), ...oldGuns(g.map, 0.3, oldGuns(g.map))])) g.picks.push({ kind: 'freeze', x, z, y: groundAt(place, x, z), wait: 0 });
  if (g.wave) { // the seats nobody defends from are where they come from
    g.home = g.map.spawns[seed % g.map.spawns.length];
    if (rules.cods - 1 < bots) for (const e of g.ents) if (e.id >= rules.cods) empty(e);
    for (const e of g.ents) if (e.id >= FIRST) bury(e);
    for (const p of g.picks) if (g.road ? areaAt(p.x, p.z) : TIERS[p.kind]) p.wait = Infinity;
  }
  if (rules.mode === 'school') g.picks.length = 0; // guns are for those who know their cod
  if (flyable(g) && !six(g) && map !== YARD.id) { const at = middling(g.map); if (at) g.picks.push({ kind: 'copter', x: at[0], z: at[1], y: groundAt(place, ...at), wait: g.wave ? Infinity : RARE.copter[0] }); }
  if (inRange(g) && !six(g) && map !== YARD.id) { const at = aside(g.map); if (at) g.picks.push({ kind: 'salvo', x: at[0], z: at[1], y: groundAt(place, ...at), wait: RARE.salvo[0] }); }
  if (g.level.plan && place.size >= 26 && bots > place.size * 0.1 && !open) perchesOf(place); // takes a moment, so not in the middle of the match
  deal(g);
  g.head = tour && g.rules.tour && !party(g) ? TOUR : 0; // before anybody is given a seat in a landing craft
  if (g.ops) g.ops.next += g.head;
  for (const e of g.ents) if (!e.off && !e.zombie) { spawn(g, e); if (school(g)) enrol(e); }
  g.events.length = 0;
  return g;
}

// With few weapons about there is one of each, and when it is taken the next lies at the next of its places. Without the
// sniper rifle, its places are the Railcod's.
const moves = (g, kind) => g.rules.few && !g.wave && KINDS[kind];
/** Lay out one of each to begin with. */
function deal(g) {
  for (const kind of new Set(g.picks.map((p) => p.kind))) if (moves(g, kind)) {
    const all = g.picks.filter((p) => p.kind === kind), first = Math.floor(random(g) * all.length);
    all.forEach((p, i) => { p.wait = i === first ? 0 : Infinity; });
  }
}
/** How long this kind takes to come back. */
export const backIn = (g, kind) => (g.wave && kind === 'copter' ? Infinity : null) ?? RARE[kind]?.[1] ?? g.rules.back * (g.rules.few && kind === 'plate' ? 2 : SCARCE[kind] ?? 1);
// ---------- Cod School: three questions about cod before you are back ----------
export const school = (g) => g.rules.mode === 'school';
const GOOD = ['smg', 'plate', 'shell', 'zap'], BEST = ['rocket', 'mini', 'snipe', 'bow', 'rail'];
/** Nobody gets in without answering, not even the first time. */
const enrol = (e) => Object.assign(e, { dead: 0.5, hp: 0, shield: 0, grade: null, sat: 0 });
/** Still at it? People have until LESSON. Bots know more the better they fight, and take their time too. */
function learning(g, e, dt) {
  if (Number.isInteger(e.grade)) return false;
  if (e.bot) {
    const knows = 0.35 + 0.15 * ((e.level ?? g.level).wits ?? 0);
    e.grade = [0, 0, 0].filter(() => random(g) < knows).length;
    e.dead += 4 + random(g) * 6;
    return false;
  }
  e.sat += dt;
  if (e.sat < LESSON) { e.dead = Math.max(0.01, e.dead - dt); return true; }
  e.grade = 0;
  return false;
}
/** Somebody hands in their answers. The same question doesn't count twice in a match, until they have had nearly all of them. */
export function handIn(g, e, answers) {
  if (!school(g) || !e.dead || Number.isInteger(e.grade) || !Array.isArray(answers)) return;
  e.known ??= [];
  const fresh = answers.slice(0, EACH).filter((a) => Array.isArray(a) && !e.known.includes(a[0]));
  e.grade = mark(fresh);
  e.known = [...e.known, ...fresh.map((a) => a[0]).filter(Number.isInteger)].slice(-(QUESTIONS.length - EACH * 5));
}
/** What it earns: one right, grenades. Two, a shield and a gun as well. Three, one of the best guns instead. */
export function reward(g, e, n, kind) {
  if (n > 0) e.nades = Math.max(e.nades, 2);
  if (n > 1) { give(e, 'armor', g); if (isPick(kind)) give(e, kind, g); }
}
function graduate(g, e) {
  const n = e.grade || 0;
  e.sums = { asked: (e.sums?.asked ?? 0) + EACH, right: (e.sums?.right ?? 0) + n }; // how they are doing in this match
  const from = (n > 2 ? BEST : GOOD).filter((k) => allows(g, numberOf(k))), kind = n > 1 ? from[Math.floor(random(g) * from.length)] : undefined;
  reward(g, e, n, kind);
  g.events.push({ type: 'grade', id: e.id, n, ...(kind ? { kind } : {}) });
}
/** Take a cod out of the game until someone sits down. */
export function empty(e) {
  e.tank = e.ride = e.aboard = 0;
  e.known = e.sums = undefined;
  Object.assign(e, { off: true, bot: false, remote: false, hp: 0, dead: 1, shield: 0, hurt: 0, cool: 0, reload: 0, mag: MAG, x: 0, y: -50, z: 0, px: 0, py: -50, pz: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, aim: null, score: 0, lost: 0, streak: 0, w: 0, charge: 0, slide: 0, low: 0, armor: 0 });
}

/** Is this weapon in the match? Without the cod gun, holding weapon 0 means a slap. */
export const allows = (g, w) => !!((g.rules.arms >> w) & 1);
const single = (g) => (g.rules.guns === 'all' && Number.isInteger(Math.log2(g.rules.arms)) && g.rules.arms > 1 ? Math.log2(g.rules.arms) : 0); // the only weapon there is
const loaded = (e) => { const n = WEAPONS.findIndex((w) => w.special && w.special !== 'flint' && e[w.special] > 0); return n < 0 && e.flint > 0 ? 10 : n; }; // a Codsket only when there is nothing else
/** Has it got its cod gun? Everyone starts with one, but it can be swapped away. */
export const hasGun = (g, e) => (issue(g, e) ? !!(issue(g, e).arms & 1) : allows(g, 0)) && e.gun !== false;
export const slapping = (g, e) => !e.w && !hasGun(g, e);
const LOADS = { rails: RAILS, bolts: BOLTS, rockets: SPECIALS, shells: SHELLS, plates: PLATES, watts: WATTS, belt: BELT, slugs: SLUGS, rounds: ROUNDS, fuel: FUEL, frost: FROST, flint: 1, garand: 72, tommy: 180, karbine: 45, mp: 192, prime: 180, sidearm: 85 };
/** Can this cod use weapon w now? */
export const usable = (g, e, w) => (w ? e[WEAPONS[w].special] > 0 : hasGun(g, e) || loaded(e) < 0);
/** Do the big weapons never run out? */
const KINDS = { gun: 0, rail: 1, rocket: 2, shell: 3, plate: 4, zap: 5, mini: 6, smg: 7, snipe: 8, saw: 9, musket: 10, garand: 11, tommy: 12, karbine: 13, mp: 14, ammo: 15, bow: 17, freeze: 18 }; // and what the fallen drop in 1944, which is nobody's weapon
export const endless = (g) => g.rules.ammo === 'endless' || single(g) > 0;
/** What a cod starts a life with. */
const all = (g, set = null, has = (w) => (set ? !!((set.arms >> w) & 1) : allows(g, w)), at = g.rules.guns === 'all' || !!set, arms = set ? set.arms : g.rules.arms) => ({ // set: what their side is given (uneven.js)
   mag: MAG, gun: has(0), nades: g.rules.nades, rails: at && has(1) ? RAILS : 0, bolts: at && has(BOW) ? BOLTS : 0, rockets: at && has(2) ? SPECIALS : 0, shells: at && has(3) ? SHELLS : 0, barrels: 2, plates: at && has(4) ? PLATES : g.shoal && has(4) ? 2 : 0, watts: at && has(5) ? WATTS : 0, belt: at && has(6) ? BELT : 0, slugs: at && has(7) ? SLUGS : 0, rounds: at && has(8) ? ROUNDS : 0, fuel: at && has(9) ? FUEL : 0, frost: at && has(FREEZER) ? FROST : 0, cold: 0, chilled: 0, frozen: 0, thawed: 0, flint: +(at && has(10)), ram: 0, spin: 0, heat: 0, warm: 0, bloom: 0, burst: 0, fired: 0, armor: 0, tossed: 0, cool: 0.4, reload: 0, w: at && !has(0) && arms ? Math.log2(arms & -arms) : 0, charge: 0, slapped: 0, slide: 0, slideCool: 0, low: 0, streak: 0, launch: false, grounded: true, deep: false, ...Object.fromEntries(Object.entries(WAR).map(([w, { how }]) => [how, at && has(+w) ? LOADS[how] : 0])) });
/** Somebody picks a class. It counts from their next life, or at once while everybody waits for the match to begin. */
export function pickClass(g, e, k) {
  if (g.rules.kits !== 1 || !CLASSES[k]) return false;
  e.kind = k;
  if (touring(g) && !e.dead) Object.assign(e, kit(g, e));
  return true;
}
/** Does this one go into it with two guns of their own choosing (arsenal.js)? */
export const carries = (g, e) => !!e && (six(g) ? !e.team : g.rules.kits === 2 && !e.zombie && !(uneven(g.rules) && !issue(g, e).lo));
/** And are they of their own choosing? */
export const picksOwn = (g, e) => carries(g, e) && !uneven(g.rules);
/** What somebody with loadout e.lo starts with. */
const stocked = (g, e) => ({ ...stock(e.lo), ...(issue(g, e)?.small ? { prime: 0 } : {}) });
/** What a bot likes, outside Cod Team Six: any of the crews' guns, and only one in three with a silencer. */
const ownTackle = (g, e, hidden = g.map.ghillie) => (e.bot ? [...botTackle(e.id + 2 * ((g.seed >>> 0) % 19), hidden).map((v, i) => ((i === 1 || i === 3) && !hidden && e.id % 3 ? v & ~1 : v)).map((v, i, all) => (!pitch(g) || (i !== 1 && i !== 3) ? v : cleanParts(all[i - 1], [v & ~24, (v & ~30) | 6, i === 1 ? (v & ~24) | 16 : v & ~24, v & ~24][e.id % 4]))), /* in the dark one in four has a night scope, one a light, and two nothing at all */ e.id % 4 ? 0 : (e.id * 3) % 8, e.id % 5 ? 0 : (e.id * 7) % 8] : null);
export function kit(g, e) {
  const set = e && issue(g, e);
  if (set && !set.lo) return all(g, set);
  if ((six(g) && e) || carries(g, e)) {
    const none = Object.fromEntries(Object.keys(LOADS).map((k) => [k, 0]));
    if (!carries(g, e)) return { ...all(g), ...none, gun: false, nades: 0, flint: 1, w: 10, keep: 0, post: null, copter: false, salvo: 0 };
    e.lo = set ? dealt(set, e) : cleanLoadout((g.road && e.bot ? null : e.next ?? e.lo) ?? (six(g) ? outfitOf(g, e) : ownTackle(g, e)));
    if (g.road) e.lo = e.bot ? forBot(stageOf(g), e, e.lo) : allowed(stageOf(g), e.lo); // `next` stays what they asked for
    return { ...all(g), ...none, ...stocked(g, e), gun: false, second: 0, ...(six(g) ? { armor: ARMOR, ...support(g, e) } : set?.armor ? { armor: ARMOR } : {}), w: set?.small ? SIDE : PRIME, keep: e.bot ? { smg: 11, rifle: 17, dmr: 26, shotgun: 5, lmg: 20, sniper: 32, rocket: 18 }[gunOf(e, PRIME).kind] : 0 };
  }
  if (g.rules.kits !== 1 || !e) return all(g);
  const { nades, guns, other } = CLASSES[classOf(e)], mine = armsOf(g, e) ? other : guns, none = Object.fromEntries(Object.keys(LOADS).map((k) => [k, 0]));
  return { ...all(g), ...none, nades, w: mine[0][0], ...Object.fromEntries(mine.map(([w, n]) => [WEAPONS[w].special, n])) };
}
/** Has it only just come, and used nothing yet? Then it may still change what it carries. */
const fresh = (g, e) => { const { came = -99 } = e, full = stock(e.lo); return g.t - came < 6 || (g.t - came < 20 && (e.loud ?? -99) < came && (e.soft ?? -99) < came && e.nades >= full.nades && e.nades2 >= full.nades2); };
/** Somebody picks what to carry. It counts from their next life, or at once before it begins, on the way in, or just after they have come. */
export function equip(g, e, lo) {
  if (!carries(g, e) || uneven(g.rules)) return false;
  e.next = cleanLoadout(lo);
  if (!e.dead && (g.range || touring(g) || e.boat || (g.road ? atBox(g, e) : fresh(g, e)))) { const { armor, shield } = e; Object.assign(e, kit(g, e), { cool: 0, fired: 0, armor, shield }); }
  return true;
}
/** A killstreak tops up grenades and any big weapon you hold. */
export function restock(g, e) {
  e.nades = Math.max(e.nades, g.rules.nades);
  if (carries(g, e) && e.lo) for (const [k, n] of Object.entries(stocked(g, e))) e[k] = Math.max(e[k], n);
  else for (const n in LOADS) if (e[n] > 0) e[n] = Math.max(e[n], LOADS[n]);
}
/** Things lying about: which number each one fills, and how full. */
export const PICKS = { rail: ['rails', RAILS], bow: ['bolts', BOLTS], rocket: ['rockets', SPECIALS], shell: ['shells', SHELLS], plate: ['plates', PLATES], zap: ['watts', WATTS], freeze: ['frost', FROST], mini: ['belt', BELT], smg: ['slugs', SLUGS], snipe: ['rounds', ROUNDS], saw: ['fuel', FUEL], musket: ['flint', 1], garand: ['garand', 72], tommy: ['tommy', 180], karbine: ['karbine', 45], mp: ['mp', 192], ammo: ['pouch', 1], gun: ['gun', 1], armor: ['armor', ARMOR], copter: ['copter', 1], salvo: ['salvo', 1] };
export const isPick = (kind) => Object.hasOwn(PICKS, kind);
const wants = (e, kind, g) => (kind === 'ammo' ? short(g, e) : ['copter', 'salvo'].includes(kind) ? !e[kind] : e[PICKS[kind][0]] < loadOf(kind, g));
const SCARCE = { rail: 2, bow: 1.5, rocket: 1.5, snipe: 1.5, plate: 1.5 }; // how much longer the strongest take to come back
const RARE = { copter: [50, 110], salvo: [130, 200] }; // seconds until one first lies about, and until the next after somebody takes it
/** Where: in the middle, or as near as there is room. It depends on the arena alone, so guests know too. */
function middling(map, ...more) {
  const taken = [...more, ...map.picks.map((p) => p.slice(1)), ...map.golds, ...(map.bases ?? [])];
  return clearings(map).filter(([x, z]) => !taken.some(([a, b]) => Math.hypot(a - x, b - z) < 3)).sort((p, q) => Math.hypot(...p) - Math.hypot(...q) || p[0] - q[0] || p[1] - q[1])[0];
}
/** Where the Codskets lie, and nearer the middle the codbows: one for each half, the same turned round, clear of everything else. out: how far, as a part of the way. Every arena has them, made ones too. */
function oldGuns(map, out = 0.5, more = []) {
  const taken = [...more, middling(map), aside(map), ...map.picks.map((p) => p.slice(1)), ...map.golds, ...(map.bases ?? []), ...(map.tanks ?? []), ...(map.cars ?? []), ...(map.feast ?? []), ...map.pads.map((p) => [p.x, p.z])].filter(Boolean);
  const free = clearings(map), at = new Set(free.map((p) => `${p}`)), cost = ([x, z]) => Math.abs(Math.hypot(x, z) - map.size * out) + 0.2 * Math.abs(Math.abs(x) - Math.abs(z));
  const [best] = free.filter(([x, z]) => (z < 0 || (z === 0 && x < 0)) && at.has(`${[-x, -z]}`) && ![[x, z], [-x, -z]].some(([p, q]) => taken.some(([a, b]) => Math.hypot(a - p, b - q) < 4))).sort((p, q) => cost(p) - cost(q) || p[0] - q[0] || p[1] - q[1]);
  return best ? [best, [-best[0], -best[1]]] : [];
}
/** Where the artillery lies: off to one side, as far for both ends, and well away from the copter in the middle. */
function aside(map) {
  const [mx, mz] = middling(map) ?? [0, 0], far = Math.max(8, map.size * 0.42), taken = [...map.picks.map((p) => p.slice(1)), ...map.golds, ...(map.bases ?? []), ...(map.tanks ?? []), ...(map.cars ?? [])];
  const cost = ([x, z]) => Math.abs(z) + Math.abs(Math.hypot(x - mx, z - mz) - far);
  return clearings(map).filter(([x, z]) => !taken.some(([a, b]) => Math.hypot(a - x, b - z) < 3)).sort((p, q) => cost(p) - cost(q) || p[0] - q[0] || p[1] - q[1])[0];
}
const loadOf = (kind, g) => (kind === 'plate' && g?.rules.few ? 2 : PICKS[kind][1]);
/** Somebody with a class: what they had to begin with, of each gun. */
const issued = (g, e) => { const c = CLASSES[classOf(e)]; return { nades: c.nades, guns: armsOf(g, e) ? c.other : c.guns }; };
const short = (g, e) => { const set = g && issue(g, e); if (set && !set.lo) { const full = all(g, set); return Object.keys(LOADS).some((k) => e[k] < full[k] * 0.8) || e.nades < full.nades; } if (g && (six(g) || g.rules.kits === 2)) return carries(g, e) && !!e.lo && Object.entries(stocked(g, e)).some(([k, n]) => e[k] < n * 0.8); if (!g?.rules.kits) return false; const { nades, guns } = issued(g, e); return e.nades < nades || guns.some(([w, n]) => e[WEAPONS[w].special] <= n * 0.8); };
/** A pouch: two fifths of what they had of each, in whole clips, so that what is in the gun stays as it was, and a grenade. */
function refit(g, e) {
  const set = g && issue(g, e);
  if (set && !set.lo) { const full = all(g, set); for (const k of Object.keys(LOADS)) e[k] = Math.max(e[k] || 0, Math.min(full[k], (e[k] || 0) + Math.ceil(full[k] * 0.5))); e.nades = Math.min(full.nades, e.nades + 1); return; }
  if (carries(g, e) && e.lo) { const full = stocked(g, e); for (const w of [PRIME, SIDE]) { const k = WEAPONS[w].special, { clip } = gunOf(e, w); while (e[k] + clip <= full[k]) { e[k] += clip; if (e[k] >= full[k] * 0.4 + clip * 2) break; } } for (const k of ['nades', 'nades2']) e[k] = Math.min(full[k], e[k] + 1); return; }
  if (!g?.rules.kits) return;
  const { nades, guns } = issued(g, e);
  e.nades = Math.min(nades, e.nades + 1);
  for (const [w, n] of guns) { const k = WEAPONS[w].special, clip = WAR[w]?.clip ?? 1; let more = Math.ceil((n * 0.4) / clip) * clip; while (more > 0 && e[k] + more > n) more -= clip; e[k] += more; }
}
export const give = (e, kind, g, n = loadOf(kind, g)) => { if (kind === 'ammo') return refit(g, e); if (kind === 'musket' && !e.flint) e.ram = 0; e[PICKS[kind][0]] = Math.max(+e[PICKS[kind][0]] || 0, n); };

// ---------- two guns ----------
export const HANDS = 2;
const LAST = 30, APART = 3.4; // seconds a gun somebody put down lies there, and how far from where any weapon appears
const KIND = []; for (const k in KINDS) KIND[KINDS[k]] = k; // and back
export const kindOf = (w) => KIND[w], numberOf = (kind) => KINDS[kind];
/** Which guns somebody carries, as weapon numbers. One with nothing left in it is gone. */
export const gunsOf = (g, e) => WEAPONS.map((_, w) => w).filter((w) => (w ? e[WEAPONS[w].special] > 0 : hasGun(g, e)));
const limited = (g) => g.rules.hands > 0 && g.rules.guns !== 'all' && !party(g) && !g.range;
/** Is there no room for this one? */
const laden = (g, e, kind) => limited(g) && kind in KINDS && !(+e[PICKS[kind][0]] > 0) && gunsOf(g, e).length >= HANDS;
/** The gun somebody could swap theirs for, if there is one at their feet: { s, drop }. */
export function offered(g, e, reach = 1.6) {
  if (e.dead || e.off || e.charge > 0) return null;
  let best = null, least = reach;
  for (const [list, drop] of [[g.picks, false], [g.drops, true]]) for (const s of list) {
    const d = Math.hypot(s.x - e.x, s.z - e.z);
    if (!s.wait && d < least && Math.abs(e.y - s.y) < 1.2 && laden(g, e, s.kind)) [least, best] = [d, { s, drop }];
  }
  return best;
}
/** Somebody has taken what was there: when, and where, will the next one be? */
function takenFrom(g, e, s) {
  const all = moves(g, s.kind) ? g.picks.filter((p) => p.kind === s.kind) : [s];
  s.wait = Infinity;
  const next = all[(all.indexOf(s) + 1) % all.length];
  Object.assign(next, { wait: backIn(g, s.kind), turn: ++g.shotId });
  (e.owes ??= {})[s.kind] = [next, next.turn]; // where it goes back to if they die with it
}
/** Whoever had these guns is dead: each is back where it appears at once, unless another has turned up there since. */
function giveBack(g, e) {
  for (const w of gunsOf(g, e)) { const [s, turn] = e.owes?.[KIND[w]] ?? []; if (s && s.turn === turn && s.wait > 0) s.wait = 0; }
  e.owes = {};
}
/** Put a gun down: near, where anyone can reach it, but clear of where any weapon or golden cod appears. */
function layDown(g, e, w) {
  const n = w ? e[WEAPONS[w].special] : 1, { map } = g, busy = [...g.picks, ...g.golds];
  let at = null, most = -1;
  for (const r of [1.5, 2.3, 3.2, 4.2, 5.5, 7]) for (let i = 0; i < 12 && most < APART; i++) {
    const a = e.yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.52, x = e.x - Math.sin(a) * r, z = e.z - Math.cos(a) * r;
    if (Math.max(Math.abs(x), Math.abs(z)) > map.size - 1) continue;
    const y = floorAt(map, x, z, e.y + 0.6);
    if (Math.abs(y - e.y) > 1.3 || !roomAt(map, x, y, z) || map.pads.some((p) => Math.hypot(p.x - x, p.z - z) < 2.4) || rayWorld(map, e.x, e.y + 0.8, e.z, (x - e.x) / r, (y - e.y) / r, (z - e.z) / r, r) < r - 0.1) continue;
    const room = Math.min(APART, ...busy.map((s) => Math.hypot(s.x - x, s.z - z) + Math.abs((s.y ?? y) - y)), ...g.drops.map((s) => (Math.hypot(s.x - x, s.z - z) < 1.3 ? 1 : APART)));
    if (room > most) [most, at] = [room, [x, y, z]];
  }
  const owes = e.owes?.[KIND[w]]; // it goes with the gun
  if (e.owes) delete e.owes[KIND[w]];
  if (w) e[WEAPONS[w].special] = 0; else e.gun = false;
  const [x, y, z] = at ?? [e.x, e.y, e.z];
  g.drops.push({ id: ++g.shotId, kind: KIND[w], n, x: r2(x), y: r2(y), z: r2(z), t: g.t, owes });
  if (g.drops.length > 24) g.drops.shift();
}
/** Put one down and take the other up. out: which goes, if not the one in hand. */
export function swapGun(g, e, { s, drop }, out = e.w) {
  const mine = gunsOf(g, e);
  if (!mine.includes(out)) out = mine[0];
  if (drop) g.drops.splice(g.drops.indexOf(s), 1); else takenFrom(g, e, s);
  if (drop) (e.owes ??= {})[s.kind] = s.owes;
  layDown(g, e, out);
  give(e, s.kind, g, s.n);
  if (drop && s.kind === 'musket') e.ram = RAM; // nobody leaves a loaded one lying about, or swapping would be quicker than loading
  Object.assign(e, { w: KINDS[s.kind], deep: false, burst: 0, reload: 0, cool: Math.max(e.cool, 0.3), ...(s.kind === 'gun' ? { mag: MAG } : s.kind === 'shell' ? { barrels: 2 } : {}) });
  g.events.push({ type: 'pick', id: e.id, kind: s.kind, lost: out, ...(drop ? { n: s.n } : {}) });
}
/** Give somebody a gun they have earned. With no room, it takes the place of the one they aren't holding. */
function grant(g, e, kind) {
  const out = laden(g, e, kind) ? gunsOf(g, e).filter((w) => w !== e.w)[0] : undefined;
  if (out !== undefined) layDown(g, e, out);
  give(e, kind);
  g.events.push({ type: 'pick', id: e.id, kind, earned: true, full: false, ...(out === undefined ? {} : { lost: out }) });
}
/** What bots think each is worth. */
const VALUE = { rail: 3, bow: 2.1, rocket: 3, musket: 1.7, snipe: 2, mini: 2, armor: 2.2, shell: 1.6, gun: 1.3, zap: 1, freeze: 1.3, smg: 1.2, plate: 1, saw: 1, copter: 4, salvo: 4 };
/** The gun a bot would give up for this one, or undefined. */
const poorer = (g, e, kind) => { const [w] = gunsOf(g, e).sort((a, b) => VALUE[KIND[a]] - VALUE[KIND[b]]); return VALUE[KIND[w]] < VALUE[kind] - 0.1 ? w : undefined; };
/** Does a bot want this? */
const covets = (g, e, kind) => wants(e, kind, g) && (!laden(g, e, kind) || poorer(g, e, kind) !== undefined);

const EARN = 2; // kills in one life for each weapon, when that is how you get them
const PRIZES = ['smg', 'plate', 'saw', 'shell', 'zap', 'freeze', 'musket', 'snipe', 'bow', 'mini', 'rocket', 'rail'];
/** The next weapon on the way up, or everything refilled once you have them all. */
function earn(g, e) {
  if (g.rules.guns !== 'streaks' || e.dead || e.streak % EARN) return;
  const all = PRIZES.filter((k) => allows(g, KINDS[k])), next = limited(g) ? all[e.streak / EARN - 1] : all.find((k) => !(e[PICKS[k][0]] > 0));
  if (next) return grant(g, e, next);
  for (const kind of all.filter((k) => !limited(g) || e[PICKS[k][0]] > 0)) {
    give(e, kind);
    g.events.push({ type: 'pick', id: e.id, kind, earned: true, full: !next });
  }
}
/** Anywhere on the ground that can be swum to from a spawn, with a little room round it. */
const open = new WeakMap();
export function clearings(map) {
  const whole = map.whole ?? map;
  if (!open.has(whole)) {
    const N = whole.size * 2, { L } = levels(whole), all = (whole.starts ?? [whole.spawns[0]]).map((p) => flood(whole, ...p)), list = []; // from more than one place, if the ways between are shut to begin with
    const ok = (i, j) => i >= 0 && j >= 0 && i < N && j < N && all.some((from) => from[(j * N + i) * L] >= 0);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const x = i + 0.5 - whole.size, z = j + 0.5 - whole.size;
      if (ok(i, j) && ok(i + 1, j) && ok(i - 1, j) && ok(i, j + 1) && ok(i, j - 1) && !(whole.kegs ?? []).some(([a, b]) => Math.hypot(a - x, b - z) < 1.6)) list.push([x, z]);
    }
    open.set(whole, list);
  }
  return open.get(whole);
}
const CROWD = 12; // with more than this, the eight usual places aren't enough
export function spawn(g, e) {
  let best = g.map.spawns[0];
  if (g.rally) best = [g.tanks[e.team].x, g.tanks[e.team].z];
  let far = -1;
  // With flags, or at the start, a team appears on its own side.
  const near = e.dummy ? [e.dummy.at] : g.teams?.length === 2 && (g.flags.length || g.bomb || g.t < 1) ? g.map.spawns.filter(([x, z]) => (e.team ? z > 0 : z < 0) && (x || g.t < 1 || g.bomb)) // later, not right beside their cod
     : [...g.map.spawns];
  const land = front(g) ? landAt(g, e.team) : null, sea = front(g) && !land;
  if (six(g)) { const all = places(g, e, g.t < 1); near.splice(0, near.length, ...Array.from({ length: 6 }, () => all[Math.floor(random(g) * all.length)])); } else if (front(g)) { const all = within(g, land ?? g.map.front.lines[1].attack); near.splice(0, near.length, ...Array.from({ length: 10 }, () => all[Math.floor(random(g) * all.length)])); } else if (g.wave) { // together, by whoever is still standing
    const by = g.ents.find((o) => o !== e && !o.zombie && !o.off && !o.dead), [hx, hz] = by ? [by.x, by.z] : g.home;
    const close = clearings(g.map).filter(([x, z]) => Math.hypot(x - hx, z - hz) < 7 && !(by && Math.abs(groundAt(g.map, x, z) - groundAt(g.map, hx, hz)) > 2));
    near.splice(0, near.length, ...(close.length ? Array.from({ length: 6 }, () => close[Math.floor(random(g) * close.length)]) : [g.home]));
  } else if (g.sectors.length || (g.t < 1 && g.teams?.length > 2)) {
    const all = g.t < 1 ? placesAt(g, e.team, -1, true) : placesAt(g, e.team, returnTo(g, e));
    if (all.length) near.splice(0, near.length, ...Array.from({ length: 14 }, () => all[Math.floor(random(g) * all.length)]));
  } else if (!e.dummy && g.map.id !== YARD.id && g.ents.filter((o) => !o.off).length > CROWD) {
    const all = clearings(g.map), edge = g.map.size * 0.45, early = g.teams && (g.t < 1 || g.bomb);
    const mine = near.length === g.map.spawns.length ? all : all.filter(([, z]) => (e.team ? z > (early ? edge : 0) : z < (early ? -edge : 0)));
    for (let i = 0; i < 16 && mine.length; i++) near.push(mine[Math.floor(random(g) * mine.length)]);
  }
  if (!g.rally) for (const s of near) {
    let d = 99;
    for (const o of g.ents) if (o !== e && o.hp > 0) {
      const far = Math.hypot(o.x - s[0], o.z - s[1]);
      if (!allies(g, o, e)) d = Math.min(d, far);
      else if (far < 3) d -= 12; // teammates only need room to swim
    }
    d += random(g) * 6;
    if (d > far) [far, best] = [d, s];
  }
  const up = best[2]; // on a path or a floor, not on the ground
  if (g.teams) best = best.map((v) => v + (random(g) - 0.5) * (up === undefined ? 1.4 : 0.6));
  const y = up === undefined ? groundAt(g.map, best[0], best[1]) : floorAt(g.map, best[0], best[1], up + 0.4);
  Object.assign(e, { ...kit(g, e), broken: false, dazed: 0, mass: 0, ...(g.food || g.king ? { big: 1 } : {}), hunger: undefined, boat: 0, x: best[0], y, z: best[1], px: best[0], py: y, pz: best[1], vy: 0, vx: 0, vz: 0, hp: MAX_HP, dead: 0, shield: SHIELD, hurt: 0, pitch: 0, yaw: Math.atan2(best[0], best[1]), aim: null, seen: 0, think: 0, side: 1, field: null, goal: null });
  if (e.dummy) Object.assign(e, { yaw: Math.PI, shield: 0, armor: e.dummy.armor ?? 0, y: e.dummy.at[2] ?? y });
  e.off = false;
  firstAgain(e);
  if (lamped(g, e)) e.torch ??= true; else e.torch = undefined;
  e.came = g.t;
  if (sea) { e.boat = seatFor(g, e, () => random(g)); ferry(g, e); Object.assign(e, { px: e.x, py: e.y, pz: e.z, yaw: Math.PI }); } else if (front(g)) e.yaw = e.team ? 0 : Math.PI;
  if (flownIn(g, e)) { e.boat = seatIn(g, e); ferried(g, e); Object.assign(e, { px: e.x, py: e.y, pz: e.z, yaw: facing(heli(g), e.boat) }); }
  e.chute = +!!(front(g) && !e.team && g.map.front.air); // out of a plane
  if (e.chute) { e.y = e.py = y + 34 + random(g) * 14 + (g.t < 1 ? random(g) * 22 : 0); e.grounded = false; }
  e.life++;
  g.events.push({ type: 'spawn', id: e.id, x: e.x, z: e.z, ...(e.chute ? { y: r2(e.y), chute: 1 } : up === undefined ? {} : { y }), ...(e.boat ? { boat: e.boat } : {}), yaw: e.yaw, life: e.life });
}
/** In a landing craft, or on the black copter. */
const ferried = (g, e) => (six(g) ? aboard(g, e) : ferry(g, e));
/** C-Day: somebody would rather be on the other side. While they are out, before it begins or in their first moments. A bot changes places with
 *  them, so that there are as many of each as before. Returns who has moved, or null. */
export function crossOver(g, e, team) {
  if (six(g) && !g.winner && e.dead && !e.team && team === 1 && !e.off) { e.team = 1; spawn(g, e); return [e.id]; } // one of the Six has only one life, but may fight on for the others
  if (!(front(g) || six(g)) || g.winner || ![0, 1].includes(team) || team === e.team || e.off) return null;
  if (!e.dead && !touring(g) && !e.boat && g.t - (e.came ?? -99) > 6) return null;
  const them = g.ents.filter((o) => !o.off && o.team === team), bots = them.filter((o) => o.bot), o = bots.find((b) => b.dead) ?? bots.find((b) => !b.tank && !b.ride && !b.aboard) ?? bots[0];
  if (!o && them.length > g.ents.filter((p) => !p.off && p.team === e.team).length) return null; // only people there, and more of them already
  for (const [who, to] of [[e, team], ...(o ? [[o, e.team]] : [])]) {
    if (who.tank || who.ride || who.aboard) leave(g, who);
    Object.assign(who, { team: to, aim: null, goal: null, plan: null });
    if (!who.dead) spawn(g, who);
  }
  return [e.id, ...(o ? [o.id] : [])];
}
/** Clear places in a part of the arena: [x0, z0, x1, z1]. */
function within(g, box) {
  if (Array.isArray(box[0])) return box.flatMap((b) => within(g, b));
  const [a, b, c, d] = box;
  g.fields ??= new Map();
  const key = `${a},${b},${c},${d}`;
  if (!g.fields.has(key)) g.fields.set(key, clearings(g.map).filter(([x, z]) => x >= a && x <= c && z >= b && z <= d));
  return g.fields.get(key);
}

/** What the player's crosshair is near, within `cone` radians: for aim help. */
export function target(g, e, cone) {
  let best = null;
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.shield > 0 || allies(g, o, e)) continue;
    const dx = o.x - e.x, dy = o.y + middle(o) - e.y - eyes(e), dz = o.z - e.z;
    const dist = Math.hypot(dx, dy, dz);
    const yaw = turnTo(e.yaw, Math.atan2(-dx, -dz));
    const pitch = Math.asin(dy / dist) - e.pitch;
    const off = Math.hypot(yaw, pitch);
    if (off < cone + 0.5 / dist && (!best || off < best.off) && !(dist > 6 && hidden(g, o)) && helps(g, o, dist) && shown(g, e, o, dist) && sees(g.map, e, o)) best = { id: o.id, yaw, pitch, off, dist, size: Math.atan(0.5 / dist) };
  }
  return best;
}

/** Send something from the gun's mouth, aimed so that it meets the middle of the view. */
/** Heave the big one: slow, and up before it comes down. */
function lob(g, e, dir, ago) {
  const [fx, , fz] = heading(e.yaw), wall = rayWorld(g.map, e.x, e.y + eyes(e), e.z, fx, 0, fz, 1.2) - 0.5; // not through a wall in our face
  const out = Math.max(0, Math.min(0.7, wall));
  const s = { id: ++g.shotId, ago, by: e.id, x: e.x + fx * out, y: e.y + eyes(e), z: e.z + fz * out, vx: dir[0] * LOB, vy: dir[1] * LOB + LOFT, vz: dir[2] * LOB, life: 8, spin: random(g) * 6, rocket: true, big: true };
  g.shots.push(s);
  g.events.push({ type: 'shot', id: e.id, shot: { ...s } });
}
/** How high to aim so that it comes down `far` metres away, `up` metres above our eyes. */
function lobAt(far, up) {
  let best = 0, least = Infinity;
  for (let p = -0.7; p < 0.8; p += 0.04) {
    const t = far / (LOB * Math.cos(p)), off = Math.abs((LOB * Math.sin(p) + LOFT) * t - (SINK / 2) * t * t - up);
    if (off < least) [least, best] = [off, p];
  }
  return best;
}
/** The machine gun on a tank, or on its own three legs. In Hard Cod it has a belt that runs out, and changing that takes a while: nobody can
 *  hold a beach by never letting go. One that has been left alone for as long is full again. */
export const BELTS = { nest: [120, 5.5], slow: [160, 5.5], other: [70, 4.5] }; // how many, and the seconds to change it
export const beltOf = (t) => (t.kind === 'nest' ? (t.slow ? BELTS.slow : BELTS.nest) : BELTS.other);
/** Seconds between shots: the MG cod tears through twenty a second, as fast as sixty steps in one allow. The Cod .30, which the Americans have in the Bilge, does ten, and each hits harder. */
export const beatOf = (t) => (t?.kind === 'nest' && !t.slow ? 0.045 : 0.095);
export const beltLeft = (g, t) => (g.t < (t.fed ?? 0) ? 0 : g.t - (t.shot ?? -99) > beltOf(t)[1] ? beltOf(t)[0] : t.belt ?? beltOf(t)[0]);
export function roofGun(g, e, dir, ago = 0) {
  if (e.cool > 0) return null;
  const on = rideOf(g, e);
  if (g.rules.hard && on) {
    if (g.t < (on.fed ?? 0) - (e.remote ? 0.4 : 0)) return null; // theirs may have been ready a moment before ours
    on.belt = (g.t < (on.fed ?? 0) ? beltOf(on)[0] : beltLeft(g, on)) - 1;
    on.shot = g.t;
    if (on.belt <= 0) { Object.assign(on, { belt: beltOf(on)[0], fed: g.t + beltOf(on)[1] }); g.events.push({ type: 'load', id: e.id, belt: true }); }
  }
  e.cool = beatOf(on);
  e.dug = rideOf(g, e)?.kind === 'nest'; // steadier
  e.loud = g.t;
  launch(g, e, stray(e, dir), ago, SPEEDS.mg, { mg: true, ...(on?.slow ? { slow: true } : {}) });
  return 'fire';
}
function launch(g, e, dir, ago, speed, more) {
  const [fx, , fz] = heading(e.yaw);
  const top = e.y + eyes(e);
  const mid = !!e.ride || !!more.bolt || (g.rules.hard && e.deep), side = mid ? 0 : lefty(g, e) ? -0.28 : 0.28, on = e.ride ? 1 : 0.7; // out of the barrel, which is right in front of us at a machine gun or along the sights
  const mx = e.x + fx * on - fz * side, my = top - (e.ride ? 0.2 : mid ? 0.12 : 0.24), mz = e.z + fz * on + fx * side;
  let reach = more.dart ? rayGround(g.map, e.x, top, e.z, dir, 90) : rayWorld(g.map, e.x, top, e.z, ...dir, 90); // one that goes through walls keeps to the crosshair beyond them
  for (const o of g.ents) {
    if (o === e || o.dead || shut(g, o) || spared(g, o, e.id)) continue;
    const q = hitAt(g, o, ago);
    const along = (q.x - e.x) * dir[0] + (q.y + middle(q) - top) * dir[1] + (q.z - e.z) * dir[2];
    if (along > 1 && along < reach && bodyDistance(q, e.x + dir[0] * along, top + dir[1] * along, e.z + dir[2] * along) < 0.5) reach = along;
  }
  if (g.tanks.length) [reach] = rayTank(g, e.x, top, e.z, dir, reach, e.id);
  reach = Math.max(reach, 2);
  const d = [e.x + dir[0] * reach - mx, top + dir[1] * reach - my, e.z + dir[2] * reach - mz];
  const len = Math.hypot(...d);
  const s = { id: ++g.shotId, ago, by: e.id, x: mx, y: my, z: mz, vx: (d[0] / len) * speed, vy: (d[1] / len) * speed, vz: (d[2] / len) * speed, life: SHOT_LIFE, spin: random(g) * 6, ...more };
  g.shots.push(s);
  g.events.push({ type: 'shot', id: e.id, shot: { ...s } });
  if (g.rules.hard) pinDown(g, e, s, more.rocket ? 0.6 : more.mg || more.mini ? 0.45 : 0.32);
}
/** In Hard Cod, bots who are shot at keep their heads down: they aim worse for a while. People see and feel it instead (main.js). */
function pinDown(g, e, s, much) {
  for (const o of g.ents) if (o.bot && !o.dead && !o.off && o !== e && !allies(g, o, e) && nearMiss(o, s)) o.pinned = Math.min(1, (o.pinned ?? 0) + much);
}
/** Does a shot, from x, y, z on its way vx, vy, vz, go by near enough to make you duck? */
export function nearMiss(o, s) {
  const v = Math.hypot(s.vx, s.vy, s.vz) || 1, d = [s.vx / v, s.vy / v, s.vz / v], q = [o.x - s.x, o.y + middle(o) - s.y, o.z - s.z], along = q[0] * d[0] + q[1] * d[1] + q[2] * d[2];
  return along > 0 && along < (s.mg ? 110 : 70) && Math.hypot(...q.map((n, i) => n - d[i] * along)) < (s.mg ? 3 : 2.1); // a machine gun is felt from further off
}
/** Where shots hurt their own side, is one of ours in the way, up to `far` metres off? Bots hold their fire then. */
function mateAhead(g, e, far) {
  if (!g.rules.friendly || !g.teams) return false;
  const [fx, , fz] = heading(e.yaw);
  return g.ents.some((o) => { if (o === e || o.dead || o.off || !allies(g, o, e)) return false; const dx = o.x - e.x, dz = o.z - e.z, along = dx * fx + dz * fz; return along > 0 && along < far && Math.abs(dx * fz - dz * fx) < 0.7 + along * 0.05; });
}
/** Pull the trigger of whatever is held. Returns what happened: 'fire', 'charge' or null.
 *  ago: how far in the past the shooter saw everyone else. */
export function fire(g, e, dir, ago = 0) {
  if (!paired(g, e)) return pull(g, e, dir, ago);
  const keys = ['mag', 'barrels', 'ram', WEAPONS[e.w].special].filter(Boolean), had = keys.map((k) => e[k]), first = !e.hand, from = g.events.length, did = pull(g, e, dir, ago);
  if (did !== 'fire') return did;
  if (first) { // the other one has been loaded all along, so this costs nothing, and nothing has to be changed
    keys.forEach((k, i) => { e[k] = had[i]; });
    e.reload = 0;
    e.cool = Math.min(e.cool, beatOfTwo(e));
    for (let i = g.events.length - 1; i >= from; i--) if (['reload', 'break'].includes(g.events[i].type) && g.events[i].id === e.id) g.events.splice(i, 1);
  } else if (!(e.cool > 2 * beatOfTwo(e) + 0.01)) e.cool = Math.min(e.cool, beatOfTwo(e)); // unless it is being loaded
  e.hand = +first;
  return did;
}
// A gun in each fin (silly.js): they take turns, so there are twice as many shots, twice as quickly. `e.hand` is whose turn it is.
/** Has e two of what it holds? The Railcod takes its time over one. */
export const paired = (g, e) => silly(g.rules, 'twins') && !party(g) && !e.zombie && !e.ride && !e.tank && e.w !== 1 && !slapping(g, e);
/** Is it the turn of the one on the left? */
export const lefty = (g, e) => !!e.hand && paired(g, e);
/** Seconds from one of them to the other. */
const beatOfTwo = (e) => (warOf(e)?.every ?? { 0: 0.15, 2: 0.95, 3: 0.3, 4: 0.75, 5: 0.095, 6: 0.03, 7: HUSH, 8: BOLT, 9: TOOTH, 10: 0.5, [BOW]: DRAW, [FREEZER]: 0.095 }[e.w] ?? 0.3) / 2;
function pull(g, e, dir, ago) {
  if (slapping(g, e)) return slap(g, e, ago);
  if (e.cool > 0 || e.charge > 0) return null;
  const { special } = WEAPONS[e.w];
  if (!usable(g, e, e.w)) { // nothing left: to the other gun
    e.w = hasGun(g, e) ? 0 : Math.max(0, loaded(e)); // or, with nothing at all, a slap
    g.events.push({ type: 'empty', id: e.id });
    return null;
  }
  if (!special && e.reload > 0) return null;
  if (e.w !== 7 && !silenced(g, e)) e.loud = g.t; else e.soft = g.t; // others may hear where that was, from far off or only from near
  if (six(g) && !e.team && !e.bot) g.ops.free = g.t;
  e.shield = 0;
  if (e.w === 1) {
    e.charge = chargeOf(e);
    g.events.push({ type: 'charge', id: e.id, deep: true });
    return 'charge';
  }
  if (e.w === 2) {
    if (e.deep && !g.rules.hard) {
      if (!endless(g) && e.rockets < costOf(e)) { e.cool = 0.4; g.events.push({ type: 'short', id: e.id }); return null; }
      if (!endless(g)) e.rockets -= costOf(e);
      e.cool = 1.7;
      lob(g, e, dir, ago);
      return 'fire';
    }
    if (!endless(g)) e.rockets--;
    e.cool = g.rules.kits === 1 ? TUBE : 0.95;
    const lock = lockOn(g, e, dir);
    launch(g, e, g.rules.hard && !e.bot ? stray(e, dir, true) : dir, ago, ROCKET_SPEED, { rocket: true, life: 3, ...(lock ? { seek: lock.by, ...(slips(e) ? { slip: true } : {}) } : {}) });
    return 'fire';
  }
  if (e.w === 3) {
    const both = !!e.deep && !g.rules.hard && e.barrels > 1 && (endless(g) || e.shells > 1);
    e.barrels -= both ? 2 : 1;
    if (!endless(g)) e.shells -= both ? 2 : 1;
    e.cool = 0.3;
    if (e.barrels <= 0 || !(e.shells > 0)) { // break it open: two fresh ones
      Object.assign(e, { barrels: 2, cool: BREAK });
      g.events.push({ type: 'break', id: e.id });
    }
    scatter(g, e, dir, ago, both);
    return 'fire';
  }
  if (e.w === 4) { // flat, or on its edge, which rolls
    if (!endless(g)) e.plates--;
    e.cool = 0.75;
    launch(g, e, dir, ago, e.deep ? ROLL_SPEED : PLATE_SPEED, { plate: true, edge: !!e.deep, life: 5, left: BOUNCES });
    return 'fire';
  }
  if (e.w === 5) {
    if (!endless(g)) e.watts--;
    e.cool = 0.095;
    zap(g, e, dir, ago);
    return 'fire';
  }
  if (e.w === FREEZER) {
    if (!endless(g)) e.frost--;
    e.cool = 0.095;
    chill(g, e, dir, ago);
    return 'fire';
  }
  if (e.w === 7) {
    if (!endless(g)) e.slugs--;
    const dry = !endless(g) && e.slugs > 0 && e.slugs % CLIP === 0;
    e.cool = dry ? SWAP : HUSH;
    if (dry) g.events.push({ type: 'reload', id: e.id, w: 7, dry: true });
    launch(g, e, stray(e, dir, g.rules.hard), ago, SPEEDS.smg, { smg: true, life: g.rules.hard ? 90 / SPEEDS.smg : CLOSE, x0: e.x, z0: e.z });
    return 'fire';
  }
  if (e.w === 8) { // scoped, it goes exactly where you look
    if (!endless(g)) e.rounds--;
    e.cool = BOLT;
    snipe(g, e, e.deep || e.bot ? dir : stray(e, dir, g.rules.hard), ago);
    return 'fire';
  }
  if (e.w === 10) { // one ball, and then it is a spear until it is loaded again
    if (e.ram > 0 || (e.deep && !g.rules.hard)) return slap(g, e, ago);
    e.ram = RAM;
    e.cool = 0.5;
    snipe(g, e, stray(e, dir, g.rules.hard), ago, true);
    return 'fire';
  }
  const gun = gunOf(e);
  if (gun) {
    e.planted = Math.hypot(e.vx || 0, e.vz || 0) < 1.2; // keeping still steadies a heavy one
    const n = endless(g) ? 1 : --e[special], out = !endless(g) && n > 0 && n % gun.clip === 0;
    e.cool = out ? gun.load : gun.every;
    if (gun.kind === 'rocket') { const lock = lockOn(g, e, dir); launch(g, e, stray(e, dir), ago, gun.speed, { rocket: true, arm: gun.code, life: 4, ...(lock ? { seek: lock.by, ...(slips(e) ? { slip: true } : {}) } : {}) }); } else if (gun.pellets) { e.bloom = Math.min(6, e.bloom + 1); e.fired++; scatter(g, e, dir, ago, false, gun); } else launch(g, e, stray(e, dir), ago, gun.speed, { arm: gun.code, x0: e.x, z0: e.z, ...(gun.pierce ? { dart: true, life: 0.4 } : {}) });
    if (out) g.events.push({ type: 'reload', id: e.id, w: e.w, dry: true });
    return 'fire';
  }
  if (WAR[e.w]) {
    const { how, clip, every, load, speed } = WAR[e.w], n = endless(g) ? 1 : --e[special], out = !endless(g) && n > 0 && n % clip === 0;
    e.cool = out ? load : e.bot && e.w === 11 ? 0.45 + random(g) * 0.4 : every;
    launch(g, e, stray(e, dir, g.rules.hard), ago, speed, { [how]: true, x0: e.x, z0: e.z });
    if (out) g.events.push({ type: 'reload', id: e.id, w: e.w, dry: true });
    return 'fire';
  }
  if (e.w === BOW) {
    if (!endless(g)) e.bolts--;
    e.cool = DRAW;
    launch(g, e, dir, ago, FLIES, { bolt: true, life: 4 });
    return 'fire';
  }
  if (e.w === 9) {
    if (!endless(g)) e.fuel--;
    e.cool = TOOTH;
    saw(g, e, dir, ago);
    return 'fire';
  }
  if (e.w === 6) { // it has to be spinning, and the other trigger only spins it
    if ((e.deep && !g.rules.hard) || (!e.remote && e.spin < 1)) return null;
    if (!endless(g)) e.belt--;
    e.cool = 0.03; // thirty a second
    launch(g, e, stray(e, dir, g.rules.hard), ago, SPEEDS.mini, { mini: true });
    return 'fire';
  }
  if (e.burst > 0) e.burst--;
  else if (e.deep && !e.bot && !g.rules.hard) e.burst = 2;
  e.cool = e.bot ? (e.level ?? g.level).every * (0.8 + random(g) * 0.5) : e.burst > 0 ? 0.06 : e.deep && !g.rules.hard ? 0.4 : 0.15;
  if (!e.bot || e.only !== undefined) dir = stray(e, dir, g.rules.hard);
  if (g.rules.ammo === 'normal') e.mag--;
  if (e.mag <= 0) {
    e.burst = 0;
    e.reload = RELOAD;
    g.events.push({ type: 'reload', id: e.id });
  }
  launch(g, e, dir, ago, SPEEDS.shot, { tight: !!e.deep && !g.rules.hard });
  return 'fire';
}
export const TUBE = 5; // seconds to load a rocket in 1944, by yourself
const LOCK = 0.17, VEER = 2.6; // radians from the middle of the view that will do, and how fast a rocket can turn after it
/** The cod copter that a rocket fired this way would follow, if any: an enemy's, near enough the middle, with nothing between. */
export function lockOn(g, e, dir) {
  if (!g.copters.length) return null;
  const from = [e.x, e.y + eyes(e), e.z];
  let best = null, least = LOCK;
  for (const c of g.copters) {
    if (c.by === e.id || spared(g, g.ents[c.by], e.id)) continue;
    const p = copterNow(g, c), to = [p.x - from[0], p.y - from[1], p.z - from[2]], far = Math.hypot(...to), off = Math.acos(Math.min(1, to.reduce((n, v, i) => n + v * dir[i], 0) / far));
    if (far < 90 && off < least && rayWorld(g.map, ...from, ...to.map((v) => v / far), far) > far - 2) [least, best] = [off, c];
  }
  return best;
}
/** Will the copter slip this one? One in three: two that hit bring it down, so on average it takes three. It goes by how many this cod has
 *  fired at copters, so that its own device and the host agree, and the rest are told. */
const SLIP = 1 / 3, JINK = 15; // and how near it has got when the copter throws itself aside
function slips(e) { const n = (e.sought = (e.sought ?? 0) + 1), v = Math.sin(n * 12.9898 + e.id * 78.233 + (e.life ?? 0) * 37.719) * 43758.5453; return v - Math.floor(v) < SLIP; }
/** A rocket turns after what it is locked on to. Where that is depends on the time alone, so everybody sees it fly the same way. */
function veer(g, s, dt) {
  const c = g.copters.find((q) => q.by === s.seek);
  if (!c) return;
  const p = copterNow(g, c), v = Math.hypot(s.vx, s.vy, s.vz), to = [p.x - s.x, p.y - s.y, p.z - s.z], far = Math.hypot(...to) || 1;
  if (s.slip && far < JINK) { s.seek = undefined; [s.vx, s.vy, s.vz] = [s.vx * 0.86 + s.vz * 0.45, s.vy - v * 0.3, s.vz * 0.86 - s.vx * 0.45]; g.events.push({ type: 'jink', id: c.by, x: r2(p.x), y: r2(p.y), z: r2(p.z) }); return; } // past it, and down
  const now = [s.vx / v, s.vy / v, s.vz / v], want = to.map((q) => q / far);
  const off = Math.acos(Math.max(-1, Math.min(1, now.reduce((n, q, i) => n + q * want[i], 0)))), k = off < 1e-3 ? 1 : Math.min(1, (VEER * dt) / off), next = now.map((q, i) => q + (want[i] - q) * k), len = Math.hypot(...next) || 1;
  [s.vx, s.vy, s.vz] = next.map((q) => (q / len) * v);
}
/** How far, in radians, the cod gun may stray: more the longer it is held, hardly at all in a burst. */
const wildness = (e, gun) => (e.deep ? gun.aim * (e.planted ? gun.still : 1) : gun.hip) + gun.climb * Math.min(e.bloom, 6) * (e.deep ? 1 : 1.3);
export const spreadOf = (e, hard = false) => (gunOf(e) && !e.ride ? wildness(e, gunOf(e)) : hard && !e.ride ? (HIP[e.w]?.[e.deep ? 1 : 0] * (e.w ? 1 : 1 + 0.18 * e.bloom) || 0) + (e.w === 6 ? swimmingly(e) * 0.7 : 0) : e.ride ? 0.02 - 0.008 * !!e.dug : e.w === 6 ? 0.02 + 0.004 * e.bloom + swimmingly(e) : e.w === 7 ? 0.05 : e.w === 8 ? (e.deep ? 0 : 0.14) : e.w === 10 ? 0.012 : WAR[e.w] ? [0.01, 0.034, 0.007, 0.03][e.w - 11] * (e.deep ? 0.5 : 1) : e.deep || e.burst > 0 ? 0.007 : 0.015 + 0.0075 * e.bloom);
/** In Hard Cod: from the hip, and down the sights. */
/** What a minigun does to somebody who swims along with it. */
const swimmingly = (e) => 0.055 * Math.min(1, Math.hypot(e.vx || 0, e.vz || 0) / 7);
const HIP = { 0: [0.05, 0.004], 2: [0.05, 0], 3: [0.11, 0.06], 6: [0.065, 0.02], 7: [0.06, 0.009], 8: [0.16, 0], 10: [0.09, 0.006], 11: [0.05, 0.002], 12: [0.058, 0.012], 13: [0.055, 0.001], 14: [0.056, 0.01] };
/** The same shot strays the same way for everyone, since it depends only on how many came before it. */
function stray(e, dir, hard = false) {
  const wide = spreadOf(e, hard), n = ++e.fired, luck = (k) => { const v = Math.sin(n * k + e.life * 7.3) * 43758.5453; return v - Math.floor(v); };
  const r = wide * luck(12.9898), a = luck(78.233) * 6.2832, right = [Math.cos(e.yaw), 0, -Math.sin(e.yaw)];
  const up = [right[1] * dir[2] - right[2] * dir[1], right[2] * dir[0] - right[0] * dir[2], right[0] * dir[1] - right[1] * dir[0]];
  e.bloom = Math.min(6, e.bloom + 1);
  const d = dir.map((v, i) => v + right[i] * Math.cos(a) * r + up[i] * Math.sin(a) * r), len = Math.hypot(...d);
  return d.map((v) => v / len);
}
/** The microwave: heats whoever is nearest the middle of its beam, until they burst into cod sticks. */
function beamed(g, e, dir, ago) { // whoever is nearest the middle of a beam like that
  const top = e.y + eyes(e);
  let best = null, least = 0.3;
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.shield > 0 || spared(g, o, e.id)) continue;
    const q = seenAs(g, o, ago), d = [q.x - e.x, q.y + middle(q) - top, q.z - e.z], len = Math.hypot(...d);
    if (len > OVEN) continue;
    const off = Math.acos(Math.max(-1, Math.min(1, (d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2]) / (len || 1)))) - 0.35 / Math.max(0.6, len);
    if (off < least && sees(g.map, e, q)) [least, best] = [off, o];
  }
  return best;
}
/** The Flash Freezer: the other way round. Whoever is cold right through is a block of ice until they thaw, and anything that hurts them is the end of them. */
function chill(g, e, dir, ago) {
  const o = beamed(g, e, dir, ago), tough = o?.zombie ? BREEDS[o.score]?.tough ?? 1 : 1, can = !!o && !o.tank && tough < 20 && !(o.frozen > 0) && !(o.thawed > 0);
  if (can) Object.assign(o, { cold: Math.min(1, (o.cold ?? 0) + (0.1 / CHILL / Math.sqrt(Math.max(1, tough))) * (o.big > 1.5 ? 0.7 : 1)), chilled: 0.25, heat: 0 });
  g.events.push({ type: 'frost', id: e.id, to: o?.id ?? -1, cold: o && !(o.frozen > 0) ? r2(o.cold ?? 0) : 0 });
  if (can && !g.guest && o.cold >= 0.999) { freeze(g, o, e.id); g.events.push({ type: 'freeze', id: o.id, by: e.id, air: +!!o.brittle }); }
}
/** Solid, from now on. In the air, it won't survive the landing. */
export function freeze(g, e, by) { Object.assign(e, { frozen: THAW, froze: by, cold: 0, heat: 0, charge: 0, burst: 0, slide: 0, spin: 0, blow: null, brittle: e.y - floorAt(g.map, e.x, e.z, e.y + 0.3) > 0.45 }); }
/** On the host, each step: does somebody frozen come down hard? */
function crackUp(g, e) {
  if (!(e.frozen > 0) || e.dead || e.off) return;
  const up = e.y - floorAt(g.map, e.x, e.z, e.y + 0.3);
  if (up > 0.45) e.brittle = true; else if (e.brittle && up < 0.12) wound(g, e, e.froze, MAX_HP, e.yaw, 'fall');
}
function zap(g, e, dir, ago) {
  const top = e.y + eyes(e), best = beamed(g, e, dir, ago);
  if (best?.frozen > 0) { best.frozen = Math.min(best.frozen, 0.15); best.warm = 0.25; } // dinner has to be thawed first
  if (!best && !g.guest) { // nobody in the way: it will do a barrel
    const [, k] = rayKeg(g, e.x, top, e.z, dir, rayWorld(g.map, e.x, top, e.z, ...dir, OVEN));
    if (k && (k.heat += 0.13 / COOK) >= 1) hurtKeg(g, k, e.id, KEG);
  }
  if (best && !(best.frozen > 0)) Object.assign(best, { heat: Math.min(1, best.heat + (0.1 / COOK) * (best.tank ? 0.5 : 1) * (1 - 0.4 * Math.max(0, Math.min(1, (Math.hypot(best.x - e.x, best.z - e.z) - 6) / 3)))), warm: 0.25 });
  g.events.push({ type: 'zap', id: e.id, to: best?.id ?? -1, heat: best ? r2(best.heat) : 0 });
  if (best?.heat >= 0.999) wound(g, best, e.id, MAX_HP, Math.atan2(best.x - e.x, best.z - e.z), 'zap');
}

/** One barrel, or both: a cone of small cod, there at once. The closer, the worse. */
function scatter(g, e, dir, ago, both, gun = null) { // gun: one of the modern ones
  const n = gun ? gun.pellets : both ? 18 : 9, wide = gun ? spreadOf(e) : g.rules.hard ? spreadOf(e, true) : both ? 0.115 : 0.085, top = e.y + eyes(e), turn = random(g) * 6.3;
  const right = [Math.cos(e.yaw), 0, -Math.sin(e.yaw)], up = [right[1] * dir[2] - right[2] * dir[1], right[2] * dir[0] - right[0] * dir[2], right[0] * dir[1] - right[1] * dir[0]];
  const struck = new Map(), to = [], barrels = new Map();
  for (let i = 0; i < n; i++) {
    const r = wide * Math.sqrt((i + 0.4) / n), a = turn + i * 2.4, [cr, sr] = [Math.cos(a) * r, Math.sin(a) * r];
    const d = dir.map((v, k) => v + right[k] * cr + up[k] * sr), len = Math.hypot(...d);
    for (let k = 0; k < 3; k++) d[k] /= len;
    let reach = rayWorld(g.map, e.x, top, e.z, ...d, RANGE), who = null;
    for (const o of g.ents) {
      if (o === e || o.dead || o.off || shut(g, o) || spared(g, o, e.id)) continue;
      const q = hitAt(g, o, ago), along = (q.x - e.x) * d[0] + (q.y + middle(q) - top) * d[1] + (q.z - e.z) * d[2];
      if (along > 0 && along < reach && bodyDistance(q, e.x + d[0] * along, top + d[1] * along, e.z + d[2] * along) < 0.4) [reach, who] = [along, o];
    }
    const [near, keg] = rayKeg(g, e.x, top, e.z, d, reach);
    if (keg) { [reach, who] = [near, null]; barrels.set(keg, (barrels.get(keg) ?? 0) + 1); }
    if (g.tanks.length) { const [far, t] = rayTank(g, e.x, top, e.z, d, reach, e.id, [], { ap: !!gun?.pierces }); if (t) { [reach, who] = [far, null]; dent(g, t, e.id, 'shell'); } }
    const at = [e.x + d[0] * reach, top + d[1] * reach, e.z + d[2] * reach];
    to.push(...at.map(r2));
    if (g.mines.length) tap(g, [e.x, top, e.z], d, reach, e.id);
    if (!who) continue;
    const s = struck.get(who) ?? struck.set(who, { n: 0, hurt: 0, at }).get(who);
    s.n++;
    s.eye ??= inTheEye(g, who, ago, [e.x, top, e.z], d, 0.15).eye;
    s.hurt += gun ? hurtAt(gun, reach) * bite(g) : 0.7 - 0.55 * Math.max(0, Math.min(1, (reach - 4.5) / 12));
  }
  g.events.push({ type: 'scatter', id: e.id, x: r2(e.x), y: r2(top), z: r2(e.z), to, both, ...(gun ? { arm: gun.code } : {}) });
  if (both && !e.remote) { // it kicks: aim at the floor and you leave it
    e.vx -= dir[0] * 11;
    e.vz -= dir[2] * 11;
    e.vy = Math.max(e.vy, -dir[1] * 10, e.grounded ? 1.6 : 0);
    e.launch = true;
  }
  if (g.guest) return;
  for (const [k, n] of barrels) hurtKeg(g, k, e.id, n > 2 ? KEG : 1);
  for (const [o, s] of struck) {
    const far = Math.hypot(o.x - e.x, o.z - e.z);
    g.events.push({ type: 'splat', x: s.at[0], y: s.at[1], z: s.at[2], id: o.id, by: e.id, shot: -2, n: s.n, hurt: hurts(g, o, e.id), ...(s.eye ? { eye: s.eye } : {}) });
    if (!o.remote && s.n > 3) shove(e, o, both ? 1.5 : 0.95);
    wound(g, o, e.id, Math.max(0.5, Math.round(s.hurt * 2) / 2), Math.atan2(o.x - e.x, o.z - e.z), gun ? 'shotgun' : both ? 'both' : 'shell', { far: r2(far), ...(gun ? { arm: gun.i } : {}) });
  }
}

/** The charged railcod lets go: instant, through every wall and every cod in line, and always fatal. */
/** One bullet, there at once. In the eye it is always the end; anywhere else it nearly is. It goes on through zombies. */
function snipe(g, e, dir, ago, ball = false) { // ball: a Codsket's, which is always the end

  const from = [e.x, e.y + eyes(e), e.z];
  let far = rayWalls(g.map, ...from, ...dir);
  const struck = [];
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || shut(g, o) || spared(g, o, e.id)) continue;
    const q = hitAt(g, o, ago), along = (q.x - from[0]) * dir[0] + (q.y + middle(q) - from[1]) * dir[1] + (q.z - from[2]) * dir[2];
    if (along < 0 || along > far) continue;
    const p = from.map((v, i) => v + dir[i] * along);
    const eye = eyeHit(q, from, dir, 0.15);
    if (!eye && bodyDistance(q, ...p) > 0.34) continue;
    struck.push({ o, along, p, eye });
  }
  struck.sort((a, b) => a.along - b.along);
  const last = struck.findIndex((s) => !s.o.zombie);
  if (last >= 0) { struck.length = last + 1; far = struck[last].along; }
  const [near, keg] = rayKeg(g, ...from, dir, far);
  if (keg) far = near;
  const [until, tank] = rayTank(g, ...from, dir, far, e.id, [], {});
  if (tank) far = until;
  g.events.push({ type: 'snipe', id: e.id, x: r2(from[0]), y: r2(from[1]), z: r2(from[2]), tx: r2(from[0] + dir[0] * far), ty: r2(from[1] + dir[1] * far), tz: r2(from[2] + dir[2] * far), ...(ball ? { ball } : {}) });
  if (g.rules.hard) pinDown(g, e, { x: from[0], y: from[1], z: from[2], vx: dir[0], vy: dir[1], vz: dir[2] }, 0.6);
  if (g.guest) return;
  tap(g, from, dir, far, e.id);
  if (tank) dent(g, tank, e.id, ball ? 'musket' : 'snipe'); else if (keg) hurtKeg(g, keg, e.id, KEG);
  for (const c of [...g.copters]) { const up = copterNow(g, c), t = Math.max(0, Math.min(far, (up.x - from[0]) * dir[0] + (up.y - from[1]) * dir[1] + (up.z - from[2]) * dir[2])); if (Math.hypot(...[up.x, up.y, up.z].map((v, i) => v - from[i] - dir[i] * t)) < 2) clip(g, c, e.id, TOUGH * 0.35); }
  for (const { o, along, p, eye } of struck) {
    if (along > far) break;
    g.events.push({ type: 'splat', x: p[0], y: p[1], z: p[2], id: o.id, by: e.id, shot: -4, hurt: hurts(g, o, e.id), ...(eye ? { eye } : {}) });
    wound(g, o, e.id, (eye || ball ? MAX_HP : MAX_HP - 1) * (o.zombie ? 3 : 1), Math.atan2(dir[0], dir[2]), ball ? 'musket' : 'snipe', eye ? { head: true } : {});
  }
}
const AIMED = new Set(['shot', 'smg', 'mini', 'mg', 'pistol', 'rifle', 'lmg', 'dmr', 'sniper', 'shotgun', 'shell', 'both', 'snipe', 'musket', 'garand', 'tommy', 'karbine', 'mp', 'copter', 'deep', 'bow']); // what can find somebody at the wheel
const GUNSHOT = ['shot', 'smg', 'mini', 'mg', 'pistol', 'rifle', 'lmg', 'dmr', 'garand', 'tommy', 'karbine', 'mp', 'copter']; // what a codsaber stops
const sawing = (g, e) => e.w === 9 && g.t - (e.loud ?? -9) < 0.25;
/** One bite of the chain: everyone just in front, or else the wall. */
function saw(g, e, dir, ago) {
  const [fx, , fz] = heading(e.yaw), cut = [];
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.tank || spared(g, o, e.id)) continue;
    const q = seenAs(g, o, ago), dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz) || 1;
    if (d < BLADE + ((q.big || 1) - 1) * 0.7 && Math.abs(q.y - e.y) < 1.4 * (q.big || 1) && (dx * fx + dz * fz) / d > 0.6 && sees(g.map, e, q)) cut.push(o);
  }
  if (!g.guest) { // a blade, or another chain, in the way of it
    const met = cut.find((o) => meets(g, e, o) && !(o.met?.id === e.id && g.t - o.met.t < 0.35));
    if (met) parry(g, e, met);
    const free = cut.filter((o) => !(o.met?.id === e.id && g.t - o.met.t < 0.35));
    if (free.length < cut.length && !free.length) { g.events.push({ type: 'saw', id: e.id, hit: true }); return; }
    cut.splice(0, cut.length, ...free);
  }
  if (cut.length && !e.remote) { e.vx += fx * 0.7; e.vz += fz * 0.7; } // it pulls you in
  const [, tank] = cut.length ? [] : rayTank(g, e.x, e.y + 0.8, e.z, [fx, 0, fz], BLADE - 0.6, e.id);
  g.events.push({ type: 'saw', id: e.id, hit: cut.length > 0 || !!tank });
  if (g.guest) return;
  if (tank) return dent(g, tank, e.id, 'saw');
  for (const o of cut) {
    g.events.push({ type: 'splat', x: o.x - fx * 0.3, y: o.y + middle(o), z: o.z - fz * 0.3, id: o.id, by: e.id, shot: -4, hurt: hurts(g, o, e.id) });
    wound(g, o, e.id, 1, Math.atan2(fx, fz), 'saw');
  }
  if (cut.length) return;
  const top = e.y + eyes(e), far = rayWorld(g.map, e.x, top, e.z, ...dir, BLADE - 0.3), [, keg] = rayKeg(g, e.x, top, e.z, dir, far), at = [e.x + dir[0] * far, top + dir[1] * far, e.z + dir[2] * far];
  if (keg) return hurtKeg(g, keg, e.id, 1);
  if (far > BLADE - 0.31 || !brick(g, ...at.map((v, i) => v + dir[i] * 0.15))) { e.notch = 0; return; }
  if ((e.notch = (e.notch ?? 0) + 1) < 5) return;
  e.notch = 0;
  if (!g.rules.dig) return;
  g.events.push({ type: 'chip', id: e.id, x: at[0], y: at[1], z: at[2], k: 0.55 });
  g.blame = e.id;
  blow(g, ...at, false, 0.55);
}
export function rail(g, e, dir, ago = 0) {
  if (!(e.rails > 0)) return;
  if (!endless(g)) e.rails = Math.max(0, e.rails - 1);
  e.cool = 1.1;
  e.charge = 0;
  const from = [e.x, e.y + eyes(e), e.z];
  const far = rayEdge(g.map, ...from, ...dir); // through walls, hills and the ground itself
  const at = from.map((v, i) => v + dir[i] * far);
  for (const k of kegs(g)) if (rayKeg({ map: { kegs: [k] } }, ...from, dir, far)[1]) hurtKeg(g, k, e.id, KEG);
  tap(g, from, dir, far, e.id);
  g.events.push({ type: 'rail', id: e.id, x: from[0], y: from[1], z: from[2], tx: at[0], ty: at[1], tz: at[2], deep: true });
  if (!g.guest) for (const c of [...g.copters]) { const up = copterNow(g, c), t = Math.max(0, Math.min(far, (up.x - from[0]) * dir[0] + (up.y - from[1]) * dir[1] + (up.z - from[2]) * dir[2])); if (Math.hypot(...[up.x, up.y, up.z].map((v, i) => v - from[i] - dir[i] * t)) < 2) clip(g, c, e.id, TOUGH * 0.75); }
  for (const t of g.tanks) if (rayTank({ ...g, tanks: [t] }, ...from, dir, far, e.id)[1]) dent(g, t, e.id, 'deep');
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || shut(g, o) || spared(g, o, e.id)) continue;
    const q = hitAt(g, o, ago);
    const along = Math.max(0, Math.min(far, (q.x - from[0]) * dir[0] + (q.y + middle(q) - from[1]) * dir[1] + (q.z - from[2]) * dir[2]));
    const p = from.map((v, i) => v + dir[i] * along);
    if (bodyDistance(q, ...p) > 0.4) continue;
    g.events.push({ type: 'splat', x: p[0], y: p[1], z: p[2], id: o.id, by: e.id, shot: -1, hurt: hurts(g, o, e.id) });
    wound(g, o, e.id, MAX_HP, Math.atan2(dir[0], dir[2]), 'deep', { dir: dir.map(r2) }); // it is gone before they know: a hole, and they drop where they were
  }
}
/** Whoever it catches is carried along and spiked to whatever is behind. Level, or slightly up, so a shot aimed at the feet still ends at a wall. */
function spike(g, o, q, by, dir, how) {
  const flat = Math.hypot(dir[0], dir[2]), way = flat > 0.2 ? [dir[0] / flat, 0.04, dir[2] / flat] : [...dir], y = q.y + 0.95, back = rayWalls(g.map, q.x, y, q.z, ...way);
  wound(g, o, by, MAX_HP, Math.atan2(dir[0], dir[2]), how, { at: [q.x + way[0] * back, y + way[1] * back, q.z + way[2] * back], dir: way });
}
/** A slap with a wet fish. From behind it is fatal. With a Codsket in hand it is a stab with the codonet, which always is. */
export function slap(g, e, ago = 0) {
  if (party(g) || e.slapped > 0 || e.charge > 0) return null;
  const blade = stabs(e), n = blade ? 0 : bladeOf(g, e), look = blade ? 0 : lookOf(g, e), q0 = BLADES[n];
  e.slapped = blade ? 1.2 : q0.every;
  e.shield = 0;
  e.swung = g.t;
  g.events.push({ type: 'slap', id: e.id, ...(look ? { blade: look } : {}) });
  const [fx, , fz] = heading(e.yaw);
  e.vx += fx * (blade ? 6 : q0.lunge);
  e.vz += fz * (blade ? 6 : q0.lunge);
  let best = null;
  const reach = (blade ? CODONET : q0.reach) + ((e.big || 1) - 1) * 1.1;
  let near = reach;
  for (const o of g.ents) {
    if (o === e || o.dead || o.off || o.tank || spared(g, o, e.id)) continue;
    const q = seenAs(g, o, ago);
    const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz) || 1;
    if (d < near && Math.abs(q.y - e.y) < 1.5 * Math.max(1, e.big || 1) && (dx * fx + dz * fz) / d > 0.68 && sees(g.map, e, q)) [near, best] = [d, o];
  }
  if (!best) { const [, t] = rayTank(g, e.x, e.y + 0.8, e.z, [fx, 0, fz], SLAP_REACH - 0.5, e.id); if (t) dent(g, t, e.id, 'slap'); }
  if (g.shoal && !best && !g.guest) chop(g, e, reach);
  if (best && !g.guest) { // whoever runs the match says what comes of it
    const [vx, , vz] = heading(best.yaw);
    e.blow = { to: best.id, at: g.t + WIND, n, look, blade, behind: vx * fx + vz * fz > 0.6, from: Math.atan2(best.x - e.x, best.z - e.z) };
    if (!facing2(e, best)) land(g, e); // they never saw it
    else if (meets(g, e, best)) parry(g, e, best);
  }
  return 'slap';
}
/** Has it a blade on the end of a long gun? */
export const stabs = (e) => e.w === 10 || !!gunOf(e)?.stab;
/** Is o turned towards e, so that what o swings is between the two of them? */
const facing2 = (e, o) => { const [fx, , fz] = heading(o.yaw), dx = e.x - o.x, dz = e.z - o.z; return (fx * dx + fz * dz) / (Math.hypot(dx, dz) || 1) > 0.35; };
/** Is o swinging something now that would stop what e swings at it? A chain that is running always does. */
const meets = (g, e, o) => !o.dead && facing2(e, o) && Math.hypot(e.x - o.x, e.z - o.z) < 4 && (sawing(g, o) || g.t - (o.swung ?? -9) <= (BLADES[stabs(o) ? 0 : bladeOf(g, o)].guard ?? WIND));
/** Blade on blade: nobody is hurt, both are thrown back, and both have to wait as long before they swing again. */
function parry(g, e, o) {
  e.blow = o.blow = null;
  for (const [a, b] of [[e, o], [o, e]]) {
    a.swung = -9;
    a.slapped = a.bot ? 0.3 + random(g) * 0.45 : PARRIED;
    a.met = { id: b.id, t: g.t };
    if (a.remote) g.events.push({ type: 'knock', id: a.id, x: r2(b.x), z: r2(b.z), n: 0.5 }); else shove(b, a, 0.5, 0.35);
  }
  g.events.push({ type: 'parry', id: e.id, o: o.id, x: r2((e.x + o.x) / 2), y: r2((e.y + o.y) / 2 + 0.8), z: r2((e.z + o.z) / 2), ...(sawing(g, e) || sawing(g, o) ? { saw: 1 } : {}) });
}
export const PARRIED = 0.45;
/** What was swung arrives, unless they have swung too. */
export function land(g, e) {
  const { to, n, look, blade, behind, from } = e.blow, best = g.ents[to], q0 = BLADES[n];
  e.blow = null;
  if (!best || best.dead || best.off || best.tank || best.shield > 0 || spared(g, best, e.id)) return;
  if (!behind && meets(g, e, best)) return parry(g, e, best);
  g.events.push({ type: 'splat', x: best.x, y: best.y + middle(best), z: best.z, id: best.id, by: e.id, shot: -1, hurt: hurts(g, best, e.id) });
  if (!best.remote) shove(e, best, q0.push, Math.min(0.9, q0.push)); else if (q0.push > 1 && hurts(g, best, e.id)) g.events.push({ type: 'knock', id: best.id, x: r2(e.x), z: r2(e.z), n: q0.push });
  wound(g, best, e.id, (behind && (blade || q0.back)) || blade ? MAX_HP * hide(g, best) : q0.hurt * heft(g, e), from, blade ? 'codonet' : 'slap', look ? { blade: look } : {});
  if (q0.once) { e.broken = true; g.events.push({ type: 'shatter', id: e.id }); }
}

// ---------- barrels ----------
// A barrel of cod. The first hit sets it leaking and burning, the second sets it off, and so
// does anything big. They set each other off, and come back after a while.
const KEG = 2, BURN = 3, KEG_BACK = 25, WIDEKEG = 0.5, TALLKEG = 1.35;
export const kegs = (g) => g.map.kegs.filter((k) => k.hp > 0);
/** The first barrel a line meets: [how far, which], or [max, null]. d: a direction of length 1. */
function rayKeg(g, x, y, z, d, max) {
  let best = [max, null];
  for (const k of kegs(g)) {
    const a = d[0] * d[0] + d[2] * d[2], dx = x - k.x, dz = z - k.z, b = dx * d[0] + dz * d[2], c = dx * dx + dz * dz - WIDEKEG ** 2, q = b * b - a * c;
    if (a < 1e-6 || q < 0) continue;
    const t = Math.max(0, (-b - Math.sqrt(q)) / a), h = y + d[1] * t;
    if ((-b + Math.sqrt(q)) / a > 0 && t < best[0] && h > k.y - 0.1 && h < k.y + TALLKEG) best = [t, k];
  }
  return best;
}
/** wait: seconds until it goes, when this is what finishes it. */
export function hurtKeg(g, k, by, amount, wait = 0.01) {
  if (g.guest || !(k.hp > 0)) return;
  k.hp = Math.max(1, k.hp - amount); // it is still there until it blows
  k.by = by;
  k.fuse = Math.min(k.fuse || 99, amount >= KEG || k.fuse > 0 ? wait : BURN);
}
/** Barrels drop when the floor goes. Guests call this too. */
export function dropKegs(g, dt) {
  for (const k of g.map.kegs) k.y = Math.max(floorAt(g.map, k.x, k.z, k.y), k.y - 9 * dt);
}
function runKegs(g, dt) {
  dropKegs(g, dt);
  for (const k of g.map.kegs) {
    k.heat = Math.max(0, k.heat - dt * 0.2);
    if (k.wait > 0) {
      if ((k.wait -= dt) > 0) continue;
      if (g.ents.some((e) => !e.off && !e.dead && Math.hypot(e.x - k.x, e.z - k.z) < 1.5)) k.wait = 1; else Object.assign(k, { wait: 0, hp: KEG, fuse: 0, heat: 0 });
    } else if (k.fuse > 0 && (k.fuse -= dt) <= 0) {
      Object.assign(k, { hp: 0, fuse: 0, wait: KEG_BACK });
      explode(g, { id: ++g.shotId, by: k.by, x: k.x, y: k.y + 0.5, z: k.z, keg: k.i });
    }
  }
}
/** How near something flying straight comes to the middle of a cod, squared. */
function passes(e, s) {
  const v = s.vx ** 2 + s.vy ** 2 + s.vz ** 2 || 1, t = ((e.x - s.x) * s.vx + (e.y + middle(e) - s.y) * s.vy + (e.z - s.z) * s.vz) / v;
  return bodyDistance(e, s.x + s.vx * t, s.y + s.vy * t, s.z + s.vz * t);
}
/** How much harder the modern guns hit where nobody is softer than usual, so that they are as quick as the rest there. */
const bite = (g) => (six(g) || g.rules.hard ? 1 : g.wave ? 1.7 : 1.32);
function hit(g, e, s) {
  if (s.plate) {
    g.events.push({ type: 'splat', x: r2(s.x), y: r2(s.y), z: r2(s.z), id: e.id, by: s.by, shot: -3, hurt: hurts(g, e, s.by) });
    return wound(g, e, s.by, s.left === BOUNCES && passes(seenAs(g, e, s.ago), s) < (s.edge ? NEAT : SQUARE) ** 2 ? MAX_HP : 3, Math.atan2(s.vx, s.vz), 'plate', { edge: s.edge, ...((v) => ({ dx: r2(s.vx / v), dz: r2(s.vz / v) }))(Math.hypot(s.vx, s.vz) || 1) });
  }
  const v = Math.hypot(s.vx, s.vy, s.vz) || 1; if (!e.remote && !sawing(g, e)) { const k = Math.min(v, NUDGE) * (s.copter ? 0.02 : 0.035) / v; e.vx += s.vx * k; e.vz += s.vz * k; } // a nudge, no harder for coming faster
  const way = [s.vx / v, s.vy / v, s.vz / v];
  g.events.push({ type: 'splat', x: s.x, y: s.y, z: s.z, id: e.id, by: s.by, shot: s.id, ...(s.copter ? { pop: true } : {}), hurt: hurts(g, e, s.by), ...inTheEye(g, e, s.ago, [s.x - way[0] * 2, s.y - way[1] * 2, s.z - way[2] * 2], way) });
  if (s.copter) pop(g, s, e.id);
  if (s.spit) return wound(g, e, s.by, 1, Math.atan2(s.vx, s.vz), 'spit');
  const gun = s.arm === undefined ? null : byCode(s.arm), with2 = gun ? { arm: gun.i } : {}, war = gun ? { how: gun.how, hurt: (d) => hurtAt(gun, d) * bite(g) } : WARLIKE.find((q) => s[q.how]);
  wound(g, e, s.by, (s.thru ? BLUNT : 1) * (war ? war.hurt(Math.hypot(s.x - (s.x0 ?? s.x), s.z - (s.z0 ?? s.z))) : s.mini ? 0.4 : s.mg ? (s.slow ? 1 : 0.65) : s.copter ? 0.35 : s.smg ? hushed(g, Math.hypot(s.x - s.x0, s.z - s.z0)) : 1), Math.atan2(s.vx, s.vz), war ? war.how : s.mg ? 'mg' : s.mini ? 'mini' : s.smg ? 'smg' : s.copter ? 'copter' : 'shot', with2);
}
/** how: what did it, for the news. A guest's copy of the match never hurts anyone. */
export function wound(g, e, by, amount, from, how = 'shot', more = {}) {
  if (e.tank && how !== 'zap' && !(cabbed(g, e) && AIMED.has(how))) return; // it is the tank that takes it, or a codvee, but for what comes in at the window
  if (e.shield > 0 || e.dead || g.guest || spared(g, e, by)) return;
  if (party(g)) { // nobody chooses when to fire, so nobody hurts themselves
    if (by === e.id) return;
    if (how === 'shell') amount = Math.max(0.5, Math.round(amount * 1.2) / 2);
    if (how === 'mini') amount = 1;
    if (how === 'plate') amount = 3; // one a second is too many to be fatal every time
  }
  if (amount < MAX_HP && by !== e.id) amount *= g.rules.damage;
  if (g.rules.hard && !e.zombie) amount *= HARDER;
  if (e.frozen > 0 && amount > 0) { more = { with: how }; how = 'shatter'; amount = 1e4; e.armor = 0; } // ice
  if (six(g)) amount = softened(g, e, by, amount, how);
  if (by !== e.id) amount /= hide(g, e);
  if (e.zombie && BREEDS[e.score]?.shell && Math.cos(from - e.yaw) > 0.35 && ['shot', 'smg', 'mini', 'shell', 'both', 'plate', 'slap', 'saw', 'copter', 'snipe'].includes(how)) { // on its shell
    amount *= 0.2;
    g.events.push({ type: 'clink', x: r2(e.x), y: r2(e.y + 1), z: r2(e.z), last: false });
  }
  if (GUNSHOT.includes(how) && g.t - (e.swung ?? -9) < 0.3 && BLADES[bladeOf(g, e)].guard && !stabs(e) && Math.cos(from - e.yaw) > 0.5) { // off the codsaber
    g.events.push({ type: 'parry', id: e.id, o: e.id, x: r2(e.x), y: r2(e.y + middle(e)), z: r2(e.z) });
    return;
  }
  if (sawing(g, e) && Math.cos(from - e.yaw) > 0.5 && !['rail', 'deep', 'zap', 'snipe', 'rocket', 'lob', 'nade', 'keg', 'salvo'].includes(how)) amount *= 0.35; // the chain catches two thirds of what comes at it
  const ward = e.armor > 0 ? { ward: r2(e.yaw) } : {}; // it dies behind its shield: what comes out of it stays in there
  if (e.armor > 0 && covered(e, from) && !['rail', 'deep', 'zap'].includes(how)) { // the shield goes first, but a railcod goes through it, and a microwave cooks what is behind it
    const saved = Math.min(e.armor, amount);
    e.armor -= saved;
    e.struck = g.t;
    amount -= saved;
    g.events.push({ type: 'guard', id: e.id, left: e.armor });
    if (!amount) { if (e.bot && !e.aim && by !== e.id && !['smg', 'copter'].includes(how)) e.aim = { id: by, wait: g.level.reaction }; return; }
  }
  if (g.range && by === 0) g.events.push({ type: 'dent', id: e.id, amount: Math.min(amount, e.hp), left: Math.max(0, e.hp - amount) });
  const from2 = g.ents[by];
  if (silly(g.rules, 'shove') && from2 && by !== e.id) { const n = Math.min(1.6, 0.5 + amount * 0.5); if (!e.remote) shove(from2, e, n, Math.min(1, n)); else g.events.push({ type: 'knock', id: e.id, x: r2(from2.x), z: r2(from2.z), n: r2(n) }); }
  if (silly(g.rules, 'leech') && from2 && by !== e.id && !from2.dead && !allies(g, from2, e)) from2.hp = Math.min(MAX_HP, from2.hp + Math.min(amount, e.hp) * 0.5);
  e.hp = Math.max(0, e.hp - amount);
  e.hurt = 0.18;
  e.hitFrom = from; // yaw that faces the shooter
  if (e.bot && !e.aim && by !== e.id && !['smg', 'copter'].includes(how)) e.aim = { id: by, wait: g.level.reaction }; // they don't hear where a silenced one is
  if (e.hp > 0) return;
  e.dead = e.out = outFor(g, e);
  e.grade = null;
  e.sat = 0;
  e.lost++;
  if (by !== e.id && how !== 'copter') e.slump = (e.slump ?? 0) + 1;
  const who = g.ents[by];
  e.killer = who === e ? 'You' : who.name;
  e.armor = 0;
  g.events.push({ type: 'cod', id: e.id, by, how, ...ward, ...more });
  if (g.shoal) fell(g, e, who); else if (g.food || g.king) eaten(g, e, who); else if (g.crowd) mistaken(g, e, who);
  if (e.zombie && e.score === PUFFER && !(e.fuse > 9)) (g.pops ??= []).push({ x: e.x, y: e.y + 0.8, z: e.z, by });
  if (silly(g.rules, 'bang') && !(e.zombie && e.score === PUFFER)) (g.pops ??= []).push({ x: e.x, y: e.y + 0.8, z: e.z, by });
  if (g.rules.kits && !e.boat && !(e.zombie && random(g) > 0.18)) { // what they had on them
    g.drops.push({ id: ++g.shotId, kind: 'ammo', n: 1, x: r2(e.x), y: r2(e.y), z: r2(e.z), t: g.t });
    if (g.drops.length > 36) g.drops.shift();
  }
  giveBack(g, e);
  dropFlag(g, e);
  if (g.sectors.length) lose(g, e);
  const ended = e.streak;
  e.streak = 0;
  if (ended >= 3 && g.rules.streaks && who !== e) g.events.push({ type: 'ended', id: by, who: e.id, n: ended });
  if (g.winner || who === e || allies(g, who, e)) return; // no points for that, or once it is over
  if (!g.shoal && !g.food && !g.king && !extra(g, e)) who.score++; // in those something else counts
  who.slump = Math.max(0, (who.slump ?? 0) - 1);
  who.streak++;
  earn(g, who);
  who.kills = [...(who.kills ?? []).filter((t) => g.t - t <= RUSH), g.t];
  const rush = who.kills.length >= 3 && g.rules.streaks && !(g.wave && g.t - (who.rushed ?? -99) < 30);
  if (rush) [who.kills, who.rushed] = [[], g.t]; // three more for another
  if (who.streak === STREAK && !g.wave && !g.range) arm(g, who);
  if (STREAKS[who.streak] && g.rules.streaks) {
    restock(g, who);
    g.events.push({ type: 'streak', id: by, n: who.streak });
  }
  if (rush) g.events.push({ type: 'rush', id: by });
  if (['teams', 'dinner', 'uneven'].includes(g.rules.mode)) g.teams[who.team]++;
  if (['solo', 'teams', 'uneven', 'dinner', 'school', 'murk', 'crowd'].includes(g.rules.mode) && (g.teams ? g.teams[who.team] : who.score) >= g.rules.goal) win(g, who);
}
/** Somebody has given up, and only e is left. */
export const conclude = (g, e) => win(g, e);
/** The match is over. With teams, e's whole team has won. */
function win(g, e) {
  if (g.winner) return;
  g.winner = e;
  g.won = g.teams ? e.team : null;
  g.events.push({ type: 'win', id: e.id });
}

// ---------- search and destroy ----------
// One side carries a bomb (a cod) to site A or B and sets it; the other stops them, or
// defuses it. One life a round, and the sides change over at half time.
export const ROUND = 100, BOMB = 35, SITE = 2.6; // seconds to plant it in, seconds until it goes off, and how wide a site is
const PLANT = 3, DEFUSE = 5, REST = 4.5;
const sites = new WeakMap();
/** Where A and B are when `team` defends. Found from the unbroken arena, so everyone agrees. */
export function sitesOf(map, team) {
  const whole = map.whole ?? map;
  if (!sites.has(whole)) {
    const solid = openWater(whole), N = whole.size * 2, s = whole.size, { L } = levels(whole), from = flood(whole, ...whole.spawns[1]);
    sites.set(whole, whole.sites ?? [-1, 1].map((side) => {
      let best = null, least = Infinity;
      for (const half of whole.doc ? [3, 2, 1] : [3]) for (let x = 4 - s; x <= s - 4; x++) for (let z = 3; z <= s - 4; z++) { // a made arena may have less room
        if (x * side < s * 0.25 || (best && half < best[2])) continue;
        let free = true;
        for (let i = -half; i < half && free; i++) for (let j = -half; j < half; j++) { const k = (z + j + s) * N + x + i + s; if (solid[k] || from[k * L] < 0) { free = false; break; } }
        const [a, b] = free ? slopeAt(whole, x, z) : [9, 9], off = Math.hypot(x - side * s * 0.55, z - s * 0.38) + Math.hypot(a, b) * 8;
        if (free && off < least) [least, best] = [off, [x, z, half]];
      }
      return best?.slice(0, 2) ?? [side * s * 0.5, s * 0.4];
    }));
  }
  const all = sites.get(whole);
  return all.length > 2 ? all.slice(team ? 0 : 2, team ? 2 : 4) : all.map(([x, z]) => (team ? [x, z] : [-x, -z])); // an uneven map names both teams' own
}
const bombEvent = (g, what, id = -1, more = {}) => g.events.push({ type: 'bomb', what, id, ...more });
const alive = (g, team) => g.ents.filter((e) => !e.off && !e.dead && e.team === team);
const here = (g, team) => g.ents.some((e) => !e.off && e.team === team);
/** Is a round being fought, so that whoever arrives has to wait for the next? */
const underway = (g) => !!g.bomb && g.t > 1 && !g.bomb.idle;
/** After a spawn in the middle of a round: not until the next one. */
export function sitOut(g, e) {
  if (!school(g) && (g.wave ? !(g.wave.n && g.wave.rest <= 0 && g.ents.some((o) => o !== e && !o.off && !o.zombie && !o.dead)) : !underway(g))) return;
  if (school(g)) enrol(e); else Object.assign(e, { hp: 0, dead: 0.01 });
  g.events = g.events.filter((v) => v.type !== 'spawn' || v.id !== e.id);
}
function newRound(g) {
  const b = g.bomb, half = Math.max(1, g.rules.rounds - 1);
  g.shots = [];
  g.nades = [];
  g.drops.length = 0;
  for (const s of [...g.golds, ...g.picks]) s.wait = 0;
  deal(g);
  for (const k of g.map.kegs) Object.assign(k, { hp: KEG, wait: 0, fuse: 0, heat: 0 });
  for (const e of g.ents) if (!e.off) { if (b.round || e.dead) spawn(g, e); }
  b.round++;
  b.attack = Math.floor((b.round - 1) / half) % 2;
  const crew = alive(g, b.attack), people = crew.filter((e) => !e.bot), able = people.length ? people : crew, e = able[Math.floor(random(g) * able.length)];
  Object.assign(b, { over: 0, planted: -1, fuse: 0, left: ROUND, who: -1, work: 0, idle: false, aim: +(random(g) < 0.5), by: e.id, x: e.x, y: e.y, z: e.z });
  bombEvent(g, 'start', e.id, { team: b.attack });
}
function endRound(g, team, why) {
  const b = g.bomb;
  g.teams[team]++;
  Object.assign(b, { over: REST, who: -1, work: 0 });
  bombEvent(g, 'round', -1, { team, why });
  if (g.teams[team] >= g.rules.rounds) win(g, g.ents.filter((e) => !e.off && e.team === team).sort((p, q) => q.score - p.score)[0]);
}
function runBomb(g, dt) {
  const b = g.bomb;
  if (!here(g, 0) || !here(g, 1)) { b.idle = true; b.left = ROUND; return; } // nobody to play against yet
  if (b.idle) return newRound(g);
  if (b.over > 0) { if ((b.over -= dt) <= 0) newRound(g); return; }
  const crew = alive(g, b.attack), guards = alive(g, 1 - b.attack), holder = g.ents[b.by];
  const close = (e, x, z, r, y = groundAt(g.map, x, z)) => Math.hypot(e.x - x, e.z - z) < r && Math.abs(e.y - y) < 2;
  /** Somebody keeps at it, for as long as they stay. */
  const toil = (e, seconds) => { if (!e) { b.who = -1; b.work = 0; return false; } if (b.who !== e.id) { b.who = e.id; b.work = 0; } e.shield = 0; return (b.work += dt / seconds) >= 1; };
  if (b.planted < 0) {
    b.left -= dt;
    if (holder && (holder.dead || holder.off)) { bombEvent(g, 'drop', b.by); Object.assign(b, { by: -1, y: floorAt(g.map, b.x, b.z, b.y) }); }
    if (b.by >= 0) {
      Object.assign(b, { x: holder.x, y: holder.y, z: holder.z });
      const at = sitesOf(g.map, 1 - b.attack).findIndex(([x, z]) => close(holder, x, z, SITE));
      if (toil(at >= 0 && holder, PLANT)) {
        bombEvent(g, 'plant', b.by, { site: at });
        Object.assign(b, { by: -1, planted: at, fuse: BOMB, y: floorAt(g.map, b.x, b.z, holder.y), who: -1, work: 0 });
      }
    } else {
      toil(null);
      const e = crew.find((q) => close(q, b.x, b.z, 1.5, b.y));
      if (e) { b.by = e.id; bombEvent(g, 'take', e.id); }
    }
  } else {
    b.y = floorAt(g.map, b.x, b.z, b.y);
    const near = guards.filter((e) => close(e, b.x, b.z, 1.9, b.y));
    if (toil(near.find((e) => e.id === b.who) ?? near[0], DEFUSE)) { bombEvent(g, 'defuse', b.who); return endRound(g, 1 - b.attack, 'defuse'); }
    if ((b.fuse -= dt) <= 0) {
      const by = (crew[0] ?? g.ents.find((e) => !e.off && e.team === b.attack)).id;
      bombEvent(g, 'boom', -1, { site: b.planted });
      endRound(g, b.attack, 'boom');
      for (const [i, j] of [[0, 0], [2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]]) explode(g, { id: ++g.shotId, by, x: b.x + i, y: b.y + 0.2, z: b.z + j, rocket: true });
      return;
    }
  }
  if (!guards.length) endRound(g, b.attack, 'cods');
  else if (!crew.length && b.planted < 0) endRound(g, 1 - b.attack, 'cods');
  else if (b.planted < 0 && b.left <= 0) endRound(g, 1 - b.attack, 'time');
}
/** Where a bot should be. */
function bombOrders(g, e) {
  const b = g.bomb, H = habits(g, e), spots = sitesOf(g.map, 1 - b.attack), a = e.id * 2.4, beside = ([x, z], r) => { const p = [x + Math.cos(a) * r, z + Math.sin(a) * r], c = cell(g.map, p[1]) * g.map.size * 2 + cell(g.map, p[0]); return openWater(g.map)[c] ? [x, z] : p; };
  if (b.over || b.idle) return null;
  if (b.planted >= 0) return e.team === b.attack ? beside([b.x, b.z], H.spread) : [b.x, b.z];
  if (e.team !== b.attack) { // half to each site, until one is under attack
    const crew = alive(g, b.attack), threat = spots.map(([x, z]) => crew.filter((q) => Math.hypot(q.x - x, q.z - z) < g.map.size * H.rush).length);
    return beside(spots[threat[0] === threat[1] ? (e.id >> 1) % 2 : +(threat[1] > threat[0])], H.spread);
  }
  if (b.by === e.id) return spots[b.aim];
  if (b.by < 0) return [b.x, b.z];
  return g.ents[b.by].bot ? beside(spots[b.aim], H.spread + 0.5) : beside([b.x, b.z], H.spread + 1); // go with whoever has it
}

// ---------- capture the cod ----------
const FLAG_BACK = 15; // seconds a dropped one lies there before going home by itself
const flagEvent = (g, what, f, e) => g.events.push({ type: 'flag', what, team: f.team, id: e?.id ?? -1 });
function sendHome(g, f) {
  [f.x, f.z] = f.home;
  Object.assign(f, { y: groundAt(g.map, f.x, f.z), by: -1, out: false, wait: 0 });
}
/** Let go of whatever flag e holds. */
export function dropFlag(g, e) {
  const f = carrying(g, e);
  if (!f || g.guest) return;
  Object.assign(f, { by: -1, x: e.x, y: floorAt(g.map, e.x, e.z, e.y), z: e.z, wait: FLAG_BACK });
  flagEvent(g, 'drop', f, e);
}
function runFlags(g, dt) {
  for (const f of g.flags) {
    const holder = g.ents[f.by];
    if (holder && (holder.off || holder.dead)) dropFlag(g, holder);
    if (f.by >= 0) {
      [f.x, f.y, f.z] = [holder.x, holder.y, holder.z];
      const own = g.flags[holder.team];
      // Yours needn't be at home: waiting for it leaves both teams stuck.
      if (Math.hypot(own.home[0] - holder.x, own.home[1] - holder.z) < 2) {
        sendHome(g, f);
        flagEvent(g, 'score', f, holder);
        holder.caps = (holder.caps ?? 0) + 1;
        if (++g.teams[holder.team] >= g.rules.caps) win(g, holder);
      }
      continue;
    }
    if (f.out && (f.wait -= dt) <= 0) { sendHome(g, f); flagEvent(g, 'home', f); }
    for (const e of g.ents) {
      if (e.dead || e.off || e.tank || Math.hypot(e.x - f.x, e.z - f.z) > 1.3 || Math.abs(e.y - f.y) > 1.6) continue;
      if (e.team !== f.team) { Object.assign(f, { by: e.id, out: true }); e.shield = 0; flagEvent(g, 'take', f, e); break; }
      if (f.out) { sendHome(g, f); flagEvent(g, 'home', f, e); }
    }
  }
}
const grounds = new WeakMap();
/** For capture the cod: three ways across an arena, by a place each goes through, and where to stand guard: { lanes, posts }, for each team. */
function groundsOf(g, team) {
  const key = g.map.whole ?? g.map;
  if (!grounds.has(key)) {
    const [a, b] = g.flags.map((f) => f.home), long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, on = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], got = reached(g.map, ...a), { h } = levels(g.map), lim = g.map.size - 3;
    const near = (x, z) => { for (let r = 0; r < 16; r += 1.5) for (let i = 0; i < (r ? 10 : 1); i++) { const u = x + Math.cos(i * 0.628) * r, v = z + Math.sin(i * 0.628) * r, at = Math.max(Math.abs(u), Math.abs(v)) < lim ? placeAt(g.map, u, v) : -1; if (at >= 0 && got[at]) return [u, v, h[at]]; } return null; };
    const lanes = [0, 1, -1].map((s) => near((a[0] + b[0]) / 2 - on[1] * s * g.map.size * 0.6, (a[1] + b[1]) / 2 + on[0] * s * g.map.size * 0.6)).filter(Boolean);
    const posts = [a, b].map((p, t) => [0.75, -0.75, 0, 1.5, -1.5].map((turn) => { const d = t ? -1 : 1, c = Math.cos(turn), q = Math.sin(turn), r = Math.min(16, long * 0.22); return near(p[0] + d * r * (on[0] * c - on[1] * q), p[1] + d * r * (on[0] * q + on[1] * c)); }).filter(Boolean));
    grounds.set(key, { lanes: lanes.length ? lanes : [[0, 0]], posts: posts.map((p, t) => (p.length ? p : [[a, b][t]])) });
  }
  const { lanes, posts } = grounds.get(key);
  return { lanes, posts: posts[team] };
}
/** Where a bot should go for its team, or null to do as it likes. */
function orders(g, e) {
  if (g.bomb) return bombOrders(g, e);
  if (six(g)) return sixOrders(g, e);
  if (g.road) return roadOrders(g, e);
  if (g.sectors.length) return sectorOrders(g, e);
  if (g.stash) return stashOrders(g, e);
  if (g.haul) return haulOrders(g, e);
  if (g.shoal) return shoalOrders(g, e);
  if (g.food) return foodOrders(g, e);
  if (!g.flags.length) return null;
  const mine = g.flags[e.team], theirs = g.flags[1 - e.team], H = habits(g, e);
  if (theirs.by === e.id) return mine.home;
  const bots = g.ents.filter((o) => o.bot && !o.off && !o.tank && !o.ride && o.team === e.team), up = bots.filter((o) => !o.dead && theirs.by !== o.id), { lanes, posts } = groundsOf(g, e.team);
  const k = bots.indexOf(e), stay = bots.length < 3 ? 0 : Math.max(1, Math.round(bots.length * H.guard)), far = (p) => Math.hypot(p.x - e.x, p.z - e.z), before = (list, p) => list.filter((o) => Math.hypot(o.x - p.x, o.z - p.z) < far(p)).length; // how many are nearer
  // Ours is gone: a third of us go after it, whoever is nearest, and one waits where the thief has to take it.
  if (mine.out) {
    const n = before(up, mine);
    if (n < Math.max(1, Math.ceil(up.length * 0.35)) || (mine.by < 0 && far(mine) < H.chase / 2)) return [mine.x, mine.z, mine.y];
    if (mine.by >= 0 && n === up.length - 1 && k >= stay) return theirs.home;
  }
  if (k < stay) { // the ones that stay, each with a side to watch
    if (!k) return Math.hypot(mine.home[0] - e.x, mine.home[1] - e.z) > 9 ? mine.home : null;
    const p = posts[(k - 1) % posts.length];
    return Math.hypot(p[0] - e.x, p[1] - e.z) > 6 ? p : null;
  }
  if (theirs.by >= 0) { // one of us has theirs: two go along, and the rest hold up whoever is after them
    const who = g.ents[theirs.by], n = before(up, who);
    if (n < 2) return far(who) > 6 ? [who.x, who.z, who.y] : null;
    const p = lanes[k % lanes.length];
    return (k + e.life) % 2 && Math.hypot(p[0] - e.x, p[1] - e.z) > 7 ? p : null;
  }
  // Everybody else attacks, a few by each way there.
  const lane = lanes[(k + e.life) % lanes.length], to = theirs.out ? [theirs.x, theirs.z] : theirs.home, left = Math.hypot(to[0] - e.x, to[1] - e.z);
  if (e.lane !== e.life && (Math.hypot(lane[0] - e.x, lane[1] - e.z) < 8 || left < Math.hypot(to[0] - lane[0], to[1] - lane[1]) * 0.8)) e.lane = e.life; // past the corner
  return e.lane === e.life ? [theirs.x, theirs.z, theirs.y] : lane;
}

// ---------- grenades: a very round cod on a short fuse ----------
// Mines lie where they were set down until somebody of the other side is near, or a blast sets them off. The host has them; the rest are told where they are.
const LAID = 4, ARMING = 1.2, TRIP = { [CODMORE]: 3.6, [HOPPER]: 2.3 }, HOP = 0.42; // how many each may have out, seconds until one is live, how near sets it off, and how long a hop takes
function plant(g, e, bag, kind) {
  if (!e.grounded) return null;
  if (g.rules.ammo !== 'endless') e[bag]--;
  Object.assign(e, { tossed: 0.9, shield: 0 });
  const x = e.x - Math.sin(e.yaw) * 0.9, z = e.z - Math.cos(e.yaw) * 0.9, y = floorAt(g.map, x, z, e.y + 0.5), clear = Math.abs(y - e.y) < 0.7 && !around(g.map, x, z).some((b) => y + 0.2 < b.h && y + 0.2 > (b.under ?? -9) && Math.abs(x - b.x) < b.w + 0.1 && Math.abs(z - b.z) < b.d + 0.1);
  const m = { id: ++g.shotId, by: e.id, kind, x: r2(clear ? x : e.x), y: r2(clear ? y : e.y), z: r2(clear ? z : e.z), yaw: r2(e.yaw), t: r2(g.t), hop: 0 };
  g.events.push({ type: 'mine', id: e.id, x: m.x, y: m.y, z: m.z, kind });
  if (g.guest) return m;
  lay(g, e, m);
  return m;
}
/** One more, and the first of theirs is gone if there are too many. */
function lay(g, e, m) {
  g.mines.push(m);
  const mine = g.mines.filter((q) => q.by === e.id);
  if (mine.length > (e.bot ? LAID / 2 : LAID)) g.mines.splice(g.mines.indexOf(mine[0]), 1);
}
const STICKS = [STICKY, CLINGER], LIT = 2; // and seconds until a sticky grenade goes off, once it has stuck
// A sticky charge lies among the mines, and goes where whatever it is on goes: `on` is a cod, or 100 and a tank, and `off` is where on it, [ahead, up, to the right].
const bearer = (g, m) => (m.on >= 100 ? g.tanks[m.on - 100] : m.on >= 0 ? g.ents[m.on] : null), turned = (o, m) => (m.on >= 100 ? o.hull : o.yaw);
function stick(g, n) {
  const m = { id: n.id, by: n.by, kind: n.kind, x: r2(n.x), y: r2(n.y), z: r2(n.z), yaw: 0, t: r2(g.t), hop: 0, on: n.on ?? -1, ...(n.kind === CLINGER ? { due: g.t + LIT } : {}) }, o = bearer(g, m);
  if (o) { const a = turned(o, m), dx = n.x - o.x, dz = n.z - o.z; m.off = [r2(-dx * Math.sin(a) - dz * Math.cos(a)), r2(n.y - o.y), r2(dx * Math.cos(a) - dz * Math.sin(a))]; }
  lay(g, g.ents[n.by], m);
  g.events.push({ type: 'stuck', id: n.by, x: m.x, y: m.y, z: m.z, on: m.on, ...(m.kind === CLINGER ? { kind: m.kind } : {}) });
}
/** Keep every charge where it is stuck. One on a cod that is no more falls to the floor. */
export function bear(g) {
  for (const m of g.mines) {
    const o = m.on >= 0 && bearer(g, m);
    if (!o) continue;
    const a = turned(o, m), [f, up, s] = m.off;
    Object.assign(m, { x: o.x - Math.sin(a) * f + Math.cos(a) * s, y: o.y + up, z: o.z - Math.cos(a) * f - Math.sin(a) * s });
    if (!g.guest && (m.on >= 100 ? !drivable(o) : o.dead || o.off)) Object.assign(m, { on: -1, off: undefined, x: r2(m.x), z: r2(m.z), y: r2(floorAt(g.map, m.x, m.z, m.y)) });
  }
}
/** The detonator: all of theirs, one after another. */
export const charges = (g, e) => g.mines.filter((m) => m.kind === STICKY && m.by === e.id);
export function detonate(g, e) {
  const all = charges(g, e).filter((m) => m.due === undefined);
  if (!all.length || e.dead) return null;
  g.events.push({ type: 'press', id: e.id });
  if (!g.guest) all.forEach((m, i) => { m.due = g.t + 0.05 + i * 0.12; });
  return 'blast';
}
const DAZE = 4, DAZZLES = 19; // seconds at most, and metres
/** A flashbang. Everybody who can see it, and the more they look at it the worse. Not the thrower's own side, unless they can hurt each other. */
function dazzle(g, n) {
  const hit = [];
  for (const e of g.ents) {
    if (e.dead || e.off || (e.bot && e.id === n.by) || (e.id !== n.by && spared(g, e, n.by))) continue;
    const d = [n.x - e.x, n.y + 0.2 - e.y - eyes(e), n.z - e.z], far = Math.hypot(...d) || 1, way = d.map((v) => v / far), look = heading(e.yaw, e.pitch || 0);
    if (far > DAZZLES || rayWorld(g.map, e.x, e.y + eyes(e), e.z, ...way, far) < far - 0.4 || smoked(g.clouds, g.t, eyesAt(e), n)) continue;
    const facing = look[0] * way[0] + look[1] * way[1] + look[2] * way[2], s = r2(DAZE * Math.sqrt(1 - far / DAZZLES) * (facing > 0.4 ? 1 : facing > -0.2 ? 0.5 : 0.2) * (e.tank ? 0.5 : 1));
    if (s < 0.3) continue;
    e.dazed = Math.max(e.dazed || 0, s);
    hit.push(e.id, s);
  }
  g.noise = { t: g.t, x: n.x, z: n.z };
  g.events.push({ type: 'flash', id: n.by, x: n.x, y: n.y, z: n.z, nade: n.id, hit });
}
/** Is somebody where a mine would get them? */
const trips = (g, m, e) => { const dx = e.x - m.x, dz = e.z - m.z, d = Math.hypot(dx, dz); return d < TRIP[m.kind] && Math.abs(e.y - m.y) < 1.6 && (m.kind === HOPPER || -Math.sin(m.yaw) * dx - Math.cos(m.yaw) * dz > d * 0.55) && sees(g.map, { x: m.x, y: m.y - 0.8, z: m.z }, e); };
function runMines(g, dt) {
  bear(g);
  for (const m of [...g.mines]) {
    const by = g.ents[m.by];
    if (by.off) { g.mines.splice(g.mines.indexOf(m), 1); continue; }
    if (m.hop > 0) { if ((m.hop -= dt) <= 0) goOff(g, m); continue; }
    if (m.due <= g.t) { goOff(g, m); continue; }
    if (STICKS.includes(m.kind)) continue;
    if (m.kind === TELLER) { if (g.t - m.t > ARMING && g.tanks.some((t) => drivable(t) && t.by >= 0 && t.by !== m.by && !allies(g, g.ents[t.by], by) && Math.abs(t.y - m.y) < 1.5 && offTank(t, m.x, m.z) < 0.3)) goOff(g, m); continue; }
    if (g.t - m.t < ARMING || !g.ents.some((e) => !e.dead && !e.off && !(e.shield > 0) && e.id !== m.by && !allies(g, e, by) && trips(g, m, e))) continue;
    if (m.kind === HOPPER) { m.hop = HOP; g.events.push({ type: 'hop', id: m.by, x: m.x, y: m.y, z: m.z }); } else goOff(g, m);
  }
}
function goOff(g, m) { g.mines.splice(g.mines.indexOf(m), 1); explode(g, { id: m.id, set: true, by: m.shot ?? m.by, kind: m.kind, yaw: m.yaw, x: m.x, y: m.y + (m.kind === HOPPER && m.shot === undefined ? 1.1 : 0.35), z: m.z }); }
/** A shot going from x, y, z along d, as far as it got: any mine it hits goes off where it lies, and whatever that does is the shooter's doing. */
function tap(g, [x, y, z], d, far, by) {
  if (g.guest) return;
  for (const m of g.mines) {
    if (m.shot !== undefined || m.hop > 0 || STICKS.includes(m.kind)) continue; // a charge takes no notice of bullets
    const [r, up] = m.kind === HOPPER ? [0.24, 0.1] : [0.32, 0.27], p = [m.x - x, m.y + up - y, m.z - z], k = Math.max(0, Math.min(far, p[0] * d[0] + p[1] * d[1] + p[2] * d[2]));
    if (Math.hypot(...p.map((v, i) => v - d[i] * k)) < r) Object.assign(m, { shot: by, due: Math.min(m.due ?? Infinity, g.t + 0.03) });
  }
}
export function toss(g, e, dir, power = 11.5) {
  const kind = carries(g, e) && e.lo ? e.lo[4 + (e.second ? 1 : 0)] : undefined, bag = kind !== undefined && e.second ? 'nades2' : 'nades';
  if (!(e[bag] > 0) || e.tossed > 0) return null;
  if (KNACKS[kind]?.mine) return plant(g, e, bag, kind);
  if (g.rules.ammo !== 'endless') e[bag]--;
  e.tossed = 0.7;
  e.shield = 0;
  if (kind === STICKY) power *= 0.8;
  const n = { id: ++g.shotId, by: e.id, x: e.x + dir[0] * 0.8, y: e.y + eyes(e), z: e.z + dir[2] * 0.8, vx: dir[0] * power + e.vx * 0.4, vy: dir[1] * power + 3.6, vz: dir[2] * power + e.vz * 0.4, fuse: BREAKS.includes(kind) ? 9 : LASTS[kind] || kind === FLASH ? 1.4 : FUSE, ...(kind === undefined ? {} : { kind }) };
  g.nades.push(n);
  g.events.push({ type: 'toss', id: e.id, nade: { ...n } });
  return n;
}
/** With none left of the kind in hand, the other kind is, if there is any. */
function otherKind(g, e) { if (carries(g, e) && e.lo && !(e[e.second ? 'nades2' : 'nades'] > 0) && e[e.second ? 'nades' : 'nades2'] > 0) Object.assign(e, { second: e.second ? 0 : 1, flipped: !e.flipped }); } // flipped: not by choice, so the next life starts with the first again
export function firstAgain(e) { if (e.flipped) Object.assign(e, { second: e.second ? 0 : 1, flipped: false }); }
const BREAKS = [STICKY, CLINGER, CODOTOV]; // what stays where it lands, or is in pieces there
/** What something thrown has met, if anything: { on } for a cod, or 100 and up for something to drive. */
function meetsOne(g, n) {
  const o = g.ents.find((e) => (e.id !== n.by || n.fuse < 8.5) && !e.dead && !e.off && !e.tank && !e.aboard && bodyDistance(e, n.x, n.y, n.z) < 0.55 ** 2);
  if (o) return { on: o.id };
  const t = g.tanks.find((q) => drivable(q) && offTank(q, n.x, n.z) < 0.2 && n.y > q.y - 0.3 && n.y < q.y + 2.3);
  return t && { on: 100 + t.i };
}
/** Bounce every grenade about, and call onBoom for those whose time is up. */
export function flyNades(g, dt, onBoom) {
  const R = 0.2;
  const inside = (x, y, z) => around(g.map, x, z).some((b) => y < b.h + R && y > (b.under ?? -9) - R && Math.abs(x - b.x) < b.w + R && Math.abs(z - b.z) < b.d + R);
  for (const n of g.nades) {
    n.vy -= GRAVITY * g.rules.gravity * dt;
    if (BREAKS.includes(n.kind)) {
      const way = [n.vx, n.vy, n.vz], v = Math.hypot(...way) || 1, far = v * dt, got = rayWorld(g.map, n.x, n.y, n.z, ...way.map((q) => q / v), far + 0.1), k = Math.min(far, Math.max(0, got - 0.1)) / v;
      [n.x, n.y, n.z] = [n.x + n.vx * k, n.y + n.vy * k, n.z + n.vz * k];
      const met = meetsOne(g, n);
      n.fuse = met || got < far + 0.1 || Math.max(Math.abs(n.x), Math.abs(n.z)) > g.map.size - 0.3 || n.y < -20 ? 0 : n.fuse - dt;
      if (met) n.on = met.on;
      continue;
    }
    const x = n.x + n.vx * dt;
    if (Math.abs(x) > g.map.size - R || inside(x, n.y, n.z)) n.vx *= -0.45; else n.x = x;
    const z = n.z + n.vz * dt;
    if (Math.abs(z) > g.map.size - R || inside(n.x, n.y, z)) n.vz *= -0.45; else n.z = z;
    const y = n.y + n.vy * dt;
    const bed = groundAt(g.map, n.x, n.z) + R;
    if (y < bed) { // bounce off the slope, not just the flat
      const [sx, sz] = slopeAt(g.map, n.x, n.z), l = Math.hypot(sx, 1, sz);
      const v = (-n.vx * sx + n.vy - n.vz * sz) / l; // speed into the ground
      const k = v < 0 ? v * (v < -1.5 ? 1.42 : 1) : 0;
      n.vx = (n.vx + (k * sx) / l) * 0.8;
      n.vz = (n.vz + (k * sz) / l) * 0.8;
      n.vy -= k / l;
      n.y = bed;
    } else if (inside(n.x, y, n.z)) {
      n.vy *= Math.abs(n.vy) > 1.5 ? -0.42 : 0;
      n.vx *= 0.8;
      n.vz *= 0.8;
    } else n.y = y;
    n.fuse -= dt;
  }
  const done = g.nades.filter((n) => n.fuse <= 0);
  g.nades = g.nades.filter((n) => n.fuse > 0);
  done.forEach(onBoom);
}
/** How hard a blast at n hits a cod: 0 to MAX_HP. Boxes give cover. */
/** How far a blast reaches, next to a grenade's. */
export const SHELLED = 1.65; // a tank's
/** A frag reaches further than an ordinary grenade; the other two that go off, less. */
const REACH = { [FRAG]: 1.3, [HE]: 0.9, [PHOSPHOR]: 0.55, [CODMORE]: 1.55, [HOPPER]: 1.3, [STICKY]: 1.2, [CLINGER]: 0.95, [TELLER]: 1.1 };
const wideOf = (n) => (n.head !== undefined ? HEADS[n.head].wide : n.kind !== undefined ? REACH[n.kind] ?? 1 : n.huge ? HUGE : n.big ? BIG : n.tank ? SHELLED : 1);
export function blastOn(map, n, e) {
  const dx = e.x - n.x, dy = e.y + middle(e) - n.y - 0.25, dz = e.z - n.z;
  const d = Math.hypot(dx, dy, dz), k = wideOf(n);
  if (n.kind === CODMORE && -Math.sin(n.yaw) * dx - Math.cos(n.yaw) * dz < Math.hypot(dx, dz) * 0.4) return 0; // all of it goes one way
  if (n.kind === HOPPER && e.slide > 0) return 0; // under it
  if (d > BLAST * k || (d > 0.8 && n.kind !== HE && !STICKS.includes(n.kind) && rayWorld(map, n.x, n.y + 0.25, n.z, dx / d, dy / d, dz / d, d) < d - 0.4)) return 0;
  return d < (n.head !== undefined ? 1.9 * Math.min(1.2, k) : n.rocket && !n.big && !n.tank ? 1.9 : 1.5 * k) ? MAX_HP : d < 2.7 * k ? 3 : 1;
}
/** How hard a blast throws people. */
export const push = (n) => (n.huge ? 2.2 : n.big ? 1.5 * BIG : n.rocket ? 1.6 : 1);
/** Throw a cod away from a blast. */
export function shove(n, e, power = 1, up = power) {
  const dx = e.x - n.x, dz = e.z - n.z, d = Math.hypot(dx, dz) || 1;
  e.vx += (dx / d) * 9 * power;
  e.vz += (dz / d) * 9 * power;
  e.vy = Math.max(e.vy, 4.5 * up);
  e.launch = true;
}
const r2 = (v) => Math.round(v * 100) / 100;
/** How much of a hole each kind of grenade makes: next to none for a frag, and a door where there was none for high explosive. */
export const holeOf = (kind) => ({ [FRAG]: 0.4, [HE]: 1.75, [PHOSPHOR]: 0.3, [CODMORE]: 0.3, [HOPPER]: 0.3, [STICKY]: 2, [CLINGER]: 0.7, [TELLER]: 0.9 })[kind];
/** The same, for anything that goes off. */
export const holeBy = (n) => HEADS[n.head]?.hole ?? holeOf(n.kind) ?? (n.huge ? HOLE : n.tank ? SHELLED : 1);
export function explode(g, n) {
  if (STICKS.includes(n.kind) && !n.set) return void stick(g, n);
  if (n.kind === FLASH) return dazzle(g, n);
  if (n.kind === CODOTOV) n.y = floorAt(g.map, n.x, n.z, n.y + 0.3);
  g.blame = n.by;
  Object.assign(n, { x: r2(n.x), y: r2(n.y), z: r2(n.z) }); // so that guests dig in exactly the same place
  if (LASTS[n.kind]) { g.clouds.push({ x: n.x, y: n.y, z: n.z, t: g.t, kind: n.kind, by: n.by }); g.events.push({ type: 'cloud', id: n.by, x: n.x, y: n.y, z: n.z, kind: n.kind }); }
  if (n.huge && !g.map.wet?.(n.x, n.z)) { g.clouds.push({ x: n.x, y: n.y, z: n.z, t: g.t, kind: DUST, by: n.by }); g.events.push({ type: 'cloud', id: n.by, x: n.x, y: n.y, z: n.z, kind: DUST }); }
  if (n.kind === SMOKE || n.kind === CODOTOV) return;
  g.noise = { t: g.t, x: n.x, z: n.z };
  for (const m of g.mines) if (Math.hypot(m.x - n.x, m.z - n.z) < 2.6 * wideOf(n) && Math.abs(m.y - n.y) < 3) m.due ??= g.t + 0.12; // one sets off the next
  if ((n.kind === HE || n.kind === STICKY) && six(g)) for (const t of g.tanks) if (t.hp > 0 && Math.hypot(t.x - n.x, t.z - n.z) < 4.2) { t.work = (t.work ?? 0) + 0.52; if (t.work >= 1) Object.assign(t, { work: 0, fuse: g.t + 0.1, lit: n.by }); } // half a charge, and a little for what wears off
  g.events.push({ type: 'boom', id: n.by, x: n.x, y: n.y, z: n.z, nade: n.id, rocket: !!n.rocket, ...(n.kind === undefined ? {} : { kind: n.kind }), ...(n.kind === CODMORE ? { yaw: n.yaw } : {}), ...(n.big ? { big: true } : {}), ...(n.tank ? { tank: true } : {}), ...(n.head === undefined ? {} : { head: n.head }), ...(n.huge ? { huge: true } : {}), ...(n.keg === undefined ? {} : { keg: n.keg }) });
  const how = n.huge || n.ships ? 'salvo' : n.big ? 'lob' : n.tank ? 'tank' : n.rocket ? 'rocket' : n.kind === CODMORE ? 'codmore' : n.kind === HOPPER ? 'codty' : n.kind === TELLER ? 'teller' : n.kind === STICKY ? 'charge' : n.kind === CLINGER ? 'sticky' : n.keg === undefined ? 'nade' : 'keg';
  if (g.tanks.length) rock(g, n, how, 2.6 * wideOf(n), (n.weak ?? 1) * (HEADS[n.head]?.tank ?? 1), n.ships);
  for (const e of g.ents) {
    if (e.dead || e.off || e.tank) continue;
    let amount = (n.on === e.id ? MAX_HP : blastOn(g.map, n, e)) * (n.weak ?? 1) * (n.huge && e.zombie ? 4 : 1);
    if (!amount) continue;
    if ((e.aboard || (e.ride && rideOf(g, e).kind !== 'nest')) && !n.huge && !n.weak) amount = Math.min(amount, 3); // there is a hatch to duck behind
    if (n.rocket && e.id === n.by) amount = Math.min(amount, n.big ? 3 : 2); // so you can jump with one
    g.events.push({ type: 'splat', x: e.x, y: e.y + 0.8, z: e.z, id: e.id, by: n.by, shot: n.id, hurt: hurts(g, e, n.by), blast: true });
    if (!e.remote && !e.aboard) shove(n, e, push(n));
    wound(g, e, n.wild ? e.id : n.by, amount, Math.atan2(e.x - n.x, e.z - n.z), how, n.arm === undefined ? {} : { arm: n.arm }); // nobody gets anything for a stray shell
  }
  for (const k of kegs(g)) { // one sets off the next, a moment later
    const d = [k.x - n.x, k.y + 0.6 - n.y, k.z - n.z], len = Math.hypot(...d);
    if (len < 3.8 * wideOf(n) && (len < 1 || rayWorld(g.map, n.x, n.y, n.z, ...d.map((v) => v / len), len) > len - 0.7)) hurtKeg(g, k, n.by, KEG, 0.1 + random(g) * 0.15);
  }
  blow(g, n.x, n.y, n.z, false, n.big ? wideOf(n) : holeBy(n));
}
/** Smoke thins, and white phosphorus burns whoever is in it, twice a second. */
function runClouds(g) {
  g.clouds = g.clouds.filter((c) => g.t - c.t < LASTS[c.kind]);
  if (!g.guest) for (const c of g.clouds) {
    const fire = c.kind === CODOTOV;
    if ((c.kind !== PHOSPHOR && !fire) || g.t < (c.due ?? 0)) continue;
    c.due = g.t + 0.5;
    const r = cloudSize(c, g.t);
    if (random(g) < (fire ? 0.3 : 0.18)) { const caught = kindle(g.map, c.x, c.y, c.z, r, random(g)); if (caught) ignite(g, ...caught, c.by); } // boards and timber
    if (fire) { for (const k of kegs(g)) if (k.hp === KEG && Math.hypot(k.x - c.x, k.z - c.z) < r) hurtKeg(g, k, c.by, 1); for (const t of g.tanks) if (drivable(t) && Math.abs(t.y - c.y) < 2 && offTank(t, c.x, c.z) < r * 0.6) dent(g, t, c.by, 'codotov'); }
    for (const e of g.ents) if (!e.dead && !e.off && !e.boat && Math.hypot(e.x - c.x, e.z - c.z) < r && Math.abs(e.y - c.y) < (fire ? 1.5 : 2.6)) { g.events.push({ type: 'splat', x: r2(e.x), y: r2(e.y + 0.8), z: r2(e.z), id: e.id, by: c.by, shot: -4, hurt: hurts(g, e, c.by) }); wound(g, e, c.by, fire ? 1 : 0.75, Math.atan2(e.x - c.x, e.z - c.z), fire ? 'codotov' : 'phosphor'); }
  }
}
// ---------- fire ----------
/** Piece `of` of the arena catches, at x, y, z. by: whose doing it is. */
export function ignite(g, of, x, y, z, by = 0) {
  if (!g.rules.dig || g.map.burnt?.has(of) || g.fires.length >= ALIGHT || g.fires.some((f) => f.of === of)) return false;
  const f = { of, x: r2(x), y: r2(y), z: r2(z), t: r2(g.t), by };
  g.fires.push(f);
  g.events.push({ type: 'fire', id: by, of, x: f.x, y: f.y, z: f.z });
  return true;
}
/** What fire there is goes on to its end. The host does the rest: it jumps, hurts, smokes and weakens. */
function runFires(g) {
  for (const k of g.kindling.filter((q) => q.at <= g.t)) { g.kindling.splice(g.kindling.indexOf(k), 1); ignite(g, k.of, k.x, k.y, k.z, k.by); }
  for (const f of [...g.fires]) {
    const age = g.t - f.t;
    if (age > lasts(g.map, f)) {
      g.fires.splice(g.fires.indexOf(f), 1);
      (g.map.burnt ??= new Set()).add(f.of);
      continue;
    }
    if (g.guest || g.t < (f.due ?? 0)) continue;
    f.due = g.t + 0.5;
    for (const [of, x, y, z, wait] of jumps(g.map, f, g.t, (n) => g.fires.some((q) => q.of === n) || g.kindling.some((q) => q.of === n), () => random(g))) g.kindling.push({ of, x, y, z, by: f.by, at: g.t + wait });
    if (age > 5 + 9 * (f.puffs ?? 0) && g.clouds.filter((c) => c.kind === SOOT).length < 7) { f.puffs = (f.puffs ?? 0) + 1; const c = { x: f.x, y: r2(f.y + 1.1), z: f.z, t: g.t, kind: SOOT, by: f.by }; g.clouds.push(c); g.events.push({ type: 'cloud', id: f.by, x: c.x, y: c.y, z: c.z, kind: SOOT }); }
    if (age > 6 && random(g) < 0.035) { // a board or two burns through
      const b = (around(g.map, f.x, f.z) ?? []).find((q) => q.of === f.of);
      if (b) { const [x, y, z] = nearest(b, f.x + (random(g) - 0.5) * 4, f.y, f.z + (random(g) - 0.5) * 4).map(r2); g.blame = f.by; g.events.push({ type: 'chip', id: f.by, x, y, z, k: 0.55 }); blow(g, x, y, z, false, 0.55); }
    }
  }
  if (!g.guest && g.fires.length) for (const e of g.ents) if (!e.dead && !e.off && !e.tank && g.t >= (e.singed ?? 0) && burning(g, e.x, e.y + 0.5, e.z, 0.85) > 0.4) {
    e.singed = g.t + 0.5;
    const f = g.fires[0], by = burning.by ?? f.by;
    g.events.push({ type: 'splat', x: r2(e.x), y: r2(e.y + 0.8), z: r2(e.z), id: e.id, by, shot: -4, hurt: hurts(g, e, by) });
    wound(g, e, by, 0.7, e.yaw, 'codotov');
  }
}
/** How fierce the fire is within reach of a place: 0 to 1. */
export function burning(g, x, y, z, reach) {
  let most = 0; burning.by = undefined;
  for (const b of around(g.map, x, z)) {
    const f = g.fires.find((q) => q.of === b.of); if (!f) continue;
    const p = nearest(b, x, y, z); if (Math.hypot(p[0] - x, p[1] - y, p[2] - z) > reach) continue;
    const k = blaze(f, g.t, ...p); if (k > most) [most, burning.by] = [k, f.by];
  }
  return most;
}
// ---------- buildings coming down ----------
// When less than half is left of what holds up a storey (fall.js), it groans, and then it falls. The host says so; `g.falls` is what is on its way.
/** Has that blast gone through too much? */
function strain(g, x, z) {
  for (const s of shaken(g.map, x, z)) if (!g.falls.some((f) => f.n === s.n) && standing(g.map, s) < HALF_LEFT) giveWay(g, s, WARNING, g.blame ?? 0);
}
function giveWay(g, s, wait, by) {
  g.falls.push({ n: s.n, at: g.t + wait, by });
  g.events.push({ type: 'groan', id: by, n: s.n, s: wait });
}
function runFalls(g) {
  for (const f of g.falls.filter((q) => q.at <= g.t)) {
    g.falls.splice(g.falls.indexOf(f), 1);
    const s = storeysOf(g.map)[f.n];
    if (g.map.down?.has(f.n)) continue;
    const spill = 0.3 + (s.above.length > 1 ? 1 + s.above.length * 0.45 : 0.4); // a tall one throws some of it into the street
    const under = g.ents.filter((e) => !e.dead && !e.off && e.y > s.low - 1 && e.y < s.h + 4 * s.above.length + 2 && inside(s, e, spill) > 0).map((e) => [e, e.y < s.h - 0.6, inside(s, e, 0.3)]);
    g.events.push({ type: 'fall', id: f.by, n: s.n });
    bringDown(g, s.n);
    g.noise = { t: g.t, x: s.x, z: s.z };
    for (const [e, below, deep] of under) { // whoever is beneath it is done for, but for the very edge. Whoever was on top comes down with it
      if (e.tank) continue;
      g.events.push({ type: 'splat', x: r2(e.x), y: r2(e.y + 0.8), z: r2(e.z), id: e.id, by: f.by, shot: -4, hurt: hurts(g, e, f.by) });
      wound(g, e, f.by, below ? (deep > 1.1 ? MAX_HP : deep > 0 ? 3 : 2) : 2, Math.atan2(e.x - s.x, e.z - s.z), 'rubble');
    }
    for (const t of g.tanks) if (drivable(t) && inside(s, t, 0.5) > 0 && t.y < s.h) dent(g, t, f.by, 'rubble');
    for (const k of kegs(g)) if (inside(s, k) > 0) hurtKeg(g, k, f.by, KEG, 0.2 + random(g) * 0.3);
    for (const m of g.mines) if (inside(s, m) > 0) m.due ??= g.t + 0.1;
    const wide = Math.max(1, Math.round(s.w / 4.5)), deep = Math.max(1, Math.round(s.d / 4.5));
    for (let i = 0; i < Math.min(2, wide); i++) for (let j = 0; j < Math.min(2, deep); j++) { const c = { x: r2(s.x + (wide > 1 ? (i - 0.5) * s.w : 0)), y: r2(s.low), z: r2(s.z + (deep > 1 ? (j - 0.5) * s.d : 0)), kind: DUST, by: f.by }; g.clouds.push({ ...c, t: g.t }); g.events.push({ type: 'cloud', id: f.by, x: c.x, y: c.y, z: c.z, kind: DUST }); }
    for (const o of s.below) if (!g.map.down.has(o.n) && !g.falls.some((q) => q.n === o.n) && standing(g.map, o) < Math.min(0.92, HALF_LEFT + 0.12 * (1 + s.above.length))) giveWay(g, o, 0.45, f.by); // and it goes on down through what is weaker
  }
}
/** The arena itself, here and wherever it is heard of. */
export function bringDown(g, n) {
  const s = storeysOf(g.map)[n];
  if (g.rules.dig && s && collapse(g.map, n)) resurvey(g, s.x, s.z, Math.max(s.w, s.d) + 4);
}
/** The rocks across the road, here and wherever it is heard of: blown, or come down again. */
export function gate(g, n, open) {
  const at = swing(g.map, n, open);
  if (at) resurvey(g, ...at, 11);
  g.routes = null;
}
/** Break the arena, if the rules allow it. */
export const CHUNK = 0.8; // of a grenade's hole
export function blow(g, x, y, z, big = false, k = 1) {
  if (y <= GATE) { const n = Math.round(GATE - y); return gate(g, n >> 1, n % 2 === 1); }
  if (y <= FELL) return bringDown(g, FELL - y); // for somebody who came late
  if (!g.rules.dig || !dig(g.map, x, y, z, g.rules.dig * (big ? BIG : k))) return;
  if (!g.guest) strain(g, x, z);
  resurvey(g, x, z, (g.map.levels ? 11 : 5) + (big || k > 1.2 ? 4 : 0));
}
function resurvey(g, x, z, reach) {
  const known = grids.get(g.map); // bots may now have new ways through, or fewer
  if (!known) return;
  const N = g.map.size * 2;
  for (let j = cell(g.map, z - reach); j <= cell(g.map, z + reach); j++) for (let i = cell(g.map, x - reach); i <= cell(g.map, x + reach); i++) {
    const c = j * N + i;
    survey(g.map, c, known.h, known.L, known.cliff);
    known.shut[c] = +Number.isNaN(known.h[c * known.L]);
  }
}

// ---------- jump pads ----------
// Only on the big arenas (`jumps` in maps.js). Swim onto one and it throws you across, always to the same place, give or take
// what little you can steer. The device that moves you works it out, like any other step.
export const PAD = 1.15; // how wide one is
/** The pad under someone, if they are standing on it. */
export const padAt = (map, e) => (map.pads?.length ? map.pads.find((p) => Math.hypot(p.x - e.x, p.z - e.z) < PAD && Math.abs(e.y - groundAt(map, p.x, p.z)) < 0.7) : undefined);
/** Off it goes. */
function spring(g, e, p) {
  const pull = GRAVITY * g.rules.gravity, time = p.time / Math.sqrt(g.rules.gravity); // as high, whatever the gravity
  Object.assign(e, { vx: (p.tx - e.x) / time, vz: (p.tz - e.z) / time, vy: (p.ty - e.y) / time + (pull * time) / 2, fly: time + 0.5, slide: 0, grounded: false, launch: true });
}
const CLIMB = 4.4; // metres a second
/** The ladder within reach, if what it leans on is still there. */
export const ladderAt = (map, e) => map.ladders.find((l) => { const x = e.x - l.x, z = e.z - l.z; return e.y < l.top && Math.abs(x * l.dz + z * l.dx) < 0.75 && x * l.dx + z * l.dz > -0.6 && x * l.dx + z * l.dz < 1.3 && holds(map, l, Math.min(e.y + 0.3, l.top - 0.3)); }) ?? null;
/** Is the ground here too steep to swim up? Only arenas with a `steep` have cliffs: metres up for each metre along. */
export const tooSteep = (map, x, z) => { // as it was built, too: nobody gets stuck in a crater
  const over = ([a, b]) => a * a + b * b > map.steep * map.steep;
  return over(slopeAt(map, x, z)) && (!map.land || over(slopeAt({ height: map.land }, x, z)));
};
/** On a cliff you can go along or down it, and slip if you stay. */
function cling(map, e, x, z, dt) {
  if (e.y > groundAt(map, e.x, e.z) + 0.05 || !tooSteep(map, e.x, e.z)) return; // above it, or no cliff
  const [a, b] = slopeAt(map, e.x, e.z), l = Math.hypot(a, b), up = Math.max(0, ((e.x - x) * a + (e.z - z) * b) / l) + 2.5 * dt;
  e.x -= (a / l) * up;
  e.z -= (b / l) * up;
}
export const WINDED = 10; // seconds from one slide to the next in Hard Cod
const DRIFT = 6; // metres a second, under a parachute
/** Walk, jump, slide on your belly, and follow the ground. mx, mz is the wanted velocity 0..1. */
export function move(g, e, mx, mz, jump, dt, slide = false) {
  const { map, rules } = g;
  const len = Math.hypot(mx, mz);
  const [sx, sz] = slopeAt(map, e.x, e.z);
  const climb = len ? (mx * sx + mz * sz) / len : 0; // hills slow you down going up
  if (len > 0.3 && silly(rules, 'hop')) jump = true;
  const k = (len > 1 ? 1 / len : 1) * SPEED * rules.speed * (gunOf(e)?.weight ?? 1) * (gunOf(e) && e.deep ? 0.7 : 1) * (carrying(g, e) ? 0.9 : 1) * drag(g, e) * gait(g, e) * (e.charge > 0 || (e.w === 8 && (e.deep || (e.bot && e.aim))) ? 0.5 : rules.hard && e.deep ? 0.65 : e.w === 9 ? 1.4 : e.w === 5 ? 1.15 : 1) * (e.w === 6 ? 0.75 - 0.2 * Math.min(1, e.spin) : 1) * Math.max(0.6, Math.min(1.15, 1 - climb * 0.45));
  const pace = Math.hypot(e.vx, e.vz);
  const pad = e.grounded && padAt(map, e);
  if (pad) spring(g, e, pad);
  if (e.fly > 0) e.fly = e.grounded ? 0 : e.fly - dt;
  if (slide && rules.slide && len > 0.2 && e.grounded && !(e.slide > 0) && !(e.slideCool > 0) && !(e.charge > 0) && pace > 3 * rules.speed) {
    const go = Math.max(11.5 * rules.speed, pace);
    e.vx *= go / pace;
    e.vz *= go / pace;
    e.slide = SLIDE;
    if (rules.hard) e.slideCool = WINDED;
    e.shield = 0;
  }
  if (e.fly > 0) { e.vx += mx * 3 * dt; e.vz += mz * 3 * dt; } else if (e.slide > 0) {
    const drag = Math.exp(-1.2 * dt);
    e.vx = e.vx * drag + (mx * 5 - (e.grounded ? sx * 13 : 0)) * dt;
    e.vz = e.vz * drag + (mz * 5 - (e.grounded ? sz * 13 : 0)) * dt;
    e.slide -= dt;
    const now = Math.hypot(e.vx, e.vz);
    if (now > 7.5 && (e.vx * sx + e.vz * sz) / now < -0.12) e.slide = Math.max(e.slide, 0.12); // downhill keeps it going
    if (e.slide <= 0 || now < 3.2) { e.slide = 0; e.slideCool = Math.max(e.slideCool, 0.45); }
  } else {
    const grip = 1 - Math.exp((e.launch ? -2 : silly(rules, 'ice') || e.frozen > 0 ? -1.5 : -12) * dt); // thrown or slide-jumping cod keep their speed
    e.vx += (mx * k - e.vx) * grip;
    e.vz += (mz * k - e.vz) * grip;
  }
  const [fromX, fromZ] = [e.x, e.z];
  e.x += e.vx * dt;
  e.z += e.vz * dt;
  if (map.steep && !(e.fly > 0)) cling(map, e, fromX, fromZ, dt);
  const wide = RADIUS * (e.zombie || rules.silly ? 1 : Math.min(1.75, e.big || 1)); // too wide for the narrow ways, when it has eaten
  const lim = map.size - wide;
  e.x = Math.max(-lim, Math.min(lim, e.x));
  e.z = Math.max(-lim, Math.min(lim, e.z));
  let floor = groundAt(map, e.x, e.z), roof = Infinity;
  for (const b of around(map, e.x, e.z)) {
    if (b.under !== undefined && e.y + TALL - 0.1 <= b.under) { // it is over our head
      if (Math.abs(e.x - b.x) < b.w + 0.3 && Math.abs(e.z - b.z) < b.d + 0.3) roof = Math.min(roof, b.under);
      continue;
    }
    const cx = Math.max(b.x - b.w, Math.min(b.x + b.w, e.x)), cz = Math.max(b.z - b.d, Math.min(b.z + b.d, e.z));
    const dx = e.x - cx, dz = e.z - cz;
    const d = Math.hypot(dx, dz);
    if (d >= wide) continue;
    if (e.y >= b.h - 0.12 || (e.grounded && b.h - e.y <= STEP)) { floor = Math.max(floor, b.h); continue; }
    if (d > 1e-6) {
      e.x = cx + (dx / d) * wide;
      e.z = cz + (dz / d) * wide;
    } else { // centre is inside: leave by the nearest side
      const sides = [[b.x - b.w - wide, e.z], [b.x + b.w + wide, e.z], [e.x, b.z - b.d - wide], [e.x, b.z + b.d + wide]];
      sides.sort((p, q) => Math.hypot(p[0] - e.x, p[1] - e.z) - Math.hypot(q[0] - e.x, q[1] - e.z));
      [e.x, e.z] = sides[0];
    }
  }
  const into = (x, z, y) => around(map, x, z).some((b) => y < b.h - 0.2 && y + 1.15 > (b.under ?? -9) && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d);
  if (into(e.x, e.z, Math.max(e.y, floor)) && !into(fromX, fromZ, e.y)) { Object.assign(e, { x: fromX, z: fromZ, vx: 0, vz: 0 }); floor = Math.max(groundAt(map, fromX, fromZ), floorAt(map, fromX, fromZ, e.y)); } // squeezed from one wall into another, as in a hole with no headroom: stay out of it
  for (const k of map.kegs ?? []) if (k.hp > 0 && e.y < k.y + TALLKEG - 0.1 && e.y + TALL > k.y) {
    const dx = e.x - k.x, dz = e.z - k.z, d = Math.hypot(dx, dz), room = WIDEKEG + RADIUS * 0.8;
    if (d < room) { const u = d > 1e-6 ? [dx / d, dz / d] : [1, 0]; e.x = k.x + u[0] * room; e.z = k.z + u[1] * room; if (e.bot && len) { const way = (Math.floor(g.t / 1.5) + e.id) % 2 ? 4 : -4; e.x -= u[1] * way * dt; e.z += u[0] * way * dt; } } // bots feel their way round
  }
  if (g.tanks?.length) floor = Math.max(floor, beside(g, e));
  if (map.height) floor = Math.max(floor, groundAt(map, e.x, e.z)); // the boxes may have moved us
  const l = map.ladders.length && !(e.slide > 0) ? ladderAt(map, e) : null;
  if (l) {
    const deep = (e.x - l.x) * l.dx + (e.z - l.z) * l.dz, out = Math.max(0, Math.min(deep, 5 * dt + Math.max(0, e.vx * l.dx + e.vz * l.dz) * dt)); // the ladder stands off the wall
    const push = len > 0.1 ? (mx * l.dx + mz * l.dz) / len : 0;
    if (push > 0.5 && !jump) { // swim into it to climb
      e.x -= l.dx * out;
      e.z -= l.dz * out;
      e.y = Math.min(l.top + 0.35, e.y + CLIMB * Math.max(0.55, Math.min(1, len)) * dt);
      Object.assign(e, { vy: 0, grounded: false, launch: false });
      return;
    }
    if (push > -0.5 && !jump && e.y > floor + 0.05 && e.vy <= 0) { // hold on, slipping a little
      Object.assign(e, { y: Math.max(floor, e.y - 0.6 * dt), vy: 0, grounded: false });
      return;
    }
  }
  // On the ground, or close enough above it to follow a slope down.
  const on = e.vy <= 0 && (e.y <= floor + 0.02 || (e.grounded && e.y - floor < (map.levels ? STEP : 0.4)));
  if (on && (!jump || (map.steep && floor === groundAt(map, e.x, e.z) && tooSteep(map, e.x, e.z)))) { // there is nothing to jump off on a cliff
    e.y = floor;
    e.vy = 0;
    e.grounded = true;
    e.launch = false;
    return;
  }
  if (on) {
    e.vy = JUMP;
    if (e.slide > 0) { e.launch = true; e.slide = 0; e.slideCool = Math.max(e.slideCool, 0.25); }
  }
  e.grounded = false;
  e.vy -= GRAVITY * rules.gravity * dt;
  if (e.chute) e.vy = Math.max(e.vy, -DRIFT);
  e.y += e.vy * dt;
  if (e.vy > 0 && e.y + TALL > roof) { e.y = Math.max(floor, roof - TALL); e.vy = 0; }
  if (e.y <= floor) {
    e.y = floor;
    e.vy = 0;
    e.chute = 0;
    e.grounded = true;
    e.launch = false;
    if (e.fly > 0) { e.vx *= 0.3; e.vz *= 0.3; } // a pad drops you there: no skidding on into something
  }
}

// ---------- bots ----------
const cell = (map, v) => Math.max(0, Math.min(map.size * 2 - 1, Math.floor(v + map.size)));
const grids = new WeakMap();
/** Can a cod fit with its feet at height y? */
const roomAt = (map, x, y, z) => !around(map, x, z).some((b) => b.h > y + STEP && (b.under ?? -99) < y + TALL && Math.abs(x - b.x) < b.w + RADIUS + 0.05 && Math.abs(z - b.z) < b.d + RADIUS + 0.05);
/** Where one can swim, by square metre: the height of the ground, and on maps with several levels, of up to
 *  two things to stand on above it. NaN where there is no room. Square c, level l is number c * L + l. */
function survey(map, c, h, L, cliff) {
  const N = map.size * 2, x = (c % N) + 0.5 - map.size, z = ((c / N) | 0) + 0.5 - map.size, low = groundAt(map, x, z);
  h[c * L] = roomAt(map, x, low, z) ? low : NaN;
  if (cliff) cliff[c] = +tooSteep(map, x, z);
  if (L < 2) return;
  const tops = [...new Set(around(map, x, z).filter((b) => !b.roof && !b.rock && b.h > low + 0.2 && Math.abs(x - b.x) <= b.w && Math.abs(z - b.z) <= b.d && roomAt(map, x, b.h, z)).map((b) => b.h))].sort((a, b) => a - b);
  for (let l = 1; l < L; l++) h[c * L + l] = tops[l - 1] ?? NaN;
}
export function levels(map) {
  if (!grids.has(map)) {
    const N = map.size * 2, L = map.levels ? 3 : 1, h = new Float32Array(N * N * L), cliff = map.steep ? new Uint8Array(N * N) : null;
    for (let c = 0; c < N * N; c++) survey(map, c, h, L, cliff);
    grids.set(map, { L, h, cliff, shut: Uint8Array.from({ length: N * N }, (_, c) => +Number.isNaN(h[c * L])) });
  }
  return grids.get(map);
}
/** Squares of ground nobody can swim over. */
export const openWater = (map) => levels(map).shut;
/** The number of the place to stand nearest to a point. */
export function placeAt(map, x, z, y = groundAt(map, x, z)) {
  const { L, h } = levels(map), c = cell(map, z) * map.size * 2 + cell(map, x);
  let best = c * L;
  for (let l = 1; l < L; l++) if (h[c * L + l] <= y + 0.7) best = c * L + l;
  return best;
}
/** For finding ways: the squares pads are on, and which pads land on a square. */
const padded = new WeakMap();
function padSquares(map) {
  if (!padded.has(map)) {
    const N = map.size * 2, { L } = levels(map), on = new Set(), to = new Map();
    for (const p of map.pads) {
      const mine = [];
      for (let j = cell(map, p.z - PAD); j <= cell(map, p.z + PAD); j++) for (let i = cell(map, p.x - PAD); i <= cell(map, p.x + PAD); i++) if (Math.hypot(i + 0.5 - map.size - p.x, j + 0.5 - map.size - p.z) < PAD + 0.1) mine.push((j * N + i) * L);
      mine.forEach((o) => on.add(o));
      const end = placeAt(map, p.tx, p.tz, p.ty);
      to.set(end, [...(to.get(end) ?? []), mine]);
    }
    padded.set(map, { on, to });
  }
  return padded.get(map);
}
let trail = new Int32Array(0); // squares still to look at: kept, since a new one for every way found is what takes the time
/** How many steps from everywhere to a point, or -1. You can drop down, but only climb steps. near: a place it is wanted for: it stops a
 *  little beyond that, and says so (`field.part`). */
export function flood(map, x, z, y, near = -1) {
  const N = map.size * 2, { L, h, shut, cliff } = levels(map), field = new Int16Array(N * N * L).fill(-1);
  if (trail.length < N * N * L) trail = new Int32Array(N * N * L);
  const queue = trail;
  let end = 1;
  queue[0] = placeAt(map, x, z, y);
  field[queue[0]] = 0;
  const jumps = map.pads?.length ? padSquares(map) : null, soon = []; // pads whose far end we have come to, and how many steps off that makes them
  for (let n = 0; n < end; n++) {
    const q = queue[n], c = (q / L) | 0, i = c % N, j = (c / N) | 0, on = field[q] + 1, high = h[q], up = q % L;
    if (near >= 0 && field[near] >= 0 && on > field[near] + 8) { field.part = true; break; }
    if (jumps) {
      for (const p of jumps.to.get(q) ?? []) soon.push([field[q] + 10, p]);
      while (soon.length && soon[0][0] <= field[q] + 1) { const [at, p] = soon.shift(); for (const o of p) if (field[o] < 0) { field[o] = at; queue[end++] = o; } }
    }
    for (let way = 0; way < 4; way++) {
      if (way === 0 ? i === N - 1 : way === 1 ? !i : way === 2 ? j === N - 1 : !j) continue;
      const k = c + (way === 0 ? 1 : way === 1 ? -1 : way === 2 ? N : -N);
      if (jumps?.on.has(k * L)) continue; // nobody swims across a pad: it throws them
      if (L === 1) { if (field[k] < 0 && !shut[k]) { field[k] = on; queue[end++] = k; } continue; }
      for (let l = 0; l < L; l++) {
        const o = k * L + l; // from o to q: is that a step anyone can take?
        if (field[o] >= 0) continue;
        const from = h[o];
        if (from !== from || (high - from > STEP && (l || up)) || (from - high > 0.8 && !drop(map, i, j, from))) continue; // NaN is the only thing that isn't itself
        if (cliff && high > from && !l && !up && (cliff[k] || cliff[c])) continue;
        field[o] = on;
        queue[end++] = o;
      }
    }
  }
  return field;
}
/** Is there room at height y over the middle of a square, to swim off a ledge? */
const drop = (map, i, j, y) => roomAt(map, i + 0.5 - map.size, y, j + 0.5 - map.size);
/** Finding ways is most of what bots cost. When a lot has been done in one step, those who haven't thought yet wait for the next, so
 *  that no picture has to wait for all of it. */
const toil = (g, v) => { if (g.toil?.t !== g.t) g.toil = { t: g.t, v: 0 }; g.toil.v += v; };
const weary = (g) => g.toil?.t === g.t && g.toil.v >= 2;
/** The same, remembered: bots often want the same places, and keep wanting them. */
function route(g, goal, e) {
  if (g.routes?.digs !== g.map.digs.length) g.routes = { digs: g.map.digs.length, to: new Map() };
  const { to } = g.routes, at = placeAt(g.map, ...goal), from = e ? placeAt(g.map, e.x, e.z, e.y) : -1, known = to.get(at);
  if (!known || (known.part && !(known[from] >= 0))) {
    if (to.size > 60) to.delete(to.keys().next().value);
    const field = flood(g.map, ...goal.slice(0, 2), goal[2], known ? -1 : from); // only as far as it has to go, unless somebody further off wants it as well
    to.set(at, field);
    toil(g, (field.part ? 0.4 : 1) * Math.max(1, (g.map.size / 62) ** 2)); // the biggest arenas take longer
  }
  return to.get(at);
}
function downhill(map, field, e) {
  const N = map.size * 2, { L, h, shut } = levels(map), i = cell(map, e.x), j = cell(map, e.z), at = placeAt(map, e.x, e.z, e.y);
  let best = field[at] < 0 ? 9999 : field[at], to = null;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const a = i + di, b = j + dj;
    if ((!di && !dj) || a < 0 || b < 0 || a >= N || b >= N) continue;
    if (di && dj && (L > 1 || shut[j * N + a] || shut[b * N + i])) continue;
    for (let l = 0; l < L; l++) {
      const o = (b * N + a) * L + l, v = field[o];
      if (v < 0 || v >= best || (L > 1 && h[o] - e.y > 0.9 && (l || at % L))) continue;
      best = v;
      to = [a + 0.5 - map.size - e.x, b + 0.5 - map.size - e.z];
    }
  }
  return to;
}

const HASTY = 0.05; // radians more that bots miss by with bullets, which are there at once: nobody can swim out of their way any more
const IDEAL = [11, 20, 11, 3, 9, 4, 10, 8, 26, 1, 14, 24, 11, 32, 12, 14, 8, 15, 5]; // metres each weapon is best at, in the order of WEAPONS
/** The best thing to hold at a distance, for bots that know. */
function choose(g, e, d) {
  const best = [...(d < 4 ? [3, 10, 9, 5, 6, 7] : d < 9 ? [3, 1, 10, 6, 2, 5, 7, BOW] : d < 18 ? [1, 2, 10, BOW, 6, 8, 7, 4] : [1, 8, 10, BOW, 6]), 12, 14, 11, 13];
  const got = [+hasGun(g, e), e.rails, e.rockets, e.shells, e.plates, e.watts, e.belt, e.slugs, e.rounds, e.fuel, e.flint, e.garand, e.tommy, e.karbine, e.mp, 0, 0, e.bolts, e.frost];
  const o = e.aim && g.ents[e.aim.id], solid = o?.frozen > 0;
  if (got[FREEZER] > 0 && d < 8 && !solid && !(o?.thawed > 0) && gunsOf(g, e).length > 1) return FREEZER; // and then whatever else it has
  return best.find((w) => got[w] > 0 && !(solid && w === 5) && !(w === 10 && e.ram > 0 && d > 4) && !(w === 7 && d > (g.rules.hard ? 40 : 13)) && !(w === 2 && d < 5)) ?? (hasGun(g, e) ? 0 : Math.max(0, loaded(e)));
}
const DRILLED = 0.45; // how wild a bot of the Six is, next to any other
/** Is somebody's flashlight on? While they aim, or fire. */
export const lit = (e) => !e.dead && (e.torch === undefined ? !!gunOf(e)?.light && (e.deep || e.cool > 0) : e.torch && (!gunOf(e) || gunOf(e).light));
// ---------- lights out ----------
// So dark that there is nothing to see but what somebody's flashlight is on, what shines, and what a night scope shows. Where there are loadouts, a flashlight has to be on a gun, and is always on while that gun is in hand; elsewhere everybody has one, with a switch. `torch` is whether it is on: undefined without one.
export const pitch = (g) => g.rules.dark === 2;
export const BEAM = { half: 0.24, far: 27 }; // how wide, in radians from its middle, and how many metres it is any use for
/** Is o in the light that e holds? Walls aren't looked at. */
export const inBeam = (e, o) => { const d = heading(e.yaw, e.pitch || 0), v = [o.x - e.x, o.y - e.y, o.z - e.z], far = Math.hypot(...v) || 1; return far < BEAM.far && v[0] * d[0] + v[1] * d[1] + v[2] * d[2] > Math.cos(BEAM.half + 0.45 / far) * far; };
/** Has it a light? */
export const lamped = (g, e) => pitch(g) && !e.zombie && (!carries(g, e) || [PRIME, SIDE].some((w) => gunOf(e, w)?.light));
/** Is there light on o, or is e looking at it through a night scope? Help with aiming, and firing by itself, need this much. */
export function shown(g, e, o, d) {
  if (!pitch(g)) return true;
  if (lit(o)) return d < 42; // whoever shines is seen from further off than what they shine at
  if (d < 40 && gunOf(e)?.nv && (e.bot || e.deep)) { const [x, , z] = heading(e.yaw); if (x * (o.x - e.x) + z * (o.z - e.z) > d * 0.85) return true; }
  if (d < 34 && g.ents.some((q) => lit(q) && !q.off && inBeam(q, o) && (q === e || sees(g.map, q, o)))) return true;
  return d < 30 && g.clouds.some((c) => (c.kind === CODOTOV || c.kind === PHOSPHOR) && Math.hypot(c.x - o.x, c.z - o.z) < 6);
}
/** Does a bot know where o is in the dark, d metres off, if nothing is in the way? What is shown, and what is right there, heard, or has just fired. */
export function madeOut(g, e, o, d) {
  if (!pitch(g) || d < 3.5) return true;
  if (o.tank || o.ride || o.boat) return d < 30;
  if (d < 8 && swish(o) > 0.3) return true;
  return (d < 42 && g.t - (o.loud ?? -9) < 0.4) || shown(g, e, o, d);
}
/** On, or off. */
export function torch(g, e) { if (e.torch === undefined || e.dead || carries(g, e)) return null; // one on a gun is always on
  e.torch = !e.torch; g.events.push({ type: 'torch', id: e.id, on: e.torch }); return 'torch'; }
/** How many metres further off that gives them away. */
const beacon = (e) => (lit(e) ? 11 : 0) + (gunOf(e)?.laser ? 4 : 0);
const eyesAt = (e) => ({ x: e.x, y: e.y + 0.9, z: e.z });
/** From how far off a silenced gun can be heard. */
const COUGH = 10;
/** Is somebody's light right in this one's eyes? */
const dazzled = (e, foe, d) => d < 15 && lit(foe) && -Math.sin(foe.yaw) * (e.x - foe.x) - Math.cos(foe.yaw) * (e.z - foe.z) > 0.94 * d;
/** Where everybody has a Codsket: does this one charge with an empty one? It changes its mind from life to life. */
const reckless = (g, e) => (six(g) || g.rules.hard === 2) && (e.id * 7 + (e.life || 0)) % 3 > 0;
/** Somewhere near, out of sight of foe, to get to and be hidden. */
function shelter(g, e, foe, far) {
  let best = null, least = Infinity;
  for (let i = 0; i < 12; i++) {
    const a = random(g) * 6.283, r = 2 + random(g) * far, x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r;
    if (Math.max(Math.abs(x), Math.abs(z)) > g.map.size - 1) continue;
    const y = floorAt(g.map, x, z, e.y + 0.6), at = { x, y, z };
    if (r < least && !sees(g.map, foe, at) && sees(g.map, e, at)) [best, least] = [[x, z, y], r];
  }
  return best;
}
// Plans: what a bot is up to until it is codded or changes its mind. Some take a high place with a long view and shoot from there,
// some go round and come at people from the side, out of sight on the way, and the rest just get on with it.
const views = new WeakMap();
/** Everywhere that can be got to from a place: flood says how to get to it, which isn't the same, since you can drop but not climb. */
export function reached(map, x, z) {
  const N = map.size * 2, { L, h, cliff } = levels(map), got = new Uint8Array(N * N * L), queue = [placeAt(map, x, z)];
  got[queue[0]] = 1;
  for (let n = 0; n < queue.length; n++) {
    const o = queue[n], c = (o / L) | 0, i = c % N, j = (c / N) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= N || b >= N) continue;
      for (let l = 0; l < L; l++) {
        const q = (b * N + a) * L + l;
        if (got[q] || Number.isNaN(h[q]) || (h[q] - h[o] > STEP && (l || o % L)) || (h[o] - h[q] > 0.8 && !drop(map, a, b, h[o])) || (cliff && h[q] > h[o] && !l && !(o % L) && (cliff[c] || cliff[b * N + a]))) continue;
        got[q] = 1;
        queue.push(q);
      }
    }
  }
  return got;
}
/** Good places to shoot from on an arena: high up, with a long view one way and something behind. [x, z, y, yaw], the best first. */
export function perchesOf(map) {
  if (views.has(map.whole ?? map)) return views.get(map.whole ?? map);
  const N = map.size * 2, { L, h } = levels(map), home = flood(map, ...map.spawns[0]), got = reached(map, ...map.spawns[0]), high = [], out = [];
  for (let q = 0; q < h.length; q++) {
    const c = (q / L) | 0, x = (c % N) + 0.5 - map.size, z = ((c / N) | 0) + 0.5 - map.size;
    if (got[q] && home[q] >= 0 && h[q] > 2.4 && (q % L ? h[q] - groundAt(map, x, z) > 2.4 : true)) high.push([x, z, h[q]]);
  }
  let s = 11;
  const next = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 320 && high.length; i++) {
    const [x, z, y] = high[(next() * high.length) | 0], open = [];
    let worth = 0, dx = 0, dz = 0;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283, [u, v] = [Math.sin(a), Math.cos(a)];
      let far = 0;
      for (const r of [12, 21, 30]) { const p = { x: x + u * r, z: z + v * r }; if (Math.max(Math.abs(p.x), Math.abs(p.z)) > map.size - 1) break; p.y = groundAt(map, p.x, p.z) + 0.7; if (p.y < y - 1.5 && sees(map, { x, y, z }, p)) far += r / 12; }
      if (far) { open.push(k); worth += far; dx += u * far; dz += v * far; }
    }
    if (worth > 3) out.push([x, z, y, Math.atan2(-dx, -dz), worth * (open.length > 6 ? 0.5 : 1)]); // on show all round isn't a good place
  }
  out.sort((p, q) => q[4] - p[4]);
  const best = [];
  for (const p of out) if (best.length < 28 && best.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1], (q[2] - p[2]) * 2) > 6)) best.push(p);
  views.set(map.whole ?? map, best);
  return best;
}
/** Like flood, but keeping out of someone's sight is worth a detour. */
function sneak(map, to, foe, dodge, by) {
  const N = map.size * 2, W = N >> 1, { L, h, cliff } = levels(map), field = new Int16Array(N * N * L).fill(-1), start = placeAt(map, ...to), goal = placeAt(map, by.x, by.z, by.y), rows = [[start]], seen = new Int8Array((W + 1) * (W + 1) * L);
  const dear = (q, i, j, l) => { // what a square costs: more where they can see it. Four squares at a time, since looking is slow
    const k = ((j >> 1) * W + (i >> 1)) * L + l;
    if (!seen[k]) { const x = (i | 1) - map.size, z = (j | 1) - map.size; seen[k] = Math.hypot(x - foe.x, z - foe.z) < 26 && sees(map, foe, { x, y: h[q] + 0.8, z }) ? dodge : 1; }
    return seen[k];
  };
  for (let n = 0; n < rows.length && n <= 260 && field[goal] < 0; n++) for (const q of rows[n] ?? []) {
    if (field[q] >= 0) continue;
    field[q] = n;
    const c = (q / L) | 0, i = c % N, j = (c / N) | 0, high = h[q], up = q % L;
    for (let way = 0; way < 4; way++) {
      if (way === 0 ? i === N - 1 : way === 1 ? !i : way === 2 ? j === N - 1 : !j) continue;
      const k = c + (way === 0 ? 1 : way === 1 ? -1 : way === 2 ? N : -N);
      for (let l = 0; l < L; l++) {
        const o = k * L + l, from = h[o];
        if (field[o] >= 0 || from !== from || (L > 1 && ((high - from > STEP && (l || up)) || (from - high > 0.8 && !drop(map, i, j, from)))) || (cliff && high > from && !l && !up && (cliff[k] || cliff[c]))) continue;
        (rows[n + dear(o, k % N, (k / N) | 0, l)] ??= []).push(o);
      }
    }
  }
  return field;
}
/** What a bot is like. Tests can give one habits of its own. */
const habits = (g, e) => e.habits ?? ((e.level ?? g.level).plan ? styled(e.id) : PLAIN);
/** On the way round somebody, or about to set off? Not once they are near, nor if there is no way. */
function round(g, e, best, near) {
  const p = e.plan, foe = best ?? (e.mem && g.ents[e.mem.id]), H = habits(g, e);
  if (p.to && (g.t > p.done || !foe || foe.dead || Math.hypot(p.foe[0] - foe.x, p.foe[1] - foe.z) > 9 || Math.hypot(p.to[0] - e.x, p.to[1] - e.z) < 1.8 || near < 8 || (best && near < H.round))) { p.to = null; p.next = g.t + 2.5; }
  if (p.to) return true;
  if (!foe || foe.dead || g.t < (p.next ?? 0) || Math.hypot(foe.x - e.x, foe.z - e.z) < 12 || (best && near < H.round)) return false;
  p.next = g.t + 1.5;
  const at = best ?? e.mem, to = [at.x, at.z, at.y];
  toil(g, 2);
  const field = sneak(g.map, to, foe, Math.round(H.sly), e), far = field[placeAt(g.map, e.x, e.z, e.y)];
  if (far < 0 || far > 90) return false;
  Object.assign(p, { to, field, foe: [foe.x, foe.z], done: g.t + H.trip });
  return true;
}
/** Has e a gun for shooting from a window? */
const reaches = (e) => e.rounds > 0; // a Railcod or a minigun does more good in the street
/** Is somebody looking straight at e? */
const watched = (e, foe) => Math.abs(turnTo(foe.yaw, Math.atan2(foe.x - e.x, foe.z - e.z))) < 0.35;
/** What is e up to? A new plan for each life, and when the old one has run out. */
function planFor(g, e) {
  const H = habits(g, e);
  // With few cod about there is nothing to see from a window, and the others miss you in the street.
  const places = g.map.size < 26 || g.ents.filter((o) => !o.off).length < g.map.size * H.crowd ? [] : perchesOf(g.map).filter((p) => Math.hypot(p[0] - e.x, p[1] - e.z) < 38 && Math.abs((levels(g.map).h[placeAt(g.map, p[0], p[1], p[2])] ?? -99) - p[2]) < 0.3 && p !== e.plan?.at && !g.ents.some((o) => o !== e && !o.dead && o.plan?.at === p));
  // The one with most to shoot at just now that isn't far. With nobody in view from any of them, not one.
  const foes = g.ents.filter((o) => o !== e && !o.dead && !o.off && !allies(g, o, e));
  const shots = (p) => foes.filter((o) => { const d = Math.hypot(o.x - p[0], o.z - p[1]); return d > 7 && d < (reaches(e) ? 40 : 24) && sees(g.map, { x: p[0], y: p[2], z: p[1] }, { x: o.x, y: o.y + 0.8, z: o.z }); }).length;
  const at = places.length && random(g) < (reaches(e) ? H.window : H.peek) ? places.map((p) => [p, shots(p)]).filter(([, n]) => n).map(([p, n]) => [p, n * 12 - Math.hypot(p[0] - e.x, p[1] - e.z) + random(g) * 8]).sort((p, q) => q[1] - p[1])[0]?.[0] ?? null : null;
  const kind = at ? 'perch' : random(g) < H.flank ? 'flank' : 'push';
  return { life: e.life, kind, at, armed: reaches(e), until: g.t + (kind === 'perch' ? H.post : reaches(e) ? 7 : 20) + random(g) * 14 };
}
/** Something about to go off or land here: which way is out? */
function danger(g, e) {
  const jump = g.tanks.length && dodge(g, e);
  if (jump) return jump;
  for (const f of g.falls) { const s = storeysOf(g.map)[f.n]; if (inside(s, e, 1) > 0 && e.y < s.h) { const u = (e.x - s.x) / s.w, v = (e.z - s.z) / s.d; return Math.abs(u) > Math.abs(v) ? [Math.sign(u), 0] : [0, Math.sign(v) || 1]; } } // out from under it
  for (const c of g.clouds) if (c.kind === CODOTOV && Math.hypot(c.x - e.x, c.z - e.z) < cloudSize(c, g.t) + 0.5 && Math.abs(c.y - e.y) < 1.5) { const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; } // out of the fire
  if (g.fires.length && burning(g, e.x, e.y + 0.5, e.z, 1.4) > 0.1) { const out = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * 0.785), Math.sin(i * 0.785)]).sort((p, q) => burning(g, e.x + p[0] * 2.5, e.y + 0.5, e.z + p[1] * 2.5, 1.2) - burning(g, e.x + q[0] * 2.5, e.y + 0.5, e.z + q[1] * 2.5, 1.2))[0]; return out; }
  for (const n of g.nades) if (Math.hypot(n.x - e.x, n.z - e.z) < 4.5 && Math.abs(n.y - e.y) < 3 && n.by !== undefined) { const dx = e.x - n.x, dz = e.z - n.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; }
  for (const s of g.shots) {
    if (!s.rocket || s.by === e.id || (e.only !== undefined && (e.id * 7 + s.id) % 10 < 7) || (g.teams && !g.rules.friendly && g.ents[s.by]?.team === e.team)) continue;
    const dx = e.x - s.x, dz = e.z - s.z, v = Math.hypot(s.vx, s.vz) || 1, on = (dx * s.vx + dz * s.vz) / v;
    if (on < 0 || on > 16) continue;
    const off = (dx * -s.vz + dz * s.vx) / v; // which side of its path we are on
    if (Math.abs(off) < 3) return [(-s.vz / v) * (off < 0 ? -1 : 1), (s.vx / v) * (off < 0 ? -1 : 1)];
  }
  const v = g.salvo;
  if (v && Math.hypot(v.x - e.x, v.z - e.z) < 14) { const dx = e.x - v.x, dz = e.z - v.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; }
  return null;
}
/** Has it something that a tank would notice? */
const heavy = (e) => e.rockets > 0 || e.rails > 0 || (e.prime > 0 && gunOf(e, PRIME)?.kind === 'rocket');
function runBot(g, e, dt) {
  if (e.tank) return botDrive(g, e, dt, () => random(g));
  if (e.frozen > 0) { if (!e.ride && !e.aboard) move(g, e, 0, 0, false, dt); return; }
  if (e.ride) return botGun(g, e, dt, () => random(g));
  if (e.aboard) return botAlong(g, e, dt, () => random(g));
  if (g.rally) return; // they are put in a seat in a moment
  if (extra(g, e)) Object.assign(e, { aim: null, mem: null }); // after nobody, whatever is done to it
  if (g.tanks.length && e.only === undefined && random(g) < dt * (g.haul ? 4 : 0.8)) { const t = boardable(g, e, 2.4); if (t && t.by >= 0) return board(g, e, t); } // a lift, and a gun
  if (e.dazed > 0.4) Object.assign(e, { aim: null, mem: null, think: Math.max(e.think, 0.2) }); // it sees nothing but white
  const L = e.level ?? g.level, H = habits(g, e), N = g.map.size * 2, wits = L.wits ?? 0;
  const tube = e.rockets > 0 ? 2 : e.prime > 0 && gunOf(e, PRIME)?.kind === 'rocket' ? PRIME : 0;
  if (tube && g.copters.length && e.cool <= 0 && !(e.shield > 0) && (tube === PRIME ? e.passed !== e.prime : random(g) < dt * L.fancy * 1.5)) { // a rocket for the copter overhead. Those with a launcher make up their minds once for each rocket, or the cod about would get them all
    const up = g.copters.map((c) => { const p = copterNow(g, c), to = [p.x - e.x, p.y - e.y - eyes(e), p.z - e.z], far = Math.hypot(...to); return to.map((v) => v / far); }).find((d) => lockOn(g, e, d));
    if (up && tube === PRIME) e.passed = e.prime;
    if (up && (tube === 2 || random(g) < 0.4 + L.fancy * 0.5)) { Object.assign(e, { w: tube, deep: false, yaw: Math.atan2(-up[0], -up[2]), pitch: Math.asin(up[1]) }); fire(g, e, up); }
  }
  const watching = e.aim && g.ents[e.aim.id], slaps = slapping(g, e) || (e.w === 10 && e.ram > 0 && !!watching && Math.hypot(watching.x - e.x, watching.z - e.z) < (reckless(g, e) ? 30 : 8)); // near enough for the codonet: in with it. Two in three don't wait to load, but charge from wherever they are. The others keep off, and load
  // Getting nowhere for two seconds: forget that goal, and wander until we are free.
  const posted = front(g) && (e.team || sheltering(g, e)) && e.goal && Math.hypot(e.goal[0] - e.x, e.goal[1] - e.z) < 3; // standing where they should be isn't being stuck
  if (!e.rest || e.aim || g.bomb || posted || Math.hypot(e.x - e.rest[0], e.z - e.rest[1]) > 0.6) e.rest = [e.x, e.z, g.t];
  else if (g.t - e.rest[2] > 2) { e.rest[2] = g.t; e.roam = g.t + 5; e.goal = null; e.think = 0; }
  const roaming = e.roam > g.t;
  e.think -= dt;
  if (e.think <= 0 && !weary(g)) {
    e.think = 0.35 + random(g) * 0.3;
    // Nearest opponent in sight, but only a few bots may gang up on one player.
    const crowd = (id) => g.ents.filter((o) => o !== e && o.bot && o.aim?.id === id && !o.dead).length;
    let best = null;
    let near = six(g) && e.team && !g.ops.alarm ? DULL : (g.rules.dark ? 32 : 45) + (front(g) ? 15 : 0); // nor can they see as far at night
    for (const o of g.ents) {
      if (o === e || o.dead || allies(g, o, e) || (!o.bot && crowd(o.id) >= L.onPlayer)) continue;
      if (g.crowd && !suspects(g, e, o, Math.hypot(o.x - e.x, o.z - e.z), random(g))) continue;
      if (pitch(g) && !madeOut(g, e, o, Math.hypot(o.x - e.x, o.z - e.z))) continue;
      if (g.murk && lostIn(g, Math.hypot(o.x - e.x, o.z - e.z), o)) continue;
      let d = Math.hypot(o.x - e.x, o.z - e.z) - (e.aim?.id === o.id ? 4 : 0);
      if (staring(g, e)) d -= beacon(o); // a laser or a light in the dark
      if (g.clouds.length && smoked(g.clouds, g.t, eyesAt(e), eyesAt(o))) continue;
      if (o.tank && !heavy(e)) d += 15; // somebody else's problem, if there is anybody else
      if (H.weak && o.hp <= 2) d -= H.weak;
      if (g.food) d -= (o.mass || 0) * 1.2;
      if (g.shoal) d -= Math.min(14, schoolOf(g, o).length * 2.5); // worth robbing
      if (H.gang && g.teams && g.ents.some((m) => m !== e && m.aim?.id === o.id && !m.dead && allies(g, m, e))) d -= H.gang;
      if (d < near && !(d > 6 && hidden(g, o)) && !unheard(g, e, o) && spots(g, e, o, Math.hypot(o.x - e.x, o.z - e.z)) && sees(g.map, e, o)) [near, best] = [d, o];
    }
    if (best && (H.weak || H.gang)) near = Math.hypot(best.x - e.x, best.z - e.z); // how far they are, whatever made us choose them
    if (best && e.aim?.id !== best.id) e.aim = { id: best.id, wait: (staring(g, e) ? SEEN + 0.3 : 0) + L.reaction * (0.7 + random(g) * 0.6) * (wits && e.mem?.id === best.id ? 0.4 : 1) }; // quicker with someone they were expecting
    if (!best) e.aim = null;
    const sly = !!g.map.ghillie && !e.zombie && !g.range && e.only === undefined;
    const plans = !!L.plan && !sly && !party(g) && !g.wave && !g.range && e.only === undefined && !e.zombie;
    if (plans && (!e.plan || e.plan.life !== e.life || g.t > e.plan.until || (e.plan.kind === 'perch' && (e.hp <= 2 || (e.plan.armed && !reaches(e)))) || (e.plan.kind !== 'perch' && reaches(e) && !e.plan.armed))) { e.plan = planFor(g, e); if (e.hp <= 2 && e.plan.kind === 'perch') e.plan.kind = 'push'; }
    if (!plans) e.plan = null;
    if (best) e.mem = { id: best.id, x: best.x, y: best.y, z: best.z, t: g.t };
    else if (e.mem && (g.t - e.mem.t > 5 || g.ents[e.mem.id].dead || Math.hypot(e.mem.x - e.x, e.mem.z - e.z) < 1.5)) e.mem = null;
    if (wits > 1 && !best && !e.mem) { // that came from over there
      const o = g.ents.filter((q) => q !== e && !q.dead && !allies(g, q, e) && (g.t - (q.loud ?? -9) < 1.2 ? Math.hypot(q.x - e.x, q.z - e.z) < 34 : g.t - (q.soft ?? -9) < 1.2 && Math.hypot(q.x - e.x, q.z - e.z) < COUGH)).sort((p, q) => Math.hypot(p.x - e.x, p.z - e.z) - Math.hypot(q.x - e.x, q.z - e.z))[0];
      if (o) e.mem = { id: o.id, x: o.x + (random(g) - 0.5) * 5, y: o.y, z: o.z + (random(g) - 0.5) * 5, t: g.t };
    }
    if (g.murk && !best && !e.mem && random(g) < 0.12) { const o = g.ents.filter((q) => q !== e && !q.dead && !q.off && Math.hypot(q.x - e.x, q.z - e.z) < FELT)[Math.floor(random(g) * 3)]; if (o) e.mem = { id: o.id, x: o.x + (random(g) - 0.5) * 6, y: o.y, z: o.z + (random(g) - 0.5) * 6, t: g.t }; } // a ring, from over there
    if (wits && !best && !e.mem && !g.crowd) { // somebody is swimming about, round the corner
      const o = g.ents.find((q) => q !== e && !allies(g, q, e) && Math.hypot(q.x - e.x, q.z - e.z) < EARSHOT * swish(q));
      if (o) e.mem = { id: o.id, x: o.x + (random(g) - 0.5) * 3, y: o.y, z: o.z + (random(g) - 0.5) * 3, t: g.t };
    }
    if (random(g) < 0.35) e.side = -e.side;
    if (party(g)) { const now = g.song.playing(g.song.stepAt(g.t)); if (!(e.charge > 0) && (e.tune !== e.life || !now.includes(e.w) || random(g) < 0.06)) [e.tune, e.w] = [e.life, now[Math.floor(random(g) * now.length)]]; } else if (!(e.charge > 0)) { // now and then, reach for something bigger
      const big = best && random(g) < L.fancy;
      e.w = (e.fuel && near < 4.5 ? 9 : e.rounds && near > 15 && (big || e.w === 8) ? 8 : big && near > 9 && e.rails ? 1 : e.bolts && near > 6 && near < 30 && (big || e.w === BOW) ? BOW : big && near > 5 && near < 18 && e.rockets ? 2 : big && near < 7 && e.shells ? 3 : e.frost && near < 8 && !(best?.frozen > 0) && !(best?.thawed > 0) && (big || e.w === FREEZER) ? FREEZER : e.watts && near < 7 && !(best?.frozen > 0) && (big || e.w === 5) ? 5 : big && near > 3 && near < 16 && e.plates ? 4 : e.belt && near > 3 && near < 22 && (big || e.w === 6) ? 6 : e.slugs && near < (g.rules.hard ? 40 : 13) ? 7 : 0);
      if (e.plan?.kind === 'perch' && e.rounds && !(best && near < 9)) e.w = 8;
      if (wits && best) { const w = choose(g, e, near); if ((issue(g, e) || allows(g, w)) && usable(g, e, w)) e.w = w; }
      if (e.flint && !wits && best && (e.ram > 0 ? near < 4 : near < 26)) e.w = 10;
      if (e.flint && !best && e.ram > 0) e.w = 10; // nobody about: time to load it
      if (!e.w && !hasGun(g, e)) e.w = [e.flint && 10, near < 5 && e.fuel && 9, near > 12 && e.rounds && 8, near < 7 && e.shells && 3, near < 7 && e.watts && !(best?.frozen > 0) && 5, near < 8 && e.frost && !(best?.frozen > 0) && FREEZER, near > 5 && e.rockets && 2, e.bolts && BOW, near < 13 && e.slugs && 7, near < 22 && e.belt && 6, e.plates && 4, e.rails && 1, gunsOf(g, e).find((w) => WAR[w]), loaded(e)].find((w) => w > 0) ?? 0; // no cod gun to fall back on
      if (best?.tank) e.w = e.rockets > 0 && near > 6 ? 2 : e.rails > 0 ? 1 : e.watts > 0 && near < 8 ? 5 : e.w;
      e.deep = false;
      if (carries(g, e)) { e.w = e.prime > 0 && !((gunOf(e, PRIME).pellets ? near > 15 : gunOf(e, PRIME).kind === 'sniper' && near < 7 || gunOf(e, PRIME).kind === 'rocket' && near < 6) && e.sidearm > 0) ? PRIME : e.sidearm > 0 ? SIDE : 0; }
      if (e.only !== undefined) e.w = usable(g, e, e.only) && (!best || near < ({ 3: 13, 4: 14, 5: 10, 7: 17, 9: 14 }[e.only] ?? 60)) ? e.only : 0; // for tests/balance.mjs: this weapon, whenever it could work
    }
    const gold = e.hp <= H.hurt && g.golds.filter((s) => !s.wait).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
    const find = [...g.picks, ...g.drops].filter((s) => !s.wait && covets(g, e, s.kind)).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
    // Worth fetching: near, wanted, and there by the time we are.
    const prize = wits > 1 && !roaming && g.picks.filter((s) => covets(g, e, s.kind) && s.wait < Math.hypot(s.x - e.x, s.z - e.z) / 5 + 2).map((s) => [s, (VALUE[s.kind] ?? 1) / (Math.hypot(s.x - e.x, s.z - e.z) + 5)]).sort((p, q) => q[1] - p[1])[0]?.[0];
    const duck = (wits > 1 || e.plan) && best && e.reload > H.duck && near > 5 ? shelter(g, e, best, H.dash) : null; // out of the way until it is loaded
    e.duck = duck ? g.t + 0.8 : e.duck > g.t && e.reload > 0 ? e.duck : 0;
    const order = roaming ? null : orders(g, e);
    e.busy = !!order && (Math.hypot(order[0] - e.x, order[1] - e.z) > 3 || g.bomb?.who === e.id);
    const tank = !roaming && spare(g, e);
    if (tank) { e.goal = [tank.x, tank.z, tank.y]; if (boardable(g, e) === tank) return board(g, e, tank); } else if (order && !(gold && !carrying(g, e) && ![g.bomb?.by, g.bomb?.who].includes(e.id) && Math.hypot(gold.x - e.x, gold.z - e.z) < 10)) e.goal = [...order];
    else if (duck) e.goal = duck;
    else if (gold && !roaming) e.goal = [gold.x, gold.z, gold.y];
    else if (sly && !roaming && (e.id % 4 || !e.mem) && lurk(g, e, () => random(g)).at) e.goal = [...e.stalk.at];
    else if (e.plan?.kind === 'perch' && !roaming && !(best && near < 9)) e.goal = e.plan.at.slice(0, 3);
    else if (e.plan?.kind === 'flank' && !roaming && round(g, e, best, near)) e.goal = e.plan.to;
    else if ((wits || (H.hunt && (e.hot ??= random(g)) < H.hunt)) && !best && e.mem && !roaming && e.hp > H.hurt) e.goal = [e.mem.x, e.mem.z, e.mem.y]; // after them
    else if (prize && !best) e.goal = [prize.x, prize.z, prize.y];
    else if (find && !roaming && (Math.hypot(find.x - e.x, find.z - e.z) < H.fetch || (!e.goal && random(g) < 0.5))) e.goal = [find.x, find.z, find.y];
    else if (!e.goal || (Math.hypot(e.goal[0] - e.x, e.goal[1] - e.z) < 2 && Math.abs((e.goal[2] ?? e.y) - e.y) < 1.5) || random(g) < 0.04) {
      const { L, h } = levels(g.map), many = g.ents.length > 33 && !g.wave, k = many ? Math.floor(random(g) * 14) : 0;
      if (!many || !(g.haunts?.[k]?.[3] > g.t)) { // in a crowd they share a few places to look, so that the way there needn't be found for each
        let i, c;
        if (g.road) { const all = groundsIn(g.map, g.road.at), [x, z] = all[Math.floor(random(g) * all.length)]; i = placeAt(g.map, x, z); } else do i = Math.floor(random(g) * N * N * L); while (Number.isNaN(h[i]));
        c = (i / L) | 0;
        e.goal = [(c % N) + 0.5 - g.map.size, ((c / N) | 0) + 0.5 - g.map.size, h[i]];
        if (many) (g.haunts ??= [])[k] = [...e.goal, g.t + 40];
      } else e.goal = g.haunts[k].slice(0, 3);
    }
    e.field = e.plan?.to && e.goal === e.plan.to ? e.plan.field : route(g, e.goal, e);
    e.sly = !!e.plan && !e.busy && ((e.plan.kind === 'perch' && e.goal?.[0] === e.plan.at[0] && near > 9) || (!!e.plan.to && e.goal === e.plan.to));
    if (sly) lurk(g, e, () => random(g));
    if (e.field[placeAt(g.map, e.x, e.z, e.y)] < 0) { e.goal = null; if (e.stalk) e.stalk.until = 0; } // no way there: think of somewhere else
  }
  const foe = e.aim && g.ents[e.aim.id];
  wind(e, !!foe && !foe.dead, dt);
  let mx = 0;
  let mz = 0;
  let want = e.yaw;
  const post = e.sly && e.plan?.kind === 'perch' && Math.hypot(e.x - e.plan.at[0], e.z - e.plan.at[1]) < 2.8 && Math.abs(e.y - e.plan.at[2]) < 0.8; // at the window
  const hold = !!foe && holding(g, e, Math.hypot(foe.x - e.x, foe.z - e.z), { smg: 16, rifle: 24, dmr: 30, lmg: 24, sniper: 34, shotgun: 9, pistol: 13, rocket: 22 }[gunOf(e)?.kind] ?? 15); // the Six, before the alarm
  const passing = (e.busy || e.sly || hold || e.duck > g.t) && !slaps; // on an errand: shoot, but keep swimming
  if (foe && !foe.dead && !passing && !(e.hp <= H.hurt && g.golds.some((s) => !s.wait))) {
    const dx = foe.x - e.x, dz = foe.z - e.z;
    const d = Math.hypot(dx, dz) || 1;
    if ((wits || e.plan) && g.t > (e.flip ?? 0)) { e.side = -e.side; e.flip = g.t + H.flip + random(g) * H.flips * (wits > 1 ? 0.57143 : 1); } // hard to follow
    const push = e.keep ? Math.max(-1, Math.min(1, d - e.keep)) : wits > 1 && !slaps ? Math.max(-0.9, Math.min(1, (d - IDEAL[e.w] * H.ideal) / 4)) : slaps || e.w === 9 ? 1 : d > ([3, 5].includes(e.w) ? 4 : H.far) ? H.push : d < H.close && ![3, 5].includes(e.w) ? -H.give : 0;
    const weave = slaps || e.w === 9 || (wits && e.w === 5 && d > 7) ? 0.25 : H.weave; // straight in, with something short
    const bow = slaps && e.w === 10 ? (e.id % 2 ? 1 : -1) * [1, 0.35, 0.7, 0.15][(e.id >> 1) % 4] * Math.max(0, Math.min(1, (d - 3) / 9)) : e.side * weave; // a charge comes round in curves, each its own, and not in a file
    mx = (dx / d) * push - (dz / d) * bow;
    mz = (dz / d) * push + (dx / d) * bow;
  } else if (e.field) {
    const to = downhill(g.map, e.field, e);
    if (roaming && (!to || e.roam - g.t > 4)) { const a = Math.floor(g.t * 1.4) * 2.4 + e.id; [mx, mz] = [Math.cos(a), Math.sin(a)]; } else if (to) {
      const d = Math.hypot(...to) || 1;
      mx = to[0] / d;
      mz = to[1] / d;
      want = Math.atan2(-mx, -mz);
      if (six(g) && e.team && g.ops.alarm) { const s = Math.sin(g.t * (0.7 + (e.id % 5) * 0.13) + e.id * 1.9) * 0.65; [mx, mz] = [mx - mz * s, mz + mx * s]; } // spread out on the way
    }
  }
  if (post) { // stay, but not quite still, and look about. After a couple of seconds of being shot at, back from the window for a moment
    if (foe && watched(e, foe)) e.shown = (e.shown ?? 0) + dt; else e.shown = Math.max(0, (e.shown ?? 0) - dt);
    if (e.shown > H.shown) { e.shown = 0; e.back = g.t + H.back; }
    const a = g.t * 1.3 + e.id, [px, pz] = [e.plan.at[0] - e.x + Math.cos(e.plan.at[3]) * Math.sin(a) * 0.7, e.plan.at[1] - e.z - Math.sin(e.plan.at[3]) * Math.sin(a) * 0.7].map((v, i) => v + (e.back > g.t ? [Math.sin(e.plan.at[3]), Math.cos(e.plan.at[3])][i] * 2.2 : 0));
    [mx, mz] = [px, pz].map((v) => Math.max(-0.9, Math.min(0.9, v)));
    if (foe) e.plan.quiet = 0; else if ((e.plan.quiet = (e.plan.quiet ?? 0) + dt) > H.quiet) e.plan.until = 0; // nobody about: try somewhere else
    want = e.plan.at[3] + Math.sin(g.t * 0.6 + e.id) * 0.7;
    e.rest = [e.x, e.z, g.t];
    e.pitch += (-0.12 - e.pitch) * Math.min(1, dt * 3);
  }
  const fetching = g.tanks.some((t) => t.fetch === e.id && t.asked > g.t - 2), dash = fetching || roaming ? null : storm(g, e, foe && !foe.dead ? Math.hypot(foe.x - e.x, foe.z - e.z) : Infinity, () => random(g)); // over the beach
  if (dash?.hold) { [mx, mz] = [dash.hold[0] - e.x, dash.hold[1] - e.z].map((v) => Math.max(-1, Math.min(1, v * 2))); e.rest = [e.x, e.z, g.t]; if (!foe) want = Math.PI; }
  else if (dash) { if (dash.run) [mx, mz] = dash.run; else if (foe && e.field) { const to = downhill(g.map, e.field, e), d = to && Math.hypot(...to); if (d) [mx, mz] = to.map((v) => v / d); } if (mx || mz) want = Math.atan2(-mx, -mz); }
  const running = !!dash && !dash.hold, sneak = g.map.ghillie && !e.zombie && !roaming && !dash && !post ? stalk(g, e, foe && !foe.dead ? foe : null, [mx, mz, want], { reach: gunOf(e) ? e.keep * 1.7 : 24, busy: e.busy, stay: !!g.stash && !!e.goal && g.t > g.stash.due - 4 && Math.hypot(e.goal[0] - e.x, e.goal[1] - e.z) < 1.3 && Math.hypot(g.stash.x - e.x, g.stash.z - e.z) < 3, random: () => random(g) }) : null;
  if (sneak) { [mx, mz, want] = sneak; if (Math.hypot(mx, mz) < 0.5) e.rest = [e.x, e.z, g.t]; } // keeping still isn't being stuck
  const out = wits > 1 ? danger(g, e) : g.tanks.length ? dodge(g, e) : null;
  if (out) [mx, mz] = [out[0] * 1.1, out[1] * 1.1];
  if (wits && !foe && e.mem) { // watch where they went, and the best send something round the corner
    const dx = e.mem.x - e.x, dz = e.mem.z - e.z, d = Math.hypot(dx, dz);
    if (d < 16) want = Math.atan2(-dx, -dz);
    if (wits > 2 && e.nades && !KNACKS[e.lo?.[4]]?.mine && d > 6 && d < 15 && g.t - e.mem.t > 0.5 && g.t - e.mem.t < 3 && !e.mem.lobbed && Math.abs(turnTo(e.yaw, want)) < 0.2 && random(g) < dt * 2) { e.mem.lobbed = true; toss(g, e, heading(want, 0.3), d * 0.95); }
  }
  if (carries(g, e) && !foe && e.lo && random(g) < dt * (post || (sneak && e.stalk.there) ? 0.3 : 0.07)) { const n = [4, 5].find((k) => KNACKS[e.lo[k]].mine && e[k === 4 ? 'nades' : 'nades2'] > 0); if (n) { e.second = n - 4; toss(g, e, heading(e.yaw, 0)); e.second = 0; } } // somebody will come by
  const trap = wits && !foe && carries(g, e) && g.mines.length && g.mines.find((m) => { if (m.kind === STICKY) return false; // one of theirs, seen in time. Not everybody does
    const dx = m.x - e.x, dz = m.z - e.z, d = Math.hypot(dx, dz), up = m.y + 0.2 - e.y - eyes(e);
    return (m.id + e.id * 7) % 5 < 1 + wits && d > 4.5 && d < 12 && m.shot === undefined && m.by !== e.id && !allies(g, g.ents[m.by], e) && Math.abs(turnTo(e.yaw, Math.atan2(-dx, -dz))) < 0.7 && rayWorld(g.map, e.x, e.y + eyes(e), e.z, dx / Math.hypot(d, up), up / Math.hypot(d, up), dz / Math.hypot(d, up), d) > d - 0.5;
  });
  if (trap) { // stop, and shoot it from here
    const dx = trap.x - e.x, dz = trap.z - e.z;
    [mx, mz, want] = [0, 0, Math.atan2(-dx, -dz)];
    e.pitch = Math.atan2(trap.y + 0.2 - e.y - eyes(e), Math.hypot(dx, dz));
    e.rest = [e.x, e.z, g.t];
    if (Math.abs(turnTo(e.yaw, want)) < 0.08) { e.deep = true; fire(g, e, heading(want, e.pitch)); }
  }
  if (foe && !foe.dead) {
    e.aim.wait -= dt;
    const d = Math.hypot(foe.x - e.x, foe.z - e.z) || 0.01; // two can be squeezed into the very same corner
    if (d < (e.w === 10 ? 2.8 : 2) && e.aim.wait <= 0 && !mateAhead(g, e, d)) slap(g, e);
    const tubed = gunOf(e)?.kind === 'rocket', lead = (d / (tubed ? gunOf(e).speed : e.w === 2 ? ROCKET_SPEED : e.w === BOW ? FLIES : e.w === 4 ? (e.deep ? ROLL_SPEED : PLATE_SPEED) : SPEEDS.shot)) * ([1, 5, 8, 9, 10].includes(e.w) ? 0 : L.lead);
    // Now and then, the barrel beside them is the better target.
    const keg = [0, 1, 3].includes(e.w) && ((g.t / 3 + e.id) | 0) % 3 === 0 && kegs(g).find((k) => Math.hypot(k.x - foe.x, k.z - foe.z) < 2.6 && Math.abs(k.y - foe.y) < 1.5 && Math.hypot(k.x - e.x, k.z - e.z) > 5);
    const aim = keg ? { x: keg.x, y: keg.y - 0.2, z: keg.z, vx: 0, vz: 0 } : foe;
    const tx = aim.x + aim.vx * lead - e.x, tz = aim.z + aim.vz * lead - e.z;
    if (!running) want = Math.atan2(-tx, -tz);
    e.pitch = Math.atan2(aim.y + (e.w === 2 || tubed ? 0.15 : middle(foe)) - e.y - eyes(e), keg ? Math.hypot(tx, tz) : d);
    if (e.w === 4 && !e.deep) e.pitch += Math.atan((SAG * d) / (2 * PLATE_SPEED ** 2)); // it will sink
    if (g.rules.hard) e.deep = d > 6 && !running && !(front(g) && passing && (g.t + e.id * 0.7) % 4 > 1.5); // up to the eye, as people do, but nobody crosses a beach like that
    const off = turnTo(e.yaw, want);
    if (e.aim.wait <= 0 && !hold && !running && !(e.charge > 0) && Math.abs(off) < 0.12 && !slaps && !party(g) && !mateAhead(g, e, d) && sees(g.map, e, foe) && !(g.clouds.length && smoked(g.clouds, g.t, eyesAt(e), eyesAt(foe)))) {
      if (e.w >= PRIME) e.deep = d > 8;
      if (e.nades && !KNACKS[e.lo?.[4]]?.mine && !creeping(g, e) && d > 6 && d < 15 && random(g) < L.toss * dt * (foe.tank ? 5 : g.rules.kits === 2 && !six(g) ? 2.5 : 1)) toss(g, e, heading(want, 0.1), d * 0.95);
      const across = wits ? Math.min(1, Math.abs((foe.vx - e.vx) * -(foe.z - e.z) + (foe.vz - e.vz) * (foe.x - e.x)) / d / 9) : 0; // harder to hit when they cut across
      const wobble = () => (random(g) + random(g) - 1) * (L.error + ([0, 6, 7].includes(e.w) ? HASTY : warOf(e) ? HASTY * 0.6 : 0)) * (dazzled(e, foe, d) ? 2.6 : 1) * (six(g) && !e.team ? DRILLED : 1) * (1 + across * 0.8) * (1 + 3.5 * (e.pinned || 0)) * (e.w === 8 ? 0.6 : 1) * (post ? 0.6 : 1); // a scope makes a small mistake smaller
      if (e.w === 3 && !g.rules.hard) e.deep = d < 4;
      if (e.w === 4 && e.cool <= 0) e.deep = random(g) < 0.4;
      if (e.w === 2 && e.cool <= 0) { // the big one, now and then, with room to get clear
        e.deep = !g.rules.hard && (endless(g) || e.rockets >= SPECIALS) && !g.map.inside && d > 8 && d < 17 && random(g) < 0.35;
        if (e.deep) e.pitch = lobAt(d, foe.y - e.y - eyes(e));
      }
      if ((e.w !== 9 || d < 7) && !(e.w === 10 && e.ram > 0)) fire(g, e, heading(want + wobble(), e.pitch + wobble() * 0.7 + (e.w === BOW ? (DROPS * d) / 2 / FLIES ** 2 : 0))); // over the top of them, as it falls
    }
  }
  const off = turnTo(e.yaw, want);
  e.yaw += Math.max(-L.turn * dt, Math.min(L.turn * dt, off));
  if (party(g) && !(e.charge > 0)) perform(g, e, heading(e.yaw + (random(g) + random(g) - 1) * L.error, e.pitch + (random(g) + random(g) - 1) * L.error * 0.7));
  if (e.charge > 0 && (e.charge -= dt) <= 0) rail(g, e, heading(e.yaw + (random(g) + random(g) - 1) * L.error * (e.only === undefined ? 0.4 : 1), e.pitch));
  if (e.torch !== undefined && !carries(g, e)) e.torch = !!foe || Math.sin(g.t * 0.5 + e.id * 2.1) > 0.1; // on and off: a light that is always on is a target
  const pace = dash ? 1 : (L.pace ?? 0.8) * (pitch(g) && !foe ? 0.58 : 1); // in the dark they creep
  move(g, e, mx * pace, mz * pace, !sneak && ((!!foe && random(g) < (wits > 2 ? 0.008 : 0) + H.hop) || (!!out && random(g) < 0.05) || (roaming && random(g) < 0.03)), dt, !sneak && random(g) < 0.12 * dt);
}

/** Keep the timers of one cod. */
export function tick(e, dt) {
  [e.px, e.py, e.pz] = [e.x, e.y, e.z];
  e.cool = Math.max(0, e.cool - dt);
  e.tossed = Math.max(0, e.tossed - dt);
  e.slapped = Math.max(0, e.slapped - dt);
  if (e.dazed > 0) e.dazed -= dt;
  e.slideCool = Math.max(0, e.slideCool - dt);
  e.low += ((e.slide > 0 ? 1 : 0) - e.low) * Math.min(1, dt * 14);
  e.shield = Math.max(0, e.shield - dt);
  e.hurt = Math.max(0, e.hurt - dt);
  if (e.pinned > 0) e.pinned = Math.max(0, e.pinned - dt * 0.32);
  e.bloom = Math.max(0, e.bloom - dt * (e.cool > 0 ? 2.5 : 14));
  if (e.warm > 0) e.warm -= dt; else e.heat = Math.max(0, e.heat - dt * 0.5); // cools once out of the beam
  if (e.chilled > 0) e.chilled -= dt; else e.cold = Math.max(0, (e.cold || 0) - dt * 0.5);
  if (e.thawed > 0) e.thawed -= dt;
  if (e.frozen > 0 && (e.frozen -= dt) <= 0) Object.assign(e, { frozen: 0, thawed: WARMED, brittle: false });
  if (e.w === 10 && e.ram > 0) e.ram = Math.max(0, e.ram - dt);
  if (e.reload > 0 && (e.reload -= dt) <= 0) { e.reload = 0; e.mag = MAG; }
}

/** A full magazine for the cod gun before it is empty. Returns whether there was any need. */
export function refill(g, e) {
  const war = warOf(e);
  if (war) {
    const n = e[WEAPONS[e.w].special], some = n % war.clip;
    if (e.dead || e.tank || e.ride || endless(g) || !some || n <= some || e.cool > war.every) return false;
    e[WEAPONS[e.w].special] -= some; // what was left in it is gone
    e.cool = war.load;
    g.events.push({ type: 'reload', id: e.id, w: e.w });
    return true;
  }
  if (e.w || e.dead || e.tank || !hasGun(g, e) || e.reload > 0 || !(e.mag < MAG) || g.rules.ammo !== 'normal' || party(g)) return false;
  Object.assign(e, { burst: 0, reload: RELOAD });
  g.events.push({ type: 'reload', id: e.id });
  return true;
}
/** One player's controls for one step. told(what) hears about anything others need to know. */
/** The minigun's barrels, up to speed or slowing down. */
function wind(e, on, dt) { e.spin = Math.max(0, Math.min(1.01, (e.spin || 0) + (on && e.w === 6 ? dt / SPIN : -dt / 0.5))); }
// ---------- cod party ----------
export const party = (g) => !!g.song;
/** Fire now, whatever the weapon was doing, because its instrument has a note. */
export function strike(g, e, dir, ago = 0) {
  const { shield } = e;
  Object.assign(e, { cool: 0, reload: 0, barrels: 2, burst: 0, spin: 1, deep: false });
  const did = fire(g, e, dir, ago);
  e.shield = shield; // it fires by itself, so that mustn't cost the safety after a respawn
  if (did === 'charge') e.charge = Math.max(0.05, g.song.INTRO + (g.song.stepAt(g.t) + g.song.lead) * g.song.STEP - g.t); // goes off exactly on the note
  return did;
}
/** On each new sixteenth, fire what e is holding if its instrument plays. */
function perform(g, e, dir) {
  const step = g.song.stepAt(g.t);
  if (step <= (e.beat ?? -1)) return null;
  e.beat = step;
  return g.song.cue(e.w, step) ? strike(g, e, dir) : null;
}
/** Does the gun in hand fire once for each pull of the trigger? Of the guns somebody finds, only the two rifles of 1944. */
export const once = (e) => { const q = gunOf(e); return q ? !sprays(q.i) : e.w === 11 || e.w === 13; };
export function act(g, e, input, dt, told = () => {}) {
  if (party(g)) input = { ...input, fire: false, deep: false, toss: false, slap: false, ...(g.t < g.song.INTRO ? { x: 0, z: 0, jump: false, slide: false } : {}) };
  if (gunning(g, e)) { copterOf(g, e).trigger = !!input.fire; input = { ...input, x: 0, z: 0, w: e.w, fire: false, deep: false, toss: false, slap: false, jump: false, slide: false }; }
  if (e.boat) { Object.assign(e, { yaw: input.yaw, pitch: input.pitch }); if (ferried(g, e)) return; }
  if (e.tank) return drive(g, e, input, dt, told);
  if (e.ride) return man(g, e, input, dt, told);
  if (e.aboard && !(input = riding(g, e, input, dt, told))) return;
  if (e.frozen > 0) { if (!e.aboard) move(g, e, 0, 0, false, dt); return; } // not so much as an eye
  e.yaw = input.yaw;
  e.pitch = input.pitch;
  const held = e.charge > 0 || e.burst > 0; // in the middle of something
  e.pull = input.fire && !e.squeezed ? 0.16 : Math.max(0, (e.pull ?? 0) - dt); // a pull that comes a moment too soon still counts
  e.squeezed = !!input.fire;
  if (!held && WEAPONS[input.w] && usable(g, e, input.w)) e.w = input.w;
  if (!held) e.deep = !!input.deep;
  if (e.w && !usable(g, e, e.w) && !held) { // that was the last of it: on to the other gun at once
    e.w = hasGun(g, e) ? 0 : Math.max(0, loaded(e));
    Object.assign(e, { cool: Math.min(e.cool, 0.3), deep: false });
    g.events.push({ type: 'empty', id: e.id });
  }
  wind(e, input.fire, dt);
  const [fx, , fz] = heading(e.yaw);
  if (!e.aboard) move(g, e, fx * input.z - fz * input.x, fz * input.z + fx * input.x, input.jump, dt, input.slide);
  const dir = heading(e.yaw, e.pitch);
  if (e.charge > 0) {
    if ((e.charge -= dt) <= 0) { rail(g, e, dir); told('rail'); }
  } else if (party(g) || (once(e) ? e.pull > 0 || (input.fire && input.itself) : input.fire) || e.burst > 0) { // itself: it fires by itself, on a phone
    const did = party(g) ? perform(g, e, dir) : fire(g, e, dir);
    if (did) { told(did); e.pull = 0; }
  }
  const tank = input.grab && boardable(g, e), lying = input.grab && !tank && offered(g, e);
  if (tank) { if (!g.guest) return board(g, e, tank); told('grab'); }
  if (lying) { if (!g.guest) swapGun(g, e, lying); told('grab'); }
  if (input.refill && refill(g, e)) told('refill');
  if (input.toss) {
    const o = e.second ? 1 : 0; // as it is before the throw: with the last of one kind gone, the other is next
    if (toss(g, e, dir)) { told('toss', e.lo ? { o } : undefined); otherKind(g, e); }
  }
  if (input.slap && slap(g, e)) told('slap');
  if (input.blast && detonate(g, e)) told('blast');
  if (input.torch && torch(g, e)) told('torch', { on: +e.torch });
  if (input.call && call(g, e)) told('call');
  if (input.strike && strikeAt(g, e, input.strike)) told('salvo', { at: [r2(input.strike.x), r2(input.strike.z)] });
}

// ---------- the cod copter ----------
/** Can there be one here? Not under a roof, and not in a party. */
// ---------- zombies ----------
/** A seat for a zombie, with nobody in it yet. */
export function bury(e) {
  empty(e);
  Object.assign(e, { off: false, bot: true, zombie: true, name: BREEDS[0].name, team: 1, big: 1, copter: false, salvo: 0 });
}
/** Who defends: everyone who isn't one. */
export const folk = (g) => g.ents.filter((e) => !e.off && !e.zombie && !extra(g, e));
/** How many the waves reckon with: a bot is half a person, so that it is easier alone than with friends. */
export const might = (g) => folk(g).reduce((n, e) => n + (e.bot ? 0.5 : 1), 0);
/** What comes up next: on every tenth wave, the big one first. */
function pickKind(g, w) {
  if (g.wave.boss) { g.wave.boss = false; return BOSS; }
  let luck = random(g);
  return Math.max(0, w.kinds.findIndex((v) => (luck -= v) < 0));
}
/** Climb out of the ground somewhere they aren't looking, not too near and not too far. */
function rise(g, e, w, kind = pickKind(g, w)) {
  const them = folk(g).filter((o) => !o.dead), all = g.road ? groundsIn(g.map, g.road.at) : clearings(g.map), breed = BREEDS[kind];
  let best = null, least = Infinity;
  for (let i = 0; i < 24; i++) {
    const at = all[Math.floor(random(g) * all.length)], d = Math.min(...them.map((o) => Math.hypot(o.x - at[0], o.z - at[1])));
    if (d < 9) continue;
    const off = Math.abs(d - Math.min(24, g.map.size)) + (them.some((o) => sees(g.map, o, { x: at[0], y: groundAt(g.map, ...at), z: at[1] })) ? 8 : 0) + random(g) * 5;
    if (off < least) [least, best] = [off, at];
  }
  if (!best) return false;
  const [x, z] = best, y = groundAt(g.map, x, z);
  Object.assign(e, { ...kit(g), rails: 0, bolts: 0, rockets: 0, shells: 0, plates: 0, watts: 0, belt: 0, slugs: 0, rounds: 0, fuel: 0, w: 0, x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, hp: w.hp * breed.tough * (kind === BOSS ? 0.4 + 0.15 * might(g) : 1), lift: breed.lift ?? 0, fuse: 0, wind: 0, next: g.t + 4, dead: 0, shield: 0, hurt: 0, pitch: 0, yaw: random(g) * 6.28, score: kind, lost: 0, big: breed.big, name: breed.name, skin: LOOKS[kind][e.id % 2], rise: RISE, gnaw: 0, foe: null, think: 0, stuck: 0, far: 0, from: [x, z], pace: w.pace * breed.pace * (0.9 + random(g) * 0.2) });
  e.life++;
  g.events.push({ type: 'spawn', id: e.id, x, z, yaw: e.yaw, life: e.life });
  return true;
}
function spitAt(g, e, foe, speed, aside = 0) {
  const dx = foe.x - e.x, dz = foe.z - e.z, h = foe.y + 0.6 - e.y - eyes(e), len = Math.hypot(dx, h, dz) || 1, [c, s] = [Math.cos(aside), Math.sin(aside)];
  launch(g, e, [(dx * c - dz * s) / len, h / len, (dx * s + dz * c) / len], 0, speed, { spit: true, life: 1.6 });
}
/** Through the air, over whatever is in the way, and down onto you. */
function drift(g, e, foe, breed, dt) {
  const dx = foe.x - e.x, dz = foe.z - e.z, d = Math.hypot(dx, dz) || 1, v = SPEED * g.rules.speed * e.pace * (d < 1 ? 0.1 : 1), k = Math.min(1, dt * 2.5), lim = g.map.size - RADIUS;
  e.vx += ((dx / d) * v - e.vx) * k;
  e.vz += ((dz / d) * v - e.vz) * k;
  e.x = Math.max(-lim, Math.min(lim, e.x + e.vx * dt));
  e.z = Math.max(-lim, Math.min(lim, e.z + e.vz * dt));
  const under = Math.max(groundAt(g.map, e.x, e.z), ...around(g.map, e.x, e.z).filter((b) => Math.abs(e.x - b.x) < b.w + RADIUS && Math.abs(e.z - b.z) < b.d + RADIUS).map((b) => b.h)), want = Math.max(under, d < 5 ? foe.y : under + 0.8);
  e.y += Math.max(-3.5 * dt, Math.min(5 * dt, want - e.y));
  Object.assign(e, { vy: 0, grounded: false, stuck: 0 });
  e.yaw += Math.max(-4 * dt, Math.min(4 * dt, turnTo(e.yaw, Math.atan2(-dx, -dz))));
  if (d > breed.reach || Math.abs(foe.y - e.y) > 1.8) { e.gnaw = 0; return; }
  if ((e.gnaw += dt) < 0.5) return;
  e.gnaw = -0.75;
  g.events.push({ type: 'bite', id: e.id });
  wound(g, foe, e.id, breed.bite * (g.wave.kind.bite ?? 1), Math.atan2(-dx, -dz), 'sting');
}
/** Everyone on the ground near it is thrown about. Jump. */
function slam(g, e) {
  const [fx, , fz] = heading(e.yaw);
  g.events.push({ type: 'slam', id: e.id });
  for (const o of folk(g)) {
    const d = Math.hypot(o.x - e.x, o.z - e.z);
    if (o.dead || d > 7.5 || Math.abs(o.y - e.y) > 2.5 || !(o.grounded || o.y - groundAt(g.map, o.x, o.z) < 0.35)) continue;
    if (!o.remote) shove(e, o, 1.3);
    wound(g, o, e.id, 2 * (g.wave.kind.bite ?? 1), Math.atan2(o.x - e.x, o.z - e.z), 'slam');
  }
  const at = [e.x + fx * 3, e.y + 0.6, e.z + fz * 3];
  if (g.rules.dig && brick(g, ...at)) { g.events.push({ type: 'chip', id: e.id, x: at[0], y: at[1], z: at[2] }); g.blame = e.id; blow(g, ...at, false, CHUNK); }
}
/** Shamble towards the nearest defender, bite, and spit at those who can't be reached. */
function runZombie(g, e, dt) {
  if (e.frozen > 0) return move(g, e, 0, 0, false, dt);
  if ((e.rise -= dt) > 0) return move(g, e, 0, 0, false, dt);
  const breed = BREEDS[e.score] ?? BREEDS[0];
  if ((e.think -= dt) <= 0 || !e.foe || e.foe.dead || e.foe.off) {
    e.think = 0.4 + random(g) * 0.4;
    let least = Infinity;
    const was = e.foe;
    e.foe = null;
    for (const o of folk(g)) { const d = Math.hypot(o.x - e.x, o.z - e.z) + Math.abs(o.y - e.y) - (o === was ? 3 : 0); if (!o.dead && d < least) [least, e.foe] = [d, o]; }
    if (Math.hypot(e.x - e.from[0], e.z - e.from[1], e.y - (e.from[2] ?? 99)) > 0.7) [e.from, e.stuck] = [[e.x, e.z, e.y], 0]; else e.stuck++;
  }
  if (breed.low) e.low = breed.low;
  const { foe } = e;
  if (!foe) return move(g, e, 0, 0, false, dt);
  const dx = foe.x - e.x, dz = foe.z - e.z, d = Math.hypot(dx, dz) || 1, up = foe.y - e.y, near = d < breed.reach + 0.4 && Math.abs(up) < 1.3 + breed.big * 0.7;
  if (e.score === JELLY && !g.map.inside && !g.map.levels) return drift(g, e, foe, breed, dt);
  if (e.score === PUFFER && (near || e.fuse > 0)) { // it swells, and then
    if (!e.fuse) g.events.push({ type: 'swell', id: e.id });
    if ((e.fuse += dt) > 0.75) { Object.assign(e, { fuse: 10, hp: 0, dead: 0.6 }); g.events.push({ type: 'cod', id: e.id, by: e.id, how: 'pop' }); explode(g, { id: ++g.shotId, x: e.x, y: e.y + 0.8, z: e.z, by: e.id, weak: 0.6 * (g.wave.kind.bite ?? 1) }); return; }
    return move(g, e, (dx / d) * 0.2, (dz / d) * 0.2, false, dt);
  }
  if (e.score === SPITTER && d > 4.5 && d < 16 && sees(g.map, e, foe)) { // stands off, and sways
    e.yaw += Math.max(-5 * dt, Math.min(5 * dt, turnTo(e.yaw, Math.atan2(-dx, -dz))));
    if (g.t > e.next && Math.abs(turnTo(e.yaw, Math.atan2(-dx, -dz))) < 0.2) { e.next = g.t + 1.5 + random(g) * 0.6; spitAt(g, e, foe, 18); }
    const sway = Math.sin(g.t * 1.3 + e.id) * 0.3;
    return move(g, e, (-dz / d) * sway, (dx / d) * sway, false, dt);
  }
  if (e.score === BOSS) {
    if (e.wind > 0) {
      if ((e.wind -= dt) <= 0) slam(g, e);
      return move(g, e, 0, 0, false, dt);
    }
    if (g.t > e.next && d < 8 && Math.abs(up) < 3) { Object.assign(e, { wind: 0.95, next: g.t + 5 }); g.events.push({ type: 'rear', id: e.id }); return; }
    if (g.t > e.next && d < 30 && sees(g.map, e, foe)) { e.next = g.t + 2.6; for (const k of [-0.16, 0, 0.16]) spitAt(g, e, foe, 17, k); }
  }
  if (!(foe.trail?.until > g.t)) foe.trail = { until: g.t + 0.5, field: route(g, [foe.x, foe.z, foe.y]) }; // one map of the way for everyone after the same defender
  let to = d < 6 && Math.abs(up) < 1.3 && sees(g.map, e, foe) ? [dx, dz] : downhill(g.map, foe.trail.field, e);
  const lost = !to && !near;
  if (up > (e.y > 1 && ladderAt(g.map, e) ? -2 : 1.5) && g.map.ladders.length) { // up on a roof: there is a ladder
    const away = (q) => Math.hypot(q.x - foe.x, q.z - foe.z), l = g.map.ladders.filter((q) => foe.y > q.top - 1.3 && foe.y < q.top + 3 && away(q) < 22 && holds(g.map, q, 1)).sort((p, q) => away(p) - away(q))[e.id % 2];
    if (l) { const far = Math.hypot(l.x - e.x, l.z - e.z); to = far < 0.6 || (e.y > 1 && ladderAt(g.map, e) === l) ? [l.dx, l.dz] : far < 2 && e.y < 2 ? [l.x - e.x, l.z - e.z] : downhill(g.map, route(g, [l.x, l.z, 0]), e); }
  }
  to ??= [dx, dz];
  if (e.stuck > 3) { const a = Math.floor(g.t * 1.3) * 2.4 + e.id; to = [Math.cos(a), Math.sin(a)]; if (e.stuck > 6) { e.stuck = 0; const { hp } = e; if (d > 12 && rise(g, e, g.wave.kind, e.score)) { e.hp = hp; return; } } }
  if (e.score === EEL && d > 2.5) { const a = Math.sin(g.t * 5 + e.id) * 0.85, [c, q] = [Math.cos(a), Math.sin(a)]; to = [to[0] * c - to[1] * q, to[0] * q + to[1] * c]; }
  const len = Math.hypot(...to) || 1, slow = near ? 0.15 : 1, watch = near || (e.score === CRAB && d < 14); // a crab keeps its shell to you
  e.yaw += Math.max(-5 * dt, Math.min(5 * dt, turnTo(e.yaw, watch ? Math.atan2(-dx, -dz) : Math.atan2(-to[0], -to[1]))));
  e.pitch = 0;
  move(g, e, (to[0] / len) * e.pace * slow, (to[1] / len) * e.pace * slow, (e.stuck > 0 && random(g) < 0.05) || (lost && up > 0.6 && d < 3 && random(g) < 0.04), dt);
  if (near && (e.gnaw = Math.max(0, e.gnaw) + dt) > 0.5) {
    e.gnaw = -99;
    e.rest = g.t + 0.75;
    g.events.push({ type: 'bite', id: e.id });
    wound(g, foe, e.id, breed.bite * (g.wave.kind.bite ?? 1), Math.atan2(-dx, -dz), 'bite');
  } else if (!near || g.t > (e.rest ?? 0)) e.gnaw = near ? Math.max(0, e.gnaw) : 0;
  e.far = (lost || up > 1.6) && d < 18 ? e.far + dt : 0;
  if (e.far > 3 && sees(g.map, e, foe)) { // out of reach, up on something: spit
    e.far = 0.6;
    spitAt(g, e, foe, 15);
  }
}
/** Waves, the rests between them, and the end. */
function runWaves(g, dt) {
  const w = g.wave, us = folk(g), up = us.filter((e) => !e.dead), them = g.ents.filter((e) => e.zombie);
  w.alive = them.filter((e) => !e.dead).length;
  if (!us.length) return;
  const news = (what) => g.events.push({ type: 'wave', id: us[0].id, what, n: w.n });
  if (!up.length) { g.winner = them[0]; news('lost'); g.events.push({ type: 'win', id: them[0].id }); return; }
  if (w.rest > 0) {
    if (w.rest >= STAND || (w.rest -= dt) > 0) return; // on the road, until the charge goes off
    w.n++;
    w.rest = 0;
    w.kind = waveOf(g.road ? AREAS[g.road.at].wave : w.n, might(g), g.grade);
    w.left = Math.round(w.kind.total * (g.road ? AREAS[g.road.at].more : 1));
    w.boss = g.road ? g.road.at === SUMMIT : w.n % 10 === 0;
    for (const p of g.picks) if (g.road ? areaAt(p.x, p.z) === g.road.at && p.wait === Infinity : TIERS[p.kind] === w.n) p.wait = 0; // the better guns come later
    news('start');
  }
  for (const p of (g.pops ?? []).splice(0)) explode(g, { id: ++g.shotId, ...p, weak: 0.55 });
  if (w.left > 0 && (w.wait -= dt) <= 0 && w.alive < Math.min(w.kind.most, them.length)) {
    const free = them.find((e) => e.dead && !(e.dead > 0.1));
    if (free && rise(g, free, w.kind)) { w.left--; w.alive++; w.wait = w.kind.every; }
  }
  if (w.alive !== w.was) [w.was, w.since] = [w.alive, g.t];
  if (!w.left && w.alive && w.alive < 5 && g.t - w.since > 15) { // the last few have lost their way: they come up again closer by
    w.since = g.t;
    for (const e of them) if (!e.dead && Math.min(...up.map((o) => Math.hypot(o.x - e.x, o.z - e.z))) > 16) { const { hp } = e; if (rise(g, e, w.kind, e.score)) e.hp = hp; }
  }
  if (w.left || w.alive) return;
  news('clear');
  if (g.road) { // on up the mountain, or that was all of it
    for (const e of us) { if (e.dead) spawn(g, e); e.hp = MAX_HP; g.events.push({ type: 'gold', id: e.id }); }
    if (g.road.at === SUMMIT) { g.winner = us.reduce((p, q) => (q.score > p.score ? q : p)); g.events.push({ type: 'win', id: g.winner.id }); return; }
    w.rest = STAND;
    return outfit(g);
  }
  for (const e of us) { // back on their feet, patched up and restocked
    if (e.dead) spawn(g, e);
    e.hp = MAX_HP;
    restock(g, e);
    if (w.n % 2 === 0) {
      const mine = gunsOf(g, e).filter((k) => k !== e.w).map((k) => PRIZES.indexOf(KIND[k])), able = PRIZES.filter((k) => allows(g, KINDS[k]) && TIERS[k] <= w.n && !(e[PICKS[k][0]] > 0));
      const next = !limited(g) || mine.length < HANDS - 1 ? able[0] : able.findLast((k) => PRIZES.indexOf(k) > Math.min(...mine)); // with both hands full, only something better
      if (next) grant(g, e, next);
    }
    g.events.push({ type: 'gold', id: e.id });
  }
  if (w.n % 3 === 0) for (const p of g.picks) if (p.kind === 'copter' && p.wait) { p.wait = 0; g.events.push({ type: 'copter', what: 'lies', id: 0 }); } // for whoever gets there first
  if (w.n % 5 === 0) { const e = us.filter((o) => !o.salvo).sort((a, b) => b.score - a.score)[0]; if (e) arm(g, e); } // and the big guns for whoever does best
  w.rest = LULL;
}

/** Copters and artillery are for the big arenas, unless somebody wants them everywhere (1) or nowhere (0). */
const roomFor = (g, rule) => rule === 1 || (rule === 2 && g.map.size >= SKY);
const SKY = 56; // from Codchester up
export const flyable = (g) => roomFor(g, g.rules.copter) && !g.map.inside && !party(g);
// ---------- the big guns ----------
export const inRange = (g) => roomFor(g, g.rules.salvo) && !g.map.inside && !party(g);
const STREAK = 7; // in one life, to be given a barrage
/** Hand e a barrage to call. */
function arm(g, e) {
  if (!inRange(g) || e.salvo) return;
  e.salvo = 1;
  g.events.push({ type: 'salvo', what: 'give', id: e.id });
}
/** What e would call it down on, looking along dir; null if that is only sky. */
export function spotted(g, e, dir) {
  const from = [e.x, e.y + eyes(e), e.z], far = rayWorld(g.map, ...from, ...dir, 140), [x, y, z] = from.map((v, i) => v + dir[i] * far), lim = g.map.size + 1;
  return far > 139 || Math.abs(x) > lim || Math.abs(z) > lim ? null : { x: r2(Math.max(-g.map.size + 1, Math.min(g.map.size - 1, x))), y: r2(y), z: r2(Math.max(-g.map.size + 1, Math.min(g.map.size - 1, z))) };
}
/** Send the word. One barrage at a time. */
/** at: { x, z }, picked on the map. */
export function strikeAt(g, e, at) {
  if (!e.salvo || e.dead || g.salvo || g.winner || !inRange(g)) return null;
  if (!at || !(Math.abs(at.x) < g.map.size - 1 && Math.abs(at.z) < g.map.size - 1)) return null;
  if (g.guest) return 'salvo';
  at = { x: r2(at.x), z: r2(at.z), y: r2(topAt(g.map, at.x, at.z)) };
  e.salvo = 0;
  g.salvo = { by: e.id, from: g.t, seed: Math.floor(random(g) * 1000), next: 0, ...at };
  g.events.push({ type: 'salvo', what: 'call', id: e.id, ...at });
  return 'salvo';
}
/** What is under the sky at x, z: a roof, while there is one, or the ground. */
export const topAt = (map, x, z) => 70 - rayWorld(map, x, 70, z, 0, -1, 0, 80);
function runSalvo(g) {
  const s = g.salvo, age = g.t - s.from, lim = g.map.size - 0.5;
  s.tops ??= [];
  for (let i = s.next; i < BARRAGE; i++) { // through the roof, a moment before they burst
    const q = shellOf(s.seed, i), [x, z] = [s.x + q.x, s.z + q.z];
    if (q.t - q.lag > age) break;
    if (!q.deep || s.tops[i] !== undefined) continue;
    const top = s.tops[i] = topAt(g.map, x, z);
    if (Math.abs(x) > lim || Math.abs(z) > lim || top - groundAt(g.map, x, z) < 1) continue;
    const hole = { x: r2(x), y: r2(top), z: r2(z) };
    g.events.push({ type: 'chip', id: s.by, ...hole });
    blow(g, hole.x, hole.y, hole.z, false, CHUNK);
  }
  while (s.next < BARRAGE) {
    const q = shellOf(s.seed, s.next);
    if (q.t > age) break;
    s.next++;
    const [x, z] = [s.x + q.x, s.z + q.z];
    if (Math.abs(x) > lim || Math.abs(z) > lim) continue;
    const top = s.tops[s.next - 1] ?? topAt(g.map, x, z), low = groundAt(g.map, x, z);
    explode(g, { id: ++g.shotId, by: s.by, x, y: q.deep && top - low > 1 ? low + 0.8 + (top - low) * (1 - q.deep) : top + 0.15, z, huge: true });
  }
  if (age < DONE) return;
  g.salvo = null;
  if (g.range) g.ents[s.by].salvo = 1;
}
/** Whoever is having a bad time gets one to call. Bots need a worse one. */
export function solace(g, e) {
  if (!flyable(g) || g.range || g.wave || six(g) || e.copter || !((e.slump ?? 0) >= SLUMP + (e.bot ? 3 : 0))) return;
  e.copter = true;
  e.slump = 0;
  g.events.push({ type: 'copter', what: 'give', id: e.id });
}
/** Is e aiming its copter's gun, rather than leaving it to get on with it? They stay where they are meanwhile, and can be hit. */
export const gunning = (g, e) => !e.dead && !!copterOf(g, e)?.man;
/** The one that somebody has called, while it is here. */
export const copterOf = (g, e) => g.copters.find((c) => c.by === e.id);
/** Send for it, or once it is here, take its gun or give it back. There may be any number over an arena, one for each of us. */
export function call(g, e) {
  const own = copterOf(g, e);
  if (own && !e.dead && !g.winner) {
    if (!g.guest) Object.assign(own, { man: !own.man, trigger: false, aim: null, look: 0 });
    return 'call';
  }
  if (!e.copter || e.dead || g.winner || !flyable(g)) return null;
  if (g.guest) return 'call'; // the host decides
  e.copter = false;
  g.copters.push({ by: e.id, from: g.t, turn: gap(g), hp: TOUGH, cool: 0, aim: null, at: null, man: false, trigger: false });
  g.events.push({ type: 'copter', what: 'call', id: e.id });
  return 'call';
}
export const copterNow = (g, c = g.copters[0]) => (c ? copterAt(g.map, g.t - c.from, c.turn) : null);
/** Where the next one starts its round: they all go equally fast, so if it is far from the others now, it stays so. */
function gap(g) {
  const TAU = Math.PI * 2;
  const from = random(g) * TAU, others = g.copters.map((c) => copterNow(g, c)).map((p) => Math.atan2(p.z, p.x));
  let best = from, most = -1;
  for (let i = 0; i < (others.length ? 24 : 1); i++) { const a = from + (i / 24) * TAU, near = Math.min(9, ...others.map((o) => Math.abs(turnTo(o, a)))); if (near > most) [most, best] = [near, a]; }
  return Math.round((best % TAU) * 100) / 100;
}
/** Something has hit it. */
function clip(g, c, by, amount) {
  if (by === c.by || spared(g, g.ents[c.by], by)) return;
  const at = copterNow(g, c);
  g.events.push({ type: 'splat', x: r2(at.x), y: r2(at.y), z: r2(at.z), id: -1, by, shot: -9 });
  if ((c.hp -= amount) > 0) return;
  g.events.push({ type: 'copter', what: 'down', id: c.by, by, x: r2(at.x), y: r2(at.y), z: r2(at.z) });
  g.copters.splice(g.copters.indexOf(c), 1);
}
const CANNON = 115, DT60 = 1 / 60; // metres a second
const POP = 1.7; // how far the little blast of one of its shots reaches
/** One of its shots goes off: a sting for whoever is right beside it. not: whoever it hit, who has had theirs. */
function pop(g, s, not = -1) {
  for (const e of g.ents) {
    if (e.id === not || e.id === s.by || e.dead || e.off || spared(g, e, s.by) || e.shield > 0) continue;
    const d = [e.x - s.x, e.y + middle(e) - s.y, e.z - s.z], far = Math.hypot(...d), back = Math.hypot(s.vx, s.vy, s.vz) / 0.2; // from a little way back, not inside the wall
    if (far > POP * (e.big || 1) || (far > 0.6 && rayWorld(g.map, s.x - s.vx / back, s.y - s.vy / back, s.z - s.vz / back, ...d.map((v) => v / far), far) < far - 0.4)) continue;
    g.events.push({ type: 'splat', x: r2(e.x), y: r2(e.y + 0.8), z: r2(e.z), id: e.id, by: s.by, shot: s.id, pop: true, hurt: hurts(g, e, s.by) });
    wound(g, e, s.by, 0.15, Math.atan2(d[0], d[2]), 'copter');
  }
}
/** The gun: bursts at the nearest enemy it can see. The aim trails behind, so keep moving, or get under something. How much it is rocked
 *  about, how closely it follows, how far off it starts and how long it goes on (`cannon`) go with how good the bots are. */
function runCopter(g, c, dt) {
  const age = g.t - c.from, caller = g.ents[c.by];
  if (age > STAY || caller.off) { g.copters.splice(g.copters.indexOf(c), 1); if (g.range) caller.copter = true; g.events.push({ type: 'copter', what: 'gone', id: c.by }); return; }
  if (!busy(age)) return;
  const { x, y, z } = copterNow(g, c), from = { x, y: y - 1.6 - EYE, z }, L = (caller.bot && caller.level) || g.level, [rocks, follows, off, bursts] = L.cannon ?? LEVELS.medium.cannon;
  const shoot = (d) => {
    const len = Math.hypot(...d), s = { id: g.shotId + 1, ago: 0, by: c.by, copter: true, x, y: y - 1.6, z, vx: (d[0] / len) * CANNON, vy: (d[1] / len) * CANNON, vz: (d[2] / len) * CANNON, life: 1, spin: random(g) * 6 };
    c.cool = Math.max(c.cool, -DT60) + 0.05;
    g.shots.push(...volley(s));
    g.shotId += 5;
    g.events.push({ type: 'cannon', id: c.by, shot: s });
  };
  c.cool -= dt;
  if (c.man && caller.dead) c.man = false;
  if (c.man) { if (c.trigger && c.cool <= 0) shoot(heading(caller.yaw, caller.pitch)); return; }
  if ((c.look = (c.look ?? 0) - dt) <= 0) {
    c.look = 0.8;
    const seen = g.ents.filter((o) => o.id !== c.by && !o.dead && !o.off && !(o.shield > 0) && !spared(g, o, c.by) && !hidden(g, o) && sees(g.map, from, o)).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z));
    const old = seen.find((o) => o.id === c.aim), next = old ?? seen[0];
    if (next && next !== old) c.at = [next.x + (random(g) - 0.5) * off, next.y + 0.4, next.z + (random(g) - 0.5) * off]; // walks onto you from a few metres off
    c.aim = next?.id ?? null;
  }
  const foe = g.ents[c.aim];
  if (c.aim === null || !foe || foe.dead || foe.off) return;
  const k = Math.min(1, dt * follows), soon = (Math.hypot(foe.x - x, foe.y - y, foe.z - z) / CANNON) * (L.lead ?? 0); // and the good ones fire at where they will be
  c.at = [foe.x + foe.vx * soon, foe.y + 0.5, foe.z + foe.vz * soon].map((v, i) => c.at[i] + (v - c.at[i]) * k);
  if (c.cool > 0 || age % 2 > bursts) return; // brrrt, and a rest
  const to = [c.at[0] - from.x, c.at[1] - (y - 1.6), c.at[2] - from.z], flat = Math.hypot(to[0], to[2]), [a, b] = sway(age).map((v) => v * rocks);
  shoot(heading(Math.atan2(-to[0], -to[2]) + a, Math.atan2(to[1], flat) + b));
}
/** Is there something there that can be broken? */
const brick = (g, x, y, z) => around(g.map, x, z).some((b) => !b.rock && Math.abs(x - b.x) < b.w + 0.1 && Math.abs(z - b.z) < b.d + 0.1 && y < b.h + 0.1 && y > (b.under ?? -9) - 0.1);
const CHIPS = 25; // hits close together before the wall gives
/** One of its shots has hit something hard. */
function chip(g, { x, y, z, vx, vy, vz, by }) {
  if (!g.rules.dig) return;
  const [px, py, pz] = [x + vx * 0.003, y + vy * 0.003, z + vz * 0.003];
  if (!brick(g, px, py, pz)) return; // only the ground
  g.chips = (g.chips ?? []).filter((c) => g.t - c.t < 8);
  const c = g.chips.find((q) => Math.hypot(q.x - x, q.y - y, q.z - z) < 1.6);
  if (!c) g.chips.push({ x, y, z, n: 1, t: g.t });
  else if (++c.n >= CHIPS) {
    g.chips.splice(g.chips.indexOf(c), 1);
    g.events.push({ type: 'chip', id: by, x, y, z });
    blow(g, x, y, z, false, CHUNK);
  }
}

/** Advance the match. Remote cod are moved by online.js instead. input: { x: right, z: forward, yaw, pitch, w: weapon, deep: railcod through walls, fire, toss, slap, slide, jump } */
// ---------- the test range ----------
/** A match with nobody in it but you, and cod that stay where they are put. */
/** lo: a loadout to try there, instead of every weapon. Its clips run out, to see how it loads, but there is always another. */
export function createRange(seed = 1, lo = null) {
  const g = createGame({ map: YARD.id, seed, bots: YARD.targets.length, rules: { guns: 'all', ammo: lo ? 'normal' : 'endless', ...(lo ? { mode: 'solo', kits: 2 } : {}), armor: false, gold: false, respawn: 2, cods: 2 } });
  g.rules.goal = Infinity;
  g.range = true;
  g.ents[0].copter = true;
  g.ents[0].salvo = 1; // as many as you like here
  g.ents.forEach((e, i) => { if (i) { Object.assign(e, { bot: false, dummy: YARD.targets[i - 1] }); spawn(g, e); hold(g, e); } });
  if (lo) equip(g, g.ents[0], lo);
  g.events.length = 0;
  return g;
}
/** Never short of anything there. */
function supply(g, e) {
  const full = stock(e.lo);
  for (const [k, w] of [['prime', PRIME], ['sidearm', SIDE]]) { const { clip } = gunOf(e, w); if (e[k] <= clip) e[k] += full[k] - clip; }
  for (const k of ['nades', 'nades2']) if (e[k] < full[k] && !(e.tossed > 0)) e[k]++;
}
/** Keep a target in its place, or going to and fro. */
function hold(g, e) {
  const { at: [x, z, y = 0], sway = 0, turn = 0, armor = 0, tank, round } = e.dummy, was = e.x;
  if (round) { circle(g, e, tank, round, 1 / 60); if (e.tank) return; }
  if (turn) e.yaw += turn / 60; // round and round, to practise getting behind it
  if (e.armor < armor && g.t - (e.struck ?? 0) > 4) e.armor = armor; // a new shield, once you have left it alone
  e.x = x + Math.sin(g.t * 0.9) * sway;
  Object.assign(e, { z, y: floorAt(g.map, e.x, z, Math.max(y, e.y)), vx: sway ? (e.x - was) * 60 : 0, vy: 0, vz: 0 });
}

/** C-Day's shells, one after another. */
function runShells(g) {
  for (const b of inbound(g, g.pounded ?? 0)) if (b.left <= 0) { // from the ships
    g.pounded = b.t;
    explode(g, { id: ++g.shotId, by: g.ents.find((e) => !e.team && !e.off)?.id ?? 0, x: b.x, y: b.y, z: b.z, tank: true, wild: true, ships: true });
  }
  if (g.map.front.quiet) return;
  for (let s = strayShell(g, g.shells); s.t <= g.t; s = strayShell(g, ++g.shells)) explode(g, { id: ++g.shotId, by: g.ents.find((e) => e.team === 1 && !e.off)?.id ?? 0, x: s.x, y: topAt(g.map, s.x, s.z) + 0.2, z: s.z, huge: true, wild: true });
}
/** When the match ends by the clock, or 0. A party ends with the song. */
export const timeOf = (g) => (party(g) ? g.song.INTRO + g.song.LENGTH : g.rules.time && g.rules.time * 60 + (g.head ?? 0));
export const TOUR = 10; // seconds of looking round before a match: everybody waits where they are until g.t gets to g.head
export const touring = (g) => g.t < (g.head ?? 0);
/** Is there only one person in it? */
export const alone = (g) => g.ents.filter((e) => !e.off && !e.bot && !e.zombie).length < 2;
/** Cut it short. For when there is only one person to ask. */
export const cutShort = (g) => { if (touring(g)) g.head = g.t; };
export function step(g, input, dt) {
  g.t += dt;
  if (touring(g)) { for (const e of g.ents) [e.px, e.py, e.pz] = [e.x, e.y, e.z]; remember(g); return g; }
  for (const e of g.ents) {
    if (e.off) continue;
    tick(e, dt);
    if (e.blow && (e.dead || g.t >= e.blow.at)) { if (e.dead) e.blow = null; else land(g, e); }
    if (e.dead) {
      if (g.bomb || g.wave || (six(g) && !e.team)) { e.dead = Math.max(0.01, e.dead - dt); continue; } // one life a round, or a wave
      if (school(g) && learning(g, e, dt)) continue;
      e.dead -= dt;
      if (e.dead <= 0) { spawn(g, e); solace(g, e); if (school(g)) graduate(g, e); }
      continue;
    }
    crackUp(g, e);
    if (e.dead) continue;
    if (sized(g.rules) && !e.zombie) resize(e, girth(g.rules, e.streak));
    if (g.winner) continue;
    if (pitch(g) && (e.torch === undefined) === lamped(g, e)) e.torch = lamped(g, e) ? true : undefined; // a gun with a light was picked up, or put down
    if (e.dummy) { hold(g, e); continue; }
    if (g.range && carries(g, e)) supply(g, e);
    if (e.chute && e.remote && e.y < topAt(g.map, e.x, e.z) + 0.6) e.chute = 0;
    if (e.boat && (e.bot || e.remote) && ferried(g, e)) { if (e.bot) e.yaw = (six(g) ? facing(heli(g), e.boat) : Math.PI) + Math.sin(g.t * 0.7 + e.id) * 0.3; continue; }
    if (e.zombie) { runZombie(g, e, dt); continue; }
    if (e.bot && e.salvo && !g.salvo && e.aim && random(g) < (six(g) ? g.ops.alarm / 20 : 0.5) * dt) { const foe = g.ents[e.aim.id], d = [foe.x - e.x, foe.y - e.y - eyes(e) + 0.1, foe.z - e.z], far = Math.hypot(...d); if (!foe.dead && far > 19) strikeAt(g, e, spotted(g, e, d.map((v) => v / far))); }
    if (e.bot && e.copter && !copterOf(g, e) && random(g) < (six(g) ? (g.copters.length ? 0 : g.ops.alarm / 30) : 1 / 3) * dt) call(g, e);
    if (e.bot) { if (!party(g) || g.t >= g.song.INTRO) runBot(g, e, dt); }
    else if (!e.remote) act(g, e, input, dt);
    else e.charge = Math.max(0, e.charge - dt); // online.js fires for them
    if (e.tank || e.ride || e.aboard || (six(g) && e.team)) continue; // nothing can be picked up from in there
    const topped = e.hp >= MAX_HP && e.nades >= g.rules.nades;
    const over = (s) => !s.wait && Math.hypot(s.x - e.x, s.z - e.z) < 1.2 && Math.abs(e.y - (s.y = floorAt(g.map, s.x, s.z, s.y))) < 1.2;
    for (const drop of [false, true]) for (const s of [...(drop ? g.drops : g.picks)]) if (over(s) && wants(e, s.kind, g)) {
      if (laden(g, e, s.kind)) { // both hands full: people press a button for that
        const out = e.bot && e.only === undefined && !(e.charge > 0) ? poorer(g, e, s.kind) : undefined;
        if (out !== undefined) swapGun(g, e, { s, drop }, out);
        continue;
      }
      const had = +e[PICKS[s.kind][0]] > 0;
      if (drop) { if (had && +e[PICKS[s.kind][0]] >= s.n) continue; g.drops.splice(g.drops.indexOf(s), 1); (e.owes ??= {})[s.kind] = s.owes; } else takenFrom(g, e, s);
      give(e, s.kind, g, s.n);
      if (drop && s.kind === 'musket') e.ram = RAM;
      g.events.push({ type: 'pick', id: e.id, kind: s.kind, ...(had ? { had } : {}), ...(drop ? { n: s.n } : {}) });
    }
    for (const s of g.golds)
      if (!topped && over(s)) {
        s.wait = 14;
        e.hp = MAX_HP;
        e.nades = Math.max(e.nades, g.rules.nades);
        g.events.push({ type: 'gold', id: e.id });
      }
  }
  hop(g);
  // Cod don't share the same water: nudge overlapping ones apart.
  for (const a of g.ents) for (const b of g.ents) {
    if (a.id >= b.id || a.dead || b.dead || a.tank || b.tank || a.ride || b.ride || a.aboard || b.aboard || Math.abs(a.y - b.y) > 1.2) continue;
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d > 0.001 && d < 1.1) { const k = (1.1 - d) / d / 2; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
  }
  runKegs(g, dt);
  if (g.tanks.length) runTanks(g, dt);
  if (g.bangs?.length) for (const b of g.bangs.splice(0)) explode(g, { id: ++g.shotId, ...b, tank: true, weak: 0.6 });
  for (const c of [...g.copters]) runCopter(g, c, dt);
  if (g.salvo) runSalvo(g);
  if (!g.winner) runFlags(g, dt);
  if (g.sectors.length && !g.winner) runSectors(g, dt);
  if (front(g) && !g.winner && !g.guest) runShells(g);
  if (g.bomb && !g.winner) runBomb(g, dt);
  if (g.stash && !g.winner) runStash(g, dt, { places: () => clearings(g.map), random: () => random(g), win: (e) => win(g, e) });
  if (g.haul && !g.winner) runHaul(g, dt, { random: () => random(g), win: (e) => win(g, e) });
  if (g.mines.length && !g.guest) runMines(g, dt);
  if (g.falls.length && !g.guest) runFalls(g);
  if (g.clouds.length) runClouds(g);
  if (g.fires.length || g.kindling.length) runFires(g);
  if (six(g) && !g.winner && !g.guest) runSix(g, dt);
  if (g.road && !g.winner && !g.guest) runRoad(g, dt);
  if (g.wave && !g.winner) runWaves(g, dt);
  if (g.drops.length) { g.drops = g.drops.filter((s) => g.t - s.t < LAST); for (const s of g.drops) s.y = Math.max(floorAt(g.map, s.x, s.z, s.y), s.y - 9 * dt); }
  for (const s of [...g.golds, ...g.picks]) {
    if (RARE[s.kind] && s.wait > 0 && s.wait <= dt && !g.guest) g.events.push({ type: s.kind, what: 'lies', id: 0 });
    s.wait = Math.max(0, s.wait - dt);
  }
  remember(g);
  flyShots(g, dt, (e, s) => (s.rocket ? explode(g, { id: s.id, by: s.by, x: s.x, y: s.y, z: s.z, rocket: true, big: s.big, tank: s.tank, ...(s.arm === undefined ? {} : { head: byCode(s.arm).head, arm: byCode(s.arm).i, ...(e ? { on: e.id } : {}) }) }) : hit(g, e, s)));
  flyNades(g, dt, (n) => explode(g, n));
  if (g.rally) runRally(g, dt, (e) => win(g, e));
  if (g.food || g.king) runFood(g, dt, (e) => win(g, e));
  if (g.shoal) runShoal(g, { places: () => clearings(g.map), random: () => random(g), ray: (x, y, z, d, far) => rayWorld(g.map, x, y, z, ...d, far), win: (e) => win(g, e) });
  if (g.pops?.length && !g.wave && !g.guest) for (const p of g.pops.splice(0, 4)) explode(g, { id: ++g.shotId, ...p, weak: 0.55 }); // a few at a time, when one sets off the next
  const limit = timeOf(g);
  if (limit && (front(g) || six(g)) && !g.winner && !(g.ops?.phase === 2) && g.t >= limit) win(g, g.ents.filter((e) => !e.off && e.team === 1).sort((p, q) => q.score - p.score)[0] ?? g.ents[0]); // they held out
  else if (limit && !six(g) && !g.bomb && !g.winner && g.t >= limit) { // out of time: the leader wins, or the next to lead
    const best = g.ents.filter((e) => !e.off).sort((p, q) => q.score - p.score);
    if (!g.teams) { if (!best[1] || best[0].score > best[1].score) win(g, best[0]); } else { const most = Math.max(...g.teams); if (g.teams.filter((n) => n === most).length === 1) win(g, best.find((e) => e.team === g.teams.indexOf(most)) ?? best[0]); }
  }
  return g;
}

/** Move every shot, and call onHit(cod, shot) for each that lands on someone. Rockets
 *  also report walls, with no cod. */
/** A plate goes on through whoever it meets. Level, it sinks, and swerves off to one side once it has touched anything else.
 *  On its edge it drops, hops and rolls, and jumps up off walls. Nothing here is left to chance, so everyone sees the same. */
function flyPlate(g, s, dt, onHit) {
  const { map } = g, rest = s.edge ? 0.45 : 0.25;
  const clink = () => { g.events.push({ type: 'clink', x: r2(s.x), y: r2(s.y), z: r2(s.z), last: s.left < 1 || s.life <= 0 }); if (--s.left < 0) s.life = 0; };
  if (s.life <= 0) { s.left = 0; return void clink(); }
  const tank = g.tanks.length && metTank(g, s.x, s.y, s.z, s.by);
  if (tank) { dent(g, tank, s.by, 'plate'); s.left = 0; s.life = 0; return void clink(); }
  if (s.veer) { const c = Math.cos(s.veer * dt), k = Math.sin(s.veer * dt); [s.vx, s.vz] = [s.vx * c + s.vz * k, s.vz * c - s.vx * k]; }
  s.vy -= (s.edge ? 15 : SAG) * dt;
  const [ox, oz] = [s.x, s.z];
  s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
  /** Onto something: hop, or skid off to the left. */
  const land = (y) => {
    s.y = y;
    if (s.edge) { s.vy = s.vy < -2 ? -s.vy * 0.7 : Math.max(0, s.vy); return; }
    s.vy = Math.abs(s.vy) * 0.5 + 0.8;
    s.veer ??= FADE;
    s.vx *= 0.8; s.vz *= 0.8;
    clink();
  };
  /** Off a wall: up, or round to whichever side it was going already. n: the way the wall faces. */
  const bounce = (nx, nz) => {
    if (nx) s.vx *= -1; else s.vz *= -1;
    if (s.edge) s.vy = 6.5; else s.veer = nx * s.vz - nz * s.vx > 0 ? -FADE : FADE;
    clink();
  };
  const bed = groundAt(map, s.x, s.z) + rest, wall = map.size - 0.25;
  if (s.y < bed) land(bed);
  if (Math.abs(s.x) > wall) { const n = -Math.sign(s.x); s.x = -n * wall; bounce(n, 0); }
  if (Math.abs(s.z) > wall) { const n = -Math.sign(s.z); s.z = -n * wall; bounce(0, n); }
  const b = around(map, s.x, s.z).find((q) => Math.abs(s.x - q.x) < q.w + 0.2 && Math.abs(s.z - q.z) < q.d + 0.2 && s.y < q.h && s.y > (q.under ?? -9) - 0.15);
  if (b) {
    if (Math.abs(ox - b.x) >= b.w + 0.2) { s.x = ox; bounce(Math.sign(ox - b.x), 0); } else if (Math.abs(oz - b.z) >= b.d + 0.2) { s.z = oz; bounce(0, Math.sign(oz - b.z)); } else if (s.vy > 0) { s.y = b.under - 0.2; s.vy *= -0.5; s.veer ??= s.edge ? 0 : FADE; clink(); } else land(b.h + rest);
  }
  for (const k of kegs(g)) if (Math.hypot(k.x - s.x, k.z - s.z) < WIDEKEG + 0.45 && s.y > k.y - 0.2 && s.y < k.y + TALLKEG + 0.1) hurtKeg(g, k, s.by, KEG);
  for (const o of g.ents) {
    if (o.id === s.by || o.dead || o.off || o.tank || s.cut?.includes(o.id) || spared(g, o, s.by) || bodyDistance(seenAs(g, o, s.ago), s.x, s.y, s.z) > (s.edge ? RIM : DISH) ** 2) continue;
    (s.cut ??= []).push(o.id);
    onHit(o, s);
  }
}
/** Out of a codbow: slow enough to see coming, and it falls. Whoever it meets goes along with it to whatever is behind, and so does the next. */
function flyBolt(g, s, dt) {
  s.vy -= DROPS * dt;
  const v = Math.hypot(s.vx, s.vy, s.vz), d = [s.vx / v, s.vy / v, s.vz / v], from = [s.x, s.y, s.z], far = v * dt;
  let until = rayWorld(g.map, ...from, ...d, far), tank, keg;
  if (g.tanks.length) [until, tank] = rayTank(g, ...from, d, until, s.by);
  const [near, k] = rayKeg(g, ...from, d, until); if (k) [until, keg] = [near, k];
  for (const o of g.ents) {
    if (o.id === s.by || o.dead || o.off || shut(g, o) || s.cut?.includes(o.id) || spared(g, o, s.by)) continue;
    const q = hitAt(g, o, s.ago), along = Math.max(0, Math.min(until, (q.x - s.x) * d[0] + (q.y + middle(q) - s.y) * d[1] + (q.z - s.z) * d[2])), p = from.map((n, i) => n + d[i] * along);
    if (bodyDistance(q, ...p) > 0.55 ** 2) continue;
    (s.cut ??= []).push(o.id);
    if (g.guest) continue;
    g.events.push({ type: 'splat', x: r2(p[0]), y: r2(p[1]), z: r2(p[2]), id: o.id, by: s.by, shot: -6, hurt: hurts(g, o, s.by) });
    spike(g, o, q, s.by, d, 'bow');
    if (!o.dead) { s.life = 0; g.shots = g.shots.filter((n) => n !== s); return; } // into a shield, and no further
  }
  if (g.mines.length) tap(g, from, d, until, s.by);
  [s.x, s.y, s.z] = from.map((n, i) => n + d[i] * until);
  s.life -= dt;
  if (until >= far - 1e-6 && Math.max(Math.abs(s.x), Math.abs(s.z)) < g.map.size) return;
  s.life = 0;
  g.events.push({ type: 'splat', x: r2(s.x), y: r2(s.y), z: r2(s.z), id: -1, by: s.by, shot: s.id, way: d.map(r2) });
  if (tank) dent(g, tank, s.by, 'bow'); else if (keg) hurtKeg(g, keg, s.by, KEG);
}
/** A tank's dart: through walls, cod and tanks, hurting each once, but not through the ground or the rock. */
function flyDart(g, s, dt) {
  const v = Math.hypot(s.vx, s.vy, s.vz), d = [s.vx / v, s.vy / v, s.vz / v], far = v * dt, until = rayGround(g.map, s.x, s.y, s.z, d, far);
  for (const [near, t] of skewer(g, s.x, s.y, s.z, d, until, s.by, s.holed)) {
    (s.holed ??= []).push(t.i);
    if (g.guest) continue;
    g.events.push({ type: 'splat', x: r2(s.x + d[0] * near), y: r2(s.y + d[1] * near), z: r2(s.z + d[2] * near), id: -1, by: s.by, shot: -5 });
    dent(g, t, s.by, s.arm === undefined ? 'dart' : 'fifty');
  }
  for (const o of g.ents) {
    if (o.id === s.by || o.dead || o.off || (s.arm === undefined ? o.tank : shut(g, o)) || s.cut?.includes(o.id) || spared(g, o, s.by)) continue;
    const q = hitAt(g, o, s.ago), along = Math.max(0, Math.min(until, (q.x - s.x) * d[0] + (q.y + middle(q) - s.y) * d[1] + (q.z - s.z) * d[2]));
    if (bodyDistance(q, s.x + d[0] * along, s.y + d[1] * along, s.z + d[2] * along) > 0.6 ** 2) continue;
    (s.cut ??= []).push(o.id);
    if (g.guest) continue;
    g.events.push({ type: 'splat', x: r2(o.x), y: r2(o.y + middle(o)), z: r2(o.z), id: o.id, by: s.by, shot: -5, hurt: hurts(g, o, s.by) });
    if (s.arm === undefined) wound(g, o, s.by, 99, Math.atan2(d[0], d[2]), 'dart'); else { const gun = byCode(s.arm); wound(g, o, s.by, hurtAt(gun, Math.hypot(o.x - s.x0, o.z - s.z0)) * bite(g), Math.atan2(d[0], d[2]), gun.how, { arm: gun.i }); }
  }
  if (g.mines.length) tap(g, [s.x, s.y, s.z], d, until, s.by);
  [s.x, s.y, s.z] = [s.x + d[0] * until, s.y + d[1] * until, s.z + d[2] * until];
  if (until >= far - 1e-6) return;
  s.life = 0;
  g.events.push({ type: 'splat', x: r2(s.x), y: r2(s.y), z: r2(s.z), id: -1, by: s.by, shot: s.id });
}
const PUNCH = { rifle: 0.12, lmg: 0.14, dmr: 0.2, sniper: 0.3 }, BLUNT = 0.6, THIN = 0.33; // how often each kind of gun shoots through the wall of a building, what is left of the bullet then, and half how thick such a wall may be
/** One of the modern ones: armour piercing far more often, hollow points never. */
const drills = (gun) => (gun.soft || gun.pellets || gun.slug ? 0 : gun.pierces ? (PUNCH[gun.kind] * 2.5 || 0.1) : PUNCH[gun.kind] ?? 0) * (gun.quiet ? 0.5 : 1);
/** How likely this bullet is to go through one wall. Not from pistols, submachine guns or shotguns, and half as likely with a silencer. */
export const punch = (s) => (s.thru || s.rocket || s.plate || s.big || s.copter || s.smg ? 0 : s.arm !== undefined ? drills(byCode(s.arm)) : s.garand || s.karbine ? PUNCH.rifle : s.mg ? PUNCH.lmg : 0);
/** How far on, from where it met a thin wall, a bullet comes out: 0 if it doesn't. By its number, so that everybody online sees the same. Only looked at when a bullet meets something. */
function bore(g, s, v) {
  const luck = punch(s);
  if (!luck || ((s.id * 0.6180339887) % 1) >= luck) return 0;
  const d = [s.vx / v, s.vy / v, s.vz / v], p = [s.x + d[0] * 0.03, s.y + d[1] * 0.03, s.z + d[2] * 0.03];
  const b = (g.map.boxes.length < 30 ? g.map.boxes : around(g.map, p[0], p[2]) ?? []).find((q) => !q.rock && Math.min(q.w, q.d) <= THIN && Math.abs(p[0] - q.x) <= q.w && Math.abs(p[2] - q.z) <= q.d && p[1] <= q.h && p[1] >= (q.under ?? -2));
  if (!b) return 0;
  const out = Math.min(...[[p[0], d[0], b.x - b.w, b.x + b.w], [p[1], d[1], b.under ?? -2, b.h], [p[2], d[2], b.z - b.d, b.z + b.d]].map(([o, w, low, high]) => (Math.abs(w) < 1e-9 ? 99 : ((w > 0 ? high : low) - o) / w)));
  return out < 1.4 && p[1] + d[1] * out > groundAt(g.map, p[0], p[2]) ? out + 0.05 : 0;
}
/** A bunker buster meets something: through it, if it is a wall, and slower on the other side. Into the ground, or into the next wall, and it lies there until it goes off. */
function bust(g, s, v) {
  const d = [s.vx / v, s.vy / v, s.vz / v], at = (k) => [r2(s.x + d[0] * k), r2(s.y + d[1] * k), r2(s.z + d[2] * k)], first = !s.busted;
  let out = 0;
  if (first) {
    for (let k = 0.1; k < THICKEST && !out; k += 0.1) { const p = at(k); if (p[1] < groundAt(g.map, p[0], p[2])) break; if (!around(g.map, p[0], p[2]).some((b) => Math.abs(p[0] - b.x) <= b.w && Math.abs(p[2] - b.z) <= b.d && p[1] <= b.h && p[1] >= (b.under ?? -2))) out = k + 0.1; }
    if (Math.max(Math.abs(s.x), Math.abs(s.z)) > g.map.size - 0.5) out = 0; // not out of the arena
    s.life = headOf(s).bust;
    s.busted = true;
    for (const k of out ? [0, out] : [0]) { const [x, y, z] = at(k); g.events.push({ type: 'splat', x, y, z, id: -1, by: s.by, shot: -5 }); if (!g.guest && g.rules.dig && out) { g.events.push({ type: 'chip', id: s.by, x, y, z, k: 0.4 }); blow(g, x, y, z, false, 0.4); } }
  }
  const slow = out ? 0.4 : 1e-4 / v, k = out || -0.2;
  s.x += d[0] * k; s.y += d[1] * k; s.z += d[2] * k;
  s.vx *= slow; s.vy *= slow; s.vz *= slow;
}
const THICKEST = 2.6; // metres of wall
export function flyShots(g, tick, onHit) {
  const ups = g.copters.map((c) => [copterNow(g, c), c]);
  for (const s of g.shots) {
    let dt = tick;
    if (s.wait > 0) { // still in the barrel
      s.wait -= tick;
      if (s.wait > 0) continue;
      dt = -s.wait;
    }
    s.life -= dt;
    if (s.plate) { flyPlate(g, s, dt, onHit); continue; }
    if (s.life <= 0) { if (s.busted) onHit(null, s); continue; } // its time is up
    if (s.dart) { flyDart(g, s, dt); continue; }
    if (s.bolt) { flyBolt(g, s, dt); continue; }
    if (s.big) s.vy -= SINK * dt;
    if (s.seek !== undefined) veer(g, s, dt);
    const v = Math.hypot(s.vx, s.vy, s.vz);
    const far = v * dt;
    const free = rayWorld(g.map, s.x, s.y, s.z, s.vx / v, s.vy / v, s.vz / v, far);
    const k = free / v, was = [s.x, s.y, s.z], ap = piercing(s);
    // Test all along the move, so that nothing passes through anybody. A fast one takes more looking at, but is gone sooner.
    const n = s.copter ? 2 : Math.max(2, Math.ceil(free / 0.45));
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      const x = s.x + s.vx * k * f, y = s.y + s.vy * k * f, z = s.z + s.vz * k * f;
      const met = g.tanks.length ? metTank(g, x, y, z, s.by) : null, open = !!met && !s.rocket && !s.big && !s.tank && !!kindOfTank(met).open, steel = open ? part(met, x, y, z) : null;
      if (steel && ap && steel !== 'engine') { if (!(s.holes ??= []).includes(met.i)) { s.holes.push(met.i); s.thru = 1; g.events.push({ type: 'splat', x, y, z, id: -1, by: s.by, shot: s.id }); dent(g, met, s.by, 'shot'); } }
      const halted = open && halts(met, x, y, z, ap); // by a door, before it gets to whoever is behind it
      const e = !halted && g.ents.find((o) => o.id !== s.by && !o.dead && !shut(g, o) && !spared(g, o, s.by) && !(o.aboard && !ap && walled(g, o, y)) && bodyDistance(hitAt(g, o, s.ago), x, y, z) < (s.big || s.tank ? 0.95 : 0.62) ** 2);
      if (e) { Object.assign(s, { x, y, z, life: 0 }); onHit(e, s); break; }
      const up = !s.copter && ups.find(([p, c]) => g.copters.includes(c) && Math.hypot(p.x - x, p.y - y, p.z - z) < 2.1);
      if (up) { Object.assign(s, { x, y, z, life: 0 }); if (!g.guest) { if (s.rocket) onHit(null, s); if (g.copters.includes(up[1])) clip(g, up[1], s.by, s.rocket ? TOUGH / 2 : s.mini || s.smg ? 0.5 : 1); } break; }
      const tank = open && !halted ? null : met;
      if (tank) {
        Object.assign(s, { x, y, z, life: 0 });
        if (s.rocket) onHit(null, s); else { g.events.push({ type: 'splat', x, y, z, id: -1, by: s.by, shot: s.id, ...(s.copter ? { pop: true } : {}) }); dent(g, tank, s.by, s.mg ? 'mg' : s.mini ? 'mini' : s.smg ? 'smg' : s.copter ? 'copter' : 'shot'); }
        break;
      }
      const keg = kegs(g).find((q) => Math.hypot(q.x - x, q.z - z) < WIDEKEG + 0.12 && y > q.y - 0.1 && y < q.y + TALLKEG);
      if (keg) {
        Object.assign(s, { x, y, z, life: 0 });
        if (s.rocket) onHit(null, s); else { g.events.push({ type: 'splat', x, y, z, id: -1, by: s.by, shot: s.id }); hurtKeg(g, keg, s.by, 1); }
        break;
      }
    }
    if (g.mines.length && !s.rocket) tap(g, was, [s.vx / v, s.vy / v, s.vz / v], s.life <= 0 ? Math.hypot(s.x - was[0], s.y - was[1], s.z - was[2]) : free, s.by);
    if (s.life <= 0) continue;
    s.x += s.vx * k;
    s.y += s.vy * k;
    s.z += s.vz * k;
    if (free < far || Math.abs(s.x) > g.map.size || Math.abs(s.z) > g.map.size) {
      const on = bore(g, s, v);
      if (on) {
        s.thru = 1;
        for (const k of [0, on]) g.events.push({ type: 'splat', x: r2(s.x + (s.vx / v) * k), y: r2(s.y + (s.vy / v) * k), z: r2(s.z + (s.vz / v) * k), id: -1, by: s.by, shot: -5 }); // a hole on either side
        s.x += (s.vx / v) * on; s.y += (s.vy / v) * on; s.z += (s.vz / v) * on;
        continue;
      }
      if (s.busted || headOf(s)?.bust) { bust(g, s, v); continue; }
      s.life = 0;
      if (s.rocket) { // step back from the wall, so the blast isn't inside it
        s.x -= (s.vx / v) * 0.2; s.y -= (s.vy / v) * 0.2; s.z -= (s.vz / v) * 0.2;
        onHit(null, s);
      } else { g.events.push({ type: 'splat', x: s.x, y: s.y, z: s.z, id: -1, by: s.by, shot: s.id, ...(s.copter ? { pop: true } : {}) }); if (s.copter && !g.guest) { pop(g, s); chip(g, s); } }
    }
  }
  g.shots = g.shots.filter((s) => s.life > 0);
}
