// Loop, controls, menus and what goes where on screen.
import { dayOf, visit } from './usage.js';
import { createBattle } from './battle.js';
import { botIcon, codIcon, copterIcon, salvoIcon, tankIcon } from './cod.js';
import { BAND, SONGS } from './party.js';
import { BOSS, KINDS as BREEDS, RISE, TIERS, undead } from './zombies.js';
import { AREAS, BOXES, SUMMIT, atBox, ready, stageOf, unlockedIn } from './road.js';
import { PASSES, areaAt } from './roed.js';
import { creature } from './creatures.js';
import { REWARDS, nextReward, levelOf, titleAt, together } from './levels.js';
import { count, newTally, reckon, triedIn, POUNDS, codOf } from './stats.js';
import { cutscene, drawDJ, shotOf } from './dj.js';
import { createRenderer, put, viewProjection } from './gl.js';
import { CHIEF, POTS, RANKS, dress, tall as towering, SPECIAL } from './gear.js';
import { CLASSES, ashore, armsOf, barges, both, classOf, coming, fired, fleet, front, gunsOf, inbound, open as openNow } from './landing.js';
import { did } from './verbs.js';
import { LIFT, RING as LANDING, guns as gunsUp, six, standing, BLACK, facing, heli, silenced } from './six.js';
import { fieldGun, fineCopter, fineCraft, fineGun, fineTank, fineTruck, frame as chassis } from './vehicles.js';
import { SIGHTED, drawChute, drawCraft, drawLights, drawPlanes, drawSalvo, drawShell, drawShips, gunner as mgCod, vehicle, warGun } from './warview.js';
import { FEATS, featFor, wonBy } from './feats.js';
import { around, floorAt, ownMap } from './dig.js';
import { FELL, inside as beneath, storeysOf } from './fall.js';
import { AMMO, bursts, createGore, manner } from './gore.js';
import { CRATER, bore } from './harm.js';
import { createIntro, createShoal } from './intro.js';
import { actionOf, AMMO as LOADS, CODMORE, FRAG, HOPPER, CODOTOV, BLAST, CLINGER, KINDS_OF, SHOT, HEADS, ARMS, cleanParts, familyOf, fits, WRAPS, wrapOf, wrapped, MUZZLES, NADES, OPTICS, DUST, SOOT, PHOSPHOR, PRIMARY, PRIME, RAILS, SIDEARM, bars, byCode, cleanFavourites, cleanLoadout, cloudLook, cloudSize, fitted as fitOut, gunOf, gunWith, parts, stock } from './arsenal.js';
import { inkPicture } from './ink.js';
import { ragsOf, shroud, tuft } from './ghillie.js';
import { OPENING, REACH, beside, falling as dropFalls } from './deaddrop.js';
import { BURNS, CLIMB, PLUMES, glance, puffs } from './trails.js';
import { BLADES, EDGES, drawBlade, lookOf as bladeLook } from './melee.js';
import { isKing, KING } from './food.js';
import { FELT, extra, outed, pulses } from './murk.js';
import { RING, schoolOf, trail, worth as comesTo } from './shoal.js';
import { GATES, gateAt, order as raceOrder } from './rally.js';
import { moving as movesAt } from './car.js';
import { DROP, LOADING, NEAR as BESIDE, cargoOf, depotsOf, falling as crateFalls, sideOf } from './haul.js';
import { freezer, codbow, spiny, enlarge, drawOwnWard, drawPad, drawWard, longCod, drawMine, bottle, charge as block, modernGun, NOSES, sightLine, rifle, flyingRocket, launcher } from './props.js';
import { fought } from './fights.js';
import { PALE, drawPlan, offPlan, onPlan, tapped } from './plan.js';
import { howTo, tourAt, tourOf } from './tour.js';
import { rankOf, battle as pitched, letter, returnTo, ringOf } from './sectors.js';
import { begin, createEditor } from './editor.js';
import { cleanMade, openMade } from './made.js';
import { EACH, QUESTIONS, READ, THINK, deal } from './trivia.js';
import { MAPS, groundAt, mapById, placeFor, slopeAt } from './maps.js';
import { cleanBoard, isId, mergeBoards, newId, standings, titleOf } from './rank.js';
import { ALPHA, SERVER, ask, askPatiently, dial, serverVersion } from './live.js';
import { checkNetwork, joinRoom, openRoom, tidyCode } from './net.js';
import { crewUp, Guest, Host, VERSION, cleanName } from './online.js';
import { openReal } from './realview.js';
import { KEYS, bindKey, cleanKeys, free, meant, nameOn, namesOn, walking } from './keys.js';
import { ACTIONS, bind, cleanPad, nameOf as buttonName, nextBox, readPad, wants } from './pad.js';
import { STEPS, chip, crack, growth, shards, sheets, level as lookOf, setLevel, slab } from './looks.js';
import { CREEP, blaze } from './fire.js';
import { LISTS, ROOM, SHELVES, fullest, isList, roomy, upNext } from './lists.js';
import { counts, explain, oddities, seated, ALONE, OPTIONS, PRESETS, cleanRules, tackled, played as playedRules, RANKED, describeRules, keptRules, settled, standard, toKeep } from './rules.js';
import { STAY, sway } from './copter.js';
import { rayTank, sight as gunSight, HIGH, LONG, loadOf, TOUGH as TANK, WIDE as BROAD, DART, boardable, job, lean, lookout, pierces, rayGround, rideOf, sighted, skewer, tankOf, modelOf, usable as runs, liftOf as seatIn, crewOf, outside, seatOf } from './tank.js';
import { BARRAGE, FALL, HUGE, WIDE, falling, guns, shellOf } from './salvo.js';
import { FREEZER, FROST, hasGun, picksOwn, paired, BEAM, BOW, DRAW, charges, madeOut, pitch as black, stabs, beltLeft, beltOf, TUBE, crossOver, pickClass, LEVELS as SKILL, RAM, SWAP, WAR, carries, clipOf, equip, inClip, lit, drab, suited, warOf, lockOn, nearMiss, swish, handIn, school, ARMOR, BIG, BOLT, BOMB, BREAK, BOUNCES, FUSE, MAG, MAX_HP, NAMES, STREAKS, WEAPONS, allies, allows, backIn, carrying, chargeOf, copterNow, copterOf, costOf, gunning, TOUR, alone, cutShort, touring, topAt, folk, kindOf, ladderAt, offered, createGame, createRange, endless, rayWorld, eyes, heading, middle, numberOf, OVEN, other, spreadOf, SITE, sitesOf, slapping, step, target, timeOf, usable } from './sim.js';
import { BUILDS, BURSTS, COLOURS, FINISHES, fishInTheSea, GEAR, GOGGLES, RAINBOW, FACES, HALO, PATTERNS, THEMES, extras, rewardName, TROPHIES, mayUse, nextTrophy, camouflage, cleanSkin, packSkin, randomSkin, BADGES, INKS, SPOTS, TATTOOS, rgb, ungoggled, unhallowed, HONOURS, LAUDE, unlaurelled } from './skin.js';
import { newScars } from './scars.js';
import { silly, sized, someSilly } from './silly.js';
import * as sound from './sound.js';
import { buildArena, lie, writeLetter, writeTitle } from './world.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gfx = createRenderer(canvas);
const DT = 1 / 60;
const TAU = Math.PI * 2;
const touch = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTS = [[0.95, 0.68, 0.28], [0.93, 0.32, 0.3], [0.62, 0.4, 0.88], [0.98, 0.5, 0.72], [0.3, 0.72, 0.42], [0.98, 0.56, 0.2], [0.34, 0.5, 0.95], [0.5, 0.86, 0.86], [0.62, 0.42, 0.28], [0.72, 0.86, 0.3], [0.93, 0.93, 0.9], [0.3, 0.32, 0.42]];
for (let i = 12; i < 65; i++) TINTS.push([0, 1, 2].map((k) => 0.62 + 0.36 * Math.cos(i * 2.4 + k * 2.1) - (i % 3) * 0.12)); // enough for a full match
const REDS = [[0.92, 0.26, 0.24], [1, 0.5, 0.36], [0.78, 0.18, 0.34], [0.98, 0.44, 0.52], [0.68, 0.24, 0.2], [1, 0.62, 0.5]];
const BLUES = [[0.26, 0.46, 0.95], [0.36, 0.74, 1], [0.24, 0.3, 0.78], [0.48, 0.62, 0.88], [0.2, 0.6, 0.82], [0.62, 0.78, 1]];
const YELLOWS = [[0.96, 0.8, 0.16], [1, 0.9, 0.46], [0.85, 0.66, 0.08], [1, 0.84, 0.32], [0.78, 0.68, 0.22], [1, 0.94, 0.62]];
const GREENS = [[0.2, 0.7, 0.32], [0.48, 0.86, 0.46], [0.12, 0.52, 0.3], [0.44, 0.74, 0.3], [0.2, 0.62, 0.48], [0.66, 0.92, 0.6]];
const teamName = (t) => ['Red', 'Blue', 'Yellow', 'Green'][t];
const TEAMS = [REDS, BLUES, YELLOWS, GREENS].map((tints, t) => ({ name: `${teamName(t)} cod`, tints }));
/** A cod's colour: its own, or a shade of its team's. */
/** Spot the Cod: everybody is one of these, and nobody can tell who is who, themselves included. */
const PLAIN = [{ body: '#c9a05a', belly: '#f6ead0', marks: '#7a5a2c', fins: '#a97f42', eyes: '#ffffff', pattern: 1, build: 0, gear: 0 }, { body: '#a9b37a', belly: '#eef0d8', marks: '#5d6838', fins: '#86925a', eyes: '#ffffff', pattern: 1, build: 0, gear: 0 }, { body: '#b98a72', belly: '#f4e2d6', marks: '#70483a', fins: '#99705c', eyes: '#ffffff', pattern: 1, build: 0, gear: 0 }];
/** How somebody's blade is dressed, if it is. */
const coats = [], coatOf = (e) => { const i = hiding() ? 0 : e?.skin?.edge ?? 0, q = EDGES[i]; return q?.skin && (coats[i] ??= { skin: packSkin(q.skin), hue: rgb(q.skin.body), glow: q.glow, beam: rgb(i === 6 ? q.skin.marks : q.glow ? q.skin.marks : q.skin.body) }); };
const hiding = () => !!g?.crowd && mode !== 'menu', plain = (id) => PLAIN[(id * 7) % PLAIN.length];
const tint = (id) => { const e = g?.ents[id]; return hiding() ? rgb(plain(id).body) : g?.teams ? TEAMS[e.team].tints[Math.floor(id / g.teams.length) % 6] : e?.skin ? rgb(e.skin.body) : TINTS[id]; };
/** The rest of its skin, for put. In team matches the body and fins stay the team's colour. */
const paint = (id) => { const e = g.ents[id]; return hiding() ? packSkin(plain(id)) : drabbed(e) ? packSkin(camouflage(g.map.whole ?? g.map, id >> 1, e.skin), undefined, g.teams ? e.team + 1 : (id % BADGES) + 1) : packSkin(e.skin, g.teams ? coat(id) : undefined); };
/** Dressed to blend in, with a badge to know them by (Hard Codern Warfare). */
const drabbed = (e) => !demo() && drab(g) && !e.zombie;
/** The Six are nearly black, with only a hint of their colour. */
const special = (id) => six(g) && !g.ents[id].team, coat = (id) => (drabbed(g.ents[id]) ? rgb(camouflage(g.map.whole ?? g.map, id >> 1).body) : special(id) ? tint(id).map((v) => 0.08 + v * 0.05) : tint(id));
/** Put on whatever it wears. */
/** Is it 1815? Then everybody wears a shako, and whoever leads each side a bicorne. */
let lastRank = -1; // the rank that last came back, as we heard it (sectors.js)
/** What we call something to get into: the side that has the other helmets has a machine gun of its own. */
const calledOf = (t) => (t.kind === 'nest' && t.slow ? 'Cod .30' : modelOf(t).name);
const codterloo = () => g?.rules.hard === 2;
const skies = () => warring && !codterloo() && !six(g); // nobody had aeroplanes in 1815
const chief = (id) => { const e = g.ents[id]; return !g.ents.some((o) => !o.off && o !== e && (!g.teams || o.team === e.team) && (o.score > e.score || (o.score === e.score && o.id < id))); };
const PARTY_HATS = [6, 7, 13, 17, 18, 19, 21, 15, 5, 24, 25, 26, 27, 28, 29, 31, 32];
const outfit = (list, id, at, turn, size, more) => { if (hiding() || suited(g, g.ents[id]) || drabbed(g.ents[id])) return; const { skin: s, zombie } = g.ents[id], gear = (codterloo() || (six(g) && g.ents[id].team)) && !zombie ? (chief(id) ? CHIEF : RANKS) : special(id) ? SPECIAL.gear : silly(g.rules, 'hats') && !zombie ? PARTY_HATS[(id * 7 + 3) % PARTY_HATS.length] : g?.rules.kits === 1 && !zombie ? POTS[armsOf(g, g.ents[id])] : s?.gear; if (gear || s?.face) dress(list, gear, at, turn, size, { face: special(id) ? SPECIAL.face : s?.face, team: g.teams ? tint(id) : undefined, phase: id * 2, ...more }); };
/** Its size: some are chonkier than others. */
const shape = (id, k = 1) => { const [, w, h, l] = BUILDS[hiding() ? 0 : g.ents[id].skin?.build ?? 0]; k *= g.ents[id].big ?? 1; return [0.72 * w * k * (silly(g.rules, 'flat') ? 0.14 : 1), 0.95 * h * k, 2.1 * l * k * (silly(g.rules, 'long') ? 1.9 : 1)]; };
/** The finish on somebody's cod gun: [colour, glow], or null for a plain one. Rainbow goes round slowly. */
const finishes = FINISHES.map(([, hex, glow]) => hex && [rgb(hex), glow ?? 0]);
const finish = (e) => { const n = hiding() && e?.id !== seat ? 0 : e?.skin?.gun ?? 0; return n === RAINBOW ? [[0, 1, 2].map((i) => 0.62 + 0.38 * Math.sin(clock * 0.9 + i * 2.1)), 0.3] : finishes[n]; };
const css = ([r, g, b]) => `rgb(${[r, g, b].map((v) => Math.round(v * 255)).join()})`;
const LEVELS = [['easy', 'Tiddler', 'Easy bots'], ['medium', 'Catch of the day', 'Medium bots'], ['hard', 'Deep water', 'Hard bots'], ['expert', 'Codzilla', 'Expert bots'], ['master', 'Davy Jones', 'Master bots. Good luck']];

let mode = 'menu'; // menu | lobby | play | paused | over
let net = null; // the Host or Guest of an online match
let mapId = 'flats'; // the arena picked in the menu
/** The arena a match will have: a party is always at the club. */
let field = 'landing'; // which of the assaults, by its name in lists.js
const arenaId = () => placeFor(rules.mode, rules.mode === 'landing' ? LISTS[field].of[0][1][0] : mapId);
const isAssault = (list) => LISTS[list]?.of[0][0].mode === 'landing';
/** Is it asked which side you want, before a match of this kind? Each of them keeps rules of its own. */
/** All Gilled Up, or one game type of it. */
const gilled = (list) => typeof list === 'string' && list.startsWith('gilled');
const family = (list) => ['gilled', 'small', 'lights'].find((f) => typeof list === 'string' && list.startsWith(f)); // pages with a game type to pick
const isBox = (list) => ['tackle', 'hardbox'].includes(list) || gilled(list) || family(list) === 'lights'; // those where everybody brings their own guns, which can be played by one's own rules too
const picksSide = (list) => isAssault(list) || list === 'six', ownRules = () => ['landing', 'six'].includes(rules.mode) || (isBox(own) && rules.kits === 2) || plainly(own);
/** Any other kind of match on the pages: that can be played by one's own rules too, and those are kept apart. */
const plainly = (list) => isList(list) && !picksSide(list) && !isBox(list), aloneKey = (list) => (plainly(list) ? 'cod-alone-too' : 'cod-alone'), byOwn = (list) => list !== 'any' && store(aloneKey(list)) === '1';
/** Is this a party, and not just the menu's view of the club? */
const partying = () => !!g.song;
let rules = cleanRules(); // the match settings picked in the menu
let room = null; // the host's open room: { code, close }
let seat = 0; // which cod is ours
let g = null; // the match on screen; bots play one behind the menu
const self = () => g.ents[seat];
/** Is there one life to a round, or a wave? */
const oneLife = (e = self()) => !!(g.bomb || g.wave || (six(g) && e && !e.team));
/** Beside the names of bots: a cod with an aerial. */
/** What the best in the world at Cod School is called, wherever their name is shown. */
const honours = (e) => (e?.skin?.title || (e && g && e === g.ents[seat] && !demo() && laude()) ? `<small class="laude">${HONOURS}</small>` : '');
const botMark = (e) => (e.bot && !e.zombie ? botIcon : '');
const label = (e) => (e.id === seat && mode !== 'menu' ? 'You' : g?.crowd && extra(g, e) ? 'an innocent cod' : e.name);
const safe = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // names come from other players
const input = { x: 0, z: 0, yaw: 0, pitch: 0, w: 0, deep: false, fire: false, toss: false, slap: false, grab: false, slide: false, jump: false };
let auto = touch;
let clock = 0; // seconds since load
let left = 0; // unsimulated time
let kick = 0; // gun recoil
let punch = 0; // how far a shotgun has knocked our aim up; it settles by itself
let flare = 0; // its muzzle flash, 1 to 0
let bob = 0;
let drawn = 0;
let height = null; // of the view, which glides up steps rather than jumping
let fallen = 0; // how far the view has tipped after being codded
let hummed = 0; // when a codsaber last did
let swing = 0; // how far through a slap we are, 1 to 0
let bits = []; // little cod flying about
let gory = false; // blood and pieces, or a cod that simply floats away
const gore = createGore();
const FLAKE = [0.98, 0.95, 0.87];
let lines = [];
let quality = 1;
/** How sharp and how detailed to begin with: `frame` turns it down if the device can't keep up. */
const smallish = matchMedia('(pointer: coarse)').matches; // phones and tablets: small screens, and small chips
const sharpest = () => Math.min(smallish ? 1.5 : 1.75, devicePixelRatio || 1), plainest = () => (smallish ? 0.7 : 1);
let usual = 0.016, lately = 0, turning = 0; // seconds to a picture, now and when we last turned something down, and what we are turning down: sharpness, detail, or no more
function finest() {
  [lately, turning, quality] = [0, 0, sharpest()];
  if (gfx) gfx.detail = plainest();
}
finest();

const floor = gfx?.rough(false), big = gfx?.rough(), small = gfx?.bricks(), crowd = gfx?.fine(true), aloft = gfx?.fine(true), hand = gfx?.fine(true), glass = gfx?.fine(true), faint = gfx && Object.assign(gfx.fine(true), { solid: 0.24 }), mist = gfx && Object.assign(gfx.fine(true), { solid: 0.52 }), ownGlass = gfx?.fine(true), title = gfx?.fine(true), pools = gfx?.rough(false, true), loose = gfx?.rough(false, true), turf = gfx?.rough(false, true), windowed = gfx?.panes(), war = gfx?.fine(true), outfits = gfx?.rough(true, true), roof = gfx?.rough(false);
const thinning = gfx ? [0.55, 0.25].map((solid) => Object.assign(gfx.fine(true), { solid })) : []; // the top of a plume
const waning = gfx ? Array.from({ length: 4 }, () => Object.assign(gfx.fine(true), { solid: 0 })) : []; // clouds on their way out, each fading by itself
const marked = gfx?.bed(), fume = gfx && Object.assign(gfx.fine(true), { solid: 0.88 }); // what battle leaves on walls and floors, and smoke, which one can just about see through
const scars = newScars(around, matchMedia('(pointer: coarse)').matches ? 150 : 300);
let scarred = true; // shall they be drawn?
let solid = big; // walls
const rubble = new Map(); // and what has been broken, a square at a time
const battle = createBattle();
let arena = null, mended = 0; // its cod, and how many blasts have been drawn
let built = null; // the arena the graphics chip currently holds
function build(map) {
  arena = buildArena(map);
  floor.set(arena.floor, true);
  const least = lookOf() > 1 ? 0.42 : 0.8; // so many small ones can't all be drawn in full
  solid.set([]);
  scars.clear();
  solid = least < 0.8 ? small : big;
  solid.set(arena.solid, least);
  roof.set(arena.roof, least);
  rubble.forEach((b) => b.set([]));
  arena.glass = sheets(arena.panes);
  arena.panes.forEach((p, i) => { p.i = i; });
  windowed.set(arena.glass, true);
  map.tumbled = []; slabs.length = groans.length = 0; // whole floors, the same
  map.fallen = []; // dig.js notes every brick that goes, for us to throw about
  mended = 0;
  grown = '';
  turf.set([]);
  built = map;
  gore.clear();
}

/** Catch up with the holes in the arena. */
function mend(map) {
  blacken(map);
  const n = map.digs.length - mended;
  if (n <= 0) return;
  const [x, , z, power] = n === 1 ? map.digs.at(-1) : [0, 0, 0, 50];
  mended = map.digs.length;
  scars.check(map, 0, 0, Infinity);
  const changed = arena.mend(x, z, 2.5 * power);
  floor.patch(arena.floor, changed.floor);
  solid.patch(arena.solid, changed.solid);
  roof.patch(arena.roof, changed.roof);
  takeOut(arena.panes.filter((p) => p.broken && p.i >= 0));
  for (const k of changed.heaps) { if (!rubble.has(k)) rubble.set(k, gfx.rough(false)); rubble.get(k).set(arena.heaps.get(k), lookOf() > 1 ? 0.42 : 0.8); }
  debris(map, map.digs.at(-1));
  if (n === 1) for (const p of changed.glass) smash(p, [p.at[0] - x, 0.4, p.at[2] - z]);
}
let sooted = 0, crackled = 0;
/** What is burning goes black, a little at a time, and what had burnt before we came is black already. */
function blacken(map) {
  if (!arena || built !== map || (!g.fires.length && !map.burnt?.size) || clock - sooted < 0.3) return;
  sooted = clock;
  const dark = (of, ...how) => { const now = arena.char(of, ...how); if (now?.again) { const b = map.whole.boxes[of], more = arena.mend(b.x, b.z, 0.1); for (const k of more.heaps) rubble.get(k)?.set(arena.heaps.get(k), lookOf() > 1 ? 0.42 : 0.8); } else if (now) { solid.patch(arena.solid, now.solid); roof.patch(arena.roof, now.roof); } };
  for (const f of g.fires) dark(f.of, f.x, f.y, f.z, (g.t - f.t) * CREEP - 0.8);
  for (const of of map.burnt ?? []) if (!(map.black ??= new Set()).has(of)) { map.black.add(of); dark(of, 0, 0, 0, Infinity); }
}
/** Flames along whatever is burning, sparks, and the sound of it. */
function alight(list) {
  let near = 0;
  for (const f of g.fires) {
    if (f.cut !== g.map.digs.length) { f.cut = g.map.digs.length; f.parts = g.map.boxes.filter((b) => b.of === f.of); } // what is left of it
    const many = touch ? 10 : 24;
    if (Math.hypot(f.x - lens[0], f.z - lens[2]) > 75) continue;
    for (const [n, b] of f.parts.entries()) {
      const low = b.under ?? b.base ?? groundAt(g.map, b.x, b.z), flat = b.h - low < 0.6, k = Math.max(1, Math.round(many / f.parts.length));
      for (let i = 0; i < k; i++) {
        const [u, v, w] = [0, 1, 2].map((j) => { const q = Math.sin((i * 3 + j + n * 7) * 12.9898 + f.of) * 43758.5453; return q - Math.floor(q); }), side = flat ? 0 : i % 3;
        const at = [b.x + (side === 1 ? Math.sign(u - 0.5) * (b.w + 0.05) : (u * 2 - 1) * b.w), side === 0 ? (flat && i % 2 ? low - 0.1 : b.h) : low + v * (b.h - low), b.z + (side === 2 ? Math.sign(w - 0.5) * (b.d + 0.05) : (w * 2 - 1) * b.d)];
        const fierce = blaze(f, g.t, ...at); if (fierce <= 0.02) continue;
        const lick = calm ? 1 : 0.8 + 0.35 * Math.sin(clock * (9 + u * 5) + i * 2), tall = (0.9 + v * 1.1) * fierce * lick, lean = calm ? 0 : Math.sin(clock * 5 + i) * 0.2;
        put(list, [at[0], at[1] + tall * 0.38, at[2]], [i * 2.4, HALF_PI + lean, 0], [0.42 * fierce, 0.46 * fierce, tall], i % 3 ? [1.25, 0.5, 0.06] : [1.1, 0.24, 0.03], { flash: g.rules.dark ? 0.1 : 0.04, plain: 1, wiggle: 0.5, speed: 14, phase: i });
        put(list, [at[0], at[1] + tall * 0.24, at[2]], [i * 1.7, HALF_PI - lean, 0], [0.24 * fierce, 0.27 * fierce, tall * 0.62], [1.35, 0.98, 0.3], { flash: g.rules.dark ? 0.14 : 0.08, plain: 1, wiggle: 0.5, speed: 17, phase: i });
        if (!calm && Math.random() < 0.012 * fierce) bits.push(Math.random() < 0.4 ? { x: at[0], y: at[1] + 0.5, z: at[2], vx: (Math.random() - 0.5) * 1.4, vy: 2.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 1.4, spin: i, life: 1, tint: [1, 0.65, 0.2], size: 0.1, flash: 0.6, lift: 11 } : { x: at[0], y: at[1] + 0.8, z: at[2], vx: (Math.random() - 0.5) * 0.5, vy: 1.3, vz: (Math.random() - 0.5) * 0.5, spin: i, life: 2, tint: [0.2, 0.19, 0.19], size: 0.55, clear: true, plain: -1, swell: 1.3, lift: 12.6, shape: [0.8, 0.9] });
        near = Math.max(near, fierce * (1 - Math.hypot(at[0] - lens[0], at[1] - lens[1], at[2] - lens[2]) / 26));
      }
    }
  }
  if (near > 0 && playingNow() && clock - crackled > 0.06 + Math.random() * 0.16) { crackled = clock; sound.crackle(near); }
}
let tinkled = 0;
/** Panes that are no longer whole aren't drawn as if they were. */
function takeOut(list) {
  windowed.patch(arena.glass, list.map((p) => { const at = [p.i * 24, p.i * 24 + 24]; arena.glass.fill(0, ...at); p.i = -1; return at; }));
}
/** A pane goes, away from whatever broke it. */
function smash(p, [dx, dy, dz]) {
  if (p.i >= 0) takeOut([p]);
  const d = Math.hypot(dx, dy, dz) || 1, near = Math.max(0, 1 - Math.hypot(self().x - p.at[0], self().z - p.at[2]) / 34);
  if (!near) return;
  for (let i = 0; i < 9; i++) { const u = (Math.random() - 0.5) * p.w, k = 1 + Math.random() * 3; bits.push({ x: p.at[0] + (p.along ? u : 0), y: p.at[1] + (Math.random() - 0.5) * p.h, z: p.at[2] + (p.along ? 0 : u), vx: (dx / d) * k + Math.random() - 0.5, vy: (dy / d) * k + Math.random(), vz: (dz / d) * k + Math.random() - 0.5, spin: Math.random() * TAU, life: 1.2 + Math.random(), tint: [0.8, 0.93, 0.98], size: 0.2 + Math.random() * 0.16, shape: [0.12, 0.7], plain: -1, flash: 0.15 }); }
  if (playingNow() && clock - tinkled > 0.07) { tinkled = clock; sound.pane(near * 1.2); }
}
/** Windows break when something goes through them: shots, and cod. Only to see and hear: nothing is stopped by them, so nobody else needs telling. */
function windows() {
  if (!arena?.panes.length || built !== g.map) return;
  const through = (a, b) => { for (const p of crack(arena.panes, a, b)) smash(p, [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); };
  for (const p of pellets) if (!p.cracked) { p.cracked = true; through(p.from, p.to); }
  for (const s of [...g.shots, ...g.nades]) if (!(s.wait > 0)) through([s.x - s.vx * 0.05, s.y - s.vy * 0.05, s.z - s.vz * 0.05], [s.x, s.y, s.z]);
  for (const e of g.ents) if (!e.dead && !e.off && (e.x !== e.px || e.z !== e.pz)) { const y = e.y + middle(e), k = 0.4 / (Math.hypot(e.x - e.px, e.z - e.pz) || 1); through([e.px, y, e.pz], [e.x + (e.x - e.px) * k, y, e.z + (e.z - e.pz) * k]); }
}
let grown = '';
/** Grass and small bushes round about, laid again whenever you have gone a little way or the ground has changed. */
function sprout(eye) {
  if (lookOf() < 3) return;
  const at = eye.map((v) => Math.round(v / 1.5) * 1.5), key = `${at[0]},${at[2]},${g.map.digs?.length}`;
  if (key === grown) return;
  grown = key;
  const list = [], inside = (b, x, z, r) => Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r;
  growth(list, g.map, at, (x, z) => around(g.map, x, z).some((b) => (b.under === undefined ? inside(b, x, z, 0.05) : !b.leaf && inside(b, x, z, 0))));
  turf.set(list);
}
const slabs = [], groans = []; // floors falling in one piece: { box, t, y0, to, lean, c }, and storeys that are about to
/** A storey has gone: its floors and those above drop one after another, tipping as they go, and burst when they land. */
function pancake(map, s) {
  const gone = new Set(map.tumbled.splice(0));
  for (const o of [s, ...s.above]) for (const of of o.slabs) if (gone.has(of)) { const b = map.whole.boxes[of]; slabs.push({ b, t: clock + (o.h - s.h) * 0.045 + Math.random() * 0.12, y0: (b.h + b.under) / 2, to: s.low + 0.4 + (o.h - s.h) * 0.12, lean: [(Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.7], c: arena.colorOf(of) }); }
  for (const o of [s, ...s.above]) for (const [of] of o.props) if (gone.delete(of)) { const b = map.whole.boxes[of], low = Math.max(b.under ?? b.base ?? s.low, s.low); for (let y = low, n = Math.max(1, Math.round((b.h - low) / 1.1)), i = 0; i < n; i++) slabs.push({ b, wall: (b.h - low) / n, t: clock + (o.h - s.h) * 0.045 + i * 0.05 + Math.random() * 0.1, y0: y + ((i + 0.5) * (b.h - low)) / n, to: s.low + 0.2 + i * 0.1, out: [Math.sign(b.x - s.x) * (b.w < b.d), Math.sign(b.z - s.z) * (b.d <= b.w)], lean: [(Math.random() - 0.5) * 0.3, 0.4 + Math.random() * 0.8], c: arena.colorOf(of) }); } // and the walls, a board's width at a time, outwards
  const close = Math.max(0, 1 - Math.hypot(self().x - s.x, self().z - s.z) / 60);
  if (playingNow()) { sound.collapse(close ** 1.3, s.above.length + 1); if (close > 0.2) recoil(0, 0, 0, close > 0.55 ? 'shake' : 'jolt'); }
  for (let i = 0; i < (touch ? 40 : 80); i++) { const a = i * 2.4, out = 0.9 + Math.random() * 0.3, u = 3 + Math.random() * 7; bits.push({ x: s.x + Math.sin(a) * s.w * out, y: s.low + 0.4 + Math.random() * 1.5, z: s.z + Math.cos(a) * s.d * out, vx: Math.sin(a) * u, vy: 1 + Math.random() * 3, vz: Math.cos(a) * u, spin: a, life: 1.4 + Math.random(), tint: [0.72, 0.68, 0.6], size: 0.5 + Math.random() * 0.5, plain: -1, clear: true, swell: 1.2 }); } // dust, out of every door and window
}
/** Draw the floors on their way down, and the dust that trickles from one that is about to go. */
function tumbling(list) {
  for (let i = groans.length - 1; i >= 0; i--) {
    const { s, t, wait } = groans[i];
    if (clock - t > wait) { groans.splice(i, 1); continue; }
    if (Math.random() < 0.9) for (let k = 0; k < 2; k++) bits.push({ x: s.x + (Math.random() * 2 - 1) * s.w, y: s.under - 0.05, z: s.z + (Math.random() * 2 - 1) * s.d, vx: 0, vy: -0.5, vz: 0, spin: Math.random() * TAU, life: 0.9, tint: Math.random() < 0.6 ? [0.75, 0.7, 0.62] : FLAKE, size: 0.14 + Math.random() * 0.3 });
  }
  for (let i = slabs.length - 1; i >= 0; i--) {
    const q = slabs[i], age = Math.max(0, clock - q.t), y = q.y0 - 7.5 * age * age, k = Math.min(1, age * 2);
    if (y <= q.to) {
      slabs.splice(i, 1);
      for (let n = 0; n < (q.wall ? 2 : 7); n++) bits.push({ x: q.b.x + (Math.random() * 2 - 1) * q.b.w, y: q.to + 0.2, z: q.b.z + (Math.random() * 2 - 1) * q.b.d, vx: (Math.random() - 0.5) * 7, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 7, spin: Math.random() * TAU, life: 2 + Math.random() * 2, tint: q.c, size: 0.8 + Math.random() * 0.6, shape: [0.5, 0.45], lasting: true });
      continue;
    }
    if (q.wall) { const flat = q.b.w >= q.b.d, l = flat ? q.b.w : q.b.d, far = age * age * 1.6; put(list, [q.b.x + q.out[0] * far, y, q.b.z + q.out[1] * far], [flat ? HALF_PI : 0, q.lean[0] * k, q.lean[1] * k], [0.55, q.wall * 1.35, l * 2.2], q.c, { plain: 0.97 }); continue; }
    const along = q.b.w > q.b.d, [w, l] = along ? [q.b.d, q.b.w] : [q.b.w, q.b.d];
    for (const u of [-0.5, 0.5]) { const off = u * w * 1.02, tip = q.lean[0] * k, roll = q.lean[1] * k; put(list, [q.b.x + (along ? 0 : off * Math.cos(roll)), y + off * Math.sin(roll), q.b.z + (along ? off * Math.cos(roll) : 0)], [along ? HALF_PI : 0, tip, along ? roll : -roll], [w * 1.25, 0.6, l * 2.25], q.c, { plain: 0.97 }); }
  }
}
/** Bricks on their way down: blown out from the blast, or simply dropping. */
function debris(map, [x, y, z]) {
  const s = y <= FELL && storeysOf(map)[FELL - y];
  if (s) pancake(map, s);
  const gone = map.fallen.splice(0), step = Math.max(1, gone.length / (s ? (touch ? 110 : 200) : 80)), dropped = gone.filter((b) => b[4]).length;
  for (let i = 0; i < gone.length; i += step) {
    const [bx, by, bz, of, fell] = gone[Math.floor(i)], d = Math.hypot(bx - x, by - y, bz - z) || 1, k = fell ? 0 : (3.5 + Math.random() * 6) / Math.max(0.6, d);
    bits.push({ x: bx, y: by, z: bz, vx: (bx - x) * k + Math.random() - 0.5, vy: fell ? -Math.random() : (by - y) * k + 1 + Math.random() * 3, vz: (bz - z) * k + Math.random() - 0.5, spin: Math.random() * TAU, life: 3 + Math.random() * 3, ...((lookOf() > 1 && chip(arena.base[of])) || { tint: Math.random() < 0.3 ? FLAKE : arena.colorOf(of), size: 0.75, shape: [0.5, 0.6] }), ...(s ? { life: 2.5 + Math.random() * 2.5, vx: (bx - s.x) * 0.25 + Math.random() - 0.5, vz: (bz - s.z) * 0.25 + Math.random() - 0.5 } : {}), lasting: true });
  }
  if (dropped > 9 && !s) sound.crumble(Math.max(0.15, 1 - Math.hypot(self().x - x, self().z - z) / 34));
}

// ---------- menus ----------
const PARTS = ['arms', 'cday', 'going', 'setups', 'rate', 'find', 'skin', 'pals', 'matches', 'rules', 'account', 'ladder', 'tune', 'map', 'arenas', 'mades', 'board', 'again', 'resume', 'onward', 'nav', 'shelf', 'more', 'levels', 'spy', 'try', 'every', 'reset', 'meet', 'lineup', 'elsewhere', 'lobby', 'crew', 'extras', 'row', 'feel', 'sizes', 'account-too', 'keys', 'pads', 'leave', 'back'];
/** Show the menu with the named parts. */
function showMenu(head, help, ...parts) {
  unpeek();
  viewing = false;
  asking = null;
  for (const b of $('levels').children) b.removeAttribute('aria-current');
  $('head').textContent = head;
  $('help').textContent = help;
  for (const p of PARTS) $(p).hidden = !parts.includes(p);
  $('note').textContent = '';
  $('leave').textContent = trying && !net ? 'Back to the editor' : line ? 'Stop looking' : contest && net && g && !g.winner ? 'Give up. It counts as a loss' : net ? 'Leave match' : parts.includes('board') || parts.includes('resume') ? 'Main menu' : 'Back';
  if (parts.includes('board')) $('board').innerHTML = folk(g).sort((a, b) => (g.teams ? (b.team === g.won) - (a.team === g.won) || g.teams[b.team] - g.teams[a.team] || a.team - b.team : 0) || b.score - a.score || a.lost - b.lost).map((e) => `<div class="${e.id === seat ? 'me' : ''}">${codIcon(css(tint(e.id)))}<span>${safe(label(e))}${botMark(e)}${honours(e)}</span><span>${e.score}</span></div>`).join('');
  $('menu').hidden = false;
  dressing = parts.includes('skin');
  $('turntable').hidden = !dressing;
  arming = parts.includes('arms');
  document.body.classList.toggle('dress', dressing || arming);
  document.body.classList.toggle('arming', arming);
  if (!parts.includes('lineup')) lineup = null;
  crown(null);
  document.body.classList.toggle('front', parts.includes('nav'));
  $('hud').hidden = $('touch').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
}
let arming = false; // is somebody choosing guns?
let dressing = false; // is the skin editor open?
let lineup = null; // everyone about to play, while they get ready: see muster
let champion = null; // whoever won, to show off beside the result: { skin, tint }
function crown(e) { champion = e && { skin: e.skin ?? null, tint: tint(e.id) }; document.body.classList.toggle('champ', !!e); }
/** Seven bots, to look at behind the menu. */
function watch(map = arenaId()) {
  fly = null;
  g = createGame({ level: 'easy', seed: (clock * 1000) | 0, map });
  Object.assign(g.ents[0], { bot: true, name: 'Codbert' });
}
const demo = () => mode === 'menu' || mode === 'lobby';
const goHome = (note = '') => {
  stopLine();
  contest = quickly = null;
  bank(false);
  if (trying) { trying = false; seat = 0; if (editing) return edit(); }
  mode = 'menu';
  seat = 0;
  watch();
  shelf = null;
  showMenu('Everything is a cod', '', 'nav');
  $('note').textContent = note || levelNews;
  levelNews = '';
  for (const part of [showLatest, checkVersion, seePals, showLevel, lookRanked, lookWorld, findLive]) try { part(); } catch (e) { console.error(e); } // one of them going wrong must never keep anybody from the home page
};
/** Everything about a match against bots. */
function openSolo() {
  mode = 'menu';
  showMenu('Your own rules', '', ...(SERVER ? ['find'] : []), 'map', 'tune', 'levels', 'spy', 'leave');
  showCrew(true);
}
$('solo').addEventListener('click', () => { if (ownRules() && others) { const before = others; own = ''; setRules(before); } openSolo(); });
let own = ''; // the battle whose settings are in use
const ownKey = () => (own === 'landing' ? 'cod-landing' : `cod-landing-${own}`);
let others = null; // the rules you had for other matches, while C-Day's are in use
let asking = null; // which kind of match to go into, once we know how good its bots should be
/** Before any match with bots: how good should they be? Online too, where matches of different levels are kept apart. */
function askLevel(list) {
  mode = 'menu';
  onPage = list;
  const kin = family(list), kind = list === kin && isList(store(`cod-${kin}`)) && family(store(`cod-${kin}`)) === kin ? store(`cod-${kin}`) : list;
  if (kin) fillKinds(kin); // which game type of it, online
  const landing = isAssault(list), sides = picksSide(list), side = store(sideKey(list)) ?? '0', watching = sides && side === '2', alone = watching || byOwn(list), plain = alone && plainly(list);
  if (landing) store('cod-field', field = list);
  const tackle = isBox(list);
  if (tackle && !kin) store('cod-box', list);
  if (list === 'lights' && alone && !store('cod-landing-lights') && /* the first time: somewhere that suits it */ !LISTS.lights.of[0][1].includes(mapId)) { mapId = LISTS.lights.of[0][1][0]; showMap(); if (demo() && !net) watch(); }
  if (list === 'gilled' && alone && !mapById(mapId).ghillie) { mapId = 'gilled'; showMap(); if (demo() && !net) watch(); }
  if (plain && !store(`cod-landing-${list}`) && !LISTS[list].of.some(([, maps]) => maps.includes(mapId))) { mapId = LISTS[list].of[0][1][0]; showMap(); if (demo() && !net) watch(); }
  if ((sides || tackle || plain) && (!ownRules() || own !== list)) { // each battle keeps settings of its own
    if (!ownRules()) others = rules;
    own = list;
    const rule = roomy(LISTS[list].of[0][0], mapId);
    if (rule.cods) store('cod-fitted', String(fitted = rule.cods)); // it goes with the arena until somebody picks a number
    setRules({ ...cleanRules(), ...rule, dark: rule.dark ?? +(LISTS[list].dark === 1), ...(LISTS[list].some ? { silly: someSilly(LISTS[list].some) } : {}), ...(saved(ownKey()) ? keptRules(saved(ownKey())) : {}), ...(plain ? {} : tackle ? { kits: 2, ...(rule.hard ? { hard: 1 } : {}) } : { mode: rule.mode }) });
  }
  showMenu(list === 'any' ? 'Play' : landing ? 'Assault' : list === 'lights-zombies' ? 'Lights Out: zombies' : LISTS[list].name, `${sides ? `${PLACES[list]} ` : list === 'lights' ? 'Pitch dark. You only have a light if it’s on your gun, and everyone can see it. ' : list === 'gilled' ? 'Everyone wears a ghillie suit. Stay still to stay hidden. ' : tackle ? `Pick two guns and two kinds of grenade.${list === 'hardbox' ? ' No crosshair, no aim help, less health.' : ''}` : list === 'any' ? 'Join any online match. ' :  kin === 'small' ? `${kind === list ? 'A different one each match.' : `${LISTS[kind].says}.`} ` : ''}`, ...(list !== 'any' ? ['cday'] : []), ...(alone && !sides ? ['map'] : []), ...(alone ? ['tune'] : []), 'going', 'levels', 'leave');
  viewing = watching; // nobody to wait for, and nobody to be
  $('cday-alone').hidden = watching;
  showCrew(alone && !watching);
  $('cday-field').hidden = !landing;
  $('cday-side').hidden = !sides;
  $('cday-box').hidden = !tackle || !!kin;
  ['Attack', 'Defend'].forEach((s, i) => { $('cday-side').children[i].textContent = landing ? s : ['The Six', `The ${playedRules(rules).cods - rules.squad}`][i]; });
  $('cday-squad').hidden = list !== 'six' || !alone;
  $('cday-foes').hidden = $('cday-squad').hidden;
  for (const [id, k] of [['cday-squad', 'squad'], ['cday-foes', 'foes']]) for (const b of $(id).querySelectorAll('[data-v]')) b.setAttribute('aria-checked', +b.dataset.v === rules[k]);
  $('cday-foes').children[1].textContent = `Fair: ${16 + 7 * rules.squad}`;
  $('cday-foes').lastElementChild.textContent = 64 - rules.squad;
  asking = alone ? null : kind;
  $('cday-mode').hidden = list !== kin;
  const mineIs = alone && kin && Object.keys(LISTS).find((k) => family(k) === kin && k !== kin && playingAs(k)); // by our own rules: which kind they come to, if any
  for (const b of $('cday-mode').children) { b.setAttribute('aria-checked', b.dataset.v === (alone ? mineIs : kind)); b.hidden = alone && b.dataset.v === kin; }
  const on = { 'cday-box': list, 'cday-field': list, 'cday-side': side, 'cday-alone': alone ? '1' : '0' };
  for (const [id, v] of Object.entries(on)) for (const b of $(id).children) b.setAttribute('aria-checked', b.dataset.v === v);
  for (const b of $('levels').children) b.hidden = undead(LISTS[list]?.of[0][0]) && ['expert', 'master'].includes(b.dataset.l);
  $('levels').querySelector(`[data-l=${level}]`)?.setAttribute('aria-current', 'true'); // what it was last time
  $('going').hidden = true;
  if (!alone) findGoing(kind);
}
/** Are our own rules those of this kind of match? */
const playingAs = (k) => { const [r, maps] = LISTS[k].of[0]; return rules.mode === r.mode && !!rules.hard === !!r.hard && !!mapById(mapId).ghillie === !!mapById(maps[0]).ghillie; };
$('cday-mode').addEventListener('click', (e) => {
  const v = e.target.closest('[data-v]')?.dataset.v, kin = family(v);
  if (!v) return;
  sound.change();
  if (byOwn(kin)) { // ours to change: start from what that kind is, on an arena that suits it
    const [r, maps] = LISTS[v].of[0];
    setRules({ ...cleanRules(), ...r }); store(ownKey(), JSON.stringify(toKeep(rules)));
    if (!!mapById(mapId).ghillie !== !!mapById(maps[0]).ghillie) { mapId = maps[0]; store('cod-map', mapId); showMap(); }
    if (demo() && !net) watch();
  } else store(`cod-${kin}`, v);
  askLevel(kin);
});
$('cday-box').addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v && v !== own) { sound.change(); askLevel(v); } });
for (const id of ['cday-side', 'cday-alone']) $(id).addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === undefined) return; if (id === 'cday-side') { store(sideKey(own), v); sound.change(); return askLevel(own); } store(aloneKey(onPage), v); sound.change(); askLevel(onPage); });
let onPage = ''; // the list whose page is open
for (const [id, k] of [['cday-squad', 'squad'], ['cday-foes', 'foes']]) $(id).addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === undefined) return; setRules({ ...rules, [k]: +v }); store(ownKey(), JSON.stringify(toKeep(rules))); sound.change(); askLevel(own); });
const sideKey = (list) => (list === 'six' ? 'cod-six-side' : 'cod-side');
/** People already playing this kind of match, at whatever level: they can be joined instead. */
async function findGoing(list) {
  if (!SERVER) return;
  let rooms = [];
  try { ({ rooms } = await ask('rooms')); } catch { /* then there are none to join */ }
  if (asking !== list || $('levels').hidden || touching) return;
  $('going').innerHTML = `<h2>Playing now</h2>${fullest(rooms.filter((m) => m && (list === 'any' || m.list === list))).map(joinCard).join('')}`;
  $('going').hidden = $('going').childElementCount < 2;
}
$('going').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) joinMatch(b.dataset.c); });
$('online').firstElementChild.innerHTML = codIcon('#3f7fe0');
$('solo').firstElementChild.innerHTML = codIcon('#ff9d5c');
$('makers').firstElementChild.innerHTML = codIcon('#8a6238');
$('play').firstElementChild.innerHTML = $('onward').firstElementChild.innerHTML = codIcon('#ffd76a');
// ---------- one tap to play (lists.js) ----------
let quickly = null; // what we are playing that way, on this device: { list, last }
const LOOKS = { silly: ['#f59ad0', '#a83f86', codIcon('#b6f06a')], lights: ['#6f7f9a', '#1f2836', codIcon('#ffe28a')], melee: ['#9fe3ea', '#35717d', codIcon('#cfdce8')], big: ['#b9cf7a', '#6f8540', tankIcon], quick: ['#ff9d5c', '#b85a20', codIcon('#ffd76a')], squads: ['#7ad0ff', '#2f7fae', codIcon('#3f7fe0')], zombies: ['#b9a4f0', '#6b55ad', codIcon('#6fae4a')], road: ['#a9c7b0', '#4f7a63', codIcon('#f2f6fb')], dinner: ['#ff9aa8', '#b04a5c', tankIcon], hard: ['#a8a083', '#5e5843', codIcon('#6b6a55')], bighard: ['#8f8a6c', '#4a4532', codIcon('#4d4c3a')], drop: ['#7f8fc9', '#39457d', codIcon('#c9c6a4')], bulge: ['#c9dbe6', '#6d8796', tankIcon], six: ['#8fa3a0', '#3a4c4e', codIcon('#2f3b3f')], gilled: ['#8fa45a', '#46562a', codIcon('#5c6b34')], hardbox: ['#b59a6c', '#5f4a28', codIcon('#3a3d44')], uneven: ['#e08a7a', '#8f3b30', codIcon('#3f7fe0')], haul: ['#e6b27a', '#8a5a2c', tankIcon], rally: ['#e9c46a', '#9a6a1f', tankIcon], small: ['#8fd0c0', '#2f7566', codIcon('#ffd76a')], indoors: ['#c7b8d8', '#6b5a80', codIcon('#e0b04a')], tackle: ['#e2b06a', '#8d5f24', codIcon('#3a3d44')], terloo: ['#d9c08a', '#8a6a30', codIcon('#3d4f8f')], school: ['#ffe28a', '#b9922a', codIcon('#3b5fa8')], landing: ['#a9b27c', '#4c5a3c', tankIcon], party: ['#f3a6ff', '#9a4fae', codIcon('#8f5bff')] };
const PLACES = { road: 'Six areas, and a mountain.', six: 'Fort Codworth, after dark.', landing: 'Codmandy Beach, June 1944.', drop: 'Sainte-Morue, the night before C-Day.', bulge: 'The Codennes, December 1944.' };
const FIELDS = Object.keys(LISTS).filter(isAssault);
const fillKinds = (kin) => { $('cday-mode').innerHTML = [[kin, 'Any'], ...Object.entries(LISTS).filter(([k]) => family(k) === kin && k !== kin).map(([k, l]) => [k, l.kind])].map(([k, n]) => `<button type="button" role="radio" data-v="${k}">${n}</button>`).join(''); };
$('cday-field').innerHTML = FIELDS.map((k) => `<button type="button" role="radio" data-v="${k}" style="--c:${LOOKS[k][0]}"><b>${LISTS[k].name}</b><small>${LISTS[k].says.replace(/\.? ?(64 cod, )?1944$/, '')}</small></button>`).join('');
$('cday-field').addEventListener('click', (e) => { const v = e.target.closest('[data-v]')?.dataset.v; if (v && v !== field) { sound.change(); askLevel(v); } });
/** Every battle in one: which of them, and on which side, is asked on its page. */
const row = (data, c, icon, name, says) => `<button type="button" ${data} style="--c:${c}"><i>${icon}</i><span>${name}<small>${says}</small></span></button>`;
const listCard = (k) => (k === 'assault' ? row('data-q="assault"', '#c9b98a', tankIcon, 'Assault', 'Three 1944 battles') : ((look, l) => row(`data-q="${k}"`, look[0], look[2], l.kind && family(k) ? `${l.name}: ${l.kind.toLowerCase()}` : l.name, k === 'lights-zombies' ? 'They don’t need to see you' : l.says))(LOOKS[k] ?? LOOKS[family(k)], LISTS[k]));
$('lists').innerHTML = SHELVES.map((s) => row(`data-shelf="${s.id}"`, s.of[0] === 'assault' ? '#c9b98a' : LOOKS[s.of[0]][0], s.of[0] === 'assault' ? tankIcon : LOOKS[s.of[0]][2], s.name, s.says)).join('') + row('data-shelf="more"', '#8fa1b3', codIcon('#dfe8ee'), 'More', 'Friends, own rules, arenas');
$('shelf').innerHTML = SHELVES.flatMap((s) => s.of.map((k) => listCard(k).replace('<button', `<button data-on="${s.id}"`))).join('');
let shelf = null; // which one was opened last, to go back to
function openShelf(id) {
  mode = 'menu';
  shelf = id;
  if (id === 'more') return showMenu('More ways to play', '', 'more', 'leave');
  for (const b of $('shelf').children) b.hidden = b.dataset.on !== id;
  const s = SHELVES.find((q) => q.id === id);
  showMenu(s.name, '', 'shelf', 'leave');
  $('menu').scrollTop = 0;
}
$('lists').addEventListener('click', (e) => { const b = e.target.closest('[data-shelf]'); if (b) openShelf(b.dataset.shelf); });
/** What was played last, one tap away. */
function showLatest() {
  const k = store('cod-latest');
  $('latest').hidden = !isList(k);
  if (!isList(k)) return;
  const [c, , icon] = LOOKS[k] ?? LOOKS[family(k)] ?? LOOKS.quick, { name, kind } = LISTS[k]; // one kind of All Gilled Up looks like the rest of it
  Object.assign($('latest'), { innerHTML: `<i style="--c:${c}">${icon}</i><span>${name}${kind && kind !== name ? `: ${kind.toLowerCase()}` : ''}<small>What you played last</small></span>` }).dataset.q = k;
}
$('lists-too').innerHTML = `<button type="button" id="realistic" style="--c:#5f8f8c"><i>${codIcon('#6b5c36')}</i><span>Cod Life<small>Eat. Don’t be eaten. Mostly neither</small></span></button><button type="button" id="curious" style="--c:#86b5a4"><i>${codIcon('#3b5fa8')}</i><span>Cod Life Trivia<small>Cod Life with quiz questions</small></span></button>`;
let ocean = null; // Cod Life, once somebody has looked at it: realview.js
/** trivia: with bottles on the bottom, and questions in them. */
function codLife(trivia = false) {
  ocean ??= openReal({ meant: (c) => meant(bound, c), next: another, gfx, sound, touch, calm, turning: () => feel.look / 100, home: () => { if (asksLife()) history.replaceState(null, '', location.pathname); goHome(); } });
  mode = 'real';
  $('menu').hidden = $('hud').hidden = $('touch').hidden = true;
  document.body.classList.remove('front');
  ocean.start(trivia);
}
let dealt = []; // questions for Cod Life Trivia. What has been asked counts for Cod School too, and the other way round
function another() {
  if (!dealt.length) { const asked = (saved('cod-asked') ?? []).filter?.((i) => QUESTIONS[i]) ?? []; dealt = deal(asked); store('cod-asked', JSON.stringify(asked)); }
  return dealt.pop();
}
const LIVES = { '#codlife': false, '#codlifetrivia': true }, asksLife = () => Object.hasOwn(LIVES, location.hash);
$('realistic').addEventListener('click', () => codLife());
$('curious').addEventListener('click', () => codLife(true));
addEventListener('hashchange', () => { if (location.hash === '#assault' && demo() && !net) askLevel(field); if (asksLife() && demo() && !net) codLife(LIVES[location.hash]); });
for (const id of ['play', 'latest', 'shelf']) $(id).addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) askLevel(b.dataset.q === 'assault' ? field : b.dataset.q === 'tackle' && store('cod-box') === 'hardbox' ? 'hardbox' : b.dataset.q); });
$('onward').addEventListener('click', () => quickPlay(quickly?.list ?? 'any'));
/** Into a match of this kind at once: whichever is going on the server, or a new one there, or if that can't be, one on this device. */
async function quickPlay(list, l = level) {
  sound.unlock();
  store('cod-level', level = l);
  if (isList(list)) store('cod-latest', list);
  const mine = ++attempt, last = quickly?.list === list ? quickly.last : null;
  quickly = null;
  showMenu('Finding a match…', 'Bots fill the empty places.', 'leave');
  mode = 'menu';
  const here = (why = '') => { if (mine === attempt) alongside(list, last, why); };
  const server = await serverState();
  if (mine !== attempt) return;
  if (server === 'ahead') return (await renewed(list)) || here('Cod is being updated, so this one is against bots');
  if (server !== 'yes') return here(server === 'behind' ? 'The server is updating, so this one is against bots' : ALPHA ? 'Test versions don’t use the server, so this one is against bots' : SERVER ? 'The server didn’t answer, so this one is against bots' : '');
  try {
    const link = await dial('', false, list, level);
    if (mine !== attempt) return link.close();
    sitDown(link, mine, forServer(), () => here('The server didn’t answer, so this one is against bots'));
  } catch (err) { here(err.message === 'busy' || err.message === 'spent' ? 'The server is full, so this one is against bots' : 'The server didn’t answer, so this one is against bots'); }
}
const ONWARD = 'cod-onward'; // the kind of match to go into once the page has been loaded again
/** This page is older than the server. If there is a newer one, load it and go on into the match. Only once, or it could go round and round. */
async function renewed(list) {
  try {
    if (sessionStorage.getItem(ONWARD)) { sessionStorage.removeItem(ONWARD); return false; }
    const page = await (await fetch(location.pathname, { cache: 'no-store' })).text(), latest = releaseOf(page.match(/main\.js\?v=[\w-]+/)?.[0] ?? '');
    if (!latest || !running || +latest <= +running) return false;
    sessionStorage.setItem(ONWARD, list);
    location.reload();
    return true;
  } catch { return false; }
}
/** Were we on our way into a match when the page was loaded again? */
function resumed() {
  try {
    const list = sessionStorage.getItem(ONWARD);
    if (!list) return false;
    if (list === 'any' || isList(list)) quickPlay(list).then(() => sessionStorage.removeItem(ONWARD)); else sessionStorage.removeItem(ONWARD);
    return true;
  } catch { return false; /* no storage, and so nothing to go on with */ }
}
/** The same, on this device: only bots to play with. */
function alongside(list, last, why) {
  const key = list === 'any' ? 'quick' : list, next = upNext(key, last), game = createGame({ level, seed: (Date.now() % 1e9) | 0, map: next.map, rules: next.rules, tour: true });
  net = null;
  game.ents[0].skin = skin;
  quickly = { list: key, last: next };
  enter(game, 0);
  if (why) tell(why);
}
// ---------- the first page, and the film (intro.js) ----------
const shoal = gfx && createShoal(gfx);
const intro = createIntro({ film: $('film'), video: $('film').querySelector('video'), skip: $('film-skip') }, { muted: () => !loud, volume: () => feel.sound / 100, over: () => { last = performance.now(); if (!document.body.classList.contains('loading')) $('play').focus({ preventScroll: true }); } });
/** One button before anything else, since browsers keep quiet until something is pressed. Then the film, and then the menu. */
function gate() {
  document.body.classList.add('gated'); $('gate').hidden = false;
  if (store('cod-intro') !== '1' && !calm) intro.fetch(); // after the first time, only once it is asked for
  $('dive').focus({ preventScroll: true });
}
const gated = () => document.body.classList.contains('gated');
const startCod = (film) => { document.body.classList.remove('gated'); $('gate').hidden = true; if (film) { store('cod-intro', '1'); sound.music(null); intro.play(); } };
$('dive').addEventListener('click', () => startCod(!calm));
$('film-again').addEventListener('click', () => startCod(true));
let backTo = goHome; // where Back and Done go: the lobby, or a page of the menu
$('back').addEventListener('click', () => backTo());
/** Sound, gore and so on: for this device, not the match. */
function openOptions() {
  const over = mode === 'over';
  backTo = net ? () => lobby(over) : () => goHome();
  showMenu('Settings', `${HELP()}${SERVER ? ' Cod counts visits and matches, but never who made them.' : ''}`.trim(), 'row', ...(touch ? [] : ['keys']), 'feel', 'sizes', 'pads', 'back', ...(SERVER && !net ? ['account-too'] : []));
  showKeys(true);
  sizes();
  $('menu').scrollTop = 0;
}
for (const id of ['options', 'options-too']) $(id).addEventListener('click', openOptions);
function play() {
  unpeek();
  mode = 'play';
  lineup = null; // or it would be drawn where the gun goes
  sound.unlock();
  $('menu').hidden = true;
  $('hud').hidden = false;
  $('touch').hidden = !touch;
  sideways();
  document.body.classList.toggle('watching', !!fly);
  input.x = input.z = 0;
  input.fire = input.jump = input.toss = input.slap = input.slide = false;
  keys.clear();
  if (!touch) { try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* drag to look instead */ } }
}
/** Set up the view for a match that is starting. */
// ---------- how much it is played (usage.js) ----------
const quiet = navigator.globalPrivacyControl || navigator.doNotTrack === '1'; // they would rather not be counted
const report = (say) => { if (SERVER && !quiet && !ALPHA) fetch(`${SERVER}/api/usage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(say), keepalive: true }).catch(() => {}); };
const remembered = () => { try { return JSON.parse(store('cod-visits')) ?? {}; } catch { return {}; } };
let opened = '';
/** Here again: also when the page was left open since yesterday. */
function arrive() {
  const day = dayOf(Date.now());
  if (opened === day) return;
  opened = day;
  const { say, save } = visit(remembered(), day);
  store('cod-visits', JSON.stringify(save));
  report({ ...say, touch });
}
const spell = { what: '', seconds: 0 }; // playing not yet reported
function playedFor(dt) { if ((spell.seconds += dt) >= 300) reportTime(); }
function reportTime() { if (spell.what && spell.seconds >= 5) report({ k: 'time', what: spell.what, seconds: Math.min(900, Math.round(spell.seconds)) }); spell.seconds = 0; }
function reportPlay(what) {
  reportTime();
  spell.what = what;
  arrive();
  const saved = remembered(), first = saved.played !== opened;
  if (first) store('cod-visits', JSON.stringify({ ...saved, played: opened }));
  report({ k: 'play', what, first, ...(what === 'range' ? {} : { map: g.map.id, mode: g.rules.mode }) });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { reportTime(); jot(); } else arrive(); });

function enter(game, mine, watching = false) {
  bank(false);
  g = game;
  seat = mine;
  levelNews = '';
  run = watching || game.range ? null : { game, seat: mine, tally: newTally(), fights: new Map(), from: game.t, served: !!(SERVER && net?.code && account) };
  fresh = told = false;
  dented = '';
  reportPlay(watching ? 'watch' : game.range ? 'range' : net ? 'online' : 'solo');
  fly = watching ? { at: [0, Math.min(16, g.map.size * 0.5), g.map.size * 0.95], v: [0, 0, 0], on: -1, eyes: false, speed: 14, yaw: 0, pitch: 0, gone: 0 } : null;
  Object.assign(input, { yaw: fly ? 0 : self().yaw, pitch: fly ? -0.45 : 0, w: !fly && six(g) ? self().w : 0 });
  bits = [];
  spots.length = 0;
  quills.length = holes.length = punches.length = beams.length = pinned.length = fried.length = pellets.length = 0;
  slaps.clear(); streaks.length = 0;
  blasts.length = craters.length = slivers.length = plumes.length = 0;
  scars.clear();
  noises.clear();
  gore.clear();
  lines = [];
  fallen = left = zoom = 0;
  scoped = false;
  rankNews = '';
  $('feed').textContent = '';
  pounded = 0;
  for (const id of ['shout', 'killed']) $(id).classList.remove('on'); // or the last match's news would be shown again
  for (const id of ['grab', 'armour', 'chop', 'strike', 'kit']) $(id).hidden = true; // nor anything about where we were: what is still so comes back by itself
  for (const id of ['wound', 'pinned', 'sting']) $(id).style.opacity = 0;
  cowed = dimmed = 0;
  document.body.classList.remove('tanker', 'gunner');
  shown = '';
  play();
  document.body.classList.toggle('party', partying());
  document.body.classList.remove('talk');
  $('party').hidden = true;
  if (front(g) && !fly) banner(Object.values(LISTS).find((l) => l.of[0][1][0] === g.map.id)?.name ?? g.map.name, g.map.front.words.say[self().team]);
  else if (six(g) && !fly) banner('Cod Team Six', g.map.six.say[self().team]);
  else if (hard() && !fly && !g.range) banner(codterloo() ? 'Codterloo' : 'Hard Cod', codterloo() ? pitched(g) ? 'Take the middle and hold it. One ball, then fifteen seconds to load, or the codonet' : g.flags.length ? 'Bring their cod home. One ball, then fifteen seconds to load, or the codonet' : 'One ball, then fifteen seconds to load it again. Until then, there is the codonet' : touch ? 'No aim help and no auto-fire. Hold the red button to fire, tap the purple one for your sights' : 'No crosshair. Hold the right button to look down your sights');
  const listed = net?.list || quickly?.list, odd = g.range || line || contest ? [] : listed && (six(g) || g.road) ? [] : listed ? [`${LISTS[listed].name}: ${OPTIONS[0].choices.find(([v]) => v === g.rules.mode)[1].toLowerCase()}`] : describeRules(g.rules, !partying() && !g.wave);
  if (odd.length) { for (const t of odd.length > 4 ? [...odd.slice(0, 3), `and ${odd.length - 3} more changes`] : odd) tell(t); for (const l of lines) l.until = clock + 7; }
}
/** Watching the bots: where the camera is. on: who it follows, or -1 when flying free. eyes: through their eyes, not from behind. */
let fly = null;
const COPTER = 1000; // what fly.on is while we follow somebody's cod copter: this, and who called it
const flown = () => (fly?.on >= COPTER ? g.copters.find((c) => c.by === fly.on - COPTER) : undefined);
/** Whose copter we are behind the gun of, or watching from inside. */
const inside = () => (fly ? (fly.eyes ? flown() : undefined) : gunning(g, self()) ? copterOf(g, self()) : undefined);
let level = 'medium'; // the last one picked
const against = (l) => {
  quickly = null; level = l; store('cod-level', l);
  if (joinable()) return hostNow(l);
  soloNow(l);
};
const soloNow = (l) => {
  const game = createGame({ level: l, seed: (Date.now() % 1e9) | 0, map: arenaId(), rules: seated(rules), tour: true, ...(counts(rules) && rules.mode !== 'zombies' ? { seats: 64 } : {}) }); // with room for more bots
  game.ents[0].skin = skin; enter(game, 0);
};
// ---------- how many bots, and friends ----------
/** Who may join a match by our own rules? If anybody may, it runs where they can get to it. */
const canJoin = () => !!SERVER && !ALPHA && !trying, welcome = () => (canJoin() ? { 1: 1, 2: 2 }[store('cod-friendly')] ?? 0 : 0), joinable = () => welcome() > 0; // 1: friends, 2: anybody
const people1 = () => g.ents.filter((e) => !e.off && !e.bot && !e.zombie).length;
/** The number of bots: as the match is now, or as it will be. */
const botsNow = () => (mode === 'paused' ? g.ents.filter((e) => !e.off && e.bot && !e.zombie).length : rules.bots >= 0 ? rules.bots : Math.max(0, playedRules(rules).cods - (net ? people1() : 1)));
function showCrew(on) {
  const live = mode === 'paused', code = net && matchCode();
  $('crew').hidden = !on || !(counts(rules) || live);
  if ($('crew').hidden) return;
  if (document.activeElement !== $('crew-n')) $('crew-n').value = botsNow();
  $('friendly').hidden = $('friendly-say').hidden = live || !!net || !canJoin();
  for (const b of $('friendly').querySelectorAll('button')) b.setAttribute('aria-checked', +b.dataset.w === welcome());
  $('friendly-say').textContent = ['On this device, with bots.', 'Starts at once, online. Friends can come and go.', 'Starts at once, online. Anyone can join from the front page.'][welcome()];
  $('invite').hidden = !live || !code;
}
function setCrew(n) {
  n = Math.max(0, Math.min((undead(rules) ? 8 : rules.mode === 'party' ? 12 : 64) - 1, Math.round(Number(n)) || 0));
  if (mode === 'paused') {
    if (net instanceof Host) net.setBots(n); else if (net) net.link.send({ k: 'bots', n }); else { g.rules.bots = n; crewUp(g, n, (i) => !i); }
    if (rules.mode === g.rules.mode) rules = { ...rules, bots: n }; // and next time
    $('crew-n').value = n;
  } else { setRules({ ...rules, bots: n }, setup); $('crew-n').value = n; }
}
$('crew').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  sound.change();
  if (b.dataset.d) setCrew((Number($('crew-n').value) || 0) + +b.dataset.d);
  if (b.dataset.w) { store('cod-friendly', b.dataset.w); showCrew(true); }
  if (b.id === 'invite') share();
});
$('crew-n').addEventListener('change', (e) => setCrew(e.target.value));
/** Against bots, in a match that others can join: it begins at once, and is listed for strangers only if anybody may come. */
let atOnce = null;
function hostNow(l) { atOnce = l; botLevel = l; showMenu('Opening the match…', `${welcome() === 2 ? 'Anyone' : 'Friends'} can join once it has begun. The code is in the pause menu.`, 'leave'); mode = 'menu'; $('host').click(); }
const startAtOnce = () => { if (!atOnce || !leading()) return; atOnce = null; if (!(net instanceof Host)) net.link.send({ k: 'open', open: welcome() === 2, pals: true }); $('start').click(); };
let viewing = false; // is a difficulty being picked for watching, not for playing?
$('watch').addEventListener('click', () => {
  backTo = openSolo;
  mode = 'menu';
  if (g.winner) { seat = 0; watch(); }
  showMenu('Watch the bots', 'How good should they be? You can change it while you watch: pause.', 'levels', 'back');
  viewing = true;
  markLevel();
});
// ---------- what the Six carry (arsenal.js) ----------
/** How many we have codded with gun i, and what we last put on each. */
const withGun = (i) => Number(tried()[`arm.${i}`]) || 0, chosenWraps = () => { const v = saved('cod-wraps'); return v && typeof v === 'object' ? v : {}; };
const wornBy = (i) => { const w = chosenWraps()[i]; return Number.isInteger(w) && (wrapped(w, withGun(i)) || (owner() && master)) ? w : 0; };
/** Loadouts we have kept, on this device. place: the one we took last, which is the one to change. */
const favourites = () => cleanFavourites(saved('cod-favourites')), same = (a, b) => !!a && !!b && `${a}` === `${b}`, short = (l) => ARMS[l[0]].name;
const keepIn = (n, l) => { const all = favourites(); all[n] = l; store('cod-favourites', JSON.stringify(all)); };
let place = -1, over = false; // over: the next favourite tapped is saved over, not taken
/** Carry this: from the next life, or at once if that hasn't begun. */
function carry(l) {
  lo = l;
  store('cod-loadout', JSON.stringify(lo));
  if (equip(g, self(), lo)) input.w = self().w;
  if (net && !(net instanceof Host)) net.link.send({ k: 'lo', l: lo });
}
let lo = cleanLoadout(null), tray = 0, deploy = null; // which part is open: 0 primary, 1 sidearm, 2 grenades
/** The page of guns, before a match. go: what starts it. */
function openArms(go, midway = false) {
  sound.unlock();
  deploy = go;
  lo = cleanLoadout(saved('cod-loadout'));
  const from = own, page = asking;
  showMenu('Loadout', '', 'arms', 'back');
  if (!midway) mode = 'menu';
  backTo = midway ? go : () => (from && (page || ownRules()) ? askLevel(from) : openSolo());
  playing2 = midway;
  place = favourites().findIndex((l) => same(l, lo));
  over = false;
  showArms();
}
/** The same page in the middle of a match. What is picked counts from the next life. */
function armsNow() {
  if (mode !== 'play' && mode !== 'paused') return;
  pause();
  const go = () => { if (g.range && !carries(g, self())) return toRange(true); carry(cleanLoadout(saved('cod-loadout'))); $('resume').click(); };
  openArms(go, true);
  if (g.range) backTo = () => $('resume').click(); // as you were
}
const choice = (group, now, list) => `<div class="pick parts" role="radiogroup" aria-label="${group[1]}"><b>${group[1]}</b>${list.map(([v, a, b]) => `<button type="button" role="radio" data-${group[0]}="${v}" aria-checked="${v === now}">${a}<small>${b}</small></button>`).join('')}</div>`;
/** What that gun can be loaded with. */
const loadsOf = (i) => ({ shotgun: SHOT, rocket: HEADS })[ARMS[i].kind] ?? LOADS;
function showArms() {
  const shut = (n) => playing2 && !!g.road && unlockedIn(n) > stageOf(g); // not found yet, on The Roe-d
  const tabs = `<div class="pick" role="tablist" aria-label="Part">${['Primary', 'Sidearm', 'Grenades'].map((s, i) => `<button type="button" role="tab" data-tray="${i}" aria-checked="${tray === i}" aria-selected="${tray === i}">${s}</button>`).join('')}</div>`;
  const kept = favourites(), on = kept.findIndex((l) => same(l, lo)), mine = on < 0 && kept[place] ? place : on;
  if (on >= 0 || !kept.some(Boolean)) over = false;
  const favs = `<h2>${over ? 'Save over which one?' : 'Favourites'}</h2><div class="favs${over ? ' saving' : ''}">${kept.map((l, n) => `<button type="button" data-${over ? 'over' : 'fav'}="${n}" aria-pressed="${n === on}" aria-label="${over ? `Save over favourite ${n + 1}${l ? `: ${short(l)}` : ''}` : l ? `Favourite ${n + 1}: ${short(l)}, ${ARMS[l[2]].name}` : `Save this as favourite ${n + 1}`}"${l ? '' : ' class="none"'}><b>${n + 1}</b><small>${l ? short(l) : 'Save'}</small></button>`).join('')}</div>${over ? '<div class="pick"><button type="button" data-saving="0">Cancel</button></div>' : on < 0 && kept.some(Boolean) ? `<div class="pick">${mine < 0 ? '' : `<button type="button" data-over="${mine}">Save over ${mine + 1}</button>`}<button type="button" data-saving="1">${mine < 0 ? 'Save over one' : 'Save over another'}</button></div>` : on < 0 ? '' : `<div class="pick"><button type="button" data-clear="${on}">Clear ${on + 1}</button></div>`}`;
  let body;
  if (tray === 2) body = [4, 5].map((k, n) => `<h2>${n ? 'And' : 'First'}</h2><div class="racks" role="radiogroup" aria-label="Grenade ${n + 1}">${NADES.map((q, i) => `<button type="button" role="radio" data-nade="${k}:${i}" aria-checked="${lo[k] === i}"><b>${q.name}</b><small>${q.what}, ${q.many}</small></button>`).join('')}</div><p>${NADES[lo[k]].says}</p>`).join('');
  else {
    const at = tray * 2, i = lo[at], [muzzle, optic, rail, ammo] = parts(lo[at + 1]), [okMuzzle, okOptic, okRail, okAmmo] = fits(i), loads = loadsOf(i), gun = gunWith(i, lo[at + 1]), bare = Object.fromEntries(bars(gunWith(i, 0)));
    let kind = '';
    const rack = (tray ? SIDEARM : PRIMARY).map((n) => { const a = ARMS[n], fam = familyOf(n), head = fam === kind || tray ? '' : `<i>${KINDS_OF[fam]}</i>`; kind = fam; return `${head}<button type="button" role="radio" data-gun="${n}" aria-checked="${n === i}"${shut(n) ? ' disabled' : ''}><b>${a.name}</b><small>${shut(n) ? AREAS[unlockedIn(n)].name : a.kind === 'rocket' ? `${a.spare + 1} rockets` : `${a.clip} in the clip`}</small></button>`; }).join('');
    const list = (all, ok) => ok.map((v) => [v, all[v].name, all[v].what]), some = (group, now, all, ok) => (ok.length > 1 ? choice(group, now, list(all, ok)) : ''), says = [muzzle && gun.pierce ? { ...MUZZLES[muzzle], says: 'Takes some of the kick away. Nothing makes this one quiet' } : MUZZLES[muzzle], OPTICS[optic], RAILS[rail], loads[ammo]].filter((q, k) => [muzzle, optic, rail, ammo][k]);
    body = `<p class="says"><b>${gun.name}.</b> ${actionOf(i)}. ${gun.says}</p><div class="bars">${bars(gun).map(([s, v]) => `<span>${s}</span><u><i style="width:${v}%"></i><s style="left:${bare[s]}%"></s></u>`).join('')}</div>
      <div class="racks" role="radiogroup" aria-label="Gun">${rack}</div>${some(['ammo', 'Ammunition'], ammo, loads, okAmmo)}${some(['muzzle', 'Muzzle'], muzzle, MUZZLES, okMuzzle)}${some(['optic', 'Optic'], optic, OPTICS, okOptic)}${some(['rail', 'Rail'], rail, RAILS, okRail)}${says.map((q) => `<p><b>${q.name}:</b> ${q.says}.</p>`).join('')}<h2>Skins <small>${withGun(i)} codded with it</small></h2><div class="skins" role="radiogroup" aria-label="Skin">${WRAPS.map((_, w) => { const q = wrapOf(i, w), open = wrapped(w, withGun(i)) || (owner() && master); return `<button type="button" role="radio" data-wrap="${w}" aria-checked="${lo[6 + tray] === w}" ${open ? '' : 'disabled '}style="--c:${q?.skin.body ?? '#3a3f46'};--d:${q?.skin.marks ?? '#23262b'}"><u></u>${q?.name ?? WRAPS[0].name}${open ? '' : `<small>${withGun(i)} of ${WRAPS[w].at}</small>`}</button>`; }).join('')}</div>`;
  }
  $('arms').innerHTML = `${favs}${tabs}${body}<button type="button" class="go" id="deploy">${codIcon('#2f3b3f')}<span>${playing2 ? 'Back to it' : 'Deploy'}<small>${ARMS[lo[0]].name}, ${ARMS[lo[2]].name}, ${pouchName(NADES[lo[4]]).toLowerCase()} and ${pouchName(NADES[lo[5]]).toLowerCase()}</small></span></button>`;
}
$('arms').addEventListener('click', (e) => {
  const b = e.target.closest('button'), d = b?.dataset;
  if (!b) return;
  if (b.id === 'deploy') return deploy?.();
  if (d.fav !== undefined) { // take what is there, or keep what we have
    const n = +d.fav, had = favourites()[n];
    if (had) { lo = had; store('cod-loadout', JSON.stringify(lo)); } else keepIn(n, lo);
    place = n;
  }
  if (d.saving !== undefined) over = d.saving === '1';
  if (d.over !== undefined) { keepIn(+d.over, lo); place = +d.over; over = false; }
  if (d.clear !== undefined) { keepIn(+d.clear, null); place = -1; }
  const at = tray * 2, was = parts(lo[at + 1] ?? 0), next = [...lo];
  if (d.tray !== undefined) tray = +d.tray;
  if (d.gun !== undefined) { next[at] = +d.gun; const old = loadsOf(lo[at]), now = loadsOf(+d.gun); next[at + 1] = cleanParts(+d.gun, fitOut(was[0], fits(+d.gun)[1].includes(was[1]) ? was[1] : 1, was[2], old === now ? was[3] : 0)); }
  if (d.gun !== undefined) next[6 + tray] = wornBy(+d.gun);
  if (d.wrap !== undefined) { next[6 + tray] = +d.wrap; store('cod-wraps', JSON.stringify({ ...chosenWraps(), [lo[at]]: +d.wrap })); }
  for (const [k, n] of [['muzzle', 0], ['optic', 1], ['rail', 2], ['ammo', 3]]) if (d[k] !== undefined) { was[n] = +d[k]; next[at + 1] = fitOut(...was); }
  if (d.nade !== undefined) { const [k, n] = d.nade.split(':').map(Number); if (next[9 - k] === n) next[9 - k] = next[k]; next[k] = n; } // never two of the same
  lo = cleanLoadout(next);
  store('cod-loadout', JSON.stringify(lo));
  sound.change();
  const y = $('arms').scrollTop, focus = Object.entries(d)[0];
  showArms();
  $('arms').scrollTop = y;
  if (focus) $('arms').querySelector(`[data-${focus[0]}="${focus[1]}"]`)?.focus({ preventScroll: true });
});
let playing2 = false; // is it open in the middle of a match?
let armed = null; // the match we have been given them in
/** Is the next match one to pick guns for? list: which kind, if it is one of those with one tap. */
const choosesGuns = (list) => (list ? LISTS[list]?.of[0][0].kits === 2 || (list === 'six' && (store('cod-six-side') ?? '0') === '0') : rules.mode === 'six' ? (store('cod-six-side') ?? '0') === '0' : tackled(rules));
const markLevel = () => { for (const b of $('levels').children) b.setAttribute('aria-current', b.dataset.l === level); };
/** A match between bots, with us as the camera. */
function startWatching(l) {
  level = l;
  store('cod-level', l);
  enter(createGame({ level, seed: (Date.now() % 1e9) | 0, map: arenaId(), rules, bots: Math.min(NAMES.length, rules.mode === 'party' ? 12 : 64, rules.cods), ghost: true }), 0, true);
  if (six(g)) follow(1); // straight to the Six
  tell(touch ? 'Left thumb flies where you look. Tap the arrows to follow a cod' : `${walking(bound)} flies where you look. Click to follow a cod, right-click to see through its eyes`);
  lines.at(-1).until = clock + 9;
}
/** Better or worse bots, from now on. */
function regrade(l) {
  level = l;
  store('cod-level', l);
  g.level = SKILL[l];
  play();
  tell(LEVELS.find(([id]) => id === l)[2]);
}
/** mine: with our own loadout, and not with every weapon there is. */
const toRange = (mine) => { const game = createRange((Date.now() % 1e9) | 0, mine ? cleanLoadout(saved('cod-loadout')) : null); game.ents[0].skin = skin; enter(game, 0); tell(mine ? `Shoot anything. ${touch ? 'Pause' : keyOf('loadout')} to change your loadout` : `Shoot anything. ${touch ? 'Pause' : `Press ${keyOf('loadout')}, or pause,`} to try your own loadout`); };
$('range').addEventListener('click', () => toRange(false));
$('reset').addEventListener('click', () => toRange(carries(g, self())));
$('try').addEventListener('click', () => armsNow());
$('every').addEventListener('click', () => toRange(false));
/** Follow the next cod still in the game, or the one before. */
function follow(way) {
  const on = [...folk(g).filter((e) => !e.dead || !oneLife(e)).sort((p, q) => (six(g) ? p.team - q.team : 0)), ...g.copters.map((c) => ({ id: COPTER + c.by }))], i = on.findIndex((e) => e.id === fly.on);
  if (on.length) fly.on = on[i < 0 ? (way > 0 ? 0 : on.length - 1) : (i + way + on.length) % on.length].id;
}
/** Between behind them and through their eyes. */
function swap() { if (fly.on < 0) follow(1); else fly.eyes = !fly.eyes; }
$('perch').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button');
  if (!b || mode !== 'play') return;
  e.preventDefault();
  if (!fly) return void nextMate(+b.dataset.p || 1);
  if (b.dataset.p) follow(+b.dataset.p); else swap();
});
/** Move the camera: whichever way we look, through anything. */
function soar(dt) {
  const up = +!!input.jump - +!!input.slide, going = Math.hypot(input.x, input.z) > 0.05 || up;
  if (going && fly.on >= 0) { fly.on = -1; if (fly.eyes) Object.assign(input, { yaw: fly.yaw, pitch: Math.max(-1.3, Math.min(1.3, fly.pitch)) }); }
  const [fx, fy, fz] = heading(input.yaw, input.pitch), want = [fx * input.z + Math.cos(input.yaw) * input.x, fy * input.z + up, fz * input.z - Math.sin(input.yaw) * input.x];
  const lim = g.map.size + 30;
  for (let i = 0; i < 3; i++) {
    fly.v[i] += (want[i] * fly.speed - fly.v[i]) * Math.min(1, dt * 8);
    if (fly.on < 0) fly.at[i] = Math.max(i === 1 ? 0.3 : -lim, Math.min(i === 1 ? 70 : lim, fly.at[i] + fly.v[i] * dt));
  }
  if (fly.on >= COPTER && !flown()) follow(1); // it has gone home, or been shot down
  const who = g.ents[fly.on];
  fly.gone = who?.dead && oneLife(who) ? fly.gone + dt : 0; // out for the round: on to somebody else
  if (fly.gone > 2) { fly.gone = 0; follow(1); }
}
// ---------- how far zombies have been held off, on each arena ----------
const GRADES = ['easy', 'medium', 'hard'];
let mineFar = {}, anyFar = []; // furthest waves: on this device { map: { level: wave } }, and on the server
let fresh = false; // is this match further than this device has been here?
/** The most waves beaten in a match, on this device or, signed in, on the server. It is what trophy skins are for. */
let beaten = 0;
const know = (n) => { if (n > beaten) { beaten = n; store('cod-beaten', String(n)); return true; } return false; };
/** A wave has been beaten: is there a skin for it? Changed rules don't count for these either. */
function won(n) {
  if (fly || !standard(g.rules) || g.map.doc) return null;
  const next = nextTrophy(beaten);
  know(n);
  return next && n >= next[0] ? next : null;
}
/** How far to the next one, in a few words. */
const toNext = () => { const next = nextTrophy(beaten); return g.road || !next || !standard(g.rules) || g.map.doc ? '' : `${next[1]} skin in ${next[0] - Math.max(0, g.wave.rest > 0 ? g.wave.n : g.wave.n - 1)}`; };
/** Another wave has begun. Changed rules don't count: some make it far easier. */
function gotTo(n) {
  if (fly || g.road || !standard(g.rules) || g.map.doc) return; // nor do arenas people made
  const at = (mineFar[g.map.id] ??= {}), l = GRADES[g.grade];
  if (n <= (at[l] ?? 0)) return;
  fresh ||= !!at[l];
  if (at[l] && !told) { told = true; tell(`The furthest you have been here: wave ${n}`); }
  at[l] = n;
  store('cod-waves', JSON.stringify(mineFar));
}
let told = false;
const furthest = (list) => list.reduce((a, b) => (!a || b.wave > a.wave || (b.wave === a.wave && GRADES.indexOf(b.level) > GRADES.indexOf(a.level)) ? b : a), null);
const ownFar = (map) => furthest(Object.entries(mineFar[map] ?? {}).map(([level, wave]) => ({ level, wave })));
const heldBy = ({ names, guests }) => { const rest = Math.max(0, names.length - 4) + guests; return [...names.slice(0, 4), ...(rest ? [names.length ? `${rest} more` : rest === 1 ? 'a guest' : `${rest} guests`] : [])].join(', '); };
/** Fetch the server's list, and call back when it is here. */
async function askFar(then) { try { const { records } = await ask('records'); anyFar = Array.isArray(records) ? records.filter((r) => r && GRADES.includes(r.level) && Number.isInteger(r.wave) && Array.isArray(r.names)) : []; askedFar = clock; then(); } catch { /* only ours, then */ } }
let askedFar = -99;
/** Under the arena, when zombies are picked. */
function showFar() {
  const on = rules.mode === 'zombies', own = ownFar(arenaId()), best = furthest(anyFar.filter((r) => r.map === arenaId()));
  $('far').hidden = !on;
  if (!on) return;
  $('far').textContent = `Furthest here: ${best ? `wave ${best.wave} on ${best.level}, by ${heldBy(best)}` : 'nobody online yet'}. You: ${own ? `wave ${own.wave} on ${own.level}` : 'not yet'}.${standard(rules) ? '' : ' Changed rules don’t count.'}`;
  if (SERVER && clock - askedFar > 20) { askedFar = clock; askFar(showFar); }
}
/** Every arena, on the rankings page. */
const farTable = () => `<details id="furthest"><summary>Zombies: furthest wave on each arena</summary><ol>${MAPS.map((m) => { const best = furthest(anyFar.filter((r) => r.map === m.id)), own = ownFar(m.id); return `<li><span><b>${safe(m.name)}</b><small>${best ? `${best.level} · ${safe(heldBy(best))}` : 'Nobody online yet'}${own ? ` · You: wave ${own.wave}, ${own.level}` : ''}</small></span><b>${best ? `Wave ${best.wave}` : '–'}</b></li>`; }).join('')}</ol><small>From matches on the server with the normal rules. Yours are kept on this device.</small></details>`;
// ---------- points and levels: from every match, on this device or on the server ----------
let career = { points: 0, stats: {} }; // matches this device counted for itself
let served = null; // what the server has counted for an account: { id, points, stats }
let run = null; // the match being counted: { game, seat, tally, from, served }
let levelNews = ''; // what the last match did for our level
const theirs = () => (account && served?.id === account.id ? served : null);
const allPoints = () => career.points + (theirs()?.points ?? 0);
// The owner may put on anything, to see how it looks. It is only this page that says who may wear what, so nothing is given away.
let master = true; // read when the page is ready
const owner = () => !!theirs()?.owner;
const waves = () => (owner() && master ? 100 : beaten);
const rank = () => (owner() && master ? 100 : levelOf(allPoints()).level);
/** Whether we are one of the first, who have the goggles. */
const founder = () => !!theirs()?.founder;
/** Whether we are the best in the world at Cod School just now. */
const laude = () => !!theirs()?.laude;
/** What we have won by trying things (feats.js). What was won stays won, on this device at least. */
const tried = () => together(career.stats, theirs()?.stats);
let prized = new Set();
const feats = () => { const all = wonBy(tried()); for (const w of prized) all.add(w); return all; };
const prizes = () => (owner() && master ? new Set(FEATS.map((f) => f.prize.join(':'))) : feats());
const may = (part, level = rank()) => mayUse(waves(), part, level, prizes());
/** Anything won since we last looked? Says so, and remembers it. */
function lookWraps(was) {
  const now = tried(), got = ARMS.flatMap((a, i) => WRAPS.map((q, w) => w && q.at > (Number(was[`arm.${i}`]) || 0) && q.at <= (Number(now[`arm.${i}`]) || 0) ? `${wrapOf(i, w).name} for the ${a.name}` : '')).filter(Boolean);
  if (got.length) { levelNews = [levelNews, `New skin${got.length > 1 ? 's' : ''}: ${got.slice(0, 3).join(', ')}. Put it on in Loadout.`].filter(Boolean).join(' '); sound.trophy(); }
}
function lookFeats() {
  const fresh = [...wonBy(tried())].filter((w) => !prized.has(w));
  lookLaude();
  if (founder() && !prized.has(`face:${GOGGLES}`)) fresh.push(`face:${GOGGLES}`);
  if (!fresh.length) return;
  for (const w of fresh) prized.add(w);
  store('cod-feats', JSON.stringify([...prized].filter((w) => w !== `face:${GOGGLES}` || founder())));
  const names = fresh.map((w) => w.split(':')).map(([part, i]) => rewardName([0, part, +i]).toLowerCase());
  const says = fresh.includes(`face:${GOGGLES}`) ? `You had an account early on, so you get ski goggles nobody else can have.${names.length > 1 ? ` Also new: ${names.filter((n) => n !== 'ski goggles').join(', ')}.` : ''} Put them on in your Tackle Box.` : `You won ${names.length > 1 ? names.join(', ') : `the ${names[0]}`}. Put it on in your Tackle Box.`;
  levelNews = [levelNews, says].filter(Boolean).join(' ');
  sound.trophy();
  if (['over', 'menu'].includes(mode) && !$('menu').hidden && ($('nav').hidden === false || mode === 'over')) { $('note').textContent = [rankNews, levelNews].filter(Boolean).join(' '); if (mode === 'menu') levelNews = ''; }
}
/** It comes and it goes: say so, and hang the gown up when somebody else has earned it. */
function lookLaude() {
  if (!theirs() || laude() === (store('cod-laude') === account.id)) return;
  store('cod-laude', laude() ? account.id : '');
  if (!laude() && skin?.gear === LAUDE) wear(skin);
  levelNews = [levelNews, laude() ? 'You’re top of the world at Cod School: summa cod laude! You can wear the gown in your Tackle Box until somebody passes you.' : 'Somebody has passed you at Cod School. They have the gown and title now.'].filter(Boolean).join(' ');
  if (laude()) sound.trophy();
}
const showLevel = () => { $('dress').innerHTML = `Tackle Box<small>Level ${levelOf(allPoints()).level}</small>`; };
/** Say what a match was worth. was: the points before it. */
function levelled(points, was) {
  const a = levelOf(was), b = levelOf(allPoints());
  levelNews = points ? `+${points} points. ${b.level > a.level ? `Level up! You’re level ${b.level}${b.title === a.title ? '' : `: ${b.title}`}.` : `Level ${b.level}, ${b.span - b.into} to the next.`}` : '';
  const got = points ? REWARDS.filter(([n]) => n > a.level && n <= b.level).map(rewardName) : [];
  if (got.length) levelNews += ` Unlocked: ${got.join(', ')}. Find it in your Tackle Box.`;
  if (b.level > a.level) sound.trophy();
  showLevel();
  lookFeats();
  if (mode === 'over' && !$('menu').hidden && levelNews) $('note').textContent = [rankNews, levelNews].filter(Boolean).join(' ');
}
const worth = (ended) => { const { game, tally, from, seat: at } = run, e = game.ents[at]; return reckon(tally, game.t - from, ended, !!game.winner && (game.won === null ? game.winner === e : game.won === e.team), triedIn(game)); };
function add({ facts, points }) {
  career = { points: career.points + points, stats: together(career.stats, facts) };
  store('cod-career', JSON.stringify(career));
  store('cod-pending', '');
  if (codOf(facts)) report({ k: 'cod', n: Math.min(2000, codOf(facts)) }); // the server sees only its own matches
}
/** The match is over, or we have left it. The server keeps its own count. */
function bank(ended) {
  if (!run) return;
  if (run.fights.size) report({ k: 'fights', v: VERSION, map: run.game.map.id, list: [...run.fights].map(([k, n]) => [k, Math.min(100, n)]).slice(0, 80) }); // which weapon won, and how far off: against bots only
  const was = allPoints(), done = worth(ended), mine = !run.served && run.game.t - run.from >= 5;
  run = null;
  if (!mine) return;
  if (trying && done.facts['on.made']) done.facts['made.own'] = 1; // an arena of our own, from the editor
  const had = tried();
  add(done);
  levelled(done.points, was);
  lookWraps(had);
  if (mode === 'over' && !$('menu').hidden && levelNews) $('note').textContent = [rankNews, levelNews].filter(Boolean).join(' ');
}
/** A phone may close the page without another word, so note how it stands. It is added next time. */
const jot = () => { if (run && !run.served && run.game.t - run.from >= 5) store('cod-pending', JSON.stringify(worth(false))); };
/** Ask the server how much it has counted. */
async function askServed() { // also finds out whether we own the game
  if (!account || !SERVER) return;
  const { id } = account;
  try { const { earned, stats, owner, founder, laude } = await ask('stats', null, account.token); if (account?.id !== id) return; served = { id, points: Number(earned) || 0, stats: together(stats), owner: owner === true, founder: founder === true, laude: laude === true }; store('cod-served', JSON.stringify(served)); lookFeats(); know(Math.min(100, served.stats['best.wave'] ?? 0)); showLevel(); } catch { /* what we knew will do */ }
}
const pounds = (cod) => `${Math.round((Number(cod) || 0) * POUNDS).toLocaleString('en')} lb`;
/** Rows of what somebody has done. */
const rowsOf = (list) => `<dl>${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function deeds(stats) {
  const n = (k) => Number(stats[k]) || 0, hours = n('seconds') / 3600, big = (v) => Math.round(v).toLocaleString('en');
  const guns = LABELS.map(([k, ...hows]) => [k, hows.reduce((t, h) => t + n(`with.${h}`), 0)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, big(v)]);
  const main = [['Cod cooked', pounds(codOf(stats))], ['Matches', big(n('matches'))], ['Wins', big(n('wins'))], ['Cod codded', big(n('kills.people') + n('kills.bots') + n('kills.zombies'))], ['Times codded', big(n('deaths'))], ['Best streak', n('best.streak')], ['Time played', hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} h`]];
  const rest = [['People codded', big(n('kills.people'))], ['Bots codded', big(n('kills.bots'))], ['Zombies codded', big(n('kills.zombies'))], ['Waves beaten', big(n('waves'))], ['Furthest wave', n('best.wave')], ['Coddayums', n('coddayums')], ['Cod captured', n('captures')], ['Bombs planted', n('plants')], ['Bombs defused', n('defuses')]];
  return { main, rest, guns };
}
let allDeeds = false; // is the full list open?
/** Our level and what we have done, at the top of Tackle Box. */
function levelCard() {
  const p = allPoints(), { level, title, into, span } = levelOf(p), { main, rest, guns } = deeds(together(career.stats, theirs()?.stats));
  return `<section id="level"><div><b aria-hidden="true">${level}</b><span><strong>Level ${level}: ${title}</strong><progress max="${span}" value="${into}"></progress><small>${p.toLocaleString('en')} points · ${(span - into).toLocaleString('en')} to level ${level + 1}</small></span></div><details${allDeeds ? ' open' : ''}><summary>My stats</summary>${rowsOf(main)}${rowsOf(rest)}${guns.length ? `<small>Codded with</small>${rowsOf(guns)}` : ''}<small>From every match on this device${theirs() ? ', and all your matches on the server' : SERVER && !account ? '. Sign in, and matches on the server count on your other devices too' : ''}.</small></details></section>`;
}
/** Who won, in words. */
const verdict = () => (g.road && g.winner ? (g.winner.zombie ? `You got as far as ${AREAS[g.road.at].name}` : 'You’re at the top!') : six(g) && g.winner ? (g.won ? 'Cod Team Six is no more' : 'Cod Team Six got away') : g.wave ? `${fresh ? 'New record! ' : ''}You got to wave ${g.wave.n}` : g.won !== null ? `${TEAMS[g.won].name} win${!fly && self().team === g.won ? '. That’s you!' : ''}` : g.winner.id === seat ? 'You are the top cod!' : `${g.winner.name} is the top cod`);
const triumph = () => !!fly || (g.road ? !g.winner.zombie : g.wave ? !!fresh : g.won !== null ? self().team === g.won : g.winner.id === seat);
const FLYING = () => (touch ? 'Left thumb flies, right thumb looks. The arrows follow a cod, and its name switches to its eyes.' : `${walking(bound)} flies where you look, ${keyOf('jump')} and ${keyOf('slide')} go up and down, the wheel sets the speed. E and Q follow a cod, R sees through its eyes.`);
const HELP = () => (touch ? 'Left thumb swims, right thumb aims. Push the left one halfway to move quietly.' : '');
$('levels').innerHTML = LEVELS.map(([id, name, sub], i) => `<button class="go" data-l="${id}">${codIcon(css(TINTS[[4, 5, 1, 3, 2][i]]))}<span>${name}<small>${sub}</small></span></button>`).join('');
$('levels').addEventListener('click', (e) => { const b = e.target.closest('.go'); if (!b) return; const l = b.dataset.l, q = asking; if (mode !== 'paused' && !viewing && choosesGuns(q)) openArms(() => (q ? quickPlay(q, l) : against(l))); else if (mode === 'paused' && fly) regrade(l); else if (viewing) startWatching(l); else if (asking) quickPlay(asking, l); else against(l); });
$('resume').addEventListener('click', play);
function pause() {
  if (mode !== 'play') return;
  mode = 'paused';
  sideways();
  showMenu(net ? 'The match goes on' : 'Paused', line ? 'Practice is paused. We’re still looking for a match.' : contest ? `Ranked ${RANKED[contest.kind].name.toLowerCase()}. ${HELP()}` : matchCode() ? `Match code ${matchCode()}` : fly ? FLYING() : HELP(), 'resume', ...(line && !line.found ? ['elsewhere'] : []), ...(g.range ? ['try', ...(carries(g, self()) ? ['every'] : []), 'reset'] : []), ...(fly ? ['levels'] : []), 'leave', 'row', ...(touch || fly ? [] : ['keys']), 'feel', 'sizes');
  showKeys(false);
  showCrew(counts(g.rules) && !fly && !g.range && !line && !contest && !trying && !quickly && (!net || (leading() && !net.list)));
  sizes();
  if (line) sayElsewhere(g.map.id);
  if (fly) markLevel();
}
$('pause').addEventListener('click', pause);
// ---------- sideways ----------
/** A match is played sideways on anything one holds. Cod Life and the menus are for either way up. */
const upright = () => touch && mode === 'play' && innerHeight > innerWidth;
$('turn').querySelector('i').innerHTML = codIcon('#f4c761');
/** Ask for it, where a page may: in full screen on Android. Everybody else turns it themselves, and until then a match against bots waits. */
function sideways() {
  $('turn').hidden = !upright();
  if (upright()) letGo();
  if (touch && mode === 'play' && filled()) screen.orientation?.lock?.('landscape').catch(() => {});
}
addEventListener('resize', sideways);
$('turn-menu').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.hidden(); } });
for (const t of ['touchend', 'click', 'keydown']) document.addEventListener(t, () => (demo() && tuneful ? sound.unlock : sound.wake)(), { capture: true, passive: true }); // browsers only allow the menu music after a tap
const flip = (id, name, get, set) => $(id).addEventListener('click', () => {
  set(!get());
  $(id).setAttribute('aria-checked', get());
  $(id).textContent = `${name}: ${get() ? 'on' : 'off'}`;
});
flip('auto', 'Auto-fire', () => auto, (v) => { auto = v; });
let loud = true;
flip('mute', 'Sound', () => loud, (v) => { loud = v; sound.mute(!v); });
let tuneful = 'dive'; // the menu song, or none
let named = true; // team mates' names over their heads
let warring = true; // the guns beyond the walls, their flak, and what they shoot at
flip('flak', 'Sky battle and flak', () => warring, (v) => { warring = v; store('cod-flak', v ? '' : 'off'); });
flip('scars', 'Bullet holes and scars', () => scarred, (v) => { scarred = v; if (!v) scars.clear(); store('cod-scars', v ? '' : 'off'); });
let high = false; // the fire button at the top right, for an index finger
flip('finger', 'Fire at the top right, with a finger', () => high, (v) => { high = v; store('cod-finger', v ? 'on' : ''); document.body.classList.toggle('high', v); });
$('finger').hidden = !touch;
flip('mates', 'Team mates’ names', () => named, (v) => { named = v; store('cod-mates', v ? '' : 'off'); });
const TUNES = [['dive', 'Dive'], ['old', 'original'], ['', 'off']];
function setTune(name) { tuneful = name; store('cod-music', { dive: '', '': 'off' }[name] ?? name); $('music').textContent = `Menu music: ${TUNES.find(([n]) => n === name)[1]}`; }
$('music').addEventListener('click', () => { setTune(TUNES[(TUNES.findIndex(([n]) => n === tuneful) + 1) % TUNES.length][0]); sound.music(demo() ? tuneful : null); });
$('auto').textContent = `Auto-fire: ${auto ? 'on' : 'off'}`;
$('auto').setAttribute('aria-checked', auto);

// ---------- version ----------
// The deploy adds ?v=NUMBER-COMMIT to every script's address, so this is what really loaded.
const releaseOf = (address) => /[?&]v=(\d+)-/.exec(address)?.[1];
const running = releaseOf(import.meta.url);
$('version').textContent = ALPHA ? `alpha ${ALPHA} (${/v=\d+-(\w+)/.exec(import.meta.url)?.[1] ?? 'dev'})` : running ? `v${running}` : 'dev';
let checked = -1e9;
/** Is there a newer one? If so the corner says so, and a tap loads it. */
async function checkVersion() {
  if (!running || Date.now() - checked < 60e3) return;
  checked = Date.now();
  try {
    const page = await (await fetch(location.pathname, { cache: 'no-store' })).text();
    const latest = releaseOf(page.match(/main\.js\?v=[\w-]+/)?.[0] ?? '');
    if (!latest || +latest <= +running) return;
    $('version').textContent = `v${running}. Tap for v${latest}`;
    $('version').classList.add('old');
  } catch { /* offline: look again later */ }
}
$('version').addEventListener('click', () => { if ($('version').classList.contains('old')) location.reload(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && demo()) checkVersion(); });

// ---------- full screen ----------
const page = document.documentElement;
const filled = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
const fill = page.requestFullscreen ?? page.webkitRequestFullscreen; // missing on iPhones
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const showFull = () => { $('full').textContent = `Full screen${fill ? `: ${filled() ? 'on' : 'off'}` : ''}`; $('full').setAttribute('aria-pressed', filled()); };
$('full').hidden = installed; // opened from the Home Screen, it is already
$('full').addEventListener('click', async () => {
  if (!fill) return explainFull();
  try {
    if (filled()) return void await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
    await Promise.race([fill.call(page), new Promise((r) => setTimeout(r, 600))]);
  } catch { /* checked next */ }
  if (!filled()) explainFull(); // some browsers have the button's function, but it does nothing
});
/** iPhones only let a page fill the screen when it is opened from the Home Screen. */
function explainFull() {
  const from = mode;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  showMenu('Full screen', '', 'account');
  $('account').innerHTML = `<p>${apple ? 'iPhones only allow this from the Home Screen:' : 'This browser won’t fill the screen by itself. Try the Home Screen:'}</p><ol class="steps">${(apple ? ['Tap the <b>Share</b> button, the square with an arrow. It may be inside a <b>•••</b> menu.', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open <b>Cod</b> from your Home Screen. The bars are gone.'] : ['Open your browser’s menu.', 'Choose <b>Add to Home screen</b> or <b>Install app</b>.', 'Open <b>Cod</b> from there.']).map((t) => `<li>${t}</li>`).join('')}</ol><button type="button" class="big" id="full-ok">OK</button>`;
  $('full-ok').onclick = () => { if (from === 'paused') { mode = 'play'; pause(); } else openOptions(); };
}
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { showFull(); sideways(); });
showFull();

// ---------- online ----------
const store = (k, v) => { try { if (ALPHA) { if (v === undefined) return localStorage.getItem(`alpha:${k}`) ?? localStorage.getItem(k); k = `alpha:${k}`; } if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; };
// ---------- sizes ----------
// `reach` is the thumb controls, `text` the menus and what is written on the screen. 0 is automatic: bigger on a tablet.
const tablet = () => touch && Math.min(innerWidth, innerHeight) >= 600;
const chosen = (k) => { const n = Number(store(`cod-size-${k}`)); return n >= 0.7 && n <= 2 ? n : 0; };
const size = { reach: chosen('reach'), text: chosen('text') };
const most = { reach: () => Math.min(2, innerWidth / 324, innerHeight / 240), text: () => Math.min(2, innerWidth / 300) }; // any bigger and they run into each other
const wanted = (k) => Math.max(0.7, Math.min(most[k](), size[k] || (tablet() ? { reach: 1.4, text: 1.25 }[k] : 1)));
let reach = 1, peeking = 0;
function sizes() {
  reach = touch ? wanted('reach') : Math.min(wanted('text'), innerWidth / 360);
  const { style } = document.body;
  style.setProperty('--reach', reach);
  style.setProperty('--text', wanted('text'));
  style.setProperty('--read', Math.min(wanted('text'), Math.max(1, innerWidth / 360))); // the score has to clear the pause button
  if ($('sizes').hidden && $('sizes').firstChild) return;
  $('sizes').innerHTML = `${[['reach', 'Controls'], ['text', 'Text and menus']].slice(touch ? 0 : 1).map(([k, name]) => `<div><span>${name}</span><button data-k="${k}" data-d="-1" aria-label="${name}: smaller"${wanted(k) < 0.75 ? ' disabled' : ''}>−</button><output>${Math.round(wanted(k) * 100)}%</output><button data-k="${k}" data-d="1" aria-label="${name}: bigger"${wanted(k) > most[k]() - 0.05 ? ' disabled' : ''}>+</button></div>`).join('')}<button id="auto-size" aria-pressed="${!size.reach && !size.text}">${size.reach || size.text ? 'Back to automatic sizes' : `Automatic for a ${tablet() ? 'tablet' : touch ? 'phone' : 'computer'}`}</button>`;
}
/** Show the controls behind the menu for a moment, to see how big they are now. */
function peek() {
  clearTimeout(peeking);
  document.body.classList.add('peek');
  $('touch').hidden = false;
  peeking = setTimeout(unpeek, 1500);
}
function unpeek() { if (!document.body.classList.contains('peek')) return; clearTimeout(peeking); document.body.classList.remove('peek'); $('touch').hidden = $('hud').hidden || !touch; }
$('sizes').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { k, d } = b.dataset;
  if (k) size[k] = Math.max(0.7, Math.min(2, Math.round(wanted(k) * 10 + +d) / 10)); else size.reach = size.text = 0;
  for (const n of ['reach', 'text']) store(`cod-size-${n}`, size[n] ? String(size[n]) : '');
  sizes();
  if (touch && k !== 'text') peek();
});
addEventListener('resize', sizes);
sizes();

$('name').value = store('cod-name') || ['Codbert', 'Codabel', 'Codwick', 'Codson', 'Codalina'][Math.floor(Math.random() * 5)];
const myName = () => { const n = cleanName($('name').value); store('cod-name', n); return n; };
const WHY = { idle: 'You sat still for a whole match, so your place went to somebody else.', offline: 'Couldn’t reach the matchmaking service. Check your connection and try again.', nobody: 'No answer from that match. Check the code, and ask the host to have Cod open on screen, then try again.', blocked: 'The host answered, but your two networks wouldn’t connect. Try switching one phone between Wi-Fi and mobile data, or turning off any VPN.', full: 'That match is full.', version: 'You and the host have different versions. Compare the numbers in the corner of the screen: whoever has the lower one needs to refresh.', busy: 'The server is full of matches just now. Try again in a few minutes.', spent: 'The server has reached this month’s limit.', closed: 'The host ended the match.', lost: 'Lost the connection to the host.' };
// ---------- rankings ----------
const saved = (k) => { try { return JSON.parse(store(k)); } catch { return null; } };

// ---------- controllers (pad.js) ----------
let onPad = false; // was a controller the last thing used?
let padding = cleanPad(saved('cod-pad')), learning = null; // which action is waiting for a button
let steer = null, wasDown = {}, wasButtons = [], padId = '', stepped = 0, seenPad = false, pushed = false, paged = '', pagedAt = 0; // pushed: the stick was. paged: which part of the menu we are in, and since when
const keepPad = (some) => { padding = cleanPad(some); store('cod-pad', JSON.stringify(padding)); showPads(); };
const usePad = (on) => { if (onPad === on) return; onPad = on; document.body.classList.toggle('padded', on); };
for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, (e) => { if (e.isTrusted) usePad(false); }, { capture: true, passive: true });
/** The one in use: whichever was touched last, or the first there is. */
function findPad() {
  let all;
  try { all = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected && p.buttons.length > 5); } catch { return null; } // not allowed, in some frames
  return all.find((p) => p.buttons.some((b) => b.pressed)) ?? all.find((p) => p.id === padId) ?? all[0] ?? null;
}
function rumble(strong, weak, ms) {
  if (!onPad || !padding.rumble) return;
  try { findPad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* it can't */ }
}
/** Every frame: what the controller is up to, here or in the menu. */
function controller(dt) {
  const pad = findPad();
  if (!!pad !== seenPad || (pad && pad.id !== padId)) {
    const lost = !pad && onPad;
    seenPad = !!pad; padId = pad?.id ?? '';
    if (lost) { usePad(false); letGo(); if (mode === 'play') pause(); if (mode === 'real') ocean.rest(); } // it has gone to sleep, or its battery has
    showPads();
  }
  if (!pad) { steer = null; return; }
  const read = readPad(pad), now = wants(read, padding), fresh = read.buttons.map((b, i) => b && !wasButtons[i]), pressed = Object.fromEntries(Object.entries(now.down).map(([k, v]) => [k, v && !wasDown[k]]));
  wasButtons = read.buttons;
  if (learning) { // the next button is the one
    const n = fresh.indexOf(true);
    wasDown = now.down;
    if (n >= 0) { const id = learning; learning = null; sound.pick(); keepPad(bind(padding, id, n)); wasDown = Object.fromEntries(ACTIONS.map(([k]) => [k, true])); }
    return;
  }
  if (fresh.some(Boolean) || Math.hypot(...now.move, ...now.look) > 0.3) usePad(true);
  const was = wasDown;
  wasDown = now.down;
  if (!onPad) { if (steer) letGo(); steer = null; return; }
  if (mode === 'real') { if (ocean.waiting) return browse($('real'), now, fresh, dt); return ocean.steer({ x: now.move[0], z: now.move[1], look: now.look, dart: now.down.fire || now.down.jump || now.down.slide, rest: pressed.pause }, dt, padding.speed / 100); }
  if (mode !== 'play') { steer = null; if (mode === 'paused' && pressed.pause) return play(); return browse($('menu'), now, fresh, dt); }
  if (pressed.pause) { letGo(); return pause(); }
  if (trip) { if (fresh.some(Boolean)) skipTour(); return; }
  if (study && !study.done && !$('quiz').hidden) { steer = null; return browse($('quiz'), now, fresh, dt); }
  steer = { ...now, pressed, let: Object.fromEntries(Object.keys(was).map((k) => [k, was[k] && !now.down[k]])) };
}
/** Nothing is held any more. */
function letGo() { Object.assign(input, { fire: false, deep: false, jump: false, slide: false, x: 0, z: 0 }); if (g && aims()) scoped = false; }
/** What the controller holds and presses, in a match. */
function hold(dt) {
  const { move, look: [lx, ly], down, pressed, let: up } = steer, me = self();
  if (pointing) { // the artillery's cross goes about the map with either stick
    lay([mark2[0] + (move[0] + lx) * dt * 0.55, mark2[1] - (move[1] + ly) * dt * 0.55]);
    if (pressed.fire || pressed.jump) fireThere(); else if (pressed.sights || pressed.slide || pressed.strike) point();
    return;
  }
  if (Math.hypot(...move) > 0 || pushed) [input.x, input.z] = move;
  pushed = Math.hypot(...move) > 0;
  look(lx * 3.5 * dt * (padding.speed / 100), -ly * 2.4 * dt * (padding.speed / 100), 1);
  if (!fly && watched() && (pressed.next || pressed.fire || pressed.prev)) return nextMate(pressed.prev ? -1 : 1);
  if (fly) { input.jump = down.jump; input.slide = down.slide; if (pressed.next || pressed.fire) follow(1); if (pressed.prev) follow(-1); if (pressed.use || pressed.sights) swap(); return; }
  if (picksKit() && !six(g) && !(me.dead && g.sectors.length && !front(g)) && (pressed.next || pressed.prev)) return suit((classOf(me) + (pressed.next ? 1 : CLASSES.length - 1)) % CLASSES.length);
  if (me.dead && g.sectors.length && (pressed.next || pressed.prev)) { const all = [-1, ...g.sectors.map((s, i) => (s.own === me.team ? i : -2)).filter((i) => i >= 0)], n = all.indexOf(me.want ?? -1); return choose(all[(n + (pressed.next ? 1 : all.length - 1)) % all.length]); }
  const eye = sighting() || ((me.w === 8 || (aims(me) && !slapping(g, me))) && !me.tank && !me.ride && !gunning(g, me));
  if (eye) { const want = down.sights && !me.dead; if (want !== scoped) { scoped = want; sound.change(); } input.deep = scoped; if (pressed.fire) input.fire = true; if (up.fire) input.fire = false; }
  else {
    if (pressed.sights && me.tank && !me.dead) input.load = true; else if (pressed.sights && other(g, me.w)) Object.assign(input, { fire: true, deep: true });
    if (pressed.fire) Object.assign(input, { fire: true, deep: false });
    if ((up.fire && !down.sights) || (up.sights && !down.fire)) Object.assign(input, { fire: false, deep: false });
  }
  input.jump ||= down.jump; input.slide ||= down.slide;
  if (up.jump) input.jump = false;
  if (up.slide) input.slide = false;
  if (pressed.toss) { if (me.tank) input.load = true; else input.toss = true; }
  if (pressed.slap) input.slap = true;
  if (pressed.call) input.call = true;
  if (pressed.strike) point();
  if (pressed.blast) input.blast = true;
  if (pressed.torch) input.torch = true;
  if (pressed.use) { if (me.tank || me.ride || me.aboard || boardable(g, me) || offered(g, me)) input.grab = true; else input.refill = true; }
  if (pressed.next || pressed.prev) { const n = WEAPONS.length; for (let i = 1; i < n; i++) { const w = (input.w + (pressed.next ? i : n - i)) % n; if (usable(g, me, w)) { take(w); break; } } }
}
const REACHED = 'button:not([disabled]),a[href],select,input:not([type=hidden])';
/** Going about a menu: the D-pad or left stick to move, the bottom button to press, the right one to go back. Left and right change what is a slider or a list. */
function browse(box, now, fresh, dt) {
  const way = fresh[15] ? [1, 0] : fresh[14] ? [-1, 0] : fresh[13] ? [0, 1] : fresh[12] ? [0, -1] : null, [x, z] = now.move, far = Math.hypot(x, z) > 0.6;
  if (box === $('menu')) box.scrollTop -= now.look[1] * 900 * dt;
  let go = way;
  if (!far) stepped = 0; else if ((stepped -= dt) <= 0) { stepped = stepped < -0.5 || !stepped ? 0.35 : 0.16; go ??= Math.abs(x) > Math.abs(z) ? [Math.sign(x), 0] : [0, -Math.sign(z)]; }
  const all = [...box.querySelectorAll(REACHED)].filter((e) => e.checkVisibility?.() ?? e.offsetParent), at = document.activeElement, i = all.indexOf(at), here = `${box.id} ${mode} ${$('head').textContent}`;
  if (paged !== here) [paged, pagedAt] = [here, clock];
  if (i < 0 && !go && all.length) { (all.find((e) => e.matches('#resume,#play,#onward,#real-on,#back')) ?? all[0]).focus({ preventScroll: true }); return; }
  if (clock - pagedAt < 0.4) return; // whatever was being pressed when it came up isn't for it
  if (go) {
    if (go[0] && i >= 0 && at.matches('select')) { const n = at.selectedIndex + go[0]; if (at.options[n]) { at.selectedIndex = n; at.dispatchEvent(new Event('change', { bubbles: true })); } return; }
    if (go[0] && i >= 0 && at.matches('input[type=range]')) { at[go[0] > 0 ? 'stepUp' : 'stepDown'](); for (const t of ['input', 'change']) at.dispatchEvent(new Event(t, { bubbles: true })); return; }
    const boxes = all.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }), first = all.findIndex((e) => e.matches('#resume,#play,#onward,#real-on')), n = i < 0 ? Math.max(0, first) : nextBox(boxes, i, go);
    all[n]?.focus({ preventScroll: true }); all[n]?.scrollIntoView({ block: 'nearest' });
    if (n !== i) sound.change();
  }
  if (fresh[0]) { sound.wake(); if (i >= 0 && !at.matches('select,input:not([type=checkbox],[type=radio])')) at.click(); }
  if (fresh[1]) { if (mode === 'paused') return play(); (['back', 'leave'].map($).find((e) => !e.hidden && e.offsetParent && !(mode === 'over' || net)))?.click(); }
}
let bound = cleanKeys(saved('cod-keys')), learningKey = null; // which keys have been changed, and what is waiting for one
/** What to press for something, in words or as a little key. */
const keyOf = (id) => nameOn(bound, id), kbd = (id) => (touch ? '' : `<kbd>${safe(keyOf(id))}</kbd> `);
function showKeys(open = $('keys').firstElementChild?.open) {
  $('keys').innerHTML = `<details${open ? ' open' : ''}><summary>Keys and mouse</summary><p>Click one, then press the key you want. Middle and side mouse buttons work too.</p>
    <div class="binds">${KEYS.map(([id, name]) => `<div><span>${name}</span><button type="button" data-key="${id}"${learningKey === id ? ' class="wait"' : ''}>${learningKey === id ? 'Press a key…' : safe(namesOn(bound, id))}</button></div>`).join('')}
    ${[['Aim', 'Mouse'], ['Fire', 'Left click'], ['Sights, or other fire', 'Right click'], ['Change gun', '1 to 0, or wheel'], ['Pause', 'Esc']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <button type="button" class="alt" data-keys-reset>Reset keys</button></details>`;
}
function learnKey(code) {
  if (code === 'Escape') learningKey = null; else {
    if (!free(code)) { $('note').textContent = 'That key can’t be changed. Try another.'; return; }
    $('note').textContent = '';
    bound = bindKey(bound, learningKey, code); learningKey = null; keys.clear();
    store('cod-keys', JSON.stringify(bound)); sound.pick();
  }
  showKeys(true);
}
$('keys').addEventListener('click', (e) => {
  const id = e.target.closest('[data-key]')?.dataset.key;
  if (id) { learningKey = learningKey === id ? null : id; showKeys(true); }
  if (e.target.closest('[data-keys-reset]')) { bound = {}; learningKey = null; keys.clear(); store('cod-keys', '{}'); showKeys(true); }
});
addEventListener('keydown', (e) => { if (!learningKey || $('keys').hidden) { learningKey = null; return; } e.preventDefault(); e.stopImmediatePropagation(); learnKey(e.code); }, true);
function showPads() {
  const box = $('pads');
  if (!box.childElementCount) box.innerHTML = '<h2>Controller</h2><p></p><div id="pad-list" class="binds"></div>';
  box.querySelector('p').textContent = !('getGamepads' in navigator) ? 'This browser can’t use controllers.' : seenPad ? 'Press a button here, then the one you want on the controller.' : 'Connect one by Bluetooth or cable, then press any button on it. Xbox, PlayStation and most others work.';
  $('pad-list').innerHTML = `${ACTIONS.map(([id, name]) => `<div><span>${name}</span><button type="button" data-bind="${id}">${learning === id ? 'Press a button…' : buttonName(padding.on[id], padId)}</button></div>`).join('')}
    ${[['speed', 'Look speed', 20, 300, 5], ['dead', 'Dead zone in the sticks', 4, 40, 1]].map(([k, name, lo, hi, by]) => `<label><span>${name}</span><output>${padding[k]}%</output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${by}" value="${padding[k]}"></label>`).join('')}
    ${[['flip', 'Up and down swapped'], ['swap', 'Left and right sticks swapped'], ['rumble', 'Rumble']].map(([k, name]) => `<button type="button" role="switch" aria-checked="${padding[k]}" data-flip="${k}">${name}: ${padding[k] ? 'on' : 'off'}</button>`).join('')}
    <button type="button" data-reset>Put it all back</button>`;
}
$('pads').addEventListener('click', (e) => {
  const { bind: id, flip: k, reset } = e.target.dataset;
  if (id) { learning = learning === id || !seenPad ? null : id; const from = id; showPads(); $('pads').querySelector(`[data-bind=${from}]`)?.focus(); }
  if (k) { keepPad({ ...padding, [k]: !padding[k] }); $('pads').querySelector(`[data-flip=${k}]`)?.focus(); }
  if (reset !== undefined) { learning = null; keepPad(null); $('pads').querySelector('[data-reset]')?.focus(); }
});
$('pads').addEventListener('input', (e) => { const { k } = e.target.dataset; if (!k) return; padding = cleanPad({ ...padding, [k]: Number(e.target.value) }); store('cod-pad', JSON.stringify(padding)); e.target.previousElementSibling.textContent = `${padding[k]}%`; });
addEventListener('keydown', (e) => { if (learning && e.code === 'Escape') { learning = null; showPads(); } });
showPads();

// ---------- how fast you look about, and how loud it is ----------
// Percent of what is normal, on this device. [name, least, most, step]
const FEELS = { look: ['Look speed', 20, 300, 5], scope: ['Look speed, zoomed in', 20, 300, 5], sound: ['Volume', 0, 100, 5], song: ['Menu music volume', 0, 100, 5] };
const felt = saved('cod-feel'), feel = Object.fromEntries(Object.entries(FEELS).map(([k, [, least, most]]) => [k, Number.isFinite(felt?.[k]) ? Math.max(least, Math.min(most, felt[k])) : 100]));
$('feel').innerHTML = Object.entries(FEELS).map(([k, [name, least, most, by]]) => `<label><span>${name}</span><output>${feel[k]}%</output><input type="range" data-k="${k}" min="${least}" max="${most}" step="${by}" value="${feel[k]}"></label>`).join('');
sound.volume(feel.sound / 100, feel.song / 100);
$('feel').addEventListener('input', (e) => {
  const { k } = e.target.dataset;
  feel[k] = Number(e.target.value);
  e.target.previousElementSibling.textContent = `${feel[k]}%`;
  sound.volume(feel.sound / 100, feel.song / 100);
});
$('feel').addEventListener('change', (e) => { store('cod-feel', JSON.stringify(feel)); if (e.target.dataset.k === 'sound') sound.change(); }); // to hear how loud that is

let ranks = cleanBoard(saved('cod-ranks'), cleanName);
const myId = isId(store('cod-id')) ? store('cod-id') : newId();
store('cod-id', myId);
let rankNews = ''; // what the last match did for you
function ranked(board, change) {
  ranks = mergeBoards(ranks, board);
  store('cod-ranks', JSON.stringify(ranks));
  const n = change?.[myId];
  if (n === undefined) return;
  rankNews = `Your ranking: ${ranks[myId].rating} (${n < 0 ? '−' : '+'}${Math.abs(n)}), ${titleOf(ranks[myId].rating)}.`;
  if (!$('lobby').hidden) $('note').textContent = rankNews;
}
const ladder = (list, mine, foot) => { $('ladder').innerHTML = `${list.length ? `<ol>${list.map((r) => `<li class="${r.id === mine ? 'me' : ''}"><span><b>${safe(r.name)}</b><small>${titleOf(r.rating)} · ${r.wins} of ${r.games} won</small></span><b>${r.rating}</b></li>`).join('')}</ol>` : '<p>Nobody yet. Play a match online with a friend and you will both appear here.</p>'}<small>${foot} Beating someone ranked above you counts for more.</small>`; };
const LABELS = [['Cod gun', 'shot'], ['Railcod', 'rail', 'deep'], ['Codbow', 'bow'], ['Rockets', 'rocket', 'lob'], ['Shotgun', 'shell', 'both'], ['Plates', 'plate'], ['Microwave', 'zap'], ['Flash Freezer', 'shatter'], ['Minigun', 'mini'], ['Silenced SMG', 'smg'], ['Sniper', 'snipe'], ['Chainsaw', 'saw'], ['Codsket', 'musket', 'codonet'], ['Cod copter', 'copter'], ['Artillery', 'salvo'], ['Grenades', 'nade', 'sticky'], ['Barrels', 'keg'], ['Slaps', 'slap']];
/** Your points and what you have done, above the rankings. Only you are shown them. */
function statsCard({ points, stats, owner }) {
  const { main, rest, guns } = deeds(stats);
  return `<section id="mine">${owner ? '<a class="alt" href="usage.html">How much Cod is played</a>' : ''}<b>${Number(points) || 0} points</b><small>From online matches on the server, while you’re signed in. Your level, in your Tackle Box, counts the rest as well.</small>${rowsOf([...main, ...rest])}${guns.length ? `<small>Codded with</small>${rowsOf(guns)}` : ''}</section>`;
}
// The world leaderboard: a podium on the first page, and the whole of it on its own.
let world = null, worldAt = -Infinity; // { today, ever, top, of, me }, as last heard
const cook = (r) => r && typeof r.name === 'string' && Number.isFinite(r.cod);
const cookedBy = () => codOf(together(career.stats, theirs()?.stats)); // us, in every match we know of
const MEDALS = ['#ffc72e', '#cfd8e0', '#d9843a'];
function showWorld() {
  if (!world) return;
  $('podium').innerHTML = world.top.slice(0, 3).map((r, i) => `<li class="${r.id === account?.id ? 'me' : ''}">${codIcon(MEDALS[i])}<b>${safe(r.name)}</b><small>${pounds(r.cod)}</small></li>`).join('');
  $('cooked').innerHTML = `<b>${pounds(world.today)}</b> of cod cooked today${world.me ? ` · you’re <b>#${+world.me.place}</b>` : ''}`;
}
async function lookWorld() {
  if (!SERVER || Date.now() - worldAt < 15e3) return showWorld();
  worldAt = Date.now();
  try { const w = await ask('world', null, account?.token); if (!Array.isArray(w.top)) return; world = { today: +w.today || 0, ever: +w.ever || 0, of: +w.of || 0, top: w.top.filter(cook), me: Number.isInteger(w.me?.place) ? w.me : null }; store('cod-world', JSON.stringify(world)); showWorld(); } catch { /* the last we heard will do */ }
}
const worldCard = () => `<section id="heap"><dl>${[['Cooked today', world?.today], ['Cooked ever', world?.ever], ['Cooked by you', cookedBy()]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v === undefined ? '…' : pounds(v)}</dd></div>`).join('')}</dl>
  <h2>Most cod cooked</h2>${world?.top.length ? `<ol>${world.top.map((r) => `<li class="${r.id === account?.id ? 'me' : ''}"><span><b>${safe(r.name)}</b></span><b>${pounds(r.cod)}</b></li>`).join('')}</ol>${world.me && world.me.place > world.top.length ? `<p>You’re #${+world.me.place} of ${world.of}, with ${pounds(world.me.cod)}.</p>` : ''}` : '<p>Nobody yet. Cod somebody online and you’re top.</p>'}<small>A cod is about ${POUNDS} lb. The list is online matches with an account; the totals up there count every match.</small></section>`;
$('rankings').addEventListener('click', async () => {
  mode = 'menu';
  showMenu(SERVER ? 'World leaderboard' : 'Rankings', '', 'ladder', 'leave');
  $('menu').scrollTop = 0;
  const here = () => { $('ladder').innerHTML = ''; ladder(standings(ranks), myId, 'Kept on this device and swapped with everyone you play.'); };
  if (!SERVER) { here(); return $('ladder').insertAdjacentHTML('beforeend', farTable()); }
  $('ladder').innerHTML = worldCard();
  worldAt = -Infinity;
  const [, own, boards, casual] = await Promise.all([lookWorld(), account ? ask('stats', null, account.token).catch(() => null) : null, ask('ranked').catch(() => null), ask('ranks').catch(() => null), askFar(() => {})]);
  if (own && account) { served = { id: account.id, points: Number(own.earned) || 0, stats: together(own.stats), owner: own.owner === true, founder: own.founder === true, laude: own.laude === true }; store('cod-served', JSON.stringify(served)); }
  if ($('ladder').hidden) return; // they have gone elsewhere
  if (casual) ladder(casual.ranks, account?.id, 'Everyone with an account. Matches between two or more of them count.'); else { here(); $('note').textContent = 'The server didn’t answer, so these are the ones saved on this device.'; }
  $('ladder').insertAdjacentHTML('afterbegin', '<h2>Casual matches</h2>');
  if (boards) { ladderData = boards; $('ladder').insertAdjacentHTML('afterbegin', `<section id="tops">${topsCard()}</section>`); }
  $('ladder').insertAdjacentHTML('afterbegin', worldCard());
  $('ladder').insertAdjacentHTML('beforeend', farTable());
  $('ladder').insertAdjacentHTML('beforeend', own ? statsCard(own) : account ? '' : '<small>Create an account, under Play with friends, to be on the lists, collect points and keep your stats.</small>');
});
// ---------- ranked ----------
// One tap: practise at once, on this device, with the ranked rules, while the server looks for somebody to play.
let kind = Object.hasOwn(RANKED, store('cod-kind') ?? '') ? store('cod-kind') : 'any';
let line = null; // we are looking: { kind, since, link, n, trouble, found }
let contest = null; // the ranked match we have been called to: { kind, who, result }
let spar = Math.max(0, Math.min(LEVELS.length - 1, Number(store('cod-spar') ?? 1) || 0)); // how good the bots to practise with are. It follows how we do
let lookedAt = -99;
const rankedName = (k) => RANKED[k].name.toLowerCase();
function showKind() { for (const b of $('kind').children) b.setAttribute('aria-checked', b.dataset.k === kind); }
$('kind').addEventListener('click', (e) => { const { k } = e.target.dataset; if (!k) return; kind = k; store('cod-kind', k); showKind(); });
$('ranked').firstElementChild.innerHTML = codIcon('#d8452a');
$('rank').hidden = !SERVER;
$('ranked').addEventListener('click', () => seek(kind));
$('again').addEventListener('click', () => { const old = net; net = null; attempt++; contest = null; old?.close(); seek(kind); });
$('queue').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (line && !line.found) { stopLine(); goHome('Stopped looking.'); } });
/** On the way in: is anybody about? */
async function lookRanked() {
  if (!SERVER || Date.now() - lookedAt < 20e3) return;
  lookedAt = Date.now();
  try { const { waiting, people } = await ask('ranked'); $('ranked-say').textContent = waiting > 0 ? `${+waiting} waiting for a match now` : people > 0 ? `${+people} playing now. Practise until you’re matched` : 'Practise with bots until you’re matched'; } catch { /* it says enough */ }
}
function stopLine() { const l = line; line = null; l?.link?.close(); $('queue').hidden = true; }
/** The arena to practise on, until we stop looking: one we picked, or null for a different one each time. */
let wished = null;
const strictOf = (l) => (l.kind === 'any' ? 'duel' : l.kind);
const sayElsewhere = (id) => { $('elsewhere').textContent = `Arena: ${mapById(id).name}. Change it`; };
/** Pick where to practise, from the arenas this kind of match is played on. */
$('elsewhere').addEventListener('click', () => {
  if (!line || line.found) return;
  const was = mode, here = g.map.id, again = lineup?.again, k = strictOf(line);
  backTo = was === 'paused' ? () => { mode = 'play'; pause(); } : again ?? (() => practise());
  showMenu('Where to practise', `The arenas for ranked ${{ dm: 'deathmatches', duel: 'duels', school: 'Cod School' }[k]}. We’re still looking for a match.`, 'arenas', 'back');
  wanting.length = 0;
  const box = $('arenas');
  box.innerHTML = `<button type="button" data-p="" aria-current="${!wished}"><b>A different one each time</b><small>In a shuffled order</small></button><div>${RANKED[k].maps.map((id) => `<button type="button" data-p="${id}" aria-current="${wished === id}"><b>${mapById(id).name}</b><small>${id === here ? 'You’re on it now' : ''}</small></button>`).join('')}</div>`;
  for (const b of box.querySelectorAll(':scope>div [data-p]')) b.prepend(pictured(b.dataset.p, false));
  $('menu').scrollTop = 0;
});
/** Every ranked arena once, in a shuffled order that outlives the page, before any comes round again. */
function nextMap(k, maps) {
  let left = (saved(`cod-deck-${k}`) ?? []).filter?.((id) => maps.includes(id)) ?? [];
  const last = store(`cod-last-${k}`);
  if (!left.length) { left = [...maps]; for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } if (left[0] === last) left.push(left.shift()); }
  const id = left.shift();
  store(`cod-deck-${k}`, JSON.stringify(left));
  store(`cod-last-${k}`, id);
  return id;
}
/** A match against bots with the ranked rules. */
function practise(note = '') {
  const k = strictOf(line), { rules: strict, maps } = RANKED[k];
  const game = createGame({ level: LEVELS[spar][0], seed: (Date.now() % 1e9) | 0, map: maps.includes(wished) ? wished : nextMap(k, maps), rules: strict, bots: k === 'duel' ? 1 : 5 });
  game.ents[0].skin = skin;
  mode = 'menu';
  seat = 0;
  watch(game.map.id);
  const { level } = levelOf(allPoints());
  muster({ kind: k, map: game.map.id, note, cods: game.ents.map((e, i) => ({ name: i ? e.name : account?.name ?? myName(), skin: e.skin, tint: TINTS[i % TINTS.length], me: !i, level: i ? 0 : level, rating: i ? `Bot, ${LEVELS[spar][0]}` : '', ready: !!i })), go: () => enter(game, 0) });
}
/** Who is about to play, side by side, so that everyone can see everyone. It starts when all are ready. go: what the button does. */
function muster(how) {
  const { kind: k, map, cods, note = '', until = 0, go } = how, practice = !!line;
  const said = !!until && !!lineup?.until && lineup.said; // for this very match we may have pressed it already
  showMenu(RANKED[k].name, `${mapById(map).name}. ${RANKED[k].says}`, 'lineup', ...(practice ? ['elsewhere'] : []), 'leave');
  if (practice) sayElsewhere(map);
  lineup = { cods, until, go, note, said, again: () => muster(how) };
  if (!line) $('leave').textContent = 'Leave';
  $('lineup').style.setProperty('--n', cods.length > 6 ? Math.ceil(cods.length / 2) : cods.length);
  $('lineup').innerHTML = `<ol class="${cods.length > 6 ? 'many' : cods.length > 2 ? '' : 'two'}">${cods.map((c) => `<li class="${c.me ? 'me ' : ''}${c.ready ? 'set' : ''}"><i class="stage"></i><b>${safe(c.name)}${c.me ? ' (you)' : ''}</b>${c.skin?.title || (c.me && laude()) ? `<small class="laude">${HONOURS}</small>` : ''}<small>${c.level ? `Level ${c.level}, ${titleAt(c.level)}` : ''}${c.level && c.rating ? '<br>' : ''}${c.rating}</small><span>${c.ready ? 'Ready' : 'Getting ready…'}</span></li>`).join('')}</ol><button type="button" class="big" id="ready"${said ? ' disabled' : ''}>${said ? 'Waiting for the others…' : 'Ready'}</button>`;
  $('note').textContent = note;
  if (!said) $('ready').focus({ preventScroll: true });
}
$('lineup').addEventListener('click', (e) => {
  if (e.target.id !== 'ready' || !lineup || lineup.said) return;
  lineup.said = true;
  sound.unlock();
  Object.assign(e.target, { disabled: true, textContent: 'Waiting for the others…' });
  lineup.go();
});
/** A practice match is over: the bots get better or worse with us, and on with the next. */
function rest() {
  const won = g.winner?.id === seat;
  spar = Math.max(0, Math.min(LEVELS.length - 1, spar + (won ? 1 : -1)));
  store('cod-spar', String(spar));
  if (line.found) return;
  practise(`${won ? 'You won.' : 'Lost that one.'} Next: ${LEVELS[spar][2].split('.')[0].toLowerCase()}`);
}
function seek(k) {
  if (!SERVER) return;
  if (!account) { afterSignIn = () => seek(k); accountForm('new'); $('note').textContent = 'Ranked needs an account, to keep your rating. A name and a password will do.'; return; }
  stopLine();
  attempt++;
  contest = null;
  sound.unlock();
  wished = null;
  const me = line = { kind: k, since: clock, link: null, n: 1, trouble: '', found: false };
  practise();
  wait(me);
}
/** Stand in line, and if the server goes away, come back to it. */
async function wait(me) {
  const again = (trouble) => { if (line !== me || me.found) return; me.trouble = trouble; me.link = null; setTimeout(() => { if (line === me && !me.found && !me.link) wait(me); }, 6000); };
  const server = await serverState();
  if (line !== me) return;
  if (server === 'ahead') { me.trouble = OLD_PAGE; checked = -1e9; checkVersion(); return; }
  if (server !== 'yes') return again(server === 'behind' ? 'The server is updating' : 'The server isn’t answering');
  try {
    const link = await dial('', true);
    if (line !== me) return link.close();
    Object.assign(me, { link, trouble: '' });
    link.onMessage((m) => {
      if (line !== me) return;
      if (m.k === 'waiting' && Number.isInteger(m.n)) me.n = m.n;
      if (m.k === 'no') { me.over = true; me.trouble = m.why === 'signin' ? 'Sign in again to play ranked' : m.why === 'version' ? OLD_PAGE : 'The server is full'; }
      if (m.k === 'found' && RANKED[m.kind] && typeof m.code === 'string') called(me, m);
    });
    link.onClose(() => { if (me.over) me.link = null; else again('Lost the server'); });
    link.send({ k: 'seek', v: VERSION, token: account?.token, kind: me.kind, touch });
  } catch { again('The server isn’t answering'); }
}
/** Somebody to play. */
function called(me, { code, kind: k }) {
  me.found = true;
  if (document.hidden) { stopLine(); goHome('A match came up while you were away.'); return; } // they will look for somebody else
  sound.horn(true);
  shown = '';
  if (mode !== 'play') { $('elsewhere').hidden = true; $('note').textContent = 'Match found!'; }
  if (mode === 'play') banner('Match found!', `Ranked ${rankedName(k)}. Here we go`);
  setTimeout(() => {
    if (line !== me) return;
    stopLine();
    joinContest(code, k);
  }, 2000);
}
async function joinContest(code, k) {
  bank(false);
  contest = { kind: k, who: [], result: null };
  const mine = ++attempt;
  mode = 'lobby';
  showMenu('Match found', 'Waiting for everyone to arrive…');
  try {
    const link = await dial(code);
    if (mine !== attempt) return link.close();
    sitDown(link, mine, forServer());
  } catch { if (mine === attempt) { contest = null; seek(kind); tell('That match fell through. Looking again'); } }
}
/** What the server says about the match we are in. */
function contestNews(m) {
  if (!contest) return;
  if (m.k === 'meet' && Array.isArray(m.who) && net) {
    const ready = Array.isArray(m.ready) ? m.ready : [], cods = m.who.filter((p) => Number.isInteger(p?.seat) && Number.isFinite(p.rating) && net.g.ents[p.seat]).map((p) => { const e = net.g.ents[p.seat]; return { name: e.name, skin: e.skin, tint: TINTS[p.seat % TINTS.length], me: p.seat === net.seat, level: Number.isInteger(p.level) ? p.level : 1, rating: `Rated ${Math.round(p.rating)}, ${titleOf(p.rating)}${p.games ? '' : ', first match'}${p.touch ? ', on a phone' : ''}`, ready: ready.includes(p.seat) }; });
    muster({ kind: contest.kind, map: mapById(m.map).id, cods, until: clock + (Number.isFinite(m.left) ? m.left : 30), go: () => net?.link.send({ k: 'ready' }) });
    if (cods.every((c) => !c.ready) && !lineup.said) navigator.vibrate?.(200);
    return;
  }
  if (m.k === 'off' && m.why === 'slow') { const old = net; net = null; attempt++; contest = null; old?.close(); return goHome('You weren’t ready in time, so the match went ahead without you. It didn’t count.'); }
  if (m.k === 'off') { const old = net; net = null; attempt++; contest = null; old?.close(); seek(kind); return tell('They didn’t turn up. Looking again'); }
  if (m.k === 'versus' && Array.isArray(m.who)) {
    contest.who = m.who.filter((p) => Number.isInteger(p?.seat) && Number.isFinite(p.rating));
    const others = contest.who.filter((p) => p.seat !== seat), one = others[0];
    banner(RANKED[contest.kind].name, contest.kind === 'duel' && one ? `You against ${g.ents[one.seat]?.name}, rated ${Math.round(one.rating)}${one.touch ? ', on a phone' : ''}. ${RANKED.duel.says}` : `${contest.who.length} of you. ${RANKED[contest.kind].says}`);
  }
  if (m.k === 'rated' && [m.rating, m.change, m.games].every(Number.isInteger)) { contest.result = m; if (mode === 'over' && !$('again').hidden) contestOver(); }
}
function contestOver() {
  const won = g.winner?.id === seat, r = contest.result;
  showMenu(won ? 'You win!' : verdict(), '', 'board', 'again', 'leave');
  if (g.winner) crown(g.winner);
  $('leave').textContent = 'Main menu';
  $('help').innerHTML = r ? `<span id="gains">${r.rating}</span><br>${r.change < 0 ? '−' : '+'}${Math.abs(r.change)} in ranked ${rankedName(contest.kind)}, ${touch ? 'phones' : 'mice'}${r.games <= 10 ? `. It changes quickly in your first ten (${r.games} so far)` : ''}` : 'Working out the ratings…';
  $('note').textContent = levelNews;
}
/** The line at the top while we look. */
function hudLine() {
  const q = $('queue');
  q.hidden = !line || mode !== 'play';
  if (q.hidden) return;
  q.classList.toggle('found', line.found);
  const s = Math.floor(clock - line.since), what = line.kind === 'any' ? 'a ranked match' : `a ranked ${rankedName(line.kind)}`;
  const html = line.found ? 'Match found!' : `${line.trouble ? safe(line.trouble) : `Looking for ${what} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}<small>Practising with ${LEVELS[spar][2].split('.')[0].toLowerCase()}${line.n > 1 ? ` · ${line.n - 1} other${line.n > 2 ? 's' : ''} waiting` : ''} · ${touch ? 'tap' : 'pause'} to stop</small>`;
  if (html !== q.dataset.was) q.innerHTML = q.dataset.was = html;
}
// The ladders: one for each kind of match, for phones and for mice.
let ladderData = null, tab0 = { kind: 'duel', on: touch ? 'phone' : 'mouse' };
const topsCard = () => {
  const list = ladderData[tab0.kind]?.[tab0.on] ?? [], tab = (name, now, all) => `<div class="pick" role="radiogroup" aria-label="Which ladder">${all.map(([v, n]) => `<button type="button" role="radio" data-${name}="${v}" aria-checked="${v === now}">${n}</button>`).join('')}</div>`;
  return `<h2>Ranked</h2><div class="tabs">${tab('kind', tab0.kind, Object.entries(RANKED).map(([k, v]) => [k, v.name]))}${tab('on', tab0.on, [['phone', 'Phones'], ['mouse', 'Mice']])}</div>${list.length ? `<ol>${list.map((r) => `<li class="${r.id === account?.id ? 'me' : ''}"><span><b>${safe(r.name)}</b>${tab0.kind === 'school' && r.id === ladderData.laude?.id ? `<small class="laude">${HONOURS}</small>` : ''}<small>${+r.wins} of ${+r.games} won${r.games < 10 ? ' · new' : ''}</small></span><b>${+r.rating}</b></li>`).join('')}</ol>` : '<p>Nobody yet. One ranked match and you’re on it.</p>'}<small>Phones get help with aiming, so they have a ladder of their own. Leaving a ranked match is losing it.${tab0.kind === 'school' ? ` The best in the world, on either ladder, is ${HONOURS} and wears the gown. That takes three matches.` : ''}</small>`;
};
$('ladder').addEventListener('click', (e) => { const { kind: k, on } = e.target.dataset; if (!k && !on) return; Object.assign(tab0, k ? { kind: k } : { on }); $('tops').innerHTML = topsCard(); });
showKind();

let botLevel = 'medium';
let attempt = 0; // so an abandoned connection can't come back to life

function meet(code = '') {
  mode = 'menu';
  $('code').value = code;
  showMenu(code ? 'Join the match' : 'Play with friends', SERVER && !code ? 'Up to 64 people. Pick an open match, or use a code.' : `Up to ${SERVER ? '64' : 'eight'} people. Everyone needs the same code.`, 'meet', 'leave');
  showAccount();
  $('matches').hidden = !SERVER || !!code;
  if (!code) findMatches();
}
function leave(note = '') {
  attempt++;
  atOnce = null;
  const old = net;
  room?.close();
  goHome(note);
  net = room = null;
  $('leave').textContent = 'Back';
  old?.close();
}
const soon = () => `${planned ? `Next: ${planned}. ` : ''}It starts by itself in a few seconds.`;
function lobby(board = false) {
  mode = board ? 'over' : 'lobby';
  if (net.list) { // nobody hosts these
    showMenu(board && g.winner ? verdict() : LISTS[net.list].name, soon(), ...(board ? ['board'] : []), 'extras', 'leave');
    $('note').textContent = [rankNews, levelNews].filter(Boolean).join(' ');
    return;
  }
  const hosting = leading();
  const { winner } = g;
  showMenu(board && winner ? verdict() : hosting ? 'Your match' : 'You’re in', hosting ? net instanceof Host ? 'Keep Cod open on screen while friends join.' : 'Share the code. You can start whenever you like.' : planned && !hosting ? `Host picked: ${planned}` : 'Waiting for the host to start.', ...(board ? ['board'] : []), 'lobby', 'extras', 'leave');
  $('ticket').hidden = $('set').hidden = !hosting;
  $('map').hidden = $('tune').hidden = !hosting;
  $('find').hidden = !hosting || !SERVER;
  if (board) showRate(net?.setup ?? (net ? null : setup ?? made));
  showCrew(hosting);
  $('mycode').textContent = matchCode();
  $('open').hidden = !hosting || !net.code;
  $('open').textContent = `Listed for anyone to join: ${net.open === false ? 'off' : 'on'}`;
  $('open').setAttribute('aria-checked', net.open !== false);
  $('start').textContent = board ? 'Play again' : 'Start';
  $('bots').innerHTML = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['expert', 'Expert'], ['master', 'Master'], ['', 'No bots']].map(([v, n]) => `<button role="radio" data-b="${v}" aria-checked="${v === botLevel}">${n}</button>`).join('');
  people();
  $('note').textContent = [rankNews, levelNews].filter(Boolean).join(' ');
}
let planned = ''; // what the host is setting up, for guests to read
let sided = false; // is it a team match?
function people() {
  if (!net?.g) return;
  const hosting = leading();
  if (hosting) sided = !['solo', 'party', 'zombies', 'road', 'school', ...ALONE].includes(rules.mode);
  $('who').innerHTML = net.g.ents.filter((e) => !e.off && !e.bot).map((e) => {
    const inside = `${codIcon(css(sided ? TEAMS[e.team].tints[0] : e.skin ? rgb(e.skin.body) : TINTS[e.id]))}${safe(e.name)}${e.id === net.seat ? ' (you)' : ''}`;
    return sided && (hosting || e.id === net.seat) ? `<button type="button" data-s="${e.id}" aria-label="${safe(e.name)}, ${TEAMS[e.team].name}. Change sides">${inside} ⇄</button>` : `<span>${inside}</span>`;
  }).join('') + (sided ? '<small>Tap a name to change sides. Bots even up the teams.</small>' : '');
}
/** Are we in charge of this match? */
const leading = () => net instanceof Host || (!!net && net.boss >= 0 && net.boss === net.seat);
const matchCode = () => room?.code || net?.code || '';
/** Tell the match what we are setting up. */
const plan = () => { bring(); if (net instanceof Host) net.plan(rules, arenaId()); else if (leading()) net.link.send({ k: 'plan', rules, map: arenaId() }); };
const busy = (on, note = '') => { for (const b of [$('host'), $('join').querySelector('button')]) b.disabled = on; $('note').textContent = note; };

$('test').addEventListener('click', async () => {
  $('test').disabled = true;
  $('note').textContent = 'Checking your connection…';
  try {
    const f = await checkNetwork();
    const say = (ok) => (ok ? 'yes' : 'no');
    $('note').textContent = `Matchmaking: ${say(f.service)}. Direct route: ${say(f.direct)}. Relay: ${say(f.relay)}. ${!f.service ? WHY.offline : f.relay ? 'You should be able to play with anyone.' : f.direct ? 'You can play with most people, but some pairs of networks won’t connect.' : 'This network blocks online play. Try mobile data or other Wi-Fi.'}`;
  } catch { $('note').textContent = 'This browser can’t connect to other players.'; }
  $('test').disabled = false;
});
$('online').addEventListener('click', () => meet());
$('leave').addEventListener('click', () => (shelf && !$('levels').hidden && mode === 'menu' && !net ? openShelf(shelf) : leave()));
/** Take a seat in a match, through whichever kind of link. me: who we are, for the rankings. */
function sitDown(link, mine, me, otherwise = null) { // otherwise: what to do if we never get in
  let inside = false;
  const guest = new Guest(link, me.name, {
    joined: (playing) => { inside = true; net = guest; busy(false); if (contest) return; if (playing) enter(guest.g, guest.seat); else { lobby(); plan(); startAtOnce(); } },
    go: () => enter(guest.g, guest.seat),
    who: () => {
      people();
      shown = '';
      if (net === guest && ['lobby', 'over'].includes(mode) && !$('menu').hidden && !$('lobby').hidden && ($('set').hidden === leading() || $('open').getAttribute('aria-checked') !== String(net.open !== false))) lobby(mode === 'over'); // the one in charge has left, and it is us now
    },
    ranked: (board, change) => (SERVER && guest.code ? rated(board, change) : ranked(board, change)),
    earned: (n, total) => { if (!account) return; const was = allPoints(); served = { ...(theirs() ?? { id: account.id, stats: {} }), points: Math.max(total, theirs()?.points ?? 0) }; levelled(n, was); askServed(); },
    plan: (r, m) => { planned = `${OPTIONS[0].choices.find(([v]) => v === r.mode)[1]}, ${mapById(m).name}`; sided = !['solo', 'party', 'zombies', 'road', 'school', ...ALONE].includes(r.mode); people(); if (net?.list) { if (['lobby', 'over'].includes(mode)) $('help').textContent = soon(); } else if (mode === 'lobby' && !leading()) $('help').textContent = `Host picked: ${planned}`; },
    contest: (m) => { if (net === guest || contest) contestNews(m); },
    gone: (why) => { if (!inside && otherwise) return otherwise(); if (mine === attempt && contest && g?.winner && mode === 'over') { net = null; $('leave').textContent = 'Main menu'; return; } if (mine === attempt) { busy(false); leave(WHY[why]); } },
  }, me);
}
/** Can we use the server? 'yes'; 'behind', while it is still updating; 'ahead', when this page is the old one; or 'no'. */
async function serverState() {
  if (!SERVER || ALPHA) return 'no'; // the server runs what is out, so a test build plays from device to device
  const theirs = await serverVersion();
  return theirs === null ? 'no' : theirs === VERSION ? 'yes' : theirs < VERSION ? 'behind' : 'ahead';
}
const OLD_PAGE = 'There’s a newer version of Cod. Refresh the page to get it.';
const forServer = () => ({ name: account?.name ?? myName(), token: account?.token, level: levelOf(allPoints()).level, skin });
$('host').addEventListener('click', async () => {
  sound.unlock();
  const mine = ++attempt;
  busy(true, 'Getting a code…');
  const server = await serverState();
  if (mine !== attempt) return;
  if (server === 'ahead') { checked = -1e9; checkVersion(); return busy(false, OLD_PAGE); }
  if (server === 'yes') try { // a match on the server: nobody's phone has to run it
    const link = await dial();
    if (mine !== attempt) return link.close();
    return sitDown(link, mine, forServer());
  } catch (err) {
    if (mine !== attempt) return;
    if (err.message === 'busy') return busy(false, WHY.busy);
  }
  try {
    const host = new Host({ tour: true, skin, id: myId, board: ranks, ranked, name: myName(), changed: (text) => { people(); if (mode === 'play') tell(text); else $('note').textContent = text; shown = ''; } });
    const opened = await openRoom((link) => host.accept(link));
    if (mine !== attempt) return opened.close();
    [net, room] = [host, opened];
    host.plan(rules, arenaId());
    lobby();
    startAtOnce();
    if (server === 'behind') rankNews = 'The server is still updating, so this match runs on your phone and isn’t ranked.';
  } catch { if (mine === attempt) { busy(false, WHY.offline); if (atOnce) { const l = atOnce; atOnce = null; soloNow(l); tell('No connection, so nobody can join this one'); } } return; }
  busy(false, rankNews);
});
$('join').addEventListener('submit', (e) => { e.preventDefault(); joinMatch($('code').value); });
async function joinMatch(typed) {
  const code = tidyCode(typed);
  if (code.length < 5) { $('note').textContent = 'The code has five letters or numbers.'; return; }
  $('code').blur();
  sound.unlock();
  const mine = ++attempt;
  busy(true, 'Looking for the match…');
  const server = await serverState();
  if (mine !== attempt) return;
  if (server === 'ahead') { checked = -1e9; checkVersion(); return busy(false, OLD_PAGE); }
  if (server === 'yes') try {
    const link = await dial(code);
    if (mine !== attempt) return link.close();
    return sitDown(link, mine, forServer());
  } catch { if (mine !== attempt) return; } // not there: it may be on someone's device
  try {
    const link = await joinRoom(code, () => mine === attempt && busy(true, 'Found it. Connecting…'));
    if (mine !== attempt) return link.close();
    sitDown(link, mine, { name: myName(), id: myId, board: ranks, skin });
  } catch (err) { if (mine === attempt) busy(false, WHY[err.message] ?? WHY.blocked); }
}

// ---------- open matches ----------
const about = (m) => `${m.setup ? `${m.setup}: ` : m.hard && !m.list ? `${m.hard === 2 ? 'Codterloo' : 'Hard Cod'}: ` : m.own ? 'Own rules: ' : ''}${OPTIONS[0].choices.find(([v]) => v === m.mode)?.[1] ?? 'Match'}, ${typeof m.made === 'string' ? m.made.slice(0, 24) : mapById(m.map).name}${LEVELS.find(([l]) => l === m.level) ? `. ${LEVELS.find(([l]) => l === m.level)[2].split('.')[0]}` : ''}`;
const titled = (m) => (Object.hasOwn(LISTS, m.list ?? '') ? LISTS[m.list].name : m.host ? `${safe(m.host)}’s match` : 'Match');
let looking = false;
/** The matches on the server that anyone may join. */
async function findMatches() {
  if (!SERVER || looking) return;
  looking = true;
  let html;
  try {
    const { rooms } = await ask('rooms');
    html = rooms.length ? rooms.map((m) => `<button type="button" data-c="${safe(m.code)}"${m.people >= m.most ? ' disabled' : ''}><span><b>${titled(m)}</b><small>${safe(about(m))}</small></span><span>${+m.people} of ${+m.most}<small>${m.people >= m.most ? 'Full' : m.playing ? 'Playing' : 'Waiting to start'}</small></span></button>`).join('') : '<p>No matches yet. Host one and it will be listed here for everyone.</p>';
  } catch (err) { html = `<p>${safe(err.message)}</p>`; }
  looking = false;
  $('matches').innerHTML = `<h2>Open matches</h2>${html}`;
}
$('matches').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) joinMatch(b.dataset.c); });
const joinCard = (m) => `<button type="button" data-c="${safe(m.code)}"><span>${titled(m)}<small>${safe(about(m))}</small></span><span>${+m.people} of ${+m.most}<small>${m.playing ? 'Join' : 'Starting soon'}</small></span></button>`;
/** The three fullest with room in them, on the first page. */
let liveAt = -Infinity, touching = false;
async function findLive() {
  if (!SERVER || Date.now() - liveAt < 5e3) return;
  liveAt = Date.now();
  let rooms = [];
  try { ({ rooms } = await ask('rooms')); } catch { /* then there are none to join */ }
  const html = fullest(rooms).map(joinCard).join('');
  if (touching || $('live').dataset.was === html) return; // nothing may move under a finger
  $('live').dataset.was = html;
  $('live').innerHTML = html && `<h2>Playing now</h2>${html}`;
  $('live').hidden = !html;
}
$('nav').addEventListener('pointerdown', () => { touching = true; });
for (const up of ['pointerup', 'pointercancel']) addEventListener(up, () => { touching = false; });
$('live').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { liveAt = -Infinity; joinMatch(b.dataset.c); } });
$('open').addEventListener('click', () => net?.link?.send({ k: 'open', open: net.open === false }));

// ---------- friends ----------
let pals = null; // the server's last answer: { friends, asking, asked }
let palsAt = -1e9;
const DOING = { playing: 'Playing', lobby: 'Setting up', here: 'In the menu', away: 'Not playing' };
const showPals = () => {
  const n = pals?.friends.filter((p) => ['playing', 'lobby'].includes(p.doing)).length ?? 0, asked = pals?.asking.length ?? 0;
  $('friends').textContent = asked ? `Friends: ${asked} new` : n ? `Friends: ${n} playing` : 'Friends';
  $('friends').classList.toggle('lively', !!(asked || n));
  if ($('pals').hidden || !pals) return;
  const order = Object.keys(DOING), row = (p, small, buttons) => `<li class="${p.doing ?? ''}"><span><b>${safe(p.name)}</b><small>${small}</small></span>${buttons}</li>`;
  $('pal-list').innerHTML = [
    ...pals.asking.map((p) => row(p, 'Wants to be friends', `<button type="button" class="yes" data-yes="${safe(p.name)}">Accept</button><button type="button" data-no="${safe(p.id)}" aria-label="Turn down ${safe(p.name)}">✕</button>`)),
    ...[...pals.friends].sort((a, b) => order.indexOf(a.doing) - order.indexOf(b.doing)).map((p) => row(p, p.host === undefined ? DOING[p.doing] ?? '' : `${DOING[p.doing]}: ${safe(about(p))}`, `${p.code ? `<button type="button" class="yes" data-c="${safe(p.code)}"${p.people >= p.most ? ' disabled' : ''}>${p.people >= p.most ? 'Full' : 'Join'}</button>` : ''}<button type="button" data-no="${safe(p.id)}" data-who="${safe(p.name)}" aria-label="Remove ${safe(p.name)}">✕</button>`)),
    ...pals.asked.map((p) => row(p, 'Hasn’t answered yet', `<button type="button" data-no="${safe(p.id)}" aria-label="Take back the request to ${safe(p.name)}">✕</button>`)),
  ].join('') || '<p>Add someone by the name of their account. Once they accept, you can each see when the other is playing.</p>';
};
async function seePals(force) {
  if (!SERVER) return;
  if (!account) { pals = null; return showPals(); }
  if (!force && Date.now() - palsAt < 20e3) return;
  palsAt = Date.now();
  try { pals = await ask('friends', null, account.token); showPals(); } catch (err) { if (!$('pals').hidden && !pals) { $('note').textContent = err.message; $('pal-list').textContent = ''; } }
}
const tellPals = async (path, body) => {
  $('note').textContent = '';
  try { pals = await ask(path, body, account.token); showPals(); return true; } catch (err) { $('note').textContent = err.message; return false; }
};
function openPals() {
  if (!account) { afterSignIn = openPals; accountForm('in'); $('note').textContent = 'You need an account to have friends.'; return; }
  mode = 'menu';
  showMenu('Friends', '', 'pals', 'leave');
  showPals();
  seePals(true);
}
$('friends').hidden = !SERVER;
$('friends').addEventListener('click', openPals);
$('pal-add').addEventListener('submit', async (e) => { e.preventDefault(); if (await tellPals('befriend', { name: $('pal-name').value })) $('pal-name').value = ''; });
$('pal-list').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { c, yes, no, who } = b.dataset;
  if (c) joinMatch(c);
  if (yes) tellPals('befriend', { name: yes });
  if (no && who && b.textContent !== 'Remove?') { b.textContent = 'Remove?'; return; }
  if (no) tellPals('unfriend', { id: no });
});
setInterval(() => { // only while someone is looking at the menu
  if (document.hidden || !demo() || net) return;
  if (!$('matches').hidden) findMatches();
  if (!$('nav').hidden) findLive();
  seePals(!$('pals').hidden);
}, 10e3);

// ---------- accounts ----------
let afterSignIn = null; // where to go next, if not back to the match screen
let account = SERVER ? saved('cod-account') : null; // { id, name, token }
const keep = (a) => { account = a; showLevel(); askServed(); pals = null; palsAt = -1e9; store('cod-account', JSON.stringify(a)); showAccount(); };
function showAccount() {
  $('account-open').hidden = !SERVER;
  $('account-open').textContent = $('account-too').textContent = account ? `Signed in as ${account.name}` : 'Sign in or create an account';
  $('name').closest('label').hidden = !!account;
}
/** The server's word on the last match. */
function rated(board, change) {
  const n = change?.[account?.id], r = board[account?.id];
  if (n === undefined || !r) return;
  rankNews = `Your ranking: ${r.rating} (${n < 0 ? '−' : '+'}${Math.abs(n)}), ${titleOf(r.rating)}.`;
  if (!$('lobby').hidden) $('note').textContent = rankNews;
}
const FORMS = {
  in: ['Sign in', 'signin', 'current-password', [['new', 'Create an account'], ['lost', 'Forgot your password?']]],
  new: ['Create an account', 'signup', 'new-password', [['in', 'I have an account']]],
  lost: ['Get back in', 'recover', 'new-password', [['in', 'Back to sign in']]],
  mail: ['Add an email', 'email', 'current-password', [['me', 'Not now']]],
  proof: ['Confirm your email', 'confirm', '', [['mail', 'Send it again'], ['me', 'Not now']]],
  gone: ['Delete account', 'delete', 'current-password', [['me', 'Keep it']]],
};
function accountForm(kind) {
  const f = FORMS[kind];
  showMenu(f?.[0] ?? 'Your account', '', 'account', 'leave');
  $('account').innerHTML = f ? `<form data-f="${kind}">
    ${kind === 'gone' ? `<p>This removes ${safe(account.name)} and its ranking for good.</p><input hidden autocomplete="username" value="${safe(account.name)}">` : ['mail', 'proof'].includes(kind) ? `<p>${kind === 'mail' ? 'Only for getting back in if you forget your password. Nothing else is ever sent to it, and nobody else sees it.' : 'We’ve sent a code. It can take a minute, and may be in your spam folder.'}</p><input hidden autocomplete="username" value="${safe(account.name)}">` : '<label>Name <input name="name" maxlength="12" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>'}
    ${kind === 'lost' ? '<button type="button" class="alt" data-go="send">Email me a code</button>' : ''}
    ${kind === 'mail' ? '<label>Email <input name="email" type="email" maxlength="200" autocomplete="email" required></label>' : ''}
    ${kind === 'lost' || kind === 'proof' ? `<label>Code <input name="code" ${kind === 'lost' ? 'placeholder="Emailed, or recovery"' : ''} autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required></label>` : ''}
    <label${kind === 'proof' ? ' hidden' : ''}>${kind === 'lost' ? 'New password' : 'Password'} <input name="password" type="password" maxlength="100" ${kind === 'proof' ? 'disabled' : ''} ${['in', 'gone', 'mail', 'proof'].includes(kind) ? '' : 'minlength="8"'} autocomplete="${f[2]}" required></label>
    <button class="big">${f[0]}</button>
    <small>${kind === 'new' ? 'You’ll get a recovery code, and can add an email afterwards if you like. Use a password you don’t use elsewhere.' : ''}</small>
    ${f[3].map(([k, t]) => `<button type="button" class="alt" data-go="${k}">${t}</button>`).join('')}</form>` : `<p>Signed in as <b>${safe(account.name)}</b>. Matches on the server count towards your ranking.</p><p id="mailbox" hidden></p>
    <button type="button" class="alt" data-go="out">Sign out</button><button type="button" class="alt" data-go="gone">Delete account</button>`;
  if (!f) showMailbox();
}
/** On the account page: which email can get you back in. */
async function showMailbox() {
  const { mails, email } = await ask('me', null, account.token).catch(() => ({})), box = $('mailbox');
  if (!box || !mails) return;
  box.innerHTML = email ? `If you forget your password, we can email <b>${safe(email)}</b>. <button type="button" class="alt" data-go="mail">Change it</button> <button type="button" class="alt" data-go="nomail">Remove it</button>` : '<button type="button" class="alt" data-go="mail">Add an email, in case you forget your password</button>';
  box.hidden = false;
}
for (const [id, after] of [['account-open', null], ['account-too', () => openOptions()]]) $(id).addEventListener('click', () => { attempt++; afterSignIn = after; busy(false); mode = 'menu'; accountForm(account ? 'me' : 'in'); });
$('account').addEventListener('click', (e) => {
  const go = e.target.dataset.go;
  if (!go) return;
  if (go === 'meet') { const next = afterSignIn ?? meet; afterSignIn = null; return next(); }
  if (go === 'send') {
    const name = e.target.form.elements.name.value.trim();
    if (!name) { $('note').textContent = 'Type your name first.'; return; }
    e.target.disabled = true;
    $('note').textContent = 'Sending…';
    ask('forgot', { name }).then(() => { $('note').textContent = 'If that account has an email, a code is on its way. It can take a minute, and may be in your spam folder.'; }, (err) => { $('note').textContent = err.message; }).finally(() => setTimeout(() => { e.target.disabled = false; }, 15e3));
    return;
  }
  if (go === 'nomail') { ask('noemail', {}, account.token).then(() => accountForm('me'), (err) => { $('note').textContent = err.message; }); return; }
  if (go !== 'out') return accountForm(go);
  ask('signout', {}, account.token).catch(() => {});
  keep(null);
  accountForm('in');
});
$('account').addEventListener('submit', async (e) => {
  e.preventDefault();
  const kind = e.target.dataset.f, button = e.target.querySelector('.big');
  button.disabled = true;
  $('note').textContent = '';
  try {
    const got = await askPatiently(FORMS[kind][1], Object.fromEntries(new FormData(e.target)), account?.token, () => { $('note').textContent = 'The server isn’t answering. It may be updating, so keep this open: we’ll keep trying for a minute.'; });
    $('note').textContent = '';
    if (kind === 'gone') { keep(null); accountForm('in'); $('note').textContent = 'Your account is gone.'; return; }
    if (kind === 'mail') return accountForm('proof');
    if (kind === 'proof') { accountForm('me'); $('note').textContent = 'Your email is confirmed.'; return; }
    keep({ id: got.me.id, name: got.me.name, token: got.token });
    if (got.me.skin) wear(got.me.skin); else if (skin) saveSkin();
    const next = afterSignIn ?? meet;
    if (!got.recovery) { afterSignIn = null; return next(); }
    showMenu('Save your recovery code', '', 'account');
    $('account').innerHTML = `<p>It gets you back in if you forget your password, and it won’t be shown again.</p><b id="recovery">${safe(got.recovery)}</b><button type="button" class="big" data-go="meet">I’ve saved it</button>`;
  } catch (err) { $('note').textContent = err.message; button.disabled = false; }
});
if (account) ask('me', null, account.token).then(({ me }) => { if (!me) keep(null); else if (me.skin) wear(me.skin); }).catch(() => {}); // signed out elsewhere?

$('who').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; if (net instanceof Host) net.swap(+b.dataset.s); else net.link.send({ k: 'swap', seat: +b.dataset.s }); });
$('bots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { botLevel = b.dataset.b; for (const o of $('bots').children) o.setAttribute('aria-checked', o === b); } });
$('start').addEventListener('click', () => {
  bring();
  if (net instanceof Host) { net.start(botLevel || 'medium', !!botLevel, arenaId(), rules); enter(net.g, 0); } else net.link.send({ k: 'start', level: botLevel || 'medium', bots: !!botLevel, map: arenaId(), rules, setup: setup?.id });
});
async function share() {
  const url = `${location.origin}${location.pathname}#${matchCode()}`;
  try {
    if (navigator.share && touch) await navigator.share({ title: 'Cod', text: `Play Cod with me. Code: ${matchCode()}`, url });
    else { await navigator.clipboard.writeText(url); $('note').textContent = 'Link copied.'; }
  } catch (err) { if (err.name !== 'AbortError') $('note').textContent = url; }
}
$('share').addEventListener('click', share);
addEventListener('pagehide', () => { if (net) { net.close(); room?.close(); } });

// ---------- match settings ----------
const showTune = () => { const n = describeRules(rules, false).length; $('tune').textContent = `Match rules${n ? `: ${n} changed` : ''}`; };
function showRules() {
  $('rules').innerHTML = `<div id="presets"${['party', 'dinner'].includes(rules.mode) ? ' hidden' : ''}>${PRESETS.map(([n], i) => `<button type="button" data-p="${i}">${n}</button>`).join('')}<button type="button" data-p="some">Surprise me</button></div>${OPTIONS.slice(1).filter((o) => !settled(rules, o.id) && o.id !== 'song').map((o) => (o.flags ? `<fieldset class="arms"><legend>${o.name}</legend>${o.flags.map((n, i) => `<label><input type="checkbox" data-f="${o.id}" value="${i}"${(rules[o.id] >> i) & 1 ? ' checked' : ''}>${n}</label>`).join('')}${o.id === 'arms' ? '<small>Untick them all for slaps only.</small>' : ''}</fieldset>` : `<label class="${rules[o.id] === o.normal ? '' : 'changed'}"><span>${o.name}</span><select data-o="${o.id}">${o.choices.map(([v, n], i) => `<option value="${i}"${v === rules[o.id] ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`)).join('')}<button type="button" class="big" id="done">Done</button>${SERVER ? '<button type="button" id="keep">Save these settings under a name</button>' : ''}`;
}
function setRules(r, from = null) {
  if (r.hard && !rules.hard && !r.friendly && r.mode !== 'landing') r = { ...r, friendly: 1 }; // Hard Cod starts with it on, and it can be turned off again
  rules = cleanRules(r);
  setup = from;
  store('cod-rules', JSON.stringify(toKeep(rules)));
  if (ownRules() && own) store(ownKey(), JSON.stringify(toKeep(rules))); // for next time
  showTune();
  showMap();
  if (!$('crew').hidden && mode !== 'paused') showCrew(true);
  if (leading()) { plan(); people(); }
}
// The biggest arenas and sector capture need a crowd. Unless you have picked a number yourself, it goes with the arena: fewer
// when a phone has to run them all.
let fitted = Number(store('cod-fitted')) || 7;
function fit() {
  const { size: s } = mapById(arenaId()), far = net && !(net instanceof Host), n = ['landing', 'six'].includes(rules.mode) ? (touch && !far ? 48 : 64) : ['party', 'zombies', 'road'].includes(rules.mode) ? 7 : rules.mode === 'dinner' ? (s < 70 ? 16 : touch && !far ? 24 : 32) : s > 70 ? (far ? 64 : touch ? 32 : 48) : rules.mode === 'teams' ? Math.min(8, ROOM[arenaId()]?.teams ?? 8) : rules.mode !== 'sectors' ? Math.min(7, (rules.mode === 'solo' && ROOM[arenaId()]?.solo) || 7) : s < 30 ? 12 : s < 45 ? 16 : s < 58 ? 24 : 32;
  const ours = rules.cods === fitted || rules.cods === 7;
  if (!ours || n === rules.cods) return;
  store('cod-fitted', String(fitted = n));
  setRules({ ...rules, cods: n }, setup);
}
$('tune').addEventListener('click', () => {
  const [was, over] = [mode, mode === 'over'];
  backTo = net ? () => lobby(over) : ownRules() && own && !over ? () => askLevel(own) : openSolo;
  showMenu('Match rules', net ? 'These apply from the next start.' : '', 'rules');
  mode = net ? was : 'menu';
  if (over && !net) { seat = 0; watch(); }
  showRules();
  $('menu').scrollTop = 0;
});
$('rules').addEventListener('change', (e) => {
  const { f } = e.target.dataset;
  if (f) return setRules({ ...rules, [f]: rules[f] ^ (1 << +e.target.value) });
  const o = OPTIONS.find((q) => q.id === e.target.dataset.o);
  if (!o) return;
  setRules({ ...rules, [o.id]: o.choices[+e.target.value][0] });
  e.target.closest('label').classList.toggle('changed', rules[o.id] !== o.normal);
  if (o.id === 'bots') { showRules(); $('rules').querySelector('[data-o=bots]')?.focus(); }
  if (o.id === 'hard') { showRules(); $('rules').querySelector('[data-o=hard]')?.focus(); } // it changes what else there is to choose
});
$('rules').addEventListener('click', (e) => {
  const p = e.target.closest('[data-p]');
  if (p) { setRules(p.dataset.p === 'some' ? { ...rules, silly: someSilly(3) } : { ...PRESETS[+p.dataset.p][1], mode: rules.mode, song: rules.song }); showRules(); }
  if (e.target.id === 'done') backTo();
  if (e.target.id === 'keep') openSetups(true);
});

// ---------- saved settings ----------
let setup = null; // the saved settings we are using, until something is changed: { id, name, by }
let setups = null; // the server's last answer
let order = 'best';
const ORDERS = { best: ['Best rated', (a, b) => merit(b) - merit(a) || b.plays - a.plays], plays: ['Most played', (a, b) => b.plays - a.plays || merit(b) - merit(a)], made: ['Newest', (a, b) => b.made - a.made], mine: ['Mine', (a, b) => b.made - a.made] };
const merit = (s) => (s.up + 2) / (s.up + s.down + 4); // as on the server
const liked = (s) => (s.up + s.down ? `${Math.round((s.up / (s.up + s.down)) * 100)}% like it (${s.up + s.down})` : 'Not rated yet');
const thumbs = (s) => [[1, '👍', 'Like'], [-1, '👎', 'Dislike']].map(([v, sign, word]) => `<button type="button" data-v="${v}" data-id="${safe(s.id)}" aria-pressed="${s.vote === v}" aria-label="${word} ${safe(s.name)}">${sign} ${v > 0 ? +s.up : +s.down}</button>`).join('');
function showSetups() {
  const saves = $('setups').querySelector('form'), typed = saves?.elements.name.value ?? '', closed = saves?.elements.shared.checked === false;
  const list = setups && [...setups.setups].filter((s) => order !== 'mine' || s.mine).sort(ORDERS[order][1]);
  const now = [`${OPTIONS[0].choices.find(([v]) => v === rules.mode)[1]}, ${mapById(arenaId()).name}`, ...describeRules(rules, false)].join(' · ');
  $('setups').innerHTML = `<details${saving ? ' open' : ''}><summary>Save what you have now</summary><small>${safe(now)}</small>${account ? `<form><input name="name" minlength="3" maxlength="24" placeholder="Name it" aria-label="Name" autocomplete="off" required><button class="big">Save</button><label><input type="checkbox" name="shared"${closed ? '' : ' checked'}>Share it with everyone</label></form>` : net ? '<small>Sign in from the main menu to save and rate settings.</small>' : '<button type="button" data-in>Sign in to save and rate settings</button>'}</details>
    <div id="orders" role="radiogroup" aria-label="Order">${Object.entries(ORDERS).filter(([k]) => k !== 'mine' || account).map(([k, [n]]) => `<button type="button" role="radio" data-o="${k}" aria-checked="${k === order}">${n}</button>`).join('')}</div>
    ${!list ? '<p>Fetching…</p>' : list.length ? `<ul>${list.map((s) => `<li><b>${safe(s.name)}</b><small>by ${safe(s.by)}${s.mine && !s.shared ? ', only you see this' : ''} · ${liked(s)} · played ${+s.plays}×</small><p>${safe([`${OPTIONS[0].choices.find(([v]) => v === cleanRules(s.rules).mode)[1]}, ${mapById(s.map).name}`, ...describeRules(cleanRules(s.rules), false)].join(' · '))}</p><div><button type="button" class="yes" data-use="${safe(s.id)}">Use</button>${account && !s.mine ? thumbs(s) : ''}${s.mine || setups.owner ? `<button type="button" data-rid="${safe(s.id)}" aria-label="Remove ${safe(s.name)}">✕</button>` : ''}</div></li>`).join('')}</ul>` : `<p>${order === 'mine' ? 'You haven’t saved any yet.' : 'Nobody has shared any yet.'}</p>`}`;
  const form = $('setups').querySelector('form');
  if (form) form.elements.name.value = typed;
}
let saving = false; // is the form for saving open?
async function fetchSetups() {
  try { setups = await ask('setups', null, account?.token); } catch (err) { if (!$('setups').hidden) $('note').textContent = err.message; setups ??= { setups: [] }; }
  if (!$('setups').hidden) showSetups();
}
function openSetups(save = false) {
  const [was, over] = [mode, mode === 'over'];
  backTo = net ? () => lobby(over) : openSolo;
  showMenu('Saved settings', '', 'setups', 'back');
  mode = net ? was : 'menu';
  if (over && !net) { seat = 0; watch(); }
  saving = save === true;
  showSetups();
  $('menu').scrollTop = 0;
  fetchSetups();
}
$('find').addEventListener('click', () => openSetups());
$('setups').addEventListener('toggle', (e) => { saving = e.target.open; }, true);
$('setups').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements, name = f.name.value;
  $('note').textContent = '';
  try {
    const { id } = await ask('setup', { name, map: arenaId(), rules, shared: f.shared.checked }, account?.token);
    setup = { id, name, by: account.name };
    f.name.value = '';
    [saving, order] = [false, 'mine'];
    $('note').textContent = 'Saved.';
    fetchSetups();
  } catch (err) { $('note').textContent = err.message; }
});
$('setups').addEventListener('click', async (e) => {
  const d = e.target.closest('button')?.dataset, find = (id) => setups?.setups.find((s) => s.id === id);
  if (!d) return;
  if (d.o) { order = d.o; return showSetups(); }
  if ('in' in d) { afterSignIn = () => openSetups(true); return accountForm('in'); }
  if (d.use) {
    const s = find(d.use);
    if (!s) return;
    mapId = mapById(s.map).id;
    made = null;
    store('cod-map', mapId);
    setRules(s.rules, { id: s.id, name: s.name, by: s.by, shared: s.shared !== false, mine: s.mine });
    if (demo() && !net) watch();
    backTo();
    $('note').textContent = `Ready to play ${s.name}.`;
  }
  if (d.v) { await vote(find(d.id), +d.v); showSetups(); }
  if (d.rid) {
    if (d.sure === undefined) { d.sure = ''; e.target.closest('button').textContent = 'Remove?'; return; }
    try { await ask('unsetup', { id: d.rid }, account.token); fetchSetups(); } catch (err) { $('note').textContent = err.message; }
  }
});
/** Tapping the same one again takes it back. */
async function vote(s, v) {
  if (!s) return;
  try { Object.assign(s, await ask(s.made ? 'ratemade' : 'rate', { id: s.id, vote: s.vote === v ? 0 : v }, account?.token)); } catch (err) { $('note').textContent = err.message; }
}
let rating = null;
/** After a match with saved settings: were they any good? */
function showRate(s) {
  rating = s && account && s.shared && !s.mine && s.by !== account.name ? { up: 0, down: 0, ...rating?.id === s.id ? rating : s } : null;
  $('rate').hidden = !rating;
  if (rating) $('rate').innerHTML = `<span>How was <b>${safe(rating.name)}</b>?</span>${[[1, '👍', 'Like'], [-1, '👎', 'Dislike']].map(([v, sign, word]) => `<button type="button" data-v="${v}" aria-pressed="${rating.vote === v}" aria-label="${word} it">${sign}</button>`).join('')}`;
}
$('rate').addEventListener('click', async (e) => { const v = +e.target.closest('[data-v]')?.dataset.v; if (!v || !rating) return; await vote(rating, v); showRate(rating); });

// ---------- my cod ----------
let skin = cleanSkin(saved('cod-skin')); // null: whatever colour the seat has
/** Put on a skin: here, on this device, and in the match we are in. */
function wear(s) {
  skin = cleanSkin(s);
  if (!account || (theirs() && !owner())) skin = unhallowed(skin);
  if (!account || (theirs() && !founder())) skin = ungoggled(skin);
  if (!account || (theirs() && !laude())) skin = unlaurelled(skin);
  store('cod-skin', JSON.stringify(skin));
  if (net instanceof Host) net.wear(0, skin);
  else net?.link.send({ k: 'wear', skin });
}
const saveSkin = () => { if (account && !ALPHA) ask('skin', { skin }, account.token).catch(() => {}); };
/** Is this what we have on, whatever the gun looks like? */
const wearing = (t) => !!skin && JSON.stringify({ ...cleanSkin(t), gear: t.gear || skin.gear, ...extras(skin) }) === JSON.stringify(skin);
// One of each at a time: picking another takes the place of the one before.
const SLOTS = [['gear', 'Wearing', GEAR], ['face', 'Face', FACES], ['blade', 'Blade', BLADES.map((b) => b.name)], ['edge', 'Blade skin', EDGES.map((b) => b.name)], ['gun', 'Cod gun', FINISHES], ['burst', 'Kill effect', BURSTS], ['pattern', 'Pattern', PATTERNS]];
let slot = 'gear'; // the one that is open
const nameOf = (v) => (Array.isArray(v) ? v[0] : v);
const swatch = (part, i) => ({ blade: ['#c7e5ef', '#cfdce8', '#85663f', '#d9734d', '#a8d6f2', '#cfdce8', '#40f2ff'][i], edge: EDGES[i]?.skin?.body ?? '#c7e5ef', gun: FINISHES[i]?.[1] ?? '#f4c761', burst: BURSTS[i]?.[1]?.[0] ?? '#8fa1b3', gear: i ? '#ffd76a' : '#8fa1b3', face: ['#8fa1b3', '#ff8c1f', '#2a2a33', '#e0b04a', '#1d1d24', '#5c351a', '#ffc72e'][i], pattern: '#7ad0ff' })[part];
/** What there is for the open slot: [which, what it still takes, if anything], those you have first. */
function choices(level) {
  const need = (i) => {
    if (slot === 'gear' && i === HALO) return owner() ? '' : 'codgod only';
    if (slot === 'gear' && i === LAUDE) return laude() ? '' : 'Top at Cod School';
    if (slot === 'face' && i === GOGGLES) return founder() ? '' : 'First cod only';
    if (may({ [slot]: i }, level)) return '';
    const feat = featFor(slot, i);
    if (feat) return feat.at(tried()).join(' of ');
    const won = REWARDS.find(([, p, v]) => p === slot && v === i), trophy = TROPHIES.find(([, , t]) => t[slot] === i);
    return won ? `Level ${won[0]}` : trophy ? `Wave ${trophy[0]}` : 'Locked';
  };
  const all = SLOTS.find(([p]) => p === slot)[2].map((_, i) => [i, need(i)]);
  return [...all.filter(([, n]) => !n), ...all.filter(([, n]) => n)];
}
/** Another whole skin, keeping what you wear unless it came with the last one, or the new one brings its own. */
const dressed = (t, was) => ({ ...t, gear: t.gear || ([...THEMES.map(([, q]) => q), ...TROPHIES.map(([, , q]) => q)].some((q) => q.gear && q.gear === was?.gear) ? 0 : was?.gear ?? 0) });
let allFeats = false; // is the list of hats to win open?
/** Every hat there is to win by trying things, those nearest first. */
function featList() {
  const have = feats(), stats = tried(), rows = FEATS.map((f) => { const [n, of] = have.has(f.prize.join(':')) ? [1, 1] : f.at(stats), rest = f.left?.(stats) ?? []; return { f, n, of, rest, done: n >= of }; }).sort((a, b) => a.done - b.done || b.n / b.of - a.n / a.of), won = rows.filter((r) => r.done).length;
  return `<details id="feats"${allFeats ? ' open' : ''}><summary>Hats and more to win: ${won} of ${rows.length}</summary><ul>${rows.map(({ f, n, of, rest, done }) => `<li${done ? ' class="done"' : ''}><b>${rewardName([0, ...f.prize])}</b><span>${done ? '✓' : of > 1 ? `${n} of ${of}` : ''}</span><small>${f.how}${!done && rest.length && rest.length <= 12 && n ? `. Left: ${rest.join(', ')}` : ''}</small>${done || of < 2 ? '' : `<progress max="${of}" value="${n}"></progress>`}</li>`).join('')}</ul></details>`;
}
function showSkin() {
  const s = skin ?? THEMES[0][1], level = rank(), next = nextReward(level);
  const pick = (id, name, list, at) => `<label><span>${name}</span><select data-k="${id}">${list.map((n, i) => (id === 'build' || i === at || may({ [id]: i }, level) ? `<option value="${i}"${i === at ? ' selected' : ''}>${n}</option>` : '')).join('')}</select></label>`;
  $('skin').innerHTML = `${levelCard()}${owner() ? `<button type="button" class="alt" id="master" role="switch" aria-checked="${master}">Owner: everything unlocked, ${master ? 'on' : 'off'}</button>` : ''}<div id="themes"><button type="button" data-t="-1" aria-pressed="${!skin}">${codIcon(css(TINTS[0]))}Default</button>${THEMES.map(([n, t], i) => `<button type="button" data-t="${i}" aria-pressed="${wearing(t)}">${codIcon(t.body)}${n}</button>`).join('')}</div>
    <p class="prizes">${next ? `Next, at level ${next[0]}: ${rewardName(next)}.` : 'You have everything levels bring. Good cod.'}</p>
    <div id="slots" role="group" aria-label="What goes with it">${SLOTS.map(([part, name, list]) => `<button type="button" data-slot="${part}" aria-expanded="${slot === part}">${codIcon(swatch(part, s[part] ?? 0))}<span><small>${name}</small>${nameOf(list[s[part] ?? 0])}</span></button>`).join('')}</div>
    <div class="shelf" id="rewards" role="radiogroup" aria-label="${SLOTS.find(([p]) => p === slot)[1]}">${choices(level).map(([i, need]) => `<button type="button" role="radio" data-r="${slot}:${i}" ${need ? 'disabled ' : ''}aria-checked="${(s[slot] ?? 0) === i}">${codIcon(need ? '#4a5560' : swatch(slot, i))}${nameOf(SLOTS.find(([p]) => p === slot)[2][i])}${need ? `<small>${need}</small>` : ''}</button>`).join('')}</div>
    ${slot === 'blade' ? `<p class="prizes">${BLADES[s.blade ?? 0].name}: ${BLADES[s.blade ?? 0].says}. In ranked matches it only looks and sounds different, and hits like a wet fish.</p>` : ''}
    <h2>Tattoo</h2>
    <div class="shelf inks" id="tattoos" role="radiogroup" aria-label="Tattoo">${TATTOOS.map((n, i) => `<button type="button" role="radio" data-ink="tattoo:${i}" aria-checked="${(s.tattoo ?? 0) === i}">${i ? `<img alt="" src="${inkPicture(i, INKS[s.ink ?? 0][1])}">` : '<i></i>'}${n}</button>`).join('')}</div>
    ${s.tattoo ? `<div class="pick dots" role="radiogroup" aria-label="Ink">${INKS.map(([n, c], i) => `<button type="button" role="radio" data-ink="ink:${i}" aria-checked="${(s.ink ?? 0) === i}" aria-label="${n}" style="--c:${c}"></button>`).join('')}</div><div class="pick" role="radiogroup" aria-label="Where">${SPOTS.map((n, i) => `<button type="button" role="radio" data-ink="spot:${i}" aria-checked="${(s.spot ?? 0) === i}">${n}</button>`).join('')}</div>` : ''}
    ${featList()}
    <p class="prizes">${nextTrophy(waves()) ? `Beat wave ${nextTrophy(waves())[0]} of zombies for the next one. ${beaten ? `Your best is ${beaten}.` : ''}` : 'You have won them all. Good cod.'}</p><div class="shelf">${TROPHIES.map(([w, n, t], i) => { const mine = w <= waves(); return `<button type="button" data-t="${100 + i}" ${mine ? '' : 'disabled '}aria-pressed="${wearing(t)}">${codIcon(mine ? t.body : '#4a5560')}${mine ? n : `Wave ${w}`}</button>`; }).join('')}</div>
    <p class="prizes" id="fish">There are ${fishInTheSea()} fish in the sea.</p>
    <div id="dyes">${COLOURS.map(([k, n]) => `<label><input type="color" data-k="${k}" value="${s[k]}">${n}</label>`).join('')}</div>
    <div id="cuts">${pick('build', 'Build', BUILDS.map(([n]) => n), s.build)}</div>
    <div id="skin-end"><button type="button" class="alt" data-t="-2">Surprise me</button><button type="button" class="big" data-t="done">Done</button></div>`;
}
for (const id of ['dress', 'dress-too']) $(id).addEventListener('click', () => {
  const [was, over] = [mode, mode === 'over'];
  backTo = net ? () => lobby(over) : () => goHome();
  showMenu('Tackle Box', net ? 'In team matches your body stays your team’s colour.' : '', 'skin');
  mode = net ? was : 'menu';
  if (over && !net) { seat = 0; watch(); }
  showSkin();
  askServed().then(() => { if (!$('skin').hidden && account) { const { scrollTop } = $('menu'); showSkin(); $('menu').scrollTop = scrollTop; } });
});
$('skin').addEventListener('click', (e) => {
  if (e.target.id === 'master') { master = !master; store('cod-master', master ? '' : 'off'); return showSkin(); }
  if (e.target.closest('summary')) { if (e.target.closest('#feats')) allFeats = !allFeats; else allDeeds = !allDeeds; }
  const open = e.target.closest('[data-slot]')?.dataset.slot;
  if (open) { slot = open; showSkin(); const on = $('rewards').querySelector('[aria-checked=true]'); $('rewards').scrollLeft = on.offsetLeft - $('rewards').offsetLeft - 90; return $('skin').querySelector(`[data-slot=${open}]`).focus({ preventScroll: true }); }
  const inked = e.target.closest('[data-ink]')?.dataset.ink;
  if (inked) { // a tattoo, its colour, or where it goes
    const [part, i] = inked.split(':'), { scrollLeft } = $('tattoos'), { scrollTop } = $('menu');
    wear({ ...(skin ?? THEMES[0][1]), [part]: +i });
    showSkin();
    $('tattoos').scrollLeft = scrollLeft; $('menu').scrollTop = scrollTop;
    return $('skin').querySelector(`[data-ink="${inked}"]`)?.focus({ preventScroll: true });
  }
  const won = e.target.closest('[data-r]')?.dataset.r;
  if (won) {
    const [part, i] = won.split(':'), was = skin ?? THEMES[0][1], { scrollLeft } = $('rewards');
    wear({ ...was, [part]: +i });
    if (part === 'burst' && skin.burst) popped = clock;
    showSkin();
    $('rewards').scrollLeft = scrollLeft;
    return;
  }
  const t = e.target.closest('[data-t]')?.dataset.t;
  if (!t) return;
  if (t === 'done') { saveSkin(); return backTo(); }
  const kept = extras(skin), then = t === '-1' ? null : t === '-2' ? randomSkin() : +t >= 100 ? TROPHIES[t - 100][0] <= waves() ? TROPHIES[t - 100][2] : skin : THEMES[t][1];
  const look = t === '-1' || +t >= 0 ? dressed(then ?? THEMES[0][1], skin) : then;
  wear(then || kept.tattoo || kept.gun || kept.burst || kept.face || look.gear ? { ...look, ...kept } : null);
  const { scrollLeft } = $('themes');
  showSkin();
  $('themes').scrollLeft = scrollLeft;
});
$('skin').addEventListener('input', (e) => {
  const { k } = e.target.dataset;
  if (!k) return;
  skin = cleanSkin({ ...(skin ?? THEMES[0][1]), [k]: e.target.type === 'color' ? e.target.value : +e.target.value }); // shown at once, sent when settled
  if (k === 'burst') popped = clock;
  for (const b of $('themes').children) b.setAttribute('aria-pressed', false);
});
$('skin').addEventListener('change', () => wear(skin));
let popped = -9; // when a kill effect was last picked, to show it off

// ---------- arena ----------
const vast = (m) => m.size > 50;
const KINDS = [['Made for ranked', (m) => m.tight], ['Huge', vast], ['Close quarters', (m) => m.size <= 26 && !m.height && !m.inside && !m.levels], ['Hills and trenches', (m) => m.height && !vast(m)], ['Big and flat', (m) => m.size > 26 && !m.height && !m.levels], ['Indoors', (m) => m.inside], ['Several levels', (m) => m.levels && !m.inside && !vast(m)]];
const showMap = () => {
  const songs = rules.mode === 'party';
  $('arena').parentElement.hidden = !songs;
  $('mode-say').textContent = explain(playedRules(rules));
  $('arena-open').hidden = songs;
  if (!songs) { const m = mapById(arenaId()); $('arena-open').innerHTML = `<span>Arena${['', ', at night', ', lights out'][rules.dark]}<b>${safe(m.name)}</b></span>`; $('arena-open').prepend(pictured(m.id)); }
  if (songs) $('arena').innerHTML = SONGS.map((q) => `<option value="${q.id}"${q.id === rules.song ? ' selected' : ''}>${q.name}</option>`).join('');
  for (const b of $('levels').children) b.hidden = undead(rules) && ['expert', 'master'].includes(b.dataset.l); // zombies have three
  showFar();
  $('sides').parentElement.hidden = settled(rules, 'sides');
  $('sides').innerHTML = OPTIONS.find((o) => o.id === 'sides').choices.map(([v, n]) => `<option value="${v}"${v === rules.sides ? ' selected' : ''}>${n}</option>`).join('');
  $('mode').innerHTML = OPTIONS[0].choices.map(([v, n]) => `<option value="${v}"${v === rules.mode ? ' selected' : ''}>${n}</option>`).join('');
};
$('arena').addEventListener('change', () => setRules({ ...rules, song: $('arena').value }));
// Pictures of the arenas, taken by the game itself, one at a time while a page wants them, so they always match.
const pictures = new Map(), wanting = []; // arena → its canvas; and those still to take
let studio = null, taken = 0;
/** A picture of an arena: at once if there is one, and otherwise as soon as it is taken. */
function pictured(id, dark = !!rules.dark && !mapById(id).night) {
  if (dark) id = `${id}*`; // taken at night
  const c = document.createElement('canvas');
  [c.width, c.height] = [PICTURE.w, PICTURE.h];
  c.setAttribute('aria-hidden', 'true');
  if (pictures.has(id)) c.getContext('2d').drawImage(pictures.get(id), 0, 0); else wanting.push([id, c]);
  return c;
}
const PICTURE = { w: 320, h: 200 };
/** Take the next one. It is drawn where the game is about to be drawn, copied off, and painted over. */
function photograph(w, h) {
  while (wanting.length && (pictures.has(wanting[0][0]) || (taken && !wanting[0][1].isConnected))) { const [id, c] = wanting.shift(); if (pictures.has(id)) c.getContext('2d').drawImage(pictures.get(id), 0, 0); }
  if (!wanting.length || clock - taken < 0.06 || mode === 'play') return;
  const [id, c] = wanting.shift(), dark = String(id).endsWith('*'), map = ownMap(mapById(dark ? (/^\d+\*$/.test(id) ? +id.slice(0, -1) : id.slice(0, -1)) : id)), a = buildArena(map), eyeFar = map.size * (map.size > 50 ? 1.2 : 1.32) + 4, turn = 0.6, crop = Math.min(w / PICTURE.w, h / PICTURE.h), aspect = w / h;
  studio ??= [gfx.rough(false), gfx.rough()];
  studio[0].set(a.floor, true);
  studio[1].set(a.solid, true);
  const eye = [Math.sin(turn) * eyeFar, eyeFar * 0.72, Math.cos(turn) * eyeFar], vp = viewProjection(eye, turn, -0.66, 0, 2 * Math.atan((0.46 * h) / (crop * PICTURE.h)), aspect, 0.5, 400), light = map.night ? [1, 0.6, 0, 0] : dark ? MOON : null, glow = new Float32Array(64);
  if (dark) lampsOf(map).slice(0, 16).forEach((l, i) => glow.set([...l, map.size > 50 ? 26 : 12], i * 4));
  gfx.begin(w, h, 0.2, 1, light);
  gfx.draw(vp, eye, 0, { plain: [studio[0]], inked: [studio[1]], fog: 0.12, club: light, ink: 0.002, hot: dark ? glow : null });
  c.getContext('2d').drawImage(canvas, (w - crop * PICTURE.w) / 2, (h - crop * PICTURE.h) / 2, crop * PICTURE.w, crop * PICTURE.h, 0, 0, PICTURE.w, PICTURE.h);
  const keep = document.createElement('canvas');
  [keep.width, keep.height] = [PICTURE.w, PICTURE.h];
  keep.getContext('2d').drawImage(c, 0, 0);
  pictures.set(id, keep);
  taken = clock;
}
const SIZES = [[27, 'Small: up to 8 cod'], [50, 'Big: 8 to 16 cod'], [70, 'Huge: 16 cod or more'], [199, 'Enormous: 32 to 64 cod']];
$('arena-open').addEventListener('click', () => {
  const [was, over] = [mode, mode === 'over'];
  backTo = net ? () => lobby(over) : openSolo;
  showMenu('Pick an arena', '', 'arenas', 'back');
  mode = net ? was : 'menu';
  if (over && !net) { seat = 0; watch(); }
  wanting.length = 0;
  const box = $('arenas');
  box.innerHTML = `<div class="pick" id="when" role="radiogroup" aria-label="Time of day">${[[0, 'Day'], [1, 'Night'], [2, 'Lights out']].map(([v, n]) => `<button type="button" role="radio" data-w="${v}" aria-checked="${rules.dark === v}">${n}</button>`).join('')}</div><button type="button" id="to-made"><b>Made by cod</b><small>Arenas people have made. Make your own</small></button>` + KINDS.map(([name]) => `<h2>${name}</h2><div>${MAPS.filter((m) => (rules.mode !== 'dinner' || placeFor('dinner', m.id) === m.id) && KINDS.find(([, fits]) => fits(m))[0] === name).map((m) => { const [, word] = SIZES.find(([n]) => m.size <= n); return `<button type="button" data-a="${m.id}" aria-current="${m.id === arenaId()}"><b>${m.name}</b><small>${word}</small></button>`; }).join('')}</div>`).join('');
  if (rules.mode === 'dinner') { $('to-made').remove(); for (const d of box.querySelectorAll('div:empty')) { d.previousElementSibling.remove(); d.remove(); } }
  for (const b of box.querySelectorAll('[data-a]')) b.prepend(pictured(b.dataset.a));
  box.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' });
});
$('arenas').addEventListener('click', (e) => {
  const when = e.target.closest('[data-w]')?.dataset.w;
  if (when !== undefined) { // the same arenas, by day or by night: new pictures of all of them
    setRules({ ...rules, dark: +when });
    wanting.length = 0;
    for (const b of $('when').children) b.setAttribute('aria-checked', b.dataset.w === when);
    for (const b of $('arenas').querySelectorAll('[data-a]')) b.querySelector('canvas')?.replaceWith(pictured(b.dataset.a));
    return;
  }
  const spot = e.target.closest('[data-p]');
  if (spot) { if (line?.found) return; if (!line) return goHome(); wished = spot.dataset.p || null; return practise(); }
  if (e.target.closest('#to-made')) { homeward = false; return openMades(); }
  const id = e.target.closest('[data-a]')?.dataset.a;
  if (!id) return;
  mapId = id;
  setup = made = null;
  store('cod-map', mapId);
  fit();
  if (leading()) plan();
  else if (demo()) watch(); // show it off behind the menu
  backTo();
  showMap();
});
$('sides').addEventListener('change', () => setRules({ ...rules, sides: Number($('sides').value) }));
$('mode').addEventListener('change', () => { const was = arenaId(); setRules({ ...rules, mode: $('mode').value }); fit(); if (demo() && !net && arenaId() !== was) watch(); });

// ---------- arenas people make ----------
// On this device in `cod-made`: { key, doc, at, sid (its number on the server), shared }. The server keeps those that are shared, or saved to an account.
let drafts = (saved('cod-made') ?? []).map?.((d) => ({ ...d, doc: cleanMade(d?.doc) })).filter((d) => d.doc && typeof d.key === 'string') ?? [];
const heldMaps = new Map(); // arenas that may be wanted here, by number
let mades = null; // the server's last answer
let madeBy = 'best', many = 12;
let made = null; // where the arena we picked came from: { id, name, by, shared, mine, made: true }
let editing = null; // the draft in the editor
let trying = false; // is this match a try at what is in the editor?
let sharing = null; // the draft being shared
let linked = null; // the one a link led to
const fromServer = new Map(); // its number there → { doc, map }
/** Hold on to an arena, so that mapById knows it. */
function holdMap(doc) {
  const map = openMade(doc);
  if (map) { heldMaps.delete(map.id); heldMaps.set(map.id, map); for (const id of heldMaps.keys()) if (heldMaps.size > 60 && id !== mapId) heldMaps.delete(id); }
  return map;
}
const keepDrafts = () => store('cod-made', JSON.stringify(drafts));
const editor = gfx && createEditor({ root: $('editor'), canvas, gfx, touch, calm, on: {
  get picked() { return PICKED; },
  leave: () => { editing = null; editor.close(); mode = 'menu'; openMades('mine'); watch(); },
  save(doc) { if (!editing) return; Object.assign(editing, { doc, at: Date.now() }); if (!drafts.includes(editing)) drafts.unshift(editing); keepDrafts(); },
  share: () => { sharing = editing; editing = null; editor.close(); mode = 'menu'; openMades('mine'); watch(); },
  test(doc) {
    const map = holdMap(doc);
    if (!map) return;
    trying = true;
    editor.close();
    const start = (by) => createGame({ level, seed: (Date.now() % 1e9) | 0, map: map.id, rules: by });
    let game = start(ownRules() && others ? others : rules); // our usual rules, not those of whichever battle we looked at last
    if (game.map.id !== map.id) game = start(cleanRules()); // and some modes have an arena of their own, such as C-Day
    game.ents[0].skin = skin;
    enter(game, 0);
  },
} });
/** Open the editor: on a draft, or where we left off after a try. */
function edit(draft) {
  if (draft) editing = draft;
  mode = 'edit';
  $('menu').hidden = $('hud').hidden = $('touch').hidden = true;
  document.body.classList.remove('front', 'champ');
  if (document.pointerLockElement) document.exitPointerLock();
  editor.open(editing.doc, !!draft);
}
const newDraft = (doc) => ({ key: Math.random().toString(36).slice(2, 10), doc, at: Date.now() });
/** The page of arenas people have made. */
let homeward = false; // did we come here from the front page, not from picking an arena?
function openMades(by = madeBy) {
  const [was, over] = [mode, mode === 'over'];
  madeBy = by;
  backTo = net ? () => lobby(over) : homeward ? () => goHome() : openSolo;
  showMenu('Made by cod', '', 'mades', 'back');
  mode = net ? was : 'menu';
  if (over && !net) { seat = 0; watch(); }
  many = 12;
  showMades();
  $('menu').scrollTop = 0;
  fetchMades();
}
async function fetchMades() {
  if (SERVER) try { mades = await ask('made', null, account?.token); } catch (err) { if (!$('mades').hidden) $('note').textContent = err.message; }
  mades = { owner: !!mades?.owner, made: Array.isArray(mades?.made) ? mades.made.filter((m) => typeof m?.id === 'string' && typeof m.name === 'string') : [] };
  const mine = new Set(mades.made.filter((m) => m.mine).map((m) => m.id));
  if (account && SERVER) { let lost = false; for (const d of drafts) if (d.sid && d.by === account.id && !mine.has(d.sid)) { delete d.sid; lost = true; } if (lost) keepDrafts(); } // removed since
  if (!$('mades').hidden) showMades();
}
/** One from the server, whole. */
async function fetchMade(id) {
  if (fromServer.has(id)) return fromServer.get(id);
  const got = await ask(`arena?id=${encodeURIComponent(id)}`, null, account?.token), doc = cleanMade(got.doc), map = doc && holdMap(doc);
  if (!map) throw new Error('That arena doesn’t work in this version.');
  const one = { ...got, name: doc.name, doc, map };
  fromServer.set(id, one);
  return one;
}
function showMades() {
  const list = [], box = $('mades'), mine = madeBy === 'mine';
  if (mine) {
    for (const d of drafts) list.push({ draft: d, name: d.doc.name, size: d.doc.size, at: d.at, ...(mades?.made.find((m) => m.id === d.sid) ?? {}), key: d.key });
    for (const m of mades?.made ?? []) if (m.mine && !drafts.some((d) => d.sid === m.id)) list.push({ ...m, at: m.made });
    list.sort((a, b) => b.at - a.at);
  } else list.push(...[...(mades?.made ?? [])].filter((m) => !m.mine || m.shared).sort(ORDERS[madeBy][1]));
  if (linked) { const i = list.findIndex((m) => m.id === linked.id); if (i >= 0) linked = { ...list.splice(i, 1)[0], sent: true }; list.unshift({ ...linked, sent: true }); }
  const say = (m) => (m.draft && !m.id ? 'Only on this device' : `by ${safe(m.by)}${m.mine && !m.shared ? ', only you see this' : ''} · ${liked(m)} · played ${+m.plays}×`);
  const card = (m, i) => `<li data-i="${i}"><i></i><div><b>${safe(m.name)}</b>${m.sent ? '<small>The one you were sent</small>' : ''}<small>${+m.size * 2 || '?'} m · ${say(m)}</small><p><button type="button" class="yes" data-m="play">${net ? 'Use' : 'Play'}</button>${net ? '' : `<button type="button" data-m="edit">${m.draft || m.mine ? 'Edit' : 'Edit a copy'}</button>`}${m.draft && !net ? `<button type="button" data-m="share">${m.id ? 'Update' : 'Share'}</button>` : ''}${m.id && (!m.mine || m.shared) ? '<button type="button" data-m="link">Link</button>' : ''}${account && !ALPHA && m.id && !m.mine ? [[1, '👍'], [-1, '👎']].map(([v, sign]) => `<button type="button" data-m="${v}" aria-pressed="${m.vote === v}" aria-label="${v > 0 ? 'Like' : 'Dislike'}">${sign} ${v > 0 ? +m.up : +m.down}</button>`).join('') : ''}${m.draft || m.mine || (mades?.owner && m.id) ? '<button type="button" data-m="drop">Remove</button>' : ''}</p></div></li>`;
  const s = sharing;
  box.innerHTML = `${net ? '' : '<button type="button" class="big" data-m="new">Make an arena</button>'}
    ${s ? `<form><b>${s.sid ? 'Update' : 'Share'} your arena</b>${ALPHA ? '<small>This is a test build, so it can’t share. It is safe on this device.</small>' : account ? `<input name="name" minlength="3" maxlength="24" aria-label="Name" autocomplete="off" required><label><input type="checkbox" name="open"${s.shared === false ? '' : ' checked'}>Everyone can find and play it</label><button class="big">${s.sid ? 'Update it' : 'Share it'}</button>` : '<small>An account keeps your arenas, and lets others find them. It is free, and needs no email.</small><button type="button" class="big" data-m="in">Sign in or sign up</button>'}<button type="button" data-m="later">Not now</button></form>` : ''}
    <div class="orders" role="radiogroup" aria-label="Which">${Object.entries(ORDERS).map(([k, [n]]) => `<button type="button" role="radio" data-o="${k}" aria-checked="${k === madeBy}">${n}</button>`).join('')}</div>
    ${!mades && !list.length ? '<p>Fetching…</p>' : list.length ? `<ul>${list.slice(0, many).map(card).join('')}</ul>${list.length > many ? '<button type="button" data-m="more">Show more</button>' : ''}` : `<p>${mine ? 'You haven’t made any yet.' : 'Nobody has shared one yet. Yours could be the first.'}</p>`}`;
  if (s && account && !ALPHA) box.querySelector('[name=name]').value = s.doc.name;
  showMades.list = list;
  wanting.length = 0;
  picturesFor([...box.querySelectorAll('li')].map((li) => [li, list[+li.dataset.i]]));
}
/** Pictures of them, one after another, since each has to be fetched and built first. */
async function picturesFor(all) {
  const mine = (picturesFor.n = (picturesFor.n ?? 0) + 1);
  for (const [li, m] of all) {
    try { const map = m.draft ? holdMap(m.draft.doc) : (await fetchMade(m.id)).map; if (map && li.isConnected) li.querySelector('i').replaceChildren(pictured(map.id)); } catch { /* it has no picture, then */ }
    await new Promise((ok) => setTimeout(ok, 60));
    if (picturesFor.n !== mine || $('mades').hidden) return;
  }
}
/** Play on one from now on. */
function pick(doc, from = null) {
  const map = holdMap(doc);
  if (!map) { $('note').textContent = 'There is no room to swim in that arena yet.'; return false; }
  mapId = map.id;
  setup = null;
  made = from;
  store('cod-map', map.id);
  store('cod-map-doc', JSON.stringify(map.doc));
  if (rules.mode === 'party') setRules({ ...rules, mode: 'solo' });
  fit();
  if (leading()) plan(); else if (demo() && !net) watch();
  return true;
}
/** Before anyone hears of an arena somebody made, whoever runs the match has to have it. */
function bring() {
  const { id, doc } = mapById(arenaId());
  if (!doc || !net || net instanceof Host || net.brought === id) return;
  net.brought = id;
  net.link.send({ k: 'map', doc });
}
const madeLink = (id) => `${location.origin}${location.pathname}#arena=${id}`;
$('makers').addEventListener('click', () => { homeward = true; openMades(drafts.length ? 'mine' : 'best'); });
$('mades').addEventListener('click', async (e) => {
  const b = e.target.closest('button'), d = b?.dataset, m = showMades.list?.[+b?.closest('li')?.dataset.i];
  if (!d) return;
  $('note').textContent = '';
  if (d.o) return openMades(d.o);
  if (d.m === 'new') return edit(newDraft({ ...begin('flat', 26, 0), name: `${account?.name ? `${account.name}’s arena`.replace('’', "'") : 'My arena'}`.slice(0, 24) }));
  if (d.m === 'more') { many += 12; return showMades(); }
  if (d.m === 'in') { afterSignIn = () => openMades('mine'); return accountForm('in'); }
  if (d.m === 'later') { sharing = null; return showMades(); }
  if (!m) return;
  try {
    if (d.m === 'play') { const one = m.draft ? { doc: m.draft.doc } : await fetchMade(m.id); if (pick(one.doc, m.id ? { id: m.id, name: m.name, by: m.by, shared: m.shared !== false, mine: m.mine, made: true } : null)) { if (homeward && !net) openSolo(); else backTo(); showMap(); } }
    if (d.m === 'edit') { if (m.draft) return edit(m.draft); const { doc } = await fetchMade(m.id); edit(newDraft(doc)); if (m.mine) Object.assign(editing, { sid: m.id, by: account.id, shared: m.shared }); }
    if (d.m === 'share') { sharing = m.draft; showMades(); $('menu').scrollTop = 0; }
    if (d.m === 'link') await passOn(madeLink(m.id), `Play ${m.name} in Cod`);
    if (+d.m) { await vote(Object.assign(m, { made: true }), +d.m); const same = mades?.made.find((q) => q.id === m.id); if (same) Object.assign(same, { up: m.up, down: m.down, vote: m.vote }); showMades(); }
    if (d.m === 'drop') {
      if (d.sure === undefined) { d.sure = ''; b.textContent = m.id && m.draft ? 'Remove for everyone?' : 'Remove?'; return; }
      if (m.id && !ALPHA) await ask('unmade', { id: m.id }, account?.token);
      if (m.draft) { drafts = drafts.filter((q) => q !== m.draft); keepDrafts(); }
      fetchMades();
    }
  } catch (err) { $('note').textContent = err.message; }
});
$('mades').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements, d = sharing;
  $('note').textContent = '';
  try {
    const doc = cleanMade({ ...d.doc, name: f.name.value }), again = d.sid && d.by === account.id;
    const { id } = await ask('made', { ...(again ? { id: d.sid } : {}), doc, shared: f.open.checked }, account.token);
    Object.assign(d, { doc, sid: id, by: account.id, shared: f.open.checked });
    if (!drafts.includes(d)) drafts.unshift(d);
    keepDrafts();
    fromServer.delete(id);
    sharing = null;
    $('note').textContent = f.open.checked ? 'Shared. Tap Link to send it to somebody.' : 'Saved to your account.';
    await fetchMades();
  } catch (err) { $('note').textContent = err.message; }
});
/** Give somebody a link, however this device does that. */
async function passOn(url, text) {
  try {
    if (navigator.share && touch) await navigator.share({ title: 'Cod', text, url });
    else { await navigator.clipboard.writeText(url); $('note').textContent = 'Link copied.'; }
  } catch (err) { if (err.name !== 'AbortError') $('note').textContent = url; }
}
/** Somebody followed a link to an arena. */
async function visitMade(id) {
  openMades('best');
  $('note').textContent = 'Fetching the arena…';
  try { const one = await fetchMade(id); linked = { ...one, size: one.doc.size }; $('note').textContent = ''; if (!$('mades').hidden) showMades(); } catch (err) { $('note').textContent = err.message; }
}

// ---------- gore ----------
function setGore(on) {
  gory = on;
  sound.gory(on && gore.level > 0);
  $('gore').textContent = `Gore: ${on ? 'on' : 'off'}`;
  $('gore').setAttribute('aria-checked', on);
  $('gorecam').textContent = '';
  gore.clear();
}
/** How the arena is drawn: for this device alone. */
function setLook(v) {
  setLevel(v);
  $('look').textContent = `Buildings: ${STEPS[lookOf()][0]}`;
  $('look').title = STEPS[lookOf()][1];
  built = null; // draw it all again
  finest();
}
$('look').addEventListener('click', () => { setLook((lookOf() + 1) % STEPS.length); store('cod-look', String(lookOf())); tell(STEPS[lookOf()][1]); });
flip('harm', 'Body damage', () => gore.marking, (v) => { gore.marking = v; store('cod-harm', v ? '' : 'off'); });
$('gore').addEventListener('click', () => { setGore(!gory); store('cod-gore', gory ? '1' : ''); });

// ---------- controls ----------
const keys = new Set();
let scoped = false, zoom = 0; // looking down the Long cod's scope, or in Hard Cod any gun's sights, and how far in we are, 0 to 1
const hard = () => !!g?.rules.hard;
const FAR = 0.8, NEAR = 0.32, GUN = 0.68; // how much of the view the scope takes away, and the sights
const closer = () => zoom * (self()?.tank ? GUN : self()?.w === 8 ? FAR : gunOf(self() ?? {})?.zoom ?? NEAR);
/** Does this one look down the sights, by holding the other button? With a scope, through it. */
const aims = (e = self()) => hard() || (e.w >= PRIME && !!gunOf(e)), through = (e) => e.w === 8 || gunOf(e)?.optic > 1;
/** In Hard Cod the mouse is held, not clicked: left fires, right brings the sights up, and both at once work. */
const sighting = () => hard() && !!self().tank && !!modelOf(tankOf(g, self())).shell; // in Hard Cod whoever has a cannon has a sight for it
function squeeze(e) { const fire = !!(e.buttons & 1), up = !!(e.buttons & 2); if (self().tank && !sighting()) { input.fire = fire; return; } if (up !== scoped) sound.change(); input.fire = fire; scoped = up; input.deep = up; }
const squeezing = (e) => e.pointerType === 'mouse' && mode === 'play' && !trip && !fly && aims() && !pointing && !!document.pointerLockElement && !self().dead;
const look = (dx, dy, k) => {
  k *= (1 - 0.98 * closer()) * ((feel.look * (1 - zoom) + feel.scope * zoom) / 100) * (touch && before ? 1.9 : 1); // the firing thumb hasn't far to go
  looked = clock;
  input.yaw -= dx * k;
  input.pitch = Math.max(-1.3, Math.min(1.3, input.pitch - dy * k));
};
/** A key, or a spare button of the mouse. From here on it goes by what it is for, whichever key that is on (keys.js); `raw` is the key itself, for what can't be changed. */
function onKey(e) {
  const raw = e.code, code = meant(bound, raw);
  if (raw === 'Escape') pause();
  if (mode !== 'play') return;
  if (trip && ['Space', 'Enter'].includes(raw)) { e.preventDefault(); return skipTour(); }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(raw)) e.preventDefault();
  if (!fly && mode === 'play' && !e.repeat && ['KeyE', 'KeyQ'].includes(raw) && watched()) return nextMate(raw === 'KeyE' ? 1 : -1);
  if (fly) { if (!e.repeat) { if (raw === 'KeyE') follow(1); if (raw === 'KeyQ') follow(-1); if (raw === 'KeyR') swap(); } keys.add(code); return; }
  if (['KeyG', 'KeyQ'].includes(code) && !e.repeat) input.toss = true;
  if (['KeyF', 'KeyV'].includes(code) && !e.repeat) input.slap = true;
  if (code === 'KeyE' && !e.repeat) input.grab = true;
  if (code === 'KeyR' && !e.repeat) { if (self().tank) input.load = true; else input.refill = true; } // in a tank, the other kind of shell
  if (code === 'KeyH' && !e.repeat) input.call = true;
  if (code === 'KeyB' && !e.repeat) point();
  if (study && !study.done) { if (/^(Digit|Numpad)[1-4]$/.test(code) && !e.repeat) { e.preventDefault(); return reply(+code.slice(-1) - 1); } if (['Space', 'Enter'].includes(raw) && !e.repeat) { e.preventDefault(); return onwards(); } }
  if (picksKit() && !e.repeat && (front(g) || six(g)) && /^Digit[56]$/.test(code)) { const t = +code[5] - 5; if (t !== self().team) pickSide(t); return; }
  if (picksKit() && !e.repeat && !six(g)) { const map = !!self().dead && g.sectors.length > 0 && !front(g); if (map && raw === 'KeyC') return suit((classOf(self()) + 1) % CLASSES.length); if (!map && /^Digit[1-4]$/.test(code)) return suit(+code[5] - 1); }
  if (/^Digit\d$/.test(code) && self().dead && g.sectors.length) return choose(+code[5] - 1);
  if (code === 'KeyL' && !e.repeat && (g.range || (picksOwn(g, self()) && !six(g)))) return armsNow();
  if (code === 'KeyZ' && !e.repeat) input.blast = true;
  if (code === 'KeyN' && !e.repeat) input.torch = true;
  if (code === 'KeyT' && !e.repeat && carries(g, self())) return otherPouch();
  if (/^Digit[12]$/.test(code) && carries(g, self())) return take(PRIME + +code[5] - 1);
  if (/^Digit\d$/.test(code)) take((+code[5] + 9) % 10);
  keys.add(code);
}
addEventListener('keydown', onKey);
for (const [type, down] of [['mousedown', true], ['mouseup', false], ['auxclick', false]]) addEventListener(type, (e) => { // the middle button and those at the side
  if (![1, 3, 4].includes(e.button) || (mode !== 'play' && !learningKey)) return;
  const code = `Mouse${e.button}`;
  e.preventDefault();
  if (down && learningKey) learnKey(code); else if (down) onKey({ code, repeat: false, preventDefault() {} }); else keys.delete(meant(bound, code));
});
/** Where to come back to: a sector, or -1 for home. */
function choose(s) {
  if (front(g)) return;
  if (pitched(g)) return; // they all come from home
  if (s !== -1 && g.sectors[s]?.own !== self().team) { tell(g.sectors[s] ? `We don’t hold ${letter(s)}` : 'There is no such sector'); return; }
  self().want = s;
  if (net && !(net instanceof Host)) net.link.send({ k: 'want', s });
  sound.change();
}
/** Where on the big map a finger or the mouse is, from 0 to 1. */
const overPlan = (e) => { const r = $('plan').getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const side = () => (g.teams ? self().team : 1); // whose home is at the bottom of the map
/** The big guns: put the cross there. */
const lay = ([u, v]) => { mark2 = [u, v].map((n) => Math.max(0.01, Math.min(0.99, n))); plannedAt = 0; };
/** And fire. */
function fireThere() {
  const at = offPlan(g, side(), ...mark2), lim = g.map.size - 1.5;
  if (g.map.within && !g.map.within(at.x, at.z, 1)) { sound.change(); return tell('That is outside the arena'); }
  input.strike = { x: Math.max(-lim, Math.min(lim, at.x)), z: Math.max(-lim, Math.min(lim, at.z)) };
  pointing = false;
  struck = clock;
}
$('plan').addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || !pointing) return;
  e.preventDefault();
  e.stopPropagation();
  $('plan').setPointerCapture(e.pointerId);
  lay(overPlan(e));
});
$('plan').addEventListener('pointermove', (e) => { if (pointing && $('plan').hasPointerCapture(e.pointerId)) lay(overPlan(e)); });
$('plan').addEventListener('pointerup', (e) => { if (pointing && $('plan').hasPointerCapture(e.pointerId) && overPlan(e).every((n) => n > -0.04 && n < 1.04)) fireThere(); });
$('plan').addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || pointing || !self().dead || !g.sectors.length || front(g)) return;
  e.preventDefault();
  e.stopPropagation();
  const r = $('plan').getBoundingClientRect(), s = tapped(g, self().team, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  if (s !== null) choose(s);
});
/** Can a class be picked now? While you are out, or before it begins. */
const picksKit = () => mode === 'play' && (g.rules.kits === 1 || (picksOwn(g, self()) && !six(g)) || (six(g) && (touring(g) || !self().team))) && !fly && !demo() && !g.winner && (touring(g) || atBox(g, self()) || (!!self().dead && clock - diedAt > 0.7));
/** Pick one. */
function suit(k) {
  if (!pickClass(g, self(), k)) return;
  if (net && !(net instanceof Host)) net.link.send({ k: 'kit', s: k });
  if (touring(g)) input.w = self().w;
  sound.change();
}
/** C-Day: attack or defend. What you pick is what you are given next time, too. */
function pickSide(t) {
  if (six(g)) { if (!self().dead) store('cod-six-side', String(t)); } else store('cod-side', String(t));
  if (net && !(net instanceof Host)) net.link.send({ k: 'side', s: t });
  else { const moved = crossOver(g, self(), t); if (moved && net) { net.sides[seat] = t; for (const i of moved) net.tell(net.everyone(i)); } if (moved && (touring(g) || six(g))) input.w = self().w; }
  sound.change();
}
let sided2 = null; // the match we have asked in
/** The classes, to come back as or to begin as. */
function showKit() {
  if (mode === 'play' && six(g) && !fly && sided2 !== g) { sided2 = g; const t = store('cod-six-side'); if (['0', '1'].includes(t) && touring(g) && +t !== self().team) pickSide(+t); }
  if (mode === 'play' && !fly && !demo() && picksOwn(g, self()) && !self().dead && armed !== g) { armed = g; carry(cleanLoadout(saved('cod-loadout'))); }
  if (mode === 'play' && front(g) && !fly && sided2 !== g) { sided2 = g; const t = store('cod-side'); if (['0', '1'].includes(t) && +t !== self().team) pickSide(+t); }
  const me = self(), on = picksKit(), c = $('kit'), early = touring(g), map = g.sectors.length && !front(g) && !early; // the big map is up as well, and has the numbers
  if (c.hidden === on) c.hidden = !on;
  if (!on) return;
  c.classList.toggle('aside', !!map);
  c.classList.toggle('own', carries(g, me) && !early); // above the thumbs' buttons, on a phone held upright
  if (picksOwn(g, me) && !six(g)) {
    const now = cleanLoadout(g.road ? me.lo : me.next ?? me.lo), html = `<button type="button" data-arms>${kbd('loadout')}Loadout<small>${ARMS[now[0]].name}, ${ARMS[now[2]].name}</small></button>${((all) => (all.some(Boolean) ? `<div class="favs">${all.map((l, n) => (l ? `<button type="button" data-fav="${n}" aria-pressed="${same(l, now)}" aria-label="Favourite ${n + 1}: ${short(l)}, ${ARMS[l[2]].name}"><b>${n + 1}</b><small>${short(l)}</small></button>` : '')).join('')}</div>` : ''))(favourites())}`;
    if (kitted !== html) c.innerHTML = kitted = html;
    return;
  }
  if (six(g)) {
    const html = early ? `<div role="radiogroup" aria-label="Side">${['The Six', `The ${g.rules.cods - g.rules.squad}`].map((s, t) => `<button type="button" role="radio" aria-checked="${me.team === t}" data-side="${t}">${touch ? '' : `<kbd>${t + 5}</kbd> `}${s}</button>`).join('')}</div>` : `<button type="button" data-side="1">${touch ? '' : '<kbd>6</kbd> '}Fight on for the others<small>With a Codsket. Or watch your team</small></button>`;
    if (kitted !== html) c.innerHTML = kitted = html;
    return;
  }
  const now = classOf(me), html = `${front(g) ? `<div role="radiogroup" aria-label="Side">${['Attack', 'Defend'].map((s, t) => `<button type="button" role="radio" aria-checked="${me.team === t}" data-side="${t}">${touch ? '' : `<kbd>${t + 5}</kbd> `}${s}</button>`).join('')}</div>` : ''}<p>${early ? 'Begin as' : map || g.bomb ? 'Next life, as' : `Back in ${Math.ceil(me.dead)}, as`}${map && !touch ? ' (C for the next)' : ''}</p>${CLASSES.map((k, i) => `<button type="button" role="radio" aria-checked="${i === now}" data-k="${i}">${touch || map ? '' : `<kbd>${i + 1}</kbd> `}${k.name}<small>${(armsOf(g, me) ? k.other : k.guns).map(([w, n]) => `${WEAPONS[w].name} ×${n}`).join(', ')} · ${k.nades} grenade${k.nades > 1 ? 's' : ''}</small></button>`).join('')}`;
  if (c.innerHTML !== html && kitted !== html) c.innerHTML = kitted = html;
}
let pounded = 0; // when the last shell from the ships landed
const boomed = []; // how lately each of them fired
let kitted = '', heard = -1; // what is on the buttons, and the last shell we heard coming
$('kit').addEventListener('pointerdown', (e) => { if (e.target.closest('[data-arms]')) { e.preventDefault(); e.stopPropagation(); return armsNow(); } const f = e.target.closest('[data-fav]')?.dataset.fav; if (f !== undefined) { e.preventDefault(); e.stopPropagation(); const l = favourites()[+f]; if (l) { carry(l); sound.change(); } return; } const k = e.target.closest('[data-k]')?.dataset.k, t = e.target.closest('[data-side]')?.dataset.side; if (t !== undefined) { e.preventDefault(); e.stopPropagation(); if (+t !== self().team) pickSide(+t); } if (k !== undefined) { e.preventDefault(); e.stopPropagation(); suit(+k); } });
let plannedAt = 0;
/** The map in the corner, on arenas big enough to get lost in, and with sectors everywhere. While you are out it is where you pick your way back. */
function showPlan() {
  showKit();
  const on = mode === 'play' && !g.winner && !touring(g) && (pointing || g.sectors.length > 0 || (g.map.size > 70 && !g.wave)), me = self(), picking = on && !fly && !!me.dead && g.sectors.length > 0 && !front(g) && clock - diedAt > 0.7, big = picking || pointing, c = $('plan');
  c.hidden = !on;
  document.body.classList.toggle('mapped', on);
  $('back-at').hidden = !big;
  if (!on) document.body.classList.remove('choosing', 'pointing');
  if (!on || clock - plannedAt < (big ? 0.05 : 0.1)) return;
  plannedAt = clock;
  c.classList.toggle('wide', big);
  document.body.classList.toggle('pointing', pointing);
  document.body.classList.toggle('choosing', big);
  const n = Math.round((pointing ? 400 : big ? 300 : 110) * Math.min(2, devicePixelRatio || 1));
  if (c.width !== n) c.width = c.height = n;
  const want = picking ? returnTo(g, me) : undefined, team = side();
  const foes = pointing ? g.ents.filter((e) => !e.off && !e.dead && e !== me && !allies(g, e, me) && (e.zombie || clock - (noises.get(e.id) ?? -9) < 4)).map((e) => [e.x, e.z]) : [];
  drawPlan(c, g, me, { big, want, team, watching: !!fly, strike: pointing ? { ...offPlan(g, team, ...mark2), r: WIDE } : null, foes });
  if (pointing) $('back-at').textContent = touch ? 'Slide to a spot and let go to fire' : 'Move the mouse, click to fire. Right-click to put it off';
  else if (big && pitched(g)) $('back-at').textContent = `You march again in ${Math.ceil(me.dead)}, with the others`;
  else if (big) $('back-at').textContent = `Back at ${want < 0 ? 'home' : letter(want)} in ${Math.ceil(me.dead)}. ${touch ? 'Tap a sector you hold' : `Press 1 to ${g.sectors.length} for a sector, 0 for home`}`;
}
/** Fire on the floor: cod of flame, standing on their tails and swaying. */
function flames(list, c) {
  const r = cloudSize(c, g.t), slow = calm ? 0.5 : 1;
  for (let i = 0; i < (touch ? 20 : 30); i++) {
    const a = i * 2.4, out = Math.sqrt((i + 0.5) / 30) * r, x = c.x + Math.cos(a) * out, z = c.z + Math.sin(a) * out, y = floorAt(g.map, x, z, c.y + 0.3), tall = (0.95 + 0.4 * Math.sin(clock * 3.2 * slow + i * 1.7)) * (1.25 - out / Math.max(0.1, r) * 0.6) * Math.min(1, r);
    if (Math.abs(y - c.y) < 1.2) put(list, [x, y + tall * 0.45, z], [a + clock * 0.4 * slow, HALF_PI + Math.sin(clock * 4 * slow + i) * 0.18, 0], [0.34, 0.42, tall], i % 3 === 0 ? [1.3, 0.95, 0.25] : i % 3 === 1 ? [1.25, 0.5, 0.06] : [1.1, 0.22, 0.03], { plain: 1, flash: g.rules.dark ? 0.1 : 0.04, wiggle: 0.8, speed: 9 * slow, phase: i });
  }
}
const streaks = []; // tracers on their way, as they are seen: slower than the bullet, or nobody would see them
const MOUTH = [0, -0.27, 1.45]; // of the copter's gun, as drawHands draws it: across, up and ahead
const ORANGE = [1.5, 0.45, 0.04], RED = [1.5, 0.16, 0.1]; // over 1: brighter than any paint
/** A tracer: a very thin line of light with a faint glow round it, `long` metres with its middle at `at`. As thin to the eye however far off. */
function gleam(list, glassy, at, turn, long, hue) {
  const w = 0.005 + Math.hypot(...at.map((v, i) => v - lens[i])) * 0.0036;
  put(list, at, turn, [w, w * 1.1, long], hue, { plain: 1, flash: 0.12 });
  put(glassy, at, turn, [w * 2.8, w * 3, long * 1.06], hue, { plain: 1, flash: 0.12 });
}
const paceOf = (s) => (s.hop ? 45 : s.hue ? 120 : 260);
/** Each a long cod of light, going to wherever the bullet went. */
function glowing(list, glassy) {
  for (let i = streaks.length; i--;) if (clock - streaks[i].t > streaks[i].far / paceOf(streaks[i]) + 0.05) streaks.splice(i, 1);
  for (const s of streaks) {
    if (s.t > clock) continue; // has yet to bounce
    const d = Math.min(s.far, (clock - s.t) * paceOf(s) + (s.hop ? 0.6 : 2)), long = Math.min(s.hop ? 3 : s.hue ? 14 : 6, d * (s.hue ? 1 : 0.8)), at = [0, 1, 2].map((i) => s.from[i] + s.d[i] * (d - long / 2)), turn = [Math.atan2(-s.d[0], -s.d[2]), Math.asin(s.d[1]), 0];
    gleam(list, glassy, at, turn, long, s.hue ?? ORANGE);
  }
}
const hops = new Map(); // when each bouncing mine jumped, as we saw it
const POUCH = ['#8fae5a', '#d8b24a', '#ffffff', '#aab4bb', '#66794a', '#8a7350', '#e8eef2', '#55643a', '#dcd2ae', '#e8742a', '#5c9e57']; // frag, high explosive, phosphorus, smoke, the two mines, flash, the big mine, a charge, fire
/** The other kind of grenade. */
function otherPouch() { const me = self(); if (!carries(g, me) || me.dead) return; me.second = me.second ? 0 : 1; sound.change(); }
$('torch').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') input.torch = true; });
$('bang').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') input.blast = true; });
$('pouch').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') otherPouch(); });
/** Hold another weapon, if there is anything left in it. */
function take(w) {
  const me = self();
  if (w === input.w || me.charge > 0 || !usable(g, me, w)) return;
  input.w = w;
  sound.change();
}
const tubes = new Map(); // who has fired a rocket launcher, when, and how long the next rocket takes to put in
const STAGES = [[0.5, 'slurp'], [0.77, 'clunk'], [0.84, 'twist']];
/** How far they are through that, 0 to 1. Our own is heard. */
function loading(id) {
  const t = tubes.get(id);
  if (!t) return 1;
  const k = (clock - t.t) / t.secs;
  if (id === seat && mode === 'play') while (STAGES[t.beat ?? 0] && k >= STAGES[t.beat ?? 0][0]) { sound.fuss(STAGES[t.beat ?? 0][1]); t.beat = (t.beat ?? 0) + 1; }
  if (k < 0 || k >= 1) { tubes.delete(id); return 1; }
  return k;
}
// Whenever a weapon comes into our hands, it gets put together. Only for show: firing cuts it short.
let held = 0; // the weapon we had in the last picture
let rig = null; // { w, t, beat }: being put together since t. beat: how many of its noises have been made
const FUSS = { 1: 0.9, 2: 0.8, 3: 0.75, 4: 0.8, 5: 1, 6: 0.9, 7: 1.15, 8: 1, 9: 1.1, 10: 0.7 }; // seconds
const NOISES = { 1: [[0.3, 'click'], [0.5, 'click'], [0.7, 'clunk']], 2: [[0.45, 'slurp'], [0.8, 'clunk']], 3: [[0.35, 'click'], [0.5, 'click'], [0.86, 'clunk']], 4: [[0.1, 'whip'], [0.85, 'clunk']], 5: [[0.1, 'click'], [0.45, 'slurp'], [0.75, 'clunk'], [0.92, 'ding']], 6: [[0.1, 'whirr'], [0.3, 'whirr'], [0.5, 'whirr'], [0.7, 'whirr'], [0.92, 'clunk']], 7: [[0.32, 'twist'], [0.47, 'twist'], [0.62, 'twist'], [0.77, 'twist'], [0.92, 'clunk']], 8: [[0.3, 'clunk'], [0.55, 'bolt']], 9: [[0.12, 'cord'], [0.45, 'cord'], [0.8, 'rev']], 10: [[0.3, 'click'], [0.75, 'clunk']] };
/** How far through that we are, 0 to 1. 1 is done, or nothing to do. */
function fuss(me, w) {
  if (w !== held && !calm && FUSS[w]) rig = { w, t: clock, beat: 0 };
  held = w;
  if (!rig) return 1;
  if (Number.isFinite(window.__cod.pose)) rig.t = clock - window.__cod.pose * FUSS[rig.w]; // held still, for a photograph
  const k = (clock - rig.t) / FUSS[rig.w], all = NOISES[rig.w];
  if (rig.w !== w || k >= 1 || (me.cool > 0.05 && clock - rig.t > 0.1) || me.charge > 0 || me.dead) { rig = null; return 1; }
  while (all[rig.beat] && k >= all[rig.beat][0]) sound.fuss(all[rig.beat++][1]);
  return k;
}
/** From 0 to 1 as k goes from a to b, gently. */
const part = (k, a, b) => { const t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
let wheel = 0;
addEventListener('wheel', (e) => {
  if (mode !== 'play' || clock - wheel < (fly ? 0.03 : 0.15) || !e.deltaY) return;
  wheel = clock;
  if (fly) { fly.speed = Math.max(3, Math.min(45, fly.speed * (e.deltaY > 0 ? 0.85 : 1.18))); return; }
  const n = WEAPONS.length;
  for (let i = 1; i < n; i++) { const w = (input.w + (e.deltaY > 0 ? i : n - i)) % n; if (usable(g, self(), w)) return take(w); }
}, { passive: true });
addEventListener('keyup', (e) => { keys.delete(meant(bound, e.code)); keys.delete(e.code); });
addEventListener('blur', () => { keys.clear(); input.fire = false; });
let locked = false;
document.addEventListener('pointerlockchange', () => {
  if (locked && !document.pointerLockElement) pause(); // Escape releases the mouse
  locked = !!document.pointerLockElement;
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

const fingers = new Map(); // pointer id → { role, x, y, ox, oy }
const home = () => { $('stick').style.cssText = ''; $('knob').style.transform = ''; };
let pointing = false, struck = -9, mark2 = [0.5, 0.5]; // choosing where the big guns should fire, when we last told them, and where on the map the cross is
const noises = new Map(); // who fired, and when: they show on the map while we choose
/** Start pointing, or think better of it. */
function point() {
  const me = self();
  if (pointing || !me.salvo || me.dead || g.salvo || fly || gunning(g, me)) pointing = false; else { pointing = true; lay(onPlan(g, side(), me.x, me.z)); input.fire = false; }
  scoped = false;
  sound.change();
}
function press(e, role) {
  if (mode !== 'play' || trip || (e.pointerType === 'mouse' && ![0, 2].includes(e.button))) return;
  e.preventDefault();
  if (pointing && (role === 'fire' || (e.pointerType === 'mouse' && document.pointerLockElement))) { // fire: there. The other button: never mind
    if (e.button === 2) return point();
    if (role === 'fire' && touch) tell('Pick a spot on the map'); else fireThere();
    return;
  }
  if (self().tank && !self().dead && (role === 'toss' || (!sighting() && (role === 'deep' || (e.pointerType === 'mouse' && e.button === 2))))) { input.load = true; return; } // the other kind of shell. In Hard Cod that button is for the sight, so it is on another
  if (sighting() && !self().dead && role === 'deep') { scoped = !scoped; sound.change(); return; }
  if (squeezing(e)) return squeeze(e);
  if (!fly && mode === 'play' && watched() && e.pointerType === 'mouse') return nextMate(e.button === 2 ? -1 : 1);
  if (fly && e.pointerType === 'mouse' && document.pointerLockElement) return e.button === 2 ? swap() : follow(1);
  if (e.pointerType === 'mouse' && e.button === 2 && !other(g, self().w)) { input.toss = true; return; }
  if ((self().w === 8 || (aims() && !slapping(g, self()))) && !self().dead && (role === 'deep' || (e.pointerType === 'mouse' && e.button === 2)) && !gunning(g, self())) { scoped = !scoped; sound.change(); return; } // up to the eye, or down
  if (e.pointerType === 'mouse') input.deep = e.button === 2; // the weapon's other way of firing
  if (e.pointerType === 'mouse') { input.fire = true; if (!document.pointerLockElement) { fingers.set(e.pointerId, { role: 'look', x: e.clientX, y: e.clientY }); try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* keep dragging */ } } return; }
  fingers.set(e.pointerId, { role, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY });
  if (role === 'move') $('stick').style.cssText = `left:${e.clientX / reach}px;top:${e.clientY / reach}px;bottom:auto`;
  if (role === 'fire') Object.assign(input, { fire: true, deep: false });
  if (role === 'deep') Object.assign(input, { fire: true, deep: true });
  if (role === 'jump') input.jump = true;
  if (role === 'toss') input.toss = true;
  if (role === 'slap') input.slap = true;
  if (role === 'slide') input.slide = true;
}
canvas.addEventListener('pointerdown', (e) => press(e, e.clientX < innerWidth * 0.45 && ![...fingers.values()].some((f) => f.role === 'move') ? 'move' : 'look'));
$('fire').addEventListener('pointerdown', (e) => press(e, 'fire'));
$('toss').addEventListener('pointerdown', (e) => press(e, 'toss'));
$('strike').innerHTML = `${salvoIcon}<span><b></b><small></small></span>`;
$('strike').addEventListener('pointerdown', (e) => { if (mode === 'play') { e.preventDefault(); e.stopPropagation(); point(); } });
$('grab').addEventListener('pointerdown', (e) => { if (mode === 'play') { e.preventDefault(); e.stopPropagation(); input.grab = true; } });
$('armour').innerHTML = `${tankIcon}<span><b></b><small></small><i></i></span>`;
$('armour').addEventListener('pointerdown', (e) => { if (mode === 'play') { e.preventDefault(); e.stopPropagation(); input.grab = true; } });
$('chop').innerHTML = `${copterIcon}<span><b></b><small></small></span>`;
$('chop').addEventListener('pointerdown', (e) => { if (mode === 'play') { e.preventDefault(); e.stopPropagation(); input.call = true; } });
for (const k of ['jump', 'slap', 'slide', 'deep']) $(k).addEventListener('pointerdown', (e) => press(e, k));
$('guns').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b && mode === 'play') { e.preventDefault(); take(+b.dataset.w); } });
addEventListener('pointermove', (e) => {
  if (mode !== 'play') return;
  if (pointing && document.pointerLockElement) { const wide = $('plan').clientWidth || 300; return lay([mark2[0] + e.movementX / wide, mark2[1] + e.movementY / wide]); }
  if (e.pointerType === 'mouse' && e.button === 2 && e.buttons & 2 && self().tank && !self().dead && !sighting()) input.load = true;
  if (squeezing(e) && e.button !== -1) squeeze(e); // a second button, while the first is down, comes as a move
  if (document.pointerLockElement) return look(e.movementX, e.movementY, 0.0023);
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (f.role === 'move') {
    const dx = e.clientX - f.ox, dy = e.clientY - f.oy;
    const d = Math.hypot(dx, dy), k = Math.min(1, d / (46 * reach));
    input.x = d ? (dx / d) * k : 0;
    input.z = d ? (-dy / d) * k : 0;
    $('knob').style.transform = `translate(${input.x * 40}px,${-input.z * 40}px) rotate(${d > 6 ? Math.atan2(dy, dx) + Math.PI : 0}rad)`;
  } else if (high && ['fire', 'deep'].includes(f.role)) { /* that finger only fires: a thumb is aiming */ } else look(e.clientX - f.x, e.clientY - f.y, e.pointerType === 'mouse' ? 0.004 : 0.0062);
  f.x = e.clientX;
  f.y = e.clientY;
});
const release = (e) => {
  if (e.pointerType === 'mouse') { input.fire = input.deep = false; if (aims()) scoped = false; }
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (f?.role === 'move') { input.x = input.z = 0; home(); }
  if (['fire', 'deep'].includes(f?.role)) input.fire = input.deep = false;
  if (f?.role === 'jump') input.jump = false;
  if (f?.role === 'slide') input.slide = false;
};
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, release);
document.addEventListener('touchstart', (e) => mode === 'play' && e.target.closest('#view,.key,#guns') && e.preventDefault(), { passive: false });

// ---------- heads-up display, also cod ----------
$('knob').innerHTML = codIcon('#ffd76a');
$('fire').innerHTML = codIcon('#ff7a70');
$('jump').innerHTML = codIcon('#7ad0ff');
/** The gun in hand, brought up to the eye: turned straight, moved to the middle, and with sights, a post between two others. */
const EYED = { 0: [-0.01, 0.01, -0.68, 0.2, 0.12, 0.17], 2: [0.02, -0.02, -0.74, 0.09, 0.05, 0.18], 3: [0.01, -0.01, -0.86, 0.06, 0.05, 0.15], 6: [0, 0.02, -1.02, 0.05, 0.03, 0.17], 7: [0, 0, -0.62, 0.07, 0.03, 0.125], 10: [0, -0.03, -0.9, 0.07, 0.04, 0.14], ...Object.fromEntries([11, 12, 13, 14].map((w) => [w, [-0.01, 0, -0.72, 0.1, 0.06, SIGHTED[w] * 0.78]])) }; // where it is held, how it is turned, and how far its top is above its middle
function toEye(gun, w, [gx, gy], k, dot = false) {
  const [x, y, z, yaw, pitch, top] = EYED[w], u = k * k * (3 - 2 * k), c = Math.cos(-yaw * u), s = Math.sin(-yaw * u), a = Math.cos(-pitch * u), b = Math.sin(-pitch * u);
  const turn = (v) => { const p = c * v[0] + s * v[2], q = -s * v[0] + c * v[2]; return [p, a * v[1] - b * q, b * v[1] + a * q]; };
  for (let i = 0; i < gun.length; i += 24) {
    for (const o of [0, 4, 8]) { const t = turn(gun.slice(i + o, i + o + 3)); for (let j = 0; j < 3; j++) gun[i + o + j] = t[j]; }
    const p = turn([gun[i + 12] - gx - x, gun[i + 13] - gy - y, gun[i + 14] - z]);
    gun[i + 12] = p[0] + (gx + x) * (1 - u); gun[i + 13] = p[1] + (gy + y) * (1 - u) - (top + 0.02) * u; gun[i + 14] = p[2] + z - 0.1 * u;
  }
  if (u < 0.6) return;
  if (dot) return void put(gun, [0, 0, -1.2], [0, HALF_PI, 0], [0.011, 0.013, 0.017], [1, 0.1, 0.06], { plain: 1, flash: 0.5 }); // the spark goes exactly where it points
  const up = kick * 0.012, dark = [0.07, 0.07, 0.08], far = w === 2 ? -1.15 : -1.25; // the tip of the far post is exactly where it goes
  put(gun, [0, up - 0.032, far], [0, HALF_PI, 0], [0.016, 0.018, 0.064], [0.9, 0.5, 0.12], { plain: 1, flash: 0.1 });
  for (const n of [-1, 1]) put(gun, [n * 0.03, up * 0.6 - 0.03, -0.62], [0, HALF_PI, 0], [0.016, 0.02, 0.055], dark, { plain: 1 });
}
/** A crosshair for each weapon, made of cod: [angle, distance, size, turn, how much it spreads]. */
const SIGHTS = [
  [0, 90, 180, 270].map((a) => [a, 13, 24, 0, 1]), // the cod gun: opens as it sprays
  [[0, 10, 50, 0, 1], [180, 10, 50, 0, 1], [0, 0, 9, 0, 0]], // the railcod: two long ones that close on a small one
  [[90, 16, 26, 0, 0], [205, 27, 28, 0, 0], [335, 27, 28, 0, 0], [90, 42, 18, 0, 0], [90, 62, 12, 0, 0]], // rockets: with marks for the drop
  Array.from({ length: 10 }, (_, i) => [i * 36, 0, 22, 90, 1]), // the shotgun: a ring as wide as its pellets
  [[0, 24, 44, 0, 0], [180, 24, 44, 0, 0], [30, 44, 16, 90, 0], [150, 44, 16, 90, 0], [210, 44, 16, 90, 0], [330, 44, 16, 90, 0]], // a plate, from the side
  [45, 135, 225, 315].flatMap((a) => [[a, 46, 24, 45, 0], [a, 46, 24, -45, 0]]), // the microwave: the corners of its door
  Array.from({ length: 8 }, (_, i) => [i * 45, 3, 18, 0, 1]), // the minigun: a wide ring, pointing in
  [[60, 5, 15, 0, 1], [180, 5, 15, 0, 1], [300, 5, 15, 0, 1]], // the Whispercod: three small ones, close together
  [[0, 14, 34, 0, 1], [180, 14, 34, 0, 1], [90, 14, 34, 0, 1]], // the Long cod, from the hip: a post and two wings
  [[200, 26, 26, 70, 0], [230, 26, 26, 70, 0], [260, 26, 26, 70, 0], [290, 26, 26, 70, 0], [320, 26, 26, 70, 0], [340, 26, 26, 70, 0]], // the Codsaw: a row of teeth
  [[90, 12, 30, 0, 1], [0, 20, 14, 90, 1], [180, 20, 14, 90, 1]], // the Codsket: a post below, and a pin each side
];
SIGHTS[FREEZER] = [0, 60, 120, 180, 240, 300].map((a) => [a, 16, 18, 0, 0]); // a snowflake, near enough
SIGHTS[BOW] = [[0, 12, 24, 0, 0], [180, 12, 24, 0, 0], [90, 12, 14, 90, 0], [90, 26, 12, 90, 0], [90, 42, 10, 90, 0]]; // marks for the drop
let sight = -1;
/** Show the right one, as open as the weapon is wild. height: of the screen, for the angle of view. */
function aimAt(me, fov) {
  const w = me.ride ? 6 : me.tank ? (tankOf(g, me).ap ? 8 : 7) : me.w ?? 0; // from a tank: closes as the next shell is loaded
  const mine = gunOf(me, w), like = mine ? (mine.pellets ? 3 : mine.kind === 'rocket' ? 2 : 0) : w;
  if (like !== sight) {
    sight = like;
    $('cross').innerHTML = (SIGHTS[like] ?? SIGHTS[0]).map(([a, r, s, t, k]) => `<i style="--a:${a}deg;--r:${r}px;--s:${s}px;--t:${t}deg;--k:${k}">${codIcon('#fff')}</i>`).join('');
  }
  const px = (angle) => (Math.tan(angle) * innerHeight) / 2 / Math.tan(fov / 2);
  const gap = me.tank ? 8 + 30 * Math.min(1.4, me.cool / loadOf(g, tankOf(g, me))) : mine || [0, 6, 7, 8, 10].includes(w) ? px(spreadOf(me)) + (w === 10 && me.ram > 0 ? 14 : 0) : w === 3 ? px(input.deep ? 0.115 : 0.085) : w === 1 ? 26 * (me.charge > 0 ? me.charge / chargeOf(me) : 1) : 0;
  $('cross').style.setProperty('--gap', `${gap.toFixed(1)}px`);
  const [a, b] = calm ? rocking() : [0, 0];
  $('cross').style.translate = a || b ? `${(-px(a)).toFixed(1)}px ${(-px(b)).toFixed(1)}px` : '';
}
$('scope').innerHTML = `${[0, 90, 180, 270].map((a) => `<i style="--a:${a}deg">${codIcon('#0b1116', 'preserveAspectRatio="none"')}</i>`).join('')}<u></u>`;
$('hp').innerHTML = `<i>${codIcon('#ff7a70')}</i>`.repeat(MAX_HP);
$('mag').innerHTML = `<i>${codIcon('#ffd76a')}</i>`.repeat(MAG);
const FAT = codIcon('#8fd06a', 'preserveAspectRatio="none" class="fat"'); // a very round cod
$('toss').innerHTML = FAT;
$('slap').innerHTML = codIcon('#d5e6ea');
$('slide').innerHTML = codIcon('#b7a6ff');
$('deep').innerHTML = `${codIcon('#c77bff')}<small>big one</small>`;
const THIN = 'preserveAspectRatio="none"';
$('guns').innerHTML = WEAPONS.map((w, i) => `<button role="radio" data-w="${i}" aria-label="${w.name}">${codIcon(['#f4c761', '#66e0ff', '#ff6a52', '#c07a45', '#ffffff', '#b9c4cc', '#8fa1b3', '#5b6275', '#5f8a58', '#ff8a1f', '#8a5a2c', '#7a5230', '#6e7078', '#5e3c20', '#45474f', '#23262c', '#5a606b', '#c98a3c', '#b8e8ff'][i], [`style="height:22px" ${THIN}`, `style="height:13px" ${THIN}`, `style="height:32px" ${THIN}`, `style="height:15px" ${THIN}`, `style="height:9px" ${THIN}`, `style="height:28px" ${THIN}`, `style="height:12px" ${THIN}`, `style="height:17px" ${THIN}`, `style="height:10px" ${THIN}`, `style="height:27px" ${THIN}`, ...['11', '12', '14', '11', '15', '16', '22', '15'].map((n) => `style="height:${n}px" ${THIN}`)][i])}${i === 6 ? codIcon('#8fa1b3', `style="height:12px" ${THIN}`).repeat(2) : ''}${i === 3 ? codIcon('#c07a45', `style="height:15px" ${THIN}`) : ''}<b></b></button>`).join('');
$('armor').innerHTML = `<i>${codIcon('#dfeef2')}</i>`.repeat(ARMOR);
let shown = '';
const clockFace = (s) => (s <= 0 ? 'next lead wins' : `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`);
/** What there is to say when watching: the score, and who we are following. */
function hudWatch() {
  const on = g.ents[fly.on], b = g.bomb, name = teamName, up = flown();
  $('whom').textContent = up ? (fly.eyes ? 'The copter’s gun' : 'Behind the cod copter') : !on ? 'Flying free' : fly.eyes ? `${on.name}’s eyes` : `Behind ${on.name}`;
  $('say').textContent = up && !g.winner ? `${g.ents[up.by].name}’s, for ${Math.max(0, Math.ceil(STAY - g.t + up.from))} s` : !on || g.winner ? '' : on.dead ? `${on.name} is codded` : `${WEAPONS[on.w ?? 0].name}, health ${on.hp} of ${MAX_HP}`;
  const best = folk(g).sort((p, q) => q.score - p.score), aim = b ? g.rules.rounds : g.flags.length || g.stash || g.haul ? g.rules.caps : g.rules.goal, held = g.sectors.length > 0;
  $('score').classList.toggle('many', g.teams?.length > 2);
  $('score').innerHTML = six(g) ? sixScore() : `${g.wave ? waveSays() : g.teams ? g.teams.map((n, t) => `<span class="team${t}">${name(t)} ${n}</span>`).join('') : best.slice(0, 2).map((e) => `<span>${safe(e.name)}${botMark(e)} ${e.score}</span>`).join('')}<small>${g.wave ? '' : partying() ? songLeft() : `${g.rules.time ? `${clockFace(g.rules.time * 60 - g.t)}${held ? '' : ' · '}` : ''}${held ? 'tickets left' : `first to ${aim}`}`}</small>`;
  if (g.king) $('flags').textContent = g.winner || g.king.id < 0 ? '' : `${g.ents[g.king.id].name} is the juggernaut`; else if (g.shoal) $('flags').textContent = g.winner ? '' : longest(); else if (g.rally) $('flags').textContent = g.winner ? '' : rallySays(null); else if (g.haul) $('flags').textContent = g.winner ? '' : haulSays(null); else if (g.stash) $('flags').textContent = g.winner ? '' : stashSays(null); else if (held) $('flags').innerHTML = g.winner ? '' : sectorRow(); else $('flags').textContent = g.winner ? '' : b ? (b.planted >= 0 && !b.over ? `The bomb cod is at ${'AB'[b.planted]}` : `${name(b.attack)} attacks`) : g.flags.filter((f) => f.out || f.by >= 0).map((f) => (f.by >= 0 ? `${g.ents[f.by].name} has ${name(f.team)}’s cod` : `${name(f.team)}’s cod is loose`)).join(' · ');
}
/** The sectors in a row, each in the colour of whoever holds it, and how far along the next change is. */
const sectorRow = () => `<span class="sectors">${g.sectors.map((s, i) => openNow(g, i) || !front(g) ? `<i class="team${s.own}" style="--to:${Math.round(s.lean * 100)}%;--by:${PALE[s.lead] ?? '#fff'}">${letter(i)}</i>` : '').join('')}</span>`;
/** The other small games: what there is to do. */
function smallSays(me) {
  if (g.food) { const n = Math.round(me.mass ?? 0); return n >= 7 ? 'You are enormous. Everybody can see you' : n ? `Size ${n} of 10. ${n > 3 ? 'Strong and slow' : 'Eat to grow'}` : 'Cod somebody, then eat them to grow'; }
  if (g.king) return g.king.id < 0 ? 'The next kill becomes the juggernaut' : isKing(g, me) ? 'You’re the juggernaut. 1 point a kill' : `Bring ${label(g.ents[g.king.id])} down together: 2, and its place`;
  if (g.crowd) return outed(g, me) ? 'That was an innocent cod. Everybody knows where you are' : 'Seven others are playing. The rest only swim about';
  return 'Feel for the rings. Keep still, and you give fewer';
}
function smallNews(e, who) {
  const mine = !fly && e.id === seat;
  if (e.type === 'king') { if (mine) { banner('You’re the juggernaut!', 'Everyone is hunting you'); sound.horn(true); } else { banner(`${label(who)} is the juggernaut`, 'Bring it down together'); sound.horn(false); } return; }
  if (mine) { sound.pick(); if (e.mass === 7) banner('Enormous!', 'Everyone can see where you are'); }
}
/** School Run: what there is to do. */
const longest = () => { const [e, n] = g.ents.filter((o) => !o.off).map((o) => [o, schoolOf(g, o).length]).sort((a, b) => b[1] - a[1])[0]; return n > 1 ? `${e.name} has ${n} behind, worth ${comesTo(n)}` : ''; };
function shoalSays(me) {
  const n = schoolOf(g, me).length, most = Math.max(0, ...g.ents.filter((e) => e !== me && !e.off).map((e) => schoolOf(g, e).length));
  return n ? `${n} behind you, worth ${comesTo(n)}${n < 15 ? `. One more makes ${comesTo(n + 1)}` : ''}` : most > 2 ? `Somebody is carrying ${most}. Stop them` : 'Cod somebody, and take them to the ring';
}
function shoalNews(e, who) {
  const mine = !fly && e.id === seat;
  if (e.what === 'move' && g.shoal.n !== 1) tell('The ring has moved');
  if (e.what === 'join' && mine) sound.pick();
  if (e.what === 'cut') { burst(e.x, groundAt(g.map, e.x, e.z) + 0.8, e.z, 8, 3, FLAKE); if (!fly && e.who === seat) { banner('Cut!', `${e.n === 1 ? 'One has' : `${e.n} have`} come loose behind you`); sound.slice(1); } else if (mine) { tell(e.n === 1 ? 'You cut one loose' : `You cut ${e.n} loose`); sound.slice(0.7); } }
  if (e.what === 'bank') { if (mine) { banner(`+${e.points}`, e.n === 1 ? 'One home' : `${e.n} home`); if (e.n > 3) sound.trophy(); else sound.gold(); } else if (e.n > 2) { tell(`${label(who)} took ${e.n} home: +${e.points}`); sound.horn(false); } }
}
let looked = -9; // when somebody last turned the view themselves
const NTH = ['1st', '2nd', '3rd', '4th'];
/** The rally: where you are. me: who for, or null for whoever is watching. */
function rallySays(me) {
  const { cars, go } = g.rally, all = raceOrder(g), lap = (c) => Math.min(g.rules.caps, Math.max(1, Math.floor(c.gate / GATES) + 1)), each = g.map.course.each;
  if (!me) return all.map((i, n) => `${NTH[n]} ${teamName(i)}`).join(' · ');
  const c = cars[me.team], n = all.indexOf(me.team);
  if (!c || g.t < go) return 'On the line';
  if (c.done) return `Home, ${NTH[all.indexOf(me.team)]}`;
  const near = n ? cars[all[n - 1]] : cars[all[1]], gap = near && Math.round(Math.abs(near.far - c.far) * each);
  return `${NTH[n]} · Lap ${lap(c)} of ${g.rules.caps}${near && !near.done ? ` · ${gap} m ${n ? 'behind' : 'ahead'}` : ''}`;
}
let ticked = 0;
function countDown() { const n = Math.ceil(g.rally.go - g.t); if (n !== ticked) { ticked = n; if (n > 0 && n < 4 && g.rally.go) { banner(String(n), self().tank ? 'You’re at the wheel' : ''); sound.change(); } } }
/** The rally: off, past a gate, spun out, or home. */
function rallyNews(e, who) {
  const mine = !fly && e.team === self().team, ours = !fly && g.tanks[e.tank]?.i === self().team;
  if (e.what === 'go') { banner('Go!', self().tank && !fly ? 'Lift off or brake to turn in, then power through the slide' : ''); sound.horn(true); }
  if (e.what === 'gate' && mine) { tell(`${NTH[e.place]} through the gate${[4, 3, 2, 1][e.place] ? `: +${[4, 3, 2, 1][e.place]}` : ''}`); if (!e.place) sound.gold(); else sound.pick(); }
  if (e.what === 'spun') { const t = g.tanks[e.tank]; if (ours) { banner('Spun out!', `${label(g.ents[e.by])} got you`); sound.locked(); } else if (!fly && e.by === seat) { banner('Spun them out!', '+3, and a boost for your driver'); sound.trophy(); } else tell(`${label(g.ents[e.by])} spun ${teamName(t.i)} out`); spray(18, t.x, t.y + 0.6, t.z, 7, [0.6, 0.5, 0.36], 0.5); }
  if (e.what === 'home') { if (mine) { banner(`Home, ${NTH[e.place]}`, `+${[10, 6, 3, 1][e.place]}`); sound.trophy(); } else tell(`${teamName(e.team)} ${e.place ? 'is home' : 'finished first. 25 seconds left'}`); }
  void who;
}
/** The Haul: what there is to do. me: who for, or null for whoever is watching. */
function haulSays(me) {
  const { loads } = g.haul, t = me && (tankOf(g, me) ?? rideOf(g, me) ?? seatIn(g, me)), mine = t && cargoOf(g, t), out = loads.filter((s) => s.on >= 0), held = (side) => out.filter((s) => sideOf(g, g.tanks[s.on]) === side).length, lying = loads.filter((s) => s.on < 0 && g.t >= s.due);
  if (!me) return g.teams.map((_, i) => [i, held(i)]).filter(([, n]) => n).map(([i, n]) => `${teamName(i)} have ${n === 1 ? 'a crate' : `${n} crates`}`).join(' · ') || (lying.length ? 'A crate is down' : 'Waiting for the next crate');
  if (mine) return me.tank ? `You have ${mine.worth > 1 ? 'the big crate' : 'a crate'}. Get it to one of your depots` : 'There is a crate on board. Keep them off it';
  const here = lying.find((s) => Math.hypot(s.x - me.x, s.z - me.z) < BESIDE);
  if (here) return here.work ? (here.by === me.team ? `Loading: ${Math.floor((here.work / LOADING) * 100)}%` : 'They are loading it!') : me.tank && t.crew ? 'Stop here to load it' : 'Too heavy to carry. Bring a codvee or codtrack';
  return [held(me.team) && 'We have a crate: escort it', held(1 - me.team) && 'They have a crate: wreck them', !held(0) && !held(1) && (lying.length ? 'Load a crate and drive it home' : 'Waiting for the next crate')].filter(Boolean).join(' · ');
}
/** Dead drop: what there is to do about the canister. me: who for, or null for whoever is watching. */
function stashSays(me) {
  const s = g.stash, done = Math.floor((s.work / OPENING) * 100);
  if (s.due === Infinity || !s.n) return 'Waiting for the next drop';
  if (g.t < s.due) return `Next drop lands in ${Math.ceil(s.due - g.t)}`;
  if (!me) return s.work ? `${teamName(s.by)} are opening it: ${done}%` : 'The canister is down';
  if (beside(g, me)) return s.who[1 - me.team] ? 'Enemies are here too. Clear them out!' : s.by === me.team || !s.work ? `Opening. Stay beside it: ${done}%` : 'Undoing their progress';
  return s.work ? (s.by === me.team ? `Yours are opening it: ${done}%` : `They are opening it: ${done}%`) : 'The canister is down. Get to it';
}
/** What to say to somebody in a sector's ring. */
function sectorSays(me) {
  const s = me.dead ? null : g.sectors.find((q) => Math.hypot(q.x - me.x, q.z - me.z) < ringOf(g.map) && Math.abs(q.y - me.y) < 4.5);
  if (front(g) && (!s || !openNow(g, g.sectors.indexOf(s)) || !s.own)) { const left = both(g).filter((i) => g.sectors[i].own).map(letter); return me.dead ? '' : `${me.team ? 'Hold' : 'Take'} ${left.join(' and ')}`; }
  if (!s) return pitched(g) && !me.dead ? (g.sectors.every((q) => q.own === me.team) ? 'Hold the middle' : 'Take the middle') : '';
  const name = letter(g.sectors.indexOf(s)), us = s.who[me.team], them = Math.max(...s.who.map((n, t) => (t === me.team ? 0 : n))), done = s.own === me.team && s.lean === 1;
  return us === them && them ? `${name} is contested` : us < them ? `We’re losing ${name}` : done ? '' : `${s.own === me.team ? 'Holding' : 'Taking'} ${name}: ${Math.round(((s.lead === me.team ? s.lean : -s.lean) + 1) * 50)}%`;
}
/** How much of the song is left. */
const songLeft = () => (g.t < timeOf(g) ? `${clockFace(timeOf(g) - Math.max(g.song.INTRO, g.t))} of the song left` : 'Encore! The next one ahead wins');
/** A party: which instruments play, and the words at the start. */
function hudParty(me) {
  const { song } = g, step = song.stepAt(g.t), on = song.playing(step), next = song.playing(step + 32), talk = cutscene(g);
  document.body.classList.toggle('talk', talk);
  $('party').hidden = g.t >= song.INTRO + 0.6;
  if (!$('party').hidden) { [...$('party').querySelectorAll('p')].forEach((p, i) => p.classList.toggle('in', g.t > 0.5 + i * 2.2)); $('party').lastElementChild.textContent = talk ? '' : `${Math.max(1, Math.ceil((song.INTRO - g.t) / 0.47))}`; }
  [...$('guns').children].forEach((b, i) => {
    b.classList.toggle('none', step >= 0 && !on.includes(i));
    b.classList.toggle('soon', step >= 0 && !on.includes(i) && next.includes(i));
    b.style.setProperty('--hit', step >= 0 && song.cue(i, step) && !calm ? 1 : 0);
  });
  return g.winner || me.dead || step < 0 ? '' : on.includes(me.w) ? '' : `${BAND[me.w].name} are quiet now. Switch to a lit one`.replace(/(drum|Siren|pad|line) are/, '$1 is');
}
let climbed = false; // have they found out how ladders work?
let before = null; // which way we were looking before we took the copter's gun
/** Look down at the arena on taking the gun, and back where we were on leaving it. */
function gunner(me) {
  const on = !demo() && gunning(g, me);
  if (on && !before) { before = [input.yaw, input.pitch]; const { x, y, z } = copterNow(g, copterOf(g, me)); Object.assign(input, { yaw: Math.atan2(x, z), pitch: -Math.min(1.2, Math.atan2(y, Math.hypot(x, z))) }); }
  if (!on && before) { [input.yaw, input.pitch] = before; before = null; input.fire = false; }
  return on;
}
/** Where we are aiming, with the rocking of the copter if we are behind its gun. */
const rocking = () => { const c = before && copterOf(g, self()); return c ? sway(g.t - c.from) : [0, 0]; };
const rocked = () => { const [a, b] = rocking(); return { yaw: input.yaw + a, pitch: input.pitch + b }; };
/** Are we in the copter, behind its gun, or watching from there? */
const aboard = () => playingNow() && !!inside();
const spats = new Map(), QUIET = { t: -9, yaw: 0, pitch: -0.5 }, spatOf = (by) => spats.get(by) ?? QUIET; // when each one's gun last fired, and which way
const foesLeft = () => (net instanceof Guest ? g.wave.left : g.wave.left + g.wave.alive);
const waveSays = () => (g.road ? `<span>${AREAS[g.road.at].name}</span>${g.wave.n && !(g.wave.rest > 0) && !g.winner ? `<span>${foesLeft()} left</span>` : ''}` : g.wave.n ? `<span>Wave ${g.wave.n}</span>${g.wave.rest > 0 || g.winner ? '' : `<span>${foesLeft()} left</span>`}` : '<span>Zombies</span>');
const MIGHT = [10, 0, 9, 5, 18, 4, 7, 3, 6, 17, 8, 2, 1]; // the weapons, weakest first: finding a better one puts it in your hands, unless you had it already. A Codsket never is, with its one ball: it is there for whoever wants to show off
const GUNS = { gun: 'cod gun', smg: 'silenced SMG', plate: 'plates', saw: 'chainsaw', musket: 'Codsket', shell: 'shotgun', zap: 'microwave', freeze: 'Flash Freezer', snipe: 'sniper rifle', mini: 'minigun', garand: 'Cod Garand', tommy: 'Tommy cod', karbine: 'Codabiner', mp: 'MP cod', rocket: 'rockets', rail: 'Railcod', bow: 'codbow' };
function waveNews({ what, n }) {
  if (g.road) return climbNews(what);
  if (what === 'start') {
    gotTo(n);
    const guns = g.picks.filter((p) => TIERS[p.kind] === n).map((p) => GUNS[p.kind]), kind = BREEDS.find((b) => b.from === n);
    sound.horn(false);
    banner(`Wave ${n}`, n % 10 === 0 ? 'Codthulhu is coming. Jump when it slams' : kind ? kind.says : guns.length ? `Out there now: the ${guns[0]}` : n === 1 ? 'Stick together. If you go down, you’re back when the wave is over' : 'Here they come');
    if (guns.length && (kind || n % 10 === 0)) tell(`Out there now: the ${guns[0]}`);
  }
  if (what === 'clear') {
    const skin = won(n);
    sound.horn(true);
    if (skin) { sound.trophy(); banner(`${skin[1]} unlocked!`, 'A new skin, for beating ten more waves. Put it on in your Tackle Box'); } else banner(`Wave ${n} beaten`, `Everyone is patched up${n % 2 ? '' : ', with a new weapon each'}`);
  }
}
/** The Roe-d: a new area, or one that is clear. */
function climbNews(what) {
  const at = g.road.at, a = AREAS[at], list = (all) => (all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0]);
  if (what === 'start') { sound.horn(false); banner(a.name, a.says); }
  if (what !== 'clear' || at === SUMMIT) return;
  sound.horn(true);
  banner('All clear', `In your tackle box now: ${list(AREAS[at + 1].guns.map((k) => ARMS[k].name))}`);
}
/** What there is to do on it. */
function roadSays(me) {
  const r = g.road, rest = g.wave.rest;
  if (!(rest > 0)) return '';
  if (!ready(g)) return g.wave.n ? `They’re up ahead. ${Math.ceil(rest)}` : `They are coming in ${Math.ceil(rest)}`;
  const [x, z] = PASSES[r.at], far = Math.hypot(me.x - x, me.z - z);
  if (r.fuse > g.t) return `The charge is set: ${Math.ceil(r.fuse - g.t)}. ${far < 9 ? 'Swim!' : 'Mind your fins'}`;
  return r.work > 0 && far < 8 ? `Setting the charge: ${Math.min(99, Math.round(r.work * 100))}%. Stay by it` : atBox(g, me) ? 'Take your time. They come when the rocks go' : 'Set a charge at the rocks when you’re ready';
}
/** And what it has to tell: a charge set, a way opened, and one shut. */
function roadNews({ what, n }) {
  const [x, z] = PASSES[n], near = Math.max(0.15, 1 - Math.hypot(self().x - x, self().z - z) / 90);
  if (what === 'set') sound.fuss('clunk');
  if (what === 'shut') { sound.crumble(near); tell(`The way back to ${AREAS[n].name} has fallen in`); }
}
const fused = { x: 0, y: 0, z: 0, hull: 0, fuse: 0, beeped: -9 }; // the charge on the rocks, for `ticking`
/** What there is to see of it: a tackle box before each of the rocks, open when there is time for it, and the charge. */
function byRoad(list) {
  const r = g.road, t = g.map.boxes.length;
  for (const [i, [x, z]] of BOXES.entries()) if (Math.hypot(x - lens[0], z - lens[2]) < 90) tacklebox(list, [x, groundAt(g.map, x, z), z], i * 1.3 + 0.4, g.wave.rest > 0 && !g.winner && (i === r.at + 1 || (i === r.at && !ready(g))) ? 1 : 0, calm ? 0 : clock);
  if (!(r.fuse > g.t) || !t) return;
  const [x, z, , way] = PASSES[r.at], [dx, dz] = way === 'x' ? [r.at === 2 ? 1 : -1, 0] : [0, 1], at = [x + dx * 3.3, z + dz * 3.3];
  Object.assign(fused, { x: at[0], z: at[1], y: groundAt(g.map, ...at), hull: way === 'x' ? 0 : Math.PI / 2, fuse: r.fuse });
  ticking(list, fused);
}
function hud(me) {
  hudLine();
  if (fly) { if (partying()) hudParty(self()); return hudWatch(); }
  const rest = folk(g).filter((e) => e !== me).reduce((a, b) => (b.score > (a?.score ?? -1) ? b : a), null);
  const under = g.salvo && !me.dead && Math.hypot(me.x - g.salvo.x, me.z - g.salvo.z) < WIDE + 6;
  if (g.map.front?.words.late && front(g) && g.rules.time && !g.winner && !fly) { const left = Math.ceil(g.rules.time * 60 + (g.head ?? 0) - g.t), at = [180, 60, 30].find((v) => left <= v && left > v - 3); if (at && at !== warned) { warned = at; banner(at === 180 ? 'Three minutes' : `${at} seconds`, self().team ? 'until the guns are ready to fire' : 'until the guns fire on the beach'); } else if (!at) warned = 0; }
  const falls = front(g) && !me.dead && !g.winner && coming(g, 1.1).some((s) => Math.hypot(s.x - me.x, s.z - me.z) < 11), war = WAR[me.w];
  const say = g.winner || pointing ? '' : me.boat ? (six(g) ? (g.ops.phase === 2 ? 'Going home' : `On the ground in ${Math.max(1, Math.ceil(heli(g)?.in ?? 1))}`) : `Keep your head down. Ramp drops in ${Math.max(1, Math.ceil(ashore(g, me.boat)))}`) : me.chute ? 'Steer to where you want to come down' : falls ? 'Incoming! Get down' : ((war && me.cool > war.every + 0.05) || (me.w === 7 && me.cool > 0.1) || (gunOf(me) && me.cool > gunOf(me).every + 0.05) || (g.rules.kits === 1 && me.w === 2 && me.cool > 0.4 && me.rockets > 0)) && !me.dead && !me.tank && !me.ride ? 'Loading' : me.ride && hard() && !me.dead && g.t < (rideOf(g, me).fed ?? 0) ? 'Changing the belt' : under ? 'Incoming! Get out of there' : net?.quiet > 1.5 ? 'Waiting for the host…' : me.dead ? (me.killer ? (me.killer === 'You' ? (front(g) && me.how === 'salvo' ? 'A shell landed on you' : 'You codded yourself') : `${me.killer} ${did(me.how, 'you')}`) : '') : me.heat > 0.08 ? 'You’re being cooked!' : me.reload && !me.w ? 'Reloading cod' : me.shield > 0 && g.t > 2 ? 'Slippery! No one can hit you yet' : '';
  const hint = partying() ? hudParty(me) : me.grounded && !climbed && ladderAt(g.map, me) ? 'Swim into the ladder to climb it' : '';
  climbed ||= !me.grounded && me.y > 3 && !!ladderAt(g.map, me);
  document.body.classList.toggle('fallen', !!watched());
  if (watched()) $('whom').textContent = watched().name;
  const b = g.bomb, eyesOf = watched(), ride = !fly && !demo() && g.tanks.length ? boardable(g, me) : null, mount = tankOf(g, me) ?? rideOf(g, me) ?? seatIn(g, me), up = !!me.ride, sits = !!me.aboard, shut = sits && !outside(mount, seatOf(mount, me), input.yaw), lying = !ride && !mount && !fly && !demo() && !g.winner ? offered(g, me)?.s : null;
  $('cross').style.opacity = shut ? 0.15 : g.rally && me.tank ? 0 : '';
  document.body.classList.toggle('racer', !!g.rally && !!me.tank);
  if (g.rally && !fly) countDown();
  const now = [me.torch, g.mines?.length && charges(g, me).length, me.dazed > 0 && Math.ceil(me.dazed * 25), me.frozen > 0 && Math.ceil(me.frozen * 10), g.road && [g.road.at, atBox(g, me), roadSays(me)], g.ops && g.tanks.map((t) => (t.fuse > g.t ? Math.ceil(t.fuse - g.t) : 0)).join(), (g.food || g.king || g.crowd || g.murk) && smallSays(me), g.shoal && shoalSays(me), me.broken, g.rally && [rallySays(me), me.tank && Math.round((mount?.boost ?? 0) * 25)], g.stash && stashSays(me), g.haul && [haulSays(me), g.haul.loads.map((s) => [s.on, s.by])], sits, shut, me.second, me.nades2, me.prime, me.sidearm, `${me.lo}`, me.w === 10 && me.ram > 0, dented, ride?.i, ride?.by, up, mount?.by,  mount && Math.ceil(mount.hp), up && hard() && [Math.ceil(beltLeft(g, mount) / 5), g.t < (mount.fed ?? 0)], mount && [mount.ap, me.cool > 0, me.cool > loadOf(g, mount)], lying?.kind, me.gun, b && [b.round, b.by, b.planted, b.who, Math.ceil(b.work * 20), Math.ceil(b.left), b.idle, b.over > 0], eyesOf?.id, me.hp, me.mag, me.nades, me.score, rest?.score, rest?.name, say, hint, g.sectors.length && [g.teams, g.sectors.map((s) => [s.own, Math.round(s.lean * 20), s.who]), sectorSays(me), Math.ceil(g.t)], g.wave && [g.wave.n, foesLeft(), Math.ceil(g.wave.rest)], me.copter, me.salvo, pointing, g.salvo?.by, me.rounds, me.fuel, scoped, g.copters.map((c) => [c.by, c.man]), copterOf(g, me) && Math.ceil(STAY - g.t + copterOf(g, me).from), me.dead > 0, partying() && Math.ceil(g.t), me.w, me.rails, me.rockets, me.shells, me.barrels, me.plates, Math.ceil(me.watts / 10), me.belt, me.slugs, me.w === 3 && me.cool > 0.35, me.armor, g.rules.time && Math.ceil(g.t), g.teams, g.flags.map((f) => [f.by, f.out])].join();
  if (now === shown) return;
  shown = now;
  [...$('hp').children].forEach((c, i) => c.classList.toggle('gone', i >= me.hp || !!me.dead));
  [...$('mag').children].forEach((c, i) => c.classList.toggle('gone', me.reload > 0 || i >= me.mag));
  [...$('armor').children].forEach((c, i) => { c.hidden = i >= Math.ceil(me.armor); });
  const mineNow = me.lo && carries(g, me) ? NADES[me.lo[4 + (me.second ? 1 : 0)]] : null, have = mineNow && me.second ? me.nades2 : me.nades;
  $('pouch').hidden = !mineNow || me.dead > 0;
  if (mineNow) { // on a keyboard: what G throws, and what T changes to
    const other = NADES[me.lo[4 + (me.second ? 0 : 1)]];
    $('pouch').innerHTML = touch ? `${pouchName(mineNow)} <b>${have}</b>` : `${kbd('toss')}${pouchName(mineNow)} <b>${have}</b> <small>${kbd('pouch')}${pouchName(other)} ${me.second ? me.nades : me.nades2}</small>`;
  }
  const set = g.mines?.length ? charges(g, me).length : 0;
  $('bang').hidden = !set || me.dead > 0;
  if (set) $('bang').innerHTML = `${kbd('blast')}Detonate <b>${set}</b>`;
  $('torch').hidden = me.torch === undefined || carries(g, me) || me.dead > 0 || fly;
  if (me.torch !== undefined && $('torch').getAttribute('aria-pressed') !== String(!!me.torch)) { $('torch').setAttribute('aria-pressed', !!me.torch); $('torch').innerHTML = `${kbd('torch')}Light ${me.torch ? 'on' : 'off'}`; }
  $('dazzle').style.opacity = me.dazed > 0 && !me.dead && !fly ? Math.min(calm ? 0.85 : 1, me.dazed * 0.8).toFixed(2) : 0;
  $('toss').style.color = mineNow ? POUCH[me.lo[4 + (me.second ? 1 : 0)]] : '';
  const bag = mineNow ? mineNow.many : Math.max(g.rules.nades, me.nades); // Cod School starts you with none, and gives some for a right answer
  if ($('bag').children.length !== bag) $('bag').innerHTML = `<i>${FAT}</i>`.repeat(bag);
  $('toss').hidden = !bag && !me.tank;
  const cop = copterOf(g, me), mineUp = !!cop && !me.dead && !fly && !demo();
  document.body.classList.toggle('gunner', mineUp && !!cop.man);
  const key = touch ? 'Tap' : `Press ${keyOf('call')}`; // the badge that says there is one
  $('chop').hidden = !me.copter && !mineUp;
  const word = touch ? 'Tap' : `Press ${keyOf('strike')}`, ours = g.salvo?.by === seat;
  $('strike').hidden = !me.salvo && !ours;
  $('strike').classList.toggle('wait', !!g.salvo && !ours);
  $('strike').classList.toggle('on', pointing);
  $('strike').querySelector('b').textContent = ours ? 'On its way' : pointing ? 'Pick a spot' : 'Artillery ready';
  $('strike').querySelector('small').textContent = ours ? 'Keep your distance' : pointing ? `${word} to put it off` : g.salvo ? 'The guns are busy' : me.dead ? 'When you’re back' : `${word} to pick a spot`;
  $('chop').querySelector('b').textContent = mineUp ? `Cod copter: ${Math.max(0, Math.ceil(STAY - g.t + cop.from))} s` : 'Cod copter ready';
  $('chop').querySelector('small').textContent = mineUp ? (cop.man ? (touch ? 'Left thumb aims. Tap to let go' : `${key} to let go of the gun`) : `${key} to aim its gun`) : me.dead ? 'When you’re back' : `${key} to call it`;
  [...$('bag').children].forEach((c, i) => c.classList.toggle('gone', i >= have));
  document.body.classList.toggle('tanker', !!mount && !sits);
  $('armour').hidden = !mount;
  if (mount) {
    $('armour').querySelector('b').textContent = `${calledOf(mount)} ${Math.ceil((mount.hp / modelOf(mount).tough) * 100)}%`;
    $('armour').querySelector('small').textContent = g.rally && me.tank ? `Boost ${Math.round((mount.boost ?? 0) * 100)}%. ${touch ? 'The red button uses it, jump is the handbrake' : `Mouse or ${keyOf('slide')} uses it, ${keyOf('jump')} is the handbrake, ${keyOf('reload')} puts you back on the road`}` : g.rally ? `${shut ? 'Look out of your own window to fire' : 'Your hits fill the boost'}. ${touch ? 'Tap' : keyOf('use')} to take the wheel` : sits ? `${shut ? 'Look out of your own window to fire' : 'You’re riding'}. ${touch ? 'Tap' : keyOf('use')} to ${mount.by < 0 ? 'take the wheel' : 'get out'}, ${touch ? 'jump' : keyOf('jump')} for another seat` : up ? `${!hard() ? 'You’re on the gun' : g.t < (mount.fed ?? 0) ? 'Changing the belt' : `${beltLeft(g, mount)} left on the belt`}. ${touch ? 'Tap' : keyOf('use')} to ${job(g, me, mount) === 'wheel' ? 'take the wheel' : 'get out'}${mount.crew && !touch ? `, ${keyOf('jump')} for a seat` : ''}` : `${!modelOf(mount).shell ? (mount.cargo ? 'Take it to one of your depots' : 'Somebody else fires') : mount.ap ? 'Armour-piercing' : 'High explosive'}${me.cool > 0 && modelOf(mount).shell ? ', loading' : ''}. ${!modelOf(mount).shell || (touch && !hard()) ? '' : `${touch ? 'Grenade button' : keyOf('reload')} for ${mount.ap ? 'high explosive' : 'armour-piercing'}. `}${touch ? 'Tap' : keyOf('use')} to get out`;
    $('armour').querySelector('i').style.width = `${g.rally && me.tank ? (mount.boost ?? 0) * 100 : (mount.hp / modelOf(mount).tough) * 100}%`;
    $('armour').classList.toggle('low', mount.hp < modelOf(mount).tough * 0.3);
  }
  $('grab').hidden = !lying && !ride;
  if (ride) $('grab').innerHTML = `${kbd('use')}${job(g, me, ride) === 'seat' ? `Ride in ${ride.by >= 0 ? `${safe(g.ents[ride.by].name)}’s` : 'the'} ${calledOf(ride).toLowerCase()}` : job(g, me, ride) === 'gun' ? !modelOf(ride).wheel ? 'Get on the machine gun' : `Man the gun on ${safe(g.ents[ride.by].name)}’s ${calledOf(ride).toLowerCase()}` : ride.by < 0 ? (modelOf(ride).fast ? `Drive the ${calledOf(ride).toLowerCase()}` : 'Get on the anti-tank gun') : `Take the ${calledOf(ride).toLowerCase()} from ${safe(g.ents[ride.by].name)}`}`;
  if (lying) $('grab').innerHTML = `${kbd('use')}Swap ${GUNS[kindOf(me.w)]} for ${GUNS[lying.kind]}`;
  $('mag').classList.toggle('off', me.w > 0 || slapping(g, me));
  $('guns').hidden = !(g.rules.arms & (g.rules.arms - 1));
  $('slide').hidden = !g.rules.slide;
  $('slide').classList.toggle('none', me.slideCool > 0.5);
  $('deep').hidden = up || (!!me.tank && !modelOf(mount).shell) || ((!mount || sits) && (aims(me) ? slapping(g, me) : !other(g, me.w, me)));
  $('deep').lastElementChild.textContent = aims(me) ? (scoped ? 'lower' : 'sights') : mount && !sits ? (mount.ap ? 'load HE' : 'load AP') : ['burst', '', 'big one', 'both', 'on edge', '', 'spin up', '', me.w === 10 ? 'stab' : scoped ? 'lower' : 'scope'][me.w];
  $('deep').classList.toggle('none', aims(me) ? false : mount && !sits ? me.cool > loadOf(g, mount) : me.w === 3 ? me.barrels < 2 || me.cool > 0.35 : me.w === 2 && !endless(g) && me.rockets < costOf({ deep: true }));
  [...$('guns').children].forEach((b, i) => {
    const n = me[WEAPONS[i].special];
    b.setAttribute('aria-checked', i === me.w);
    b.hidden = n === 0 || (n === undefined && i > 0) || (!i && !hasGun(g, me));
    b.lastChild.textContent = partying() ? BAND[i]?.short ?? '' : n === undefined ? '' : n && endless(g) ? '∞' : clipOf(i, me) ? `${inClip(me, i)}/${n - inClip(me, i)}` : [5, 9, FREEZER].includes(i) ? Math.ceil(n / 10) : i === 10 ? (me.ram > 0 ? '' : 'loaded') : n;
  });
  $('toss').classList.toggle('none', !have);
  $('bag').setAttribute('aria-label', `${me.nades} grenades`);
  $('wound').style.opacity = hard() && !me.dead ? Math.min(1, ((MAX_HP - me.hp) / MAX_HP) * 1.5) : 0;
  $('hp').setAttribute('aria-label', `Health ${me.hp} of ${MAX_HP}`);
  $('mag').setAttribute('aria-label', `${me.mag} cod loaded`);
  const flags = g.flags.length > 0;
  const limit = g.rally ? `<small>${g.rules.caps} laps</small>` : b ? `<small>${b.planted >= 0 || b.over || b.idle ? '' : `${clockFace(Math.max(0.01, b.left))} · `}first to ${g.rules.rounds}</small>` : partying() ? `<small>${songLeft()}</small>` : `<small>${g.rules.time ? `${clockFace(g.rules.time * 60 - g.t)}${g.sectors.length ? '' : ' · '}` : ''}${g.sectors.length ? (g.rules.time ? '' : front(g) ? 'lives left' : 'tickets left') : `first to ${flags || g.stash || g.haul ? g.rules.caps : g.rules.goal}`}</small>`;
  $('score').classList.toggle('many', g.teams?.length > 2);
  $('score').innerHTML = six(g) ? sixScore() : g.wave ? `${waveSays()}<small>${[`${me.score} codded`, toNext()].filter(Boolean).join(' · ')}</small>` : (g.teams ? [me.team, ...g.teams.map((_, t) => t).filter((t) => t !== me.team)].map((t) => `<span class="team${t}">${front(g) ? (t ? `Line ${g.line + 1} of ${g.map.front.lines.length}` : `${g.map.front.words.lives} ${g.teams[0]}`) : `${teamName(t)} ${g.teams[t]}`}</span>`).join('') : `<span>You ${me.score}</span>${rest ? `<span>${safe(rest.name)}${botMark(rest)} ${rest.score}</span>` : ''}`) + limit;
  if (g.range) $('score').innerHTML = '<span>Test range</span>';
  const mine = flags && g.flags[me.team], theirs = flags && g.flags[1 - me.team];
  $('flags').textContent = !flags || g.winner ? '' : theirs.by === me.id ? 'You have their cod. Take it home!' : [theirs.by >= 0 ? 'We have their cod' : theirs.out ? 'Their cod is loose' : '', mine.by >= 0 ? 'Ours is stolen!' : mine.out ? 'Ours is loose' : ''].filter(Boolean).join(' · ');
  if (g.sectors.length) $('flags').innerHTML = g.winner ? '' : `${sectorRow()}${safe(sectorSays(me))}`;
  if (b && !g.winner) $('flags').textContent = bombSays(b, me);
  if (g.stash) $('flags').textContent = g.winner ? '' : stashSays(me);
  if (g.food || g.king || g.crowd || g.murk) $('flags').textContent = g.winner ? '' : smallSays(me);
  if (g.shoal) $('flags').textContent = g.winner ? '' : shoalSays(me);
  if (g.rally) $('flags').textContent = g.winner ? '' : rallySays(me);
  if (g.haul) $('flags').textContent = g.winner ? '' : haulSays(me);
  if (g.road) $('flags').textContent = g.winner ? '' : roadSays(me);
  else if (g.wave && !g.winner) $('flags').textContent = g.wave.rest > 0 ? `${g.wave.n ? 'Next wave' : 'They are coming'} in ${Math.ceil(g.wave.rest)}` : '';
  if (six(g)) $('flags').textContent = g.winner ? '' : sixSays(me);
  if (g.range) $('flags').textContent = dented;
  $('say').textContent = eyesOf ? `${g.road ? 'Back when this area is clear' : g.wave ? 'Back when this wave is over' : six(g) ? 'One life each' : 'Out until the next round'}. Watching ${eyesOf.name}` : oneLife() && me.dead && !say && !six(g) ? `You’re in from the next ${g.road ? 'area' : g.wave ? 'wave' : 'round'}` : say || hint;
}
/** Cod Team Six: how many are left, and what there is to do. */
const sixScore = () => { const n = gunsUp(g).length; return `<span class="team0">Six ${standing(g).length} left</span><span class="team1">${g.ops.phase ? 'Guns silenced' : `${n} gun${n === 1 ? '' : 's'}`}</span><small>${g.rules.time ? clockFace(Math.max(0, g.rules.time * 60 + (g.head ?? 0) - g.t)) : ''}</small>`; };
function sixSays(me) {
  const o = g.ops, next = Math.max(0, Math.ceil(o.next - g.t));
  if (me.team) return me.dead ? `Your rank marches in ${Math.max(1, Math.ceil(me.dead))}` : o.phase ? (o.left < LIFT ? `They are leaving in ${Math.ceil(o.left)}. Get to the jetty!` : 'Stop them reaching the jetty') : o.alarm ? `${standing(g).length} of them are out there` : 'All quiet. Keep your eyes open';
  if (me.dead || me.boat) return '';
  const set = g.tanks.find((q) => q.hp > 0 && q.fuse > g.t && Math.hypot(q.x - me.x, q.z - me.z) < 30);
  if (set) return `The charge is set: ${Math.ceil(set.fuse - g.t)}. ${Math.hypot(set.x - me.x, set.z - me.z) < 9 ? 'Swim!' : 'Mind your fins'}`;
  const t = g.tanks.find((q) => q.hp > 0 && q.work > 0 && Math.hypot(q.x - me.x, q.z - me.z) < 8);
  if (t) return `Setting the charge: ${Math.min(99, Math.round(t.work * 100))}%. Stay by it`;
  if (o.phase) { const [x, z] = g.map.six.out, off = Math.hypot(me.x - x, me.z - z); return off < LANDING ? `Hold on: the copter is ${Math.ceil(o.left)} s away` : o.left < LIFT ? `Back to the jetty! ${Math.ceil(o.left)} s` : 'All silent. Get to the jetty'; }
  return o.alarm ? `Get beside a gun to set a charge. Next rank in ${next}` : o.sus > 0 ? 'You’ve been seen! Drop them before they shout' : 'They don’t know you’re here. Stay in the grass, and use what is silenced';
}
function sixNews({ what }) {
  const ours = fly || !self().team;
  if (what === 'alarm') { sound.horn(false); banner('The alarm is up', ours ? 'Their guns can see you now, and every rank comes with a fife' : 'Six of them. After them!'); }
  if (what === 'set') { sound.fuss('clunk'); return; }
  if (what === 'clear') { sound.horn(true); banner('The guns are silent', ours ? 'Get to the jetty for your copter out' : 'They’re heading for the jetty. Stop them'); }
  if (what === 'away') { sound.horn(!!ours); banner(ours ? 'We’re out of here' : 'They got away', ''); }
  if (what === 'lift') { sound.horn(true); banner(ours ? 'Hold the jetty' : 'They are at the jetty', ours ? `${LIFT} seconds. The copter is on its way` : `${LIFT} seconds until they escape`); }
}
/** What to do now, in a few words. */
function bombSays(b, me) {
  if (b.idle) return 'Waiting for the other team';
  if (b.over) return '';
  const attacking = me.team === b.attack, share = `${Math.min(99, Math.floor(b.work * 100))}%`, mate = g.ents[b.by];
  if (b.who === me.id) return b.planted >= 0 ? `Defusing: ${share}. Stay on it` : `Planting: ${share}. Stay in the ring`;
  if (b.planted >= 0) return attacking ? 'Guard the bomb cod until it goes off' : b.who >= 0 ? `${g.ents[b.who].name} is defusing: ${share}` : `Defuse the bomb cod at ${'AB'[b.planted]}`;
  if (!attacking) return 'Defend A and B';
  return b.by === me.id ? 'You have the bomb cod. Take it to A or B' : b.by >= 0 ? `Cover ${mate.name}` : 'The bomb cod is loose. Pick it up';
}
// ---------- looking round before a match (tour.js) ----------
let onto = false; // is a rocket of ours locked on to a copter?
let trip = null; // { game, list }: what we are being shown
function lookRound(me) {
  const on = playingNow() && touring(g) && !fly;
  document.body.classList.toggle('touring', on);
  $('tour').hidden = !on;
  if (!on) { trip = null; return null; }
  if (trip?.game !== g || trip.life !== me.life) trip = { game: g, life: me.life, shown: -1, list: tourOf(g, me) };
  const at = tourAt(trip.list, Math.max(0, TOUR - (g.head - g.t)), calm), s = trip.list[at.i], secs = Math.ceil(g.head - g.t);
  if (trip.shown < 0) { // the same all the way through: what we are about to play, and what is different about it
    trip.shown = 0;
    $('tour').querySelector('b').textContent = (front(g) && Object.values(LISTS).find((l) => l.of[0][1][0] === g.map.id)?.name) || OPTIONS[0].choices.find(([v]) => v === g.rules.mode)[1];
    $('tour').querySelector('small').textContent = front(g) ? g.map.front.words.say[me.team] : howTo(g, me);
    $('tour').querySelector('ul').innerHTML = oddities(g.rules).map(([silly, text]) => `<li${silly ? ' class="silly"' : ''}>${text}</li>`).join('');
  }
  $('tour').querySelector('i').textContent = secs > 0 ? secs : '';
  $('skip').hidden = !alone(g);
  $('skip').textContent = document.pointerLockElement ? 'Click to skip' : 'Skip'; // the mouse is ours by then, and there is no cursor
  return { ...at, tags: s.tags ?? [] };
}
function skipTour() {
  if (!trip || !alone(g)) return;
  if (net && !(net instanceof Host)) net.link.send({ k: 'skip' }); else cutShort(g);
}
$('skip').addEventListener('click', skipTour);
addEventListener('pointerdown', (e) => { if (trip && document.pointerLockElement && e.button === 0) skipTour(); });
/** Labels over the sites and the bomb, at the edge of the screen when they are out of view. */
function mark(vp, eye, mix, from) {
  const b = g.bomb, on = [];
  if (b && !b.over && !b.idle && mode === 'play') {
    const attacking = fly || self().team === b.attack;
    sitesOf(g.map, 1 - b.attack).forEach(([x, z], i) => { if (b.planted < 0) on.push([x, groundAt(g.map, x, z) + 1.6, z, 'AB'[i], '']); });
    if (b.planted >= 0) on.push([b.x, b.y + 1.4, b.z, `${'AB'[b.planted]} · ${Math.ceil(b.fuse)}s`, 'hot']);
    else if (attacking && b.by < 0) on.push([b.x, b.y + 1.2, b.z, 'Bomb', 'hot']);
  }
  if (mode === 'play' && !g.winner) g.sectors.forEach((s, i) => { if (openNow(g, i) && Math.hypot(s.x - eye[0], s.z - eye[2]) > ringOf(g.map) * 0.8) on.push([s.x, s.y + 5.4, s.z, letter(i), `sector team${s.own}`]); });
  if (g.stash?.n && g.stash.due < Infinity && mode === 'play' && !g.winner && !(Math.hypot(g.stash.x - eye[0], g.stash.z - eye[2]) < REACH)) {
    const s = g.stash, left = Math.ceil(s.due - g.t);
    on.push([s.x, s.y + 3.6, s.z, left > 0 ? `Drop in ${left}` : s.work ? `${s.by === self().team && !fly ? 'Ours' : fly ? teamName(s.by) : 'Theirs'} ${Math.floor((s.work / OPENING) * 100)}%` : 'Open it', 'hot']);
  }
  if (mode === 'play' && !g.winner) for (const e of g.ents) if (!e.off && !e.dead && (e.id !== seat || fly)) { const say = isKing(g, e) ? 'Juggernaut' : g.food && e.mass >= 7 ? `Size ${Math.round(e.mass)}` : outed(g, e) ? 'There!' : ''; if (say) on.push([mix(e.px, e.x), mix(e.py, e.y) + 1.5 + (e.big || 1) * 0.8, mix(e.pz, e.z), say, 'hot']); }
  if (g.shoal && mode === 'play' && !g.winner) {
    const s = g.shoal; if (s.until > 0 && Math.hypot(s.x - eye[0], s.z - eye[2]) > RING) on.push([s.x, s.y + 3.4, s.z, 'Ring', 'sector']);
    for (const e of g.ents) { const n = e.off || e.dead || (e.id === seat && !fly) ? 0 : schoolOf(g, e).length; if (n > 2) on.push([mix(e.px, e.x), mix(e.py, e.y) + 2.3, mix(e.pz, e.z), `${n} behind`, 'hot']); } // the longer, the harder to hide
  }
  if (g.rally && mode === 'play' && !g.winner) { const places = raceOrder(g); for (const t of g.tanks) if (fly || t.i !== self().team) on.push([t.x, t.y + 3.5, t.z, NTH[places.indexOf(t.i)], `sector team${t.i}`]); }
  if (g.haul && mode === 'play' && !g.winner) {
    const me = self(), ride = tankOf(g, me) ?? rideOf(g, me) ?? seatIn(g, me), mine = !fly && ride && cargoOf(g, ride);
    for (const s of g.haul.loads) {
      const side = s.on >= 0 ? sideOf(g, g.tanks[s.on]) : -1, left = Math.ceil(s.due - g.t), what = s.worth > 1 ? 'Crate ×2' : 'Crate';
      if (s !== mine && Math.hypot(s.x - eye[0], s.z - eye[2]) > 5) on.push([s.x, s.y + (s.on < 0 ? 3 : 4), s.z, left > 0 ? `${what} in ${left}` : s.on < 0 ? (s.work ? `${what} ${Math.floor((s.work / LOADING) * 100)}%` : what) : side < 0 ? what : fly ? `${what}: ${teamName(side)}` : side === me.team ? `Ours: ${what.toLowerCase()}` : `Theirs: ${what.toLowerCase()}`, 'hot']);
    }
    if (!fly) for (const [x, z] of depotsOf(g.map, me.team)) if (mine || Math.hypot(x - eye[0], z - eye[2]) < 60) on.push([x, groundAt(g.map, x, z) + 5, z, 'Depot', `sector team${me.team}`]);
  }
  if (six(g) && mode === 'play' && !g.winner && (fly || !self().team)) { for (const t of gunsUp(g)) on.push([t.x, t.y + 2.4, t.z, 'Gun', 'hot']); const [x, z] = g.map.six.out; if (g.ops.phase) on.push([x, groundAt(g.map, x, z) + 2.5, z, 'Pick-up', 'hot']); }
  if (mode === 'play' && !g.winner && !six(g)) for (const t of g.tanks) if (runs(t) && t.by < 0 && t.gun < 0 && Math.hypot(t.x - eye[0], t.z - eye[2]) < (t.homes ? 25 : !g.map.cars ? 70 : self().tank || self().ride || self().aboard ? 0 : 42)) on.push([t.x, t.y + modelOf(t).high + 1.2, t.z, calledOf(t), '']);
  for (const s of g.picks) if (s.kind === 'copter' && !s.wait && mode === 'play' && !self().copter) on.push([s.x, s.y + 2.2, s.z, 'Copter', '']);
  for (const s of g.picks) if (s.kind === 'salvo' && !s.wait && mode === 'play' && !self().salvo) on.push([s.x, s.y + 2.2, s.z, 'Artillery', '']);
  if (g.salvo && mode === 'play') on.push([g.salvo.x, topAt(g.map, g.salvo.x, g.salvo.z) + 2.5, g.salvo.z, 'Artillery', 'hot']);
  if (g.road && mode === 'play' && !g.winner && g.wave.rest > 0) {
    const ahead = ready(g), i = g.road.at;
    if (ahead) { const [x, z] = PASSES[i]; on.push([x, groundAt(g.map, x, z) + 5.5, z, g.road.fuse > g.t ? String(Math.ceil(g.road.fuse - g.t)) : 'Set a charge', 'hot']); }
    for (const [x, z] of [BOXES[ahead ? i + 1 : i]]) if (Math.hypot(x - eye[0], z - eye[2]) < 70) on.push([x, groundAt(g.map, x, z) + 1.9, z, 'Tackle box', '']);
  }
  for (const e of g.ents) if (e.zombie && !e.dead && e.score === BOSS && mode === 'play') on.push([mix(e.px, e.x), mix(e.py, e.y) + 4.6, mix(e.pz, e.z), e.name, 'hot']);
  if (mode === 'play' && !fly) for (const s of g.picks) if (s.wait > 0 && s.wait < 99) { // on its way back: a faint clock where it will be, for whoever is near and can see the place
    const d = [s.x - eye[0], s.y + 1 - eye[1], s.z - eye[2]], far = Math.hypot(...d);
    if (far < 15 && (far < 1 || rayWorld(g.map, ...eye, ...d.map((v) => v / far), far) > far - 0.4)) on.push([s.x, s.y + 1, s.z, String(Math.ceil(s.wait)), 'name soon', s]);
  }
  if (g.wave && mode === 'play' && !g.wave.rest && foesLeft() <= 3) for (const e of g.ents) if (e.zombie && !e.dead && e.score !== BOSS) on.push([mix(e.px, e.x), mix(e.py, e.y) + 2.1, mix(e.pz, e.z), e.name, '']); // the last few, so that nobody has to look for them
  if (fly && mode === 'play') for (const e of g.ents) if (!e.off && !e.zombie && !e.dead && !(e.id === fly.on && fly.eyes)) on.push([e.x, e.y + (e.tank ? 3.6 : 2), e.z, e.name, `name team${g.teams ? e.team : ''}${e.bot ? ' bot' : ''}`]);
  const me = self();
  if (named && !fly && (g.teams || g.wave) && mode === 'play') for (const e of g.ents) if (!e.off && !e.dead && e !== me && e !== from && allies(g, e, me)) on.push([mix(e.px, e.x), mix(e.py, e.y) + (e.tank ? 3.4 : 1.75), mix(e.pz, e.z), e.name, `name mate team${e.team}${e.bot ? ' bot' : ''}`]);
  if (Array.isArray(from)) on.splice(0, on.length, ...from.map(([x, y, z, text, sort]) => [x, y, z, text, sort ?? (text.length === 1 ? 'sector' : '')]));
  if (hard() && !fly && !Array.isArray(from)) for (let i = on.length; i--;) if (!/sector|team|mate|hot/.test(on[i][4] ?? '') && on[i][3].length > 1) on.splice(i, 1); // no signs over things: only the team, and what the match is about
  const lock = mode === 'play' && !me.dead && !fly && me.w === 2 && !me.tank && !me.ride ? lockOn(g, me, heading(input.yaw, input.pitch)) : null;
  if (lock) { const p = copterNow(g, lock); on.push([p.x, p.y + 0.4, p.z, 'Locked on', 'hot']); }
  if (!!lock !== onto) { onto = !!lock; if (onto) sound.locked(); }
  const box = $('marks');
  while (box.children.length > on.length) box.lastChild.remove();
  while (box.children.length < on.length) box.append(document.createElement('b'));
  on.forEach(([x, y, z, text, kind, pad], i) => {
    const at = (k) => vp[k] * x + vp[4 + k] * y + vp[8 + k] * z + vp[12 + k], w = at(3);
    let u = at(0) / Math.abs(w), v = at(1) / Math.abs(w);
    if (w < 0) { u = u < 0 ? -1 : 1; v = -0.2; } // behind us
    const el = box.children[i], far = Math.round(Math.hypot(x - eye[0], z - eye[2])), px = Math.max(34, Math.min(innerWidth - 34, (u / 2 + 0.5) * innerWidth)), py = Math.max(110, Math.min(innerHeight * 0.62, (0.5 - v / 2) * innerHeight));
    el.className = kind;
    const plain = kind.startsWith('name'), words = plain ? text : `${text} ${far}m`;
    el.hidden = plain && (w < 0 || Math.abs(u) > 1 || Math.abs(v) > 1 || far > (kind.includes('mate') ? (g.ents.length > 33 && folk(g).length > 24 ? 40 : 80) : 45));
    // Team mates: fainter further off, and more so when they are where we aim.
    // Everything else can be seen through as well, so that nobody hides behind a label.
    const aimed = !plain && Math.hypot(px - innerWidth / 2, py - innerHeight / 2) < 120;
    el.style.opacity = kind.includes('mate') ? Math.max(0.4, 0.8 - far / 120) * (Math.hypot(u * innerWidth, v * innerHeight) < 80 ? 0.45 : 1) : plain ? '' : (kind.startsWith('sector') ? 0.45 : kind === 'hot' ? 0.75 : 0.55) * (aimed ? 0.55 : 1);
    if (pad) {
      if (el.dataset.of !== pad.kind || !el.firstElementChild) { el.dataset.of = pad.kind; el.innerHTML = `${codIcon(css(PICKED[pad.kind]))}<i></i>`; }
      el.style.setProperty('--gone', `${Math.round(100 * (1 - Math.min(1, pad.wait / backIn(g, pad.kind))))}%`);
      if (el.lastElementChild.textContent !== words) el.lastElementChild.textContent = words;
    } else if (kind.endsWith(' bot')) { if (el.textContent !== words || !el.querySelector('.bot-mark')) el.innerHTML = safe(words) + botIcon; } else if (el.textContent !== words || el.firstElementChild) el.textContent = words;
    el.style.transform = `translate(${px.toFixed(1)}px,${(plain ? (0.5 - v / 2) * innerHeight : py).toFixed(1)}px) translate(-50%,-50%)`;
  });
}
function feed(by, who, how) {
  if (by === who && how === 'salvo' && front(g)) { // nobody's doing
    lines = [...lines, { html: `${codIcon(css(tint(who.id)))}A shell got ${safe(label(who).replace('You', 'you'))}${botMark(who)}`, until: clock + 4 }].slice(-4);
    return drawFeed();
  }
  lines.push({ html: `${safe(label(by))}${botMark(by)}${honours(by)}${codIcon(css(tint(by.id)))}${did(how, `${safe(by === who ? (by.id === seat ? 'yourself' : 'themselves') : label(who).replace('You', 'you'))}${by === who ? '' : botMark(who)}`)}`, until: clock + 4 });
  lines = lines.slice(-4);
  drawFeed();
}
function tell(text) { lines.push({ html: safe(text), until: clock + 4 }); drawFeed(); }
const drawFeed = () => { $('feed').innerHTML = lines.map((l) => `<div>${l.html}</div>`).join(''); };

// ---------- happenings ----------
function burst(x, y, z, n, power, tint) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, u = Math.random();
    bits.push({ x, y, z, vx: Math.cos(a) * power * (0.4 + u), vy: power * (0.5 + Math.random()), vz: Math.sin(a) * power * (0.4 + u), spin: Math.random() * TAU, life: 0.55 + Math.random() * 0.4, tint, size: 0.2 + Math.random() * 0.16 });
  }
  if (bits.length > 160) bits = bits.slice(-260);
}
/** What somebody's cod bursts into, if their killer has earned that. */
function flourish(e, x, y, z) {
  const [, hues, { lift = 0, power, flash = 0, n = 22 } = {}] = BURSTS[silly(g.rules, 'confetti') ? 2 : e?.skin?.burst ?? 0];
  for (let i = 0; hues && i < n; i++) {
    const a = Math.random() * TAU, u = 0.5 + Math.random() * 0.5;
    bits.push({ x, y, z, vx: Math.cos(a) * power * u, vy: power * (0.25 + Math.random() * 0.8), vz: Math.sin(a) * power * u, spin: Math.random() * TAU, life: 1.1 + Math.random() * 0.7, tint: rgb(hues[i % hues.length]), size: 0.3 + Math.random() * 0.22, plain: 1, lift, flash: flash * 0.5 });
  }
}
const spray = (n, x, y, z, power, tint, size, more) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, u = Math.random();
    bits.push({ x, y, z, vx: Math.cos(a) * power * u, vy: power * (0.1 + Math.random() * 0.8), vz: Math.sin(a) * power * u, spin: Math.random() * TAU, life: 3, tint, size: size * (0.6 + Math.random() * 0.8), shape: [0.3, 0.3], ...more });
  }
};
/** One of the copter's shots going off: a small ball of hot cod and what it throws up. It swells and fades; it doesn't flash, since there are a hundred a second. */
let popping = 0;
let struckAt = -9;
/** A cannon shell in somebody. A hundred a second would be a smear of noise, so one in seven or so is heard. */
const strike = (near) => { if (clock - struckAt > 0.07) { struckAt = clock; sound.pop(near, true); } };
function pops({ x, y, z }, near, who = false) {
  for (let i = 0; i < 2; i++) { const a = Math.random() * TAU; bits.push({ x: x + Math.cos(a) * 0.12, y: y + 0.1, z: z + Math.sin(a) * 0.12, vx: Math.cos(a) * 1.6, vy: 1.6 + Math.random(), vz: Math.sin(a) * 1.6, spin: a, life: 0.16 + Math.random() * 0.1, tint: i % 2 ? [1, 0.42, 0.06] : [1, 0.72, 0.2], size: 0.95, plain: 1, flash: 0.12 }); }
  if (clock - popping < 0.05) return who ? strike(near) : undefined; // the rest is for one in five
  popping = clock;
  for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; bits.push({ x, y, z, vx: Math.cos(a) * 5, vy: 3 + Math.random() * 3, vz: Math.sin(a) * 5, spin: a, life: 0.6, tint: i ? g.map.floor : [1, 0.55, 0.1], size: 0.24, plain: 1 }); }
  if (inside()) heatUp(x, y, z, 0.9, 3);
  if (who) strike(near); else sound.pop(near);
}
const blasts = [];
/** A grenade: a ball of burning cod, then the pieces. */
/** A barrel: staves of red cod standing round a fat one, with two yellow hoops. Alight once it has been hit. */
function barrel(list, k) {
  const lit = k.hp === 1, glow = lit ? 0.3 + 0.25 * Math.sin(clock * 24) : (k.heat ?? 0) * 0.4;
  put(list, [k.x, k.y + 0.66, k.z], [0, HALF_PI, 0], [0.7, 0.7, 1.05], [0.36, 0.08, 0.06], { flash: glow });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; put(list, [k.x + Math.cos(a) * 0.4, k.y + 0.66, k.z + Math.sin(a) * 0.4], [-a, HALF_PI, 0], [0.26, 0.34, 1.12], i % 2 ? [0.86, 0.17, 0.13] : [0.74, 0.12, 0.1], { flash: glow }); }
  for (const h of [0.36, 0.98]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + h; put(list, [k.x + Math.cos(a) * 0.5, k.y + h, k.z + Math.sin(a) * 0.5], [Math.PI - a, 0, 0], [0.12, 0.2, 0.56], [1, 0.8, 0.2], { flash: glow }); }
  if (!lit) { k.lit = false; return; }
  if (!k.lit) { k.lit = true; if (playingNow()) sound.sizzle(Math.max(0, 1 - Math.hypot(k.x - self().x, k.z - self().z) / 24)); }
  if (Math.random() < 0.6 && mode !== 'paused') bits.push({ x: k.x + (Math.random() - 0.5) * 0.7, y: k.y + 1.3, z: k.z + (Math.random() - 0.5) * 0.7, vx: Math.random() - 0.5, vy: 3.5 + Math.random() * 2, vz: Math.random() - 0.5, spin: Math.random() * TAU, life: 0.35 + Math.random() * 0.3, tint: Math.random() < 0.6 ? [1, 0.6, 0.15] : [0.25, 0.23, 0.22], size: 0.32 });
}
const craters = []; // the latest, which still smoke
const plumes = []; // what stands over a wreck: see trails.js
function burn(x, z, k, y = groundAt(g.map, x, z)) { plumes.push({ x, y: y + 0.3, z, k, t: clock }); if (plumes.length > PLUMES) plumes.shift(); }
const SMOKE = 14; // seconds they do
/** Is it one that kills with splinters? The grenade everybody starts with, a frag, and the two mines. */
const splinters = ({ kind, keg, big, huge, tank, rocket, head }) => (head === 2 ? true : kind === undefined ? keg === undefined && !big && !huge && !tank && !rocket : [FRAG, CODMORE, HOPPER].includes(kind));
const slivers = []; // splinters on their way: { from, way, far, t, v }
/** A frag: a small white flash, a ring of dust along the ground, and dark splinters going out in straight lines. */
function shatter({ x, y, z, kind, yaw = 0 }) {
  const aimed = kind === CODMORE, hopped = kind === HOPPER, up = y + (hopped ? 0.1 : 0.35), [fx, , fz] = aimed ? heading(yaw) : [0, 0, 0], n = aimed ? 54 : 38; // a Codmore all goes one way, and a Bouncing codty goes off at the height of your middle, all round and level
  heatUp(x, y, z, 2.2, 14);
  blasts.push({ x: x + fx * 0.5, y: y + (hopped ? 0 : 0.3), z: z + fz * 0.5, t: clock, k: 0.4, sharp: true });
  for (let i = 0; i < n; i++) {
    const a = aimed ? yaw + (Math.random() + Math.random() - 1) * 1.1 : i * 2.4 + Math.random(), u = aimed ? Math.random() * 0.4 - 0.08 : hopped ? Math.random() * 0.3 - 0.13 : Math.random() ** 1.6 * 0.95 - 0.06, k = Math.sqrt(1 - u * u), way = [-Math.sin(a) * k, u, -Math.cos(a) * k], far = rayWorld(g.map, x, up, z, ...way, (aimed ? 9 : 6) + Math.random() * 5);
    slivers.push({ from: [x, up, z], way, far, t: clock + Math.random() * 0.015, v: 42 + Math.random() * 26 });
    if (scarred && i % 3 === 0) scars.hole(g.map, x + way[0] * far, up + way[1] * far, z + way[2] * far, 0.6);
  }
  if (slivers.length > 160) slivers.splice(0, slivers.length - 160);
  for (let i = 0; i < 16; i++) { const a = aimed ? yaw + (i / 15 - 0.5) * 2 : i * 0.393, u = 7.5 + Math.random() * 2; bits.push({ x: x - Math.sin(a) * 0.4, y: y + 0.15, z: z - Math.cos(a) * 0.4, vx: -Math.sin(a) * u, vy: hopped ? -1 : 0.5, vz: -Math.cos(a) * u, lift: 12, spin: a, life: 0.34, tint: [0.62, 0.59, 0.54], size: 0.55, clear: true, plain: 1 }); }
  burst(x, y + 0.2, z, 7, 5, [0.2, 0.17, 0.15]);
}
function explosion(e) {
  const { x, y, z, keg, big, huge, tank: shell } = e;
  if (sunk(x, y, z)) { // a column of water, and a ring of it
    const k = huge ? 1.6 : big || shell ? 1.25 : 0.9;
    for (let i = 0; i < 46; i++) { const a = i * 2.4, u = (i % 3 ? 0.9 + Math.random() * 1.4 : 4 + Math.random() * 2.5) * k, white = i % 4 !== 1; bits.push({ x: x + Math.cos(a) * 0.5, y: 0.3, z: z + Math.sin(a) * 0.5, vx: Math.cos(a) * u, vy: (i % 3 ? 9 + Math.random() * 8 : 3.5 + Math.random() * 2) * k, vz: Math.sin(a) * u, spin: a, life: 1.3 + Math.random() * 0.9, tint: white ? [0.9, 0.95, 0.97] : [0.5, 0.66, 0.74], size: (0.45 + Math.random() * 0.4) * k }); }
    return;
  }
  if (splinters(e)) return shatter(e);
  heatUp(x, y, z, huge ? 7 : big ? 5.5 : 3.8, 14);
  shaken(x, y, z, huge ? 16 : big || shell ? 12 : 8);
  if (keg !== undefined) for (let i = 0; i < 14; i++) { const a = i * 2.4, u = 3 + Math.random() * 6; bits.push({ x, y: y + 0.3, z, vx: Math.cos(a) * u, vy: 5 + Math.random() * 6, vz: Math.sin(a) * u, spin: Math.random() * TAU, life: 2.5 + Math.random() * 2, tint: i % 4 ? [0.8, 0.15, 0.12] : [1, 0.8, 0.2], size: 0.75, shape: [0.24, 0.3], lasting: true }); }
  blasts.push({ x, y: y + 0.4, z, t: clock, k: huge ? 4 : big ? BIG * 1.25 : shell ? 1.7 : [1, 0.6, 1, 1.45][e.head ?? 0], fierce: e.kind === BLAST });
  for (const c of [[1, 0.8, 0.25], [1, 0.5, 0.25], [0.56, 0.82, 0.42]]) burst(x, y + 0.3, z, huge ? 24 : big ? 20 : 9, huge ? 19 : big ? 11 : 7, c);
  if (g.rules.dig && y - groundAt(g.map, x, z) < 1.8) { craters.push({ x, z, k: huge ? 3 : big || shell ? 1.5 : 1, t: clock, due: clock + 0.35 }); if (craters.length > 9) craters.shift(); }
  if (huge) for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, u = Math.random() * 3; bits.push({ x: x + Math.cos(a) * u, y: y + 0.5, z: z + Math.sin(a) * u, vx: Math.cos(a) * u * 0.8, vy: 9 + Math.random() * 7, vz: Math.sin(a) * u * 0.8, spin: Math.random() * TAU, life: 1.6 + Math.random(), tint: i % 3 ? [0.36, 0.33, 0.32] : g.map.floor, size: 0.9 + Math.random() * 0.7 }); } // a column of dirt and smoke
}
/** A shot into the sea: a thin white column, straight up and down again. */
function spout(x, z) {
  if (clock - spouted < 0.02 || Math.hypot(x - lens[0], z - lens[2]) > 70) return; // a minigun would be all of them
  spouted = clock;
  for (let i = 0; i < 9; i++) bits.push({ x: x + (Math.random() - 0.5) * 0.15, y: 0.25, z: z + (Math.random() - 0.5) * 0.15, vx: (Math.random() - 0.5) * (i < 4 ? 0.5 : 2.4), vy: i < 5 ? 3.5 + i * 1.3 : 2 + Math.random() * 1.5, vz: (Math.random() - 0.5) * (i < 4 ? 0.5 : 2.4), spin: Math.random() * TAU, life: i < 4 ? 0.9 : 0.5, tint: i % 3 ? [0.9, 0.96, 1] : [0.62, 0.82, 0.92], size: i < 5 ? 0.62 - i * 0.05 : 0.3, shape: [0.42, 0.42], plain: 1, flash: 0.1 });
}
let spouted = -9;
/** A blast indoors brings the dust down from the ceiling, and a few crumbs of it. */
function shaken(x, y, z, reach) {
  if (calm) return;
  for (let i = 0, n = touch ? 12 : 26; i < n; i++) {
    const a = i * 2.4, r = reach * Math.sqrt((i + 0.5) / n), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const top = Math.min(...around(g.map, px, pz).filter((b) => b.under > y + 0.8 && b.under < y + 7 && Math.abs(px - b.x) < b.w && Math.abs(pz - b.z) < b.d).map((b) => b.under));
    if (top < 99) bits.push({ x: px, y: top - 0.42, z: pz, /* lower, and it would be taken for something on the floor above */ vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random(), vz: (Math.random() - 0.5) * 0.4, spin: Math.random() * TAU, life: 1.1 + Math.random() * 0.8, ...(i % 3 ? { tint: [0.84, 0.8, 0.72], size: 0.5, plain: -1, clear: true, swell: 1.1, lift: 11.5, shape: [0.7, 0.8] } : { tint: [0.6, 0.56, 0.5], size: 0.13, shape: [0.6, 0.6], plain: 1 }) });
  }
}
/** Does it go off in the sea? */
const sunk = (x, y, z) => !!g.map.wet?.(x, z) && y - groundAt(g.map, x, z) < 2.5;
const pellets = []; // from shotguns, on their way, and from sniper rifles (`fast`), which have hit already: this is only to see
const BULLET = 700; // metres a second
const beams = []; // railcod shots, fading
const pinned = []; // cod spiked to walls
const quills = []; // bolts that hit nothing but a wall, still in it
const FULL = { dart: 99, tank: 1.9, rocket: 1.25, lob: 1.9, salvo: 3.2, charge: 1.6, sticky: 1.5 }; // metres off at which high explosive leaves nothing but a red mist. A tank's dart always does
const guarded = new Map(); // whose shield was hit → when
/** Does it have a shield to be seen? The Six wear theirs, as a vest (gear.js). */
const warded = (e) => e.armor > 0 && !six(g);
const sprung = new Map(); // which jump pad → when it last threw somebody
let swung; // and with what
const slaps = new Map(); // who is slapping → when they started
/** Whoever a railcod catches flies to the wall and stays there. */
function pin(e, { at, dir }) {
  const before = pinned.filter((p) => clock - p.t < 0.1 && Math.hypot(p.wall[0] - at[0], p.wall[1] - at[1], p.wall[2] - at[2]) < 0.3).length; // by the same spike: they are stacked along it
  const back = before * 0.62 * (e.big ?? 1) + 0.3 + 0.75 * Math.abs(Math.cos(e.yaw - Math.atan2(-dir[0], -dir[2]))) * (e.big ?? 1); // nose or tail first, it sticks out of the wall
  if (gory) for (const side of [1, -1]) gore.harm.add(e.id, CRATER, { z: 0, y: 0.005, side }, 0.085); // torn open where the spike goes in, and where it comes out
  pinned.push({ wall: at, id: e.id, row: gory ? gore.harm.row(e.id) : 0, t: clock, from: [e.x, e.y + 0.8, e.z], at: at.map((v, i) => v - dir[i] * back), dir, yaw: e.yaw, hang: 0.25 + Math.random() * 0.5, wet: 0 });
  if (pinned.length > 8) pinned.shift();
}
/** Someone took, dropped, returned or captured a team's cod. */
function flagNews({ what, team }, who) {
  const ours = !fly && team === self().team, name = who && label(who), whose = fly ? `${teamName(team)}’s` : ours ? 'our' : 'their';
  if (what === 'take') { sound.announce(ours ? 'stolen' : 'taken'); tell(`${name} took ${whose} cod`); }
  if (what === 'drop') tell(`${name} dropped ${whose} cod`);
  if (what === 'home') { if (ours) sound.announce('home'); tell(`${whose[0].toUpperCase()}${whose.slice(1)} cod is back home`); }
  if (what === 'score') {
    banner('Cod captured!', `${name}, for the ${TEAMS[who.team].name.toLowerCase()}`);
    sound.announce('score');
  }
}
/** A sector has changed hands. */
/** C-Day: a line has fallen. */
function lineNews(e) {
  if (e.what !== 'on') return;
  const ours = !fly && self().team === 0, now = `${letter(both(g)[0])} and ${letter(both(g)[1])}`;
  banner(g.map.front.words.on[ours ? 0 : 1][e.line], ours ? `Now take ${now}. More of you are on their way` : `Fall back. Hold ${now}`);
  sound.gold();
}
function sectorNews(e, who) {
  const name = letter(e.s), ours = !fly && e.team === self().team, mine = !fly && e.ids.includes(seat);
  if (e.what === 'lose') return; // the row of letters shows it
  if (mine) { tell(`You took ${name}`); sound.gold(); } else tell(fly || !ours ? `${teamName(e.team)} took ${name}` : `We took ${name}`); // no voice: it happens every few seconds
}
/** The Haul: a crate on its way, down, on somebody's wheels, in the road, or home. */
function haulNews(e) {
  const ours = !fly && e.team === self().team, off = Math.hypot(e.x - self().x, e.z - self().z), me = !fly && e.ids?.includes(seat), big = g.haul.loads.find((s) => s.i === e.load)?.worth > 1 || e.worth > 1;
  if (e.what === 'soon' && big) { banner('The big one', 'Lands in the middle and counts double'); sound.fuss('whip'); }
  if (e.what === 'down') { tell(big ? 'The big crate is down' : 'A crate is down'); sound.crumble(Math.max(0.1, 1 - off / 90)); }
  if (e.what === 'load' && !fly && !ours && off < 60) tell('They are loading a crate');
  if (e.what === 'taken') { if (me) { banner('Loaded!', 'Get it to one of your depots'); sound.gold(); } else { tell(fly || !ours ? `${fly ? teamName(e.team) : 'They'} have a crate. Wreck them` : 'We have a crate. Look after it'); if (!fly && !ours) sound.locked(); } }
  if (e.what === 'spilt') { tell('A crate is lying in the road'); sound.crumble(Math.max(0.15, 1 - off / 90)); }
  if (e.what === 'gone') tell('Nobody took it. Another is coming');
  if (e.what === 'home') { if (me) { banner(big ? 'Home, and it counts twice!' : 'Home!', 'Another is coming'); sound.trophy(); } else { tell(fly || !ours ? `${teamName(e.team)} got a crate home` : 'We got a crate home'); if (ours) sound.gold(); else sound.horn(false); } }
}
/** Dead drop: another on its way, down, or open. */
function stashNews(e) {
  const ours = !fly && e.team === self().team, off = Math.hypot(e.x - self().x, e.z - self().z);
  if (e.what === 'soon') { banner(g.stash.n > 1 ? 'Another drop' : 'Dead drop', fly ? '' : `${Math.round(off)} m away. Stay beside the canister until it is open`); sound.fuss('whip'); }
  if (e.what === 'down') { tell('The canister is down'); sound.crumble(Math.max(0.15, 1 - off / 90)); }
  if (e.what === 'open' && !fly && !ours) { tell('The other team is at the canister'); sound.locked(); }
  if (e.what === 'gone') tell('Nobody opened it in time');
  if (e.what === 'took') { if (!fly && e.ids.includes(seat)) { banner('Caviar!', 'You opened it'); sound.trophy(); } else { tell(fly || !ours ? `${teamName(e.team)} opened it` : 'We opened it'); if (ours) sound.gold(); else sound.horn(false); } }
}
const SIDES = ['Site A', 'Site B'];
/** Search and destroy: what has just happened to the bomb. */
function bombNews(e, who) {
  if (fly) {
    const said = { start: `${teamName(e.team ?? g.bomb.attack)} attacks`, plant: `Bomb planted at ${'AB'[e.site]}`, defuse: 'Bomb defused', round: `Round to ${teamName(e.team ?? 0)}` }[e.what];
    if (e.what === 'start') { gore.clear(); pinned.length = fried.length = 0; }
    if (e.what === 'boom') sound.blast(playingNow() ? 1 : 0);
    return said && banner(said, '');
  }
  const b = g.bomb, ours = self().team === (e.team ?? b.attack), name = who && label(who);
  if (e.what === 'start') {
    gore.clear();
    pinned.length = fried.length = 0;
    banner(ours ? 'Attack' : 'Defend', ours ? (e.id === seat ? 'You have the bomb cod. Take it to A or B' : `${name} has the bomb cod. Get it to A or B`) : 'Keep the bomb cod away from A and B');
  }
  if (e.what === 'take' && ours) tell(`${name} picked up the bomb cod`);
  if (e.what === 'drop' && ours) tell(`${name} dropped the bomb cod`);
  if (e.what === 'plant') { sound.announce('plant'); banner('Bomb planted', `${SIDES[e.site]}. ${ours ? 'Don’t let them defuse it' : 'Stand on it to defuse it'}`); }
  if (e.what === 'defuse') tell(`${name} defused the bomb cod`);
  if (e.what === 'boom') sound.blast(playingNow() ? 1 : 0);
  if (e.what === 'round') {
    const why = { cods: 'Everyone on the other side is out', time: 'The attackers ran out of time', boom: 'The bomb cod went off', defuse: 'The bomb cod was defused' }[e.why] ?? '';
    banner(ours ? 'Round won' : 'Round lost', why);
    sound.announce(ours ? 'round' : 'lost');
  }
}
const playingNow = () => mode === 'play' || (mode === 'paused' && !!net?.playing); // a match against bots stands still on the pause menu, and so should be quiet
/** Once you are out for the round, whose eyes you see through. */
let diedAt = 0;
// ---------- Cod School: three questions about cod before you are back ----------
let learnt = null; // when we last looked
let study = null; // { life, list: [question], n: which we are at, order: how its answers are shown, left: seconds, picked, answers, done }
const QUIZ = Object.fromEntries(['top', 'time', 'ask', 'picks', 'fact', 'next'].map((k) => [k, $(`quiz-${k}`)]));
/** Every frame: start when we are codded, count down, and put it away when we are back. */
function learn(me) {
  const at = performance.now() / 1000, dt = Math.min(1, at - (learnt ?? at)); // by the clock on the wall, as the server does, however slow this device is
  learnt = mode === 'play' ? at : null;
  const on = school(g) && !touring(g) && mode === 'play' && !!me.dead && !g.winner && !fly && !demo();
  if (!on) { if (study && (!me.dead || !school(g) || g.winner || demo())) study = null; if (mode === 'play' || !study) { $('quiz').hidden = !study || study.done || mode !== 'play'; document.body.classList.toggle('studying', !$('quiz').hidden); } return; }
  if (study && study.life !== me.life) study = null;
  if (!study) {
    if (me.lost && clock - diedAt < 0.9) return; // see what happened first
    const asked = (saved('cod-asked') ?? []).filter?.((i) => QUESTIONS[i]) ?? [], list = deal(asked);
    store('cod-asked', JSON.stringify(asked));
    study = { life: me.life, by: me.killer, list, n: -1, answers: [] };
    onwards();
  }
  if (study.done) return;
  const all = study.picked === undefined ? THINK : READ;
  study.left -= dt;
  QUIZ.time.firstElementChild.style.transform = `scaleX(${Math.max(0, study.left / all)})`;
  QUIZ.time.classList.toggle('late', study.picked === undefined && study.left < 5);
  QUIZ.top.lastElementChild.textContent = study.picked === undefined ? `${Math.max(0, Math.ceil(study.left))} s` : '';
  if (study.left <= 0) { if (study.picked === undefined) reply(-1); else onwards(); }
}
/** The next question, or hand them in. */
function onwards() {
  if (!study || study.done || (study.n >= 0 && study.picked === undefined)) return;
  if (++study.n >= EACH) {
    study.done = true;
    if (net && !(net instanceof Host)) net.link.send({ k: 'quiz', a: study.answers }); else handIn(g, self(), study.answers);
    $('quiz').hidden = true;
    document.body.classList.remove('studying');
    return;
  }
  const [, , ask, picks] = QUESTIONS[study.list[study.n]], order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  Object.assign(study, { order, left: THINK, picked: undefined });
  const right = study.answers.filter((a) => a[1] === 0).length;
  QUIZ.top.innerHTML = `<span>Question ${study.n + 1} of ${EACH}${study.n ? ` · ${right} right so far` : ` · ${study.by ? (study.by === 'You' ? 'You codded yourself' : `${safe(study.by)} got you`) : 'Answer to swim in'}`}</span><span></span>`;
  QUIZ.ask.textContent = ask;
  QUIZ.picks.innerHTML = order.map((k, i) => `<button type="button" data-i="${i}">${touch ? '' : `<kbd>${i + 1}</kbd>`}${safe(picks[k])}</button>`).join('');
  QUIZ.fact.textContent = '';
  QUIZ.next.hidden = true;
  $('quiz').hidden = false;
  $('quiz').scrollTop = 0;
  document.body.classList.add('studying');
}
/** An answer: which of those shown, or -1 when time is up. */
function reply(i) {
  if (!study || study.done || study.picked !== undefined) return;
  const q = study.list[study.n], k = i < 0 ? -1 : study.order[i], right = k === 0;
  study.picked = i;
  study.left = READ;
  study.answers.push([q, k]);
  [...QUIZ.picks.children].forEach((b, n) => { b.disabled = true; b.classList.toggle('yes', study.order[n] === 0); b.classList.toggle('no', n === i && !right); });
  QUIZ.fact.innerHTML = `<b>${right ? 'Right!' : i < 0 ? 'Time’s up.' : 'Not quite.'}</b> ${safe(QUESTIONS[q][4])}`;
  QUIZ.next.textContent = `${study.n + 1 < EACH ? 'Next' : 'Back to the match'}${touch ? '' : ' (Space)'}`;
  QUIZ.next.hidden = false;
  if (right) sound.gold(); else sound.change();
}
$('quiz').addEventListener('pointerdown', (e) => e.stopPropagation());
QUIZ.picks.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) reply(+b.dataset.i); });
QUIZ.next.addEventListener('click', onwards);
const EARNED = [['None right', 'Just the cod gun this time'], ['One right', 'Grenades'], ['Two right!', 'A shield, grenades and'], ['All three!', 'A shield, grenades and']];
/** Back in the water, with what we have earned. */
function graded(e) {
  if (e.kind) { input.w = numberOf(e.kind); sound.change(); }
  if (e.n === 3) sound.gold();
  banner(EARNED[e.n][0], `${EARNED[e.n][1]}${e.kind ? ` ${{ smg: 'the silenced SMG', plate: 'plates', shell: 'the shotgun', zap: 'the microwave', freeze: 'the Flash Freezer', rocket: 'rockets', mini: 'the minigun', snipe: 'the sniper rifle', bow: 'the codbow', rail: 'the Railcod' }[e.kind] ?? 'a gun'}` : ''}`);
}
const watched = () => { const me = self(); return !fly && oneLife() && me.dead && !demo() && clock - diedAt > 1.8 && !g.winner ? (g.ents[mate] && upYet(g.ents[mate]) ? g.ents[mate] : g.ents.find(upYet)) ?? null : null; };
let mate = -1; // whose eyes we look through once we are out, if we have picked somebody
const upYet = (e) => !e.off && !e.dead && e !== self() && allies(g, e, self());
/** Out for good, or for now: look through the eyes of another of ours. */
function nextMate(way) { const at = watched(), all = g.ents.filter(upYet); if (at && all.length > 1) { mate = all[(all.indexOf(at) + way + all.length) % all.length].id; sound.change(); } }
/** A killstreak of ours. Nobody else's is called out: with this many bots about, somebody always has one. */
function shout(e, n) {
  const rush = n === 'dayum';
  banner(rush ? 'Coddayum!' : `${STREAKS[n]}!`, `${label(e)}: ${rush ? 'three in two seconds' : `${n} in a row`}`);
  if (!g.wave) sound.announce(n);
}
function banner(big, small) {
  $('shout').innerHTML = `<b>${safe(big)}</b>${safe(small)}`;
  $('shout').classList.remove('on');
  void $('shout').offsetWidth;
  $('shout').classList.add('on');
}
for (const id of ['shout', 'killed']) $(id).addEventListener('animationend', () => $(id).classList.remove('on')); // else it runs again whenever the screen comes back
/** Blood on the visor: small red cod, sliding down. */
const spill = (n) => Math.floor(n * [0.3, 1, 1.5][gore.level]);
const spiker = { id: -1, t: 0 }; // who last fired a railcod, and when
let sharp = false; // was the last blast one with splinters?
function splashScreen(n) {
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    const side = Math.random();
    d.style.cssText = `width:${24 + Math.random() * 70}px;left:${side < 0.5 ? Math.random() * 28 : 68 + Math.random() * 30}%;top:${Math.random() * 90}%;rotate:${Math.random() * 360}deg`;
    d.innerHTML = codIcon(Math.random() < 0.3 ? '#e8686a' : '#a80d10');
    d.addEventListener('animationend', () => d.remove());
    $('gorecam').append(d);
  }
}

/** The gun going off in our hands: how far it jumps back, how far it knocks our aim up, its flash, and a shake of the screen. */
function recoil(back, up, flash, shake) {
  rumble(Math.min(1, back / 5), Math.min(1, back / 3), 60 + back * 25);
  kick = back;
  flare = flash;
  if (!calm) {
    punch = Math.min(0.2, punch + up);
    if (shake) { canvas.classList.remove('shake', 'jolt'); void canvas.offsetWidth; canvas.classList.add(shake); }
  }
  if (mode === 'play' && back > 2) navigator.vibrate?.(back * 13); // phones that can
}
let revved = -9; // when ours was last revved for show
const biting = new Map(); // who is sawing → and is it in somebody?
const jinks = new Map(); // whose copter threw itself aside → when
const saws = new Map(); // who is sawing → when it last bit
const zaps = new Map(); // who is using a microwave → { to, t }
const lit2 = new Map(); // when we first saw each thing that is stuck or lies there
const fried = []; // cod cooked in a microwave: { id, t, x, y, z, vy, yaw, roll, side }
/** Done: one side bursts, and the rest stays whole, with skin like a cod stick. */
/** Pieces of ice, and whatever was in it. */
function shards2(x, y, z, n, power, hue = null) {
  for (let i = 0; i < n; i++) { const a = i * 2.4, u = power * (0.3 + Math.random() * 0.8), inner = hue && i % 3 === 0; bits.push({ x: x + Math.cos(a) * 0.3, y: y + (Math.random() - 0.4) * 0.6, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * u, vy: 1 + Math.random() * power * 0.7, vz: Math.sin(a) * u, spin: Math.random() * TAU, life: hue ? 2.5 + Math.random() * 3 : 0.6, tint: inner ? hue.map((v) => v * 0.6 + 0.35) : i % 2 ? [0.78, 0.94, 1] : [0.93, 0.99, 1], size: 0.2 + Math.random() * 0.34, shape: [0.5, 0.6], plain: inner ? 0.3 : -0.9, flash: 0.12, lasting: !!hue }); }
}
function sticks(e) {
  const side = Math.random() < 0.5 ? 1 : -1, [ox, oz] = [Math.cos(e.yaw) * side, -Math.sin(e.yaw) * side], life = () => 5 + Math.random() * 3;
  fried.push({ id: e.id, t: clock, x: e.x, y: e.y + 0.8, z: e.z, vx: -ox * 1.6, vz: -oz * 1.6, vy: 3.4, yaw: e.yaw, roll: 0, side });
  if (fried.length > 8) fried.shift();
  for (let i = 0; i < 16; i++) { const u = 2 + Math.random() * 4.5; bits.push({ x: e.x + ox * 0.4, y: e.y + 0.85, z: e.z + oz * 0.4, vx: ox * u + Math.random() * 2 - 1, vy: 1.5 + Math.random() * 3, vz: oz * u + Math.random() * 2 - 1, spin: Math.random() * TAU, life: life(), tint: i % 5 ? [0.99, 0.97, 0.91] : [0.86, 0.56, 0.2], size: 0.34 + Math.random() * 0.2, shape: [0.6, 0.24], plain: 1, lasting: true }); } // flakes, out of the hole
  for (let i = 0; i < 14; i++) bits.push({ x: e.x + ox * 0.4, y: e.y + 0.9, z: e.z + oz * 0.4, vx: ox * Math.random() * 3 + Math.random() - 0.5, vy: 1.5 + Math.random() * 3, vz: oz * Math.random() * 3 + Math.random() - 0.5, spin: Math.random() * TAU, life: 0.9, tint: [0.95, 0.95, 0.93], size: 0.4 }); // steam
}
let nagged = 0;
let kills = 0, killedAt = -9;
$('killed').innerHTML = `${codIcon('#ff5a4d').replace(/<circle.*(?=<\/g>)/, '<path fill="none" stroke-width="4" d="M16 15l12 12M28 15l-12 12"/>')}<b></b>`;
/** Got one: a belly-up cod just above the crosshair, with a count when they come quickly. */
function confirmed() {
  kills = clock - killedAt < 1.5 ? kills + 1 : 1;
  killedAt = clock;
  $('killed').lastElementChild.textContent = kills > 1 ? `×${kills}` : '';
  $('killed').classList.remove('on');
  void $('killed').offsetWidth;
  $('killed').classList.add('on');
}
let refilled = -9;
/** The big guns: somebody can call them, or has. */
function salvoNews({ what }, who) {
  const mine = who.id === seat, ours = mine || allies(g, who, self()), how = touch ? 'Tap the red badge' : `Press ${keyOf('strike')}`;
  if (what === 'lies') { sound.gold(); return tell('There’s an artillery strike to pick up at the side'); }
  if (what === 'give' && mine) { sound.gold(); banner('Artillery ready!', `${how}, then pick a spot on the map`); }
  if (what === 'call') banner('Artillery!', mine ? 'The guns have it. Keep your distance' : ours ? `${label(who)} called it. Keep off the red ring` : `${label(who)} called it. Get away from the red ring`);
}
let whistled = null; // the barrage we have been making the noises for: { from, guns, shells }
/** The guns going off beyond the horizon, and each shell on its way down. */
function hearSalvo() {
  const v = playingNow() && g.salvo;
  if (!v) { whistled = null; return; }
  const age = g.t - v.from, me = self();
  if (whistled?.from !== v.from) whistled = { from: v.from, guns: guns.filter((t) => t < age - 0.3).length, shells: 0 };
  while (whistled.guns < guns.length && guns[whistled.guns] <= age) { whistled.guns++; sound.farGun(); }
  while (whistled.shells < BARRAGE) {
    const q = shellOf(v.seed, whistled.shells), down = q.t - q.lag;
    if (down - FALL > age) break;
    whistled.shells++;
    if (down > age) sound.whistle(Math.max(0.12, 1 - Math.hypot(v.x + q.x - me.x, v.z + q.z - me.z) / 60), down - age);
  }
}
// ---------- tanks ----------
const rolled = new Map(); // each tank: how far it has gone, which way its gun points, and when it was last hit
/** Murk: rings in the water, felt through walls: blue for somebody swimming, amber for a shot, pale for the ones everybody gives. */
const rings = [], stirred = new Map(), rippled = gfx?.fine(true);
/** Each a circle of small cod, facing whoever looks, growing and fading. */
function drawRings(vp, eye, yaw) {
  const list = [], [rx, rz] = [Math.cos(yaw), -Math.sin(yaw)];
  for (const r of rings) {
    const u = (clock - r.t) / 1.3, far = Math.hypot(r.x - eye[0], r.z - eye[2]), R = (0.25 + u * r.big) * (1 + far * 0.045), n = 14, k = (1 - u) * (0.5 + far * 0.02) * (0.7 + r.big * 0.25);
    if (k > 0.02) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r.t, c = Math.cos(a) * R, s = Math.sin(a) * R; put(list, [r.x + rx * c, r.y + s, r.z + rz * c], [yaw + HALF_PI, a + HALF_PI, 0], [0.16 * k, 0.2 * k, 0.75 * k], r.c, { plain: 1, flash: 0.35 * (1 - u) }); }
  }
  if (!list.length) return;
  rippled.set(list);
  gfx.draw(vp, eye, clock, { plain: [rippled], onTop: true, fog: 0 });
}
function ripple(eye) {
  if (playingNow() || fly) for (const e of g.ents) {
    if (e.off || e.dead || (e.id === seat && !fly) || Math.hypot(e.x - eye[0], e.z - eye[2]) > FELT) continue;
    const was = stirred.get(e.id) ?? { t: g.t, swam: 0, loud: -9 }, go = (big, c) => rings.push({ x: e.x, y: e.y + 0.9, z: e.z, t: clock, big, c });
    was.swam += swish(e) * (g.t - was.t);
    if (pulses(e, was.t, g.t)) go(1.5, [0.85, 0.95, 0.9]); else if ((e.loud ?? -9) > was.loud + 0.25) { go(2.4, [1, 0.72, 0.25]); was.loud = e.loud; } else if (was.swam > 0.55) { was.swam = 0; go(1.1, [0.4, 0.75, 0.95]); }
    was.t = g.t;
    stirred.set(e.id, was);
  }
  while (rings.length && (clock - rings[0].t > 1.3 || rings.length > 60)) rings.shift();
}
/** What stands along the course: an arch of cod over each gate, and a crowd that has come to watch, closer than is wise. */
function roadside(list) {
  const { at, way } = g.map.course, near = (x, z, far) => Math.hypot(x - lens[0], z - lens[2]) < far * gfx.detail;
  for (let n = 0; n < GATES; n++) {
    const [x, z, ax, az] = gateAt(g.map, n), i = Math.floor((n * at.length) / GATES), c = n ? [0.95, 0.72, 0.2] : [0.95, 0.95, 0.95];
    if (!near(x, z, 150)) continue;
    for (const s of [-1, 1]) { const px = x + az * s * 7.4, pz = z - ax * s * 7.4, y = groundAt(g.map, px, pz); put(list, [px, y + 2.6, pz], [way[i], HALF_PI, 0], [0.5, 0.6, 5.6], c, { wiggle: 0.05, phase: s + n }); }
    const top = groundAt(g.map, x, z) + 5.6;
    for (let k = -3; k <= 3; k++) put(list, [x + az * k * 2.05, top + (calm ? 0 : Math.sin(clock * 2 + k) * 0.08), z - ax * k * 2.05], [way[i] + HALF_PI, 0, 0], [0.5, 0.9, 2], n ? (k % 2 ? c : [0.9, 0.35, 0.3]) : k % 2 ? [0.1, 0.1, 0.11] : c, { wiggle: 0.3, speed: 4, phase: k });
  }
  for (let k = 0; k < 90; k++) { // the crowd
    const i = (Math.floor(k / 9) * 59 + (k % 9) * 2 + 8) % at.length, s = Math.floor(k / 9) % 2 ? 1 : -1, off = 9.6 + (k % 3) * 1.1 + ((k * 7) % 5) * 0.2, [x, z, ax, az] = at[i], px = x + az * s * off, pz = z - ax * s * off;
    if (!near(px, pz, 70) || g.map.course.near(px, pz)[1] < 8.5) continue;
    const keen = g.tanks.some((t) => Math.hypot(t.x - px, t.z - pz) < 26), up = calm ? 0 : Math.abs(Math.sin(clock * (keen ? 7 : 2) + k)) * (keen ? 0.55 : 0.08);
    put(list, [px, groundAt(g.map, px, pz) + 0.85 + up, pz], [Math.atan2(px - x, pz - z), 0.1, 0], [0.42, 0.58, 1.05], [[0.9, 0.45, 0.35], [0.4, 0.6, 0.9], [0.95, 0.8, 0.35], [0.55, 0.8, 0.5], [0.8, 0.6, 0.85]][k % 5], { wiggle: keen ? 0.6 : 0.25, speed: keen ? 12 : 5, phase: k });
  }
}
/** A crate of fish: planks, and a few tails sticking out of the top. The big one is gilded. */
function crate(list, [x, y, z], turn, k, big) {
  const s = Math.sin(turn[0]), c = Math.cos(turn[0]), at = (r, u, a) => [x + (c * r - s * a) * k, y + u * k, z - (s * r + c * a) * k], wood = big ? [0.95, 0.74, 0.25] : [0.66, 0.48, 0.28], dark = wood.map((v) => v * 0.66), part = (r, u, a, size, tint, t = 0, tip = 0) => slab(list, at(r, u, a), [turn[0] + t, tip, 0], size.map((v) => v * k), tint, { flash: big ? 0.15 : 0 });
  for (const q of [-1, 1]) {
    for (const u of [0.25, 0.72, 1.18]) { part(q * 0.72, u, 0, [0.1, 0.4, 1.5], wood); part(0, u, q * 0.72, [0.1, 0.4, 1.5], wood, HALF_PI); }
    for (const a of [-0.68, 0.68]) part(q * 0.76, 0.72, a, [0.14, 1.42, 0.14], dark);
  }
  part(0, 1.1, 0, [1.35, 0.1, 1.35], [0.8, 0.88, 0.92]); // ice
  for (let i = 0; i < 5; i++) put(list, at(Math.cos(i * 1.26) * 0.38, 1.32, Math.sin(i * 1.26) * 0.38), [turn[0] + i * 1.3, -1.1, 0], [0.24 * k, 0.34 * k, 0.95 * k], i % 2 ? [0.62, 0.72, 0.8] : [0.8, 0.7, 0.5], { wiggle: 0.15, phase: i, speed: 3 });
}
/** A tackle box by the road: shut, or with its lid and trays up and something shiny in them, when there is time to choose. */
function tacklebox(list, [x, y, z], yaw, open, time) {
  const s = Math.sin(yaw), c = Math.cos(yaw), at = (r, u, a) => [x + c * r + s * a, y + u, z - s * r + c * a], red = [0.8, 0.2, 0.16], dark = [0.52, 0.12, 0.1], brass = [0.95, 0.78, 0.3];
  const board = (r, u, a, size, tint, tip = 0) => slab(list, at(r, u, a), [yaw, tip, 0], size, tint);
  board(0, 0.34, 0, [1.7, 0.62, 0.9], red);
  for (const r of [-0.86, 0.86]) board(r, 0.34, 0, [0.08, 0.68, 0.96], dark);
  board(0, 0.06, 0, [1.78, 0.12, 0.98], dark);
  for (const r of [-0.5, 0.5]) board(r, 0.52, 0.47, [0.16, 0.2, 0.06], brass);
  if (!open) { board(0, 0.74, 0, [1.74, 0.2, 0.94], red); board(0, 0.94, 0, [0.6, 0.07, 0.1], dark); for (const r of [-0.28, 0.28]) board(r, 0.88, 0, [0.07, 0.14, 0.1], dark); return; }
  board(0, 1.02, -0.56, [1.74, 0.86, 0.1], red, -0.25); // its lid
  for (const [k, u, a] of [[0, 0.74, 0.2], [1, 0.95, -0.22]]) { // two trays, with what is in them
    board(0, u, a, [1.56, 0.1, 0.4], [0.72, 0.74, 0.76]);
    for (const r of [-0.4, 0, 0.4]) board(r, u + 0.07, a, [0.04, 0.1, 0.4], [0.5, 0.52, 0.55]);
    for (let i = 0; i < 4; i++) put(list, at(-0.6 + i * 0.4, u + 0.17 + 0.03 * Math.sin(time * 3 + i + k), a), [yaw + i * 1.7 + time * 0.5, 0.25, 0], [0.11, 0.15, 0.34], [[1, 0.75, 0.2], [0.35, 0.8, 0.95], [0.95, 0.4, 0.5], [0.6, 0.9, 0.4]][(i + k) % 4], { plain: 0.3, flash: 0.3 });
  }
}
let rushing = 1;
/** How much wider one sees at speed, in the rally. */
function rush() { const me = g && self(), t = g?.rally && me && !calm ? tankOf(g, me) ?? rideOf(g, me) ?? seatIn(g, me) : null; rushing += ((t ? 1 + Math.max(0, Math.abs(t.v) - 10) * 0.009 + (t.burn ? 0.07 : 0) : 1) - rushing) * 0.08; return rushing; }
/** One of them, all of cod: a fat one for the hull, a round one on top, a long thin one for the gun, and two rings of small ones going round for tracks. */
let lens = [0, 0, 0]; // where we look from
/** Is that near enough, on this device and with buildings drawn this way, to be worth every plate and bolt? */
const closeUp = (x, y, z) => lookOf() > 0 && Math.hypot(x - lens[0], y - lens[1], z - lens[2]) < (touch ? 40 : 45) * gfx.detail;
function tank(list, t, mix, hot) {
  const K = LONG / 2.15, piece = (at, turn, size, ...more) => put(list, at, turn, size.map((v) => v * K), ...more); // the sizes below are for one 4.3 m long
  const by = g.ents[t.by], x = by ? mix(by.px, by.x) : t.x, y = by ? mix(by.py, by.y) : t.y, z = by ? mix(by.pz, by.z) : t.z;
  const r = rolled.get(t.i) ?? rolled.set(t.i, { hull: t.hull, gone: [0, 0], yaw: t.hull, pitch: 0, hp: t.hp, hit: -9, at: clock, x, z }).get(t.i), dt = Math.min(0.1, clock - r.at);
  const turn = Math.atan2(Math.sin(t.hull - r.hull), Math.cos(t.hull - r.hull)), step = Math.abs(turn) > 1 ? turn : turn * Math.min(1, dt * 18);
  r.at = clock;
  r.hull += step;
  const s = Math.sin(r.hull), c = Math.cos(r.hull), on = -(x - r.x) * s - (z - r.z) * c;
  [r.x, r.y, r.z] = [x, y, z];
  if (Math.abs(on) < 2) r.gone = [r.gone[0] + (on + step * BROAD) / K, r.gone[1] + (on - step * BROAD) / K]; // left and right
  if (t.hp < r.hp) r.hit = clock;
  r.hp = t.hp;
  if (by) [r.yaw, r.pitch] = [by.id === seat && !fly && !demo() ? input.yaw : by.yaw, by.id === seat && !fly && !demo() ? input.pitch : by.pitch]; else r.pitch += (-0.06 - r.pitch) * Math.min(1, dt * 3);
  // On a slope all of it leans. sx, sz: how the ground rises along x and z.
  const under = lean(g.map, { x, z, hull: r.hull });
  r.lean = r.lean ? r.lean.map((v, i) => v + (under[i] - v) * Math.min(1, dt * 10)) : under;
  if (g.rally && by) { // it rolls in corners, and throws up what it slides over
    const [vx, vz] = by.id === seat && !fly ? movesAt(t) : [by.vx, by.vz], across = -vx * c + vz * s, fast = Math.hypot(vx, vz), roll = Math.max(-0.11, Math.min(0.11, (r.turned = (r.turned ?? 0) + (step / Math.max(dt, 0.004) - (r.turned ?? 0)) * Math.min(1, dt * 6)) * fast * 0.006));
    r.lean = [r.lean[0] + c * roll * Math.min(1, dt * 10), r.lean[1] - s * roll * Math.min(1, dt * 10)];
    const what = g.map.surface(x, z), loose = what === 'tarmac' ? 0.25 : 1;
    if (fast > 5 && t.air !== undefined ? !(t.air > 0.05) : fast > 5) if (Math.random() < dt * (Math.abs(across) * 7 + fast * 0.35) * loose * (touch ? 0.6 : 1)) { const q = Math.random() < 0.5 ? 0.9 : -0.9; bits.push({ x: x + c * q + s * 1.4, y: y + 0.25, z: z - s * q + c * 1.4, vx: vx * 0.25 + (Math.random() - 0.5) * 2, vy: 0.9 + Math.random() * 1.4, vz: vz * 0.25 + (Math.random() - 0.5) * 2, spin: Math.random() * TAU, life: 0.7 + Math.random() * 0.5, tint: what === 'mud' ? [0.32, 0.23, 0.14] : what === 'grass' ? [0.45, 0.55, 0.28] : what === 'tarmac' ? [0.75, 0.75, 0.76] : [0.78, 0.69, 0.52], size: 0.5 + Math.random() * 0.3, lift: what === 'mud' ? 0 : 5 }); }
    if (t.burn || (by.id !== seat && fast > 27.5)) bits.push({ x: x + s * 2.3, y: y + 0.55, z: z + c * 2.3, vx: vx * 0.4 + s * 4, vy: 0.5, vz: vz * 0.4 + c * 4, spin: Math.random() * TAU, life: 0.25, tint: [1, 0.6, 0.15], size: 0.5, plain: 1, flash: 0.6 });
  }
  const [sx, sz] = r.lean, tall = Math.hypot(sx, 1, sz), top = [-sx / tall, 1 / tall, -sz / tall], flat = lie(sx, sz, r.hull);
  const place = (yaw) => { const p = Math.sin(yaw), q = Math.cos(yaw), len = [Math.hypot(1, q * sx - p * sz), Math.hypot(1, -p * sx - q * sz)]; return (r0, u0, a0) => { const [right, up, ahead] = [r0 * K, u0 * K, a0 * K]; return [x + (q * right) / len[0] - (p * ahead) / len[1] + top[0] * up, y + ((q * sx - p * sz) * right) / len[0] + ((-p * sx - q * sz) * ahead) / len[1] + top[1] * up, z - (p * right) / len[0] - (q * ahead) / len[1] + top[2] * up]; }; };
  const at = place(r.hull), own = t.side !== undefined ? TEAMS[t.side].tints[0].map((v, i) => v * 0.4 + [0.24, 0.26, 0.17][i]) : by && g.teams ? TEAMS[by.team].tints[0].map((v) => v * 0.85) : [0.46, 0.54, 0.28], glow = hot ? 1 : clock - r.hit < 0.1 ? 0.4 : 0, more = { flash: glow };
  if (t.kind === 'cannon') return void fieldGun(list, chassis([x, y, z], r.lean, r.hull), { hot: Math.max(0, 1 - (clock - (r.fired ?? -9)) / 0.5), glow });
  if (t.kind && t.kind !== 'tank') {
    const man = g.ents[t.gun], face = t.by >= 0 && !modelOf(t).seats ? [r.yaw, r.pitch] : man ? (man.id === seat && !fly && !demo() ? [input.yaw, input.pitch] : [man.yaw, man.pitch]) : [r.hull, t.kind === 'gun' ? 0.04 : -0.05];
    if (t.kind !== 'nest' && closeUp(x, y, z)) {
      const turn2 = [face[0], Math.max(-0.5, Math.min(0.7, face[1]))], side = TEAMS[t.side ?? by?.team ?? 0].tints[0], paint2 = side.map((v, i) => v * 0.45 + [0.3, 0.32, 0.22][i]), hot2 = Math.max(0, 1 - (clock - (r.fired ?? -9)) / (t.kind === 'gun' ? 0.4 : 0.09)), F = chassis([x, y, z], r.lean, r.hull), how = { aim: turn2, way: heading(...turn2), back: hot2 * (t.kind === 'gun' ? 0.6 : 0.25), gone: r.gone[0] * K, own: paint2, glow, hp: t.hp / modelOf(t).tough, riders: t.side !== undefined && (t.by >= 0 || !!man) && !t.crew?.some((i) => i >= 0), driver: t.by >= 0, colour: side, time: clock };
      if (t.kind === 'gun') { fineGun(list, F, how); if (t.by >= 0 || man) put(list, F.at(-0.75, 1, -1.1), [r.hull - 0.2, 0.1, 0], [0.5, 0.65, 1.4], side, { wiggle: 0.4, speed: 8, flash: glow }); } else fineTruck(list, F, t.kind, how);
      if (modelOf(t).seats && !(man?.id === seat && !fly && !demo())) mgCod(list, (q, u, a) => F.at(q, modelOf(t).high + 0.35 + u, a + 0.35), ...turn2, hot2);
      if (t.cargo) crate(list, F.at(0, t.kind === 'track' ? 1.5 : 2.02, t.kind === 'track' ? -2.75 : -1.35), F.turn(), 0.72, cargoOf(g, t)?.worth > 1);
      return;
    }
    vehicle(list, t, (q, u, a) => at(q / K, u / K, a / K), flat, { aim: [face[0], Math.max(-0.5, Math.min(0.7, face[1]))], hot: Math.max(0, 1 - (clock - (r.fired ?? -9)) / (t.kind === 'gun' ? 0.4 : 0.09)), gone: r.gone[0] * K, own: TEAMS[t.side ?? by?.team ?? 0].tints[0], glow, crew: t.side !== undefined && (t.by >= 0 || !!man) && !t.crew?.some((i) => i >= 0), driver: t.by >= 0, mine: man?.id === seat && !fly && !demo(), time: clock });
    return;
  }
  const way = heading(r.yaw, Math.max(-0.3, Math.min(0.7, r.pitch))), kicked = Math.max(0, 1 - (clock - (r.fired ?? -9)) / 0.35) * 0.5;
  if (closeUp(x, y, z)) fineTank(list, chassis([x, y, z], r.lean, r.hull, K), chassis([x, y, z], r.lean, r.yaw, K), { aim: [Math.atan2(-way[0], -way[2]), Math.asin(way[1])], way, back: kicked, gone: r.gone, own, glow, hp: t.hp / TANK, time: clock, still: calm });
  else {
  for (const q of [-0.62, 0, 0.62]) piece(at(q, 1.12, q ? -0.1 : 0.12), flat, [1.35, 0.95, 3.7], own.map((v) => v * (q ? 0.92 : 1)), { plain: -1, ...more });
  for (const q of [-1, 1]) piece(at(q * (1.4 - 0.16), 1.2, 0), flat, [1.1, 0.34, 4.3], own.map((v) => v * 0.7), { plain: -1, ...more }); // over the tracks
  piece(at(0, 0.7, 0), flat, [3, 0.7, 3.4], own.map((v) => v * 0.5), { plain: -1, ...more });
  const half = 2.15 - 0.42, high = 0.42, round = Math.PI * high, all = half * 4 + round * 2, n = 14; // along the ground, up, back over the top, and down
  for (const q of [0, 1]) for (let i = 0; i < n; i++) {
    let a = ((((i / n) * all + r.gone[q]) % all) + all) % all, up, ahead, tip;
    if (a < half * 2) [ahead, up, tip] = [half - a, 0.12, Math.PI];
    else if ((a -= half * 2) < round) [ahead, up, tip] = [-half - Math.sin(a / high) * high, 0.12 + high - Math.cos(a / high) * high, Math.PI - a / high];
    else if ((a -= round) < half * 2) [ahead, up, tip] = [a - half, 0.12 + high * 2, 0];
    else { a -= half * 2; [ahead, up, tip] = [half + Math.sin(a / high) * high, 0.12 + high + Math.cos(a / high) * high, -a / high]; }
    piece(at((q ? 1 : -1) * (1.4 - 0.22), up, ahead), [r.hull, tip + (tip > 1.6 || tip < -1.6 ? -flat[1] : flat[1]), flat[2]], [0.9, 0.34, 0.7], i % 2 ? [0.3, 0.33, 0.38] : [0.42, 0.45, 0.5], { plain: -1, ...more });
  }
  for (const q of [-1, 1]) { // what the tracks go round, or there would be daylight between them: a dark side, and wheels on it that turn
    piece(at(q * 1.1, 0.54, 0), flat, [0.5, 0.86, 3.5], [0.17, 0.18, 0.2], { plain: -1, ...more });
    for (let i = 0; i < 5; i++) piece(at(q * 1.3, 0.44, -1.36 + i * 0.68), [r.hull + q * HALF_PI, 0, r.gone[q > 0 ? 1 : 0] / 0.34], [0.64, 0.66, 0.42], own.map((v) => v * 0.62), { plain: -1, ...more });
  }
  const sit = place(r.yaw), turned2 = lie(sx, sz, r.yaw), root = at(0, 1.85, 0), along = (far) => root.map((v, i) => v + way[i] * (far - kicked) * K), aim = [Math.atan2(-way[0], -way[2]), Math.asin(way[1]), 0];
  piece(sit(0, 1.8, -0.15), turned2, [2.5, 1.2, 2.3], own.map((v) => Math.min(1, v * 1.12)), { plain: -1, ...more });
  piece(sit(0.35, 2.38, -0.3), turned2, [0.8, 0.35, 0.7], own.map((v) => v * 0.65), { plain: -1, ...more }); // the hatch
  piece(along(2), aim, [0.62, 0.6, 2.7], [0.36, 0.4, 0.45], { plain: -1, ...more });
  piece(along(3), aim, [0.85, 0.8, 0.7], [0.27, 0.3, 0.34], { plain: -1, ...more });
  }
  const up = g.ents[t.gun], me = up && up.id === seat && !fly && !demo(); // the machine gun, on its ring
  if (!me) {
    const [gy, gp] = up ? [up.yaw, Math.max(-0.5, Math.min(0.9, up.pitch))] : [r.yaw + 0.5, 0.25], w = heading(gy, gp), post = at(0, HIGH / K + 0.1, 0.1), lies = [Math.atan2(-w[0], -w[2]), Math.asin(w[1]), 0], out = (n) => post.map((v, i) => v + w[i] * n + (i === 1 ? 0.34 : 0));
    put(list, post.map((v, i) => v + (i === 1 ? 0.05 : 0)), [0, HALF_PI, 0], [0.2, 0.22, 0.8], [0.3, 0.33, 0.38], { plain: -1, ...more });
    for (const q of [-0.07, 0.07]) put(list, out(0.75).map((v, i) => v + [Math.cos(gy) * q, 0, -Math.sin(gy) * q][i]), lies, [0.13, 0.14, 1.7], [0.42, 0.46, 0.52], { plain: -1, ...more });
    put(list, out(0.1), lies, [0.4, 0.42, 0.8], [0.3, 0.33, 0.38], { plain: -1, ...more });
  }
  if (t.hp < TANK * 0.5 && Math.random() < dt * (t.hp < TANK * 0.25 ? 22 : 9)) bits.push({ x, y: y + 2.2, z, vx: Math.random() - 0.5, vy: 2 + Math.random() * 1.5, vz: Math.random() - 0.5, spin: Math.random() * TAU, life: 1.1, tint: t.hp < TANK * 0.25 && Math.random() < 0.3 ? [1, 0.55, 0.15] : [0.24, 0.23, 0.24], size: 0.55, lift: 6 });
}
const holes = []; // and their edges, glowing: { x, y, z, turn, t }
const punches = []; // where a dart goes in and out of things: { t: when, at, d, end }
/** A hole punched in something: sparks both ways, bits of it, dust, and an edge that glows for a while. */
function pierced({ at: [x, y, z], d, end, on, big, pit }) {
  if (pit) pitted(pit, d);
  if (scarred && on) scars.hole(g.map, ...on, big);
  heatUp(x, y, z, 1.6, 1.2);
  const near = Math.hypot(x - self().x, z - self().z) < 55;
  for (let i = 0; i < (end ? 14 : near ? 9 : 4); i++) { const u = (i % 3 ? -1 : 1) * (2 + Math.random() * 7), w = () => (Math.random() - 0.5) * 6; bits.push({ x, y, z, vx: d[0] * u + w(), vy: d[1] * u + w() * 0.6 + 1.5, vz: d[2] * u + w(), spin: Math.random() * TAU, life: 0.3 + Math.random() * 0.45, tint: i % 2 ? [1, 0.55, 0.08] : [1, 0.82, 0.3], size: 0.34, plain: 1, flash: 0.3, shape: [0.2, 0.24] }); }
  for (let i = 0; i < (near ? 2 : 1); i++) bits.push({ x, y, z, vx: (Math.random() - 0.5) * 1.6 - d[0] * 1.4, vy: 0.5 + Math.random(), vz: (Math.random() - 0.5) * 1.6 - d[2] * 1.4, spin: Math.random() * TAU, life: 0.7 + Math.random() * 0.5, tint: [0.72, 0.68, 0.62], size: 0.6, plain: -1, clear: true, swell: 1.2, lift: 13, shape: [0.75, 0.8] });
  if (!pit) holes.push({ x, y, z, turn: Math.atan2(-d[0], -d[2]), t: clock });
  if (holes.length > 40) holes.shift();
  burst(x, y, z, 3, 4, FLAKE);
}
/** Everything with an engine that a shot goes right through: a hole where it goes in and another where it comes out, which stay on it. */
function throughSteel(from, d, far, v, by, big) {
  for (const [near, t, away] of skewer(g, ...from, d, far, by)) if (t.kind !== 'nest') for (const k of [near, away]) if (k > 0 && k < far) punches.push({ t: clock + k / v, at: from.map((q, i) => q + d[i] * (k + (k === near ? -0.25 : 0.25))), d, end: true, pit: { tank: t.i, big, on: from.map((q, i) => q + d[i] * k) } });
}
/** Remember a hole as the vehicle sees it, so that it goes wherever that goes. */
function pitted({ tank: i, on: [x, y, z], big }, d) {
  const t = g.tanks[i], r = rolled.get(i);
  if (!t || !r || !(t.hp > 0)) return;
  const s = Math.sin(t.hull), c = Math.cos(t.hull), dx = x - t.x, dz = z - t.z;
  (r.pits ??= []).push({ at: [dx * c - dz * s, y - t.y, -dx * s - dz * c], yaw: Math.atan2(-d[0], -d[2]) - t.hull, pitch: Math.asin(Math.max(-1, Math.min(1, d[1]))), t: clock, big });
  if (r.pits.length > 14) r.pits.shift();
}
/** Those holes: black inside, with the steel torn up round it, red-hot at first. */
function pits(list, t) {
  const r = rolled.get(t.i);
  if (!r?.pits?.length) return;
  if (!(t.hp > 0) || t.wait > 0) { r.pits.length = 0; return; }
  if (Math.hypot(r.x - lens[0], r.z - lens[2]) > 60) return;
  const F = chassis([r.x, r.y, r.z], r.lean, r.hull);
  for (const q of r.pits) {
    const [x, y, z] = F.at(...q.at), yaw = r.hull + q.yaw, hot = Math.max(0, 1 - (clock - q.t) / 2.6), c = Math.cos(yaw), s = -Math.sin(yaw), k = q.big;
    for (const a of [0, 0.785]) put(list, [x, y, z], [yaw, q.pitch, a], [0.62 * k, 0.62 * k, 0.55], [0.012, 0.012, 0.016], { plain: -1 }); // two square ones across each other: as good as round
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, w = 0.23 * k; put(list, [x + c * Math.cos(a) * w, y + Math.sin(a) * w, z + s * Math.cos(a) * w], [yaw + HALF_PI, a + HALF_PI, 0], [0.16 * k, 0.72, 0.26 * k], [0.16 + 0.84 * hot, 0.16 + 0.34 * hot, 0.17 - 0.08 * hot], { plain: -0.9, flash: 0.35 * hot }); }
  }
}
/** A charge somebody has set on a gun: it blinks and beeps, faster and faster. */
function ticking(list, t) {
  const left = t.fuse - g.t, pace = Math.max(0.11, left * 0.16), s = Math.sin(t.hull), c = Math.cos(t.hull), on = (clock - (t.beeped ?? -9)) < pace * 0.45;
  block(list, [t.x + c * 0.9, t.y + 1, t.z - s * 0.9], t.hull, on ? 0 : 0.5, 1.5);
  if (clock - (t.beeped ?? -9) < pace) return;
  t.beeped = clock;
  if (playingNow()) sound.beep(Math.max(0, 1 - Math.hypot(t.x - self().x, t.z - self().z) / 45) ** 1.5, left < 2);
}
/** Its gun going off. */
/** A bullet: too fast to be drawn where it is from one picture to the next, so it is drawn as a streak from the gun to whatever is in its way. */
const strokes = new Map(); // how far each cod has swum since its tail was last heard
/** Everybody's tail is heard: often and loud at full speed, not at all when they go slowly. Your own side's is fainter. */
function swimming(dt) {
  const me = self();
  if (aboard() || me.tank || me.ride || me.aboard) return;
  for (const e of g.ents) {
    const fast = swish(e);
    if (!fast || e.slide > 0) continue;
    const dx = e.x - me.x, dz = e.z - me.z, d = Math.hypot(dx, dz, e.y - me.y);
    if (e !== me && d > 17) continue;
    const swum = (strokes.get(e.id) ?? Math.random() * 1.9) + Math.hypot(e.vx, e.vz) * dt;
    strokes.set(e.id, swum % 1.9);
    if (swum >= 1.9) sound.stroke(e === me ? 0.22 : (1 - d / 17) ** 1.3 * (allies(g, e, me) ? 0.45 : 1), fast, e === me ? 0 : (dx * Math.cos(input.yaw) - dz * Math.sin(input.yaw)) / (d || 1));
  }
}
const quick = (s) => !(s.rocket || s.plate || s.spit || s.copter || s.tank || s.dart || s.big || s.bolt);
/** Somebody's shot going by snaps and hisses past your ear. In Hard Cod it pins you down too: the edges close in, and your aim shakes. */
let warned = 0; // which of the warnings about the clock is up
let cowed = 0;
function duck(by, s, much) {
  const me = self();
  if (fly || me.dead || by === seat || mode !== 'play' || (g.ents[by] && allies(g, g.ents[by], me)) || !nearMiss(me, s)) return;
  sound.whizz(0.5 + much); // everywhere
  if (hard()) cowed = Math.min(1, cowed + much);
}
/** Half of what hits something hard bounces off it (trails.js). at: where, d: the way it came, t: when. */
function hopOff(at, d, t, hue) {
  const off = glance(Math.random, d, (way) => rayWorld(g.map, ...at, ...way, 14));
  if (off) streaks.push({ t, far: off.far, from: at, d: off.way, hue, hop: true });
}
function flash(s) {
  const v = Math.hypot(s.vx, s.vy, s.vz) || 1, d = [s.vx / v, s.vy / v, s.vz / v], from = [s.x, s.y, s.z], size = s.mini || s.mg ? AMMO.mini : s.smg ? AMMO.smg : AMMO.shot;
  let far = rayWorld(g.map, ...from, ...d, s.smg && !hard() ? 17 : 90), flesh = false;
  if (g.tanks.length) [far] = rayTank(g, ...from, d, far, s.by); // it stops at armour
  for (const o of g.ents) {
    if (o.id === s.by || o.dead || o.off) continue;
    const q = [o.x - s.x, o.y + middle(o) - s.y, o.z - s.z], along = q[0] * d[0] + q[1] * d[1] + q[2] * d[2];
    if (along > 0 && along < far && Math.hypot(...q.map((n, i) => n - d[i] * along)) < 0.5) { far = along; flesh = true; }
  }
  if (s.mini) { // each of them a thin red line, out of the barrels
    const mine = s.by === seat && !fly, mouth = mine ? from.map((q, i) => q + d[i] * 1.3 + [-d[2] * 0.17, -0.1, d[0] * 0.17][i]) : from.map((q, i) => q + d[i] * 0.9), way = from.map((q, i) => q + d[i] * Math.max(far, 3) - mouth[i]), l = Math.hypot(...way);
    streaks.push({ t: clock, far: l, from: mouth, d: way.map((q) => q / l), hue: RED });
    if (!flesh && far < 89) hopOff(from.map((q, i) => q + d[i] * (far - 0.15)), d, clock + l / 120, RED);
  }
  if (s.mg && s.id % 3 === 0) { // every third out of a machine gun
    streaks.push({ t: clock, far, from: from.map((q, i) => q + d[i]), d });
    if (!flesh && far < 89) hopOff(from.map((q, i) => q + d[i] * (far - 0.15)), d, clock + far / 260, ORANGE);
  }
  pellets.push({ unseen: !!s.mini, by: s.by, from, to: from.map((n, i) => n + d[i] * far), t: clock, v, long: [size[0], size[1], s.smg ? 0.9 : 1.5] });
}
/** Where a dart goes in and out of things, worked out now and shown as it gets there. */
function letIn(s) {
  const v = Math.hypot(s.vx, s.vy, s.vz), d = [s.vx / v, s.vy / v, s.vz / v], from = [s.x, s.y, s.z], far = rayGround(g.map, ...from, d, v * s.life);
  boreThrough(from, d, far, v, 2.3);
  throughSteel(from, d, far, v, s.by, 0.55);
}
/** A hole in each side of everything on the way, as it gets there, and the last where it ends. big: for scars.js. */
function boreThrough(from, d, far, v, big) {
  const all = pierces(g.map, from, d, far).slice(0, 24);
  [...all, far].forEach((k, n) => { const end = n === all.length; punches.push({ t: clock + k / v, at: from.map((q, i) => q + d[i] * (k + (n % 2 && !end ? 0.35 : -0.35))), d, end, on: from.map((q, i) => q + d[i] * k), big }); }); // just clear of the cod it is made of
}
function cannonShot(e, playing, near) {
  const s = e.shot, v = Math.hypot(s.vx, s.vy, s.vz), d = [s.vx / v, s.vy / v, s.vz / v], t = tankOf(g, g.ents[e.id]), r = t && rolled.get(t.i), mine = e.id === seat && playing;
  if (r) r.fired = clock;
  if (s.dart) { // all it will go through, worked out now, and shown as it gets there
    const from = [s.x, s.y, s.z], far = rayGround(g.map, ...from, d, DART * 2);
    throughSteel(from, d, far, DART, s.by, 1.1);
    boreThrough(from, d, far, DART, 4.4);
  }
  heatUp(s.x, s.y, s.z, 3, 1.5);
  for (let i = 0; i < 16; i++) { const u = 1 + Math.random() * 6; bits.push({ x: s.x, y: s.y, z: s.z, vx: d[0] * u + (Math.random() - 0.5) * 3, vy: d[1] * u + 0.6 + Math.random(), vz: d[2] * u + (Math.random() - 0.5) * 3, spin: Math.random() * TAU, life: 0.6 + Math.random() * 0.5, tint: i % 3 ? [0.82, 0.82, 0.8] : [1, 0.65, 0.2], size: 0.45 }); }
  sound.tankGun(mine ? 1 : playing ? Math.max(0, 1 - Math.hypot(s.x - self().x, s.z - self().z) / 160) ** 2.2 * 0.85 : near(s.x, s.z), s.dart);
  if (mine) recoil(2, 0.12, 1, 'shake');
}
function tankNews({ what, by, tank: i, x, y, z, from }, who) {
  const mine = who.id === seat;
  if (g.rally && ['in', 'gun', 'seat'].includes(what)) { if (mine && g.t > 1) tell(what === 'in' ? 'You’re at the wheel' : what === 'gun' ? 'You’re on the roof gun' : 'You’re at a window'); return; }
  if (what === 'in' && mine) { sound.pick(); const t = g.tanks[i], armed = modelOf(t).shell; banner(`You have a ${calledOf(t).toLowerCase()}!`, touch ? `Left thumb drives${armed ? ', right thumb aims' : ''}. Drive over them` : `${walking(bound)} to drive, ${armed ? 'mouse to aim, ' : ''}${keyOf('use')} to get out. Drive over them`); if (from >= 0) tell(`${g.ents[from].name} is out`); }
  if (what === 'in' && from === seat) tell(`${label(who)} took your ${calledOf(g.tanks[i]).toLowerCase()}`);
  if (what === 'seat' && mine) { sound.pick(); tell(modelOf(g.tanks[i]).field ? 'You’re at a window. Fire out of your own side' : 'You’re in the back. Fire any way you like'); }
  if (what === 'gun' && mine) { sound.pick(); banner('You’re on the machine gun', `Hold ${touch ? 'the red button' : 'the mouse button'} to fire. You can be hit up here`); }
  if (what !== 'down') return;
  rolled.delete(i);
  tell(six(g) ? `${label(who)} blew up a gun` : `${label(who)} wrecked ${/^[aeiou]/i.test(calledOf(g.tanks[i])) ? 'an' : 'a'} ${calledOf(g.tanks[i]).toLowerCase()}`);
  if (six(g) && !self().team && !self().dead) { sound.pick(); banner('That’s one of their guns', 'Patched up, with fresh ammunition'); }
  explosion({ x, y: y + 1, z, big: true });
  burn(x, z, 1);
  sound.blast(Math.max(mine ? 0.5 : 0, 1 - Math.hypot(x - self().x, z - self().z) / 90) ** 1.3, true);
  spray(26, x, y + 1.2, z, 10, [0.42, 0.45, 0.5], 0.6, { life: 6, lasting: true });
}

/** The cod copter: whose it is, and what has become of it. */
let moaned = 0;
const VOICE = [0, 1, 2, 2, 0, 1, 0, 1, 2]; // which throat each kind has
const bites = new Map(), risen = new Map(), swells = new Map(), rears = new Map(); // zombies: when each last bit, and came up
function copterNews({ what, by, x, y, z }, who) {
  const mine = who.id === seat, ours = mine || allies(g, who, self());
  if (what === 'give' && mine) { sound.gold(); banner('Cod copter ready!', `${touch ? 'Tap the gold badge' : `Press ${keyOf('call')}`} to call it`); }
  if (what === 'call') { sound.pick(); banner('Cod copter!', mine ? `It fires by itself. ${touch ? 'Tap the gold badge' : `Press ${keyOf('call')}`} to aim it` : ours ? `${label(who)}’s, on our side` : `${label(who)}’s. Take cover or shoot it down`); }
  if (what === 'lies') { sound.gold(); return tell('There’s a cod copter to pick up in the middle'); }
  if (what === 'gone' && mine) tell('Your cod copter has gone home');
  if (what !== 'down') return;
  tell(`${label(g.ents[by] ?? who)} shot down the cod copter`);
  sound.blast(0.7, true);
  blasts.push({ x, y, z, t: clock, k: 1.8 });
  burn(x, z, 1, floorAt(g.map, x, z, y));
  for (let i = 0; i < 5; i++) burst(x, y, z, 14, 9, [[0.3, 0.4, 0.3], [1, 0.6, 0.2], [0.9, 0.85, 0.4]][i % 3]);
}
let seatedIn = 0, lifting = 99; // the seconds to the pick-up, without the steps they come in
let dimmed = 0; // how much of that is on the screen
let rammed = -1; // how far through loading a Codsket we were heard to be
let turned = 0, whirred = 0; // the minigun's barrels, and when they last made a noise
let dented = ''; // on the test range: what the last hit did
/** How one of the modern guns jumps in the hand. */
const jump = (gun) => [0.9 + gun.kick * 1.1, (0.004 + gun.kick * 0.011) * (scoped ? 0.7 : 1), gun.capped ? 0 : 0.6 + gun.kick * 0.12, gun.kick > 5 ? 'shake' : gun.kick > 2 ? 'jolt' : ''];
/** Was that fired through a silencer? */
/** How far through changing its belt a mounted gun is: 1 when it isn't. */
const changing = (t) => (t && g.t < (t.fed ?? 0) ? Math.max(0, 1 - (t.fed - g.t) / beltOf(t)[1]) : 1);
const pouchName = (q) => (q.mine ? q.name : q.what);
const hushedGun = (e) => { const arm = e.shot?.arm ?? e.arm; return !!e.shot?.smg || (arm !== undefined && byCode(arm).quiet); };
const r1 = (v) => Math.round(v * 10) / 10;
let murmur = 0; // when we last heard a gun from far off
let reacting = null; // the event in hand
/** Show and sound what just happened. If one of them can't be shown, the rest still are: the end of a match may be among them, and without it everybody would stand still for good. */
function react(events, playing) {
  for (let left = events; left.length;) {
    try { return reactAll(left, playing); } catch (err) { console.error(err); left = left.slice(left.indexOf(reacting) + 1); }
  }
}
function reactAll(events, playing) {
  const me = self();
  const ear = aboard() ? copterNow(g, inside()) : me, reach = ear === me ? 42 : 70; // up in the copter we hear from there
  const near = (x, z, to = reach) => (playing ? Math.max(0, 1 - Math.hypot(x - ear.x, z - ear.z) / to) ** 1.6 * (ear === me ? 1 : 0.6) : 0);
  const afar = (x, z) => { // a gun: heard right across a field, but in a crowd only so many of the distant ones a second
    const v = playing ? Math.max(0, 1 - Math.hypot(x - ear.x, z - ear.z) / 115) ** 3.2 * (ear === me ? 1 : 0.6) : 0;
    if (v > 0.22) return v;
    if (clock - murmur < 0.045) return 0;
    murmur = clock;
    return v;
  };
  for (const e of events) {
    reacting = e;
    const who = g.ents[e.id], by = g.ents[e.by];
    if (['shot', 'scatter', 'rail', 'snipe'].includes(e.type) && !hushedGun(e)) noises.set(e.id, clock);
    if (e.type === 'load' && e.belt) { if (e.id === seat && playing) { sound.reopen(); setTimeout(() => sound.fuss('slurp'), 1600); setTimeout(() => sound.fuss('clunk'), 3600); } } else if (e.type === 'load' && e.id === seat && playing) { sound.reopen(); tell(tankOf(g, who)?.ap ? 'Loading armour-piercing: for tanks, and through walls' : 'Loading high explosive: for cod and buildings'); }
    if (['shot', 'scatter', 'rail', 'snipe'].includes(e.type)) letOff.set(e.id, clock);
    if (['shot', 'scatter', 'rail', 'snipe', 'zap', 'saw'].includes(e.type) && who && !hushedGun(e)) { const [fx, , fz] = heading(who.yaw); const f = firing.get(who.id); if (f) f.t = clock; else firing.set(who.id, { t: clock, k: 0 }); heatUp(who.x + fx * 1.2, who.y + 0.8, who.z + fz * 1.2, e.type === 'shot' && e.shot?.smg ? 0.5 : e.type === 'scatter' || e.type === 'snipe' ? 1.9 : 1.2, 0.16); } // a muzzle
    if (e.type === 'splat' && e.id === -1 && g.copters.length && !e.pop) heatUp(e.x, e.y, e.z, 0.9, 3);
    if (e.type === 'shot') {
      if (e.shot.tank || (e.shot.dart && e.shot.arm === undefined)) { cannonShot(e, playing, near); continue; }
      if (e.shot.dart) letIn(e.shot);
      if (quick(e.shot)) flash(e.shot);
      if (e.id === seat && playing && e.shot.mini) { const k = 0.006 + 0.016 * Math.min(1, Math.hypot(who.vx, who.vz) / 7); input.yaw += (Math.random() - 0.5) * k * 2; input.pitch = Math.max(-1.45, Math.min(1.45, input.pitch + (Math.random() - 0.38) * k)); } // it pulls about, and far more while swimming
      if (!e.shot.plate) duck(e.id, e.shot, e.shot.mg || e.shot.mini ? 0.34 : e.shot.smg || e.shot.tommy || e.shot.mp ? 0.24 : e.shot.rocket ? 0.6 : 0.4);
      if (six(g) && e.shot.big && who.team) { for (const t of g.tanks) if (Math.hypot(t.x - e.shot.x, t.z - e.shot.z) < 3) { const r = rolled.get(t.i); if (r) r.fired = clock; } if (playing) sound.farGun(); continue; }
      const quiver = e.shot.arm === undefined ? null : byCode(e.shot.arm); // which of their guns it was
      if (e.shot.plate) edged.set(e.id, !!e.shot.edge);
      if (e.shot.rocket && quiver) { if (!paired(g, who) || who.cool > quiver.every) tubes.set(e.id, { t: clock, secs: quiver.load }); } else if (e.shot.rocket) tubes.set(e.id, { t: clock, secs: e.shot.big ? 1.7 : g.rules.kits === 1 ? TUBE : 0.95 });
      const { rocket, plate } = e.shot, loud = e.id === seat ? +playing : (hushedGun(e) ? near(who.x, who.z, 30) : afar(who.x, who.z)) * 0.85;
      if (e.id === seat) recoil(...(e.shot.arm !== undefined ? jump(byCode(e.shot.arm)) : e.shot.big ? [4.8, 0.17, 1, 'shake'] : rocket ? [3.2, 0.1, 0.8, 'jolt'] : plate ? [2.4, 0.03, 0, ''] : e.shot.bolt ? [2, 0.03, 0, ''] : e.shot.mini ? [0.9, 0.0075, 0.6, ''] : e.shot.mg ? [0.9, 0.0045, 0.6, ''] : e.shot.smg ? [0.7, 0.004, 0, ''] : e.shot.tommy || e.shot.mp ? [1, 0.007, 0.6, ''] : e.shot.karbine ? [3.4, 0.06, 1, 'jolt'] : e.shot.garand ? [2.6, 0.03, 0.9, ''] : [1.5, e.shot.tight ? 0.008 : 0.014, 0.7, '']));
      const war = Object.values(WAR).find((q) => e.shot[q.how])?.how ?? (e.shot.mg && rideOf(g, who)?.kind === 'nest' ? (e.shot.slow ? 'slow' : 'nest') : null), on = e.shot.mg && rideOf(g, who);
      if (on && rolled.has(on.i)) rolled.get(on.i).fired = clock;
      if (e.shot.arm !== undefined && byCode(e.shot.arm).glows) { const q = [e.shot.vx, e.shot.vy, e.shot.vz], v = Math.hypot(...q), d = q.map((k) => k / v), mine = e.id === seat && !fly, from = mine ? [0, 1, 2].map((i) => [e.shot.x, e.shot.y, e.shot.z][i] + d[i] * 1.2 + [-d[2] * 0.16, -0.14, d[0] * 0.16][i]) : [e.shot.x, e.shot.y, e.shot.z], way = mine ? (() => { const far = 60, to = [0, 1, 2].map((i) => [e.shot.x, e.shot.y, e.shot.z][i] + d[i] * far - from[i]), l = Math.hypot(...to); return to.map((k) => k / l); })() : d; streaks.push({ t: clock, from, d: way, far: rayWorld(g.map, e.shot.x, e.shot.y, e.shot.z, ...d, 120) }); if (streaks.length > 60) streaks.shift(); }
      if (e.shot.bolt) { sound.bow(loud); continue; }
      if (war) sound.war(war, loud * 0.9); else if (e.shot.arm !== undefined && !rocket) { const q = byCode(e.shot.arm); if (q.bolt) setTimeout(() => { if (!who.dead) sound.bolt(e.id === seat ? +playing : near(who.x, who.z) * 0.6); }, 330); sound.modern(q.pierce && !q.quiet ? 'fifty' : q.noise ?? q.kind, q.quiet && e.id !== seat ? loud ** 1.3 * 0.75 : loud, q.quiet); } else (rocket ? sound.rocket : plate ? sound.plate : e.shot.mini || e.shot.mg ? sound.mini : e.shot.smg ? sound.smg : sound.shot)(rocket || plate ? loud : e.shot.smg && e.id !== seat ? loud ** 4 * 0.6 : loud * 0.85);
      const [fx, , fz] = heading(who.yaw);
      if (rocket) for (let i = 0, n = calm ? 9 : 26; i < n; i++) { const out = i < 9 ? 1 : 1.9; bits.push({ x: who.x - fx * 0.8, y: who.y + 1, z: who.z - fz * 0.8, vx: (-fx * (2 + Math.random() * 5) + (Math.random() - 0.5) * 2) * out, vy: 0.6 + Math.random(), vz: (-fz * (2 + Math.random() * 5) + (Math.random() - 0.5) * 2) * out, spin: Math.random() * TAU, life: 0.7 + Math.random() * 0.4, tint: i % 3 ? [0.85, 0.85, 0.82] : [1, 0.6, 0.2], size: 0.4 }); } // out of the back, in a cone
      else if (!plate) bits.push({ x: who.x + fx * 0.6 - fz * 0.35, y: who.y + 0.75, z: who.z + fz * 0.6 + fx * 0.35, vx: -fx * 0.4 - fz * (2 + Math.random()), vy: 2.4 + Math.random(), vz: -fz * 0.4 + fx * (2 + Math.random()), spin: Math.random() * TAU, life: 0.8, tint: [1, 0.85, 0.3], size: 0.12, shape: [0.4, 0.46] }); // a spent one
    } else if (e.type === 'short') {
      if (e.id === seat && playing && clock > nagged) { nagged = clock + 4; tell('The big one takes 3 rockets'); }
    } else if (e.type === 'scatter') {
      const from = [who.x, who.y + 0.9, who.z];
      for (let i = 0; i < e.to.length; i += 3) { pellets.push({ by: e.id, from, to: e.to.slice(i, i + 3), t: clock }); if (scarred) scars.hole(g.map, ...e.to.slice(i, i + 3), 0.75); }
      if (e.id === seat) {
        recoil(...(e.arm !== undefined ? jump(byCode(e.arm)) : e.both ? [5, 0.17, 1, 'shake'] : [3.4, 0.1, 1, 'jolt']));
      }
      const [fx, fy, fz] = heading(who.yaw, who.pitch);
      const at = [from[0] + fx * 1.6, from[1] + fy * 1.6, from[2] + fz * 1.6];
      if (e.id !== seat) for (const c of [[1, 0.9, 0.5], [1, 0.55, 0.2]]) burst(...at, e.both ? 9 : 6, 4, c);
      for (let i = 0; i < (e.both ? 12 : 7); i++) { const u = 1 + Math.random() * 5; bits.push({ x: at[0], y: at[1], z: at[2], vx: fx * u + Math.random() - 0.5, vy: fy * u + 1 + Math.random(), vz: fz * u + Math.random() - 0.5, spin: Math.random() * TAU, life: 0.5 + Math.random() * 0.5, tint: [0.8, 0.8, 0.78], size: 0.34 }); } // smoke
      // And whatever is behind them feels it: dust off the walls.
      for (let i = 0; i < e.to.length; i += 6) burst(...e.to.slice(i, i + 3), 2, 3, FLAKE);
      if (e.arm !== undefined) sound.modern('shotgun', e.id === seat ? +playing : (hushedGun(e) ? near(who.x, who.z, 30) : afar(who.x, who.z)) ** (hushedGun(e) ? 1.3 : 1) * (hushedGun(e) ? 0.75 : 1), hushedGun(e)); else sound.scatter(e.id === seat ? +playing : afar(who.x, who.z), e.both);
    } else if (e.type === 'break') { // two spent ones over the shoulder
      if (e.id === seat && playing) sound.reopen();
      const [fx, , fz] = heading(who.yaw);
      setTimeout(() => { for (const s of [0, 1]) bits.push({ x: who.x + fx * 0.75 - fz * 0.45, y: who.y + 0.62, z: who.z + fz * 0.75 + fx * 0.45, vx: -fx - fz * (2.2 + s), vy: 2.2 + s * 0.6, vz: -fz + fx * (2.2 + s), spin: s * 3, life: 5, tint: [0.9, 0.16, 0.14], size: 0.17, shape: [0.42, 0.5], lasting: true }); }, 280);
    } else if (e.type === 'charge') sound.charge(e.id === seat ? +playing : near(who.x, who.z), e.deep);
    else if (e.type === 'empty') { if (e.id === seat) input.w = self().w; } else if (e.type === 'rail') {
      beams.push({ ...e, t: clock });
      Object.assign(spiker, { id: e.id, t: clock });
      { const from = [e.x, e.y, e.z], d = [e.tx - e.x, e.ty - e.y, e.tz - e.z], l = Math.hypot(...d) || 1; boreThrough(from, d.map((v) => v / l), l, 9999, 3.4); throughSteel(from, d.map((v) => v / l), l, 9999, e.id, 1); }
      if (e.id === seat) recoil(5, 0.2, 0.9, 'shake');
      sound.rail(e.id === seat ? +playing : Math.max(afar(who.x, who.z), near(e.tx, e.tz)), e.deep);
      burst(e.tx, e.ty, e.tz, e.deep ? 22 : 13, 6, e.deep ? DEEPLY : [0.6, 0.95, 1]);
    } else if (e.type === 'snipe') {
      if (scarred) scars.hole(g.map, e.tx, e.ty, e.tz, 1.6);
      const mine = e.id === seat, [fx, , fz] = heading(who.yaw);
      duck(e.id, { x: e.x, y: e.y, z: e.z, vx: e.tx - e.x, vy: e.ty - e.y, vz: e.tz - e.z }, 0.7);
      if (e.ball) { // no bolt: a flash in the pan, and a bank of smoke
        pellets.push({ by: e.id, from: [e.x, e.y - 0.12, e.z], to: [e.tx, e.ty, e.tz], t: clock, fast: true });
        if (mine) recoil(4.4, 0.13, 1, 'jolt');
        sound.musket(mine ? +playing : Math.max(afar(who.x, who.z), playing ? 0.3 : 0));
        burst(e.tx, e.ty, e.tz, 10, 4, FLAKE);
        for (let i = 0; i < 13; i++) { const u = i < 3 ? 0.5 : 1.6 + i * 0.16, k = i < 3 ? 0.35 : 1; bits.push({ x: e.x + fx * u - fz * 0.25, y: e.y - 0.1 + (i < 3 ? 0.15 : 0), z: e.z + fz * u + fx * 0.25, vx: fx * (3 + i * 0.35) * k + Math.random() * 1.6 - 0.8, vy: 0.4 + Math.random() * 0.8, vz: fz * (3 + i * 0.35) * k + Math.random() * 1.6 - 0.8, spin: Math.random() * TAU, life: 2 + Math.random() * 1.6, tint: [0.86, 0.85, 0.82], size: 0.7 * k, plain: -1, clear: true, swell: 1.5, lift: 12.7, shape: [0.8, 0.85] }); }
        continue;
      }
      pellets.push({ by: e.id, from: [e.x, e.y - 0.12, e.z], to: [e.tx, e.ty, e.tz], t: clock, fast: true });
      if (mine) recoil(3.6, scoped ? 0.05 : 0.11, 0.9, 'jolt');
      sound.snipe(mine ? +playing : Math.max(afar(who.x, who.z), playing ? 0.22 : 0, near(e.tx, e.tz)));
      burst(e.tx, e.ty, e.tz, 9, 4, FLAKE);
      setTimeout(() => { // the bolt, and a spent one over the shoulder
        if (who.dead) return;
        sound.bolt(mine ? +playing : near(who.x, who.z) * 0.7);
        bits.push({ x: who.x + fx * 0.6 - fz * 0.4, y: who.y + 0.85, z: who.z + fz * 0.6 + fx * 0.4, vx: -fz * 2.6, vy: 2.4, vz: fx * 2.6, spin: 1, life: 2.5, tint: [1, 0.8, 0.3], size: 0.2, shape: [0.3, 0.34] });
      }, 420);
    } else if (e.type === 'jink') { // burning ones thrown out behind it, to draw a rocket off
      jinks.set(e.id, clock);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; bits.push({ x: e.x, y: e.y - 0.8, z: e.z, vx: Math.cos(a) * (4 + (i % 3) * 2), vy: 2.5 - (i % 4), vz: Math.sin(a) * (4 + (i % 3) * 2), spin: a, life: 1.3 + (i % 5) * 0.2, tint: i % 2 ? [1, 0.8, 0.35] : [1, 0.55, 0.15], size: 0.5, plain: 1, flash: 0.5, lift: 8, shape: [0.3, 0.34] }); }
    } else if (e.type === 'saw') {
      saws.set(e.id, clock);
      biting.set(e.id, e.hit);
      const [fx, , fz] = heading(who.yaw), loud = e.id === seat ? +playing : near(who.x, who.z);
      sound.saw(loud, e.hit);
      if (e.id === seat) recoil(0.5 + Math.random() * 0.4, 0, 0, '');
      for (let i = 0; i < 2; i++) bits.push({ x: who.x + fx * 1.5, y: who.y + 0.7, z: who.z + fz * 1.5, vx: fx * 2 + Math.random() * 4 - 2, vy: 2 + Math.random() * 3, vz: fz * 2 + Math.random() * 4 - 2, spin: Math.random() * TAU, life: 0.4, tint: i ? [1, 0.75, 0.25] : [0.85, 0.85, 0.83], size: i ? 0.12 : 0.3 });
    } else if (e.type === 'frost') {
      zaps.set(e.id, { to: e.to, t: clock, cold: true });
      if (g.ents[e.to]) Object.assign(g.ents[e.to], { cold: Math.max(g.ents[e.to].cold ?? 0, e.cold), chilled: 0.25 });
      sound.frost(e.id === seat ? +playing : Math.max(near(who.x, who.z), e.to === seat && playing ? 0.9 : 0) * 0.7, e.cold);
    } else if (e.type === 'freeze') {
      sound.freeze(e.id === seat || e.by === seat ? +playing : near(who.x, who.z));
      shards2(who.x, who.y + 0.8, who.z, 10, 2.5);
      if (e.id === seat && playing) tell('Frozen solid. Try not to get hit');
    } else if (e.type === 'zap') {
      zaps.set(e.id, { to: e.to, t: clock });
      if (g.ents[e.to]) Object.assign(g.ents[e.to], { heat: Math.max(g.ents[e.to].heat ?? 0, e.heat), warm: 0.25 });
      sound.hum(e.id === seat ? +playing : Math.max(near(who.x, who.z), e.to === seat && playing ? 0.9 : 0) * 0.7, e.heat);
    } else if (e.type === 'clink') {
      sound.clink(near(e.x, e.z), e.last);
      for (let i = 0; i < (e.last ? 12 : 2); i++) burst(e.x, e.y, e.z, 1, e.last ? 5 : 3, i % 3 ? [0.97, 0.97, 0.95] : [0.95, 0.72, 0.35]);
    } else if (e.type === 'shatter') {
      const d = heading(who.yaw); for (let i = 0; i < 16; i++) bits.push({ x: who.x + d[0] * 1.4, y: who.y + 0.9, z: who.z + d[2] * 1.4, vx: d[0] * 2 + (Math.random() - 0.5) * 6, vy: 1.5 + Math.random() * 3, vz: d[2] * 2 + (Math.random() - 0.5) * 6, spin: Math.random() * TAU, life: 0.9, tint: [0.68, 0.86, 0.96], size: 0.3, plain: 1 });
      sound.clink(e.id === seat ? +playing : near(who.x, who.z), true);
    } else if (e.type === 'slap') {
      slaps.set(e.id, clock);
      (swung ??= new Map()).set(e.id, e.blade ?? 0);
      if (e.id === seat) swing = 1;
      if (scarred && who && BLADES[e.blade]?.cuts) { const d = heading(who.yaw, who.pitch || 0), from = [who.x, who.y + 0.95, who.z], far = rayWorld(g.map, ...from, ...d, BLADES[e.blade].reach - 0.5); if (far < BLADES[e.blade].reach - 0.55) scars.slash(g.map, ...from.map((v, i) => v + d[i] * far), e.blade === 6); }
      if (stabs(who)) sound.stab(e.id === seat ? +playing : near(who.x, who.z)); else sound.swish(e.blade ?? 0, e.id === seat ? +playing : near(who.x, who.z));
    } else if (e.type === 'parry') {
      const light = [e.id, e.o].some((n) => bladeLook(g, g.ents[n]) === 6 && g.ents[n].w !== 10);
      sound.parry([e.id, e.o].includes(seat) ? +playing : near(e.x, e.z), !!e.saw, light);
      for (let i = 0; i < (e.saw ? 16 : 11); i++) bits.push({ x: e.x, y: e.y, z: e.z, vx: (Math.random() - 0.5) * 9, vy: 1 + Math.random() * 5, vz: (Math.random() - 0.5) * 9, spin: Math.random() * TAU, life: 0.35 + Math.random() * 0.2, tint: light ? [0.6, 1, 1] : i % 3 ? [1, 0.8, 0.3] : [1, 1, 0.9], size: 0.12, plain: 1 });
      if ([e.id, e.o].includes(seat) && e.id !== e.o) { swing = Math.min(swing, 0.25); recoil(0.8, 0.02, 0, ''); }
    } else if (['streak', 'rush', 'ended'].includes(e.type) && (fly || (e.id !== seat && e.who !== seat))) { /* only our own are called out */
    } else if (e.type === 'streak') { if (playing && !events.some((o) => o.type === 'rush' && o.id === e.id)) shout(who, e.n); } else if (e.type === 'rush') { if (playing) shout(who, 'dayum'); } else if (e.type === 'ended') {
      if (playing) tell(`${label(who)} ended ${e.who === seat ? 'your' : `${g.ents[e.who].name}’s`} streak of ${e.n}`);
    } else if (e.type === 'six') { if (playing) sixNews(e); } else if (e.type === 'road') { if (playing) roadNews(e); } else if (e.type === 'wave') { if (playing) waveNews(e); } else if (e.type === 'bite') {
      sound.bite(near(who.x, who.z));
      bites.set(e.id, clock);
    } else if (e.type === 'swell') {
      swells.set(e.id, clock);
      sound.swell(near(who.x, who.z));
    } else if (e.type === 'rear') {
      rears.set(e.id, clock);
      sound.roar(Math.max(0.35 * +playing, near(who.x, who.z)));
    } else if (e.type === 'slam') {
      sound.blast(Math.max(0.3 * +playing, near(who.x, who.z)), true);
      for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; bits.push({ x: who.x + Math.cos(a) * 2, y: who.y + 0.2, z: who.z + Math.sin(a) * 2, vx: Math.cos(a) * 11, vy: 2.5, vz: Math.sin(a) * 11, spin: a, life: 0.7, tint: g.map.floor, size: 0.55 }); }
      if (playing && !calm && Math.hypot(who.x - me.x, who.z - me.z) < 14) { canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake'); }
    } else if (e.type === 'cannon') {
      if (e.shot) { const { vx, vy, vz } = e.shot; spats.set(e.id, { t: clock, yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)) }); if (e.id === seat && gunning(g, me)) { kick = 0.5; flare = 0.3; } }
    } else if (e.type === 'chip') {
      heatUp(e.x, e.y, e.z, 2.2, 8);
      burst(e.x, e.y, e.z, 8, 4, FLAKE);
      gore.clean(e.x, e.z, 1.5);
      sound.splat(near(e.x, e.z));
    } else if (e.type === 'salvo') { if (playing) salvoNews(e, who); } else if (e.type === 'copter') { if (playing) copterNews(e, who); } else if (e.type === 'tank') { if (playing) tankNews(e, who); } else if (e.type === 'toss') { if (playing && e.id === seat) sound.throwing(); } else if (e.type === 'mine') { if (playing && e.id === seat) { sound.fuss('click'); setTimeout(() => sound.fuss('clunk'), 160); } } else if (e.type === 'groan') {
      const s = storeysOf(g.map)[e.n], close = Math.max(0, 1 - Math.hypot(ear.x - s.x, ear.z - s.z) / 45);
      groans.push({ s, t: clock, wait: e.s ?? 1.3 });
      if (playing) sound.groan(close);
      if (playing && !me.dead && beneath(s, me, 0.5) > 0 && me.y < s.h + 4) banner('It is coming down!', 'Get out!');
    } else if (e.type === 'stuck') {
      if (playing) sound.fuss('clunk');
      if (playing && e.on === seat && e.id !== seat) tell(e.kind === CLINGER ? 'It’s stuck to you!' : 'There’s a charge stuck to you!');
    } else if (e.type === 'torch') { if (playing && e.id === seat) sound.fuss('click'); } else if (e.type === 'press') { if (playing && e.id === seat) sound.press(1); } else if (e.type === 'flash') {
      const i = e.hit.findIndex((v, k) => k % 2 === 0 && v === seat);
      sound.flashbang(playing ? Math.max(near(e.x, e.z, 70), i >= 0 ? 0.9 : 0) : 0, playing && i >= 0 ? e.hit[i + 1] : 0);
      heatUp(e.x, e.y + 0.4, e.z, 7, 5); for (let k = 0; k < 22; k++) { const a = k * 2.4, u = 3 + Math.random() * 7; bits.push({ x: e.x, y: e.y + 0.3, z: e.z, vx: Math.cos(a) * u, vy: 1 + Math.random() * 5, vz: Math.sin(a) * u, spin: a, life: 0.3, tint: [1, 1, 0.95], size: 0.24, flash: 0.8 }); }
    } else if (e.type === 'hop') { if (playing) sound.spring(Math.max(0, 1 - Math.hypot(e.x - me.x, e.z - me.z) / 30)); } else if (e.type === 'cloud' && [DUST, SOOT].includes(e.kind)) { /* the blast has said it all, or the fire */ } else if (e.type === 'cloud') { sound.fizz(playing ? Math.max(0, 1 - Math.hypot(e.x - me.x, e.z - me.z) / 45) : 0, e.kind === PHOSPHOR || e.kind === CODOTOV); if (e.kind === CODOTOV) { sound.clink(playing ? near(e.x, e.z) : 0, true); heatUp(e.x, e.y + 0.5, e.z, 3.5, 6); for (let i = 0; i < 26; i++) { const a = i * 2.4, u = 1 + Math.random() * 5; bits.push({ x: e.x, y: e.y + 0.3, z: e.z, vx: Math.cos(a) * u, vy: 2 + Math.random() * 4, vz: Math.sin(a) * u, spin: a, life: 0.5 + Math.random() * 0.5, tint: i % 2 ? [1, 0.55, 0.12] : [1, 0.85, 0.35], size: 0.28, flash: 0.5 }); } } if (e.kind === PHOSPHOR) { heatUp(e.x, e.y + 1, e.z, 4.5, 8); for (let i = 0; i < 40; i++) { const a = i * 2.4, u = 2 + Math.random() * 5; bits.push({ x: e.x, y: e.y + 0.3, z: e.z, vx: Math.cos(a) * u, vy: 4 + Math.random() * 6, vz: Math.sin(a) * u, spin: a, life: 1 + Math.random(), tint: [1, 1, 0.92], size: 0.3, flash: 0.4 }); } } } else if (e.type === 'boom') {
      explosion(e);
      sharp = splinters(e);
      if (scarred && !sunk(e.x, e.y, e.z)) scars.scorch(g.map, e.x, e.y, e.z, e.huge ? 2.3 : e.big || e.tank ? 1.35 : e.rocket ? 0.95 : splinters(e) ? 0.5 : 0.85);
      if (sunk(e.x, e.y, e.z)) sound.splash(Math.max(0.12, near(e.x, e.z)));
      else if (g.rules.dig) { // cooked flakes, and any blood there has gone
        spray(e.big ? 34 : splinters(e) ? 4 : 12, e.x, e.y + 0.4, e.z, e.big ? 9.5 : 6.5, FLAKE, 0.34, { shape: [0.36, 0.3], life: 6, lasting: true });
        gore.clean(e.x, e.z, e.big ? 3.3 : 2.3);
        sound.sizzle(near(e.x, e.z));
      }
      const off = Math.hypot(e.x - me.x, e.z - me.z), close = playing ? Math.max(0, 1 - off / (e.huge ? 90 : e.big ? 60 : 40)) ** 1.3 : 0, loud = playing ? Math.max(e.huge ? 0.21 : 0, Math.max(0, 1 - off / (e.huge ? 190 : e.big ? 150 : 110)) ** 2.4) : 0; // close: near enough to be shaken
      if (splinters(e)) sound.frag(loud, close); else sound.blast(e.huge ? Math.min(1, loud * 1.1) : loud, e.huge ? 2 : e.big);
      if (close > (e.huge ? 0.5 : e.big ? 0.45 : splinters(e) ? 0.55 : 0.7) && !calm) { canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake'); }
    } else if (e.type === 'splat') {
      if (e.pop && e.id === -1) { const c = g.copters.find((q) => q.by === e.by), p = c && copterNow(g, c), d = p ? [e.x - p.x, e.y - p.y, e.z - p.z] : [0, -1, 0], l = Math.hypot(...d) || 1, way = d.map((v) => v / l); hopOff([e.x - way[0] * 0.2, e.y - way[1] * 0.2 + 0.05, e.z - way[2] * 0.2], way, clock, ORANGE); }
      if (e.id === -1 && !e.pop && sunk(e.x, e.y, e.z)) spout(e.x, e.z);
      if (e.way) { quills.push({ at: [e.x, e.y, e.z], d: e.way, t: clock }); sound.fuss('clunk'); }
      if (scarred && !who && !e.pop) scars.hole(g.map, e.x, e.y, e.z, e.shot === -5 ? 1.7 : 1);
      if (e.shot === -1 && e.id >= 0 && g.ents[e.by]?.w !== 10) sound.thwack(swung?.get(e.by) ?? 0, [e.by, e.id].includes(seat) ? +playing : near(e.x, e.z));
      if (gory && who && e.hurt) {
        const by = g.ents[e.by], d = Math.hypot(who.x - by.x, who.z - by.z) || 1;
const gun = gunOf(by), cuts = e.shot === -3 || (e.shot === -4 && by.w === 9) || (e.shot === -1 && by.w !== 10 && !!BLADES[swung?.get(e.by) ?? 0]?.cuts), stab = e.shot === -1 && (by.w === 10 || (spiker.id === e.by && spiker.t === clock));
        gore.hit(who, e.blast ? 'blast' : stab ? 'shot' : cuts || e.shot === -1 ? 'slap' : e.shot === -2 ? 'shell' : 'shot', e.x, e.y, e.z, (who.x - by.x) / d, (who.z - by.z) / d, tint(e.id), tint(e.by), Math.min(18, e.n > 0 ? e.n : 1), e.pop ? [0.1, 0.12, 0.4] : by.zombie ? AMMO.spit : { 6: AMMO.mini, 7: AMMO.smg }[by.w] ?? AMMO.shot, // what is stuck in them is what hit them
          { dims: shape(e.id), mid: middle(who), bore: bore(spiker.id === e.by && spiker.t === clock ? 1 : by.w, gun), near: d, cuts, lodge: by.zombie || by.w === 0, frag: sharp });
        if (e.eye && e.hurt && !who.zombie) gore.eye(who, e.eye, [(who.x - by.x) / d, (who.z - by.z) / d]);
        if (playing && e.id !== seat && Math.hypot(who.x - me.x, who.z - me.z) < 3) splashScreen(spill(2));
      } else if (!e.pop && (who || !sunk(e.x, e.y, e.z))) burst(e.x, e.y, e.z, who ? 5 : 3, 2.4, tint(e.by));
      if (e.pop) pops(e, e.id === seat && playing ? 1 : near(e.x, e.z), !!who);
      if (!e.pop) sound.splat(near(e.x, e.z) * 0.7);
      if (playing && e.by === seat && (who || g.tanks.some((t) => runs(t) && t.by !== seat && Math.hypot(t.x - e.x, t.z - e.z) < LONG + 0.6))) { if (!e.pop) sound.land(); $('cross').classList.add('bump'); setTimeout(() => $('cross').classList.remove('bump'), 90); }
      if (playing && e.id === seat && e.hurt) { if (!e.pop) { sound.hurt(); rumble(0.7, 0.5, 130); } if (gory) splashScreen(spill(5)); $('sting').style.opacity = 0.75; setTimeout(() => { $('sting').style.opacity = 0; }, 90); }
    } else if (e.type === 'cod') {
      const feedCod = () => { if (playing) { if (!who.zombie || e.by === seat) feed(by, who, e.how); if (e.by === seat) { sound.codded(); if (e.head && e.id !== seat) { sound.head(); tell('Right in the eye!'); } if (e.id !== seat && !allies(g, who, me)) confirmed(); } } };
      const clean = e.how === 'slap' && BLADES[e.blade]?.cuts; // a codtana
      who.how = e.how;
      if (who.zombie) sound.croak(near(who.x, who.z), VOICE[who.score] ?? 0);
      who.edge = !!e.edge;
      if (e.by !== e.id) flourish(by, who.x, who.y + 0.9, who.z);
      if (e.how === 'codonet') sound.flesh(e.id === seat || e.by === seat ? +playing : near(who.x, who.z)); else if (clean || ['plate', 'saw', 'dart'].includes(e.how)) sound.slice(e.id === seat || e.by === seat ? +playing : near(who.x, who.z));
      if (e.how === 'zap') { sound.ding(e.id === seat || e.by === seat ? +playing : near(who.x, who.z)); sticks(who); }
      if (e.how === 'shatter') {
        sound.shatter(e.id === seat || e.by === seat ? +playing : near(who.x, who.z));
        shards2(who.x, who.y + 0.8, who.z, 46, 7, tint(e.id));
        if (playing && e.by === seat && e.id !== seat && e.with === 'saw') { sound.trophy(); banner('Ice Sculptor', `${label(who)}: a limited edition of one. Well, of forty-six`); }
      }
      if (e.how === 'bow' && e.at) { pin(who, e); sound.spike(e.id === seat ? +playing : near(...[e.at[0], e.at[2]])); }
      if (gory) {
        if (e.ward !== undefined && !['zap', 'shatter'].includes(e.how) && !six(g)) gore.ward(who, e.ward);
        const b = blasts.at(-1), from = ['rocket', 'lob', 'nade', 'keg', 'salvo', 'tank', 'codmore', 'codty', 'charge', 'sticky', 'teller'].includes(e.how) && b ? b : by, dx = who.x - from.x, dz = who.z - from.z, d = Math.hypot(dx, dz) || 1, far = from === b ? Math.hypot(dx, who.y + 0.8 - b.y, dz) : d;
const end = far < (FULL[e.how] ?? 0) || (e.how === 'nade' && b?.fierce && far < 1.5) ? 'mist' : e.tank && !e.dir ? 'rocket' : manner(e.how, ARMS[e.arm], clean), reach = end === 'plate' ? (e.edge || ((clean || e.how === 'saw') && who.id % 2) ? 1 : 0) : e.how === 'lob' ? far / BIG : e.how === 'salvo' ? far / HUGE : far, way = ['bow', 'deep'].includes(e.how) && e.dir ? [e.dir[0], e.dir[2]] : end === 'plate' ? [Number(e.dx) || dx / d, Number(e.dz) || dz / d] : [dx / d, dz / d];
const weeds = suited(g, who) && ragsOf(g.map); // a gilled suit stays on, whatever becomes of who is in it
        gore.kill(who, end, ...way, weeds ? weeds.suit : tint(e.id), reach, weeds ? { suit: weeds, build: who.skin?.build ?? 0 } : who.skin && { paint: paint(e.id), build: who.skin.build, gear: who.skin.gear, face: who.skin.face, team: g.teams ? tint(e.id) : undefined });
        if (e.how === 'bow' && e.at) gore.smear(g.map, e.at, e.dir);
        if (['zap', 'shatter'].includes(e.how)) { feedCod(); continue; } // cooked: nothing wet about it
        if (e.how !== 'codonet' && (gore.level || end === 'plate' || end === 'squash' || bursts(end, reach))) sound.gore(e.id === seat ? +playing : near(who.x, who.z)); // that has a sound of its own
        if (playing && e.id === seat) splashScreen(spill(20));
        else if (playing && Math.hypot(who.x - me.x, who.z - me.z) < 6) splashScreen(spill(9));
      } else if (!['plate', 'zap', 'shatter'].includes(e.how)) burst(who.x, who.y + 0.8, who.z, 16, 4.6, tint(e.id));
      feedCod();
    } else if (e.type === 'spawn') {
      gore.heal(e.id);
      if (e.id === seat && six(g) && !demo()) input.w = self().w;
      if (who.zombie) { if (playing) sound.bubble(near(who.x, who.z) * 1.4, 9); risen.set(e.id, clock); if (!demo()) burst(who.x, who.y + 0.2, who.z, 10, 4, g.map.floor); }
      if (e.id === seat && !demo()) Object.assign(input, { yaw: who.yaw, pitch: 0, w: who.w });
    } else if (e.type === 'grade') { if (e.id === seat && playing) graded(e);
    } else if (e.type === 'dent') {
      if (e.tank !== undefined) dented = `${r1(e.amount)} of a tank’s ${TANK}${e.left > 0 ? `, ${r1(e.left)} left` : ', wrecked'}`;
      else if (e.id !== seat) dented = `${r1(e.amount)} of ${MAX_HP} health at ${Math.round(Math.hypot(who.x - me.x, who.z - me.z))} m${e.left > 0 ? `, ${r1(e.left)} left` : ', codded'}`;
    } else if (e.type === 'pick') {
      if (e.id === seat && playing && e.earned && !(e.full && g.t - refilled < 1)) { refilled = e.full ? g.t : -9; tell(e.full ? 'Everything refilled' : `Earned: ${WEAPONS[{ rail: 1, rocket: 2, shell: 3, plate: 4, zap: 5, mini: 6, smg: 7, snipe: 8, saw: 9, musket: 10, bow: 17, freeze: 18 }[e.kind]].name}`); }
      if (e.id === seat && playing && e.kind === 'salvo') banner('Artillery ready!', `${touch ? 'Tap the red badge' : `Press ${keyOf('strike')}`}, then pick a spot on the map`);
      if (e.id === seat && playing && e.kind === 'copter') banner('Cod copter ready!', `${touch ? 'Tap the gold badge' : `Press ${keyOf('call')}`} to call it`);
      if (e.id === seat && playing && e.kind === 'ammo') { sound.reload(); tell('Picked up ammo'); } else if (e.id === seat && playing) { sound.pick(); if (e.lost !== undefined && !e.earned) { input.w = numberOf(e.kind); sound.change(); } const w = e.full ? 0 : { rail: 1, rocket: 2, shell: 3, plate: 4, zap: 5, mini: 6, smg: 7, snipe: 8, saw: 9, musket: 10, bow: 17, freeze: 18 }[e.kind]; if (w && !e.had && (MIGHT.indexOf(w) > MIGHT.indexOf(input.w) || !usable(g, self(), input.w))) take(w); }
    } else if (e.type === 'bomb') {
      if (playing) bombNews(e, who);
    } else if (e.type === 'food' || e.type === 'king') {
      if (playing) smallNews(e, who);
    } else if (e.type === 'shoal') {
      if (playing) shoalNews(e, who);
    } else if (e.type === 'rally') {
      if (playing) rallyNews(e, who);
    } else if (e.type === 'haul') {
      if (playing) haulNews(e);
    } else if (e.type === 'stash') {
      if (playing) stashNews(e);
    } else if (e.type === 'sector') {
      if (playing) sectorNews(e, who);
    } else if (e.type === 'flag') {
      if (playing) flagNews(e, who);
    } else if (e.type === 'guard') {
      guarded.set(e.id, clock);
      sound.guard(e.id === seat ? +playing : near(who.x, who.z));
      burst(who.x, who.y + 0.9, who.z, 2, 5, SLAPPER); // one is knocked off
    }
    else if (e.type === 'gold' && e.id === seat && playing) sound.gold();
    else if (e.type === 'reload' && (e.w === 11 || gunOf(who, e.w)?.noise === 'garand') && e.dry && playing) { sound.ping(e.id === seat ? 1 : near(who.x, who.z) * 0.7); if (e.id === seat) setTimeout(() => sound.reload(), 500); } // the clip flies out
    else if (e.type === 'reload' && gunOf(who, e.w)?.kind === 'rocket') { /* heard as it goes in: `loading` */ }
    else if (e.type === 'reload' && e.id === seat && playing) { sound.reload(); const q = gunOf(who, e.w); if (q?.belt) for (const [k, s] of [[0.1, 'clunk'], [0.3, 'whip'], [0.55, 'clunk'], [0.7, 'slurp'], [0.88, 'clunk'], [0.95, 'click']]) setTimeout(() => sound.fuss(s), q.load * k * 1000); }
    else if (e.type === 'line') { if (playing) lineNews(e); }
    else if (e.type === 'win' && playing) {
      const late = g.map.front?.words.late; // the guns could not be stopped
      if (late && front(g) && g.won === 1 && g.rules.time && g.t >= g.rules.time * 60 + (g.head ?? 0) - 1) { banner(late[0], late[1]); for (let i = 0; i < 6; i++) setTimeout(() => sound.naval(0.9), 200 + i * 520); }
      sound.over(triumph());
      mode = 'over';
      setTimeout(() => {
        if (mode !== 'over') return;
        if (line) return rest();
        if (contest) return contestOver();
        if (trying && !net) return showMenu(verdict(), '', 'board', 'leave');
        if (net) lobby(true);
        else if (quickly) { showMenu(verdict(), levelNews, 'board', 'onward', 'leave'); $('onward').querySelector('small').textContent = LISTS[quickly.list].name; }
        else { showMenu(verdict(), levelNews || 'Go again?', 'board', ...(SERVER ? ['find'] : []), 'map', 'tune', 'levels', 'spy', 'leave'); showRate(trying ? null : setup ?? made); }
      }, 1200);
    }
  }
  if (lines.length && lines[0].until < clock) { lines = lines.filter((l) => l.until >= clock); drawFeed(); }
}

let beeped = 0;
let slid = false;
function update(dt) {
  clock += dt;
  controller(dt);
  if (mode === 'edit') { sound.music(tuneful); return editor.tick(dt); }
  if (mode === 'real') { sound.music(null); return ocean.tick(dt); }
  for (const b of bits) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= (13 - (b.lift ?? 0)) * dt; b.spin += dt * (b.still ? 0 : b.clear ? 1.5 : 9); b.life -= dt;
    if (b.y > 7) continue;
    const bed = floorAt(g.map, b.x, b.z, b.y + 0.3);
    if (b.y < bed + 0.1) { b.y = bed + 0.1; b.vy *= b.lasting ? -0.15 : -0.4; b.vx *= 0.7; b.vz *= 0.7; b.still ||= b.lasting; }
  }
  bits = bits.filter((b) => b.life > 0);
  windows();
  const much = silly(g.rules, 'gush') ? 2 : +silly(g.rules, 'gore');
  if (much !== gore.level) { gore.level = much; sound.gory(gory && much > 0); }
  if (gory && (mode !== 'paused' || net)) {
    for (const e of g.ents) if (!e.dead && !e.off && !e.zombie && e.hp <= 3 && Math.random() < dt * [30, 22, 11, 4][Math.floor(e.hp)] * (gore.level ? 1 : 0.35)) gore.leak(e.x, e.y + 0.6, e.z);
    for (const p of pinned) if (clock - p.t < 7 && (p.wet -= dt) < 0) { p.wet = 0.09; gore.leak(p.at[0], p.at[1] - 0.2, p.at[2]); }
    gore.step(Math.min(dt, 0.04), g.map, g.ents.filter((e) => warded(e) && !e.dead && !e.off).map((e) => ({ x: e.x, y: e.y + middle(e), z: e.z, yaw: e.yaw })));
  }
  for (const s of g.shots) if (s.rocket && mode !== 'paused') bits.push({ x: s.x, y: s.y, z: s.z, vx: 0, vy: 2, vz: 0, spin: Math.random() * TAU, life: 0.5, tint: Math.random() < 0.4 ? [1, 0.6, 0.2] : [0.94, 0.94, 0.9], size: 0.26 });
  while (pinned.length && clock - pinned[0].t > 12) pinned.shift();
  while (fried.length && clock - fried[0].t > 12) fried.shift();
  for (const p of fried) { // over it goes, burst side up, and lies there steaming
    if (clock - p.t < 6 && Math.random() < dt * 7) bits.push({ x: p.x, y: p.y + 0.25, z: p.z, vx: 0, vy: 1.3, vz: 0, spin: Math.random() * TAU, life: 0.7, tint: [0.95, 0.95, 0.93], size: 0.24 });
    if (p.still) continue;
    p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.roll = Math.min(1.35, p.roll + dt * 3);
    const bed = floorAt(g.map, p.x, p.z, p.y + 0.3) + 0.36;
    if (p.y < bed) { p.y = bed; if (p.vy < -2) p.vy *= -0.3; else p.vy = 0; p.vx *= 0.5; p.vz *= 0.5; if (p.roll >= 1.35 && !p.vy) p.still = true; }
  }
  while (craters.length && clock - craters[0].t > SMOKE) craters.shift();
  for (let i = punches.length; i--;) if (clock >= punches[i].t) pierced(punches.splice(i, 1)[0]);
  for (const c of craters) { // thick and dark at first, then a thin pale thread
    const age = (clock - c.t) / SMOKE;
    if (clock < c.due || Math.hypot(c.x - self().x, c.z - self().z) > 90) continue;
    c.due = clock + (0.13 + age * 0.4) * (touch ? 1.5 : 1);
    const a = Math.random() * TAU, u = Math.random() * 1.1 * c.k, grey = 0.2 + age * 0.45 + Math.random() * 0.08;
    bits.push({ x: c.x + Math.cos(a) * u, y: groundAt(g.map, c.x, c.z) + 0.3, z: c.z + Math.sin(a) * u, vx: 0.35 + Math.random() * 0.3, vy: 1.1 + Math.random() * 0.9, vz: Math.random() * 0.3, spin: a, life: 1.5 + Math.random() * 0.9, tint: [grey, grey * 0.97, grey * 0.95], size: (0.5 + Math.random() * 0.35) * c.k * (1 - age * 0.5), lift: 14, shape: [0.75, 0.8], plain: -1, clear: true, swell: 1.1 });
  }
  swing = Math.max(0, swing - dt * (self().w === 10 ? 1.8 : 1 / Math.max(0.24, Math.min(0.6, BLADES[swung?.get(seat) ?? 0].every * 0.7))));
  if (g.wave && playingNow() && clock > moaned) {
    const me = self(), them = g.ents.filter((e) => e.zombie && !e.dead), one = them[Math.floor(Math.random() * them.length)];
    moaned = clock + 0.35 + Math.random() * 1.1;
    if (one) { const dx = one.x - me.x, dz = one.z - me.z; sound.gurgle(Math.max(0, 1 - Math.hypot(dx, dz) / 26), VOICE[one.score] ?? 0, (dx * Math.cos(input.yaw) - dz * Math.sin(input.yaw)) / (Math.hypot(dx, dz) || 1)); }
  }
  hearSalvo();
  if (playingNow()) swimming(dt);
  const ride = six(g) && playingNow() ? heli(g, lifting) : null;
  if (ride) { const far = Math.hypot(ride.x - self().x, ride.y - self().y, ride.z - self().z); sound.gunship(0.6 * Math.max(0, 1 - far / 150) ** 1.4, false, false); }
  if (playingNow() && g.copters.length) { // from its own seat, or the nearest from wherever we are. The gun is heard whichever it is
    const own = inside(), far = own ? 0 : Math.min(...g.copters.map((c) => { const p = copterNow(g, c); return Math.hypot(p.x - self().x, p.y - self().y, p.z - self().z); }));
    sound.gunship(own ? 0.55 : 0.55 * Math.max(0, 1 - far / 190) ** 1.4, !!own, g.copters.some((c) => clock - spatOf(c.by).t < 0.14));
  }
  sound.fifes(!!trip && mode === 'play' && codterloo());
  const rank = playingNow() && !touring(g) ? rankOf(g) : -1; // a charge, as each rank steps off
  if (rank > lastRank && lastRank >= 0 && mode === 'play') sound.advance(rank);
  lastRank = rank;
  if (rank < 0) sound.halt();
  sound.gunshipOff();
  if (playingNow()) for (const t of g.tanks) if (t.by >= 0) sound.tracks(t.i, crewOf(g, t).some((e) => e.id === seat) && !fly ? 0.8 : Math.max(0, 1 - Math.hypot(t.x - self().x, t.z - self().z) / 55) ** 1.6 * 0.9, Math.min(1, Math.abs(t.v) / (modelOf(t).field ? 26 : 6.4)), modelOf(t).field ? { skid: Math.min(1, Math.abs(t.u ?? 0) / 9) } : null);
  sound.tracksOff();
  const spin = playingNow() && gunning(g, self()) ? (input.fire ? 1 : 0.2) : playingNow() && self().ride && !self().dead ? +input.fire : playingNow() && self().w === 6 && !self().dead ? self().spin : 0;
  turned += spin * dt * 24;
  if (spin > 0.05 && mode === 'play' && clock > whirred && !aboard()) { whirred = clock + 0.055; sound.whirr(spin); }
  if (mode === 'play' || (mode === 'paused' && net)) for (const e of g.ents) if (e.w === 9 && !e.dead && !e.off && !gunning(g, e)) { const bit = clock - (saws.get(e.id) ?? -9) < 0.2 || (e.id === seat && clock - revved < 0.12), mine = e.id === seat && !fly; sound.engine(e.id, mine ? 1 : Math.max(0, 1 - Math.hypot(e.x - self().x, e.z - self().z) / 26) ** 1.5 * 0.8, bit ? (biting.get(e.id) && clock - revved > 0.12 ? 2 : 1) : 0); }
  sound.enginesOff();
  kick = Math.max(0, kick - dt * 8);
  punch *= Math.exp(-dt * 9);
  flare = Math.max(0, flare - dt * 11);
  sound.music(demo() && !gated() ? tuneful : null);
  sound.wind(mode === 'play' && g.map.wind ? 1 : 0);
  const live = !!net?.playing && mode !== 'menu' && mode !== 'lobby'; // an online match never stops
  const stage = live ? net.g : g; // the one in a party, not the menu's
  sound.dance(!demo() && stage.song && !stage.winner && (mode !== 'paused' || live) ? stage.t : null, stage.ents[seat]?.w ?? 0, stage.song);
  if ((mode === 'paused' || upright()) && !live) return;
  if (skies()) for (const n of battle.update(dt, g.map.size, liftOf(g.map))) if (mode === 'play' && !g.map.night && !g.wave) sound.distant(n.type, n.far);
  if (net?.quiet > 20) return net.end('lost');
  if (live) g = net.g;
  const me = self();
  const playing = mode === 'play';
  if (playing && !fly && !me.dead && !usable(g, me, input.w) && usable(g, me, me.w)) input.w = me.w; // the one in hand ran out
  let asked = playing ? input : { x: 0, z: 0, yaw: input.yaw, pitch: input.pitch, w: input.w, fire: false, jump: false };
  if (playing) {
    if (!touch || keys.size) {
      const k = (...c) => +c.some((x) => keys.has(x));
      input.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
      input.z = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown');
      input.jump = !!k('Space');
      input.slide = !!k('ShiftLeft', 'ShiftRight', 'KeyC');
      if (k('KeyX')) { input.x *= 0.45; input.z *= 0.45; } // slowly, and so quietly
    }
    if (steer) hold(dt);
    if (fly) soar(dt);
    const t = me.dead || fly || gunning(g, me) ? null : me.tank ? sighted(g, Object.assign(me, { yaw: input.yaw, pitch: input.pitch }), 0.1) : me.w === 1 ? null : target(g, me, 0.16); // a railcod is aimed by whoever holds it
    const on = !!t && t.off < t.size * 1.15;
    $('cross').classList.toggle('hot', on);
    if (t && (touch || (onPad && !contest)) && !hard()) { // a gentle current towards whatever you are nearly aiming at
      const pull = Math.min(1, dt * 3.2);
      input.yaw += t.yaw * pull;
      input.pitch += t.pitch * pull;
    }
    const helped = auto && !onPad && !g.crowd; // it would give away who it thinks is playing, or cod the wrong one // a trigger is there to be pulled
    const itself = !hard() && ((helped && on && me.tank && t.dist > 12) || (helped && on && !!me.ride) || (helped && on && !me.tank && !me.ride && !(input.w === 8 && !scoped && t.dist > 8) && !(input.w === 9 && t.dist > 2.6) && !(input.w === 10 && t.dist > (me.ram > 0 ? 2.6 : 40)) && !(input.w === 2 && t.dist < 4.5) && !(input.w === 3 && t.dist > 9) && !(gunOf(me)?.pellets && t.dist > 14) && !(input.w === 5 && t.dist > OVEN - 0.5) && !(slapping(g, me) && t.dist > 2.2))); // no rockets at your own feet
    asked = { ...input, fire: input.fire || itself, itself };
    if (me.slide > 0 && !slid) sound.slide();
    slid = me.slide > 0;
    if (!slid) bob += Math.hypot(me.vx, me.vz) * dt;
  }
  if ((me.w !== 8 && !aims(me)) || (slapping(g, me) && !me.tank) || me.dead || (me.tank && !sighting()) || me.ride || fly || !playing || gunning(g, me)) scoped = false;
  document.body.classList.toggle('scoped', scoped && (me.tank ? zoom > 0.5 : me.w === 8 || (through(me) && zoom > 0.75)));
  document.body.classList.toggle('aimed', scoped && !hard() && me.w >= PRIME && zoom > 0.4); // here, and not with the rest of what is on screen, which isn't drawn when watching
  if (fly || demo()) document.body.classList.remove('gunner', 'tanker');
  if (me.dead || !me.salvo || g.salvo || fly || !playing) pointing = false;
  if (pointing || clock - struck < 0.35) asked.fire = false;
  if (me.w === 8 || aims(me)) asked.deep = input.deep = scoped;
  zoom += ((scoped ? 1 : 0) - zoom) * Math.min(1, dt * (gunOf(me)?.raise ?? 14));
  cowed = !hard() || me.dead || !playing ? 0 : Math.max(0, cowed - dt * 0.3);
  if (cowed > 0 && !calm) { // slowly enough to fight, like the rocking of the copter
    const k = cowed * dt * 0.34;
    input.yaw += (Math.sin(clock * 13.1) + Math.sin(clock * 21.7 + 1)) * k;
    input.pitch = Math.max(-1.3, Math.min(1.3, input.pitch + (Math.sin(clock * 15.3 + 2) + Math.sin(clock * 24.9)) * k * 0.8));
  }
  const dim = Math.round(cowed * 20) / 20;
  if (dim !== dimmed) { dimmed = dim; $('pinned').style.opacity = dim; }
  if (playing) gunner(me);
  if (g.rally && me.tank && playing && clock - looked > 0.5) { const t = tankOf(g, me), to = t.hull + Math.max(-0.6, Math.min(0.6, (t.slip ?? 0) * 0.55)), off = Math.atan2(Math.sin(to - input.yaw), Math.cos(to - input.yaw)); input.yaw += off * Math.min(1, dt * 5.5); input.pitch += (-0.13 - input.pitch) * Math.min(1, dt * 3); } // the view swings round behind the car, and looks where it is going rather than where it points
  if (before && touch && playing) { // the left thumb aims too, faster the further it is pushed
    input.yaw -= input.x * Math.hypot(input.x, input.z) * 1.7 * dt;
    input.pitch = Math.max(-1.3, Math.min(1.3, input.pitch + input.z * Math.hypot(input.x, input.z) * 1.2 * dt));
  }
  if (before) Object.assign(asked, rocked());
  left = Math.min(0.1, left + dt);
  while (left >= DT) {
    const events = live ? net.step(asked, DT) : step(g, asked, DT).events.splice(0);
    left -= DT;
    if (run?.game === g) {
      count(new Map([[run.seat, run.tally]]), events, g.ents, g.teams, standard(g.rules) && !g.map.doc);
      if (!net) fought(run.fights, events, g);
      if (events.some((e) => e.type === 'win')) bank(true);
    }
    input.toss = input.slap = input.blast = input.torch = input.call = input.strike = input.grab = input.load = input.refill = false;
    react(events, mode === 'play' || (live && mode === 'paused'));
    asked = { ...asked, toss: false, slap: false, blast: false, torch: false, call: false, strike: false, grab: false, load: false, w: input.w, ...rocked() };
  }
  for (const p of g.map.pads) for (const e of g.ents) { // up they go
    if (e.dead || e.off || e.y <= e.py + 0.05 || Math.hypot(e.x - p.x, e.z - p.z) > 2.2 || clock - (sprung.get(p) ?? -9) < 0.7 || e.y - groundAt(g.map, p.x, p.z) > 2.6 || e.y - groundAt(g.map, p.x, p.z) < 0.25 || e.y - e.py < 7 * DT) continue;
    sprung.set(p, clock);
    sound.spring(e.id === seat ? +playing : playing ? Math.max(0, 1 - Math.hypot(p.x - me.x, p.z - me.z) / 26) ** 1.5 : 0);
    burst(p.x, e.y, p.z, 8, 4, [0.4, 1, 0.8]);
  }
  if (demo() && g.winner) watch();
  if (!me.dead) diedAt = clock;
  learn(me);
  if (g.bomb?.planted >= 0 && !g.bomb.over && playing && clock > beeped) {
    const left = g.bomb.fuse / BOMB, at = watched() ?? self();
    beeped = clock + Math.max(0.09, left);
    sound.beep(0.25 + 0.75 * Math.max(0, 1 - Math.hypot(at.x - g.bomb.x, at.z - g.bomb.z) / 30), left < 0.25);
  }
  fallen += ((me.dead && !fly && !demo() && !watched() ? 1 : 0) - fallen) * Math.min(1, dt * 7);
}

// ---------- drawing ----------
/** Each weapon in another cod's hands: size and colour. */
const HELD = [[[0.18, 0.24, 0.8], [0.96, 0.8, 0.42]], [[0.13, 0.17, 1.5], [0.4, 0.86, 1]], [[0.34, 0.4, 1.1], [1, 0.42, 0.32]], [[0.17, 0.2, 1.05], [0.78, 0.48, 0.26]], [[0.6, 0.07, 0.6], [0.97, 0.97, 0.95]], [[0.42, 0.4, 0.62], [0.72, 0.76, 0.8]], [[0.3, 0.32, 1.2], [0.5, 0.58, 0.66]], [[0.17, 0.21, 0.95], [0.24, 0.26, 0.34]], [[0.13, 0.17, 1.75], [0.3, 0.42, 0.28]], [[0.3, 0.3, 1.25], [1, 0.52, 0.12]], [[0.15, 0.21, 1.8], [0.5, 0.31, 0.17]], ...[0, 1, 2, 3, 4, 5, 6].map(() => [[0.13, 0.18, 1.4], [0.42, 0.27, 0.15]])];
const SLAPPER = [0.78, 0.9, 0.94];
const PICKED = { bow: [0.8, 0.5, 0.2], freeze: [0.72, 0.93, 1], rail: [0.4, 0.86, 1], rocket: [1, 0.42, 0.32], shell: [0.86, 0.54, 0.28], plate: [0.98, 0.98, 0.94], zap: [0.6, 0.95, 0.55], mini: [0.56, 0.66, 0.78], smg: [0.3, 0.33, 0.42], snipe: [0.36, 0.5, 0.34], saw: [1, 0.55, 0.12], musket: [0.72, 0.48, 0.26], armor: [0.8, 0.93, 0.98], copter: [1, 0.82, 0.25], salvo: [1, 0.3, 0.22], gun: [0.96, 0.78, 0.38], garand: [0.5, 0.34, 0.2], tommy: [0.42, 0.44, 0.48], karbine: [0.4, 0.26, 0.16], mp: [0.26, 0.27, 0.3], ammo: [0.5, 0.44, 0.24] };
const HALF_PI = Math.PI / 2;
/** One of the copter's: a white-hot cod in an orange one, stretched along the way it goes. */
function tracer(list, glassy, s, f, warm, dark = false) { // warm: seen in infrared. dark: at night
  const v = Math.hypot(s.vx, s.vy, s.vz), way = [s.vx / v, s.vy / v, s.vz / v], back = DT * (1 - f) * v, turn = [Math.atan2(-way[0], -way[2]), Math.asin(way[1]), 0], at = (d) => [s.x - way[0] * (back + d), s.y - way[1] * (back + d), s.z - way[2] * (back + d)];
  const long = Math.min(4, (1 - s.life) * 115 * 0.6); // it grows out of the gun
  gleam(list, glassy, at(long * 0.3), turn, long, ORANGE);
}
/** The glow round something straight out of a gun: see-through, orange, and longer behind. */
function ember(glassy, [x, y, z], yaw, pitch, k) {
  const back = 0.17 * k, [fx, fy, fz] = heading(yaw, pitch);
  put(glassy, [x - fx * back, y - fy * back, z - fz * back], [yaw, pitch, 0], [0.15 * k, 0.19 * k, 0.6 * k], [1, 0.36, 0.02], { plain: 1, flash: 0.12 });
}
/** A plate of cod: small ones laid round a flat white one, noses in. edge: false when level, or the way it is rolling. */
function platter(list, [x, y, z], spin, k, edge, more = {}) {
  const up = edge !== false, [fx, , fz] = heading(up ? edge : 0);
  put(list, [x, y, z], up ? [edge, spin, HALF_PI] : [spin, 0, 0], [1.25 * k, 0.09 * k, 1.35 * k], [0.97, 0.97, 0.95], { plain: 1, ...more });
  for (let i = 0; i < 8; i++) {
    const a = spin + (i / 8) * TAU, [c, s] = [Math.cos(a), Math.sin(a)], out = up ? [fx * c, s, fz * c] : [s, 0, c];
    put(list, [x + out[0] * 0.36 * k, y + out[1] * 0.36 * k + (up ? 0 : 0.03 * k), z + out[2] * 0.36 * k], [Math.atan2(out[0], out[2]), -Math.asin(Math.max(-1, Math.min(1, out[1]))), up ? HALF_PI : 0], [0.24 * k, 0.12 * k, 0.5 * k], i % 2 ? [0.95, 0.7, 0.34] : [0.88, 0.55, 0.22], more);
  }
}
/** The Codsaw: a fat orange one biting a flat one, with little ones running round its edge for a chain. */
function chainsaw(list, [x, y, z], yaw, pitch, k, run, more = {}) {
  const [fx, fy, fz] = heading(yaw, pitch), at = (ahead, up) => [x + fx * ahead * k, y + (fy * ahead + up) * k, z + fz * ahead * k];
  put(list, at(-0.2, 0), [yaw, pitch, 0], [0.34 * k, 0.4 * k, 0.72 * k], [1, 0.52, 0.12], more);
  put(list, at(0.5, 0), [yaw, pitch, 0], [0.07 * k, 0.24 * k, 1.05 * k], [0.86, 0.88, 0.92], { plain: 1 });
  put(list, at(-0.12, 0.24), [yaw, pitch + 0.2, 0], [0.1 * k, 0.12 * k, 0.42 * k], [0.16, 0.16, 0.2], { plain: 1 });
  for (let i = 0; i < 12; i++) { const u = (i / 12 + run) % 1, top = u < 0.5, s = top ? u * 2 : 2 - u * 2; put(list, at(0.05 + s * 0.98, (top ? 0.13 : -0.13) * (s > 0.92 ? 0.5 : 1)), [top ? yaw : yaw + Math.PI, top ? pitch : -pitch, 0], [0.06 * k, 0.08 * k, 0.17 * k], i % 2 ? [0.3, 0.32, 0.38] : [0.62, 0.65, 0.7], { plain: 1 }); }
}
const DEEPLY = [0.78, 0.42, 1];
/** The club's lights: [on, the beat from 0 to 1, which beat it is, time]. About two soft pulses a second, and
 *  no strobe: flashing faster than three times a second can cause seizures. */
function night(menu) {
  const on = !menu && partying(), song = on ? g.song : SONGS[0], t = on ? g.t : clock, still = on && song.quiet(song.stepAt(t));
  if (calm || (on && g.winner)) return [1, 0.4, 0, calm ? 0 : clock];
  return [1, song.beatAt(t) * (still ? 0.45 : 1), Math.floor(song.pulseAt(t) / (on && !still ? 1 : 4)) % 97, t];
}
// ---------- infrared, from behind the copter's gun ----------
const MOON = [2.25, 0, 0, 0], PITCH = [2.25, 1, 0, 0],  GREEN = [2.45, 0, 0, 0]; // the last: through a night scope
const letOff = new Map(); // id → when somebody last fired anything, for their hands when we look through their eyes
const firing = new Map(); // who has just fired, for the light of it at night: id → { t, k }
let lamps = null; // where they hang on this arena: { map, list: [[x, y, z]] }
/** Lamps for the night: over the places cod come back to and the golden cod, not too close together. */
function lampsOf(map) {
  if (lamps?.map === map) return lamps.list;
  const list = [], apart = map.size > 50 ? 16 : 9;
  for (const [x, z] of [...(map.lamps ?? []), ...map.golds, ...map.spawns, ...map.picks.map((p) => p.slice(1))]) {
    if (list.length >= 40 || list.some((q) => Math.hypot(q[0] - x, q[2] - z) < apart)) continue;
    const ground = groundAt(map, x, z), top = topAt(map, x, z);
    list.push([x, (top - ground > 1.2 ? top : ground) + 3.1, z]);
  }
  lamps = { map, list };
  return list;
}
let wideEyed = 0; // 0 to 1: how used to the dark our eyes are
/** With no light of our own for a few seconds, one begins to make out walls. A light in hand, or in the eyes, and it is gone at once. */
function used2dark(me) { const now = lit(me) || me.dazed > 0 ? 0 : 1, dt = Math.min(0.1, Math.max(0, clock - (used2dark.t ?? clock))); used2dark.t = clock; wideEyed += (now - wideEyed) * Math.min(1, dt * (now ? 0.5 : 6)); PITCH[1] = 1 - 0.16 * wideEyed; return PITCH; }
const shone = new Float32Array(48);
/** The six flashlights that matter most from here. Ours shines from our eye, so nothing is in its way that we can see past. Anybody else's stops at the first wall. */
function torches(eye) {
  shone.fill(0);
  const all = [];
  for (const e of g.ents) {
    if (e.off || !lit(e)) continue;
    const mine = e === self() && !fly, [yaw, tip] = mine ? [input.yaw, input.pitch] : [e.yaw, e.pitch], d = heading(yaw, tip), from = [e.x + d[0] * 0.5, e.y + eyes(e) + (mine ? -0.1 : 0.1), e.z + d[2] * 0.5], near = Math.hypot(from[0] - eye[0], from[1] - eye[1], from[2] - eye[2]);
    if (near > 60) continue;
    all.push([near, from, d, mine ? BEAM.far : Math.min(BEAM.far, rayWorld(g.map, ...from, ...d, BEAM.far) * 1.25 + 1.5)]);
  }
  all.sort((a, b) => a[0] - b[0]).slice(0, 6).forEach(([, from, d, far], i) => shone.set([...from, far, ...d, Math.cos(BEAM.half)], i * 8));
  return shone;
}
/** The sixteen lights that matter most from where we look, as the shader wants them. */
function nightLights(eye) {
  const out = new Float32Array(64), all = [];
  for (let i = spots.length; i--;) if (clock - spots[i].t > spots[i].life) spots.splice(i, 1);
  for (const s of spots) { const left = 1 - (clock - s.t) / Math.min(s.life, 1.6); if (left > 0 && s.life > 0.3 && !calm) all.push([s.x, s.y, s.z, (3 + s.r * 2.2) * Math.sqrt(left)]); }
  const dt = Math.min(0.1, Math.max(0, clock - (firing.at ?? clock)));
  firing.at = clock;
  for (const [id, f] of firing) { // a gun lights what is near it: a steady glow while it fires, not a flash a shot, which would flicker too fast
    f.k += ((clock - f.t < 0.35 ? 1 : 0) - f.k) * Math.min(1, dt * 7);
    const e = g.ents[id];
    if (!e || (f.k < 0.03 && clock - f.t > 0.35) || clock < f.t) { firing.delete(id); continue; }
    const [x, , z] = heading(e.yaw);
    all.push([e.x + x * 1.2, e.y + 0.8, e.z + z * 1.2, 5.5 * f.k]);
  }
  for (const f of g.fires) { const k = Math.min(1, (g.t - f.t) / 2); all.push([f.x, f.y + 1, f.z, k * (6 + (calm ? 0 : Math.sin(clock * 11 + f.of) * 0.7))]); }
  for (const c of g.clouds) if (c.kind === CODOTOV) all.push([c.x, c.y + 0.9, c.z, cloudSize(c, g.t) * 3.2]);
  for (const s of streaks.filter((q) => !q.hue && !q.hop).slice(-3)) { const d = Math.min(s.far, (clock - s.t) * 260); all.push([...[0, 1, 2].map((i) => s.from[i] + s.d[i] * d), 5]); }
  for (const c of g.clouds) if (c.kind === PHOSPHOR) all.push([c.x, c.y + 1.4, c.z, cloudSize(c, g.t) * 3]);
  if (!black(g)) for (const [x, y, z] of lampsOf(g.map)) all.push([x, y, z, 11]);
  for (const t of g.tanks) if (runs(t) && t.by >= 0) all.push([t.x - Math.sin(t.hull) * 6, t.y + 1.2, t.z - Math.cos(t.hull) * 6, 10]); // headlights
  for (const s of g.shots) if (s.rocket || s.dart) all.push([s.x, s.y, s.z, s.dart ? 14 : 7]);
  all.map((l) => [l, l[3] / (Math.hypot(l[0] - eye[0], l[1] - eye[1], l[2] - eye[2]) + 6)]).sort((a, b) => b[1] - a[1]).slice(0, 16).forEach(([l], i) => out.set(l, i * 4));
  return out;
}
const INFRARED = [3, 0, 0, 0], COLD = new Float32Array(64), LAMP = Float32Array.from({ length: 64 }, (_, i) => [0.3, 0.6, -0.2, 2.6][i] ?? 0), spots = []; // where it is hot: { x, y, z, r, t, life }
const heatUp = (x, y, z, r, life) => { spots.push({ x, y, z, r, life, t: clock }); if (spots.length > 80) spots.shift(); };
/** The sixteen that matter most, as the shader wants them. They shrink as they cool. */
function heatMap() {
  const out = new Float32Array(64);
  for (let i = spots.length; i--;) if (clock - spots[i].t > spots[i].life) spots.splice(i, 1);
  spots.map((s) => [s, s.r * Math.sqrt(1 - (clock - s.t) / s.life)]).sort((a, b) => b[1] - a[1]).slice(0, 16).forEach(([s, r], i) => out.set([s.x, s.y, s.z, r], i * 4));
  return out;
}
function draw() {
  if (mode === 'edit') { canvas.classList.remove('tall'); return editor.frame(Math.round(innerWidth * quality), Math.round(innerHeight * quality)); }
  if (mode === 'real') { canvas.classList.remove('tall'); return ocean.draw(Math.round(innerWidth * quality), Math.round(innerHeight * quality)); }
  canvas.classList.toggle('tall', demo());
  const tall = demo() ? canvas.clientHeight || innerHeight : innerHeight, notch = demo() ? parseFloat(getComputedStyle(canvas).scrollMarginTop) || 0 : 0; // an iPhone's home-screen apps are told they are shorter than the screen: behind a menu, fill it anyway
  const w = Math.round(innerWidth * quality), h = Math.round(tall * quality);
  const aspect = w / h;
  const f = left / DT;
  const mix = (a, b) => a + (b - a) * f;
  const me = self();
  const menu = demo(), followed = !menu && fly ? g.ents[fly.on] : null, cam = (!menu && watched()) || (followed && fly.eyes && !followed.dead ? followed : me);
  const theirs = !menu && cam !== me ? cam : null; // whose hands we see instead of ours
  const talking = !menu && partying() && cutscene(g) && !g.winner, dark = !g.map.night && !!(menu ? rules.dark && !net : g.rules.dark), club = g.map.night ? night(menu) : dark ? (!menu && cam === me && scoped && zoom > 0.75 && gunOf(me)?.nv ? GREEN : (menu ? rules.dark : g.rules.dark) === 2 && !fly ? used2dark(me) : MOON) : g.wave && !g.road && !menu ? [2, 0.35, 0, clock] : null; // zombies come at dusk, but for those up a mountain: that is for the view
  const wide = aspect > 1 ? 1.12 : 2 * Math.atan(Math.tan(0.56) / aspect), fov = menu ? wide : 2 * Math.atan(Math.tan(wide / 2) * (1 - closer()) * rush());
  const tour = menu ? null : lookRound(me);
  let eye, yaw, pitch, roll = 0;
  if (tour) [{ eye, yaw, pitch }, height] = [tour, null];
  else if (menu) {
    const a = calm ? 0.6 : clock * 0.08;
    const far = g.map.size * 1.15 + 5;
    eye = [Math.sin(a) * far, far / 2, Math.cos(a) * far];
    yaw = a;
    pitch = aspect > 1 ? -0.42 : -0.3;
  } else if (flown()) { // with the copter: behind it, wherever we look, or looking where its gun does
    const c = copterNow(g, flown()), { by, man, at } = flown(), who = g.ents[by];
    if (fly.eyes) {
      eye = [c.x, c.y - 1.45, c.z];
      const to = at ?? [0, groundAt(g.map, 0, 0), 0], want = man ? [who.yaw, who.pitch] : [Math.atan2(eye[0] - to[0], eye[2] - to[2]), Math.atan2(to[1] - eye[1], Math.hypot(to[0] - eye[0], to[2] - eye[2]))];
      const k = fly.sight ? Math.min(1, (clock - fly.seen) * 7) : 1, was = fly.sight ?? want, turn = Math.atan2(Math.sin(want[0] - was[0]), Math.cos(want[0] - was[0]));
      fly.sight = [was[0] + turn * k, was[1] + (want[1] - was[1]) * k];
      fly.seen = clock;
      [yaw, pitch] = fly.sight;
    } else {
      const d = heading(input.yaw, input.pitch);
      [eye, yaw, pitch] = [[c.x - d[0] * 11, c.y + 1.5 - d[1] * 11, c.z - d[2] * 11], input.yaw, input.pitch];
    }
    fly.at = [...eye];
  } else if (fly && cam === me) {
    if (followed) { // behind them, wherever we look
      const d = heading(input.yaw, input.pitch), x = mix(followed.px, followed.x), y = mix(followed.py, followed.y) + 1.3, z = mix(followed.pz, followed.z);
      const back = Math.max(1, rayWorld(g.map, x, y, z, -d[0], -d[1], -d[2], 5.3) - 0.3); // closer, if there is a wall behind
      fly.at = [x - d[0] * back, y - d[1] * back, z - d[2] * back];
    }
    [eye, yaw, pitch] = [fly.at, input.yaw, input.pitch];
  } else if (!menu && !fly && gunning(g, me)) { // up in the cod copter, behind its gun
    const c = copterNow(g, copterOf(g, me));
    const [a, b] = calm ? [0, 0] : rocking(); // with less motion the crosshair rocks and the view stays still
    [eye, yaw, pitch] = [[c.x, c.y - 1.45, c.z], input.yaw + a, input.pitch + b];
  } else if (!menu && tankOf(g, cam)) { // driving: above it and behind, looking where the gun does
    [yaw, pitch] = cam === me ? [input.yaw, Math.min(1.2, input.pitch + punch * 0.4)] : [cam.yaw, cam.pitch];
    const it = { kind: tankOf(g, cam).kind, x: mix(cam.px, cam.x), y: mix(cam.py, cam.y), z: mix(cam.pz, cam.z) };
    eye = cam === me && scoped && zoom > 0.5 ? gunSight(it, yaw, pitch) : lookout(g.map, it, yaw, pitch);
    height = null;
  } else if (talking) {
    ({ eye, yaw, pitch } = shotOf(g.t, aspect));
  } else {
    const at = mix(cam.py, cam.y);
    height = height === null || Math.abs(at - height) > 0.9 || !cam.grounded || g.map.land ? at : height + (at - height) * Math.min(1, (clock - drawn) * 16);
    drawn = clock;
    eye = [mix(cam.px, cam.x), height + eyes(cam) - fallen * 0.75 + (calm ? 0 : Math.sin(bob * 1.7) * 0.035 + (partying() && !me.dead ? g.song.hopAt(g.t) * 0.3 : 0)), mix(cam.pz, cam.z)];
    yaw = cam === me ? input.yaw : cam.yaw;
    pitch = cam === me ? Math.min(1.45, input.pitch + punch) : cam.pitch;
    roll = fallen * 1.2 - (calm ? 0 : me.low * 0.09);
  }
  if (fly && !menu) { // where we hear from, and where we would fly off from
    if (cam !== me) fly.at = [...eye];
    [fly.yaw, fly.pitch, me.x, me.y, me.z] = [yaw, pitch, eye[0], eye[1], eye[2]];
  }
  const aloftNow = !menu && !!inside(), light = aloftNow ? INFRARED : club;
  photograph(w, h);
  gfx.goggling = silly(g.rules, 'eyes') ? 1.6 : 0;
  sound.squeaky(!menu && silly(g.rules, 'squeak'));
  const film = !menu && silly(g.rules, 'film') ? 'sepia(.55) saturate(.7) contrast(1.15)' : ''; // enough colour left to tell the teams apart
  if (canvas.style.filter !== film) canvas.style.filter = film;
  gfx.begin(w, h, pitch, fov, light, null, !!g.murk && !menu);

  const list = [], sky = [], worn = [], glassy = [], weeds = ragsOf(g.map);
  for (const e of g.ents) {
    if (e.off || (e.dead && !e.lost && school(g)) || (e.tank && !e.dead) || (e === cam && !menu && !talking && !tour && !aloftNow)) continue;
    const burn = gory ? gore.singed(e.id) * 0.6 : 0, c = coat(e.id).map((v) => v * (1 - burn));
    const x = mix(e.px, e.x), z = mix(e.pz, e.z), y = mix(e.py, e.y) + middle(e) + Math.sin(clock * 3 + e.id) * 0.05;
    if (e.dead) { // belly up, and away
      if (gory || ['bow', 'zap', 'shatter'].includes(e.how)) continue; // gore.js, pin() or sticks() has dealt with it
      const t = Math.min(1, ((e.out ?? g.rules.respawn) - e.dead) / Math.min(1.1, g.rules.respawn));
      if (t < 1 && e.how === 'plate') { // in two, neatly
        const size = shape(e.id, 1 - t * t), [fx, , fz] = heading(e.yaw), gap = t * 1.1;
        for (const s of [1, -1]) put(list, e.edge ? [x + fx * s * gap, y - 0.2 + t * 1.6, z + fz * s * gap] : [x - fz * s * t * 0.5, y + s * gap * 0.5 + t * 0.8, z + fx * s * t * 0.5], [e.yaw + (e.edge ? s * t : 0), 0, e.edge ? 0 : s * t * 1.4], size, c, { cut: e.edge ? (s > 0 ? 19 : 20) : s > 0 ? 21 : 22, phase: e.id, skin: paint(e.id) });
      } else if (t < 1) { const pose = [[x, y - 0.2 + t * 2.4, z], [e.yaw + t * 2, 0, Math.PI * Math.min(1, t * 3)], shape(e.id, 1 - t * t)]; put(list, ...pose, c, { phase: e.id, skin: paint(e.id) }); outfit(list, e.id, ...pose); }
      continue;
    }
    if (e.zombie) { // up out of the ground, lurching, torn, with its fins held out, and jaws first when it bites
      const born = Math.min(1, (clock - (risen.get(e.id) ?? -9)) / RISE), snap = Math.max(0, 1 - (clock - (bites.get(e.id) ?? -9)) / 0.35), t = clock * (2.6 + (e.id % 3) * 0.5) + e.id * 2, k = e.big, [fx, , fz] = heading(e.yaw);
      const at = [x + fx * snap * 0.7, y - (1 - born) * 1.9 * k, z + fz * snap * 0.7], turn = [e.yaw + Math.sin(t) * 0.22, 0.14 + Math.sin(t * 0.7) * 0.12 - snap * 0.5, Math.sin(t * 0.9) * 0.3];
      if (creature(list, e.score, { x: at[0], y: at[1], z: at[2], yaw: e.yaw + Math.sin(t) * 0.08 }, k, c, paint(e.id), t, { row: gory ? gore.harm.row(e.id) : 0, snap, swell: Math.min(1, Math.max(0, (clock - (swells.get(e.id) ?? -9)) / 0.75)) * +(clock - (swells.get(e.id) ?? -9) < 1.2), wind: Math.max(0, 1 - Math.abs(clock - (rears.get(e.id) ?? -9) - 0.75) / 0.75), flash: aloftNow ? 1 : e.hurt > 0 ? (e.score === BOSS ? 0.15 : 0.5) : 0, wounds: (e.hurt > 0 && e.score !== BOSS) || aloftNow ? 0 : gory ? (gore.marking ? 0.26 : 0.4) : 0.1 })) continue;
      put(list, at, turn, shape(e.id), c, { skin: paint(e.id), wiggle: 0.6, phase: e.id * 2, speed: 5, row: gory ? gore.harm.row(e.id) : 0, flash: aloftNow ? 1 : e.hurt > 0 ? 0.5 : 0, wounds: e.hurt > 0 || aloftNow ? 0 : gory ? (gore.marking ? 0.5 : 0.72) : 0.22 });
      for (const s of [-1, 1]) put(list, [at[0] + (fx * 0.95 - fz * s * 0.42) * k, at[1] + (0.05 + Math.sin(t * 1.3 + s) * 0.1) * k, at[2] + (fz * 0.95 + fx * s * 0.42) * k], [e.yaw + Math.PI + s * 0.12, -0.15, 0], [0.17 * k, 0.24 * k, 0.8 * k], c.map((v) => v * 0.8), { wiggle: 0.3, phase: s + e.id, flash: +aloftNow });
      continue;
    }
    if (gory && e.hp >= MAX_HP) gore.mend(e.id);
    const pop = touring(g) ? 1 : 1 - Math.max(0, e.shield - 1.05) * 3; // they grow as they come back, but not while everything waits for the look round
    const ice = e.frozen > 0, chill = ice ? 1 : e.cold ?? 0;
    if (chill > 0.05) { for (let i = 0; i < 3; i++) c[i] += ([0.68, 0.9, 1][i] - c[i]) * chill * 0.75; if (Math.random() < chill * 0.25) bits.push({ x: x + Math.random() - 0.5, y: y + 0.3, z: z + Math.random() - 0.5, vx: 0, vy: -0.5, vz: 0, spin: Math.random() * TAU, life: 0.5, tint: [0.9, 0.97, 1], size: 0.25, clear: true, plain: -1 }); }
    if (ice) { // in a block of it, which shows it is about to let go by trembling
      const last = e.frozen < 0.5 && !calm ? Math.sin(clock * 50) * 0.03 : 0, k = e.big || 1;
      put(glassy, [x + last, y, z], [e.yaw, 0, 0], [1.5 * k, 1.5 * k, 2.3 * k], [0.62, 0.88, 1], { plain: -1, flash: 0.12 });
      for (const [q, h, l] of [[0.5, 0.45, 0.5], [-0.45, 0.35, -0.3], [0.2, -0.4, -0.75]]) put(list, [x + Math.cos(e.yaw) * q * k - Math.sin(e.yaw) * l * k, y + h * k, z - Math.sin(e.yaw) * q * k - Math.cos(e.yaw) * l * k], [q * 5, h * 4, l], [0.2, 0.2, 0.5], [0.86, 0.97, 1], { plain: -0.9, flash: 0.15 });
    }
    const hot = e.heat ?? 0; // swelling, browning and steaming
    if (hot > 0.05) { for (let i = 0; i < 3; i++) c[i] += ([0.95, 0.5, 0.15][i] - c[i]) * hot * 0.6; if (Math.random() < hot * 0.4) bits.push({ x: x + Math.random() - 0.5, y: y + 0.4, z: z + Math.random() - 0.5, vx: 0, vy: 2.5, vz: 0, spin: Math.random() * TAU, life: 0.5, tint: [0.95, 0.95, 0.93], size: 0.3 }); }
    const pose = [[x + (Math.random() - 0.5) * hot * 0.12, y, z + (Math.random() - 0.5) * hot * 0.12], [e.yaw, e.pitch * 0.5 + e.low * 0.3, (e.shield > 0 ? Math.sin(clock * 9) * 0.25 : e.low * 0.5) + (silly(g.rules, 'belly') ? Math.PI : 0)], shape(e.id, pop * (1 + hot * 0.15)).map((v, i) => v * (i < 2 ? 1 + hot * 0.55 : 1))];
    outfit(worn, e.id, ...pose, { bend: [0.35, 9, e.id * 2, clock], flash: e.hurt > 0 ? 0.5 : 0 });
    if (suited(g, e)) { // a tuft like any other, and what is under it is the colour of earth, with its eyes shut
      const low = Math.max(e.low, e.grounded ? 0 : 0.2), foot = mix(e.py, e.y), flat = Math.abs(foot - groundAt(g.map, x, z)) < 0.5;
      put(list, [x, y - 0.12, z], pose[1], shape(e.id, 0.86), weeds.suit, { plain: 0.94, wiggle: 0.35, phase: e.id * 2, speed: 9, flash: aloftNow ? 1 : e.hurt > 0 ? 0.35 : 0 });
      tuft(list, x, z, (a, b) => groundAt(g.map, a, b), e.id + 1, { turn: e.yaw, low, over: flat ? null : foot, weed: weeds });
    } else put(list, ...pose, c, { row: gory ? gore.harm.row(e.id) : 0, blind: gory ? gore.blind(e.id) : 0, skin: chill > 0.6 ? null : paint(e.id), wiggle: 0.35 * (1 - chill), phase: e.id * 2, speed: ice ? 0 : 9 + (hot > 0.05 ? 20 : 0), flash: aloftNow ? 1 : e.hurt > 0 ? 0.5 : hot > 0.05 ? hot * 0.3 * (1 + Math.sin(clock * 30)) : 0, wounds: gory && !aloftNow ? ((MAX_HP - e.hp) / MAX_HP) * (gore.level ? 1 : gore.marking ? 0.45 : 0.8) : 0 });
    const [fx, , fz] = heading(e.yaw);
    const cutting = clock - (saws.get(e.id) ?? -9) < 0.2;
    if (e.w === 8 && e.deep) put(list, [x + fx * 1.2 - fz * 0.42, y + 0.12, z + fz * 1.2 + fx * 0.42], [clock * 2, 0, 0], [0.16, 0.16, 0.2], [1, 1, 1], { flash: 1, plain: 1 }); // the scope catches the light
    const held = list.length;
    if (gunOf(e)) { const q = gunOf(e), left = [x + fx * 0.72 - fz * 0.44, y - 0.08, z + fz * 0.72 + fx * 0.44]; modernGun(list, q.i, left, e.yaw, e.pitch, 0.95, parts(q.m), { load: q.kind === 'rocket' ? loading(e.id) : e.reload > 0 ? 1 - e.reload / 1.1 : 1, head: q.head, lit: lit(e), wrap: suited(g, e) ? null : wrapOf(q.i, e.lo[6 + e.w - PRIME]), weed: suited(g, e) ? weeds.tints[e.id % weeds.tints.length] : null }); } else if (e.w === 9) chainsaw(list, [x + fx * 0.8 - fz * 0.42, y - 0.12, z + fz * 0.8 + fx * 0.42], e.yaw, e.pitch, 1, clock * (cutting ? 3 : 0.4), { flash: 0 });
    else if (!e.w && !slapping(g, e)) rifle(list, [x + fx * 0.72 - fz * 0.44, y - 0.1, z + fz * 0.72 + fx * 0.44], e.yaw, e.pitch, 0.9, finish(e)?.[0] ?? HELD[0][1], { flash: finish(e)?.[1] || 0, mag: e.reload > 0 ? Math.sin((1 - e.reload / 1.1) * Math.PI) : 0 });
    else if (!e.w && !e.ride && !e.tank) { if (clock - (slaps.get(e.id) ?? -9) >= 0.35) { const bob = Math.sin(clock * 9 + e.id * 2) * 0.05 * Math.min(1, Math.hypot(e.vx, e.vz) / 6); drawBlade(put, list, bladeLook(g, e), [x + fx * 1 - fz * 0.5, y + 0.12 + bob, z + fz * 1 + fx * 0.5], [e.yaw + 0.25, 0.65 + bob, 0], 0.9, 0, { coat: coatOf(e) }); } } // nothing but that: up, and ready
    else if (e.w === FREEZER) freezer(list, [x + fx * 0.7 - fz * 0.42, y - 0.1, z + fz * 0.7 + fx * 0.42], e.yaw, e.pitch, 1.1, +(clock - (zaps.get(e.id)?.t ?? -9) < 0.15));
    else if (e.w === BOW) codbow(list, [x + fx * 0.7 - fz * 0.42, y - 0.1, z + fz * 0.7 + fx * 0.42], e.yaw, e.pitch, 1.05, { load: Math.min(1, (clock - (letOff.get(e.id) ?? -9)) / DRAW) });
    else if (e.w === 10) longCod(list, [x - fz * 0.42, y - 0.12, z + fx * 0.42], e.yaw, e.pitch, { load: e.ram > 0 ? 1 - e.ram / RAM : 1, stab: Math.max(0, Math.sin(Math.min(1, (clock - (slaps.get(e.id) ?? -9)) / 0.45) * Math.PI)) });
    else if (e.w === 2 && !slapping(g, e)) launcher(list, [x + fx * 0.45 - fz * 0.44, y + 0.12, z + fz * 0.45 + fx * 0.44], e.yaw, e.pitch, 1, { load: loading(e.id), armed: loading(e.id) >= 1 || e.rockets !== 0, tint: tint(e.id), skin: paint(e.id) });
    else if (e.ride && rideOf(g, e)?.kind) { /* both fins on that */ } else if (WAR[e.w]) warGun(list, e.w, [x + fx * 0.72 - fz * 0.44, y - 0.08, z + fz * 0.72 + fx * 0.44], e.yaw, e.pitch, 0.95, { load: e.reload > 0 ? 1 - e.reload / 1.1 : 1 });
    else put(list, [x + fx * 0.75 - fz * 0.42, y - 0.12, z + fz * 0.75 + fx * 0.42], [e.yaw, e.pitch, e.w === 4 && onEdge(e) ? HALF_PI : 0], HELD[e.w ?? 0][0], e.w === 1 && e.deep && e.charge > 0 ? DEEPLY : (!e.w && finish(e)?.[0]) || HELD[e.w ?? 0][1], { flash: e.charge > 0 ? 0.5 + 0.4 * Math.sin(clock * 40) : (!e.w && finish(e)?.[1]) || 0 });
    if (e.w === 3) put(list, [x + fx * 0.75 - fz * 0.6, y - 0.12, z + fz * 0.75 + fx * 0.6], [e.yaw, e.pitch, 0], ...HELD[3]); // the other barrel
    if (e.big > 0 && e.big !== 1 && sized(g.rules)) enlarge(list, held, [x, y, z], e.big);
    if (silly(g.rules, 'guns')) enlarge(list, held, [x + fx * 0.6 - fz * 0.44, y - 0.1, z + fz * 0.6 + fx * 0.44], 2.4);
    if (paired(g, e) && !e.aboard) again(list, held, -fz * 0.88, fx * 0.88);
    if (e.torch !== undefined && lit(e)) { // a lamp on its brow, which is all one sees of whoever holds it
      const held1 = gunOf(e), from = held1 ? [x + fx * 1.3 - fz * 0.5, y, z + fz * 1.3 + fx * 0.5] : [x + fx * 1.05, y + 0.42, z + fz * 1.05]; // on the gun, or on its brow
      put(list, from, [e.yaw, e.pitch, 0], [0.16, 0.17, 0.2], [1, 0.97, 0.85], { plain: 1, flash: 1 });
      put(glassy, [from[0] + fx * 0.1, from[1], from[2] + fz * 0.1], [e.yaw, e.pitch, 0], [0.5, 0.55, 0.5], [1, 0.95, 0.75], { plain: -1, flash: 0.35 });
    }
    const s = (clock - (slaps.get(e.id) ?? -9)) / 0.35;
    if (s < 1 && !stabs(e)) { const a = e.yaw + 1.1 - s * 2.2, [ax, , az] = heading(a); drawBlade(put, list, swung?.get(e.id) ?? 0, [x + ax * 1.35, y + 0.15, z + az * 1.35], [a, 0.2, 1.2], 1, clock, { coat: coatOf(e) }); } else if (bladeLook(g, e) && !slapping(g, e) && !e.tank && !e.ride && !e.aboard) { const [bx, , bz] = heading(e.yaw); drawBlade(put, list, bladeLook(g, e), [x - bx * 0.15 + bz * 0.4, y + 0.1, z - bz * 0.15 - bx * 0.4], [e.yaw + 0.15, 0.9, 0], 0.62, 0, { coat: coatOf(e) }); } // and carried on its left side when it isn't in use
  }
  for (const e of g.ents) { // a shield is a row of cod on their tails, round the front and sides
    if (!warded(e) || e.dead || e.off || (e.id === seat && !menu)) continue;
    drawWard(glassy, [mix(e.px, e.x), mix(e.py, e.y) + middle(e), mix(e.pz, e.z)], e.yaw, { left: e.armor, flash: Math.max(0, 0.5 - (clock - (guarded.get(e.id) ?? -9)) * 3) });
  }
  for (const s of g.drops) put(list, [s.x, s.y + 0.05, s.z], lie(...slopeAt(g.map, s.x, s.z), 0.8), [0.8, 0.08, 1.3], PICKED[s.kind].map((v) => v * 0.6), { plain: 1 });
  for (const s of [...g.picks, ...g.drops]) { // each on a flat cod, with a tall thin one to be seen from afar. Those somebody put down lie lower, with neither
    if (g.rules.few && s.wait >= 99) continue; // nothing is due here
    const lain = s.wait === undefined, y = floorAt(g.map, s.x, s.z, s.y), c = PICKED[s.kind], up = y + (lain ? 0.5 : 0.95) + Math.sin(clock * 2.4 + s.x) * 0.12;
    if (!lain) put(list, [s.x, y + 0.06, s.z], lie(...slopeAt(g.map, s.x, s.z), 0.8), [1.3, 0.12, 2], c.map((v) => v * (s.wait ? 0.35 : 0.8)), { plain: 1 });
    if (s.wait) continue;
    const high = g.map.levels || g.map.inside ? 1.1 : 4.6; // no taller than a room
    if (!lain) put(list, [s.x, y + (high < 2 ? 2 : high), s.z], [clock, HALF_PI, 0], [0.16, 0.2, high], c, { flash: 0.5 + 0.2 * Math.sin(clock * 4), wiggle: 0.15, speed: 5 });
    if (s.kind === 'gun') rifle(list, [s.x, up, s.z], clock * 1.8, 0.1, 1, c, { flash: 0.12 });
    else if (s.kind === 'rail') put(list, [s.x, up, s.z], [clock * 1.8, 0.25, 0], [0.24, 0.32, 2.1], c, { flash: 0.3 });
    else if (s.kind === 'bow') codbow(list, [s.x, up, s.z], clock * 1.8, 0.1, 1.3);
    else if (s.kind === 'rocket') put(list, [s.x, up, s.z], [clock * 1.8, 0.25, 0], [0.55, 0.62, 1.4], c, { flash: 0.12 });
    else if (s.kind === 'plate') platter(list, [s.x, up, s.z], clock * 1.8, 1, false);
    else if (s.kind === 'freeze') freezer(list, [s.x, up, s.z], clock * 1.8, 0.1, 1.5, 0);
    else if (s.kind === 'zap') { put(list, [s.x, up, s.z], [clock * 1.8, 0, 0], [0.62, 0.6, 0.95], [0.72, 0.76, 0.8], { plain: 0.6 }); put(list, [s.x, up, s.z], [clock * 1.8 + HALF_PI, 0, 0], [0.7, 0.22, 0.4], c, { flash: 0.4 }); }
    else if (s.kind === 'smg') { const a = clock * 1.8; put(list, [s.x, up, s.z], [a, 0, 0], [0.26, 0.34, 0.8], c, { flash: 0.15 }); put(list, [s.x - Math.sin(a) * 0.75, up + 0.05, s.z - Math.cos(a) * 0.75], [a, 0, 0], [0.17, 0.2, 0.75], [0.14, 0.15, 0.2], { plain: 1, flash: 0.08 }); }
    else if (s.kind === 'snipe') { const a = clock * 1.8; put(list, [s.x, up, s.z], [a, 0.15, 0], [0.2, 0.27, 2.5], c, { flash: 0.15 }); put(list, [s.x, up + 0.3, s.z], [a, 0.15, 0], [0.14, 0.15, 0.6], [0.15, 0.16, 0.2], { plain: 1 }); }
    else if (s.kind === 'musket') { const a = clock * 1.8, q = (d, u) => [s.x - Math.sin(a) * d, up + u, s.z - Math.cos(a) * d]; put(list, q(0, 0), [a, 0.08, 0], [0.2, 0.28, 2.2], c, { flash: 0.1 }); put(list, q(0.35, 0.13), [a, 0.08, 0], [0.09, 0.09, 1.9], [0.3, 0.31, 0.34], { plain: 1 }); put(list, q(1.5, 0.16), [a, 0.08, 0], [0.09, 0.11, 0.95], [0.88, 0.92, 0.96], { plain: 1, flash: 0.15 }); }
    else if (s.kind === 'salvo') for (let i = 0; i < 3; i++) { const a = clock * 1.4 + i * 2.094; put(list, [s.x + Math.cos(a) * 0.3, up + 0.1, s.z + Math.sin(a) * 0.3], [a, HALF_PI, 0], [0.34, 0.38, 1.1], i ? [0.36, 0.38, 0.34] : c, { plain: 1, flash: 0.15 }); } // three shells, nose up
    else if (s.kind === 'copter') { // a little one, going round
      const a = clock * 1.4; put(list, [s.x, up + 0.2, s.z], [a, 0, 0], [0.62, 0.72, 1.5], [0.44, 0.6, 0.35], { flash: 0.15 });
      for (const b of [0, HALF_PI]) put(list, [s.x, up + 0.85, s.z], [clock * 9 + b, 0, 0], [0.16, 0.05, 2.4], c, { flash: 0.3 });
    } else if (s.kind === 'saw') chainsaw(list, [s.x, up, s.z], clock * 1.8, 0.1, 1.25, clock * 2);
    else if (s.kind === 'ammo') { // a pouch, open, with rounds sticking out of it
      const a = s.x * 3 + s.z;
      put(list, [s.x, y + 0.2, s.z], [a, 0, 0], [0.5, 0.42, 0.62], c, { plain: -1 }); put(list, [s.x, y + 0.36, s.z], [a, 0.15, 0], [0.56, 0.14, 0.66], c.map((v) => v * 0.7), { plain: -1 });
      for (let i = 0; i < 5; i++) put(list, [s.x + Math.cos(a) * (i - 2) * 0.1, y + 0.5, s.z - Math.sin(a) * (i - 2) * 0.1], [a, HALF_PI, 0], [0.08, 0.09, 0.34], [0.92, 0.7, 0.28], { flash: 0.12 + 0.08 * Math.sin(clock * 4), wiggle: 0.2 });
    } else if (s.kind === 'mini') { const a = clock * 1.8; for (let i = 0; i < 5; i++) { const b = i * 1.257 + clock * 3, o = Math.cos(b) * 0.17; put(list, [s.x + Math.cos(a) * o, up + Math.sin(b) * 0.17, s.z - Math.sin(a) * o], [a, 0, 0], [0.13, 0.15, 1.6], c, { flash: 0.12 }); } }
    else if (s.kind === 'shell') for (const o of [0.13, -0.13]) put(list, [s.x + Math.cos(clock * 1.8) * o, up, s.z - Math.sin(clock * 1.8) * o], [clock * 1.8, 0.25, 0], [0.24, 0.28, 1.7], c, { flash: 0.12 });
    else for (let i = 0; i < 3; i++) { const a = clock * 2.4 + i * 2.094; put(list, [s.x + Math.cos(a) * 0.62, up, s.z + Math.sin(a) * 0.62], [Math.PI - a, 0, 0], [0.28, 0.4, 0.95], c, { wiggle: 0.6, phase: i, flash: 0.2 }); }
  }
  tumbling(list);
  glowing(list, glassy);
  for (const s of g.shots) {
    if (s.wait > 0 || quick(s)) continue; // those are drawn as pellets
    if (s.copter) { // from behind the gun, they leave its mouth and meet the line of sight further out
      if (aloftNow && inside()?.by === s.by) { // ours: a straight line from the mouth of the barrels, as they are on the screen, to where the crosshair was
        const v = Math.hypot(s.vx, s.vy, s.vz), way = [s.vx / v, s.vy / v, s.vz / v], head = Math.hypot(s.x - eye[0], s.y - eye[1], s.z - eye[2]) - DT * (1 - f) * v, tail = Math.max(MOUTH[2], head - 4);
        if (head < MOUTH[2] + 0.3) continue;
        const low = (-MOUTH[1] / MOUTH[2]) * (Math.tan(fov / 2) / Math.tan(touch ? 0.61 : 0.5)) * MOUTH[2], up = [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)], at = (d) => { const k = low * Math.max(0, 1 - (d - MOUTH[2]) / 34); return eye.map((q, i) => q + way[i] * d - up[i] * k); };
        const p = at(head), q = at(tail), d = p.map((n, i) => n - q[i]), l = Math.hypot(...d);
        gleam(list, glassy, p.map((n, i) => (n + q[i]) / 2), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / l), 0], l, ORANGE);
        continue;
      }
      if ((1 - s.life) * 115 < 4.2) continue; // or its tail would stick out behind the gun it came from
      tracer(list, glassy, s, f, aloftNow, dark);
      continue;
    }
    if (s.bolt) { const v = Math.hypot(s.vx, s.vy, s.vz), back = DT * (1 - f), at = [s.x - s.vx * back, s.y - s.vy * back, s.z - s.vz * back], turn = [Math.atan2(-s.vx, -s.vz), Math.asin(s.vy / v), 0]; put(list, at, turn, [0.075, 0.09, 1.1], [0.95, 0.62, 0.2], { plain: 0.3, flash: 0.12, wiggle: 0.5, speed: 40 }); continue; }
    if (s.plate) { platter(list, [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], clock * 17, 1, s.edge && Math.atan2(-s.vx, -s.vz)); continue; }
    const flat = Math.hypot(s.vx, s.vz);
    if (s.dart) { // a long thin streak, no longer than the way it has come
      const fifty = s.arm !== undefined, long = fifty ? 4 : Math.max(0.6, Math.min(9, (2 - s.life + DT * f) * DART)), v = Math.hypot(flat, s.vy), turn = [Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), 0];
      const at = (back) => [s.x, s.y, s.z].map((q, i) => q - [s.vx, s.vy, s.vz][i] * (DT * (1 - f) + back / v));
      put(list, at(long / 2), turn, fifty ? [0.05, 0.06, long] : dark ? [0.15, 0.17, long] : [0.1, 0.11, long], [1, 0.55, 0.06], { plain: -1, flash: dark ? 0.85 : 0.35 }); // white-hot at night
      put(glassy, at(long / 2), turn, fifty ? [0.12, 0.13, long] : dark ? [0.55, 0.6, long * 1.15] : [0.24, 0.26, long * 1.12], [1, 0.45, 0.02], { plain: -1, flash: aloftNow ? 1 : 0.14 });
      continue;
    }
    if (s.tank) { // a fat one, and what it leaves behind
      const at = [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], turn = [Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), clock * 9];
      put(list, at, turn, [0.6, 0.66, 1.7], [0.95, 0.72, 0.25], { plain: 1, flash: 0.35 });
      ember(glassy, at, turn[0], turn[1], 2.2);
      continue;
    }
    if (s.big) { // one very round cod, tumbling, with a lit one for a fuse
      const at = [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], turn = [Math.atan2(-s.vx, -s.vz), s.spin + clock * 3.2, 0];
      put(list, at, turn, [1.25, 1.35, 1.75], [0.24, 0.22, 0.26], { wiggle: 0.5, speed: 16, flash: 0.12 * (1 + Math.sin(clock * 22)) });
      put(list, [at[0], at[1] + 0.72, at[2]], [clock * 5, HALF_PI, 0], [0.18, 0.24, 0.62], [1, 0.5, 0.15], { flash: 0.7, wiggle: 1, speed: 30 });
      continue;
    }
    const done = !g.teams && !s.rocket && !s.mini && !s.mg && !s.smg && !s.spit ? finish(g.ents[s.by]) : null;
    if (s.rocket) { exhaust(glassy, s, f); flyingRocket(list, [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), s.spin + clock * 9, { tint: tint(s.by), skin: paint(s.by), ...(s.arm === undefined ? {} : { skin: null, ...NOSES[byCode(s.arm).head] }) }); continue; }
    put(list, [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], [Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), s.spin + clock * 14], s.rocket ? [0.5, 0.56, 1.15] : s.mini || s.mg ? AMMO.mini : s.smg ? AMMO.smg : s.spit ? AMMO.spit : AMMO.shot, s.spit ? [0.5, 0.85, 0.25] : done ? done[0] : tint(s.by), { skin: done ? null : paint(s.by), flash: s.rocket || s.spit ? done?.[1] ?? 0 : 0.3, wiggle: 0.8, phase: s.spin, speed: 40 });
    if (!s.rocket && !s.spit && !aloftNow) ember(glassy, [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), s.mg ? 1.5 : s.mini || s.smg ? 0.7 : 1);
  }
  while (holes.length && clock - holes[0].t > 1.8) holes.shift();
  for (const h of holes) { // a ring of red-hot ones, going dark
    const age = (clock - h.t) / 1.8, hot = Math.max(0, 1 - age * 1.3), [c, q] = [Math.cos(h.turn), -Math.sin(h.turn)], thin = Math.min(1, (1 - age) * 4);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.36 + 0.08 * Math.min(1, age * 8); put(list, [h.x + c * Math.cos(a) * r, h.y + Math.sin(a) * r, h.z + q * Math.cos(a) * r], [h.turn + HALF_PI, a + HALF_PI, 0], [0.17 * thin, 0.18 * thin, 0.34], [0.15 + 0.85 * hot, 0.1 + 0.42 * hot, 0.08], { plain: 1, flash: 0.35 * hot }); }
    if (age < 0.12) put(glassy, [h.x, h.y, h.z], [clock * 9, 0, 0], [1.1, 1.1, 1.1], [1, 0.62, 0.15], { plain: -1, flash: 0.4 });
  }
  for (const b of bits) {
    const k = Math.min(1, b.life * 3) * b.size * (b.swell ? 1 + b.swell * Math.max(0, 2.4 - b.life) * 0.5 : 1), [bw, bh] = b.shape ?? [0.34, 0.46];
    put(b.clear ? glassy : list, [b.x, b.y, b.z], b.still ? [b.spin, 0, 1.5] : [b.spin, b.spin * 0.7, 0], b.stick ? [k * bw, k * bh, k] : [k * bw, k * bh, k], b.tint, { plain: b.plain ?? 0, flash: b.flash ?? 0 });
  }
  const wet = [];
  if (gory) gore.draw(list, wet, g.ents.filter((e) => !e.dead && !e.off && (e !== cam || menu)).map((e) => ({ id: e.id, x: mix(e.px, e.x), y: mix(e.py, e.y) + middle(e), z: mix(e.pz, e.z), yaw: e.yaw, pitch: e.pitch * 0.5 + e.low * 0.3, vx: e.vx, vz: e.vz, size: shape(e.id) })), glassy);
  if (g.map.snow || g.map.snowy?.(eye[0], eye[2])) snowfall(wet, eye, clock);
  sprout(eye);
  loose.set(wet, false, eye);
  if (dark && g.map.front?.lights) drawLights(glassy, list, g, clock, calm);
  if (arena?.panes) shards(list, arena.panes, eye, g.map);
  glass.set(glassy);
  for (const b of beams) { // a line of glowing cod, nose to tail
    const t = (clock - b.t) / 0.6;
    if (t >= 1) continue;
    const d = [b.tx - b.x, b.ty - b.y, b.tz - b.z], len = Math.hypot(...d), n = Math.min(80, Math.ceil(len / 1.1));
    const turn = [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), clock * 9], thin = 1 - t, fat = b.deep ? 2.3 : 1;
    // Starts beside the gun, not in the shooter's eye.
    const ox = Math.cos(turn[0]) * 0.28, oz = -Math.sin(turn[0]) * 0.28;
    for (let i = 0; i < n; i++) { const k = (i + 0.7) / n, o = 1 - k; put(list, [b.x + d[0] * k + ox * o, b.y + d[1] * k - 0.24 * o, b.z + d[2] * k + oz * o], turn, [0.13 * thin * fat, 0.17 * thin * fat, 1.25], b.deep ? DEEPLY : [0.45, 0.95, 1], { flash: (b.deep ? 0.45 : 1.1) * thin, wiggle: 0.5, phase: i, speed: 30 }); }
  }
  for (const [id, zap] of zaps) { // waves of small cod, from the oven to whoever is in it
    if (clock - zap.t > 0.14) { zaps.delete(id); continue; }
    const by = g.ents[id], to = g.ents[zap.to], d0 = heading(id === seat ? input.yaw : by.yaw, id === seat ? input.pitch : by.pitch), own = id === cam.id && !menu;
    const from = [mix(by.px, by.x) + d0[0] * 0.8 + Math.cos(by.yaw) * (own ? 0.24 : 0.42), mix(by.py, by.y) + (own ? 0.98 : 0.75), mix(by.pz, by.z) + d0[2] * 0.8 - Math.sin(by.yaw) * (own ? 0.24 : 0.42)];
    const end = to ? [mix(to.px, to.x), mix(to.py, to.y) + middle(to), mix(to.pz, to.z)] : from.map((v, i) => v + d0[i] * OVEN), d = end.map((v, i) => v - from[i]), len = Math.hypot(...d) || 1, n = Math.ceil(len * 2.2);
    const side = [d[2] / len, 0, -d[0] / len];
    for (const s of [1, -1]) for (let i = 1; i < n; i++) { const k = i / n, w = Math.sin(k * len * 2.6 - clock * 26) * 0.26 * s * Math.min(1, k * 4); put(list, from.map((v, j) => v + d[j] * k + side[j] * w + (j === 1 ? Math.cos(k * len * 2.6 - clock * 26) * 0.08 : 0)), [Math.atan2(-d[0], -d[2]) + s * 0.5 * Math.cos(k * len * 2.6 - clock * 26), Math.asin(d[1] / len), 0], [0.08, 0.1, 0.36], i % 2 ? (zap.cold ? [0.95, 1, 1] : [1, 0.86, 0.35]) : zap.cold ? [0.5, 0.85, 1] : [1, 0.55, 0.2], { flash: 0.45, wiggle: 0.6, phase: i, speed: 30 }); }
  }
  for (const p of pellets) { // small cod, going very fast
    const d = p.to.map((v, i) => v - p.from[i]), len = Math.hypot(...d) || 1, k = Math.min(1, ((clock - p.t + (p.fast ? 0.008 : 0.02)) * (p.v ?? (p.fast ? BULLET : 95))) / len);
    if (!p.unseen) put(list, p.from.map((v, i) => v + d[i] * k), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), 0], p.long ?? (p.fast ? [0.11, 0.14, 2.2] : AMMO.pellet), tint(p.by), { skin: paint(p.by), flash: p.fast ? 0.7 : 0.3, wiggle: 0.6, speed: 40 });
    if (!p.unseen) ember(glassy, p.from.map((v, i) => v + d[i] * k), Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), p.fast ? 2.4 : p.v ? 1.5 : 0.7);
    if (k === 1) { p.done = true; if (sunk(...p.to)) spout(p.to[0], p.to[2]); else if (Math.random() < 0.5) burst(...p.to, 1, 2, tint(p.by)); }
  }
  for (let i = pellets.length; i--;) if (pellets[i].done) pellets.splice(i, 1);
  while (beams.length && clock - beams[0].t > 0.6) beams.shift();
  for (const p of fried) {
    const gone = Math.min(1, Math.max(0, (12 - clock + p.t) * 2)), size = shape(p.id, gone * 1.08), at = [p.x, p.y, p.z], turn = [p.yaw + (p.side > 0 ? 0 : Math.PI), 0, p.roll];
    put(list, at, turn, size.map((v, i) => v * (i ? 0.95 : 1.12)), [0.9, 0.6, 0.24], { cut: 24, phase: p.id });
    put(list, at, turn, size.map((v, i) => v * (i < 2 ? 0.93 : 0.88)), [1, 0.97, 0.9], { cut: 25, phase: p.id });
  }
  for (const p of g.map.pads) drawPad(list, p, groundAt(g.map, p.x, p.z), clock, clock - (sprung.get(p) ?? -9));
  for (const p of pinned) {
    const t = Math.min(1, (clock - p.t) / 0.12), gone = Math.min(1, Math.max(0, (12 - clock + p.t) * 2));
    const at = p.from.map((v, i) => v + (p.at[i] - v) * t);
    const shake = Math.max(0, 1 - (clock - p.t) * 1.6);
    const weeded = suited(g, g.ents[p.id]), turn = [p.yaw, -p.hang * t, 0];
    if (weeded) shroud(list, at, turn, shape(p.id, gone)[2], [-0.42, 0.34], 0, p.id, weeds); else outfit(list, p.id, at, turn, shape(p.id, gone), { bare: gory });
    put(list, at, turn, shape(p.id, gone), weeded ? weeds.suit : tint(p.id), { skin: weeded ? null : paint(p.id), wiggle: shake * 1.6, speed: 34, row: p.row, wounds: gory ? (gore.level ? 0.75 : 0.3) : 0 });
    if (gory) for (let i = 0; i < 18; i++) { // and ragged round it, on both sides, with blood down the spike
      const a = i * 2.4, face = i % 2 ? 1 : -1, r = 0.11 + (i % 3) * 0.035, [u, v] = [Math.cos(a) * r, Math.sin(a) * r], deep = face * (0.2 + 0.05 * (i % 4)) * gone;
      put(list, [at[0] - p.dir[2] * u + p.dir[0] * deep, at[1] + v, at[2] + p.dir[0] * u + p.dir[2] * deep], [Math.atan2(-p.dir[0], -p.dir[2]) + Math.cos(a) * 0.8, Math.sin(a) * 0.9, a], [0.06, 0.08, 0.2].map((q) => q * gone), i % 4 ? [0.62, 0.04, 0.05] : [0.86, 0.3, 0.28], { plain: 1, wiggle: shake, speed: 30 });
    }
    // The spike: a long thin cod, right through the middle.
    put(list, at.map((v, i) => v - p.dir[i] * 0.45), [Math.atan2(-p.dir[0], -p.dir[2]), Math.asin(Math.max(-1, Math.min(1, p.dir[1]))), 0], [0.12 * gone, 0.16 * gone, 1.9 * gone], [0.95, 0.62, 0.2], { flash: 0.06 + shake * 0.4, wiggle: shake, speed: 40 });
  }
  while (quills.length && (quills.length > 24 || clock - quills[0].t > 40)) quills.shift();
  for (const q of quills) put(list, q.at.map((v, i) => v - q.d[i] * 0.4), [Math.atan2(-q.d[0], -q.d[2]), Math.asin(Math.max(-1, Math.min(1, q.d[1]))), 0], [0.07, 0.085, 1], [0.95, 0.62, 0.2], { plain: 0.3, wiggle: Math.max(0, 1 - (clock - q.t) * 1.5) * 1.4, speed: 44 });
  for (const k of g.map.kegs) if (k.hp > 0) barrel(list, k);
  for (const s of g.golds) { // health: a fat golden cod standing on its tail, so that nobody takes it for a player
    const y = floorAt(g.map, s.x, s.z, s.y);
    put(list, [s.x, y + 0.06, s.z], lie(...slopeAt(g.map, s.x, s.z), 0.8), [1.2, 0.12, 1.8], [1, 0.76, 0.1].map((v) => v * (s.wait ? 0.35 : 0.9)), { plain: 1 });
    if (!s.wait) put(list, [s.x, y + 1.15 + Math.sin(clock * 2.4 + s.x) * 0.1, s.z], [clock * 1.8, HALF_PI, 0], [0.62, 0.72, 1.5], [1, 0.72, 0.05], { wiggle: 0.25, speed: 5, flash: 0.06 + 0.06 * Math.sin(clock * 6) });
  }
  for (const n of g.nades) { // blinking faster as the fuse runs down
    const left = Math.max(0, n.fuse), blink = Math.sin((FUSE - left) * (9 + (FUSE - left) * 16)) > 0.3;
    if (n.kind === CODOTOV) { bottle(list, [n.x, n.y, n.z], [n.id + clock * 2, clock * 7], clock, 1.1); continue; }
    if (n.kind === CLINGER) { spiny(list, [n.x, n.y, n.z], clock, undefined, 1.2); continue; }
    if (NADES[n.kind]?.stick) { block(list, [n.x, n.y, n.z], clock * 5, clock); continue; }
    put(list, [n.x, n.y, n.z], [n.id + clock * 7, clock * 5, 0], [0.4, 0.44, 0.5], n.kind === undefined ? [0.56, 0.82, 0.42] : rgb(POUCH[n.kind]), { flash: blink ? 0.6 : 0 });
  }
  if (lit2.size > 300) lit2.clear();
  for (const n of g.mines) { const since = lit2.get(n.id) ?? (lit2.set(n.id, clock), clock); n.stuck = n.kind === CLINGER ? since : undefined; }
  for (const n of g.mines) drawMine(list, n, { hop: n.hop ? (hops.get(n.id) ?? (hops.set(n.id, clock), clock), Math.min(1.1, (clock - hops.get(n.id)) * 3)) : 0, ours: n.by === seat || (!!g.ents[n.by] && allies(g, g.ents[n.by], self())), time: clock, left: n.stuck === undefined ? 2 : 2 - (clock - n.stuck) });
  const haze = [], smoke = [], going = waning.map(() => []); // what one can see through: half, hardly, and less and less
  let gone = 0;
  if (g.fires.length) alight(list);
  for (const c of g.clouds) { // a crowd of fat grey ones, turning slowly. In phosphorus they glow, thinly, and white sparks jump out
    if (c.kind === CODOTOV) { flames(list, c); continue; }
    const [r, left] = cloudLook(c, g.t), hot = c.kind === PHOSPHOR, dust = c.kind === DUST, soot = c.kind === SOOT ? 0.42 : 1, n = hot ? 22 : dust ? 15 : soot < 1 ? 20 : 46, slow = calm ? 0 : clock, lane = gone % waning.length; // it fades as it drifts up. With more than four at it at once, some go together
    if (left < 1) { const much = (hot || soot < 1 ? mist.solid : dust ? 1 : fume.solid) * left * (2 - left); waning[lane].solid = gone < waning.length ? much : Math.min(waning[lane].solid, much); gone++; }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, a = i * 2.4 + slow * (i % 2 ? 0.08 : -0.06), out = Math.sqrt(1 - (1 - u) ** 2) * r * (0.72 + 0.2 * Math.sin(slow * 0.5 + i)), up = (1 - u) * r * 0.8, grey = (0.5 + ((i * 7) % 10) * 0.028) * soot, big = r * (hot ? 0.62 : dust ? 0.66 : 0.56);
      put(left < 1 ? going[lane] : hot || soot < 1 ? haze : dust ? list : smoke, [c.x + Math.cos(a) * out, c.y + 0.35 + up + (1 - left) * 1.5, c.z + Math.sin(a) * out], [a + 1.2, 0.2 * Math.sin(i), 0], [big, big * 0.95, big * 1.7], hot ? [0.95, 0.94, 0.86] : dust ? [grey * 0.86, grey * 0.79, grey * 0.7] : [grey, grey * 1.02, grey * 1.05], { plain: 1, wiggle: 0.12, speed: 1.2, phase: i, flash: hot ? (dark ? 0.045 : 0.18) : 0 });
    }
    if (hot && !calm && Math.random() < 0.6) { const a = Math.random() * TAU, u = Math.random() * r; bits.push({ x: c.x + Math.cos(a) * u, y: c.y + 0.4, z: c.z + Math.sin(a) * u, vx: Math.cos(a) * 2, vy: 3 + Math.random() * 4, vz: Math.sin(a) * 2, spin: a, life: 0.8, tint: [1, 0.97, 0.8], size: 0.22, flash: 0.4 }); }
  }
  while (plumes.length && clock - plumes[0].t > BURNS + CLIMB) plumes.shift();
  const wisps = thinning.map(() => []);
  for (const p of plumes) for (const q of puffs(p, clock, touch || lookOf() < 2 ? 70 : 150)) put(q.up > 0.86 ? wisps[1] : q.up > 0.68 ? wisps[0] : smoke, q.at, q.turn, q.size, [q.grey, q.grey, q.grey * 1.05], { plain: Math.min(1, Math.max(0.05, (Math.hypot(...q.at.map((v, i) => v - lens[i])) - 3) / 8)), wiggle: 0.2, speed: 2, phase: q.i }); // from close by one can see what it is
  thinning.forEach((b, i) => b.set(wisps[i]));
  const lines2 = []; // seen through nearly altogether
  if (!menu && (six(g) || g.rules.kits === 2)) for (const e of g.ents) if (carries(g, e) && !e.dead && !e.off && !e.boat && gunOf(e)?.laser) { // a thin red one from under the barrel to wherever it points, and a spark there
    const at = e === self() && !fly ? [e.x, e.y, e.z, input.yaw, input.pitch] : [mix(e.px, e.x), mix(e.py, e.y), mix(e.pz, e.z), e.yaw, e.pitch], d = heading(at[3], at[4]), from = [at[0] + d[0] * 0.9 - d[2] * 0.3, at[1] + 0.85, at[2] + d[2] * 0.9 + d[0] * 0.3], top = at[1] + 1.15, far = rayWorld(g.map, at[0], top, at[2], ...d, 60), to = [at[0] + d[0] * far, top + d[1] * far, at[2] + d[2] * far];
    let end = to; for (const o of g.ents) if (o !== e && !o.dead && !o.off && allies(g, o, e) === false) { const k = (o.x - at[0]) * d[0] + (o.y + 0.9 - top) * d[1] + (o.z - at[2]) * d[2]; if (k > 0 && k < far && Math.hypot(at[0] + d[0] * k - o.x, top + d[1] * k - o.y - 0.9, at[2] + d[2] * k - o.z) < 0.55) end = [at[0] + d[0] * (k - 0.4), top + d[1] * (k - 0.4), at[2] + d[2] * (k - 0.4)]; }
    const v = end.map((q, i) => q - from[i]), l = Math.hypot(...v);
    if (l > 0.5) put(lines2, from.map((q, i) => q + v[i] / 2), [Math.atan2(-v[0], -v[2]), Math.asin(v[1] / l), 0], [0.012, 0.014, l], dark ? [0.3, 0.03, 0.024] : [1, 0.1, 0.08], { plain: 1, flash: 0.22 });
    put(list, end, [clock * 3, 0, 0], [0.09, 0.1, 0.1], [1, 0.12, 0.08], { plain: 1, flash: 0.6 });
  }
  faint.set(lines2);
  mist.set(haze);
  fume.set(smoke);
  waning.forEach((b, i) => b.set(going[i]));
  if (scars.changed()) { const on = []; for (const [at, pose, size, tint, kind] of scars.list()) put(on, at, pose, size, tint, { plain: kind === 'cut' || kind === 'melt' ? 1 : 0.96, flash: kind === 'melt' ? 0.35 : 0 }); marked.set(on); }
  const spot = g.salvo ?? (pointing && !menu ? offPlan(g, side(), ...mark2) : null);
  if (spot && !menu) { // a ring of red cod round where they will land, and a tall one in the middle
    const slow = calm ? 0 : clock * 0.5, beat = calm ? 0.25 : 0.25 + 0.15 * Math.sin(clock * 4);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU + slow, [px, pz] = [spot.x + Math.cos(a) * WIDE, spot.z + Math.sin(a) * WIDE]; if (Math.abs(px) < g.map.size && Math.abs(pz) < g.map.size) put(list, [px, topAt(g.map, px, pz) + 0.14, pz], [Math.PI - a, 0, 0], [0.4, 0.5, 1.7], [1, 0.22, 0.14], { flash: beat, wiggle: 0.3, phase: k, speed: 5 }); }
    const high = topAt(g.map, spot.x, spot.z);
    put(list, [spot.x, high + 6, spot.z], [clock, HALF_PI, 0], [0.4, 0.5, 11], [1, 0.25, 0.15], { flash: 0.35 });
    if (g.salvo) for (let i = 0; i < BARRAGE; i++) { // the shells
      const q = shellOf(g.salvo.seed, i), due = q.t - q.lag - (g.t - g.salvo.from), [x, z] = [g.salvo.x + q.x, g.salvo.z + q.z];
      if (due <= 0 || due > FALL || Math.abs(x) > g.map.size || Math.abs(z) > g.map.size) continue;
      const low = topAt(g.map, x, z), at = falling(g.salvo.seed, due, x, low, z), next = falling(g.salvo.seed, due - 0.1, x, low, z), d = next.map((v, j) => v - at[j]), len = Math.hypot(...d);
      const turn = [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), clock * 6];
      put(list, at, turn, [0.95, 1.05, 2.8], [0.3, 0.32, 0.28], { plain: 1 });
      for (let j = 1; j < 4; j++) put(list, falling(g.salvo.seed, due + j * 0.045, x, low, z), turn, [0.6 - j * 0.12, 0.7 - j * 0.13, 1.9], [1, 0.75 - j * 0.12, 0.3], { plain: 1, flash: 0.4, wiggle: 1, speed: 30 });
    }
  }
  lens = eye;
  if (six(g) && !fly) { const b = self().boat ? 1 + g.ops.phase : 0; if (b !== seatedIn) { seatedIn = b; const h = b && heli(g); if (h) Object.assign(input, { yaw: facing(h, self().boat), pitch: -0.12 }); } } // sat down: facing out
  if (six(g) && !menu) { // the black copter, bringing them or fetching them
    lifting = g.ops.left > lifting || lifting - g.ops.left > 1.2 ? g.ops.left : Math.max(g.ops.left - 0.5, lifting + (g.ops.left - lifting) * 0.06);
    const h = heli(g, lifting);
    if (h) fineCopter(list, glassy, chassis([h.x, h.y, h.z], [0, 0], h.yaw), h.tip * 0.5, { own: BLACK, blades: clock * (calm ? 3 : 23), calm, black: true });
  }
  if (g.road) byRoad(list);
  for (const t of g.tanks) if (runs(t)) { tank(list, t, mix, aloftNow); pits(list, t); if (t.fuse > g.t && t.hp > 0) ticking(list, t); }
  if (g.map.front?.air && front(g)) {
    for (const e of g.ents) if (e.chute && !e.dead && !e.off) { const x = mix(e.px, e.x), y = mix(e.py, e.y), z = mix(e.pz, e.z); if (e !== self() && !e.bot && y < topAt(g.map, x, z) + 0.6) e.chute = 0; else drawChute(list, [x, y, z], e.id, clock, calm, e === self() && !fly, dark); }
    if (!menu) drawPlanes(list, g, clock, 30 + liftOf(g.map));
  }
  for (const c of fleet(g)) drawCraft(list, c, calm ? 0 : clock, closeUp(c.x, c.y, c.z));
  for (const c of barges(g)) { drawCraft(list, c, calm ? 0 : clock, closeUp(c.x, c.y, c.z)); if (c.tank >= 0) { rolled.delete(c.tank); tank(list, { ...g.tanks[c.tank], hp: 99, x: c.x, y: c.y + 0.2, z: c.z + 1.3, by: -1, gun: -1, hull: Math.PI }, mix, aloftNow); } } // and what is in them
  if (front(g) && !menu) for (const b of inbound(g, pounded)) { // from the ships
    if (b.left > 0) { drawSalvo(list, b, clock); continue; }
    pounded = b.t;
    if (g.t - b.t > 1) continue; // we weren't here for that one
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, u = 1 + Math.random() * 5; bits.push({ x: b.x, y: b.y, z: b.z, vx: Math.cos(a) * u, vy: 4 + Math.random() * 7, vz: Math.sin(a) * u - 1, spin: a, life: 1 + Math.random(), tint: b.hard ? [0.62, 0.6, 0.56] : i % 2 ? [0.4, 0.32, 0.22] : [0.36, 0.44, 0.24], size: 0.5, lift: b.hard ? 0 : 3 }); }
    const off = Math.hypot(b.x - self().x, b.z - self().z);
    if (mode === 'play') { sound.blast(Math.max(0.16, (1 - off / 130) ** 1.4 || 0), true); if (off < 26 && !calm) { canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake'); } }
  }
  if (front(g) && mode === 'play') gunsOf(g).forEach(([x, z], s) => { const since = fired(g, s); if (since < 0.5 && !(boomed[s] < 0.5)) { const off = Math.hypot(x - self().x, z - self().z); setTimeout(() => sound.naval(Math.max(0.12, 1 - off / 330)), off * 1.6); } boomed[s] = since; }); // the sound comes after the flash
  for (const s of coming(g, 1)) {
    drawShell(list, s, s.t - g.t, topAt(g.map, s.x, s.z), clock);
    if (heard !== s.n && mode === 'play') { heard = s.n; const near = Math.max(0, 1 - Math.hypot(s.x - self().x, s.z - self().z) / 60); if (near > 0) sound.whistle(near, s.t - g.t); }
  }
  const ours = inside();
  for (const up of g.copters) if (up !== ours) { // a fat green cod with a tail, four thin ones for blades, two to land on, and one with a gun under its chin
    const { x, y, z, yaw: face, lean: still } = copterNow(g, up), rolled = Math.max(0, 1 - (clock - (jinks.get(up.by) ?? -9)) / 0.9), lean = still + Math.sin(rolled * Math.PI) * 0.9, spat = spatOf(up.by), [cf, sf] = [Math.cos(face), Math.sin(face)], at = (right, up, ahead) => [x + cf * right - sf * ahead, y + up, z - sf * right - cf * ahead], spin = clock * (calm ? 3 : 23);
    const own = g.teams ? TEAMS[g.ents[up.by].team].tints[0] : [0.36, 0.5, 0.3];
    if (lookOf() > 0) fineCopter(list, glassy, chassis([x, y, z], [0, 0], face), lean, { own, blades: spin, calm });
    else {
    put(list, at(0, 0, 0), [face, -0.08, lean], [2, 2.3, 4.6], own, { wiggle: 0.12, speed: 5 });
    put(list, at(0, 0.35, -2.9), [face, 0.1, 0], [0.5, 0.7, 2.6], own.map((v) => v * 0.8), { wiggle: 0.1 });
    put(list, at(0, 1.5, 0), [face, HALF_PI, 0], [0.24, 0.24, 0.9], [0.2, 0.2, 0.24], { plain: 1 });
    for (let i = 0; i < 4; i++) { const a = spin + i * HALF_PI; put(list, [x - Math.sin(a) * 2.1, y + 1.9, z - Math.cos(a) * 2.1], [a, 0.04, 0], [0.5, 0.1, 4.1], i % 2 ? [0.85, 0.86, 0.9] : [0.95, 0.76, 0.3], { plain: 0.6 }); }
    for (let i = 0; i < 3; i++) put(list, at(0.35, 0.6, -4.1), [face, spin * 1.4 + i * 2.1, 0], [0.12, 0.2, 1.1], [0.85, 0.86, 0.9], { plain: 1 });
    for (const s of [-1, 1]) put(list, at(s * 0.85, -1.45, 0.1), [face, 0, 0], [0.2, 0.24, 3], [0.2, 0.22, 0.26], { plain: 1 });
    }
    const aim = clock - spat.t < 1.5 ? [spat.yaw, spat.pitch] : [face, -0.35], way = heading(...aim), hot = clock - spat.t < 0.14, side = [Math.cos(aim[0]), 0, -Math.sin(aim[0])]; // its gun turns to where it fires, from where the shots come
    put(list, [x, y - 1.45, z], [aim[0], 0, 0], [0.55, 0.6, 0.8], own.map((v) => v * 0.6), { plain: 1 });
    for (let i = 0; i < 6; i++) { const a = clock * (hot ? 26 : 3) + i * TAU / 6, u = Math.cos(a) * 0.12, v = Math.sin(a) * 0.12; put(list, [x + way[0] * 0.85 + side[0] * u, y - 1.6 + way[1] * 0.85 + v, z + way[2] * 0.85 + side[2] * u], [...aim, 0], [0.12, 0.13, 1.5], [0.56, 0.66, 0.78], { plain: 1 }); }
    if (hot) put(list, [x + way[0] * 1.9, y - 1.6 + way[1] * 1.9, z + way[2] * 1.9], [...aim, clock * 40], [0.3, 0.34, 0.9], [1, 0.7, 0.25], { plain: 1, flash: 0.35 });
  }
  if (g.bomb) {
    const b = g.bomb, [bx, by, bz] = [b.x, b.y, b.z], left = b.planted >= 0 ? b.fuse / BOMB : 1;
    const blink = Math.sin(clock * (4 + (1 - left) * 34)) > 0;
    if (!b.over || b.planted < 0) sitesOf(g.map, 1 - b.attack).forEach(([x, z], i) => { // a ring of cod to stand in, and its letter
      const c = b.planted === i ? [1, 0.35, 0.28] : [1, 0.82, 0.25], y0 = groundAt(g.map, x, z);
      for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU + clock * 0.25, [px, pz] = [x + Math.cos(a) * SITE, z + Math.sin(a) * SITE]; put(list, [px, groundAt(g.map, px, pz) + 0.09, pz], [Math.PI - a, 0, 1.45], [0.3, 0.46, 1.15], c, { flash: 0.18, wiggle: 0.3, phase: k, speed: 6 }); }
      const low = g.map.levels || g.map.inside;
      writeLetter(list, 'AB'[i], [x, y0 + (low ? 1.9 : 4.4) + Math.sin(clock * 1.7 + i) * 0.12, z], yaw, low ? 0.5 : 0.85, c, 0.28);
    });
    const held = g.ents[b.by];
    if (!b.idle && !(held === cam && !menu) && !(b.over && b.planted >= 0) && !(held?.dead)) { // a very round black cod with a lit one on top
      const at = held ? [mix(held.px, held.x), mix(held.py, held.y) + 1.75, mix(held.pz, held.z)] : [bx, by + 0.42, bz], turn = held ? held.yaw : 0.6;
      put(list, at, [turn, 0, 0], [0.82, 0.86, 1.15], [0.2, 0.2, 0.25], { flash: blink && b.planted >= 0 ? 0.25 : 0 });
      put(list, [at[0], at[1] + 0.55, at[2]], [turn, HALF_PI * 0.9, 0], [0.13, 0.17, 0.5], blink ? [1, 0.25, 0.15] : [1, 0.75, 0.2], { flash: blink ? 0.6 : 0.1, wiggle: 1, speed: 20 });
      if (!held) put(list, [at[0], at[1] + 5, at[2]], [clock, HALF_PI, 0], [0.16, 0.2, 5], [1, 0.3, 0.2], { flash: 0.4 });
    }
  }
  g.sectors.forEach((s, i) => { if (!openNow(g, i)) return; // a ring to be in, a mast in the middle, and on it a cod in the colour of whoever is winning it, higher the surer it is
    const R = ringOf(g.map), n = Math.round(R * 3.2), c = s.own < 0 ? [0.93, 0.9, 0.82] : TEAMS[s.own].tints[0], way = s.lean && s.lead >= 0 ? TEAMS[s.lead].tints[0] : [0.93, 0.9, 0.82], up = 1.2 + s.lean * 4.2;
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU + (calm ? 0 : clock * 0.12), px = s.x + Math.cos(a) * R, pz = s.z + Math.sin(a) * R; put(list, [px, groundAt(g.map, px, pz) + 0.09, pz], [Math.PI - a, 0, 1.45], [0.32, 0.5, 1.25], c, { flash: 0.15, wiggle: 0.3, phase: k, speed: 6 }); }
    put(list, [s.x, s.y + 3.2, s.z], [0, HALF_PI, 0], [0.22, 0.26, 6.6], [0.85, 0.86, 0.9], { plain: 0.6 });
    put(list, [s.x + 1.1, s.y + up, s.z], [-HALF_PI, 0, 0], [0.4, 1.7, 2.4], way, { wiggle: 0.7, speed: 5, phase: i, flash: 0.12 });
  });
  if (g.shoal && !menu) {
    const s = g.shoal, fish = (of, at, yaw, k, i) => put(list, [at[0], at[1] + 0.62 + (calm ? 0 : Math.sin(clock * 5 + i) * 0.06), at[2]], [yaw + (calm ? 0 : Math.sin(clock * 7 - i * 0.9) * 0.12), 0, k ? 0 : 0.9], shape(of, 0.56), tint(of), { skin: paint(of), wiggle: 0.5, speed: 11, phase: i });
    for (const e of g.ents) if (!e.off && !e.dead) { const ids = schoolOf(g, e); if (ids.length) trail(g, e).forEach((p, i) => fish(ids[i], p, p[3], 1, i)); }
    for (const f of s.loose) fish(f.of, [f.x, f.y - 0.35, f.z], f.id * 1.7 + (calm ? 0 : Math.sin(clock * 3 + f.id) * 0.5), 0, f.id);
    if (s.until > 0) { const n = 16; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + (calm ? 0 : clock * 0.3), px = s.x + Math.cos(a) * RING, pz = s.z + Math.sin(a) * RING; put(list, [px, groundAt(g.map, px, pz) + 0.12, pz], [Math.PI - a, 0, 1.45], [0.3, 0.46, 1.2], [1, 0.82, 0.3], { flash: 0.3, wiggle: 0.4, phase: k, speed: 7 }); } for (let k = 0; k < 7; k++) { const u = (clock * (calm ? 0.1 : 0.4) + k / 7) % 1, a = k * 2.4 + u * 3; put(list, [s.x + Math.cos(a) * RING * 0.55, s.y + 0.4 + u * 5, s.z + Math.sin(a) * RING * 0.55], [a, 0.9, 0], [0.16, 0.24, 0.7], [1, 0.86, 0.4], { flash: 0.5 * (1 - u), wiggle: 0.5 }); } }
  }
  if (g.murk && !menu) ripple(eye);
  if (g.food && !menu) for (const b of g.food.bits) put(list, [b.x, b.y + 0.3 + (calm ? 0 : Math.sin(clock * 3 + b.id) * 0.06), b.z], [b.id * 1.9 + (calm ? 0 : clock * 0.7), 0.4, 0.5], [0.42, 0.46, 0.66], gory ? [0.9, 0.36, 0.34] : tint(b.of), { flash: 0.12, plain: 0.9 }); // dinner
  if (g.rally && !menu) roadside(list);
  if (g.haul && !menu) {
    for (const team of [0, 1]) for (const [x, z] of depotsOf(g.map, team)) { // each team's depots: a ring of cod to drive into, and a tall one at each end of a diagonal
      const c = TEAMS[team].tints[0], n = touch ? 14 : 20;
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU, px = x + Math.cos(a) * DROP, pz = z + Math.sin(a) * DROP; put(list, [px, groundAt(g.map, px, pz) + 0.1, pz], [Math.PI - a, 0, 1.45], [0.34, 0.55, 2], c, { flash: 0.2, wiggle: 0.3, phase: k, speed: 6 }); }
      const y = groundAt(g.map, x, z); put(list, [x, y + 5 + (calm ? 0 : Math.sin(clock * 1.5) * 0.2), z], [calm ? 0 : clock * 0.6, 0, 0], [0.7, 1.1, 2.4], c, { flash: 0.25, wiggle: 0.4, speed: 5 });
    }
    for (const s of g.haul.loads) if (s.on < 0) {
      const up = crateFalls(g, s), lit = s.by < 0 || !s.work ? [1, 0.82, 0.3] : TEAMS[s.by].tints[0], n = 16, full = Math.round((s.work / LOADING) * n), sway = calm ? 0 : Math.sin(clock * 0.9) * up * 0.5;
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU, px = s.x + Math.cos(a) * 3.4, pz = s.z + Math.sin(a) * 3.4; put(list, [px, groundAt(g.map, px, pz) + 0.09, pz], [Math.PI - a, 0, 1.45], [0.26, 0.42, 1.3], k < full ? lit : [0.9, 0.86, 0.72], { flash: k < full ? 0.35 : 0.08, wiggle: 0.3, phase: k, speed: 6 }); }
      if (!up && g.t < s.due) continue;
      crate(list, [s.x + sway, s.y + up * 46, s.z], [0.5, 0, 0], s.worth > 1 ? 1.25 : 1, s.worth > 1);
      if (up) drawChute(list, [s.x + sway, s.y + up * 46 + 0.6, s.z], 2, clock, calm, false, dark);
    }
  }
  if (g.stash?.n && g.stash.due < Infinity && !menu) { // a canister of caviar: down on a parachute, then lying in a ring of cod in the colour of whoever is at it
    const s = g.stash, up = dropFalls(g), c = s.by < 0 || !s.work ? [1, 0.82, 0.3] : TEAMS[s.by].tints[0], n = Math.round(REACH * 4), lit = Math.round((s.work / OPENING) * n), y0 = s.y + up * 46, sway = calm ? 0 : Math.sin(clock * 0.9) * up * 0.5;
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, px = s.x + Math.cos(a) * REACH, pz = s.z + Math.sin(a) * REACH; put(list, [px, groundAt(g.map, px, pz) + 0.09, pz], [Math.PI - a, 0, 1.45], [0.26, 0.42, 1.3], k < lit ? c : [0.9, 0.86, 0.72], { flash: k < lit ? 0.35 : 0.08, wiggle: 0.3, phase: k, speed: 6 }); }
    if (up || g.t >= s.due) {
      const at = [s.x + sway, y0 + 0.5, s.z];
      put(list, at, [0.5, 0, 0], [0.95, 1.02, 1.7], [0.3, 0.36, 0.25], { plain: 0.3 }); // the canister, lying down
      for (const q of [-0.45, 0.45]) put(list, [at[0] - Math.sin(0.5) * q, at[1], at[2] - Math.cos(0.5) * q], [0.5 + HALF_PI, 0, 0], [0.3, 1.1, 1.08], [0.92, 0.75, 0.3], { plain: 0.8 });
      if (up) drawChute(list, [at[0], at[1] - 0.2, at[2]], 2, clock, calm, false, dark);
      else for (let i = 0; i < 9; i++) { const k = (clock * (calm ? 0.1 : 0.35) + i / 9) % 1, r = 0.25 + k * 1.1; put(list, [s.x + Math.sin(i * 2 + clock * 0.4) * k * 0.9, y0 + 1.1 + k * 9, s.z + Math.cos(i * 3 + clock * 0.3) * k * 0.9], [i + clock * 0.3, 0.3, 0], [r, r, r * 1.6], [1, 0.62 + k * 0.2, 0.24 + k * 0.3], { plain: 1, wiggle: 0.2, flash: 0.5 * (1 - k * 0.7) }); } // orange smoke, to find it by
    }
  }
  for (const f of g.flags) { // each team's cod: huge, with a tall thin one to find it by
    const c = TEAMS[f.team].tints[0], [bx, bz] = f.home, by = groundAt(g.map, bx, bz), held = g.ents[f.by];
    put(list, [bx, by + 0.08, bz], lie(...slopeAt(g.map, bx, bz), 0.8), [2.6, 0.14, 4], c.map((v) => v * (f.out ? 0.35 : 0.8)), { plain: 1 });
    if (held?.id === seat && !menu) continue; // it is on your back
    const at = held ? [mix(held.px, held.x), mix(held.py, held.y) + 2.1, mix(held.pz, held.z)] : [f.x, f.y + 1.5, f.z];
    put(list, at, held ? [held.yaw, 0.5, 0] : [clock * 1.2, f.out ? 0 : 0.35, f.out ? 1.3 : 0], [0.95, 1.25, 2.7], c, { wiggle: held ? 1 : 0.35, speed: held ? 16 : 5, flash: 0.14 });
    put(list, [at[0], at[1] + 6.2, at[2]], [clock, HALF_PI, 0], [0.24, 0.3, 8], c, { flash: 0.5, wiggle: 0.12, speed: 5 });
  }
  while (blasts.length && clock - blasts[0].t > 0.95) blasts.shift();
  while (slivers.length && clock - slivers[0].t > 0.4) slivers.shift();
  for (const s of slivers) { // a dark line that runs out, and its end after it
    const gone = clock - s.t, head = Math.min(s.far, gone * s.v), tail = Math.max(0, Math.min(s.far, (gone - 0.035) * s.v)), mid = (head + tail) / 2; if (gone <= 0 || head - tail < 0.05) continue;
    put(list, s.from.map((v, i) => v + s.way[i] * mid), [Math.atan2(-s.way[0], -s.way[2]), Math.asin(s.way[1]), 0], [0.042, 0.05, head - tail], [0.05, 0.045, 0.045], { plain: 1 });
  }
  for (const b of blasts) {
    if (b.sharp) { const t = (clock - b.t) / 0.11; if (t < 1) for (let i = 0; i < 7; i++) { const a = i * 2.4, k = 0.45 + t * 0.9; put(list, [b.x + Math.cos(a) * k * 0.4, b.y + 0.1 + Math.sin(a * 1.7) * k * 0.3, b.z + Math.sin(a) * k * 0.4], [a, a * 0.6, a], [k * 0.6, k * 0.6, k * 0.9].map((v) => v * (1 - t * t)), [1, 0.96, 0.82], { flash: 0.8, plain: 1 }); } continue; }
    const t = Math.min(1, (clock - b.t) / (0.5 * b.k)), k = 3.4 * b.k * Math.sqrt(t), thin = 1 - t * t;
    if (t === 1) continue;
    for (let i = 0; i < 12; i++) { const a = i * 2.4, up = 1 - (i + 0.5) / 6, r = Math.sqrt(Math.max(0, 1 - up * up)); put(list, [b.x + Math.cos(a) * r * k * 0.6, b.y + Math.max(-0.2, up * k * 0.6) + t * t * k * 0.28, b.z + Math.sin(a) * r * k * 0.6], [a, up * 1.4, a], [k * 0.5 * thin, k * 0.55 * thin, k * 0.95 * thin], t < 0.45 ? [1, 0.75, 0.25] : [1, 0.5, 0.25], { flash: t < 0.45 ? (0.45) : 0, plain: 1 }); }
  }
  if (dark && !black(g)) for (const [x, y, z] of lampsOf(g.map)) { // round glowing ones, hanging in the water with their tails down
    const sway = calm ? 0 : Math.sin(clock * 0.8 + x) * 0.12;
    put(list, [x, y + sway, z], [clock * 0.3 + x, HALF_PI, 0], [0.62, 0.66, 0.9], [1, 0.8, 0.42], { flash: 0.7, wiggle: 0.2, speed: 3, phase: x });
  }
  if (g.map.night) drawDJ(list, menu ? null : g.song, g.t, clock, calm);
  crowd.set(list, false, eye);
  outfits.set(worn, false, eye);
  gfx.harmed(gore.harm.data, gore.harm.fresh());
  const spilt = gore.floor(g.map);
  if (spilt) pools.set(spilt);

  // Up above: a cod for a sun, cod for clouds, and a passing school.
  const lift = liftOf(g.map), broad = 1 + Math.min(0.7, g.map.size / 190), far = (x, y, z) => { const k = 222 / Math.hypot(x, y, z); return [eye[0] + x * k, eye[1] + y * k, eye[2] + z * k]; }; // the sun, the moon and the stars are nowhere near anything, wherever we look from
  if (dark) { // a pale one for a moon, and small bright ones for stars
    put(sky, far(-62, 58, -95), [-0.8, 0.1, 0], [23, 30, 53], [0.74, 0.79, 0.92], { flash: 0.15 });
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, up = 0.14 + ((i * 37) % 90) / 78, k = 0.8 + ((i * 13) % 7) * 0.2; put(sky, far(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), [a, 0.6, 0], [0.45 * k, 0.5 * k, 1.1 * k], [1, 1, 1], { plain: -1, flash: 0.75 + 0.2 * Math.sin(clock * 1.3 + i * 5) * (calm ? 0 : 1) }); }
  } else put(sky, far(-62, 58, -95), [-0.8, 0.1, 0], [26, 35, 70], [1, 0.8, 0.22], { flash: 0.25 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + clock * 0.006; put(sky, [Math.cos(a) * (75 + (i % 3) * 18) * broad, 32 + lift + (i * 7) % 19, Math.sin(a) * (75 + (i % 3) * 18) * broad], [-a, 0, 0], [9 + (i % 4), 7, 24 + (i % 3) * 7], dark ? [0.5, 0.56, 0.75] : [1, 1, 1], { wiggle: 0.06, phase: i, speed: 0.8, flash: dark ? 0 : 0.45 }); }
  for (let i = 0; i < 16; i++) { const a = clock * 0.22 - i * 0.09 + (i % 3) * 0.05; put(sky, [Math.cos(a) * 28, 15 + lift + Math.sin(i * 2.1 + clock) * 1.6, Math.sin(a) * 28], [Math.PI - a, 0, 0], [0.7, 0.9, 2.1], [0.5, 0.68, 0.74], { wiggle: 0.5, phase: i, speed: 6 }); }
  if (club && !dark) sky.length = 0;
  aloft.set(sky);
  const fight = [];
  if (g.map.front?.craft && front(g) && !menu) drawShips(fight, g, clock, calm);
  if ((!club || dark) && skies()) battle.draw(fight, clock);
  war.set(fight);
  if (built !== g.map) build(g.map);
  mend(g.map);

  const vp = viewProjection(eye, yaw, pitch, roll, fov, aspect, 0.08, 260);
  mark(vp, eye, mix, tour ? tour.tags : cam);
  gfx.gritty = hard() && !menu && !aloftNow;
  gfx.snowy = !!g.map.snow;
  document.body.classList.toggle('hard', hard() && !menu);
  if (!aloftNow && (!g.murk || menu)) gfx.draw(vp, eye, clock, { plain: [aloft], fog: 0, club: dark ? club : null, hot: dark ? COLD : null });
  if (!aloftNow && (!g.murk || menu)) gfx.draw(vp, eye, clock, { plain: [war], fog: 0.12, club: dark ? club : null, hot: dark ? COLD : null });
  gfx.draw(vp, eye, clock, { plain: menu || (fly && eye[1] > roofOf(g.map) - 0.3) ? [floor, ...rubble.values(), pools, loose, turf, marked] : [floor, ...rubble.values(), pools, loose, turf, roof, marked], inked: [solid, crowd, outfits], glass: [windowed, glass, fume, ...thinning, ...waning, mist, faint], fog: g.map.wind ? 1.15 : vast(g.map) ? 0.5 : 1, club: light, hot: aloftNow ? heatMap() : dark ? nightLights(eye) : null, beams: dark && !aloftNow && !menu ? torches(eye) : null, ...(g.murk && !menu ? { fog: 2, club: null, hot: null } : {}) });
  if (g.murk && !menu && rings.length) drawRings(vp, eye, yaw);

  if (arming && (demo() || mode === 'paused') && !champion) { // the gun, turning a little above the page, or the grenades
    const one = [], beside = aspect > 1, half = Math.tan(0.5), low = $('head').getBoundingClientRect().top + (parseFloat(getComputedStyle($('head')).paddingTop) || 0), room = low - notch, sway = calm ? 0 : Math.sin(clock * 0.6) * 0.35;
    if (tray === 2) for (const n of [0, 1]) put(one, [n * 1.5 - 0.75, 0, 0], [clock * (calm ? 0 : 0.7) + n, 0, 0], [0.95, 1.05, 1.2], rgb(POUCH[lo[4 + n]]), { wiggle: 0.2, speed: 4 });
    else { const i = lo[tray * 2], small = tray === 1; modernGun(one, i, [small ? 0.2 : 0.1, small ? 0.25 : 0.05, 0], -1.42 + sway, 0.02, small ? 2.6 : 1.55, parts(lo[tray * 2 + 1]), { lit: true, wrap: wrapOf(i, lo[6 + tray]) }); }
    title.set(one);
    const far = beside ? Math.max(3.4, 4 / (half * aspect)) : Math.max(1.75 / (half * aspect), room > 50 ? (1.1 * tall) / (2 * half * room) : 2.4), from = beside ? [half * far * aspect * 0.5, 0, far] : [0, -half * far * (room > 50 ? 1 - (low + notch) / tall : 0), far];
    gfx.draw(viewProjection(from, 0, 0, 0, 1, aspect, 0.1, 80), from, clock, { inked: [title], onTop: true, fog: 0, ink: 0.005 });
  } else if (dressing || champion) { // our own cod, turning round above the editor, or the winner beside the result
    const s = champion ? champion.skin : skin, beside = aspect > 1, [, bw, bh, bl] = BUILDS[s?.build ?? 0], one = [], half = Math.tan(0.5), low = $('head').getBoundingClientRect().top, room = low - notch; // between the clock and the menu
    if (!champion) turnCod();
    const pose = [[0, 0, 0], [champion ? 2 + (calm ? 0 : Math.sin(clock * 0.7) * 0.5) : stand.yaw, champion ? 0.08 : 0, 0], [0.72 * bw, 0.95 * bh, 2.1 * bl]];
    if (s?.gear || s?.face) dress(one, s.gear, ...pose, { face: s.face, bend: [0.5, 6, 0, clock] });
    put(one, ...pose, s ? rgb(s.body) : champion?.tint ?? TINTS[0], { skin: packSkin(s), wiggle: 0.5, speed: 6 });
    if (!champion) { tilt(one, stand.tip); if (stand.near > 1) enlarge(one, 0, [0, 0, 0], stand.near); }
    const blades = !champion && ['blade', 'edge'].includes(slot), sway = calm ? 0 : Math.sin(clock * 0.7) * 0.4;
    if (blades) drawBlade(put, one, s?.blade ?? 0, [0.05, -0.82, 0.5], [1.57 + sway, 0.08, 0], 0.92, clock, { coat: coatOf({ skin: s }) }); // while picking one, the blade alone under it
    else if (s?.blade || s?.edge) drawBlade(put, one, s.blade ?? 0, [-0.74, -0.8, 0.45], [1.57 + sway, 0.08, 0], 0.5, clock, { coat: coatOf({ skin: s }) });
    if (!blades && (s?.gun || champion)) { const [c, glow] = finish({ skin: s }) ?? [[0.96, 0.78, 0.38], 0]; rifle(one, [0.62, -0.78, 0.45], 1.57 + (calm ? 0 : Math.sin(clock * 0.7) * 0.4), 0.1, 0.85, c, { flash: glow }); } // and its gun
    const since = champion ? (calm ? 9 : clock % 3) : clock - popped, [, hues, how] = BURSTS[s?.burst ?? 0];
    if (hues && since < 1.5) for (let i = 0; i < 26; i++) { const a = i * 2.4, u = 0.5 + ((i * 7) % 10) / 20, up = how.power * (0.25 + ((i * 3) % 8) / 10); put(one, [Math.cos(a) * how.power * u * since * 0.5, (up * since - (13 - (how.lift ?? 0)) * since * since / 2) * 0.5, Math.sin(a) * how.power * u * since * 0.3], [i + since * 6, i, 0], [0.09, 0.12, 0.27].map((v) => v * Math.min(1, (1.5 - since) * 3)), rgb(hues[i % hues.length]), { plain: 1, flash: how.flash ? 0.5 : 0 }); }
    title.set(one);
    let far = Math.max(1.4 / (half * aspect), room > 50 ? (1.35 * tall) / (2 * half * room) : 2.4) + (towering(s) ? 1.9 : 0.9);
    if (!champion) handhold(beside, low);
    const from = beside ? [half * (far = Math.max(3.1, 3 / (half * aspect)) + (towering(s) ? 0.8 : 0)) * aspect * 0.5, towering(s) ? 0.25 : 0, far] : [0, (towering(s) ? 0.25 : 0) - half * far * (room > 50 ? 1 - (low + notch) / tall : 0), far]; // a tall hat needs room too
    gfx.draw(viewProjection(from, 0, 0, 0, 1, aspect, 0.1, 80), from, clock, { inked: [title], onTop: true, fog: 0, ink: 0.005 });
  } else if (lineup) { // everyone about to play, each in their own place on the page, seen from far off so that none is bent
    const all = [], half = Math.tan(0.15), far = 20, high = 2 * half * far, stages = document.querySelectorAll('#lineup .stage');
    lineup.cods.forEach((c, i) => {
      const r = stages[i]?.getBoundingClientRect();
      if (!r?.width) return;
      const s = c.skin, [, bw, bh, bl] = BUILDS[s?.build ?? 0], hat = towering(s), k = Math.min((r.width / innerWidth) * high * aspect / 2.3, (r.height / tall) * high / (hat ? 1.75 : 1.35));
      const at = [((r.left + r.width / 2) / innerWidth - 0.5) * high * aspect, (0.5 - (r.top + r.height / 2) / tall) * high - (hat ? 0.3 * k : 0.05 * k), 0], left = i % 2 ? 1 : -1; // the first looks right, the next left
      const pose = [at, [left * (2.05 + (calm ? 0 : Math.sin(clock * 0.8 + i) * 0.18)), 0.06, 0], [0.72 * bw * k, 0.95 * bh * k, 2.1 * bl * k]], [tint, glow] = finish({ skin: s }) ?? [[0.96, 0.78, 0.38], 0];
      if (s?.gear || s?.face) dress(all, s.gear, ...pose, { face: s.face, bend: [0.4, 5, i, clock] });
      put(all, ...pose, s ? rgb(s.body) : c.tint, { skin: packSkin(s), wiggle: 0.4, speed: 5, phase: i });
      rifle(all, [at[0] - left * 0.28 * k, at[1] - 0.42 * k, 0.75 * k], left * 1.85, 0.06, 0.62 * k, tint, { flash: glow });
    });
    title.set(all);
    gfx.draw(viewProjection([0, 0, far], 0, 0, 0, 0.3, aspect, 0.5, 60), [0, 0, far], clock, { inked: [title], onTop: true, fog: 0, ink: 0.003 });
    const secs = lineup.until ? Math.max(0, Math.ceil(lineup.until - clock)) : 0, says = lineup.until ? `Starts when everyone is ready. ${secs} s left` : line?.found ? 'Match found!' : line ? `${lineup.note ? `${lineup.note}. ` : ''}Practice, while we look for somebody` : lineup.note;
    if ($('note').textContent !== says) $('note').textContent = says;
  } else if (menu) {
    const t = [];
    writeTitle(t, clock, calm ? 0 : sound.thump());
    title.set(t);
    const half = Math.tan(0.5);
    let far = Math.max(4.4 / (half * aspect), aspect > 1 ? 5.4 : 0) * 1.08;
    let up = half * far * 0.5;
    const low = $('head').getBoundingClientRect()[document.body.classList.contains('front') ? 'bottom' : 'top'], room = low - notch; // fit it above the menu, if there is space
    if (room > 50) { far = Math.max(far, (2.5 * tall) / (2 * half * room)); up = half * far * (1 - (low + 6) / tall); }
    const from = [0, -up, far];
    if (room > 50) gfx.draw(viewProjection(from, 0, 0, 0, 1, aspect, 0.5, 80), from, clock, { inked: [title], onTop: true, fog: 0, ink: 0.005 });
  } else if (tour) { /* no gun in the way */ } else if (me.tank && !me.dead && !fly) aimAt(me, fov);
  else if (theirs ? !theirs.dead && !theirs.tank && !theirs.zombie && !talking : !me.dead && !talking && !(scoped && through(me) && (me.w === 8 || zoom > 0.75))) {
    if (!theirs) aimAt(me, fov);
    drawHands(theirs ?? me, { aspect, aloftNow, dark, club, ...(theirs ? handling(theirs) : { seat, kick, flare, swing, zoom, bob }) });
  }
}
/** What comes out of the back of a rocket: a short flame, and behind it the air wavers. */
function exhaust(glassy, s, f) {
  const v = Math.hypot(s.vx, s.vy, s.vz) || 1, d = [s.vx / v, s.vy / v, s.vz / v], at = [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], turn = [Math.atan2(-d[0], -d[2]), Math.asin(Math.max(-1, Math.min(1, d[1]))), 0];
  if (v < 1) return; // lying in a wall
  const back = (k, side = 0, up = 0) => [at[0] - d[0] * k - d[2] * side, at[1] - d[1] * k + up, at[2] - d[2] * k + d[0] * side], flick = calm ? 1 : 0.85 + 0.3 * Math.random();
  for (const [k, w, l, c] of [[1.35, 0.3, 0.9, [1, 0.5, 0.12]], [1.2, 0.18, 0.6, [1, 0.92, 0.6]]]) put(glassy, back(k), turn, [w * flick, w * flick, l * flick], c, { plain: 1, flash: 0.9 });
  for (let i = 0; i < 7; i++) { const w = calm ? 0 : Math.sin(clock * 17 + i * 1.9) * 0.1 * (1 + i * 0.25); put(glassy, back(2 + i * 0.55, w, Math.cos(clock * 14 + i * 2.3) * 0.08 + i * 0.03), [turn[0] + w, turn[1], i], [0.3 + i * 0.07, 0.3 + i * 0.07, 0.75], [1, 0.97, 0.9], { plain: -1, flash: 0.05 }); }
}
// ---------- our cod in the Tackle Box: it goes round by itself, and a finger turns it, tips it and brings it closer ----------
const stand = { yaw: 1.57, tip: 0.08, near: 1, spin: 0, held: new Map(), let: -9, at: 0 }; // spin: how fast a finger left it turning. held: fingers on it. let: when the last one let go
function turnCod() {
  const dt = Math.min(0.1, Math.max(0, clock - stand.at)), since = clock - stand.let; stand.at = clock;
  if (stand.held.size) return;
  stand.yaw += stand.spin * dt; stand.spin *= Math.exp(-dt * 2.5);
  if (since > 2.5 && !calm) { stand.yaw += Math.min(1, since - 2.5) * 0.7 * dt; stand.tip += (0.08 - stand.tip) * Math.min(1, dt * 0.8); } // round once in nine seconds
}
/** Tip everything on the list towards us or away. */
function tilt(list, a) { const [c, s] = [Math.cos(a), Math.sin(a)]; for (let i = 0; i < list.length; i += 24) for (const j of [0, 4, 8, 12]) { const [y, z] = [list[i + j + 1], list[i + j + 2]]; list[i + j + 1] = y * c - z * s; list[i + j + 2] = y * s + z * c; } }
/** Where a finger on the cod counts: the part of the screen it has to itself. */
function handhold(beside, high) {
  const t = $('turntable'), w = beside ? '50%' : '100%', h = beside ? '100%' : `${Math.max(0, Math.round(high))}px`;
  if (t.style.width !== w) t.style.width = w;
  if (t.style.height !== h) t.style.height = h;
}
$('turntable').addEventListener('pointerdown', (e) => { e.preventDefault(); $('turntable').setPointerCapture(e.pointerId); stand.held.set(e.pointerId, [e.clientX, e.clientY]); stand.spin = 0; });
$('turntable').addEventListener('pointermove', (e) => {
  const was = stand.held.get(e.pointerId), other = [...stand.held].find(([id]) => id !== e.pointerId)?.[1];
  if (!was) return;
  const dx = e.clientX - was[0], dy = e.clientY - was[1];
  if (other) closerBy(Math.hypot(e.clientX - other[0], e.clientY - other[1]) / Math.max(20, Math.hypot(was[0] - other[0], was[1] - other[1])));
  else { stand.yaw += dx * 0.011; stand.tip = Math.max(-1.4, Math.min(1.4, stand.tip + dy * 0.009)); stand.spin = dx * 0.011 * 30; }
  stand.held.set(e.pointerId, [e.clientX, e.clientY]);
});
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) $('turntable').addEventListener(k, (e) => { if (stand.held.delete(e.pointerId)) stand.let = clock; });
$('turntable').addEventListener('wheel', (e) => { e.preventDefault(); closerBy(Math.exp(-e.deltaY * 0.0015)); stand.let = clock; }, { passive: false });
const closerBy = (k) => { stand.near = Math.max(1, Math.min(1.9, stand.near * k)); };
/** How the hands of somebody we look through the eyes of move: from when we saw them fire, slap and walk. */
const edged = new Map(), onEdge = (e) => edged.get(e.id) && clock - (letOff.get(e.id) ?? -9) < 0.6; // was the last plate they threw on its edge, just now?
let over4 = 0, over4at = 0; // how far over ours are, and when we last looked
/** Turn everything on the list about a line away from us, through x, y. */
function roll(list, x, y, a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (let i = 0; i < list.length; i += 24) for (const [j, ox, oy] of [[0, 0, 0], [4, 0, 0], [8, 0, 0], [12, x, y]]) { const [p, q] = [list[i + j] - ox, list[i + j + 1] - oy]; list[i + j] = ox + p * c - q * s; list[i + j + 1] = oy + p * s + q * c; }
}
/** The other way round, as in a mirror. Each cod is the same on both sides, so turning its own left and right about as well keeps it the right way out. */
function mirror(list) { for (let i = 0; i < list.length; i += 24) { list[i + 1] *= -1; list[i + 2] *= -1; list[i + 4] *= -1; list[i + 8] *= -1; list[i + 12] *= -1; } }
/** Everything on the list since `from`, again, this far to the left. */
function again(list, from, x, z) { const more = list.slice(from); for (let i = 0; i < more.length; i += 24) { more[i + 12] -= x; more[i + 14] -= z; } for (const v of more) list.push(v); }
function handling(e) {
  const shot = clock - (letOff.get(e.id) ?? -9), slap = clock - (slaps.get(e.id) ?? -9);
  return { seat: e.id, kick: Math.max(0, 1.2 - shot * 8), flare: Math.max(0, 1 - shot * 11), swing: Math.max(0, 1 - slap * 2.6), zoom: 0, bob: Math.hypot(e.vx, e.vz) > 1 ? clock * 6 : 0 };
}
/** What `me` holds, in front of our eyes: ours, or that of whoever we look through the eyes of. A cod, mouth forward. While reloading it
 *  gulps down a smaller one. */
function drawHands(me, { aspect, aloftNow, dark, club, seat, kick, flare, swing, zoom, bob }) {
    const gun = [];
    const up = !!me.ride, w = aloftNow || up ? 6 : me.w ?? 0, nest = up && !!rideOf(g, me)?.kind; // an MG cod, and not what is on a tank
    const load = !w && me.reload > 0 ? 1 - me.reload / 1.1 : 1;
    const dip = load < 1 ? Math.sin(load * Math.PI) : 0;
    const sway = calm ? 0 : Math.sin(bob * 0.85) * 0.012;
    const hum = me.charge > 0 ? 1 - me.charge / chargeOf(me) : 0; // the railcod shakes and glows as it charges
    const jolt = () => (calm ? 0 : (Math.random() - 0.5) * 0.014 * hum);
    const gx0 = 0.3 + sway + jolt(), gy0 = -0.25 - dip * 0.05 + Math.abs(sway) * 0.6 + jolt() - swing * 0.12, gx = gx0, gy = gy0;
    const hurt = gory ? (MAX_HP - me.hp) * 0.17 : 0, q = aloftNow || up || me !== self() ? 1 : fuss(me, w), lift = q < 1 ? Math.sin(Math.min(1, q * 1.15) * Math.PI) : 0; // q: being put together
    if (w === 1) put(gun, [gx, gy, -0.95 + kick * 0.12], [0.07, 0.04 + kick * 0.12, -0.12], [0.15, 0.2, 1.4], me.deep && me.charge > 0 ? DEEPLY : [0.4, 0.86, 1], { wiggle: 0.08 + hum * 0.5, speed: 6 + hum * 50, flash: hum * 1.1 });
    if (w === 1 && q < 1) for (let i = 0; i < 3; i++) { const u = part(q, i * 0.18, 0.4 + i * 0.18), z = -1.95 + u * (0.95 - i * 0.3); for (let n = 0; n < 5; n++) { const a = (n / 5) * TAU + (1 - u) * 9 + i; put(gun, [gx - 0.03 + Math.cos(a) * 0.1, gy + 0.02 + Math.sin(a) * 0.12, z], [a, HALF_PI, 0], [0.045, 0.05, 0.13], [0.3, 0.75, 1], { flash: 0.1 + 0.25 * u, plain: 1 }); } } // rings slide on along the barrel, and light up
    const held2 = gunOf(me, w), swapping = held2 && me.cool > held2.every + 0.05 ? 1 - me.cool / held2.load : 1;
    if (held2) {
      const down = swapping < 1 ? Math.sin(swapping * Math.PI) : 0, small = held2.kind === 'pistol', k = small ? 0.92 : 0.78, up = (sightLine(held2.i) + (held2.optic === 1 ? 0.07 : 0.012)) * k - (held2.optic === 1 ? 0.02 : 0), z = small ? -0.62 : -0.7;
      EYED[w] = [-0.01, 0, z, 0.1, 0.06, up];
      modernGun(gun, held2.i, [gx - 0.01, gy - down * 0.06, z + kick * 0.035 - (held2.stab ? Math.sin(Math.min(1, swing) * Math.PI) * 0.35 : 0)], 0.1 + down * 0.25, 0.06 + kick * 0.03 + down * 0.3, k, parts(held2.m), { load: held2.kind === 'rocket' ? loading(seat) : swapping, head: held2.head, armed: me[w === PRIME ? 'prime' : 'sidearm'] > 0 || endless(g), wrap: wrapOf(held2.i, me.lo[6 + w - PRIME]), bolt: held2.bolt && swapping === 1 && me.cool > 0 ? (() => { const t = 1 - me.cool / held2.every; return t > 0.25 && t < 0.85 ? Math.sin(((t - 0.25) / 0.6) * Math.PI) : 0; })() : 0, kick: kick / (0.9 + held2.kick * 1.1), wounds: hurt, lit: lit(me) });
    } else if (w === FREEZER) { const on = clock - (zaps.get(seat)?.t ?? -9) < 0.15, shake = on && !calm ? (Math.random() - 0.5) * 0.007 : 0; freezer(gun, [gx + 0.02 + shake, gy - 0.02 + shake - (1 - Math.min(1, q)) * 0.4, -0.72], 0.09, 0.05, 0.82, +on, me.frost / FROST, hurt); }
    else if (w === BOW) { const load = q < 1 ? q : me.cool > 0 ? 1 - Math.min(1, me.cool / DRAW) : 1; codbow(gun, [gx - 0.03, gy - 0.01 - Math.sin(Math.min(1, load) * Math.PI) * 0.05, -0.72 + kick * 0.03], 0.09, 0.05 + kick * 0.03 - Math.sin(Math.min(1, load) * Math.PI) * 0.18, 0.72, { load, wounds: hurt }); }
    else if (w === 1) { /* that is all of it */ } else if (w === 2) {
      const armed = me.rockets > 0 || endless(g);
      launcher(gun, [gx + 0.02, gy - 0.02, -0.74], 0.09, 0.05 + kick * 0.14, 0.86, { load: q < 1 ? 0.12 + 0.88 * q : armed ? loading(seat) : 1, armed, kick, wounds: hurt, tint: tint(seat), skin: paint(seat) });
    } else if (w === 3) { // two, side by side. It breaks open to take two more
      const t = q < 1 ? 0.2 + 0.8 * q : me.cool > 0.35 ? 1 - me.cool / BREAK : 1, tip = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.75, sx = gx + 0.01;
      for (const o of [-0.062, 0.062]) put(gun, [sx + o, gy - 0.01 - tip * 0.16 + kick * 0.012, -0.86 + kick * 0.085], [0.06, 0.05 + kick * 0.13 - tip, 0], [0.115, 0.135, 0.92], [0.78, 0.48, 0.26], { wiggle: 0.08 + kick * 0.3, speed: 8, wounds: hurt * 0.5 });
      put(gun, [sx + 0.02, gy - 0.12, -0.42 + kick * 0.12], [0.1, 0.3 + kick * 0.1, 0], [0.13, 0.17, 0.5], [0.42, 0.25, 0.15], { wiggle: 0.05, speed: 5 }); // the stock
      if (t > 0.3 && t < 0.72) { const u = (t - 0.3) / 0.42; for (const o of [-0.062, 0.062]) put(gun, [sx + o, gy + 0.34 - u * 0.3, -0.62], [0, -1.2, 0], [0.07, 0.08, 0.2], TINTS[1], { wiggle: 1, speed: 26 }); }
    } else if (w === 4) { // one in hand, and the rest of the stack behind it
      const back = Math.max(0, kick / 2.4);
      for (let i = 1; i < Math.min(4, me.plates); i++) platter(gun, [gx + 0.07, gy - 0.02 - i * 0.035, -0.84], i, 0.34, false);
      if (me.plates && me.cool < 0.4) platter(gun, [gx - lift * 0.08, gy + 0.05 - me.cool * 0.8 + lift * 0.3, -0.9 + back * 0.3], clock * 0.8 + (1 - q) * 22, 0.38, lift > 0.25 ? lift * 5 : false); // tossed up, spun, and caught
      const want = onEdge(me) || (me === self() && input.deep) ? 1 : 0; // the whole stack goes over on its side to throw one on its edge
      over4 += (want - over4) * Math.min(1, Math.max(0, clock - over4at) * 18); over4at = clock;
      roll(gun, gx, gy - 0.02, over4 * HALF_PI);
    } else if (nest) mgCod(gun, (r, u, a) => [r * 0.8 + (calm ? 0 : (Math.random() - 0.5) * 0.008 * kick), -0.27 + u * 0.8 + kick * 0.006, -0.62 - a * 0.8 + kick * 0.025], 0, 0.1, flare, changing(rideOf(g, me)), !!rideOf(g, me)?.slow);
    else if (w === 6) { // six thin ones in a ring, going round, out of the mouth of a fat one
      const mounted = aloftNow || up, r = 0.075, tilt = mounted ? 0.16 : 0.03, yaw6 = mounted ? 0 : 0.05, mx6 = mounted ? jolt() : gx, my6 = mounted ? -0.36 + kick * 0.006 : gy; // the copter's is in front of us, and points at the crosshair
      const body = mounted ? [mx6, my6 - 0.1, -0.5 + kick * 0.03] : [gx + 0.03, gy - 0.05 + kick * 0.01, -0.5 + kick * 0.03];
      for (let i = 0; i < 6; i++) { const a = turned + i * TAU / 6 + (1 - part(q, 0, 1)) * 16, late = 1 - part(q, i * 0.09, 0.3 + i * 0.09); put(gun, [mx6 + Math.cos(a) * r * (1 + late), my6 + 0.02 + Math.sin(a) * r * (1 + late), -1.02 + kick * 0.03 - late * 0.7], [yaw6, tilt, a], [0.062, 0.075, 0.86], i % 2 ? [0.56, 0.66, 0.78] : [0.42, 0.5, 0.6], { wiggle: 0.03 }); }
      put(gun, body, [yaw6, tilt, 0], [0.3, 0.32, 0.6], [0.5, 0.58, 0.66], { wiggle: 0.04 + me.spin * 0.12, speed: 6 + me.spin * 40, wounds: hurt });
    } else if (w === 7) { // a slim dark one with a long quiet nose, and its cod standing underneath
      const change = me.cool > 0.1 ? 1 - me.cool / SWAP : 1, low = change < 1 ? Math.sin(change * Math.PI) : 0, slip = change < 0.45 ? part(change, 0.08, 0.35) : 1 - part(change, 0.5, 0.78); // the empty one drops out, and a full one goes in
      put(gun, [gx, gy - low * 0.05 + kick * 0.008, -0.62 + kick * 0.05], [0.07, 0.03 + kick * 0.05 + low * 0.22, -0.05 - low * 0.35], [0.16, 0.21, 0.66], [0.3, 0.33, 0.42], { wiggle: 0.06, speed: 6, wounds: hurt });
      const come = 1 - part(q, 0, 0.3), off = 1 - part(q, 0.28, 0.92), turn = -off * 4 * TAU; // the silencer: brought up to the muzzle, and screwed on: clockwise from its own end, so the other way round from behind
      put(gun, [gx - 0.035 - come * 0.42, gy + 0.025 + low * 0.06 + kick * 0.008 - come * 0.4, -1.12 + kick * 0.05 - off * 0.2 - come * 0.1], [0.07 + come * 0.9, 0.03 + kick * 0.05 + low * 0.22 + come * 0.5, turn], [0.11, 0.12, 0.62], [0.13, 0.14, 0.19], { plain: 1 });
      if (q < 1) for (const [n, c] of [[0, [1, 0.62, 0.3]], [1, [1, 0.72, 0.4]]]) { const a = turn + n * Math.PI, z = -1.2 - off * 0.2 - come * 0.1, gone = part(q, 0.93, 1); put(gun, [gx - 0.035 - come * 0.42 + Math.cos(a) * 0.075, gy + 0.025 - come * 0.4 + Math.sin(a) * 0.075 - gone * 0.4, z], [a, HALF_PI * 0.9, a], [0.07, 0.08, 0.2], c, { wiggle: 0.8, speed: 24 }); } // two little ones do the turning
      put(gun, [gx - 0.01 - slip * 0.05 * low, gy - 0.17 - (change < 1 ? slip * 0.5 : 0), -0.74 + kick * 0.05], [0.07, 1.35, 0], [0.08, 0.11, 0.34], TINTS[0], { wiggle: 0.2 });
    } else if (w === 8) { // a very long thin one with a scope, and a bolt that goes back and forth
      const t = q < 1 ? part(q, 0.45, 1) * 0.99 : me.cool > 0 ? 1 - me.cool / BOLT : 1, drop = 1 - part(q, 0.02, 0.3), back = t > 0.3 && t < 0.8 ? Math.sin(((t - 0.3) / 0.5) * Math.PI) : 0;
      put(gun, [gx, gy - 0.02 - back * 0.03, -0.95 + kick * 0.09], [0.07, 0.04 + kick * 0.07, -0.05 - back * 0.25], [0.13, 0.18, 1.5], [0.36, 0.5, 0.34], { wiggle: 0.05, speed: 5, wounds: hurt });
      put(gun, [gx - 0.01 - drop * 0.1, gy + 0.105 - back * 0.03 + drop * 0.45, -0.72 + kick * 0.09], [0.07 + drop * 2, 0.04 + kick * 0.07 + drop * 0.8, 0], // the scope drops into place
        [0.075, 0.08, 0.36], [0.14, 0.15, 0.2], { plain: 1 });
      put(gun, [gx + 0.08, gy + 0.02 + back * 0.03, -0.52 + back * 0.13], [HALF_PI, back * 0.7, 0], [0.04, 0.05, 0.16], [0.86, 0.88, 0.92], { plain: 1 });
    } else if (w === 9) {
      const on = clock - (saws.get(seat) ?? -9) < 0.2, jar = calm ? 0 : (on ? 0.012 : 0.003) * (Math.random() - 0.5), tug = q < 1 ? Math.max(0, Math.sin(Math.min(1, q / 0.38) * Math.PI)) * (q < 0.38 ? 1 : 0) + Math.max(0, Math.sin(((q - 0.42) / 0.36) * Math.PI)) * (q > 0.42 && q < 0.78 ? 1 : 0) : 0; // two pulls of the cord
      if (q < 0.85) { // a cord on its near side, with a cod for a handle
        const [bx, by] = [gx - 0.09, gy + 0.02], hx = bx - 0.02 - tug * 0.09, hy = by + 0.04 + tug * 0.13;
        for (let i = 0; i < 7; i++) { const u = i / 6; put(gun, [bx + (hx - bx) * u, by + (hy - by) * u, -0.52], [HALF_PI, 0.9, 0], [0.012, 0.012, 0.02 + tug * 0.03], [0.95, 0.92, 0.85], { plain: 1 }); }
        put(gun, [hx, hy, -0.52], [HALF_PI, 0, 0], [0.05, 0.06, 0.13], [0.95, 0.25, 0.2], { wiggle: 0.6, speed: 20 });
      }
      revved = q < 1 && q > 0.8 ? clock : revved
      chainsaw(gun, [gx - 0.02 + jar, gy - 0.02 + jar, -0.72 - (on ? 0.14 : 0)], 0.2, on ? 0.12 : 0.03, 0.62, clock * (on ? 3 : 0.5), { wounds: hurt, wiggle: on ? 0.1 : 0.03, speed: 40 });
    } else if (w === 10) { // a long stock with a barrel along it and a blade on the end. It stands on its tail to be loaded: powder, ball, and a ramrod
      const u = me.ram > 0 ? 1 - me.ram / RAM : 1, s = 1 - swing, level = swing > 0 ? part(s, 0, 0.22) * (1 - part(s, 0.72, 1)) : 0, // brought down to stab with, if it is being loaded, and stood up again
        up = me.ram > 0 ? part(u, 0.02, 0.08) * (1 - part(u, 0.93, 1)) * (1 - level) : 0, thrust = swing > 0 ? part(s, 0.18, 0.36) * (1 - part(s, 0.45, 0.85)) * 0.75 : 0, yaw = 0.07 * (1 - up), pitch = 0.04 + kick * 0.05 + up * 1.12;
      const from = [gx - up * 0.12, gy - 0.03 - up * 0.2 + kick * 0.012 + swing * 0.12, -0.9 + kick * 0.05 - thrust + up * 0.1], [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
      const on = (d, lift = 0, side = 0) => [from[0] - Math.sin(yaw) * cp * d + side, from[1] + sp * d + cp * lift, from[2] - Math.cos(yaw) * cp * d + sp * lift], steel = [0.3, 0.31, 0.35], brass = [0.92, 0.7, 0.28];
      put(gun, on(0), [yaw, pitch, 0], [0.12, 0.17, 1.3], [0.5, 0.31, 0.17], { wiggle: 0.04, speed: 4, wounds: hurt });
      put(gun, on(0.3, 0.075), [yaw, pitch, 0], [0.055, 0.055, 1.15], steel, { plain: 1 });
      for (const d of [0.18, 0.5]) put(gun, on(d, 0.045), [yaw + HALF_PI, 0, 0], [0.07, 0.13, 0.13], brass, { plain: 1 });
      put(gun, on(-0.28, 0.1, 0.03), [yaw, pitch + (me.ram > 0 && u < 0.95 ? 0.5 : 1.2), 0], [0.035, 0.05, 0.13], brass, { plain: 1 }); // the cock
      put(gun, on(1.12, 0.045), [yaw, pitch, 0], [0.045, 0.06, 0.62], [0.88, 0.92, 0.97], { plain: 1, flash: 0.08 }); // the codonet
      if (up > 0.5) {
        const pour = part(u, 0.1, 0.15) * (1 - part(u, 0.22, 0.27)), pump = u > 0.4 && u < 0.88 ? Math.abs(Math.sin((u - 0.4) / 0.48 * Math.PI * 4)) : 0, sunk = part(u, 0.36, 0.4) * (1 - part(u, 0.88, 0.92));
        if (pour > 0) put(gun, on(0.98, 0.07 + 0.1 * pour, 0.16), [1.2, -0.7 * pour, 0], [0.09, 0.11, 0.3], [0.86, 0.78, 0.6], { wiggle: 0.2 }); // the horn
        if (u > 0.28 && u < 0.36) put(gun, on(0.92 + part(u, 0.36, 0.3) * 0.2, 0.075), [clock, 0, 0], [0.07, 0.075, 0.08], [0.4, 0.42, 0.46], { plain: 1 }); // the ball: a very small round one
        if (sunk > 0) put(gun, on(1.35 - pump * 0.42, 0.075 + 0.02), [yaw, pitch, 0], [0.028, 0.032, 0.95], [0.75, 0.56, 0.36], { plain: 1 });
        const beat = Math.floor(u * 50);
        if (beat !== rammed) { rammed = beat; if (mode === 'play') { if (beat === 6 || beat === 13) sound.fuss('twist'); else if (beat === 15 || beat === 47) sound.fuss('click'); else if (beat > 20 && beat < 44 && beat % 6 === 3) sound.fuss('clunk'); } }
      }
    } else if (w === 5) { // a very square cod with a door, and one going round inside
      const on = clock - (zaps.get(seat)?.t ?? -9) < 0.15, shake = on && !calm ? (Math.random() - 0.5) * 0.008 : 0;
      put(gun, [gx + 0.03 + shake, gy - 0.03 + shake, -0.7], [0.08, 0.03, -0.05], [0.36, 0.36, 0.62], [0.74, 0.78, 0.82], { plain: 0.5, wiggle: on ? 0.12 : 0.03, speed: on ? 50 : 4 });
      const ajar = part(q, 0, 0.2) - part(q, 0.55, 0.75) + (q >= 1 ? 0 : 0), meal = part(q, 0.2, 0.55);
      if (q < 0.6) put(gun, [gx - 0.55 + meal * 0.45, gy + 0.05 + Math.sin(meal * Math.PI) * 0.15, -0.8], [HALF_PI, 0, meal * 6], [0.07, 0.1, 0.26], [0.92, 0.6, 0.3], { wiggle: 1, speed: 26 }); // in goes dinner
      const door = gx - 0.17 + shake - ajar * 0.1; // the glass, on the side we can see, lit from inside, and dinner going round
      put(gun, [door, gy - 0.01 + shake, -0.76 + ajar * 0.12], [0.2 + ajar * 1.4, 0, -0.1], [0.03, 0.3, 0.46], on ? [1, 0.72, 0.22] : [0.16, 0.17, 0.2], { plain: 1, flash: on ? 0.25 + 0.1 * Math.sin(clock * 50) : 0 });
      put(gun, [door - 0.03, gy - 0.01 + shake, -0.77], [clock * (on ? 6 : 0.7), 0, 0], [0.05, 0.075, 0.2], on ? [0.9, 0.45, 0.15] : [0.62, 0.55, 0.45], { wiggle: 0.4 });
      for (let i = 0; i < 6; i++) put(gun, [gx + 0.2, gy + 0.09 - i * 0.022, -0.74], [HALF_PI + 0.4, 0, 0], [0.012, 0.018, 0.07], i < Math.ceil(me.watts / 10) ? [0.45, 1, 0.4] : [0.2, 0.25, 0.22], { flash: i < me.watts / 10 ? 0.25 : 0, plain: 1 }); // what is left in it
    } else if (WAR[w]) {
      const { load: secs, every } = WAR[w], loading = me.cool > every + 0.05 ? 1 - me.cool / secs : 1, down = loading < 1 ? Math.sin(loading * Math.PI) : 0, t = w === 13 && loading === 1 && me.cool > 0 ? 1 - me.cool / every : 1;
      warGun(gun, w, [gx - 0.01, gy - down * 0.06, -0.72 + kick * 0.06], 0.1 + down * 0.25, 0.06 + kick * 0.05 + down * 0.3, 0.78, { load: loading, wounds: hurt, bolt: t > 0.25 && t < 0.8 ? Math.sin(((t - 0.25) / 0.55) * Math.PI) : 0 });
    } else if (slapping(g, me) && swing > 0) { /* it is over there */
    } else if (slapping(g, me) && bladeLook(g, me)) {
      const n = bladeLook(g, me); drawBlade(put, gun, n, [gx - 0.02, gy + 0.06, -0.78], [0.35, 0.75, -0.25], [0, 0.42, 0.4, 0.5, 0.4, 0.46, 0.42][n], 0, { coat: coatOf(me) });
      if (n === 6 && mode === 'play' && clock - hummed > 0.42) { hummed = clock; sound.saber(1); }
    } else if (slapping(g, me)) put(gun, [gx, gy, -0.72], [0.09, 0.05, -0.12], [0.225, 0.3, 0.92], SLAPPER, { wiggle: 0.12, speed: 5, wounds: hurt });
    else rifle(gun, [gx - 0.01, gy + 0.01 + kick * 0.01, -0.68 + kick * 0.07], 0.2, 0.12 + kick * 0.06 + dip * 0.2, 0.8, finish(me)?.[0] ?? [0.96, 0.78, 0.38], { flash: finish(me)?.[1] || 0, wounds: hurt, kick, mag: load < 1 ? Math.min(1, Math.sin(load * Math.PI) * 1.25) : 0, wiggle: kick * 0.2 });
    const both = paired(g, me) && !up && !aloftNow, one = both ? gun.slice() : null; // one in each fin: the same again, the other way round
    const star = (down) => { // a star of burning cod, at the end of the barrel. down: we are looking along it
      const [mx, my, mz, size] = [[-0.18, 0.14, -1.55, 0.75], [-0.13, 0.08, -1.7, 1], [-0.05, 0.06, -1.3, 0.95], [-0.04, 0.09, -1.42, 1], 0, 0, [0, 0.04, -1.5, 0.8], 0, [-0.06, 0.05, -1.75, 0.9], 0, [-0.1, 0.03, -1.9, 1.3], [-0.06, 0.08, -1.6, 0.95], [-0.04, 0.05, -1.35, 0.8], [-0.06, 0.08, -1.7, 1.05], [-0.04, 0.05, -1.35, 0.75], [-0.05, 0.07, -1.65, 0.8], [-0.04, 0.1, -1.05, 0.65]][w], [x, y] = down ? [0, -EYED[w][5] - 0.05] : [gx0 + mx, gy0 + my], big = down ? size * 0.6 : size, hues = w === 1 ? [[0.8, 1, 1], [0.45, 0.9, 1], me.deep ? DEEPLY : [0.3, 0.7, 1]] : [[1, 0.93, 0.5], [1, 0.62, 0.12], [1, 0.36, 0.08]];
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + clock * 50, r = (0.1 + (i % 3) * 0.05) * big, k = flare * big; put(gun, [x + Math.cos(a) * r, y + Math.sin(a) * r, mz - (i % 2) * 0.1], [Math.cos(a) * 1.1, -Math.sin(a) * 1.1, a], [0.17 * k, 0.21 * k, 0.8 * k], hues[i % 3], { flash: 0.12, plain: 1 }); }
    }, blazing = flare > 0 && !nest && ![4, 5, 7, 9, 17, FREEZER].includes(w) && !silenced(g, me, w); // an MG cod has its own
    if (swing > 0 && w !== 10 && !held2?.stab) { // a wet fish, held by the tail, from right to left
      const s = 1 - swing, a = 1 - 2.3 * Math.min(1, s * 1.7), reach = 0.5;
      const b = swung?.get(seat) ?? 0, at = [Math.sin(a) * reach, -0.1 - Math.max(0, s - 0.6) * 1.2, -0.85];
      if (b) drawBlade(put, gun, b, at, [-a * 1.1, 0.35, 1.1], b === 1 ? 0.55 : 0.62, clock, { coat: coatOf(me) }); else put(gun, at, [-a * 1.1, 0.35, 1.1], [0.2, 0.3, 0.85], SLAPPER, { wiggle: 1.3, speed: 30, wounds: gory ? 0.3 : 0 });
    }
    const along = aims(me) && zoom > 0.01 && ([0, 2, 3, 6, 7].includes(w) || (held2 && swapping === 1) || (WAR[w] && me.cool <= WAR[w].every + 0.05) || (w === 10 && !(me.ram > 0) && !(swing > 0))) && !slapping(g, me);
    if (blazing && !(along && zoom > 0.5)) star(false);
    if (both && me.hand && !(along && zoom > 0.3)) mirror(gun); // it was the left one that fired: that is the one with the flame
    else if (one) mirror(one);
    if (along) toEye(gun, w, [gx, gy], zoom, held2?.optic === 1);
    if (blazing && along && zoom > 0.5) star(true);
    if (one) gun.push(...one);
    hand.set(gun);
    const front = []; // your own shield, along the bottom
    if (warded(me)) drawOwnWard(front, me.armor, Math.max(0, 0.5 - (clock - (guarded.get(me.id) ?? -9)) * 3));
    ownGlass.set(front);
    const o = [0, 0, 0];
    gfx.draw(viewProjection(o, 0, 0, 0, touch ? 1.22 : 1, aspect, 0.05, 10), o, clock, { inked: [hand], glass: [ownGlass], onTop: true, fog: 0, ink: 0.006, club: aloftNow ? INFRARED : dark ? MOON : club && [2, club[1], 0, 0], hot: aloftNow ? COLD : dark ? LAMP : null });
}

/** Small white ones coming down all round us, wherever we go. Not where there is a roof. */
/** Snow on the wind (`wind` on an arena): flakes streaking past, thicker in gusts, and more of it low over the ground. */
function blizzard(list, eye, time) {
  const L = 24, wrap = (v, c, size) => c + ((((v - c) % size) + size * 1.5) % size) - size / 2, [wx, wz] = g.map.wind, v = Math.hypot(wx, wz), slow = calm ? 0.3 : 1, gust = 0.75 + 0.25 * Math.sin(time * 0.5) * Math.sin(time * 0.23 + 1), way = Math.atan2(-wx, -wz);
  for (let i = 0, n = Math.round((touch ? 340 : 850) * gust); i < n; i++) {
    const low = i % 3 === 0, x = wrap(i * 7.31 + time * wx * slow * (0.8 + (i % 7) * 0.07), eye[0], L), z = wrap(i * 4.77 + time * wz * slow * (0.8 + (i % 5) * 0.09), eye[2], L), floor = groundAt(g.map, x, z), y = low ? floor + 0.15 + ((i * 0.37) % 1) * 0.9 : wrap(i * 3.17 - time * (0.9 + (i % 5) * 0.2) * slow, eye[1] + 2, 14);
    if (Math.hypot(x - eye[0], y - eye[1], z - eye[2]) < 2 || y < floor || (around(g.map, x, z).some((b) => b.h > y && (b.under ?? -9) < y + 6 && Math.abs(b.x - x) < b.w && Math.abs(b.z - z) < b.d))) continue;
    put(list, [x, y + Math.sin(time * 2 * slow + i) * 0.12, z], [way, -0.12 + 0.1 * Math.sin(i), 0], [0.035, 0.035, 0.1 + v * 0.05], [1.5, 1.6, 1.75], { plain: 1 });
  }
}
function snowfall(list, eye, time) {
  if (g.map.wind) return blizzard(list, eye, time);
  const L = 28, H = 16, wrap = (v, c, size) => c + ((((v - c) % size) + size * 1.5) % size) - size / 2;
  for (let i = 0; i < (touch ? 220 : 460); i++) {
    const a = i * 12.9898, slow = calm ? 0.4 : 1, x = wrap(i * 7.31 + time * 0.9 * slow + Math.sin(time * 0.8 * slow + i) * 0.5, eye[0], L), z = wrap(i * 4.77 + Math.cos(time * 0.6 * slow + i * 2) * 0.5, eye[2], L), y = wrap(i * 3.17 - time * (1.7 + (i % 5) * 0.22) * slow, eye[1] + 3, H);
    if (Math.hypot(x - eye[0], y - eye[1], z - eye[2]) < 2.2 || y < groundAt(g.map, x, z) || (around(g.map, x, z).some((b) => b.h > y && Math.abs(b.x - x) < b.w && Math.abs(b.z - z) < b.d))) continue;
    put(list, [x, y, z], [a + time * slow, a, 0], [0.09, 0.1, 0.17], [1, 1, 1], { plain: 1, flash: 0.5 });
  }
}
const tops = new WeakMap();
/** How high the highest roof is that is taken off to look in from above. */
function roofOf(map) { const whole = map.whole ?? map; if (!tops.has(whole)) tops.set(whole, Math.max(...whole.boxes.filter((b) => b.roof).map((b) => b.h), 0) || 99); return tops.get(whole); }
const lifts = new WeakMap();
/** How much higher the sky has to be than over a small arena: above the tallest thing there, and above where we look round the place from. */
function liftOf(map) {
  const whole = map.whole ?? map;
  if (!lifts.has(whole)) lifts.set(whole, Math.max(0, Math.max(...whole.boxes.map((b) => b.h), 0) + 14 - 15, Math.min(70, whole.size * 1.15) * 0.62 * 1.2 + 8 - 15));
  return lifts.get(whole);
}
let last = 0;
let slow = 0; // pictures in a row that took too long, more or less
let frames = 0, counted = 0;
const name0 = $('version').textContent;
/** In a match online, the corner also shows the round trip to whoever runs it, and the frame rate. A test build always shows the rate, how buildings are drawn, and how sharp the picture still is. */
function gauge(now) {
  frames++;
  if (now - counted < 1000) return;
  const rate = Math.round((frames * 1000) / (now - counted));
  frames = 0;
  counted = now;
  if (!$('version').classList.contains('old')) $('version').textContent = mode !== 'play' || !(ALPHA || (net?.playing && net instanceof Guest)) ? name0 : `${name0}${net?.playing && net instanceof Guest ? ` · ${Math.round(net.ping * 1000)} ms` : ''} · ${rate} fps${ALPHA ? ` · ${STEPS[lookOf()][0]} · ${Math.round(quality * 100)}% sharp` : ''}`;
}
function frame(now) {
  requestAnimationFrame(frame); // first, so that one bad frame can't stop the game
  if (intro.on) { last = now; return sound.music(null); } // nothing of ours can be seen
  if (gated()) { last = now; canvas.classList.add('tall'); return shoal.draw(Math.round(innerWidth * quality), Math.round((canvas.clientHeight || innerHeight) * quality), calm ? 20 : now / 1000); }
  gauge(now);
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  draw();
  if (mode === 'play') { hud(self()); playedFor(dt); }
  showPlan();
  // Drop resolution a notch if the phone can't keep up.
  slow = dt > 0.024 && dt < 0.09 ? slow + 1 : Math.max(0, slow - 0.5);
  usual += (dt - usual) * 0.05;
  if (slow > 45 && turning < 2) { // first how sharp it is, then how soon what is far off gets simpler. If one makes no difference, it goes back to how it was
    const vain = lately && usual > lately * 0.93;
    if (vain) { if (!turning) quality = sharpest(); else gfx.detail = plainest(); turning++; lately = 0; }
    if (!turning && quality <= 0.8) { turning = 1; lately = 0; }
    if (turning === 1 && gfx.detail <= 0.45) turning = 2;
    if (turning < 2) { lately = usual; if (!turning) quality *= 0.82; else gfx.detail *= 0.8; } // neither helps: the browser is holding us back, to save its battery say, or it isn't the drawing
    slow = 0;
  }
}
if (gfx) {
  mapId = (MAPS.find((m) => m.id === store('cod-map')) ?? (store('cod-map')?.startsWith('m') && saved('cod-map-doc') && holdMap(saved('cod-map-doc'))) ?? MAPS[0])?.id ?? 'flats';
  level = LEVELS.find(([l]) => l === store('cod-level'))?.[0] ?? level;
  if (isAssault(store('cod-field'))) field = store('cod-field');
  try { rules = keptRules(JSON.parse(store('cod-rules'))); } catch { /* keep the normal ones */ }
  showTune();
  showMap();
  career = { points: Number(saved('cod-career')?.points) || 0, stats: together(saved('cod-career')?.stats) };
  served = saved('cod-served');
  prized = new Set((saved('cod-feats') ?? []).filter?.((w) => typeof w === 'string') ?? []);
  if (!store('cod-heaped')) { store('cod-heaped', '1'); if (codOf(career.stats)) report({ k: 'cod', n: Math.min(20000, codOf(career.stats)), before: true }); } // from before there was a count
  if (saved('cod-pending')?.facts) add(saved('cod-pending'));
  { const w = saved('cod-world'); if (!world && Array.isArray(w?.top)) { world = { ...w, today: 0, top: w.top.filter(cook) }; showWorld(); } }
  mineFar = saved('cod-waves') ?? {};
  beaten = Math.max(+store('cod-beaten') || 0, ...Object.values(mineFar).flatMap((m) => Object.values(m)).map((n) => n - 1));
  setTune({ off: '', old: 'old' }[store('cod-music')] ?? 'dive');
  master = store('cod-master') !== 'off';
  if (store('cod-flak') === 'off') $('flak').click();
  if (store('cod-scars') === 'off') $('scars').click();
  if (store('cod-harm') === 'off') $('harm').click();
  if (store('cod-mates') === 'off') $('mates').click();
  if (touch && store('cod-finger') === 'on') $('finger').click();
  setGore((store('cod-gore') ?? '1') === '1');
  setLook(+(store('cod-look') ?? (touch ? 1 : 2)));
  document.body.classList.toggle('touch', touch);
  showAccount();
  goHome();
  const life = asksLife(), shown = /^#arena=([\w-]{6,20})$/.exec(location.hash)?.[1], assault = location.hash === '#assault', invited = shown || life || assault ? '' : tidyCode(location.hash.slice(1));
  if (shown) visitMade(shown);
  if (invited.length === 5) meet(invited);
  if (life) codLife(LIVES[location.hash]); // from /codlife or /codlifetrivia
  arrive();
  if (assault) askLevel(field); // from /assault
  else if (!life && !shown && !invited && !resumed()) gate();
  if (tuneful && !sound.isMuted()) sound.unlock(); // most browsers wait for a tap, but not all, and it can be fetched meanwhile
  requestAnimationFrame((t) => { try { frame(t); } finally { document.body.classList.remove('loading'); } }); // with something behind it
} else {
  document.body.classList.remove('loading');
  watch();
  showMenu('This browser can’t show 3D', 'Cod needs WebGL 2. Try a newer browser.');
}
window.__cod = { scars, slivers, show: (game) => enter(game, 0, true), get ocean() { return ocean; }, get fly() { return fly; }, get rig() { return rig; }, game: () => g, net: () => net, seat: () => seat, input, react, pinned, gore, mode: () => mode, quality: () => quality, editor }; // for automated checks
