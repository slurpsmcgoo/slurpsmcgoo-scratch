// The arena, built out of cod.
import { brickAt, brickPlace, dentAt, hash } from './dig.js';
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

/** The turn that lays a cod flat on a slope, nose towards yaw. */
export const lie = (sx, sz, yaw) => [yaw, Math.atan(-sx * Math.sin(yaw) - sz * Math.cos(yaw)), Math.atan(sx * Math.cos(yaw) - sz * Math.sin(yaw))];

const FLOATS = 24; // numbers per cod in a list, as gl.js has them
const COOKED = [0.98, 0.95, 0.87], SEARED = [0.78, 0.52, 0.26];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Colour of ground dug `dent` deep: browned at the edge, then white flakes. */
const cooked = (color, dent) => (dent < 0.02 ? color : dent < 0.14 ? mix(color, SEARED, Math.min(1, dent / 0.07)) : mix(SEARED, COOKED, Math.min(1, (dent - 0.14) / 0.1)));

/** The arena as lists of cod: floor, solid and roof hardly ever change, and rubble stands in for
 *  whatever has been broken. mend(x, z, reach) brings them up to date after a blast, and
 *  returns which of floor, solid and roof changed. The roof is apart so the menu can look in. */
export function buildArena(map) {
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
    const color = shade(map.floor.map((v) => v * (0.86 + Math.min(0.42, y * 0.075)) * (hills ? 1 - Math.min(0.3, steep * 0.25) : 1.16)), 0.12); // higher is paler and slopes are darker, so the shape reads
    const flat = hills ? lie(sx, sz, 0) : [0, 0.035 / k, 0];
    put(floor, [x, y - (hills ? 0.1 : 0.13) + (i % 2) * 0.012, z], flat, [wide * k, 0.3, long * k], color, { plain: 0.85 });
    tiles.push({ x, z, color, bits: null, yaw: 0 });
    if (hills && steep > 0.85) for (const [a, b] of [[0, 0], [0.5, 0.5]]) { // more, laid across, so steep banks have no gaps
      const px = x + a * gapX * k, pz = z + b * gapZ * k;
      put(floor, [px, map.land(px, pz) - 0.16, pz], lie(...slopeAt({ height: map.land }, px, pz), HALF), [wide * k, 0.3, long * k], color, { plain: 0.85 });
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
      put(t.bits, [x, groundAt(map, x, z) - 0.09 - t.yaw * 0.04, z], lie(...slopeAt(map, x, z), t.yaw + turn), [(wide * k) / nx * 1.12, dent > 0.12 ? 0.42 : 0.3, (long * k) / nz * 1.15], cooked(t.color, dent), { plain: dent > 0.12 ? 0 : 0.85 });
    }
  };
  const e = map.size + 0.35;
  const grain = map.grain ?? 1; // bigger cod in bigger arenas
  if (map.border) for (const s of map.border) stack(solid, ...s, 3.3 + map.rim, map.wall, 0, 1.6);
  else for (const [a, b, c, d] of [[-e, -e, e, -e], [e, -e, e, e], [e, e, -e, e], [-e, e, -e, -e]]) stack(solid, a, b, c, d, 3.3 + map.rim, map.wall);
  const originals = mapById(map.id).boxes; // those already broken are drawn too, then hidden by mend
  const colorOf = (of) => map.crates[(originals[of].look ?? of) % map.crates.length];
  /** Draw one box, whole: a thin wall, a floor, or four walls and a lid. */
  const whole = (b) => {
    if (b.rock) return;
    const color = colorOf(b.of);
    const w = b.w - 0.2, d = b.d - 0.2, low = b.under ?? b.base ?? 0, tall = b.h - 0.12 - low;
    if (b.under !== undefined && b.h - low < 0.5) { // one layer of flat cod, seen from above and below
      const [gx, gz] = (b.roof ? [2.4, 3] : [1, 2.05]).map((v) => v * grain), nx = Math.max(1, Math.round((b.w * 2) / gx)), nz = Math.max(1, Math.round((b.d * 2) / gz));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) put(b.roof ? roof : solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, low + 0.19 + (i % 2) * 0.02, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.55, 0.42, (b.d * 2 / nz) * 1.3], shade(color, 0.14), { plain: 0.85 });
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
  // Towers beyond the walls: cod standing on their tails.
  for (let i = 0; i < 26; i++) {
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
      rubble.length = 0;
      map.walls.forEach((w, of) => {
        if (!w) return;
        if (spans[of]) { const [list, from, to] = spans[of]; list.fill(0, from, to); spans[of] = null; changed[list === roof ? 'roof' : 'solid'] = true; }
        if (broken[of]?.seen !== w.seen) broken[of] = { seen: w.seen, cod: remains(w) };
        for (const v of broken[of].cod) rubble.push(v);
      });
      for (const t of tiles) if (t.bits) for (const v of t.bits) rubble.push(v);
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
export function writeTitle(list, time) {
  [...'COD'].forEach((c, k) => {
    for (const [x, y, a] of LETTERS[c]) {
      const bob = Math.sin(time * 2 + x * 2 + k) * 0.05;
      // Swim along the stroke: point the nose along the angle a in the x-y plane.
      const dx = Math.cos(a), dy = Math.sin(a);
      put(list, [(k - 1) * 2.75 + x, y + bob, 0], [dx < 0 ? HALF : -HALF, Math.asin(Math.max(-1, Math.min(1, dy))), 0], [0.3, 0.42, 1], [[0.95, 0.55, 0.25], [0.95, 0.75, 0.3], [0.9, 0.42, 0.4]][k], { wiggle: 0.5, phase: x * 3 + y * 5, speed: 7 });
    }
  });
}
