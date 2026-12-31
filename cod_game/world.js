// The arena, built out of cod.
import { brickAt, brickPlace, dentAt, dug, hash, holds } from './dig.js';
import { groundAt, mapById, slopeAt } from './maps.js';
import { put } from './gl.js';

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
const COOKED = [0.98, 0.95, 0.87], SEARED = [0.78, 0.52, 0.26];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Colour of ground dug `dent` deep: browned at the edge, then white flakes. */
const cooked = (color, dent) => (dent < 0.02 ? color : dent < 0.14 ? mix(color, SEARED, Math.min(1, dent / 0.07)) : mix(SEARED, COOKED, Math.min(1, (dent - 0.14) / 0.1)));

/** The arena as lists of cod: floor, solid and roof hardly ever change, and rubble stands in for
 *  whatever has been broken. mend(x, z, reach) brings them up to date after a blast, and
 *  returns which of floor, solid and roof changed. The roof is apart so the menu can look in. */
export function buildArena(map) {
  const plants = []; // weed: where each stands in `solid`
  const floor = [], solid = [], roof = [], rubble = [], tiles = [], spans = [], broken = [];
  const hills = !!map.land;
  const k = map.tile ?? (hills ? (map.size > 30 ? 1.5 : 1) : map.size > 30 ? 1.3 : 1); // big arenas have gentler hills, so bigger cod will do
  const [gapX, gapZ, wide, long] = hills ? [0.88, 0.94, 1.5, 2.2] : [1.32, 1.62, 2, 3.5];
  const m = Math.ceil(map.size / gapZ / k) + 2, n = Math.ceil(map.size / gapX / k) + 2;
  for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) {
    const x = (i * gapX + (j % 2 ? gapX / 2 : 0)) * k, z = j * gapZ * k;
    if (map.within && !map.within(x, z, 2)) continue;
    const y = hills ? map.land(x, z) : 0;
    const [sx, sz] = hills ? slopeAt({ height: map.land }, x, z) : [0, 0], steep = Math.hypot(sx, sz);
    const color = shade((map.paint?.(x, z) ?? map.floor).map((v) => v * (0.86 + Math.min(0.42, y * 0.075)) * (hills ? 1 - Math.min(0.3, steep * 0.25) : 1.16)), 0.12); // higher is paler and slopes are darker, so the shape reads
    const flat = hills ? lie(sx, sz, 0) : [0, 0.035 / k, 0];
    put(floor, [x, y - (hills ? 0.1 : 0.13) + (i % 2) * 0.012, z], flat, [wide * k, 0.3, long * k], color, { plain: map.front ? -1 : 0.85 });
    tiles.push({ x, z, color, bits: null, yaw: 0 });
    if (hills && steep > 0.85) for (const [a, b] of [[0, 0], [0.5, 0.5]]) { // more, laid across, so steep banks have no gaps
      const px = x + a * gapX * k, pz = z + b * gapZ * k;
      put(floor, [px, map.land(px, pz) - 0.16, pz], lie(...slopeAt({ height: map.land }, px, pz), HALF), [wide * k, 0.3, long * k], color, { plain: map.front ? -1 : 0.85 });
      tiles.push({ x: px, z: pz, color, bits: null, yaw: HALF });
    }
  }
  /** Swap a big floor cod for smaller ones that follow the bowl. */
  const nx = Math.max(1, Math.round((gapX * k) / 0.8)), nz = Math.max(1, Math.round((gapZ * k) / 0.8));
  const shatter = (t) => {
    t.bits = [];
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
      const x = t.x + ((a + 0.5) / nx - 0.5) * gapX * k, z = t.z + ((b + 0.5) / nz - 0.5) * gapZ * k;
      const dent = dentAt(map, x, z), turn = dent > 0.1 ? ((x * 7 + z * 13) % 1.4) - 0.7 : 0;
      put(t.bits, [x, groundAt(map, x, z) - 0.09 - t.yaw * 0.04, z], lie(...slopeAt(map, x, z), t.yaw + turn), [(wide * k) / nx * 1.12, dent > 0.12 ? 0.42 : 0.3, (long * k) / nz * 1.15], cooked(t.color, dent), { plain: map.front ? -1 : dent > 0.12 ? 0 : 0.85 });
    }
  };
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
  } else if (map.border) for (const s of map.border) stack(solid, ...s, 3.3 + map.rim, map.wall, 0, 1.6);
  else for (const [a, b, c, d] of [[-e, -e, e, -e], [e, -e, e, e], [e, e, -e, e], [-e, e, -e, -e]]) stack(solid, a, b, c, d, 3.3 + map.rim, map.wall);
  const originals = (map.whole ?? mapById(map.id)).boxes; // those already broken are drawn too, then hidden by mend
  const colorOf = (of) => map.crates[(originals[of].look ?? of) % map.crates.length];
  /** Draw one box, whole: a thin wall, a floor, or four walls and a lid. */
  const whole = (b) => {
    if (b.rock) return;
    if (b.leaf) return void foliage(solid, b, map.leaves ?? [colorOf(b.of)]);
    if (b.bark) return void bark(solid, b, colorOf(b.of));
    const color = colorOf(b.of), grain = (map.grain ?? 1) * (b.coarse ?? 1);
    const w = b.w - 0.2, d = b.d - 0.2, low = b.under ?? b.base ?? 0, tall = b.h - 0.12 - low;
    if (b.under !== undefined && b.h - low < 0.5) { // one layer of flat cod, seen from above and below
      const [gx, gz] = (b.roof ? [2.4, 3] : [1, 2.05]).map((v) => v * grain), nx = Math.max(1, Math.round((b.w * 2) / gx)), nz = Math.max(1, Math.round((b.d * 2) / gz));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) put(b.roof ? roof : solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, low + 0.19 + (i % 2) * 0.02, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.55, 0.42, (b.d * 2 / nz) * 1.3], shade(color, 0.14), { plain: 0.85 });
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
      put(solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, b.h - 0.14, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.45, 0.3, (b.d * 2 / nz) * 1.2], shade(color, 0.2));
  };
  originals.forEach((b, of) => { const list = b.roof ? roof : solid, from = list.length; whole({ ...b, of }); spans[of] = [list, from, list.length]; });
  // Ladders: a long cod up each side, and small ones to step on.
  const rungs = [];
  for (const l of map.ladders) {
    const [px, pz] = [-l.dz, l.dx], x = l.x + l.dx * 0.55, z = l.z + l.dz * 0.55, base = groundAt(map, l.x, l.z), side = Math.atan2(px, pz);
    const piece = (y, ...how) => { rungs.push([l, y, solid.length]); put(solid, ...how); };
    for (let y = base; y < l.top - 0.2; y += 2.6) for (const s of [-1, 1]) piece(y + 1.2, [x + px * s * 0.44, Math.min(l.top - 1.1, y + 1.3), z + pz * s * 0.44], [side, (s * HALF), 0], [0.17, 0.2, 2.95], [0.95, 0.76, 0.3], { plain: 0.6 });
    for (let y = base + 0.4, i = 0; y < l.top; y += 0.62, i++) piece(y, [x, y, z], [side + (i % 2 ? Math.PI : 0), 0, 0], [0.13, 0.17, 0.98], [0.9, 0.52, 0.24], { plain: 0.4 });
  }
  // Weed: tall thin cod on their noses, swaying. Nothing solid, but good to hide in.
  for (const [bx, bz, r] of map.beds) for (let i = 0, n = Math.round(r * r * 6.5); i < n; i++) {
    const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n), x = bx + Math.cos(a) * d, z = bz + Math.sin(a) * d, tall = 1.5 + rand() * 0.9, from = solid.length;
    put(solid, [x, groundAt(map, x, z) + tall * 0.42, z], [rand() * 6, -HALF + (rand() - 0.5) * 0.3, 0], [tall * 0.13, tall * 0.2, tall], shade(i % 6 ? [0.36, 0.6, 0.22] : [0.62, 0.68, 0.26], 0.3), { wiggle: 0.5, phase: x + z, speed: 1.6, plain: 0.5 });
    plants.push([x, z, from]);
  }
  // Towers beyond the walls: cod standing on their tails.
  if (!map.bare) for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand() * 0.1;
    const r = map.size + 12 + rand() * 9, h = 9 + rand() * 11;
    put(solid, [Math.cos(a) * r, h * 0.42, Math.sin(a) * r], [rand() * 6, HALF, 0], [h * 0.26, h * 0.36, h], shade([0.4, 0.66, 0.6], 0.3));
  }
  /** What is left of a broken wall, one cod to a brick: white where it was torn, brown where it was scorched. */
  const remains = (w) => {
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
  /** What a big blast leaves round its hole: scorched streaks pointing away from it, black lumps in the middle, and clods thrown out over the rim. */
  const scars = new Map();
  const scarOf = (d, i) => {
    if (scars.has(d)) return scars.get(d);
    const [x, y, z, power] = d, out = [], base = map.land ? map.land(x, z) : 0, r = 1.75 * power, soil = map.paint?.(x, z) ?? map.floor;
    scars.set(d, out);
    if (y - base > 1.4 || power < 0.95) return out;
    const lay = (px, pz, yaw, up, size, color, tilt = 0, more = {}) => { const [a, b, c] = lie(...slopeAt(map, px, pz), yaw); put(out, [px, groundAt(map, px, pz) + up, pz], [a, b + tilt, c], size, color, more); };
    const n = Math.round(11 + power * 5), luck = (k) => hash(i * 31 + k, 77);
    for (let k = 0; k < n; k++) { // streaks, some long and some short
      const a = ((k + luck(k) * 0.7) / n) * Math.PI * 2, long = (0.7 + luck(k + 50) * 1.3) * power, far = r * 0.95 + long * 0.45;
      lay(x + Math.sin(a) * far, z + Math.cos(a) * far, a, 0.03 + (k % 3) * 0.012, [0.34 * power + luck(k + 9) * 0.3, 0.1, long * 1.5], mix(soil, [0.12, 0.09, 0.08], 0.55 + luck(k + 20) * 0.35), 0, { plain: -1 });
    }
    for (let k = 0; k < n * 1.4; k++) { // clods, bigger by the rim
      const a = k * 2.4 + luck(k + 90), far = r * (0.86 + luck(k + 120) ** 2 * 1.3), big = (0.62 - (far / r - 0.86) * 0.28) * Math.sqrt(power) * (0.6 + luck(k + 150) * 0.6);
      lay(x + Math.sin(a) * far, z + Math.cos(a) * far, luck(k + 180) * 6, big * 0.12, [big * 0.9, big * 0.75, big * 1.2], k % 4 ? mix(soil, [0.2, 0.15, 0.12], 0.35 + luck(k + 200) * 0.4) : mix(COOKED, SEARED, luck(k + 210)), (luck(k + 230) - 0.5) * 1.1, { plain: -1 });
    }
    for (let k = 0; k < 5 + power * 3; k++) { const a = k * 2.4, far = r * 0.42 * Math.sqrt(luck(k + 300)); lay(x + Math.sin(a) * far, z + Math.cos(a) * far, luck(k + 310) * 6, 0.06, [0.5 * power, 0.3, 0.75 * power], [0.15, 0.12, 0.11], (luck(k + 330) - 0.5) * 0.8, { plain: -1 }); }
    return out;
  };
  return {
    floor, solid, roof, rubble, colorOf,
    mend(x, z, reach) {
      const changed = { floor: false, solid: false, roof: false };
      tiles.forEach((t, i) => {
        if (Math.abs(t.x - x) > reach + gapX * k || Math.abs(t.z - z) > reach + gapZ * k) return;
        if (!t.bits && ![[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => dentAt(map, t.x + a * gapX * k * 0.75, t.z + b * gapZ * k * 0.75) > 0.01)) return;
        const fresh = !t.bits;
        shatter(t);
        if (nx * nz === 1) { // small already: just move it
          for (let v = 0; v < FLOATS; v++) floor[i * FLOATS + v] = t.bits[v];
          t.bits = null;
          changed.floor = true;
        } else if (fresh) { floor.fill(0, i * FLOATS, (i + 1) * FLOATS); changed.floor = true; }
      });
      for (const p of plants) if (p[2] >= 0 && Math.abs(p[0] - x) < reach + 3 && Math.abs(p[1] - z) < reach + 3 && dug(map, p[0], p[1])) { solid.fill(0, p[2], p[2] + FLOATS); p[2] = -1; changed.solid = true; }
      for (const r of rungs) if (r[2] >= 0 && Math.abs(r[0].x - x) < reach + 3 && Math.abs(r[0].z - z) < reach + 3 && !holds(map, r[0], r[1])) { solid.fill(0, r[2], r[2] + FLOATS); r[2] = -1; changed.solid = true; }
      rubble.length = 0;
      map.walls.forEach((w, of) => {
        if (!w) return;
        if (spans[of]) { const [list, from, to] = spans[of]; list.fill(0, from, to); spans[of] = null; changed[list === roof ? 'roof' : 'solid'] = true; }
        if (broken[of]?.seen !== w.seen) broken[of] = { seen: w.seen, cod: remains(w) };
        for (const v of broken[of].cod) rubble.push(v);
      });
      for (const t of tiles) if (t.bits) for (const v of t.bits) rubble.push(v);
      const latest = map.digs.slice(-SCARS);
      for (const d of scars.keys()) if (!latest.includes(d)) scars.delete(d);
      for (const [d] of scars) if (Math.hypot(d[0] - x, d[2] - z) < reach + 5) scars.delete(d); // the ground there has changed
      latest.forEach((d, i) => { for (const v of scarOf(d, map.digs.length - latest.length + i)) rubble.push(v); });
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
