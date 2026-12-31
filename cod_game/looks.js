// A prototype: the same arena at five levels of detail, from big cod in rows to small ones laid like bricks, boards and leaves.
// 0: as it has always been. 1: the same with their eyes shut. 2: laid like masonry. 3: fittings: frames, glass, shutters, doors, grass.
// 4: everything finer still. Drawing only: what is solid is the same at every level.
import { put } from './gl.js';
import { groundAt } from './maps.js';

const HALF = Math.PI / 2, PI = Math.PI, SHUT = -0.95; // SHUT: no eyes, no stripe, fins folded in
export const level = () => globalThis.__look ?? 0;
const rnd = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const vary = (c, by) => { const k = 1 + (rnd() - 0.5) * by; return c.map((v) => v * k); };
const dim = (c, k) => c.map((v) => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** One cod that fills w by h by l metres, more or less. Lies along yaw. */
const LOAF = -0.97, SACKED = -0.96;
const slab = (list, at, turn, [w, h, l], c, more = {}) => put(list, at, turn, [w * 1.07, h * 1.05, l * 1.08], c, { plain: LOAF, ...more });
/** One in many looks back at you. */
const seen = (lv) => (lv < 4 && rnd() < (lv === 2 ? 0.03 : 0.008) ? { plain: 0.25 } : {});
const WOOD = [0.42, 0.3, 0.2], PALE = [0.86, 0.83, 0.76], SACK = [0.68, 0.6, 0.44], GREEN = [[0.3, 0.44, 0.36], [0.33, 0.42, 0.52], [0.5, 0.26, 0.22], [0.55, 0.5, 0.36]];

/** A course of cod along one face. axis: true along x. */
function courses(list, lv, { ax, az, along, len, low, tall, deep, color, stuff, snow }) {
  const at = (u, y, v = 0) => (along ? [ax + u, y, az + v] : [ax + v, y, az + u]), yaw = along ? HALF : 0;
  const [bh, bl] = stuff === 'plaster' ? [0.62, 1.7] : stuff === 'concrete' ? [0.7, 2.2] : [[0, 0], [0, 0], [0.34, 0.95], [0.235, 0.6], [0.165, 0.42]][lv], by = { plaster: 0.05, concrete: 0.08, stone: 0.34, brick: 0.26 }[stuff];
  // the mortar: dark, or smooth
  const nb = Math.max(1, Math.round(len / 1.1)), mb = Math.max(1, Math.round(tall / 0.5)), back = stuff === 'plaster' || stuff === 'concrete' ? dim(color, 0.95) : dim(color, 0.6);
  for (let i = 0; i < nb; i++) for (let j = 0; j < mb; j++) slab(list, at(((i + 0.5) / nb - 0.5) * len, low + ((j + 0.5) / mb) * tall), [yaw + ((i + j) % 2 ? PI : 0), 0, 0], [deep * 0.8, tall / mb, len / nb], back, { plain: LOAF });
  const rows = Math.max(1, Math.round(tall / bh)), h = tall / rows;
  for (let r = 0; r < rows; r++) {
    let u = -len / 2 - (r % 2 ? bl / 2 : 0);
    for (let k = 0; u < len / 2 - 0.03; k++) {
      const l = bl * (stuff === 'stone' ? 0.7 + rnd() * 0.7 : 1), a = Math.max(-len / 2, u), b = Math.min(len / 2, u + l);
      u += l;
      if (b - a < 0.06) continue;
      const c = vary(stuff === 'stone' && rnd() < 0.3 ? blend(color, [0.6, 0.58, 0.52], 0.5) : color, by);
      slab(list, at((a + b) / 2, low + (r + 0.5) * h, (rnd() - 0.5) * (stuff === 'stone' ? 0.05 : 0.02)), [yaw + (rnd() < 0.5 ? PI : 0), 0, 0], [deep, h * (stuff === 'plaster' || stuff === 'concrete' ? 1.02 : 0.9), (b - a) * (stuff === 'plaster' || stuff === 'concrete' ? 1.04 : 0.95)], c, stuff === 'brick' || stuff === 'stone' ? seen(lv) : {});
    }
  }
  if (snow) for (let i = 0, n = Math.max(1, Math.round(len / 0.7)); i < n; i++) slab(list, at(((i + 0.5) / n - 0.5) * len, low + tall + 0.04), [yaw + (i % 2 ? PI : 0), 0, 0], [deep * 1.1, 0.16, (len / n) * 1.05], vary([0.93, 0.95, 0.98], 0.05));
}
/** Boards side by side, flat: [x0, z0, x1, z1] at height y. */
function boards(list, lv, x0, z0, x1, z1, y, color, thick = 0.16, lengthways = x1 - x0 > z1 - z0) {
  const wide = [0, 0, 0.36, 0.24, 0.17][lv], long = [0, 0, 1.9, 1.7, 1.5][lv], [L, W] = lengthways ? [x1 - x0, z1 - z0] : [z1 - z0, x1 - x0], n = Math.max(1, Math.round(W / wide)), m = Math.max(1, Math.round(L / long));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const v = ((i + 0.5) / n) * W, u = ((j + 0.5) / m) * L + (m > 1 && j && j < m - 1 ? (i % 2 ? 0.2 : -0.2) : 0);
    slab(list, lengthways ? [x0 + u, y, z0 + v] : [x0 + v, y, z0 + u], [(lengthways ? HALF : 0) + ((i + j) % 2 ? PI : 0), 0, 0], [(W / n) * 0.96, thick, (L / m) * 1.0], vary(color, 0.2));
  }
}
const beam = (list, a, b, t, c, more) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); slab(list, a.map((v, i) => (v + b[i]) / 2), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / l), 0], [t, t, l], c, more); };
/** Bags of sand, each a fat cod, laid like bricks. */
function bags(list, lv, b, low) {
  const along = b.w > b.d, len = Math.max(b.w, b.d) * 2, deep = Math.min(b.w, b.d) * 2, tall = b.h - low, bl = [0, 0, 0.8, 0.62, 0.5][lv], bh = [0, 0, 0.3, 0.23, 0.18][lv], rows = Math.max(1, Math.round(tall / bh)), n = Math.max(1, Math.round(len / bl)), m = Math.max(1, Math.round(deep / (bl * 0.7)));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const u = ((i + 0.5 + (r % 2 ? 0.25 : -0.25)) / n - 0.5) * len, v = ((j + 0.5) / m - 0.5) * deep, h = tall / rows;
    put(list, along ? [b.x + u, low + (r + 0.5) * h, b.z + v] : [b.x + v, low + (r + 0.5) * h, b.z + u], [(along ? HALF : 0) + (rnd() - 0.5) * 0.22 + (rnd() < 0.5 ? PI : 0), (rnd() - 0.5) * 0.08, 0], [(deep / m) * 1.25, h * 1.35, (len / n) * 1.2], vary(SACK, 0.2), { plain: SACKED });
  }
}
/** Leaves, smaller and more of them the higher the level. */
function leaves(list, lv, b, colours, snow) {
  const low = b.under ?? b.base ?? 0, half = (b.h - low) / 2, mid = low + half, tint = colours[b.of % colours.length], k = [1, 1, 0.8, 0.56, 0.4][lv];
  const leaf = (at, out, tip, c) => put(list, at, [out + (rnd() - 0.5) * 1.2, tip + (rnd() - 0.5) * 0.9, rnd() * 3], [0.42 * k, 0.5 * k, 0.95 * k], vary(c, 0.4), { plain: SHUT, wiggle: 0.05, phase: rnd() * 6, speed: 1.4 });
  if (b.square) {
    const along = b.w > b.d, len = Math.max(b.w, b.d) * 2, thick = Math.min(b.w, b.d), P = (u, y, v) => (along ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]);
    for (let i = 0, n = Math.round(len / 0.8); i < n; i++) slab(list, P(((i + 0.5) / n - 0.5) * len, mid - 0.08, 0), [along ? HALF : 0, 0, 0], [thick * 1.35, half * 1.8, len / n], dim(tint, 0.42), { plain: LOAF });
    const n = Math.round((len * half * 2 * 2 + len * thick * 2) * 5.2 / (k * k));
    for (let i = 0; i < n; i++) { const top = rnd() < (thick * 2) / (thick * 2 + half * 4), s = rnd() < 0.5 ? 1 : -1, u = (rnd() - 0.5) * len, lump = Math.sin(u * 2.1 + b.of) * 0.1; if (top) leaf(P(u, b.h - 0.02 + lump, (rnd() - 0.5) * thick * 2), rnd() * 6, -0.9, dim(tint, 1.2)); else { const y = low + rnd() * half * 2; leaf(P(u, y, s * (thick * 0.86 + lump * 0.5)), along ? (s > 0 ? 0 : PI) : s * HALF, -0.3, dim(tint, 0.72 + 0.4 * (y - low) / (half * 2))); } }
    return;
  }
  slab(list, [b.x, mid, b.z], [b.of, 0, 0], [b.w * 1.25, half * 1.3, b.d * 1.25], dim(tint, 0.36), { plain: SACKED });
  const n = Math.round((b.w * b.d + (b.w + b.d) * half) * 9 / (k * k));
  for (let i = 0; i < n; i++) {
    const up = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - up * up), a = i * 2.39996 + b.of, ox = Math.cos(a) * r, oz = Math.sin(a) * r, q = 0.72 + rnd() * 0.32 + 0.08 * Math.sin(a * 3 + up * 5);
    leaf([b.x + ox * b.w * q, mid + up * half * q, b.z + oz * b.d * q], Math.atan2(ox, oz), -Math.asin(up) * 0.7 + 0.35, snow && up > 0.1 && rnd() < 0.75 ? [0.93, 0.95, 0.98] : dim(tint, 0.62 + 0.5 * (up * 0.5 + 0.5)));
  }
}
/** Draw box b at level 2 or more. env: { colorOf, covered(x, z, y): is that under a roof?, snow, leaves, roof, panes }. */
export function dress(list, b, env, lv) {
  const low = b.under ?? b.base ?? 0, color = env.colorOf(b.of), tall = b.h - low, thin = Math.min(b.w, b.d) < 0.31, along = b.w > b.d, snow = env.snow && !env.covered(b.x, b.z, b.h);
  if (b.leaf) return leaves(list, lv, b, env.leaves ?? [color], env.snow);
  if (b.bark && !b.lying) { const n = [0, 0, 9, 13, 18][lv], parts = Math.max(1, Math.round(tall / 1.6)); for (let p = 0; p < parts; p++) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + p * 0.4, f = p ? 0.8 : 0.95; slab(list, [b.x + Math.cos(a) * b.w * f, low + ((p + 0.5) / parts) * tall, b.z + Math.sin(a) * b.d * f], [-a + HALF, i % 2 ? HALF : -HALF, 0], [(b.w * 8.5) / n, (b.w * 8.5) / n, (tall / parts) * 1.25], vary(color, 0.45), { plain: SACKED }); } return; }
  if (b.trap) { for (let i = 0; i < 3; i++) for (const s of [-0.09, 0.09]) for (const e of [0, 1]) put(list, [b.x + Math.cos(i * 2.094 + b.x) * s, low + tall * 0.56, b.z - Math.sin(i * 2.094 + b.x) * s], [i * 2.094 + b.x + e * PI, e ? -0.72 : 0.72, 0], [0.3, lv > 2 ? 1 : 0.8, 2.5], vary([0.33, 0.27, 0.23], 0.25), { plain: SHUT }); return; }
  if (b.under !== undefined && tall < 0.5 && !thin) { // a floor or a roof
    const top = !env.covered(b.x, b.z, b.h);
    boards(b.roof ? env.roof : list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.09, snow ? [0.93, 0.95, 0.98] : top ? blend(color, [0.45, 0.4, 0.38], 0.5) : WOOD, 0.24);
    boards(b.roof ? env.roof : list, Math.min(lv, 3), b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, low + 0.08, dim(blend(color, WOOD, 0.5), 0.8), 0.18);
    return;
  }
  if (b.look === 9 && tall < 1.3) return bags(list, lv, b, low);
  if (b.slit) return courses(list, lv, { ax: b.x, az: b.z, along: true, len: b.w * 2, low, tall, deep: b.d * 2, color, stuff: 'concrete' });
  const stuff = b.fixed && b.look === 3 ? 'concrete' : ['plaster', 'brick', 'stone', 'stone'][(b.look ?? 0) % 4];
  if (thin) {
    const len = Math.max(b.w, b.d) * 2, P = (u, y, v = 0) => (along ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]);
    courses(list, lv, { ax: b.x, az: b.z, along, len, low, tall, deep: 0.4, color: stuff === 'plaster' ? blend(color, PALE, 0.35) : color, stuff, snow: snow && !b.under });
    if (stuff === 'plaster' && !b.under && tall > 2 && lv > 2) for (const v of [-0.2, 0.2]) { // its timbers
      const n = Math.max(1, Math.round(len / 1.5)), T = dim(WOOD, 0.75);
      for (let i = 0; i <= n; i++) beam(list, P(((i / n) - 0.5) * len * 0.97, low, v), P(((i / n) - 0.5) * len * 0.97, b.h, v), 0.15, vary(T, 0.2));
      for (const y of [low + 0.1, low + tall * 0.5, b.h - 0.1]) beam(list, P(-len / 2, y, v), P(len / 2, y, v), 0.15, vary(T, 0.2));
      if (lv > 3) for (let i = 0; i < n; i++) beam(list, P(((i + (i % 2)) / n - 0.5) * len, low + 0.1, v), P(((i + 1 - (i % 2)) / n - 0.5) * len, low + tall * 0.5, v), 0.12, vary(T, 0.2));
    }
    if (b.pane || b.door) { // what goes in the opening under it
      const half = len / 2, top = b.under, foot = b.pane ? top - 1.6 : top - 2.4, F = b.pane ? PALE : dim(WOOD, 0.9), out = env.covered(...((p) => [p[0], p[2], low])(P(0, 0, 1.4))) ? -1 : 1, paint = GREEN[Math.abs(Math.round(b.x + b.z)) % 4];
      for (const s of [-1, 1]) beam(list, P(s * half, foot, 0), P(s * half, top, 0), 0.16, F, { plain: SHUT });
      for (const s of [-1, 1]) beam(list, P(s * half, foot, out * 0.18), P(s * half, top, out * 0.18), 0.13, F);
      beam(list, P(-half - 0.12, top + 0.05, out * 0.16), P(half + 0.12, top + 0.05, out * 0.16), 0.17, F);
      if (b.pane) beam(list, P(-half - 0.16, foot - 0.02, out * 0.24), P(half + 0.16, foot - 0.02, out * 0.24), 0.2, env.snow ? [0.93, 0.95, 0.98] : F);
      if (lv < 3) return;
      const leaf = (s, w, h, y, planks) => { // folded back against the wall
        for (let i = 0; i < planks; i++) slab(list, P(s * (half + 0.08 + (i + 0.5) * (w / planks)), y + h / 2, out * 0.27), [along ? HALF : 0, HALF, 0], [0.07, (w / planks) * 1.15, h * 0.96], vary(paint, 0.16));
        for (const q of lv > 3 ? [0.14, 0.5, 0.86] : [0.18, 0.82]) beam(list, P(s * (half + 0.08), y + h * q, out * 0.32), P(s * (half + 0.08 + w), y + h * q, out * 0.32), 0.07, dim(paint, 0.7));
      };
      if (b.pane) {
        const y = foot + 0.8, burst = Math.abs(Math.sin(b.x * 12.9 + b.z * 78.2) * 43758.5) % 1 < 0.3;
        beam(list, P(0, foot, 0), P(0, top, 0), 0.06, F); beam(list, P(-half, y + 0.12, 0), P(half, y + 0.12, 0), 0.06, F);
        if (lv > 3) for (const s of [-0.4, 0.4]) beam(list, P(s, foot, 0), P(s, top, 0), 0.04, F);
        for (const s of [-1, 1]) for (const [q, h] of [[foot + 0.46, 0.92], [foot + 1.26, 0.68]]) env.panes.push({ at: P(s * 0.39, q, 0), yaw: along ? HALF : 0, w: 0.76, h, broken: burst && rnd() < 0.8, far: P(s * 0.39, foot, out * 0.6) });
        for (const s of [-1, 1]) leaf(s, 0.62, 1.6, foot, lv > 3 ? 5 : 3);
        if (lv > 3) { for (const s of [-0.5, 0, 0.5]) for (let i = 0; i < 7; i++) put(list, P(s + (rnd() - 0.5) * 0.5, foot + 0.12 + rnd() * 0.12, out * 0.33), [rnd() * 6, -0.9, 0], [0.12, 0.16, 0.26], rnd() < 0.4 ? [[0.86, 0.25, 0.25], [0.95, 0.75, 0.3], [0.85, 0.5, 0.75]][Math.floor(rnd() * 3)] : [0.28, 0.46, 0.22], { plain: SHUT }); } // a window box
      } else for (const s of [-1, 1]) leaf(s, 1.2, 2.3, foot, lv > 3 ? 7 : 4);
    }
    return;
  }
  const big = tall > 2.4 || Math.max(b.w, b.d) > 2.6 || b.look === 3 || b.lying, W = b.w * 2, D = b.d * 2;
  if (b.lying) { const r = tall / 2, n = [0, 0, 10, 14, 20][lv], L = Math.max(W, D); slab(list, [b.x, low + r, b.z], [along ? HALF : 0, 0, 0], [r * 1.5, r * 1.5, L], dim(color, 0.6), { plain: LOAF }); for (let i = 0; i < n; i++) for (const e of [-0.25, 0.25]) { const a = (i / n) * PI * 2 + e, u = Math.cos(a) * r * 0.86, y = low + r + Math.sin(a) * r * 0.86; slab(list, along ? [b.x + e * L, y, b.z + u] : [b.x + u, y, b.z + e * L], [(along ? HALF : 0) + (i % 2 ? PI : 0), 0, a], [0.16, (r * 7) / n, L * 0.62], vary(color, 0.4)); } return; }
  if (big) {
    const s2 = b.look === 10 ? 'concrete' : stuff === 'plaster' ? 'brick' : stuff, lid = snow ? [0.93, 0.95, 0.98] : dim(color, 1.04);
    for (const s of [-1, 1]) { courses(list, lv, { ax: b.x, az: b.z + s * (b.d - 0.17), along: true, len: W, low, tall: tall - 0.1, deep: 0.36, color, stuff: s2 }); courses(list, lv, { ax: b.x + s * (b.w - 0.17), az: b.z, along: false, len: D - 0.3, low, tall: tall - 0.1, deep: 0.36, color, stuff: s2 }); }
    boards(list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.1, lid, 0.22);
    return;
  }
  // a crate: boards, a frame round every side, and a brace across it
  const E = dim(blend(color, WOOD, 0.45), 0.8), n = Math.max(2, Math.round(tall / [0, 0, 0.42, 0.3, 0.2][lv])), wood = blend(color, WOOD, 0.3);
  slab(list, [b.x, low + tall / 2, b.z], [0, 0, 0], [W * 0.88, tall * 0.92, D * 0.88], dim(E, 0.45), { plain: LOAF });
  for (let i = 0; i < n; i++) { const y = low + ((i + 0.5) / n) * tall, h = tall / n; for (const s of [-1, 1]) { slab(list, [b.x, y, b.z + s * (b.d - 0.06)], [HALF + (i % 2 ? PI : 0), 0, 0], [0.13, h * 0.92, W * 0.98], vary(wood, 0.24), seen(lv)); slab(list, [b.x + s * (b.w - 0.06), y, b.z], [i % 2 ? PI : 0, 0, 0], [0.13, h * 0.92, D * 0.98], vary(wood, 0.24)); } }
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    beam(list, [b.x + s * b.w, low, b.z + t * b.d], [b.x + s * b.w, b.h, b.z + t * b.d], 0.15, vary(E, 0.2));
    for (const y of [low + 0.07, b.h - 0.07]) { beam(list, [b.x - b.w, y, b.z + t * b.d], [b.x + b.w, y, b.z + t * b.d], 0.14, vary(E, 0.2)); beam(list, [b.x + t * b.w, y, b.z - b.d], [b.x + t * b.w, y, b.z + b.d], 0.14, vary(E, 0.2)); }
  }
  if (lv > 2) for (const t of [-1, 1]) { beam(list, [b.x - b.w, low, b.z + t * (b.d + 0.02)], [b.x + b.w, b.h, b.z + t * (b.d + 0.02)], 0.13, vary(E, 0.2)); beam(list, [b.x + t * (b.w + 0.02), low, b.z - b.d], [b.x + t * (b.w + 0.02), b.h, b.z + b.d], 0.13, vary(E, 0.2)); }
  boards(list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.07, snow ? [0.93, 0.95, 0.98] : wood, 0.14);
}
/** The glass: whole panes to see through, or what is left of one in its frame and under it. */
export function glaze(glassy, solid, panes, eye, map) {
  for (const p of panes) {
    const d = Math.hypot(p.at[0] - eye[0], p.at[2] - eye[2]);
    if (d > 55) continue;
    const [x, y, z] = p.at, cx = Math.sin(p.yaw), cz = Math.cos(p.yaw), n = d < 16 ? 1 : 0;
    if (!p.broken) { put(glassy, [x, y, z], [p.yaw, 0, 0], [0.05, p.h * 1.05, p.w * 1.08], [0.55, 0.74, 0.84], { plain: LOAF, flash: 0.1 }); continue; }
    if (!n) continue;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + p.at[0], u = Math.cos(a), v = Math.sin(a), long = 0.16 + ((i * 7) % 5) * 0.045, ex = Math.max(-1, Math.min(1, u * 1.4)) * p.w * 0.46, ey = Math.max(-1, Math.min(1, v * 1.4)) * p.h * 0.47; put(solid, [x + cx * (ex - u * long * 0.35), y + ey - v * long * 0.35, z + cz * (ex - u * long * 0.35)], [p.yaw + (u > 0 ? 0 : PI), (u > 0 ? 1 : 1) * -Math.asin(v) * 0.9, 0], [0.05, 0.42, long * 1.5], [0.8, 0.92, 0.96], { plain: -1, flash: 0.15 }); }
    const gy = groundAt(map, p.far[0], p.far[2]);
    if (y - gy < 2.4) for (let i = 0; i < 9; i++) { const a = i * 2.4 + x, r = 0.15 + ((i * 5) % 7) * 0.09; put(solid, [p.far[0] + Math.cos(a) * r, gy + 0.03, p.far[2] + Math.sin(a) * r], [a, 0, 0.5], [0.3, 0.06, 0.12 + (i % 3) * 0.06], [0.82, 0.93, 0.97], { plain: -1, flash: 0.2 }); }
  }
}
const pick = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Grass where the ground is green, low bushes here and there, and small stones where it is a street: only near enough to be seen. */
export function growth(list, map, eye, lv, time, taken) {
  const step = lv > 3 ? 0.17 : 0.27, reach = lv > 3 ? 15 : 13, i0 = Math.round(eye[0] / step), j0 = Math.round(eye[2] / step), n = Math.ceil(reach / step);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
    const x = (i + pick(i, j, 1)) * step, z = (j + pick(i, j, 2)) * step, d = Math.hypot(x - eye[0], z - eye[2]);
    if (d > reach || pick(i, j, 3) < (d / reach) ** 3) continue;
    const c = map.paint?.(x, z) ?? map.floor, green = c[1] > c[0] * 1.1 && c[1] > c[2] * 1.2, white = c[0] > 0.8 && c[2] > 0.85, dry = c[0] > c[2] * 1.5 && c[1] > c[2] * 1.4 && !green;
    if (!green && !white && !(dry && pick(i, j, 4) < 0.12) && !(lv > 3 && d < 9)) continue;
    if (taken(x, z)) continue;
    const y = groundAt(map, x, z), a = pick(i, j, 5) * 6.28;
    if (green || dry || (white && pick(i, j, 6) < 0.035)) {
      const tall = (0.26 + pick(i, j, 7) * 0.32) * (pick(i >> 4, j >> 4, 8) > 0.6 ? 1.5 : 1), k = 0.75 + pick(i, j, 9) * 0.6, hue = white ? [0.72, 0.66, 0.5] : pick(i, j, 10) < 0.12 ? [0.62, 0.6, 0.3] : [c[0] * k * 0.85, c[1] * k, c[2] * k * 0.8];
      put(list, [x, y + tall * 0.42, z], [a, -HALF + (pick(i, j, 11) - 0.5) * 0.9, 0], [0.045, 0.075, tall], hue, { plain: SHUT, wiggle: 0.35, phase: x + z, speed: 1.6 });
      if (green && lv > 3 && pick(i, j, 12) < 0.012) put(list, [x, y + tall * 0.95, z], [a, -0.7, 0], [0.22, 0.26, 0.2], [[0.95, 0.9, 0.85], [0.92, 0.3, 0.25], [0.96, 0.8, 0.3]][Math.floor(pick(i, j, 13) * 3)], { plain: SHUT });
      if (green && pick(i, j, 14) < (lv > 3 ? 0.0016 : 0.0035)) { const r = 0.4 + pick(i, j, 15) * 0.35, m = lv > 3 ? 90 : 44; for (let q = 0; q < m; q++) { const up = 1 - ((q + 0.5) / m) * 1.3, w = Math.sqrt(Math.max(0, 1 - up * up)), b = q * 2.4; put(list, [x + Math.cos(b) * w * r, y + 0.25 * r + (up + 0.3) * r * 0.75, z + Math.sin(b) * w * r], [Math.atan2(Math.cos(b), Math.sin(b)), -up * 0.8 + 0.3, b], lv > 3 ? [0.14, 0.18, 0.3] : [0.2, 0.26, 0.4], [0.2 + 0.1 * up, 0.38 + 0.12 * up, 0.17].map((v) => v * (0.8 + pick(q, i, 16) * 0.4)), { plain: SHUT }); } }
    } else if (!white) { // stones, or cobbles
      if (c[0] < c[2] * 1.25) put(list, [x, y + 0.015, z], [a, 0, 0], [0.85, 0.3, 0.24], c.map((v) => v * (0.75 + pick(i, j, 17) * 0.45)), { plain: SHUT }); else if (pick(i, j, 18) < 0.05) put(list, [x, y + 0.02, z], [a, 0, 0], [0.4, 0.35, 0.14 + pick(i, j, 19) * 0.12], c.map((v) => v * 0.7), { plain: SHUT });
    }
  }
}
