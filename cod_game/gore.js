// What happens to a cod that loses, when gore is switched on. Only drawing: it never touches
// the match, and every device makes its own. Every scrap of it is a cod: slabs of one, thin
// ones for bones, strings of small ones for guts, and red ones for blood.
import { dress, loosened } from './gear.js';
import { BUILDS } from './skin.js';
import { around, floorAt } from './dig.js';
import { groundAt, slopeAt } from './maps.js';
import { put } from './gl.js';
import { lie } from './world.js';
import { WARD, drawWard } from './props.js';
import { COVER } from './sim.js';
import { shroud } from './ghillie.js';
import { BURN, CRATER, CUT, HOLE, STUMP, SLICE, TAILLESS as NO_TAIL, THROUGH, USUAL, EACH, newHarm, placeOn, tall } from './harm.js';
/** How big each kind of shot is, [w, h, l]: the same in the air and stuck in somebody. */
export const AMMO = { shot: [0.11, 0.145, 0.38], mini: [0.085, 0.11, 0.3], smg: [0.065, 0.085, 0.24], pellet: [0.09, 0.115, 0.32], copter: [0.1, 0.12, 1.3], spit: [0.3, 0.34, 0.5] };

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const BLOOD = [0.72, 0.02, 0.03], DARK = [0.5, 0.01, 0.02], MEAT = [0.86, 0.24, 0.24], GUT = [0.93, 0.5, 0.52], BONE = [0.98, 0.94, 0.83], WHITE = [1, 1, 0.97];
/** How much of everything there is: 0 as usual, 1 as it was at first ("Full gore"), 2 more than anybody needs ("Red tide"). n: drops, big: their size and their stains',
 *  pool: what is left on the floor, spurt: for how long a cut pumps, bits: loose pieces. most: how many there may be at once. */
const LEVELS = [
  { n: 0.3, big: 0.55, pool: 0.62, spurt: 0.22, bits: 0.35, most: { drops: 240, chunks: 80, stains: 320, ropes: 3 } },
  { n: 1, big: 1, pool: 1, spurt: 1, bits: 1, most: { drops: 520, chunks: 110, stains: 800, ropes: 9 } },
  { n: 1.9, big: 1.15, pool: 1.5, spurt: 1.7, bits: 1.6, most: { drops: 950, chunks: 170, stains: 1300, ropes: 14 } },
];
const BLOWN = { ...LEVELS[0], n: 0.5, big: 0.62, pool: 0.9, bits: 0.85 }; // the usual, for whoever is blown to pieces
/** What kills people how, in gore.js's own words. how: from the match. gun: what fired it (arsenal.js). cuts: was it a blade that cuts? */
export function manner(how, gun = null, cuts = false) {
  if (cuts || ['plate', 'saw', 'dart'].includes(how)) return 'plate';
  if (how === 'bow') return 'rail'; // spiked to a wall
  if (how === 'deep') return 'hole';
  if (how === 'shatter') return 'zap'; // ice, so nothing wet: main.js has the pieces
  if (['rocket', 'keg', 'lob', 'salvo', 'tank', 'pop', 'charge', 'sticky', 'teller'].includes(how)) return 'rocket';
  if (['nade', 'codmore', 'codty'].includes(how)) return 'nade';
  if (how === 'shotgun') return 'shell';
  if (gun && /\.50/.test(gun.name) && how === gun.kind) return 'huge';
  return ['slap', 'shell', 'both', 'rail', 'zap', 'squash'].includes(how) ? how : 'shot';
}
/** Does that blow somebody to pieces, or only knock them over? far: metres. */
export const bursts = (how, far = 0) => how === 'huge' || how === 'mist' || (how === 'shell' && far < 4) || (how === 'both' && far < 6) || (['rocket', 'nade'].includes(how) && far <= 1.7);
// Parts of the body: the kind gl.js knows, and where along the cod its middle is.
const WORN = { 0: [-0.42, 0.34], 4: [-0.45, -0.24], 5: [-0.22, -0.02], 6: [-0.02, 0.14], 7: [0.16, 0.36], 8: [-0.2, 0.34], 14: [-0.42, 0.34], 15: [-0.42, 0.34], 17: [-0.42, 0.34], 18: [-0.42, 0.14], 19: [-0.42, -0.04], 20: [0.02, 0.34], 21: [-0.42, 0.34], 22: [-0.42, 0.34] }; // how much of a gilled suit is still on each piece
const HEAD = [4, -0.35], CHEST = [5, -0.13], BELLY = [6, 0.06], TAIL = [7, 0.32], HEADLESS = [8, 0.1], LUMP = [9, 0], LEFT = [14, 0], RIGHT = [15, 0], BACKLESS = [17, 0], TAILLESS = [18, -0.12], FRONT_HALF = [19, -0.24], BACK_HALF = [20, 0.16], WHOLE = [0, 0], TOP = [21, 0], BOTTOM = [22, 0];
const COOKED = [0.98, 0.95, 0.87], CHAR = [0.14, 0.1, 0.09];

const FRONT = [11, -0.23], WAIST = [12, -0.03], BACK = [13, 0.15];
const ENDS = { 4: [FRONT], 5: [FRONT, WAIST], 6: [WAIST, BACK], 7: [BACK], 8: [FRONT], 18: [BACK], 19: [WAIST], 20: [WAIST] };

