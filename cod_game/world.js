// The arena, built out of cod.
import { strand, tuft, weedOf } from './ghillie.js';
import { FELL, storeysOf } from './fall.js';
import { GATE, around, brickAt, brickPlace, dentAt, dug, hash, holds } from './dig.js';
import { groundAt, mapById, slopeAt } from './maps.js';
import { put as lay0 } from './gl.js';
import { car, dress, fittings, level, openings, remains as leftovers } from './looks.js';
// step 1 is everything as it was, with their eyes shut
let lv = 0; // how what is being built is to look: see looks.js
const put = (list, at, turn, size, c, more = {}) => lay0(list, at, turn, size, c, lv ? { ...more, plain: lv === 1 ? (Math.abs(more.plain ?? 0) < 0.9 ? 0.9 : more.plain) : list.ground ? -0.94 : (more.plain ?? 0) < 0 ? -0.95 : 0.95 } : more);

const HALF = Math.PI / 2;
const rand = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const shade = ([r, g, b], by) => { const k = 1 + (rand() - 0.5) * by; return [r * k, g * k, b * k]; };

/** A wall of cod lying nose to tail in rows, from a to b. */
function stack(list, ax, az, bx, bz, height, color, base = 0, grain = 1) {
  const len = Math.hypot(bx - ax, bz - az);
  const n = Math.max(1, Math.round(len / 2.1 / grain));
  const rows = Math.max(1, Math.round(height / 0.55 / grain));
  const yaw = Math.atan2(-(bx - ax), -(bz - az));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    put(list, [ax + (bx - ax) * t, base + (r + 0.5) * (height / rows), az + (bz - az) * t], [yaw + (r % 2 ? Math.PI : 0), 0, 0], [0.5 * grain, (height / rows) * 1.5, (len / n) * 1.22], shade(color, 0.22));
  }
}

