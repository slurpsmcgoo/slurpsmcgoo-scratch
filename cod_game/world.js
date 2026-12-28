// The arena, built out of cod.
import { groundAt, slopeAt } from './maps.js';
import { put } from './gl.js';

const HALF = Math.PI / 2;
const rand = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const shade = ([r, g, b], by) => { const k = 1 + (rand() - 0.5) * by; return [r * k, g * k, b * k]; };

/** A wall of cod lying nose to tail in rows, from a to b. */
function stack(list, ax, az, bx, bz, height, color, base = 0) {
  const len = Math.hypot(bx - ax, bz - az);
  const n = Math.max(1, Math.round(len / 2.1));
  const rows = Math.max(1, Math.round(height / 0.55));
  const yaw = Math.atan2(-(bx - ax), -(bz - az));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    put(list, [ax + (bx - ax) * t, base + (r + 0.5) * (height / rows), az + (bz - az) * t], [yaw + (r % 2 ? Math.PI : 0), 0, 0], [0.5, (height / rows) * 1.5, (len / n) * 1.22], shade(color, 0.22));
  }
}

/** The turn that lays a cod flat on a slope, nose towards yaw. */
export const lie = (sx, sz, yaw) => [yaw, Math.atan(-sx * Math.sin(yaw) - sz * Math.cos(yaw)), Math.atan(sx * Math.cos(yaw) - sz * Math.sin(yaw))];

/** Fills the lists with everything that never moves. */
export function buildArena(map, floor, solid) {
  if (map.height) { // hills need smaller cod, tilted to lie along the slope
    const k = map.size > 30 ? 1.5 : 1; // big arenas have gentler hills, so bigger cod will do
    const m = Math.ceil(map.size / 0.94 / k) + 2, n = Math.ceil(map.size / 0.88 / k) + 2;
    for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) {
      const x = (i * 0.88 + (j % 2 ? 0.44 : 0)) * k, z = j * 0.94 * k;
      const y = groundAt(map, x, z), [sx, sz] = slopeAt(map, x, z);
      const lit = 0.86 + Math.min(0.42, y * 0.075); // higher is paler, so the shape reads
      put(floor, [x, y - 0.1 + (i % 2) * 0.012, z], lie(sx, sz, 0), [1.5 * k, 0.3, 2.2 * k], shade(map.floor.map((v) => v * lit), 0.12), { plain: 0.85 });
    }
  } else {
    const k = map.size > 30 ? 1.3 : 1, m = Math.ceil(map.size / 1.62 / k) + 1, n = Math.ceil(map.size / 1.32 / k) + 1;
    for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) put(floor, [(i * 1.32 + (j % 2 ? 0.66 : 0)) * k, -0.13 + (i % 2) * 0.012, j * 1.62 * k], [0, 0.035 / k, 0], [2 * k, 0.3, 3.5 * k], shade(map.floor, 0.12), { plain: 0.85 });
  }
  const e = map.size + 0.35;
  for (const [a, b, c, d] of [[-e, -e, e, -e], [e, -e, e, e], [e, e, -e, e], [-e, e, -e, -e]]) stack(solid, a, b, c, d, 3.3, map.wall);
  map.boxes.forEach((b, k) => {
    const color = map.crates[k % map.crates.length];
    const w = b.w - 0.2, d = b.d - 0.2, low = b.base ?? 0, tall = b.h - 0.12 - low;
    stack(solid, b.x - w, b.z - d, b.x + w, b.z - d, tall, color, low);
    stack(solid, b.x + w, b.z + d, b.x - w, b.z + d, tall, color, low);
    stack(solid, b.x + w, b.z - d, b.x + w, b.z + d, tall, color, low);
    stack(solid, b.x - w, b.z + d, b.x - w, b.z - d, tall, color, low);
    const nx = Math.max(1, Math.round(b.w * 2 / 0.75)), nz = Math.max(1, Math.round(b.d * 2 / 1.7));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) // the lid
      put(solid, [b.x - b.w + ((i + 0.5) / nx) * b.w * 2, b.h - 0.14, b.z - b.d + ((j + 0.5) / nz) * b.d * 2], [i % 2 ? Math.PI : 0, 0, 0], [(b.w * 2 / nx) * 1.45, 0.3, (b.d * 2 / nz) * 1.2], shade(color, 0.2));
  });
  // Towers beyond the walls: cod standing on their tails.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand() * 0.1;
    const r = map.size + 12 + rand() * 9, h = 9 + rand() * 11;
    put(solid, [Math.cos(a) * r, h * 0.42, Math.sin(a) * r], [rand() * 6, HALF, 0], [h * 0.26, h * 0.36, h], shade([0.4, 0.66, 0.6], 0.3));
  }
}

const LETTERS = {
  C: Array.from({ length: 9 }, (_, i) => { const a = 0.75 + (i / 8) * (Math.PI * 2 - 1.5); return [Math.cos(a), Math.sin(a), a + HALF]; }),
  O: Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; return [Math.cos(a), Math.sin(a), a + HALF]; }),
  D: [...Array.from({ length: 4 }, (_, i) => [-0.75, -0.75 + i * 0.5, HALF]), ...Array.from({ length: 7 }, (_, i) => { const a = -HALF * 0.92 + (i / 6) * Math.PI * 0.92; return [-0.5 + Math.cos(a) * 1.35, Math.sin(a), a + HALF]; })],
};
/** The title, written by a school of cod. Centred on the origin, facing +z. */
export function writeTitle(list, time, grit) {
  [...'COD'].forEach((c, k) => {
    for (const [x, y, a] of LETTERS[c]) {
      const bob = Math.sin(time * 2 + x * 2 + k) * 0.05;
      // Swim along the stroke: point the nose along the angle a in the x-y plane.
      const dx = Math.cos(a), dy = Math.sin(a);
      put(list, [(k - 1) * 2.75 + x, y + bob, 0], [dx < 0 ? HALF : -HALF, Math.asin(Math.max(-1, Math.min(1, dy))), 0], [0.3, 0.42, 1], grit ? [0.8, 0.16, 0.12] : [[0.95, 0.55, 0.25], [0.95, 0.75, 0.3], [0.9, 0.42, 0.4]][k], { wiggle: grit ? 0.12 : 0.5, phase: x * 3 + y * 5, speed: grit ? 2 : 7, wounds: grit ? 0.75 : 0 });
    }
  });
}