export function createGore() {
  let drops = [], chunks = [], ropes = [], stains = [], puffs = [], mists = [];
  let level = 0, q = LEVELS[0], marking = true; // how much, and whether wounds are where they were made
  const harm = newHarm(), when = new Map(); // and when each was last hit
  let row = 0, girth = 1; // the wounds of whoever is coming apart, and how big they were
  const stuck = new Map(); // small cod lodged in people: id → [{ along, side, up, yaw, tint }]
  const struck = new Map(); // where each was last hit: along the body, and up it
  const eyes = new Map(); // what has become of people's eyes: id → { 1: right, -1: left }, each 'dangling', 'popped' or 'burst'
  const blindOf = (id) => { const s = eyes.get(id); return s ? (s[1] ? 1 : 0) + (s[-1] ? 2 : 0) : 0; };
  let blind = 0; // the eyes missing from whoever is coming apart
  let look = null; // the skin of whoever is coming apart
  const burnt = new Map(); // how singed each one is, 0 to 1
  let changed = true, now = 0;
  let wards = []; // shields of cod who have just died behind them: { x, y, z, yaw, t, splats }
  const HOLDS = 0.6; // seconds one is there to be splattered, before it goes
  const later = []; // pools to start, once we know the arena
  const trim = (list, n) => { if (list.length > n) list.splice(0, list.length - n); };

  const corpseLike = (more) => !!more?.corpse;
  /** Blood in the air. way: a direction it mostly goes, and how strongly. */
  /** Bursts are held in: past a point, more force adds only a little more spread, or a death paints the whole street. */
  const held = (v, from, by) => (Math.abs(v) > from ? Math.sign(v) * (from + (Math.abs(v) - from) * by) : v);
  function drip(n, x, y, z, power, way = [0, 0, 0], size = 0.12) {
    [n, power, way, size] = [Math.round(held(n, 45, 0.45)), held(power, 1.5, 0.35), way.map((v) => held(v, 2.5, 0.35)), Math.min(size, 0.11) * q.big];
    n = Math.floor(n * q.n + Math.random());
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), u = Math.random() ** 0.6 * power, k = rnd(0.3, 1.25);
      drops.push({ x, y, z, vx: Math.cos(a) * u + way[0] * k, vy: rnd(-0.1, 0.9) * power * 0.8 + way[1] * k, vz: Math.sin(a) * u + way[2] * k, size: size * rnd(0.35, 1.5), life: 3 });
    }
    trim(drops, q.most.drops);
  }
  /** A puff of it, where something went in or came out. */
  function mist(x, y, z, [vx, vy, vz], big = 1, lasts = 0.42) { mists.push({ x, y, z, vx, vy, vz, big, t: 0, lasts }); trim(mists, 110); } // lasts: seconds
  /** Something solid flying off. */
  function chunk(part, tint, size, at, v, more) {
    const whole = size === 2.1; if (whole) size *= girth;
    if (whole && !more?.shape && look) { const [, w, h, l] = BUILDS[look.build]; more = { ...more, shape: [(0.343 * w) / l, (0.452 * h) / l] }; size *= l; }
    const c = { suit: whole ? look?.suit : undefined, kind: part[0], mid: part[1], blind: whole || corpseLike(more) ? blind : 0, row: whole || corpseLike(more) ? row : 0, skin: look?.paint, tint, size, x: at[0], y: at[1], z: at[2], vx: held(v[0], 2.5, 0.35), vy: held(v[1], 4, 0.5), vz: held(v[2], 2.5, 0.35), rot: [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)], turn: [rnd(-9, 9), rnd(-12, 12), rnd(-7, 7)], life: rnd(9, 14), spurt: 0, wet: 0, phase: rnd(0, 50), hits: 0, ...more };
    chunks.push(c);
    trim(chunks, q.most.chunks);
    return c;
  }
  /** Guts: a string of cod, nose to tail, that hangs and drags. a and b are chunks it is still stuck to. */
  function rope(at, v, n, a, b) {
    if (!level && Math.random() < 0.4) return;
    ropes.push({ a, b, free: rnd(0.5, 1.6), life: rnd(8, 12), thick: rnd(0.8, 1.2), nodes: Array.from({ length: n }, () => ({ x: at[0] + rnd(-0.1, 0.1), y: at[1] + rnd(-0.1, 0.1), z: at[2] + rnd(-0.1, 0.1), vx: v[0] + rnd(-2, 2), vy: v[1] + rnd(0, 2), vz: v[2] + rnd(-2, 2) })) });
    trim(ropes, q.most.ropes);
  }
  const scraps = (n, at, power, way, make) => { [n, power, way] = [Math.round(held(n, 6, 0.55) * q.bits), held(power, 1.5, 0.35), way.map((v) => held(v, 2, 0.35))]; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), u = rnd(0.2, 1) * power; make([at[0] + rnd(-0.2, 0.2), at[1] + rnd(-0.2, 0.3), at[2] + rnd(-0.2, 0.2)], [Math.cos(a) * u + way[0] * rnd(0.2, 1), rnd(0.25, 1) * power * 0.85 + way[1], Math.sin(a) * u + way[2] * rnd(0.2, 1)]); } };
  const meat = (tint, lo, hi) => (at, v) => chunk(LUMP, tint, rnd(lo, hi), at, v, { shape: [rnd(0.4, 0.75), rnd(0.35, 0.7)] });
  const bone = (at, v) => chunk([0, 0], BONE, rnd(0.2, 0.42), at, v, { shape: [0.09, 0.11], plain: 1 });
  const eye = (at, v) => chunk([0, 0], WHITE, 0.17, at, v, { shape: [0.85, 0.95], eye: true });

  function stain(map, x, z, size, more) {
    if (Math.abs(x) > map.size || Math.abs(z) > map.size) return;
    const deck = more?.at === undefined ? 0 : floorAt(map, x, z, more.at); // on an upper floor
    stains.push({ x, z, size, deck: deck > groundAt(map, x, z) + 0.05 ? deck : null, a: rnd(0, TAU), lift: 0.04 + (stains.length % 50) * 0.001, tint: Math.random() < 0.4 ? DARK : BLOOD, t: now, ...more });
    trim(stains, q.most.stains);
    changed = true;
  }
  /** The side of whatever wall a moving point has just gone into: [axis, direction, where], or null. */
  function wall(map, p, dt) {
    const lim = map.size;
    if (Math.abs(p.x) > lim) return ['x', -Math.sign(p.x), Math.sign(p.x) * lim];
    if (Math.abs(p.z) > lim) return ['z', -Math.sign(p.z), Math.sign(p.z) * lim];
    for (const b of around(map, p.x, p.z)) {
      if (p.y > b.h || p.y < (b.under ?? -9) || Math.abs(p.x - b.x) > b.w || Math.abs(p.z - b.z) > b.d) continue;
      if (Math.abs(p.x - p.vx * dt - b.x) >= b.w) { const s = Math.sign(p.x - p.vx * dt - b.x); return ['x', s, b.x + s * b.w]; }
      if (Math.abs(p.z - p.vz * dt - b.z) >= b.d) { const s = Math.sign(p.z - p.vz * dt - b.z); return ['z', s, b.z + s * b.d]; }
      return ['y', 1, b.h];
    }
    return null;
  }
  /** Blood on a wall, which runs down it. */
  function paint(map, p, [axis, side, where], size) {
    const [x, z] = axis === 'x' ? [where + side * 0.07, p.z] : [p.x, where + side * 0.07];
    stains.push({ x, z, y: p.y, size, up: axis, a: rnd(0, TAU), lift: 0, tint: Math.random() < 0.4 ? DARK : BLOOD, t: now, run: Math.random() < 0.55 ? rnd(0.3, 1.5) : 0, floor: Math.max(0, p.y - groundAt(map, p.x, p.z)) });
    trim(stains, q.most.stains);
    changed = true;
  }

  /** Has a moving point just come up against the inside of a shield? Then it goes back in, towards the open side. Returns the shield. */
  function caught(p, dt, shields) {
    for (const w of shields) {
      const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz);
      if (d < WARD - 0.12 || d > WARD + 1.3 || Math.hypot(dx - p.vx * dt, dz - p.vz * dt) > WARD || p.y > w.y + 0.5) continue;
      const a = Math.atan2(-dx, -dz) - w.yaw, off = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(off) > COVER) continue;
      const speed = Math.hypot(p.vx, p.vz) * 0.45, k = (WARD - 0.16) / d;
      p.x = w.x + dx * k; p.z = w.z + dz * k;
      p.vx = Math.sin(w.yaw) * speed * rnd(0.7, 1.3) - Math.cos(w.yaw) * speed * rnd(-0.3, 0.3); // out of the back
      p.vz = Math.cos(w.yaw) * speed * rnd(0.7, 1.3) + Math.sin(w.yaw) * speed * rnd(-0.3, 0.3);
      if (w.splats && w.splats.length < 70) w.splats.push([off, Math.max(-0.6, p.y - w.y), rnd(0.12, 0.3) + Math.min(0.25, (p.size ?? 0.1) * 0.6)]);
      return w;
    }
    return null;
  }

  /** Put it where it was made. near: how far off the shooter was. */
  function wound(e, how, at, dx, dz, n, { dims, bore, near, cuts, frag }) {
    if (!marking) return;
    when.set(e.id, now);
const s = dims[2] / 2.1, most = Math.max(USUAL, Math.min(EACH, Math.round(USUAL * s * s))); // a bullet makes the same hole in a giant, which has room for many more of them
    const p = placeOn(e, dims, at, dx, dz), some = (r) => ({ ...p, z: Math.max(-0.42, Math.min(0.4, p.z + rnd(-r, r))), y: Math.max(-0.13, Math.min(0.15, p.y + rnd(-r, r) * 0.6)) });
    const add = (kind, where, r, turn) => harm.add(e.id, kind, where, kind === SLICE ? r / Math.sqrt(s) : r / s, turn, most), off = () => add(NO_TAIL, { ...p, z: STUMP }, 0.01);
    if (how === 'shot') {
      if (bore?.through && !bore.clean && p.z > 0.2 && s < 1.5) off(); else add(bore?.through ? THROUGH : HOLE, p, bore?.r ?? 0.025);
    } else if (how === 'shell') {
      if (near < 5) add(CRATER, p, 0.075 - near * 0.006);
      for (let i = 0; i < Math.min(near < 5 ? 3 : 4, n) * Math.min(2, s); i++) add(HOLE, some((0.05 + Math.min(0.2, near * 0.02)) / s), rnd(0.014, 0.02));
    } else if (how === 'slap') {
      if (!cuts) return;
      if (p.z > 0.24 && s < 1.5) off();
      else if (p.z > -0.28 && Math.random() < (s > 1.25 ? 0.7 : 0.25)) { const up = p.y > -0.01; add(SLICE, { ...p, y: (up ? 1 : -1) * tall(p.z) * rnd(0.3, 0.6) }, 0.2); }
      else add(CUT, some(0.08), rnd(0.13, 0.19), rnd(0.1, 0.9));
    } else {
      add(BURN, some(0.15), rnd(0.14, 0.2));
      for (let i = 0; i < (frag ? 4 : 2) * Math.min(2, s); i++) add(HOLE, some(0.3), rnd(0.014, 0.026));
      if (!frag) add(CRATER, some(0.2), rnd(0.035, 0.05));
    }
  }

  return {
    /** Whoever is about to die is behind a shield, facing yaw. */
    ward(e, yaw) { wards.push({ x: e.x, y: e.y + 0.8, z: e.z, yaw, t: 0, splats: [] }); trim(wards, 6); },
    /** 0 to 2: see LEVELS. */
    get level() { return level; }, set level(v) { if (v === level) return; level = v; q = LEVELS[v]; },
    /** Are wounds to be where they were made? */
    get marking() { return marking; }, set marking(on) { marking = on; harm.clear(); },
    harm,
    /** In full health again: patched up. */
    mend(id) { if (harm.row(id) && now - (when.get(id) ?? -9) > 1.5) harm.leave(id); },
    clear() { wards = []; drops = []; chunks = []; ropes = []; stains = []; puffs = []; mists = []; harm.clear(); row = 0; stuck.clear(); burnt.clear(); struck.clear(); eyes.clear(); changed = true; },
    /** A new life: nothing sticking out, nothing singed. */
    heal(id) { harm.leave(id); stuck.delete(id); burnt.delete(id); struck.delete(id); eyes.delete(id); },
    /** Which eyes somebody has lost, as `put` wants it. */
    blind: blindOf,
    /** Shot in the eye: side 1 is its right. It comes out on its stalk, comes off, or just bursts. A dangling one can still be shot off. */
    eye(e, side, [dx, dz], how = '') {
      const mine = eyes.get(e.id) ?? eyes.set(e.id, {}).get(e.id), was = mine[side], [fx, fz] = [-Math.sin(e.yaw), -Math.cos(e.yaw)], at = [e.x + fx * 0.81 - fz * side * 0.24, e.y + 1, e.z + fz * 0.81 + fx * side * 0.24], luck = Math.random();
      if (was && was !== 'dangling') return drip(6, ...at, 1.6, [dx * 3, 1, dz * 3], 0.07);
      mine[side] = how || (was ? 'popped' : luck < (level ? 0.5 : 0.35) ? 'dangling' : luck < 0.8 ? 'popped' : 'burst');
      look = null;
      drip(16, ...at, 2.2, [-dx * 3, 1.6, -dz * 3], 0.08);
      if (mine[side] === 'popped') { eye(at, [-dx * 2 - fz * side * 2.4, 3.6, -dz * 2 + fx * side * 2.4]); scraps(3, at, 1.8, [0, 1, 0], meat(MEAT, 0.05, 0.1)); }
      if (mine[side] === 'burst') scraps(7, at, 2.6, [-dx, 1.4, -dz], (p, v) => chunk([0, 0], WHITE, rnd(0.05, 0.1), p, v, { shape: [0.8, 0.6], plain: 1 }));
    },
    singed: (id) => burnt.get(id) ?? 0,
    /** Ground that has just been blown away takes its stains with it. */
    clean(x, z, r) { const n = stains.length; stains = stains.filter((s) => Math.hypot(s.x - x, s.z - z) > r); changed ||= stains.length !== n; },

    /** A wound, by what made it: 'shot', 'slap' or 'blast'. dx, dz: the way it was going. ammo: the shooter's colour. */
    hit(e, how, x, y, z, dx, dz, tint, ammo, far = 1, size = AMMO.shot, { dims = [0.72, 0.95, 2.1], mid = 0.8, bore = null, near = 9, cuts = false, lodge = true, frag = false } = {}) {
      wound({ ...e, y: e.y + mid }, how, [x, y, z], dx, dz, far, { dims, bore, near, cuts, frag });
      if (!level) mist(x - dx * 0.15, y, z - dz * 0.15, [-dx * 1.3, 0.7, -dz * 1.3], how === 'shell' || bore?.huge ? 1.5 : how === 'slap' && !cuts ? 0.6 : 1);
      const at = [x, y, z], [fx, fz] = [-Math.sin(e.yaw), -Math.cos(e.yaw)];
      const along = Math.max(-0.75, Math.min(0.75, (x - e.x) * fx + (z - e.z) * fz));
      struck.set(e.id, { along, up: y - e.y - 0.8 });
      look = null;
      if (how === 'shot') { // it goes in, and stays in, with its tail out
        const list = stuck.get(e.id) ?? stuck.set(e.id, []).get(e.id);
        const side = dx * -fz + dz * fx > 0 ? -1 : 1;
        if (lodge || !marking) list.push({ along: Math.max(-0.6, Math.min(0.6, along + rnd(-0.12, 0.12))), side: side * rnd(0.42, 0.5), up: rnd(-0.16, 0.24), yaw: Math.atan2(-dx, -dz) - e.yaw + (Math.random() < 0.5 ? 1 : -1) * rnd(0.35, 0.95), pitch: rnd(-0.55, 0.3), tint: ammo, size });
        trim(list, 7);
        drip(10, ...at, 1.4, [-dx * 3.5, 1, -dz * 3.5], 0.08);
        drip(14, ...at, 1.6, [dx * 8, 0.8, dz * 8], 0.1); // straight out of the back
        if (level || bore?.r > 0.03) scraps(1, at, 1.5, [dx * 6, 0.6, dz * 6], meat(tint, 0.08, 0.16));
      } else if (how === 'shell') { // a pattern of small ones, each in its own hole. far: how many
        const list = stuck.get(e.id) ?? stuck.set(e.id, []).get(e.id), side = dx * -fz + dz * fx > 0 ? -1 : 1, n = Math.min(7, far);
        if (!marking || lodge) for (let k = 0; k < n; k++) list.push({ along: rnd(-0.55, 0.55), side: side * rnd(0.36, 0.46), up: rnd(-0.22, 0.28), yaw: Math.atan2(-dx, -dz) - e.yaw + rnd(-0.4, 0.4), pitch: rnd(-0.4, 0.4), tint: ammo, size: AMMO.pellet });
        trim(list, 14);
        drip(8 + far * 3, ...at, 2.4, [dx * 7, 1.4, dz * 7], 0.1);
        scraps(1 + (far >> 2), at, 2, [dx * 6, 1, dz * 6], meat(tint, 0.08, 0.2));
      } else if (how === 'slap' && cuts) drip(16, ...at, 2, [dx * 6, 1.4, dz * 6], 0.09); else if (how === 'slap') { // blunt: spit, teeth and scales
        drip(9, ...at, 2.4, [dx * 7, 2, dz * 7], 0.09);
        scraps(5, at, 2.6, [dx * 6, 1.4, dz * 6], (p, v) => chunk([0, 0], BONE, rnd(0.06, 0.1), p, v, { shape: [0.5, 0.6], plain: 1 })); // teeth
        scraps(9, at, 3, [dx * 4, 1, dz * 4], (p, v) => chunk([0, 0], tint, rnd(0.07, 0.13), p, v, { shape: [0.9, 0.08], plain: 1 })); // scales
      } else { // a blast: ragged, and singed
        burnt.set(e.id, Math.min(1, (burnt.get(e.id) ?? 0) + 0.45));
        drip(20, ...at, 4, [dx * 3, 2, dz * 3], 0.11);
        scraps(4, at, 4, [dx * 4, 2, dz * 4], meat(tint.map((v) => v * 0.4), 0.12, 0.26));
        for (let k = 0; k < (level || !frag ? 4 : 1); k++) puffs.push({ x: x + rnd(-0.4, 0.4), y: y + rnd(-0.2, 0.4), z: z + rnd(-0.4, 0.4), t: rnd(0, 0.3) });
      }
    },
    /** The end. how: what did it. dx, dz: which way it threw them. far: how far off a blast was. look: { paint, build, gear, team } of theirs. */
    kill(e, how, dx, dz, tint, far = 0, theirs = null) {
      if (level > 1 && how === 'shot' && Math.random() < 0.5) how = 'huge'; // for no good reason
      const all = bursts(how, far);
      if (!level && all) q = BLOWN;
      row = harm.leave(e.id); girth = e.big ?? 1;
      try { this.end(e, how, dx, dz, tint, far, theirs); } finally { q = LEVELS[level]; row = 0; girth = 1; }
    },
    end(e, how, dx, dz, tint, far, theirs) {
      look = theirs;
      blind = blindOf(e.id);
      for (const s of [1, -1]) if (eyes.get(e.id)?.[s] === 'dangling') eye([e.x, e.y + 0.9, e.z], [dx * 2 + rnd(-1, 1), 3, dz * 2 + rnd(-1, 1)]);
      eyes.delete(e.id);
      const at = [e.x, e.y + 0.8, e.z], [fx, fz] = [-Math.sin(e.yaw), -Math.cos(e.yaw)];
      const drift = [e.vx * 0.4, 0, e.vz * 0.4];
      const go = (along, out, up, k = 1) => [fx * along + dx * out * k + drift[0] + rnd(-1.2, 1.2), up + rnd(0, 1.6), fz * along + dz * out * k + drift[2] + rnd(-1.2, 1.2)];
      const spot = (along) => [at[0] + fx * along, at[1], at[2] + fz * along];
      const facing = { rot: [e.yaw, 0, 0] };
      const lodged = stuck.get(e.id) ?? [];
      stuck.delete(e.id);
      const corpse = (part, v, more) => chunk(part, tint, 2.1, at, v, { ...facing, wounds: level ? 0.62 : row ? 0.12 : 0.35, corpse: true, twitch: rnd(1.5, 4), lodged, life: rnd(12, 16), gear: part === WHOLE ? theirs?.gear : 0, face: part === WHOLE ? theirs?.face : 0, team: theirs?.team, ...more });
      if (theirs?.suit) for (let i = 0; i < 9 * Math.min(1.5, 0.5 + q.bits); i++) chunk(WHOLE, theirs.suit.tints[i % theirs.suit.tints.length], rnd(0.5, 0.8), spot(rnd(-0.5, 0.5)), go(rnd(-2, 2), rnd(1, 3), 3), { skin: null, shape: [0.16, 0.22], plain: 0.94 }); // and some of it comes loose
      for (const [colour, size, form] of loosened(theirs?.gear, theirs?.team)) chunk(WHOLE, colour, size, spot(rnd(0.4, 0.8)), go(rnd(0, 2), rnd(1, 3), 4.5), { skin: null, shape: form, plain: 0 }); // the hat comes off, whatever happens
      const { along: where = 0, up: high = 0 } = struck.get(e.id) ?? {};
      struck.delete(e.id);
      const calm = !level && !bursts(how, far);
      if (how === 'squash') { // under the tracks: flat as a fillet, and its eyes don't fit any more
        chunk(WHOLE, tint, 2.1, [at[0], e.y + 0.12, at[2]], [dx * 0.5, 0, dz * 0.5], { ...facing, shape: [0.74, 0.035], flat: true, turn: [0, 0, 0], wounds: 0.3, life: rnd(14, 18), skin: theirs?.paint });
        for (const s of [1, -1]) eye(spot(0.75), [fx * 2 + fz * s * 2, rnd(2, 3), fz * 2 - fx * s * 2]);
        drip(60, at[0], e.y + 0.2, at[2], 2.6, [dx * 3, 0.6, dz * 3], 0.1);
        scraps(5, at, 2, [dx * 2, 0.5, dz * 2], meat(tint, 0.08, 0.18));
        stain2(e, 2.6);
      } else if (how === 'mist') { // it went off against them, or a tank's shell went in: there is nothing left to fall down
        for (let i = 0; i < 46; i++) { const a = i * 2.4, u = 0.3 + (i % 7) * 0.5; mist(at[0] + rnd(-0.5, 0.5), at[1] + rnd(-0.35, 0.4), at[2] + rnd(-0.5, 0.5), [Math.cos(a) * u + dx * 1.3, rnd(0.1, 2.4), Math.sin(a) * u + dz * 1.3], rnd(1.5, 3.2), rnd(0.7, 2)); }
        drip(90, ...at, 6.5, [dx * 2, 3, dz * 2], 0.055);
        scraps(5, at, 6, [dx * 3, 2.5, dz * 3], meat(DARK, 0.05, 0.1));
        if (Math.random() < 0.3) eye(at, go(0, 3, 7)); // one of them always gets away
        stain2(e, 3);
      } else if (how === 'hole') { // a railcod: what was in the way is gone, clean through, and the rest takes a moment to hear of it
        corpse(WHOLE, [dx * 1.3, 1.1, dz * 1.3], { turn: [rnd(-0.5, 0.5), rnd(-0.4, 0.4), rnd(-1.4, 1.4)], spurt: 1.2, twitch: rnd(1, 2), wounds: 0.12 });
        for (let i = 0; i < 7; i++) mist(...spot(where), [dx * (4 + i * 2.2), rnd(-0.3, 0.8), dz * (4 + i * 2.2)], 1.1);
        drip(40, ...spot(where), 0.9, [dx * 15, 0.8, dz * 15], 0.09);
        scraps(5, spot(where), 0.8, [dx * 12, 1, dz * 12], meat(tint, 0.06, 0.14));
        stain2(e, 1.3);
      } else if (calm && (how === 'rocket' || how === 'nade')) { // the edge of a blast: thrown, in one piece, with a few bits of it in them
        corpse(WHOLE, [dx * 8, 6.5, dz * 8], { tint: how === 'nade' ? tint : tint.map((v, i) => v * 0.45 + CHAR[i] * 0.4), turn: [rnd(-7, 7), rnd(-5, 5), rnd(-6, 6)], spurt: 0.8, smoke: how === 'nade' ? 0.6 : 3, twitch: 0 });
        drip(30, ...at, 3, [dx * 6, 2, dz * 6], 0.1);
        stain2(e, 1.5);
      } else if (calm && !['plate', 'zap', 'rail', 'hole'].includes(how)) { // shot or slapped: down it goes, and that's all. The holes say the rest
        const head = where > 0.4, tail = where < -0.42, hard = ['shell', 'both'].includes(how) ? 1.7 : how === 'slap' ? 1.5 : 1;
        corpse(WHOLE, [dx * (head ? 2.2 : 3.4) * hard, head ? 1.8 : 2.4 * hard, dz * (head ? 2.2 : 3.4) * hard], { turn: head ? [rnd(-0.6, 0.6), -2.6, rnd(-2, 2)] : tail ? [(Math.random() < 0.5 ? 1 : -1) * rnd(6, 9), 0.6, 0.8] : high > 0.16 ? [0, 4.6, 0] : [rnd(-2, 2), rnd(-0.6, 0.6), rnd(-2.5, 2.5)], up: high < -0.1 || high > 0.16, spurt: how === 'slap' ? 0 : 1.6, twitch: head ? rnd(0.2, 0.5) : rnd(1.5, 3.5) });
        drip(how === 'slap' ? 12 : 26, ...spot(where), 2, [dx * 7, 1.4, dz * 7], 0.1);
        if (how === 'slap') scraps(9, spot(0.6), 2.6, [dx * 5, 1.6, dz * 5], (p, v) => chunk([0, 0], BONE, rnd(0.06, 0.1), p, v, { shape: [0.5, 0.6], plain: 1 })); // its teeth
        else mist(...spot(where + 0.1), [dx * 2.4, 1, dz * 2.4], 1.5);
        stain2(e, how === 'slap' ? 0.7 : 1.4);
      } else if ((how === 'rocket' || how === 'nade') && far > 1.7) { // caught by the edge of it: scorched or riddled, and thrown, but in one piece
        const nade = how === 'nade';
        const body = corpse(TAILLESS, [dx * 8, 6.5, dz * 8], { tint: nade ? tint : tint.map((v, i) => v * 0.3 + CHAR[i] * 0.5), skin: nade ? theirs?.paint : null, wounds: nade ? 0.95 : 0.7, turn: [rnd(-7, 7), rnd(-9, 9), rnd(-6, 6)], spurt: 1.5, smoke: nade ? 0 : 4, twitch: 0 });
        chunk(TAIL, nade ? tint : CHAR, 2.1, spot(-0.6), [dx * 4 + rnd(-3, 3), 7, dz * 4 + rnd(-3, 3)], { smoke: nade ? 0 : 3 });
        body.lodged = [...lodged, ...Array.from({ length: nade ? 8 : 0 }, () => ({ along: rnd(-0.6, 0.6), side: (Math.random() < 0.5 ? 1 : -1) * rnd(0.36, 0.46), up: rnd(-0.2, 0.3), yaw: rnd(0, TAU), pitch: rnd(-0.6, 0.6), tint: [0.42, 0.5, 0.32] }))]; // bits of the grenade
        drip(70, ...at, 5, [dx * 6, 2, dz * 6], 0.12);
        scraps(6, at, 5, [dx * 5, 2, dz * 5], nade ? bone : (p, v) => chunk([0, 0], COOKED, rnd(0.18, 0.36), p, v, { shape: [0.4, 0.3], plain: 1 }));
        if (nade) rope(at, go(0, 5, 4), 7, body);
        stain2(e, 1.8);
      } else if (how === 'rocket') { // a direct hit: cooked on the outside, gone in the middle
        const seared = tint.map((v, i) => v * 0.3 + CHAR[i] * 0.5);
        drip(120, ...at, 9, [dx * 4, 2.5, dz * 4], 0.14);
        const head = chunk(HEAD, seared, 2.1, spot(0.6), go(2, 6, 8), { spurt: 0.9, smoke: 2.5 });
        chunk(TAIL, seared, 2.1, spot(-0.6), go(-3, 6, 7), { smoke: 2.5 });
        scraps(14, at, 9, [dx * 6, 2, dz * 6], (p, v) => meat(Math.random() < 0.5 ? seared : CHAR, 0.22, 0.56)(p, v).smoke = rnd(0, 2));
        scraps(16, at, 9, [dx * 5, 3, dz * 5], (p, v) => chunk([0, 0], Math.random() < 0.3 ? [0.8, 0.55, 0.28] : COOKED, rnd(0.2, 0.46), p, v, { shape: [rnd(0.3, 0.5), rnd(0.2, 0.4)], plain: 1 })); // done to a turn
        scraps(9, at, 8, [dx * 4, 1, dz * 4], bone);
        scraps(2, spot(0.7), 6, [dx * 3, 2, dz * 3], eye);
        chunk([0, 0], BONE, 0.9, at, go(0, 5, 7), { ribs: true });
        rope(at, go(0, 5, 5), 8, head);
        for (let k = 0; k < 12; k++) puffs.push({ x: at[0] + rnd(-0.8, 0.8), y: at[1] + rnd(-0.3, 0.8), z: at[2] + rnd(-0.8, 0.8), t: rnd(0, 0.4) });
        stain2(e, 2.4);
      } else if (how === 'nade') { // from underneath: the back goes up like a lid, and everything else falls out
        drip(130, at[0], e.y + 0.4, at[2], 5, [dx * 2, 7, dz * 2], 0.14);
        const hull = chunk(BACKLESS, tint, 2.1, at, go(0, 2, 8.5), { ...facing, turn: [rnd(-1.5, 1.5), rnd(5, 9) * (Math.random() < 0.5 ? 1 : -1), rnd(-3, 3)], spurt: 1.8 });
        rope(at, go(0, 2, 6), 14, hull);
        rope(at, go(1, 3, 5), 11, hull);
        rope(at, go(-1, 3, 4), 9);
        rope(at, go(0, 4, 3), 7);
        scraps(5, at, 4.5, [dx * 2, 3, dz * 2], (p, v) => chunk([0, 0], Math.random() < 0.5 ? [0.45, 0.14, 0.1] : [0.66, 0.05, 0.12], rnd(0.3, 0.5), p, v, { shape: [0.45, 0.4], plain: 1 })); // organs
        scraps(9, at, 7, [dx * 3, 2, dz * 3], meat(tint, 0.14, 0.34));
        scraps(12, at, 7.5, [dx * 3, 2, dz * 3], bone);
        stain2(e, 2.8);
      } else if (how === 'slap' && dx * fx + dz * fz < 0.4) { // in the face: flat as a flounder, with its eyes out
        const flat = chunk([0, 0], tint, 2.1, [at[0], e.y + 0.9, at[2]], go(0, 5, 2.6), { ...facing, shape: [0.78, 0.13], wounds: 0.45, flat: true, turn: [rnd(5, 9), 0, 0], spurt: 0.7 });
        for (const s of [1, -1]) { // still attached
          const ball = eye([...spot(0.7)], [fx * 6 + fz * s * 2.5 + dx * 2, rnd(3, 4.5), fz * 6 - fx * s * 2.5 + dz * 2]);
          rope(spot(0.6), [fx * 3, 2, fz * 3], 5, ball, flat);
        }
        drip(46, ...spot(0.6), 3.4, [fx * 5 + dx * 3, 1.5, fz * 5 + dz * 3], 0.11);
        scraps(11, spot(0.7), 3.5, [fx * 4, 2, fz * 4], (p, v) => chunk([0, 0], BONE, rnd(0.07, 0.12), p, v, { shape: [0.5, 0.6], plain: 1 }));
        stain2(e, 1.6);
      } else if (how === 'slap') { // from behind: the head comes clean off
        chunk(HEAD, tint, 2.1, spot(0.7), go(1, 10, 6), { ...facing, spurt: 1 });
        const body = chunk(HEADLESS, tint, 2.1, at, go(0, 1.5, 2.4), { ...facing, turn: [rnd(-1, 1), rnd(2, 4), rnd(-1, 1)], spurt: 3.2, jet: true });
        drip(70, ...spot(0.5), 4, [dx * 4, 4, dz * 4], 0.13);
        scraps(5, spot(0.5), 4, [dx * 4, 1, dz * 4], meat(tint, 0.12, 0.28));
        rope(spot(0.45), go(0, 5, 4), 6, body);
        stain2(e, 2.4);
      } else if (how === 'plate' && !far) { // level: the top slides off, and nobody is more surprised than the bottom
        const [rx, rz] = [-fz, fx], side = dx * rx + dz * rz > 0 ? 1 : -1;
        const top = chunk(TOP, tint, 2.1, at, [dx * 5 + drift[0], 3.6, dz * 5 + drift[2]], { ...facing, slab: true, turn: [rnd(-0.6, 0.6), rnd(-0.6, 0.6), side * 2.6], spurt: 0.6 });
        const low = chunk(BOTTOM, tint, 2.1, at, [dx * 0.8 + drift[0], 0.6, dz * 0.8 + drift[2]], { ...facing, slab: true, turn: [0.2, 0, 0], spurt: 2.4, jet: true });
        drip(60, ...at, 1.4, [dx * 11, 0.9, dz * 11], 0.11);
        rope(at, [dx * 3, 2, dz * 3], 8, top, low);
        stain2(e, 2.1);
      } else if (how === 'plate' && Math.abs(dx * fx + dz * fz) < 0.55) { // on its edge, from the side: a clean chop
        chunk(FRONT_HALF, tint, 2.1, spot(0.45), [fx * 1.8 + dx * 1.4, 1.8, fz * 1.8 + dz * 1.4], { ...facing, turn: [0.9, -0.8, rnd(-1, 1)], spurt: 2 });
        chunk(BACK_HALF, tint, 2.1, spot(-0.35), [-fx * 1.8 + dx * 1.4, 1.8, -fz * 1.8 + dz * 1.4], { ...facing, turn: [-0.9, 0.8, rnd(-1, 1)], spurt: 2 });
        drip(60, ...at, 1.4, [dx * 10, 2.4, dz * 10], 0.11);
        stain2(e, 2);
      } else if (how === 'plate') { // and from the front or behind: into two sides
        const [rx, rz] = [-fz, fx];
        for (const [part, s] of [[LEFT, -1], [RIGHT, 1]]) chunk(part, tint, 2.1, [at[0] + rx * s * 0.03, at[1], at[2] + rz * s * 0.03], [rx * s * 2.2 + dx * 1.5, 1.6, rz * s * 2.2 + dz * 1.5], { ...facing, turn: [s * -0.4, 0, s * -2.4], spurt: 1.2, open: s });
        drip(60, ...at, 1.2, [dx * 10, 3, dz * 10], 0.11);
        stain2(e, 2);
      } else if (how === 'zap') { // cooked, so nothing wet about it: main.js has the body (done)
      } else if (how === 'both' && far < 6) { // both barrels, close: nothing left between the head and the tail
        drip(190, ...at, 6, [dx * 17, 3, dz * 17], 0.16);
        const head = chunk(HEAD, tint, 2.1, spot(0.7), go(3.5, 11, 6.5), { ...facing, spurt: 1.6 });
        const tail = chunk(TAIL, tint, 2.1, spot(-0.7), go(-3.5, 11, 5.5), { ...facing, spurt: 1.4 });
        scraps(24, at, 5, [dx * 13, 2, dz * 13], meat(tint, 0.12, 0.42));
        scraps(12, at, 5, [dx * 12, 2, dz * 12], bone);
        rope(at, go(0, 8, 4), 12, head);
        rope(at, go(0, 9, 3), 9, tail);
        chunk([0, 0], BONE, 0.9, at, go(0, 7, 5), { ribs: true });
        stain2(e, 2.8);
      } else if (how === 'huge' || (['shell', 'both'].includes(how) && far < 6)) { // one barrel, close, or a bullet as long as your fin: blown in two, and not neatly
        const front = chunk(FRONT_HALF, tint, 2.1, spot(0.45), go(1.6, 10, 5), { ...facing, turn: [rnd(-3, 3), -3.5, rnd(-3, 3)], spurt: 2.4, wounds: 0.9 });
        const back = chunk(BACK_HALF, tint, 2.1, spot(-0.35), go(-1.6, 9, 4.2), { ...facing, turn: [rnd(-3, 3), 3.5, rnd(-3, 3)], spurt: 1.8, wounds: 0.9 });
        drip(100, ...at, 3.4, [dx * 11, 2, dz * 11], 0.14);
        scraps(13, at, 3.5, [dx * 10, 1.5, dz * 10], meat(tint, 0.12, 0.34));
        scraps(7, at, 4, [dx * 10, 2, dz * 10], bone);
        rope(at, go(0, 5, 3), 12, front, back);
        stain2(e, 2.4);
      } else if (['shell', 'both'].includes(how)) { // from further off: full of holes, all of them leaking
        corpse(WHOLE, [dx * 9, 4.6, dz * 9], { turn: [rnd(-3, 3), rnd(-1, 1), rnd(-4, 4)], wounds: 0.85, spurt: 3.4, twitch: rnd(1, 2) });
        for (let k = 0; k < 9; k++) drip(5, at[0] + fx * rnd(-0.7, 0.7), at[1] + rnd(-0.2, 0.2), at[2] + fz * rnd(-0.7, 0.7), 0.8, [dx * 6, 1.4, dz * 6], 0.09);
        stain2(e, 2);
      } else if (how === 'rail') { // the body goes to the wall (main.js, pin), so only what it leaves behind on the way
        drip(70, ...at, 2.2, [dx * 13, 1.6, dz * 13], 0.12);
        scraps(6, at, 2.5, [dx * 10, 2, dz * 10], meat(tint, 0.1, 0.24));
        scraps(4, at, 2.5, [dx * 9, 2, dz * 9], bone);
        stain2(e, 1.7);
      } else if (where > 0.4) { // shot in the head: out through the back of it, and straight down
        corpse(WHOLE, [dx * 2.2, 1.8, dz * 2.2], { turn: [rnd(-0.6, 0.6), -2.6, rnd(-2, 2)], spurt: 1.1, twitch: rnd(0.3, 0.8) });
        drip(40, ...spot(0.6), 1.8, [dx * 8, 2, dz * 8], 0.11);
        scraps(8, spot(0.6), 2.2, [dx * 6, 2, dz * 6], (p, v) => chunk([0, 0], [0.98, 0.7, 0.72], rnd(0.08, 0.17), p, v, { shape: [0.8, 0.7], plain: 1 })); // it did have a brain
        const ball = eye(spot(0.75), [dx * 2 + fz * 2, 3.4, dz * 2 - fx * 2]);
        rope(spot(0.65), [0, 2, 0], 4, ball);
        stain2(e, 1.5);
      } else if (where < -0.42) { // in the tail: off it comes, and the rest spins like a top
        corpse(TAILLESS, [dx * 2 + fx * 1.5, 4.2, dz * 2 + fz * 1.5], { turn: [(Math.random() < 0.5 ? 1 : -1) * rnd(11, 15), 0.6, 0.8], spurt: 2.6, jet: true, twitch: 0 });
        chunk(TAIL, tint, 2.1, spot(-0.65), [dx * 5 - fx * 2, 4.5, dz * 5 - fz * 2], { spurt: 0.8 });
        drip(34, ...spot(-0.5), 2.4, [dx * 5, 1.5, dz * 5], 0.11);
        stain2(e, 1.7);
      } else if (high < -0.1) { // in the belly: rolls over, and out it all comes
        const body = corpse(WHOLE, [dx * 1.6, 2.6, dz * 1.6], { turn: [rnd(-0.8, 0.8), rnd(-0.6, 0.6), rnd(3.5, 5) * (Math.random() < 0.5 ? 1 : -1)], up: true, wounds: 0.75, spurt: 2.4 });
        rope([at[0], at[1] - 0.25, at[2]], [dx * 2, 0.5, dz * 2], 13, body);
        rope([at[0], at[1] - 0.25, at[2]], [dx, 1, dz], 7, body);
        scraps(2, at, 1.5, [dx * 2, 0.5, dz * 2], (p, v) => chunk([0, 0], [0.45, 0.14, 0.1], 0.36, p, v, { shape: [0.45, 0.4], plain: 1 }));
        drip(36, at[0], at[1] - 0.2, at[2], 1.6, [dx * 5, 0, dz * 5], 0.11);
        stain2(e, 2.3);
      } else if (high > 0.16) { // in the spine: stiff as a board, up and over
        corpse(WHOLE, [dx * 2.6, 4.4, dz * 2.6], { turn: [0, 4.6, 0], up: true, twitch: 0, spurt: 1 });
        scraps(4, at, 2.5, [dx * 5, 3, dz * 5], bone);
        drip(30, at[0], at[1] + 0.25, at[2], 2, [dx * 6, 3, dz * 6], 0.1);
        stain2(e, 1.5);
      } else { // through the side: knocked down, and it takes a while to stop flapping
        corpse(WHOLE, [dx * 3.4, 2.4, dz * 3.4], { turn: [rnd(-2, 2), rnd(-0.6, 0.6), rnd(-2.5, 2.5)], spurt: 3, twitch: rnd(3.5, 5.5) });
        drip(44, ...at, 2, [dx * 7, 1.2, dz * 7], 0.11);
        scraps(3, at, 2, [dx * 6, 1, dz * 6], meat(tint, 0.1, 0.2));
        stain2(e, 1.9);
      }
      function stain2(who, size) { later.push({ x: who.x, y: who.y, z: who.z, size: size * 0.7 * q.pool }); }
    },
    /** Somebody has just been spiked to a wall at `at`: most of what was in them carries on into it. */
    smear(map, at, dir) {
      const axis = Math.abs(dir[0]) > Math.abs(dir[2]) ? 'x' : 'z', i = axis === 'x' ? 0 : 2, side = -Math.sign(dir[i]) || 1;
      for (let k = 0; k < 26 * (level ? q.n : 0.4); k++) {
        const a = rnd(0, TAU), u = Math.random() ** 0.7 * 1.7, size = rnd(0.2, 1.1) * (1.2 - u * 0.4);
        const p = { x: at[0] + (axis === 'x' ? 0 : Math.cos(a) * u), y: Math.max(0.1, at[1] + Math.sin(a) * u * 0.8), z: at[2] + (axis === 'z' ? 0 : Math.cos(a) * u) };
        const [bx, bz] = axis === 'x' ? [p.x - side * 0.2, p.z] : [p.x, p.z - side * 0.2]; // is there any wall there?
        if (Math.max(Math.abs(bx), Math.abs(bz)) > map.size ? p.y < 3 + map.rim : around(map, bx, bz).some((b) => p.y + size * 0.4 < b.h && p.y - size * 0.4 > (b.under ?? -9) && Math.abs(bx - b.x) < b.w && Math.abs(bz - b.z) < b.d)) paint(map, p, [axis, side, at[i]], size);
      }
      drip(30, at[0] - dir[0] * 0.4, at[1], at[2] - dir[2] * 0.4, 3, [-dir[0] * 3, 1, -dir[2] * 3]);
    },
    /** The badly hurt and the spiked leave a trail. */
    leak(x, y, z, n = 1) { drip(n, x, y, z, 0.3, [0, -0.6, 0], 0.1); },

    /** shields: those still being carried, [{ x, y, z, yaw }]. */
    step(dt, map, shields = []) {
      now += dt;
      for (const w of wards) w.t += dt;
      wards = wards.filter((w) => w.t < HOLDS + 0.12);
      const stops = [...wards.filter((w) => w.t < HOLDS), ...shields];
      for (const s of later.splice(0)) for (let i = 0; i < 4; i++) stain(map, s.x + rnd(-0.5, 0.5), s.z + rnd(-0.5, 0.5), s.size * rnd(0.5, 1), { grow: rnd(0.8, 2.2), at: s.y }); // a pool, spreading
      for (const d of drops) {
        d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.life -= dt;
        if (stops.length && caught(d, dt, stops) && Math.random() < 0.6) { d.life = 0; continue; }
        const w = wall(map, d, dt);
        if (w && w[0] !== 'y') { paint(map, d, w, 0.18 * q.big + d.size * rnd(1, 3.6)); d.life = 0; continue; }
        if (w) { stain(map, d.x, d.z, 0.15 * q.big + d.size * rnd(1.4, 4.4), { at: w[2] }); d.life = 0; continue; }
        if (d.y < groundAt(map, d.x, d.z) + 0.05) { stain(map, d.x, d.z, 0.15 * q.big + d.size * rnd(1.4, 4.4), { long: Math.min(2.4, 1 + Math.hypot(d.vx, d.vz) * 0.14), a: Math.atan2(-d.vx, -d.vz) }); d.life = 0; }
      }
      drops = drops.filter((d) => d.life > 0);
      for (const m of mists) { m.t += dt; const k = Math.exp((m.lasts > 0.6 ? -2.6 : -5) * dt); m.vx *= k; m.vy *= k; m.vz *= k; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; }
      mists = mists.filter((m) => m.t < m.lasts);
      for (const p of puffs) { p.t += dt; p.y += dt * 1.3; }
      puffs = puffs.filter((p) => p.t < 1.1);
      trim(puffs, 70);

      for (const c of chunks) {
        c.life -= dt;
        if (c.glow > 0) c.glow -= dt;
        if (c.twitch > 0) { c.twitch -= dt; if (c.still && Math.random() < dt * 2.2) { c.still = false; c.hits = 3; c.vy = rnd(1, 2.2); c.turn = [rnd(-2, 2), 0, 0]; } } // flapping about
        if (c.smoke > 0) { c.smoke -= dt; if (Math.random() < dt * 14) puffs.push({ x: c.x, y: c.y, z: c.z, t: 0.2, small: true }); }
        if (c.spurt > 0) { // the cut end pumps
          c.spurt -= dt / q.spurt;
          c.wet -= dt;
          if (c.wet < 0) {
            c.wet = 0.035;
            const beat = c.jet ? Math.max(0, Math.sin(now * 13)) : 0.6; // in time with a heart that hasn't noticed
            const [yaw, pitch] = c.rot, k = 4.5 * beat;
            if (beat > 0.2) drip(c.jet ? 4 : 2, c.x, c.y, c.z, 0.5, c.jet ? [-Math.sin(yaw) * Math.cos(pitch) * k, Math.abs(Math.sin(pitch)) * k + 2.5 * beat, -Math.cos(yaw) * Math.cos(pitch) * k] : [c.vx * 0.4, 0.4, c.vz * 0.4], 0.1);
          }
        }
        if (c.still) continue;
        c.vy -= 13 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
        if (stops.length) caught(c, dt, stops);
        for (let i = 0; i < 3; i++) c.rot[i] += c.turn[i] * dt;
        const w = wall(map, c, dt);
        if (w && w[0] !== 'y') { // slaps against the wall, and slides down it
          if (!c.dry && Math.hypot(c.vx, c.vz) > 3) for (let i = 0; i < 3 * q.pool; i++) paint(map, { x: c.x + rnd(-0.3, 0.3), y: c.y + rnd(-0.3, 0.3), z: c.z + rnd(-0.3, 0.3) }, w, Math.max(0.35, c.size * rnd(0.3, 0.7)));
          if (w[0] === 'x') { c.x = w[2] + w[1] * 0.08; c.vx *= -0.18; c.vz *= 0.5; } else { c.z = w[2] + w[1] * 0.08; c.vz *= -0.18; c.vx *= 0.5; }
          c.turn = c.turn.map((t) => t * 0.4);
        }
        const bed = w?.[0] === 'y' ? w[2] : groundAt(map, c.x, c.z), low = bed + (c.flat ? c.size * (c.shape?.[1] ?? 0.13) * 0.5 + 0.03 : c.corpse ? (c.up ? 0.3 : 0.32) * c.size / 2.1 : Math.min(0.28, c.size * 0.12));
        if (c.y > low) continue;
        c.y = low;
        const fast = Math.hypot(c.vx, c.vz);
        if (!c.plain && c.hits < 4 && (c.vy < -1.5 || fast > 2)) stain(map, c.x, c.z, Math.max(0.3, c.size * rnd(0.5, 0.9)) * q.pool, { long: 1 + fast * 0.2, a: Math.atan2(-c.vx, -c.vz), at: bed });
        c.hits++;
        c.vy *= -0.32; c.vx *= 0.62; c.vz *= 0.62;
        c.turn = c.turn.map((t) => t * 0.5);
        if (c.hits > 5 || (Math.abs(c.vy) < 0.7 && fast < 0.8)) { c.still = true; c.rot = [c.rot[0], 0, c.flat ? 0 : c.up ? Math.PI : c.slab ? (c.kind === 21 ? Math.PI : 0) : c.open ? -c.open * 1.5 : c.kind === 17 ? Math.PI : (Math.random() < 0.5 ? 1 : -1) * rnd(1.25, 1.65)]; if (!c.plain && c.size > 1) stain(map, c.x, c.z, c.size * 0.65 * q.pool, { grow: 2.5, at: bed }); }
      }
      chunks = chunks.filter((c) => c.life > 0);

      for (const r of ropes) {
        r.life -= dt;
        r.free -= dt;
        const LINK = 0.17;
        for (const n of r.nodes) {
          n.vy -= 13 * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt;
          if (stops.length) caught(n, dt, stops);
          const w = wall(map, n, dt);
          if (w && w[0] !== 'y') { n[w[0]] = w[2] + w[1] * 0.05; n[`v${w[0]}`] = 0; }
          const bed = (w?.[0] === 'y' ? w[2] : groundAt(map, n.x, n.z)) + 0.06;
          if (n.y < bed) { if (n.vy < -3 && Math.random() < 0.5) stain(map, n.x, n.z, 0.35); n.y = bed; n.vy = 0; n.vx *= 0.8; n.vz *= 0.8; }
        }
        for (let k = 0; k < 3; k++) {
          if (r.a && r.free > 0) Object.assign(r.nodes[0], { x: r.a.x, y: r.a.y, z: r.a.z });
          if (r.b && r.free > 0) Object.assign(r.nodes.at(-1), { x: r.b.x, y: r.b.y, z: r.b.z });
          for (let i = 1; i < r.nodes.length; i++) {
            const a = r.nodes[i - 1], b = r.nodes[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6;
            if (d <= LINK) continue;
            const s = (d - LINK) / d / 2, pull = 9 * s;
            a.x += dx * s; a.y += dy * s; a.z += dz * s; b.x -= dx * s; b.y -= dy * s; b.z -= dz * s;
            a.vx += dx * pull; a.vy += dy * pull; a.vz += dz * pull; b.vx -= dx * pull; b.vy -= dy * pull; b.vz -= dz * pull;
          }
        }
      }
      ropes = ropes.filter((r) => r.life > 0);
      if (stains.some((s) => (s.grow && now - s.t < s.grow) || (s.run && now - s.t < 3))) changed = true;
    },

    /** Append the pieces: solid gets an ink outline, loose doesn't. alive: [{ id, x, y, z, yaw }], where the
     *  living are, for what is sticking out of them. */
    draw(solid, loose, alive, glass = solid) {
      const spine = (list, x, y, z, yaw, scale = 1) => { // small cod, nose deep in someone
        const [fx, fz] = [-Math.sin(yaw), -Math.cos(yaw)];
        for (const s of list) put(solid, [x + (fx * s.along - fz * s.side) * scale, y + s.up * scale, z + (fz * s.along + fx * s.side) * scale], [yaw + s.yaw, s.pitch, 0], s.size ?? [0.2, 0.26, 0.68], s.tint);
      };
      for (const w of wards) drawWard(glass, [w.x, w.y, w.z], w.yaw, { solid, left: 3, size: Math.min(1, (HOLDS + 0.12 - w.t) / 0.12), splats: w.splats });
      for (const e of alive) if (eyes.has(e.id)) for (const s of [1, -1]) {
        const state = eyes.get(e.id)[s];
        if (!state) continue;
        const [w, h, l] = e.size, [cy, sy, cp, sp] = [Math.cos(e.yaw), Math.sin(e.yaw), Math.cos(e.pitch), Math.sin(e.pitch)], right = (0.072 * s * w) / 0.236, up = (0.062 * h) / 0.316, ahead = 0.385 * l; // as the model has them
        const x = e.x + cy * right + sy * sp * up - sy * cp * ahead, y = e.y + cp * up + sp * ahead, z = e.z - sy * right + cy * sp * up - cy * cp * ahead, turn = e.yaw - s * 0.95, k = w / 0.72;
        put(loose, [x - cy * s * 0.05 * k, y, z + sy * s * 0.05 * k], [turn, 0, 0], [0.2 * k, 0.26 * k, 0.24 * k], DARK, { cut: 9, phase: e.id }); // the hole
        put(loose, [x + cy * s * 0.045 * k, y - 0.17 * k, z - sy * s * 0.045 * k], [e.yaw + Math.PI / 2, Math.PI / 2, 0], [0.05 * k, 0.09 * k, 0.32 * k], BLOOD, { plain: 1 }); // what runs out of it
        if (state === 'burst') { put(solid, [x + cy * s * 0.03, y - 0.03, z - sy * s * 0.03], [turn, 0.3, 0.5], [0.15 * k, 0.1 * k, 0.2 * k], WHITE, { cut: 9, phase: e.id + 3 }); put(loose, [x + cy * s * 0.09, y - 0.05, z - sy * s * 0.09], [turn, 0, 0], [0.06, 0.05, 0.08], [0.05, 0.05, 0.06], { plain: 1 }); }
        if (state !== 'dangling') continue;
        const swing = Math.sin(now * 5.2 + e.id * 2 + s) * 0.22 + Math.max(-0.7, Math.min(0.7, ((e.vx ?? 0) * -sy + (e.vz ?? 0) * -cy) * 0.09)), long = 0.27 * k; // it trails behind as they swim
        const to = (t) => [x + cy * s * (0.07 + 0.05 * t) * k + sy * Math.sin(swing) * long * t, y - Math.cos(swing) * long * t, z - sy * s * (0.07 + 0.05 * t) * k + cy * Math.sin(swing) * long * t];
        for (let i = 0; i < 4; i++) put(loose, to((i + 0.4) / 4.4), [e.yaw, Math.PI / 2 + swing, 0], [0.045 * k, 0.06 * k, 0.16 * k], i % 2 ? GUT : MEAT, { plain: 1 });
        const ball = to(1.18);
        put(solid, ball, [turn, 0, 0], [0.26 * k, 0.27 * k, 0.25 * k], WHITE, { plain: 1 });
        put(loose, [ball[0] - Math.sin(turn) * 0.085 * k, ball[1], ball[2] - Math.cos(turn) * 0.085 * k], [turn, 0, 0], [0.13 * k, 0.14 * k, 0.13 * k], [0.05, 0.05, 0.06], { plain: 1 });
      }
      for (const e of alive) if (stuck.has(e.id)) spine(stuck.get(e.id), e.x, e.y, e.z, e.yaw, (e.size?.[2] ?? 2.1) / 2.1);
      for (const p of puffs) { const k = (p.small ? 0.16 : 0.3) * (1 + p.t * 2.4) * Math.min(1, (1.1 - p.t) * 2.5); put(loose, [p.x, p.y, p.z], [p.x * 9, p.t, p.z * 7], [k, k, k * 1.2], p.steam ? [0.95, 0.95, 0.93] : [0.3, 0.27, 0.27], { plain: 1 }); }
      for (const m of mists) { const t = m.t / m.lasts, k = (0.16 + 0.42 * Math.sqrt(t)) * m.big * (1 - t * t * t); for (let i = 0; i < 3; i++) { const a = i * 2.1 + m.x * 9; put(glass, [m.x + Math.cos(a) * k * 0.3, m.y + Math.sin(a * 1.7) * k * 0.25, m.z + Math.sin(a) * k * 0.3], [a, a * 0.7, a], [k * 0.7, k * 0.7, k * 0.9], i ? BLOOD : DARK, { plain: 1 }); } }
      for (const e of alive) if (harm.tailless(e.id)) { const [w, h, l] = e.size, back = -STUMP * l, cp = Math.cos(e.pitch); put(loose, [e.x - Math.sin(e.yaw) * cp * back, e.y + Math.sin(e.pitch) * back, e.z - Math.cos(e.yaw) * cp * back], [e.yaw, e.pitch, 0], [w * 1.25, h * 1.25, 0.004], MEAT, { cut: 13, phase: e.id }); }
      for (const d of drops) { const v = Math.hypot(d.vx, d.vy, d.vz); put(loose, [d.x, d.y, d.z], [Math.atan2(-d.vx, -d.vz), Math.asin(Math.max(-1, Math.min(1, d.vy / (v || 1)))), 0], [d.size * 0.55, d.size * 0.6, d.size * (1 + Math.min(1.8, v * 0.16))], BLOOD, { plain: 1 }); }
      for (const c of chunks) {
        const k = c.size * Math.min(1, c.life * 2), [w, h] = c.shape ?? [0.343, 0.452], at = [c.x, c.y, c.z];
        if (c.ribs) { // a backbone with ribs down both sides
          put(solid, at, c.rot, [k * 0.13, k * 0.13, k], BONE, { plain: 1 });
          const [cy, sy, cp, sp] = [Math.cos(c.rot[0]), Math.sin(c.rot[0]), Math.cos(c.rot[1]), Math.sin(c.rot[1])];
          for (let i = 0; i < 6; i++) { const t = (i / 5 - 0.5) * 0.7 * k; for (const s of [1, -1]) put(solid, [c.x + sy * cp * t + cy * s * 0.13 * k, c.y - sp * t - 0.05 * k, c.z + cy * cp * t - sy * s * 0.13 * k], [c.rot[0] + s * 1.35, c.rot[1] * 0.3 - 0.5, 0], [k * 0.05, k * 0.07, k * (0.42 - Math.abs(i - 2) * 0.05)], c.dry ? BONE : i % 3 ? BONE : MEAT, { plain: 1 }); }
          continue;
        }
        for (const [kind, z] of ENDS[c.kind] ?? []) { // solid meat across each cut
          const [yaw, pitch] = c.rot, along = k * (z - c.mid);
          put(loose, [c.x + Math.sin(yaw) * Math.cos(pitch) * along, c.y - Math.sin(pitch) * along, c.z + Math.cos(yaw) * Math.cos(pitch) * along], c.rot, [k * w * 1.25, k * h * 1.25, 0.004], c.tint, { cut: kind, phase: c.phase });
        }
        const flash = c.glow > 0 ? c.glow * 1.2 : 0;
        if (c.suit && WORN[c.kind] && !c.flat) shroud(solid, at, c.rot, k, WORN[c.kind], c.mid, c.phase, c.suit);
        if (c.slab) put(solid, at, c.rot, [k * w * 0.98, 0.012, k * 0.98], c.tint, { cut: 23, phase: c.phase }); // the same, for a cut along the level
        if (c.open) put(solid, at, c.rot, [0.012, k * h, k], c.tint, { cut: 16, phase: c.phase, flash }); // the inside, on show
        put(solid, at, c.rot, [k * w, k * h, k], c.tint, { cut: c.kind, mid: c.mid, blind: c.blind, row: c.row, phase: c.phase, skin: c.skin && !c.plain && c.kind !== 9 ? c.skin : null, wiggle: c.twitch > 0 && !c.gear ? Math.min(0.32, c.twitch * 0.2) : 0, speed: 26, wounds: c.wounds ?? ((c.kind && c.kind < 9) || c.kind > 16 ? 0.55 : 0), plain: c.plain ?? 0, flash });
        if (c.gear || c.face) dress(solid, c.gear, at, c.rot, [k * w, k * h, k], { face: c.face, team: c.team, bare: true });
        if (c.lodged?.length) { // the ammo rolls over with them
          const [cr, sr] = [Math.cos(c.rot[2]), Math.sin(c.rot[2])];
          spine(c.lodged.map((q) => ({ ...q, side: q.side * cr - q.up * sr, up: q.side * sr + q.up * cr })), c.x, c.y, c.z, c.rot[0], c.size / 2.1);
        }
      }
      for (const r of ropes) for (let i = 1; i < r.nodes.length; i++) {
        const a = r.nodes[i - 1], b = r.nodes[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 0.01, t = 0.105 * r.thick * Math.min(1, r.life) * (1 + 0.25 * Math.sin(i * 2.1));
        put(solid, [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], [Math.atan2(-dx, -dz), Math.asin(Math.max(-1, Math.min(1, dy / d))), i * 1.3], [t, t, Math.max(0.12, d) * 1.75], i % 4 === 0 ? MEAT : GUT, { plain: 1 });
      }
    },
    /** Stains as a list, or null if nothing has changed since last time. */
    floor(map) {
      if (!changed) return null;
      changed = false;
      const out = [];
      for (const s of stains) {
        const t = now - s.t;
        if (s.up) { // on a wall: flat against it, with a run going down
          const thin = s.up === 'x' ? 0 : Math.PI / 2;
          put(out, [s.x, s.y, s.z], [thin, s.a, 0], [0.05, s.size * 0.8, s.size], s.tint, { plain: 1 });
          if (s.run) { const l = Math.min(s.run, s.floor) * Math.min(1, t / 2.6); if (l > 0.1) put(out, [s.x, s.y - l / 2, s.z], [thin, Math.PI / 2, 0], [0.045, Math.min(0.16, s.size * 0.32), l * 1.1], s.tint, { plain: 1 }); }
          continue;
        }
        const k = s.grow ? s.size * Math.sqrt(Math.min(1, 0.05 + t / s.grow)) : s.size;
        put(out, [s.x, (s.deck ?? groundAt(map, s.x, s.z)) + s.lift, s.z], s.deck === null ? lie(...slopeAt(map, s.x, s.z), s.a) : [s.a, 0, 0], [k * 0.8, 0.035, k * (s.long ?? 1)], s.tint, { plain: 1 });
      }
      return out;
    },
    get wardAge() { return wards.at(-1)?.t ?? 9; },
    get wardSplats() { return wards.at(-1)?.splats.length; },
    get count() { return { drops: drops.length, chunks: chunks.length, ropes: ropes.length, stains: stains.length, bodies: chunks.filter((c) => c.corpse).length }; },
  };
}