/** Leaves: cod with their noses in and their tails out, all over a round crown or a square hedge. */
function foliage(list, b, colours) {
  const low = b.under ?? b.base ?? 0, half = (b.h - low) / 2, mid = low + half, tint = colours[b.of % colours.length], deep = tint.map((v) => v * 0.62);
  if (b.square) {
    const along = b.w > b.d, len = Math.max(b.w, b.d) * 2, thick = Math.min(b.w, b.d), n = Math.max(1, Math.round(len / 0.85)), rows = Math.max(1, Math.round((half * 2) / 0.62));
    const at = (u, y, v) => (along ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * len;
      put(list, at(u, mid - 0.1, 0), [along ? HALF : 0, 0, 0], [thick * 1.7, half * 2.05, (len / n) * 1.9], deep, { plain: 1 }); // dark inside, so it can't be seen through
      for (let j = 0; j < rows; j++) for (const s of [1, -1]) put(list, at(u + (j % 2 ? 0.2 : -0.2) + (rand() - 0.5) * 0.25, low + ((j + 0.5) / rows) * half * 2, s * thick * 0.72), [(along ? (s > 0 ? 0 : Math.PI) : s * HALF) + (rand() - 0.5) * 0.9, (rand() - 0.7) * 0.7, rand() * 2], [0.4, 0.62, 0.78], shade(tint, 0.35), { plain: 0.45 });
      put(list, at(u, b.h - 0.04, (rand() - 0.5) * thick), [rand() * 6, -0.9, 0], [0.42, 0.55, 0.7], shade(tint.map((v) => Math.min(1, v * 1.18)), 0.3), { plain: 0.45 });
    }
    return;
  }
  const size = 0.75 + Math.min(1.3, b.w * 0.2), n = Math.round((b.w * b.d + (b.w + b.d) * half) * 7.5 / (size * size));
  put(list, [b.x, mid, b.z], [b.of, 0, 0], [b.w * 1.45, half * 1.75, b.d * 1.9], deep, { plain: 1 });
  for (let i = 0; i < n; i++) {
    const up = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - up * up), a = i * 2.4 + b.of, [ox, oz] = [Math.cos(a) * r, Math.sin(a) * r], k = 0.86 + rand() * 0.16;
    const light = 0.8 + 0.34 * (up * 0.5 + 0.5); // paler on top
    put(list, [b.x + ox * b.w * k, mid + up * half * k, b.z + oz * b.d * k], [Math.atan2(ox, oz) + (rand() - 0.5) * 0.7, -Math.asin(up) * 0.8 + 0.25 + (rand() - 0.5) * 0.4, rand() * 1.5], [0.46 * size, 0.72 * size, 1.15 * size], shade(tint.map((v) => v * light), 0.28), { plain: 0.45, wiggle: 0.06, phase: i, speed: 1.4 });
  }
}
/** Bark: long cod side by side, up a trunk or along a log. */
function bark(list, b, color) {
  const low = b.under ?? b.base ?? 0, tall = b.h - low, round = Math.max(6, Math.round((Math.min(b.w, b.d) + 0.2) * 9));
  if (b.lying) {
    const along = b.w > b.d, half = Math.max(b.w, b.d), r = tall / 2;
    put(list, [b.x, low + r, b.z], [along ? HALF : 0, 0, 0], [r * 1.7, r * 1.9, half * 2.3], color.map((v) => v * 0.7), { plain: 1 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, u = Math.cos(a) * r * 0.62, y = low + r + Math.sin(a) * r * 0.62; put(list, along ? [b.x + (i % 2 ? 0.2 : -0.2), y, b.z + u] : [b.x + u, y, b.z + (i % 2 ? 0.2 : -0.2)], [(along ? HALF : 0) + (i % 2 ? Math.PI : 0), 0, 0], [0.42, 0.5, half * 1.9], shade(color, 0.25), { plain: 0.5 }); }
    return;
  }
  const pieces = Math.max(1, Math.round(tall / 4)), one = tall / pieces;
  for (let p = 0; p < pieces; p++) for (let i = 0; i < round; i++) {
    const a = (i / round) * Math.PI * 2 + p, x = Math.cos(a) * b.w * 0.86, z = Math.sin(a) * b.d * 0.86, foot = p ? 0 : 0.18; // wider at the root
    put(list, [b.x + x * (1 + foot), low + (p + 0.5) * one, b.z + z * (1 + foot)], [-a + HALF, (i % 2 ? HALF : -HALF), 0], [(b.w * 6.6) / round, (b.w * 7.6) / round, one * 1.14], shade(color, 0.3), { plain: 0.55 });
  }
}
/** The turn that lays a cod flat on a slope, nose towards yaw. */
export const lie = (sx, sz, yaw) => [yaw, Math.atan(-sx * Math.sin(yaw) - sz * Math.cos(yaw)), Math.atan(sx * Math.cos(yaw) - sz * Math.sin(yaw))];

const SCARS = 40; // how many of the latest holes are drawn with everything round them
const FLOATS = 24; // numbers per cod in a list, as gl.js has them
const COOKED = [0.98, 0.95, 0.87], SEARED = [0.78, 0.52, 0.26], EARTH = [0.36, 0.27, 0.19], DEEP = [0.24, 0.18, 0.13];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Colour of ground dug `dent` deep: browned at the edge, then white flakes. In the finer looks it is earth instead. */
const cooked = (color, dent) => (lv > 1 ? mix(mix(color, EARTH, Math.min(1, dent / 0.12)), DEEP, Math.min(1, dent / 0.6)) : dent < 0.02 ? color : dent < 0.14 ? mix(color, SEARED, Math.min(1, dent / 0.07)) : mix(SEARED, COOKED, Math.min(1, (dent - 0.14) / 0.1)));

/** The arena as lists of cod: floor, solid and roof hardly ever change, and heaps stand in for
 *  whatever has been broken. mend(x, z, reach) brings them up to date after a blast, and
 *  returns which of floor, solid and roof changed. The roof is apart so the menu can look in. */
export function buildArena(map, look = level()) {
  lv = look;
  const plants = []; // weed: where each stands in `solid`
  const floor = [], solid = [], roof = [], tiles = [], spans = [], broken = [], sooty = [];
  floor.ground = true;
  const hills = !!map.land;
  const k = map.tile ?? (hills ? (map.size > 30 ? 1.5 : 1) : map.size > 30 ? 1.3 : 1); // big arenas have gentler hills, so bigger cod will do
  const [gapX, gapZ, wide, long] = hills ? [0.88, 0.94, 1.5, 2.2] : [1.32, 1.62, 2, 3.5];
  const m = Math.ceil(map.size / gapZ / k) + 2, n = Math.ceil(map.size / gapX / k) + 2;
  /** Does the ground under one big cod differ from a flat plate by much? */
  const bends = (x, z) => { const h = map.land(x, z), [a, b] = slopeAt({ height: map.land }, x, z); return [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]].some(([p, q]) => { const dx = p * wide * k * 0.42, dz = q * long * k * 0.42; return Math.abs(map.land(x + dx, z + dz) - h - a * dx - b * dz) > 0.16; }); };
  for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) {
    const x = (i * gapX + (j % 2 ? gapX / 2 : 0)) * k, z = j * gapZ * k;
    if (map.within && !map.within(x, z, 2)) continue;
    const y = hills ? map.land(x, z) : 0;
    const [sx, sz] = hills ? slopeAt({ height: map.land }, x, z) : [0, 0], steep = Math.hypot(sx, sz);
    const color = shade((map.paint?.(x, z) ?? map.floor).map((v) => v * (0.86 + Math.min(0.42, y * 0.075)) * (hills ? 1 - Math.min(0.3, steep * 0.25) : 1.16)), 0.12); // higher is paler and slopes are darker, so the shape reads
    if ((map.front || map.six || map.ghillie) && bends(x, z)) { // one flat cod would stick out over an edge, or leave a hole under it: lots of small ones, which follow the ground
      const F = 3;
      for (let a = 0; a < F; a++) for (let b = 0; b < F; b++) {
        const px = x + ((a + 0.5) / F - 0.5) * gapX * k, pz = z + ((b + 0.5) / F - 0.5) * gapZ * k, s = slopeAt({ height: map.land }, px, pz), up = Math.hypot(...s), hue = shade((map.paint?.(px, pz) ?? map.floor).map((v) => v * (0.86 + Math.min(0.42, map.land(px, pz) * 0.075)) * (1 - Math.min(0.3, up * 0.25))), 0.12);
        for (const yaw of up > 0.6 ? [0, HALF] : [0]) { // on a bank the other way as well, and longer, since it covers more
          put(floor, [px, map.land(px, pz) - 0.1 - yaw * 0.03, pz], lie(...s, yaw), [(wide * k / F) * 1.15 * Math.min(1.8, Math.hypot(1, up)), 0.24, (long * k / F) * 1.1 * Math.min(1.8, Math.hypot(1, up))], hue, { plain: -1 });
          tiles.push({ x: px, z: pz, color: hue, bits: null, yaw, F });
        }
      }
      continue;
    }
    const flat = hills ? lie(sx, sz, 0) : [0, 0.035 / k, 0];
    put(floor, [x, y - (hills ? 0.1 : 0.13) + (i % 2) * 0.012, z], flat, [wide * k, 0.3, long * k], color, { plain: map.front || map.six || map.ghillie ? -1 : 0.85 });
    tiles.push({ x, z, color, bits: null, yaw: 0 });
    if (hills && steep > 0.85) for (const [a, b] of [[0, 0], [0.5, 0.5]]) { // more, laid across, so steep banks have no gaps
      const px = x + a * gapX * k, pz = z + b * gapZ * k;
      put(floor, [px, map.land(px, pz) - 0.16, pz], lie(...slopeAt({ height: map.land }, px, pz), HALF), [wide * k, 0.3, long * k], color, { plain: map.front || map.six || map.ghillie ? -1 : 0.85 });
      tiles.push({ x: px, z: pz, color, bits: null, yaw: HALF });
    }
  }
  /** Swap a big floor cod for smaller ones that follow the bowl. */
  const nx = Math.max(1, Math.round((gapX * k) / 0.8)), nz = Math.max(1, Math.round((gapZ * k) / 0.8));
  const [NX, NZ] = [nx, nz];
  const shatter = (t) => {
    const F = t.F ?? 1, [nx, nz] = [Math.max(1, Math.round(NX / F)), Math.max(1, Math.round(NZ / F))];
    t.bits = [];
    t.bits.ground = true;
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
      const x = t.x + ((a + 0.5) / nx - 0.5) * gapX * k / F, z = t.z + ((b + 0.5) / nz - 0.5) * gapZ * k / F;
      const dent = dentAt(map, x, z), turn = dent > 0.1 ? ((x * 7 + z * 13) % 1.4) - 0.7 : 0;
      put(t.bits, [x, groundAt(map, x, z) - 0.09 - t.yaw * 0.04, z], lie(...slopeAt(map, x, z), t.yaw + turn), [(wide * k) / F / nx * 1.12, dent > 0.12 ? 0.42 : 0.3, (long * k) / F / nz * 1.15], dent < -0.02 ? mix(t.color, [0.47, 0.43, 0.38].map((v) => v * (0.85 + 0.3 * hash(Math.round(x * 2), Math.round(z * 2)))), Math.min(0.9, -dent * 2.5)) : cooked(t.color, dent), { plain: map.front || dent < -0.02 ? -1 : dent > 0.12 ? 0 : 0.85 }); // dust and grit where a building fell
    }
  };
  /** C-Day has no walls. The sand, the sea and the bluffs go on as far as anybody can see, and what closes them off is what might: tank traps and wire
   *  along the beach, posts in the water, and hedgerows inland. All of it only to look at. */
  function surround() {
    const [ex, ez] = [map.front.half ?? 58, 130], far = 250, land = (x, z) => map.land(Math.max(-129, Math.min(129, x)), Math.max(-129, Math.min(129, z)));
    const lay = (K, x, z) => {
      const s = slopeAt({ height: land }, x, z), up = Math.hypot(...s), c = shade((map.paint(x, z)).map((v) => v * (0.86 + Math.min(0.42, land(x, z) * 0.075)) * (1 - Math.min(0.3, up * 0.25))), 0.12);
      for (const yaw of up > 0.6 ? [0, HALF] : [0]) put(floor, [x, land(x, z) - 0.14 - yaw * 0.03, z], lie(...s, yaw), [wide * K * Math.min(1.8, Math.hypot(1, up)), 0.3, long * K * Math.min(1.8, Math.hypot(1, up))], c, { plain: -1 });
    };
    const sweep = (K, x0, z0, x1, z1, keep) => { for (let j = 0, z = z0; z <= z1; z += gapZ * K, j++) for (let x = x0 + (j % 2 ? (gapX * K) / 2 : 0); x <= x1; x += gapX * K) if (keep(x, z)) lay(K, x, z); };
    const inside = (x, z, r) => Math.abs(x) < ex + r && Math.abs(z) < ez + r, sea = !!map.front.craft, bank = (z) => sea && z > -8 && z < 12;
    sweep(k * 3, -far, -far - 90, far, far, (x, z) => !inside(x, z, 1.5) && !bank(z)); // flat, and in big pieces
    if (sea) sweep(k * 0.9, -far * 0.75, -10, far * 0.75, 14, (x, z) => !inside(x, z, 1)); // the bluffs, which bend
    if (map.snow) for (const s of [-1, 1]) for (let z = -ez + 2, i = 0; z < ez; z += 3.4, i++) for (const d of i % 2 ? [1.5, 11 + rand() * 26] : [3.4, 20 + rand() * 40]) { // a wood, too thick to get through
      const x = s * (ex + d), low = land(x, z), q = 0.95 + rand() * 0.5;
      foliage(solid, { x, z, w: 1.8 * q, d: 1.8 * q, h: low + 7 * q, under: low + 1.2, leaf: true, of: 0 }, map.leaves);
      bark(solid, { x, z, w: 0.36, d: 0.36, h: low + 1.6, base: low - 0.2, bark: true, of: 0 }, [0.34, 0.26, 0.2]);
    }
    if (map.snow) for (let i = 0, x = -ex; x < ex; x += 3.6, i++) for (const z of [-ez - 2 - (i % 2) * 2, ez + 2 + (i % 2) * 2]) foliage(solid, { x, z, w: 2, d: 2, h: land(x, z) + 7.5, under: land(x, z) + 0.6, leaf: true, of: 0 }, map.leaves);
    if (!map.snow) for (const s of [-1, 1]) {
      if (sea) for (let z = -63, i = 0; z < -3; z += 3.1, i++) {
        const x = s * (ex + 0.4 + (i % 2) * 0.7), y = land(x, z) + 0.8;
        for (let b = 0; b < 3; b++) for (const e of [0, 1]) put(solid, [x, y, z], [b * 2.094 + z + e * Math.PI, e ? -0.72 : 0.72, 0], [0.28, 0.32, 2.9], shade([0.3, 0.29, 0.29], 0.12), { plain: -1 });
        for (const [u, v] of [[-0.35, 0.5], [0.1, 1.05], [-0.1, 1.5]]) put(solid, [x - s * 0.9 + u * 0.3, y - 0.8 + v, z + 1.5], [(i % 2 ? 0.12 : -0.12) + (v > 1 ? Math.PI : 0), u * 0.3, 0], [0.05, 0.06, 3.6], [0.42, 0.4, 0.38], { plain: 0.2 }); // wire, with all its fins out
      }
      if (sea) for (let z = -126; z < -64; z += 6.5) for (const [d, tip] of [[0, 0.12], [2.2, -0.2]]) put(solid, [s * (ex + 0.6 + d), 0.9, z + d], [z, HALF - tip, 0], [0.34, 0.36, 3.4], shade([0.3, 0.24, 0.19], 0.15), { plain: -1 });
      for (let z = sea ? 8 : -ez; z < ez; z += 11) foliage(solid, { x: s * (ex + 1), z: z + 5.5, w: 1, d: 5.7, h: land(s * ex, z + 5.5) + 3.4, under: land(s * ex, z + 5.5) - 0.2, leaf: true, square: true, of: 0 }, map.leaves);
      for (let i = 0; i < 9; i++) { const x = s * (ex + 14 + rand() * 80), z = (sea ? 26 : -110) + rand() * (sea ? 95 : 230), low = land(x, z) - 9.8; foliage(solid, { x, z, w: 2.4, d: 2.4, h: low + 15.5 + rand() * 2, under: low + 12.4, leaf: true, of: 0 }, map.leaves); bark(solid, { x, z, w: 0.45, d: 0.45, h: low + 12.6, base: low + 9.7, bark: true, of: 0 }, [0.34, 0.26, 0.2]); } // trees in the fields
    }
    if (!map.snow) for (const z of sea ? [ez + 1] : [-ez - 1, ez + 1]) for (let x = -ex; x < ex; x += 11) foliage(solid, { x: x + 5.5, z, w: 5.7, d: 1, h: land(x, z) + 3.4, under: land(x, z) - 0.2, leaf: true, square: true, of: 0 }, map.leaves);
  }
  const e = map.size + 0.35;
  const grain = map.grain ?? 1; // bigger cod in bigger arenas
  if (map.barrel) { // staves: long cod standing on end, side by side, fatter half way up, held together by hoops
    const top = 3.3 + map.rim, n = Math.round(map.barrel * 6.283 / 1.05), rows = 4, wide = (y) => map.barrel + 0.75 + 1.5 * Math.sin((Math.min(1, y / top)) * Math.PI) - 0.2;
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const a = (i / n) * Math.PI * 2, y = ((j + 0.5 + (i % 2) * 0.24) / rows) * top, r = wide(y), tint = map.wall.map((v) => v * (0.82 + ((i * 7) % 5) * 0.075));
      put(solid, [Math.cos(a) * r, y, Math.sin(a) * r], [-a + HALF, ((i + j) % 2 ? HALF : -HALF), 0], [1.75, 0.9, (top / rows) * 1.34], shade(tint, 0.12), { plain: 0.55 });
      put(solid, [Math.cos(a + 0.03) * (r + 0.35), y, Math.sin(a + 0.03) * (r + 0.35)], [-a + HALF, HALF, 0], [2.6, 0.5, (top / rows) * 1.7], map.wall.map((v) => v * 0.45), { plain: 1 }); // dark behind, so no light gets in
    }
    for (const y of [1.1, top * 0.36, top * 0.68, top - 0.5]) for (let i = 0, m = 44; i < m; i++) { const a = (i / m) * Math.PI * 2, r = wide(y) - 0.42; put(solid, [Math.cos(a) * r, y, Math.sin(a) * r], [-a, 0, 0], [0.4, 0.62, (r * 6.283 / m) * 1.35], shade([0.36, 0.38, 0.42], 0.1), { plain: 0.6 }); }
  } else if (map.front) surround(); else if (map.border) for (const s of map.border) stack(solid, ...s, 3.3 + map.rim, map.wall, 0, 1.6);
  else for (const [a, b, c, d] of [[-e, -e, e, -e], [e, -e, e, e], [e, e, -e, e], [-e, e, -e, -e]]) stack(solid, a, b, c, d, 3.3 + map.rim, map.wall);
  const originals = (map.whole ?? mapById(map.id)).boxes; // those already broken are drawn too, then hidden by mend
  const plainOf = (of) => map.crates[(originals[of].look ?? of) % map.crates.length], colorOf = (of) => (map.burnt?.has(of) ? plainOf(of).map((v) => v * 0.13 + 0.025) : plainOf(of));
  const SNOW = [0.93, 0.95, 0.98], bare = (b) => map.snow && !originals.some((o) => o.under !== undefined && o.under > b.h - 0.2 && !o.leaf && Math.abs(o.x - b.x) < o.w && Math.abs(o.z - b.z) < o.d); // open to the sky
  const panes = [], trims = [], base = [], env = { trims, war: !!map.front, colorOf, snow: !!map.snow, leaves: map.leaves, roof, panes, covered: (x, z, y) => originals.some((o) => o.under !== undefined && !o.leaf && o.under > y - 0.2 && Math.abs(x - o.x) < o.w && Math.abs(z - o.z) < o.d) };
  /** Draw one box, whole: a thin wall, a floor, or four walls and a lid. */
  const whole = (b) => {
    if (b.rock) return;
    if (lv > 1) return void dress(solid, b, env, lv);
    if (b.car && lv) return void car(solid, b, colorOf(b.of), lv);
    if (b.leaf) return void foliage(solid, b, b.pale ?? map.leaves ?? [colorOf(b.of)]);
    if (b.bark) return void bark(solid, b, colorOf(b.of));
    const color = colorOf(b.of), grain = (map.grain ?? 1) * (b.coarse ?? 1);
    const lid = bare(b) ? SNOW : color, w = b.w - 0.2, d = b.d - 0.2, low = b.under ?? b.base ?? 0, tall = b.h - 0.12 - low;
    if (b.under !== undefined && b.h - low < 0.5) { // one layer of flat cod, seen from above and below
      const [gx, gz] = (b.roof ? [2.4, 3] : [1, 2.05]).map((v) => v * grain), nx = Math.max(1, Math.round((b.w * 2) / gx)), nz = Math.max(1, Math.round((b.d * 2) / gz));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) put(b.roof ? roof : solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, low + 0.19 + (i % 2) * 0.02, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.55, 0.42, (b.d * 2 / nz) * 1.3], shade(bare(b) ? SNOW : color, 0.14), { plain: 0.85 });
      return;
    }
    if (b.trap) { // three beams through one middle
      for (let i = 0; i < 3; i++) for (const e of [0, 1]) put(solid, [b.x, low + (b.h - low) * 0.56, b.z], [i * 2.094 + b.x + e * Math.PI, e ? -0.72 : 0.72, 0], [0.24, 0.27, 2.5], shade(color, 0.1), { plain: -1 });
      return;
    }
    if (b.slit) { // its edges have no fins, or there would be no seeing past them
      const n = Math.max(2, Math.round(b.w * 1.4)), mid = (low + b.h) / 2;
      for (let i = 0; i < n; i++) for (const e of [0, 1]) put(solid, [b.x - b.w + ((i + 0.5) / n) * b.w * 2, mid - 0.02 + e * 0.03, b.z + (e - 0.5) * 0.1], [i % 2 === e ? HALF : -HALF, 0, 0], [b.d * 2.4, (b.h - low) * 0.98, (b.w * 2 / n) * 1.5], shade(color, 0.14), { plain: -1 });
      return;
    }
    if (Math.min(b.w, b.d) < 0.3) { if (b.w > b.d) stack(solid, b.x - b.w, b.z, b.x + b.w, b.z, b.h - low, color, low, grain); else stack(solid, b.x, b.z - b.d, b.x, b.z + b.d, b.h - low, color, low, grain); return; }
    stack(solid, b.x - w, b.z - d, b.x + w, b.z - d, tall, color, low, grain);
    stack(solid, b.x + w, b.z + d, b.x - w, b.z + d, tall, color, low, grain);
    stack(solid, b.x + w, b.z - d, b.x + w, b.z + d, tall, color, low, grain);
    stack(solid, b.x - w, b.z + d, b.x - w, b.z - d, tall, color, low, grain);
    const nx = Math.max(1, Math.round(b.w * 2 / 0.75 / grain)), nz = Math.max(1, Math.round(b.d * 2 / 1.7 / grain));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) // the lid
      put(solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, b.h - 0.14, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.45, 0.3, (b.d * 2 / nz) * 1.2], shade(lid, 0.2));
  };
  originals.forEach((b, of) => {
    const list = b.roof ? roof : solid, from = list.length, n = trims.length;
    whole({ ...b, of });
    if (!b.leaf && lv < 2) openings(list, { ...b, of }, env, lv);
    spans[of] = [list, from, trims.length > n ? trims[n].from : list.length]; // what hangs in its openings comes after it
  });
  // Ladders: a long cod up each side, and small ones to step on.
  const rungs = [];
  for (const l of map.ladders) {
    const [px, pz] = [-l.dz, l.dx], x = l.x + l.dx * 0.55, z = l.z + l.dz * 0.55, base = groundAt(map, l.x, l.z), side = Math.atan2(px, pz);
    const piece = (y, ...how) => { rungs.push([l, y, solid.length]); put(solid, ...how); };
    for (let y = base; y < l.top - 0.2; y += 2.6) for (const s of [-1, 1]) piece(y + 1.2, [x + px * s * 0.44, Math.min(l.top - 1.1, y + 1.3), z + pz * s * 0.44], [side, (s * HALF), 0], [0.17, 0.2, 2.95], [0.95, 0.76, 0.3], { plain: 0.6 });
    for (let y = base + 0.4, i = 0; y < l.top; y += 0.62, i++) piece(y, [x, y, z], [side + (i % 2 ? Math.PI : 0), 0, 0], [0.13, 0.17, 0.98], [0.9, 0.52, 0.24], { plain: 0.4 });
  }
  const weed = weedOf(map);
  // Weed: tall thin cod on their noses, swaying. Nothing solid, but good to hide in.
  for (const [bx, bz, r] of map.beds) for (let i = 0, n = Math.round(r * r * 6.5); i < n; i++) {
    const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n), x = bx + Math.cos(a) * d, z = bz + Math.sin(a) * d, tall = 1.5 + rand() * 0.9, from = solid.length;
    if (map.ghillie) strand(solid, x, groundAt(map, x, z), z, tall * 0.92, bx * 7 + i, null, weed); else put(solid, [x, groundAt(map, x, z) + tall * 0.42, z], [rand() * 6, -HALF + (rand() - 0.5) * 0.3, 0], [tall * 0.13, tall * 0.2, tall], shade(i % 6 ? [0.36, 0.6, 0.22] : [0.62, 0.68, 0.26], 0.3), { wiggle: 0.5, phase: x + z, speed: 1.6, plain: 0.5 });
    plants.push([x, z, from]);
  }
  // Tufts just like somebody hiding (ghillie.js), with nobody in them.
  if (map.tufts) map.tufts.forEach(([x, z], i) => tuft(solid, x, z, (a, b) => groundAt(map, a, b), i + 100, { weed }));
  // Towers beyond the walls: cod standing on their tails.
  if (!map.bare && !map.front) for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand() * 0.1;
    const r = map.size + 12 + rand() * 9, h = 9 + rand() * 11;
    put(solid, [Math.cos(a) * r, h * 0.42, Math.sin(a) * r], [rand() * 6, HALF, 0], [h * 0.26, h * 0.36, h], shade([0.4, 0.66, 0.6], 0.3));
  }
  /** What is left of a broken wall, one cod to a brick: white where it was torn, brown where it was scorched. */
  const remains = (w) => {
    if (lv > 1) return leftovers(base[w.box.of], w, map, colorOf(w.box.of));
    const out = [], color = colorOf(w.box.of), alongX = w.sx * w.nx >= w.sz * w.nz;
    const has = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < w.nx && j < w.ny && k < w.nz && !!w.up[brickAt(w, i, j, k)], was = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < w.nx && j < w.ny && k < w.nz;
    const beside = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (let j = 0; j < w.ny; j++) for (let k = 0; k < w.nz; k++) for (let i = 0; i < w.nx; i++) {
      if (!has(i, j, k)) continue;
      let bare = false, torn = false;
      for (const [a, b, c] of beside) if (!has(i + a, j + b, k + c)) { bare = true; torn ||= was(i + a, j + b, k + c); }
      if (!bare) continue; // buried in the others
      const n = brickAt(w, i, j, k), luck = hash(n, w.box.of), scar = w.scar[n];
      const paint = torn ? cooked(color, 0.13 + luck * 0.13) : scar ? mix(color, SEARED, scar === 2 ? 0.85 : 0.4) : color.map((v) => v * (0.9 + luck * 0.2));
      const [len, side] = alongX ? [w.sx, w.sz] : [w.sz, w.sx], tilt = torn ? (luck - 0.5) * 0.7 : 0;
      put(out, brickPlace(w, i, j, k), [(alongX ? HALF : 0) + ((i + j + k) % 2 ? Math.PI : 0) + tilt, tilt * 0.5, 0], [Math.max(0.46, side * 1.25), w.sy * 1.5, len * (torn ? 1.7 : 1.45)], paint);
    }
    return out;
  };
  // What has been broken is kept in heaps, one for each square of the arena, so that a blast is only felt by those near it.
  const HEAP = 14, heapAt = (x, z) => `${Math.floor(x / HEAP)},${Math.floor(z / HEAP)}`, heaps = new Map(), ground = new Map(), ruins = new Map(), loose = new Map(); // and which tiles, walls and fittings are in each
  const keep = (map2, heap, v) => { if (map2.has(heap)) map2.get(heap).push(v); else map2.set(heap, [v]); };
  tiles.forEach((t, i) => keep(ground, heapAt(t.x, t.z), i));
  let heard = 0; // blasts the windows have felt
  const holding = (list, x, y, z) => list.some((b) => !b.leaf && Math.abs(x - b.x) <= b.w + 0.12 && Math.abs(z - b.z) <= b.d + 0.12 && y <= b.h + 0.05 && y >= (b.under ?? -9) - 0.05);
  const held = (x, y, z) => holding(around(map, x, z), x, y, z) || !holding(originals, x, y, z); // or there never was anything
  /** What a big blast leaves round its hole: scorched streaks pointing away from it, black lumps in the middle, and clods thrown out over the rim. */
  const scars = new Map();
  /** What a building leaves: broken bricks and boards of its own colours, all over the heap, and big pieces of floor leaning on it. */
  const wreckage = (d) => {
    const s = storeysOf(map)[FELL - d[1]], out = [];
    if (!s) return out;
    const of = [...s.props.map(([n]) => n), ...s.slabs, ...s.above.flatMap((o) => o.slabs)], n = Math.round(Math.min(190, 40 + s.w * s.d * 2.2)), luck = (k) => hash(s.n * 101 + k, 91), floor0 = (x, z) => (s.ground ? groundAt(map, x, z) : s.low);
    for (let k = 0; k < n; k++) {
      const big = k < 9 + s.above.length * 4, far = big ? 0.8 : 1 + 0.9 / Math.min(s.w, s.d), x = s.x + (luck(k) * 2 - 1) * s.w * far, z = s.z + (luck(k + 400) * 2 - 1) * s.d * far;
      if (!s.ground && !around(map, x, z).some((b) => Math.abs(b.h - s.low) < 0.1 && Math.abs(b.x - x) < b.w && Math.abs(b.z - z) < b.d)) continue; // through the hole
      const c = colorOf(big ? s.slabs[k % s.slabs.length] : of[Math.floor(luck(k + 800) * of.length)]), shade = mix(c, [0.45, 0.42, 0.38], 0.25 + luck(k + 60) * 0.35), size = big ? [1.5 + luck(k + 31) * 0.9, 0.34, 1.9 + luck(k + 32) * 1.2] : [0.42 + luck(k + 33) * 0.5, 0.36 + luck(k + 34) * 0.3, 0.7 + luck(k + 35) * 0.8];
      put(out, [x, floor0(x, z) + (big ? 0.3 + luck(k + 70) * 0.4 : 0.12 + luck(k + 70) * 0.2), z], [luck(k + 80) * 6.28, (luck(k + 90) - 0.5) * (big ? 1.1 : 1.3), (luck(k + 95) - 0.5) * (big ? 0.5 : 1)], size, shade, { plain: -1 });
    }
    return out;
  };
  const wreckedBy = (y, p) => { const s = y > GATE && storeysOf(map)[FELL - y]; return !!s && Math.abs(p.at[0] - s.x) < s.w + 0.6 && Math.abs(p.at[2] - s.z) < s.d + 0.6 && p.at[1] > s.low; };
  const scarOf = (d, i) => {
    if (scars.has(d)) return scars.get(d);
    const [x, y, z, power] = d, out = [], base = map.land ? map.land(x, z) : 0, r = 1.75 * power, soil = map.paint?.(x, z) ?? map.floor;
    scars.set(d, out);
    if (y <= FELL) { out.push(...wreckage(d)); return out; }
    if (y - base > 1.4 || power < 0.95) return out;
    const lay = (px, pz, yaw, up, size, color, tilt = 0, more = {}) => { const [a, b, c] = lie(...slopeAt(map, px, pz), yaw); put(out, [px, groundAt(map, px, pz) + up, pz], [a, b + tilt, c], size, color, more); };
    const n = Math.round(11 + power * 5), luck = (k) => hash(i * 31 + k, 77);
    for (let k = 0; k < n; k++) { // streaks, some long and some short
      const a = ((k + luck(k) * 0.7) / n) * Math.PI * 2, long = (0.7 + luck(k + 50) * 1.3) * power, far = r * 0.95 + long * 0.45;
      lay(x + Math.sin(a) * far, z + Math.cos(a) * far, a, 0.03 + (k % 3) * 0.012, [0.34 * power + luck(k + 9) * 0.3, 0.1, long * 1.5], mix(soil, [0.12, 0.09, 0.08], 0.55 + luck(k + 20) * 0.35), 0, { plain: -1 });
    }
    for (let k = 0; k < n * 1.4; k++) { // clods, bigger by the rim
      const a = k * 2.4 + luck(k + 90), far = r * (0.86 + luck(k + 120) ** 2 * 1.3), big = (0.62 - (far / r - 0.86) * 0.28) * Math.sqrt(power) * (0.6 + luck(k + 150) * 0.6);
      lay(x + Math.sin(a) * far, z + Math.cos(a) * far, luck(k + 180) * 6, big * 0.12, [big * 0.9, big * 0.75, big * 1.2], k % 4 ? mix(soil, [0.2, 0.15, 0.12], 0.35 + luck(k + 200) * 0.4) : lv > 1 ? mix(EARTH, DEEP, luck(k + 210)) : mix(COOKED, SEARED, luck(k + 210)), (luck(k + 230) - 0.5) * 1.1, { plain: -1 });
    }
    for (let k = 0; k < 5 + power * 3; k++) { const a = k * 2.4, far = r * 0.42 * Math.sqrt(luck(k + 300)); lay(x + Math.sin(a) * far, z + Math.cos(a) * far, luck(k + 310) * 6, 0.06, [0.5 * power, 0.3, 0.75 * power], [0.15, 0.12, 0.11], (luck(k + 330) - 0.5) * 0.8, { plain: -1 }); }
    return out;
  };
  lv = 0; // the title and the rest are always the same
  return {
    floor, solid, roof, heaps, get rubble() { return [...heaps.values()].flat(); }, colorOf, panes, base,
    /** Piece `of` turns black, from [x, y, z] out to r metres. Returns what of the walls and roofs has changed, as `mend` does, or null. */
    char(of, x, y, z, r) {
      const s = spans[of];
      if (!s) { if (broken[of] && map.burnt?.has(of) && !broken[of].black) { broken[of].black = true; broken[of].seen = -1; return { again: true }; } return null; }
      const [list, from, to] = s, done = (sooty[of] ??= new Uint8Array((to - from) / FLOATS)); let any = false;
      for (let i = from; i < to; i += FLOATS) {
        const n = (i - from) / FLOATS, far = Math.hypot(list[i + 12] - x, list[i + 13] - y, list[i + 14] - z); if (done[n] || far > r) continue;
        done[n] = 1; any = true;
        for (const v of [0, 1, 2]) list[i + 16 + v] = list[i + 16 + v] * (0.12 + hash(n, of) * 0.1) + 0.02;
      }
      return any ? { solid: list === roof ? [] : [[from, to]], roof: list === roof ? [[from, to]] : [] } : null;
    },
    mend(x, z, reach) {
      lv = look;
      const changed = { floor: [], solid: [], roof: [], glass: [], heaps: new Set() }; // which cod, as [from, to] in the list, which panes, and which heaps
      const near = [];
      for (let i = Math.floor((x - reach - gapX * k) / HEAP); i <= Math.floor((x + reach + gapX * k) / HEAP); i++) for (let j = Math.floor((z - reach - gapZ * k) / HEAP); j <= Math.floor((z + reach + gapZ * k) / HEAP); j++) if (ground.has(`${i},${j}`)) near.push(ground.get(`${i},${j}`));
      for (const cell of near) for (const i of cell) {
        const t = tiles[i];
        if (Math.abs(t.x - x) > reach + gapX * k || Math.abs(t.z - z) > reach + gapZ * k) continue;
        if (!t.bits && ![[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => Math.abs(dentAt(map, t.x + a * gapX * k * 0.75, t.z + b * gapZ * k * 0.75)) > 0.01)) continue;
        const fresh = !t.bits;
        shatter(t);
        if (nx * nz === 1) { // small already: just move it
          for (let v = 0; v < FLOATS; v++) floor[i * FLOATS + v] = t.bits[v];
          t.bits = null;
          changed.floor.push([i * FLOATS, (i + 1) * FLOATS]);
        } else { changed.heaps.add(heapAt(t.x, t.z)); if (fresh) { floor.fill(0, i * FLOATS, (i + 1) * FLOATS); changed.floor.push([i * FLOATS, (i + 1) * FLOATS]); } }
      }
      for (const p of plants) if (p[2] >= 0 && Math.abs(p[0] - x) < reach + 3 && Math.abs(p[1] - z) < reach + 3 && dug(map, p[0], p[1])) { solid.fill(0, p[2], p[2] + FLOATS); changed.solid.push([p[2], p[2] + FLOATS]); p[2] = -1; }
      for (const r of rungs) if (r[2] >= 0 && Math.abs(r[0].x - x) < reach + 3 && Math.abs(r[0].z - z) < reach + 3 && !holds(map, r[0], r[1])) { solid.fill(0, r[2], r[2] + FLOATS); changed.solid.push([r[2], r[2] + FLOATS]); r[2] = -1; }
      map.walls.forEach((w, of) => {
        if (!w) return;
        if (spans[of]) { const [list, from, to] = spans[of]; if (lv > 1) base[of] = list.slice(from, to); list.fill(0, from, to); spans[of] = null; changed[list === roof ? 'roof' : 'solid'].push([from, to]); }
        if (broken[of]?.seen === w.seen) return;
        const heap = heapAt(w.box.x, w.box.z);
        if (!broken[of]) keep(ruins, heap, of);
        broken[of] = { seen: w.seen, cod: remains(w) };
        changed.heaps.add(heap);
      });
      for (; heard < map.digs.length; heard++) { const [a, y, b, power] = map.digs[heard]; for (const p of panes) if (!p.broken && (y <= FELL ? wreckedBy(y, p) : Math.hypot(p.at[0] - a, p.at[1] - y, p.at[2] - b) < 5.5 * power)) { p.broken = 1; changed.glass.push(p); } }
      for (const t of trims) if (Math.abs(t.b.x - x) < reach + 3 && Math.abs(t.b.z - z) < reach + 3) {
        const { cod, whole } = fittings(t.was, t.b, held), heap = heapAt(t.b.x, t.b.z);
        if (whole || t.cod?.length === cod.length) continue;
        if (!t.cod) { solid.fill(0, t.from, t.to); changed.solid.push([t.from, t.to]); keep(loose, heap, t); }
        t.cod = cod;
        changed.heaps.add(heap);
        for (const p of t.panes) p.gone = p.broken = 1;
      }
      const from = map.digs.length - SCARS, latest = map.digs.filter((d, i) => d[1] > GATE && (i >= from || d[1] <= FELL)); // and every building that fell, however long ago
      for (const d of scars.keys()) if (!latest.includes(d)) { scars.delete(d); changed.heaps.add(heapAt(d[0], d[2])); }
      latest.forEach((d) => { if (!scars.has(d) || Math.hypot(d[0] - x, d[2] - z) < reach + 5) { scars.delete(d); changed.heaps.add(heapAt(d[0], d[2])); } }); // new, or the ground there has changed
      for (const heap of changed.heaps) {
        const list = [], add = (cod) => { for (const v of cod) list.push(v); };
        for (const of of ruins.get(heap) ?? []) add(broken[of].cod);
        for (const t of loose.get(heap) ?? []) add(t.cod);
        for (const i of ground.get(heap) ?? []) if (tiles[i].bits) add(tiles[i].bits);
        latest.forEach((d) => { if (heapAt(d[0], d[2]) === heap) add(scarOf(d, Math.round(d[0] * 7 + d[2] * 13) + 999)); });
        heaps.set(heap, list);
      }
      lv = 0;
      return changed;
    },
  };
}

const LETTERS = {
  C: Array.from({ length: 9 }, (_, i) => { const a = 0.75 + (i / 8) * (Math.PI * 2 - 1.5); return [Math.cos(a), Math.sin(a), a + HALF]; }),
  O: Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; return [Math.cos(a), Math.sin(a), a + HALF]; }),
  D: [...Array.from({ length: 4 }, (_, i) => [-0.75, -0.75 + i * 0.5, HALF]), ...Array.from({ length: 7 }, (_, i) => { const a = -HALF * 0.92 + (i / 6) * Math.PI * 0.92; return [-0.5 + Math.cos(a) * 1.35, Math.sin(a), a + HALF]; })],
};
const bowl = (y, r, h) => Array.from({ length: 4 }, (_, i) => { const a = -1.25 + (i / 3) * 2.5; return [-0.45 + Math.cos(a) * r, y + Math.sin(a) * h, a + HALF]; });
Object.assign(LETTERS, {
  A: [...[0.14, 0.5, 0.86].flatMap((t) => [[-0.85 + 0.85 * t, -1 + 2 * t, 1.17], [0.85 - 0.85 * t, -1 + 2 * t, Math.PI - 1.17]]), [0, -0.3, 0]],
  B: [...Array.from({ length: 4 }, (_, i) => [-0.6, -0.75 + i * 0.5, HALF]), ...bowl(0.52, 1, 0.45), ...bowl(-0.5, 1.15, 0.5)],
});
/** One letter, k metres to a unit, turned to face a camera looking along yaw. */
export function writeLetter(list, c, [x, y, z], yaw, k, colour, flash = 0) {
  for (const [u, v, a] of LETTERS[c]) {
    const back = Math.cos(a) < 0;
    put(list, [x + Math.cos(yaw) * u * k, y + v * k, z - Math.sin(yaw) * u * k], [yaw + (back ? HALF : -HALF), Math.asin(Math.max(-1, Math.min(1, Math.sin(a)))), 0], [0.3 * k, 0.42 * k, k], colour, { flash });
  }
}
/** The title, written by a school of cod. Centred on the origin, facing +z. */
export function writeTitle(list, time, thump = 0) { // thump: 0 to 1, how hard the music is hitting
  [...'COD'].forEach((c, k) => {
    for (const [x, y, a] of LETTERS[c]) {
      const bob = Math.sin(time * 2 + x * 2 + k) * 0.05;
      // Swim along the stroke: point the nose along the angle a in the x-y plane.
      const dx = Math.cos(a), dy = Math.sin(a);
      const big = 1 + thump * 0.13, fat = 1 + thump * 0.45; // each letter swells about its own middle, and its cod puff up
      put(list, [(k - 1) * 2.75 * (1 + thump * 0.03) + x * big, (y + bob) * big, thump * 0.35], [dx < 0 ? HALF : -HALF, Math.asin(Math.max(-1, Math.min(1, dy))), 0], [0.3 * fat, 0.42 * fat, 1 + thump * 0.1], [[0.95, 0.55, 0.25], [0.95, 0.75, 0.3], [0.9, 0.42, 0.4]][k], { wiggle: 0.5, phase: x * 3 + y * 5, speed: 7 });
    }
  });
}
