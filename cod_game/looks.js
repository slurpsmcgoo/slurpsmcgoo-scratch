// How the arena is drawn, from big cod in rows to small ones laid like bricks, boards and leaves.
// 0: as it has always been. 1: the same with their eyes shut. 2: laid like masonry. 3: with timbers, shutters, doors, glass and grass.
// Drawing only: what is solid, and what a blast takes away, is the same at every level.
import { put } from './gl.js';
import { brickAt, brickPlace, floorAt, hash } from './dig.js';
import { groundAt } from './maps.js';

const HALF = Math.PI / 2, PI = Math.PI, SHUT = -0.95; // SHUT: no eyes, no stripe, fins folded in
let chosen = 0;
export const STEPS = [['Classic', 'Big cod in rows'], ['Eyes shut', 'The same, but nobody stares at you'], ['Bricks', 'Smaller cod, laid like bricks, boards and sandbags'], ['Full', 'Bricks, with glass, shutters, doors and grass']];
export const level = () => chosen;
export const setLevel = (v) => { chosen = Number.isInteger(v) && STEPS[v] ? v : 0; };
const rnd = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const vary = (c, by) => { const k = 1 + (rnd() - 0.5) * by; return c.map((v) => v * k); };
const dim = (c, k) => c.map((v) => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** One cod that fills w by h by l metres, more or less. Lies along yaw. */
const LOAF = -0.97, SACKED = -0.96;
export const slab = (list, at, turn, [w, h, l], c, more = {}) => put(list, at, turn, [w * 1.07, h * 1.05, l * 1.08], c, { plain: LOAF, ...more });
/** One in many looks back at you. */
const seen = (lv) => (rnd() < (lv === 2 ? 0.03 : 0.008) ? { plain: 0.25 } : {});
const WOOD = [0.42, 0.3, 0.2], PALE = [0.86, 0.83, 0.76], SACK = [0.68, 0.6, 0.44], GREEN = [[0.3, 0.44, 0.36], [0.33, 0.42, 0.52], [0.5, 0.26, 0.22], [0.55, 0.5, 0.36]];

/** A course of cod along one face. axis: true along x. */
function courses(list, lv, { ax, az, along, len, low, tall, deep, color, stuff, snow }) {
  const at = (u, y, v = 0) => (along ? [ax + u, y, az + v] : [ax + v, y, az + u]), yaw = along ? HALF : 0;
  const [bh, bl] = stuff === 'plaster' ? [0.62, 1.7] : stuff === 'concrete' ? [0.7, 2.2] : [[0, 0], [0, 0], [0.34, 0.95], [0.235, 0.6]][lv], by = { plaster: 0.05, concrete: 0.08, stone: 0.34, brick: 0.26 }[stuff];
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
  const wide = [0, 0, 0.36, 0.24][lv], long = [0, 0, 1.9, 1.7][lv], [L, W] = lengthways ? [x1 - x0, z1 - z0] : [z1 - z0, x1 - x0], n = Math.max(1, Math.round(W / wide)), m = Math.max(1, Math.round(L / long));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const v = ((i + 0.5) / n) * W, u = ((j + 0.5) / m) * L + (m > 1 && j && j < m - 1 ? (i % 2 ? 0.2 : -0.2) : 0);
    slab(list, lengthways ? [x0 + u, y, z0 + v] : [x0 + v, y, z0 + u], [(lengthways ? HALF : 0) + ((i + j) % 2 ? PI : 0), 0, 0], [(W / n) * 0.96, thick, (L / m) * 1.0], vary(color, 0.2));
  }
}
export const beam = (list, a, b, t, c, more) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); slab(list, a.map((v, i) => (v + b[i]) / 2), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / l), 0], [t, t, l], c, more); };
/** Bags of sand, each a fat cod, laid like bricks. */
function bags(list, lv, b, low) {
  const along = b.w > b.d, len = Math.max(b.w, b.d) * 2, deep = Math.min(b.w, b.d) * 2, tall = b.h - low, bl = [0, 0, 0.8, 0.62][lv], bh = [0, 0, 0.3, 0.23][lv], rows = Math.max(1, Math.round(tall / bh)), n = Math.max(1, Math.round(len / bl)), m = Math.max(1, Math.round(deep / (bl * 0.7)));
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const u = ((i + 0.5 + (r % 2 ? 0.25 : -0.25)) / n - 0.5) * len, v = ((j + 0.5) / m - 0.5) * deep, h = tall / rows;
    put(list, along ? [b.x + u, low + (r + 0.5) * h, b.z + v] : [b.x + v, low + (r + 0.5) * h, b.z + u], [(along ? HALF : 0) + (rnd() - 0.5) * 0.22 + (rnd() < 0.5 ? PI : 0), (rnd() - 0.5) * 0.08, 0], [(deep / m) * 1.25, h * 1.35, (len / n) * 1.2], vary(SACK, 0.2), { plain: SACKED });
  }
}
/** Leaves, smaller and more of them the higher the level. */
function leaves(list, lv, b, colours, snow) {
  const low = b.under ?? b.base ?? 0, half = (b.h - low) / 2, mid = low + half, tint = colours[b.of % colours.length], k = [1, 1, 0.8, 0.56][lv];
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
/** What goes in the openings under a piece of wall: the frame, and glass in a window. Then, the finer it is, shutters or a door folded back.
 *  Everything here hangs on the walls round it (`fittings`). `env.trims` gets one entry for each opening. */
export function openings(list, b, env, lv) {
  const along = b.w > b.d;
  if (!b.pane && !b.door && !b.panes) return;
  for (const v of b.panes ?? [along ? b.x : b.z]) {
    const o = b.panes ? { ...b, ...(along ? { x: v, w: 0.8 } : { z: v, d: 0.8 }), pane: true } : b, from = list.length, glass = env.panes.length;
    opening(list, o, env, lv, along);
    if (list.length > from) env.trims.push({ b: o, from, to: list.length, was: list.slice(from), panes: env.panes.slice(glass), cod: null });
  }
}
function opening(list, b, env, lv, along) {
  const len = Math.max(b.w, b.d) * 2, P = (u, y, v = 0) => (along ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]), half = len / 2, top = b.under, foot = b.pane ? top - 1.6 : top - 2.4, metal = b.city;
  const F = metal ? [0.23, 0.26, 0.3] : b.pane ? PALE : dim(WOOD, 0.9), out = env.covered(...((p) => [p[0], p[2], top - 0.5])(P(0, 0, 1.4))) ? -1 : 1, paint = GREEN[Math.abs(Math.round(b.x + b.z)) % 4];
  if (lv < 2) { // hardly more than the glass
    if (!b.pane) return;
    for (const s of [-1, 1]) beam(list, P(s * half, foot, 0), P(s * half, top, 0), 0.14, F, { plain: SHUT });
    for (const y of [foot, top]) beam(list, P(-half, y, 0), P(half, y, 0), 0.14, F, { plain: SHUT });
  } else {
    for (const s of [-1, 1]) beam(list, P(s * half, foot, 0), P(s * half, top, 0), 0.16, F, { plain: SHUT });
    for (const s of [-1, 1]) beam(list, P(s * half, foot, out * 0.18), P(s * half, top, out * 0.18), 0.13, F);
    beam(list, P(-half - 0.12, top + 0.05, out * 0.16), P(half + 0.12, top + 0.05, out * 0.16), 0.17, F);
    if (b.pane) beam(list, P(-half - 0.16, foot - 0.02, out * 0.24), P(half + 0.16, foot - 0.02, out * 0.24), 0.2, env.snow ? [0.93, 0.95, 0.98] : metal ? [0.55, 0.56, 0.58] : F);
  }
  if (b.pane && metal) { // two tall ones, with a thin bar between
    beam(list, P(0, foot, 0), P(0, top, 0), 0.06, F);
    for (const s of [-1, 1]) env.panes.push({ at: P(s * 0.4, foot + 0.8, 0), yaw: along ? HALF : 0, w: 0.78, h: 1.58, broken: 0, along, seed: rnd(), far: P(s * 0.4, foot, out * 0.6) });
    return;
  }
  if (b.pane) {
    const y = foot + 0.8;
    beam(list, P(0, foot, 0), P(0, top, 0), 0.06, F); beam(list, P(-half, y + 0.12, 0), P(half, y + 0.12, 0), 0.06, F);
    for (const s of [-1, 1]) for (const [q, h] of [[foot + 0.46, 0.92], [foot + 1.26, 0.68]]) env.panes.push({ at: P(s * 0.39, q, 0), yaw: along ? HALF : 0, w: 0.76, h, broken: 0, along, seed: rnd(), far: P(s * 0.39, foot, out * 0.6) });
  }
  if (lv < 3 || metal) return;
  const leaf = (s, w, h, y, planks) => { // folded back against the wall
    for (let i = 0; i < planks; i++) slab(list, P(s * (half + 0.08 + (i + 0.5) * (w / planks)), y + h / 2, out * 0.27), [along ? HALF : 0, HALF, 0], [0.07, (w / planks) * 1.15, h * 0.96], vary(paint, 0.16));
    for (const q of [0.18, 0.82]) beam(list, P(s * (half + 0.08), y + h * q, out * 0.32), P(s * (half + 0.08 + w), y + h * q, out * 0.32), 0.07, dim(paint, 0.7));
  };
  for (const s of [-1, 1]) if (b.pane) leaf(s, 0.62, 1.6, foot, 3); else leaf(s, 1.2, 2.3, foot, 4);
}
/** A car in the street: its body, or the cab on top. Only its boxes are solid. */
export function car(list, b, color, lv) {
  const low = b.under ?? b.base ?? 0, along = b.w > b.d, L = Math.max(b.w, b.d), W = Math.min(b.w, b.d), yaw = along ? HALF : 0, P = (r, u, a) => (along ? [b.x + a, low + u, b.z + r] : [b.x + r, low + u, b.z + a]), T = (turn = 0, tip = 0) => [yaw + turn, tip, 0];
  const p = (r, u, a, size, c, turn, tip, more) => slab(list, P(r, u, a), T(turn, tip), size, c, more), dark = [0.12, 0.12, 0.14], chrome = [0.74, 0.76, 0.8], H = b.h - low;
  if (b.car === 'cab') { // starts from the ground, like the body: glass all round above it, posts at the corners, and a roof
    const g = [0.42, 0.6, 0.7];
    p(0, 1.36, 0, [W * 1.8, 0.46, L * 1.75], g, 0, 0, { plain: LOAF, flash: 0.06 });
    for (const s of [-1, 1]) for (const e of [-1, 0, 1]) p(s * W * 0.9, 1.36, e * L * 0.84, [0.09, 0.09, 0.56], color, 0, HALF - e * 0.28);
    for (const s of [-0.5, 0.5]) p(s * W * 0.9, 1.66, 0, [W * 0.92, 0.12, L * 1.62], vary(color, 0.05), s > 0 ? PI : 0);
    return;
  }
  const van = b.car === 'van', dull = dim(color, 0.82);
  p(0, 0.5, 0, [W * 1.7, 0.34, L * 1.85], dark);
  for (const s of [-1, 1]) {
    p(s * W * 0.88, 0.72, 0, [0.2, 0.42, L * 1.9], color, s > 0 ? PI : 0); // sides, with a line along them, and doors
    p(s * W * 0.96, 0.82, 0, [0.06, 0.05, L * 1.7], chrome);
    for (const a of [-0.28, 0.24]) { p(s * W * 0.99, 0.66, a * L, [0.03, 0.4, 0.05], dull); p(s * W, 0.86, (a + 0.1) * L, [0.05, 0.05, 0.16], chrome); }
    for (const a of [-0.62, 0.62]) { // wheels, under their arches
      for (const k of lv > 1 ? [0, 0.8, 1.6, 2.4] : [0, 1.57]) put(list, P(s * W * 0.9, 0.32, a * L), [yaw + (0), k, 0], [0.22, 0.36, 0.68], [0.09, 0.09, 0.1], { plain: SACKED });
      put(list, P(s * W * 1.02, 0.32, a * L), [yaw + HALF, 0, 0], [0.3, 0.32, 0.12], chrome, { plain: SACKED });
      p(s * W * 0.93, 0.66, a * L, [0.16, 0.14, 0.86], dull);
    }
    p(s * W * 0.62, 0.72, L * 0.97, [0.26, 0.24, 0.1], [0.98, 0.95, 0.78], 0, 0, { plain: SACKED, flash: 0.1 });
    p(s * W * 0.66, 0.72, -L * 0.97, [0.22, 0.16, 0.08], [0.8, 0.12, 0.1], 0, 0, { plain: SACKED });
  }
  for (const e of [-1, 1]) { p(0, 0.44, e * L * 0.97, [0.14, 0.16, W * 1.9], chrome, HALF); p(0, 0.72, e * L * 0.92, [0.16, 0.4, W * 1.6], e > 0 ? dark : color, HALF); }
  if (lv > 1) for (const q of [-0.3, -0.1, 0.1, 0.3]) p(q, 0.74, L * 0.96, [0.04, 0.3, 0.06], chrome);
  if (!van) { for (const [a, l] of [[0.72, 0.6], [-0.74, 0.55]]) for (const s of [-0.5, 0.5]) p(s * W * 0.88, 0.98, a * L, [W * 0.92, 0.16, l * L], vary(color, 0.06), s > 0 ? PI : 0, a > 0 ? -0.05 : 0.04); p(0, 0.98, 0, [W * 1.7, 0.16, L * 0.9], dark); return; }
  for (const s of [-1, 1]) { for (const u of [1.15, H - 0.75, H - 0.35]) p(s * W * 0.92, u, -L * 0.18, [0.14, 0.44, L * 1.55], vary(color, 0.05), s > 0 ? PI : 0); p(s * W * 0.9, H - 0.7, L * 0.78, [0.08, 0.5, 0.5], [0.42, 0.6, 0.7]); p(s * W * 0.9, 1.1, L * 0.78, [0.14, 0.4, L * 0.38], color); }
  p(0, H - 0.7, L * 0.9, [0.1, 0.62, W * 1.7], [0.42, 0.6, 0.7], HALF); p(0, 1.05, L * 0.94, [0.16, 0.4, W * 1.8], color, HALF);
  for (const u of [1.15, H - 0.75, H - 0.35]) p(0, u, -L * 0.93, [0.14, 0.44, W * 1.8], vary(color, 0.05), HALF);
  for (const s of [-0.5, 0.5]) p(s * W * 0.9, H - 0.07, 0, [W * 0.94, 0.16, L * 1.9], vary(color, 0.05), s > 0 ? PI : 0);
}
/** Draw box b at level 2 or more. env: { colorOf, covered(x, z, y): is that under a roof?, snow, leaves, roof, panes }. */
export function dress(list, b, env, lv) {
  const low = b.under ?? b.base ?? 0, color = env.colorOf(b.of), tall = b.h - low, thin = Math.min(b.w, b.d) < 0.31, along = b.w > b.d, snow = env.snow && !env.covered(b.x, b.z, b.h);
  if (b.leaf) return leaves(list, lv, b, env.leaves ?? [color], env.snow);
  if (b.car) return car(list, b, color, lv);
  if (b.bark && !b.lying) { const n = [0, 0, 9, 13][lv], parts = Math.max(1, Math.round(tall / 1.6)); for (let p = 0; p < parts; p++) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + p * 0.4, f = p ? 0.8 : 0.95; slab(list, [b.x + Math.cos(a) * b.w * f, low + ((p + 0.5) / parts) * tall, b.z + Math.sin(a) * b.d * f], [-a + HALF, i % 2 ? HALF : -HALF, 0], [(b.w * 8.5) / n, (b.w * 8.5) / n, (tall / parts) * 1.25], vary(color, 0.45), { plain: SACKED }); } return; }
  if (b.trap) { for (let i = 0; i < 3; i++) for (const s of [-0.09, 0.09]) for (const e of [0, 1]) put(list, [b.x + Math.cos(i * 2.094 + b.x) * s, low + tall * 0.56, b.z - Math.sin(i * 2.094 + b.x) * s], [i * 2.094 + b.x + e * PI, e ? -0.72 : 0.72, 0], [0.3, lv > 2 ? 1 : 0.8, 2.5], vary([0.33, 0.27, 0.23], 0.25), { plain: SHUT }); return; }
  if (b.under !== undefined && tall < 0.5 && !thin) { // a floor or a roof
    const top = !env.covered(b.x, b.z, b.h);
    boards(b.roof ? env.roof : list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.09, snow ? [0.93, 0.95, 0.98] : top ? blend(color, [0.45, 0.4, 0.38], 0.5) : WOOD, 0.24);
    boards(b.roof ? env.roof : list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, low + 0.08, dim(blend(color, WOOD, 0.5), 0.8), 0.18);
    return;
  }
  if (env.war && b.look === 9 && tall < 1.3) return bags(list, lv, b, low);
  if (b.slit) return courses(list, lv, { ax: b.x, az: b.z, along: true, len: b.w * 2, low, tall, deep: b.d * 2, color, stuff: 'concrete' });
  const stuff = b.fixed && b.look === 3 ? 'concrete' : ['plaster', 'brick', 'stone', 'stone'][(b.look ?? 0) % 4];
  if (thin) {
    const len = Math.max(b.w, b.d) * 2, P = (u, y, v = 0) => (along ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]);
    courses(list, lv, { ax: b.x, az: b.z, along, len, low, tall, deep: 0.4, color: stuff === 'plaster' ? blend(color, PALE, 0.35) : color, stuff, snow: snow && !b.under });
    if (stuff === 'plaster' && !b.under && !b.city && tall > 2 && lv > 2) for (const v of [-0.2, 0.2]) { // its timbers
      const n = Math.max(1, Math.round(len / 1.5)), T = dim(WOOD, 0.75);
      for (let i = 0; i <= n; i++) beam(list, P(((i / n) - 0.5) * len * 0.97, low, v), P(((i / n) - 0.5) * len * 0.97, b.h, v), 0.15, vary(T, 0.2));
      for (const y of [low + 0.1, low + tall * 0.5, b.h - 0.1]) beam(list, P(-len / 2, y, v), P(len / 2, y, v), 0.15, vary(T, 0.2));
    }
    openings(list, b, env, lv);
    return;
  }
  const big = tall > 2.4 || Math.max(b.w, b.d) > 2.6 || b.look === 3 || b.lying, W = b.w * 2, D = b.d * 2;
  if (b.lying) { const r = tall / 2, n = [0, 0, 10, 14][lv], L = Math.max(W, D); slab(list, [b.x, low + r, b.z], [along ? HALF : 0, 0, 0], [r * 1.5, r * 1.5, L], dim(color, 0.6), { plain: LOAF }); for (let i = 0; i < n; i++) for (const e of [-0.25, 0.25]) { const a = (i / n) * PI * 2 + e, u = Math.cos(a) * r * 0.86, y = low + r + Math.sin(a) * r * 0.86; slab(list, along ? [b.x + e * L, y, b.z + u] : [b.x + u, y, b.z + e * L], [(along ? HALF : 0) + (i % 2 ? PI : 0), 0, a], [0.16, (r * 7) / n, L * 0.62], vary(color, 0.4)); } return; }
  if (big) {
    const s2 = b.look === 10 ? 'concrete' : stuff === 'plaster' ? 'brick' : stuff, lid = snow ? [0.93, 0.95, 0.98] : dim(color, 1.04);
    for (const s of [-1, 1]) { courses(list, lv, { ax: b.x, az: b.z + s * (b.d - 0.17), along: true, len: W, low, tall: tall - 0.1, deep: 0.36, color, stuff: s2 }); courses(list, lv, { ax: b.x + s * (b.w - 0.17), az: b.z, along: false, len: D - 0.3, low, tall: tall - 0.1, deep: 0.36, color, stuff: s2 }); }
    boards(list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.1, lid, 0.22);
    return;
  }
  // a crate: boards, a frame round every side, and a brace across it
  const E = dim(blend(color, WOOD, 0.45), 0.8), n = Math.max(2, Math.round(tall / [0, 0, 0.42, 0.3][lv])), wood = blend(color, WOOD, 0.3);
  slab(list, [b.x, low + tall / 2, b.z], [0, 0, 0], [W * 0.88, tall * 0.92, D * 0.88], dim(E, 0.45), { plain: LOAF });
  for (let i = 0; i < n; i++) { const y = low + ((i + 0.5) / n) * tall, h = tall / n; for (const s of [-1, 1]) { slab(list, [b.x, y, b.z + s * (b.d - 0.06)], [HALF + (i % 2 ? PI : 0), 0, 0], [0.13, h * 0.92, W * 0.98], vary(wood, 0.24), seen(lv)); slab(list, [b.x + s * (b.w - 0.06), y, b.z], [i % 2 ? PI : 0, 0, 0], [0.13, h * 0.92, D * 0.98], vary(wood, 0.24)); } }
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    beam(list, [b.x + s * b.w, low, b.z + t * b.d], [b.x + s * b.w, b.h, b.z + t * b.d], 0.15, vary(E, 0.2));
    for (const y of [low + 0.07, b.h - 0.07]) { beam(list, [b.x - b.w, y, b.z + t * b.d], [b.x + b.w, y, b.z + t * b.d], 0.14, vary(E, 0.2)); beam(list, [b.x + t * b.w, y, b.z - b.d], [b.x + t * b.w, y, b.z + b.d], 0.14, vary(E, 0.2)); }
  }
  if (lv > 2) for (const t of [-1, 1]) { beam(list, [b.x - b.w, low, b.z + t * (b.d + 0.02)], [b.x + b.w, b.h, b.z + t * (b.d + 0.02)], 0.13, vary(E, 0.2)); beam(list, [b.x + t * (b.w + 0.02), low, b.z - b.d], [b.x + t * (b.w + 0.02), b.h, b.z + b.d], 0.13, vary(E, 0.2)); }
  boards(list, lv, b.x - b.w, b.z - b.d, b.x + b.w, b.z + b.d, b.h - 0.07, snow ? [0.93, 0.95, 0.98] : wood, 0.14);
}
/** The glass that is whole, as a list to draw once: one cod to a pane, in the order of `panes`. */
export function sheets(panes) {
  const out = [];
  for (const p of panes) put(out, p.at, [p.yaw, 0, 0], [0.05, p.h * 1.05, p.w * 1.08], [0.5, 0.7, 0.82], { plain: LOAF, flash: 0.08 });
  return out;
}
/** What is left of the broken ones near enough to see: some in the frame, and some on the ground under it. */
export function shards(solid, panes, eye, map) {
  for (const p of panes) {
    if (!p.broken || p.gone || Math.hypot(p.at[0] - eye[0], p.at[1] - eye[1], p.at[2] - eye[2]) > 16) continue;
    const [x, y, z] = p.at, cx = Math.sin(p.yaw), cz = Math.cos(p.yaw), n = p.h > 1 ? 10 : 6;
    for (let i = 0; i < n; i++) { const a = ((i + 0.6 * ((i * 3 + Math.floor(p.seed * 9)) % 2)) / n) * PI * 2 + p.seed * 6, u = Math.cos(a), v = Math.sin(a), long = 0.14 + ((i * 7 + Math.floor(p.seed * 5)) % 5) * 0.05, ex = Math.max(-1, Math.min(1, u * 1.4)) * p.w * 0.46, ey = Math.max(-1, Math.min(1, v * 1.4)) * p.h * 0.47; put(solid, [x + cx * (ex - u * long * 0.12), y + ey - v * long * 0.12, z + cz * (ex - u * long * 0.12)], [p.yaw + (u > 0 ? 0 : PI), Math.asin(v) * -0.9, 0], [0.03, 0.15, long * 1.5], [0.72, 0.86, 0.92], { plain: SHUT, flash: 0.08 }); }
    const gy = floorAt(map, p.far[0], p.far[2], y);
    if (y - gy < 2.4) for (let i = 0; i < 9; i++) { const a = i * 2.4 + x, r = 0.15 + ((i * 5) % 7) * 0.09; put(solid, [p.far[0] + Math.cos(a) * r, gy + 0.03, p.far[2] + Math.sin(a) * r], [a, 0, 0.5], [0.3, 0.06, 0.12 + (i % 3) * 0.06], [0.82, 0.93, 0.97], { plain: -1, flash: 0.2 }); }
  }
}
const pick = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Grass where the ground is green, low bushes here and there, and small stones where it is a street: only near enough to be seen. */
export function growth(list, map, eye, taken) {
  const step = 0.27, reach = 13, i0 = Math.round(eye[0] / step), j0 = Math.round(eye[2] / step), n = Math.ceil(reach / step);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
    const x = (i + pick(i, j, 1)) * step, z = (j + pick(i, j, 2)) * step, d = Math.hypot(x - eye[0], z - eye[2]);
    if (d > reach || pick(i, j, 3) < (d / reach) ** 3) continue;
    const c = map.paint?.(x, z) ?? map.floor, green = c[1] > c[0] * 1.1 && c[1] > c[2] * 1.2, white = c[0] > 0.8 && c[2] > 0.85, dry = c[0] > c[2] * 1.5 && c[1] > c[2] * 1.4 && !green;
    if (!green && !white && !(dry && pick(i, j, 4) < 0.12)) continue;
    if (taken(x, z)) continue;
    const y = groundAt(map, x, z), a = pick(i, j, 5) * 6.28;
    if (green || dry || (white && pick(i, j, 6) < 0.035)) {
      const tall = (0.26 + pick(i, j, 7) * 0.32) * (pick(i >> 4, j >> 4, 8) > 0.6 ? 1.5 : 1), k = 0.75 + pick(i, j, 9) * 0.6, hue = white ? [0.72, 0.66, 0.5] : pick(i, j, 10) < 0.12 ? [0.62, 0.6, 0.3] : [c[0] * k * 0.85, c[1] * k, c[2] * k * 0.8];
      put(list, [x, y + tall * 0.42, z], [a, -HALF + (pick(i, j, 11) - 0.5) * 0.9, 0], [0.045, 0.075, tall], hue, { plain: SHUT, wiggle: 0.35, phase: x + z, speed: 1.6 });
      if (green && pick(i, j, 14) < 0.0035) { const r = 0.4 + pick(i, j, 15) * 0.35, m = 44; for (let q = 0; q < m; q++) { const up = 1 - ((q + 0.5) / m) * 1.3, w = Math.sqrt(Math.max(0, 1 - up * up)), b = q * 2.4; put(list, [x + Math.cos(b) * w * r, y + 0.25 * r + (up + 0.3) * r * 0.75, z + Math.sin(b) * w * r], [Math.atan2(Math.cos(b), Math.sin(b)), -up * 0.8 + 0.3, b], [0.2, 0.26, 0.4], [0.2 + 0.1 * up, 0.38 + 0.12 * up, 0.17].map((v) => v * (0.8 + pick(q, i, 16) * 0.4)), { plain: SHUT }); } }
    } else if (!white) { // stones, or cobbles
      if (c[0] < c[2] * 1.25) put(list, [x, y + 0.015, z], [a, 0, 0], [0.85, 0.3, 0.24], c.map((v) => v * (0.75 + pick(i, j, 17) * 0.45)), { plain: SHUT }); else if (pick(i, j, 18) < 0.05) put(list, [x, y + 0.02, z], [a, 0, 0], [0.4, 0.35, 0.14 + pick(i, j, 19) * 0.12], c.map((v) => v * 0.7), { plain: SHUT });
    }
  }
}

// ---------- damage ----------
const FLOATS = 24, SOOT = [0.17, 0.14, 0.12];
const size = (d, i) => Math.hypot(d[i], d[i + 1], d[i + 2]);
/** What a box is made of, for how it breaks. */
export function madeOf(b, war) {
  const tall = b.h - (b.under ?? b.base ?? 0), thin = Math.min(b.w, b.d) < 0.31;
  if (b.leaf) return 'leaf';
  if (b.car) return 'metal';
  if (b.bark || b.trap) return 'wood';
  if (b.under !== undefined && tall < 0.5 && !thin) return 'wood';
  if (war && b.look === 9 && tall < 1.3) return 'sack';
  return thin || b.slit || tall > 2.4 || Math.max(b.w, b.d) > 2.6 || b.look === 3 ? 'stone' : 'wood';
}
/** What is left of a broken box. was: its cod when it was whole. w: its bricks, as dig.js keeps them. Whatever stood in a brick that has gone goes
 *  with it, long ones are cut where the hole is, and the edge of the hole gets splinters or chips. Then some of it on the ground. */
export function remains(was, w, map, color) {
  const out = [], b = w.box, { nx, ny, nz } = w, stuff = madeOf(b, !!map.front), low = w.low;
  const clamp = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v)));
  const cell = (x, y, z) => brickAt(w, clamp((x - b.x + b.w) / w.sx, nx), clamp((y - low) / w.sy, ny), clamp((z - b.z + b.d) / w.sz, nz));
  for (let c = 0; c < was.length; c += FLOATS) {
    const [x, y, z] = [was[c + 12], was[c + 13], was[c + 14]], long = size(was, c + 8), m = Math.max(1, Math.round(long / 0.45));
    if (size(was, c + 4) * 0.316 > 0.9 && size(was, c) * 0.236 > 0.3) { if (w.left < w.up.length) continue; } // the dark inside, which would show through the hole
    for (let i = 0; i < m;) { // runs of it that are still held
      const n = cell(...[x, y, z].map((v, k) => v + was[c + 8 + k] * ((i + 0.5) / m - 0.5)));
      if (!w.up[n]) { i++; continue; }
      let j = i + 1, scar = w.scar[n];
      while (j < m) { const q = cell(...[x, y, z].map((v, k) => v + was[c + 8 + k] * ((j + 0.5) / m - 0.5))); if (!w.up[q]) break; scar = Math.max(scar, w.scar[q]); j++; }
      const from = out.length, mid = (i + j) / 2 / m - 0.5, part = (j - i) / m;
      for (let v = 0; v < FLOATS; v++) out.push(was[c + v]);
      for (let k = 0; k < 3; k++) { out[from + 12 + k] += was[c + 8 + k] * mid; out[from + 8 + k] *= part; if (scar) out[from + 16 + k] += (SOOT[k] - out[from + 16 + k]) * (scar === 2 ? 0.62 : 0.28) * (0.6 + 0.8 * hash(c, n)); }
      i = j;
    }
  }
  if (stuff === 'leaf') return out;
  if (stuff === 'metal') color = blend(color, [0.3, 0.3, 0.32], 0.4);
  const up = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && w.up[brickAt(w, i, j, k)], inside = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz;
  const luck = (n, q) => hash(n * 7 + q, b.of), core = dim(color, 0.5);
  let heap = 0;
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    const n = brickAt(w, i, j, k), [x, y, z] = brickPlace(w, i, j, k);
    if (!w.up[n]) { // it came down somewhere under here
      if (heap > 60 || luck(n, 1) > 0.5) continue;
      heap++;
      const px = x + (luck(n, 2) - 0.5) * 2.2, pz = z + (luck(n, 3) - 0.5) * 2.2, py = floorAt(map, px, pz, y), big = 0.6 + luck(n, 4) * 0.7, c = blend(dim(color, 0.75 + luck(n, 5) * 0.4), SOOT, luck(n, 6) * 0.35);
      if (stuff === 'wood') slab(out, [px, py + 0.05, pz], [luck(n, 7) * 6, (luck(n, 8) - 0.5) * 0.25, 0], [0.16, 0.08, 0.75 * big], c);
      else if (stuff === 'sack') put(out, [px, py + 0.07, pz], [luck(n, 7) * 6, 0, 0], [0.42 * big, 0.17, 0.6 * big], dim(SACK, 0.9), { plain: SACKED });
      else for (let q = 0; q < 2; q++) slab(out, [px + q * 0.3 * (luck(n, 9) - 0.3), py + 0.06, pz + q * 0.34 * (luck(n, 10) - 0.5)], [luck(n, 7 + q) * 6, (luck(n, 8) - 0.5) * 0.7, luck(n, 11) - 0.5], [0.26 * big, 0.17, 0.36 * big], dim(c, 1 - q * 0.15));
      continue;
    }
    const torn = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(([p, q, r]) => inside(i + p, j + q, k + r) && !up(i + p, j + q, k + r));
    if (!torn.length || stuff === 'sack') continue;
    const [W, H, D] = [Math.min(w.sx, nx > 1 ? 9 : 0.3), w.sy, Math.min(w.sz, nz > 1 ? 9 : 0.3)]; // the middle of it, seen for the first time
    if (b.w * b.d > 0.2 && !(b.under !== undefined && b.h - low < 0.5)) slab(out, [x, y, z], [0, 0, 0], [W * 0.86, H * 0.96, D * 0.86], blend(core, SOOT, 0.3));
    for (const [f, [p, q, r]] of torn.entries()) for (let t = 0; t < 2; t++) {
      const a = luck(n, 20 + f * 5 + t) - 0.5, e = luck(n, 40 + f * 5 + t) - 0.5, out0 = 0.36 + luck(n, 60 + f + t) * 0.24, at = [x + (p ? p * w.sx * out0 : a * W * 0.8), y + (q ? q * H * out0 : (p ? a : e) * H * 0.8), z + (r ? r * w.sz * out0 : e * D * 0.8)];
      const c = blend(blend(color, [0.9, 0.86, 0.78], stuff === 'stone' ? 0.22 : 0.35), SOOT, luck(n, 70 + f + t) * 0.4);
      if (stuff === 'wood') slab(out, at, [Math.atan2(p, r) + a * 0.7, q ? -q * 1.1 : e * 0.6, 0], [0.09, 0.07, 0.42 + luck(n, 80 + t) * 0.35], c); // splinters
      else slab(out, at, [(p ? HALF : 0) + a * 0.9, e * 0.8, a], [0.24, 0.19, 0.3 + luck(n, 80 + t) * 0.16], c);
    }
  }
  return out;
}
/** Something that flies off when it breaks: one of its own cod, cut short. { tint, size, shape, plain } or null. */
export function chip(was) {
  if (!was?.length) return null;
  const c = Math.floor(Math.random() * (was.length / FLOATS)) * FLOATS, w = size(was, c) * 0.236, h = size(was, c + 4) * 0.316, long = Math.min(0.55, size(was, c + 8));
  return { tint: [was[c + 16], was[c + 17], was[c + 18]], size: long, shape: [Math.min(0.24, w) / long, Math.min(0.22, h) / long], plain: was[c + 23] };
}
/** The frame, shutters or door in an opening, once a wall round it has been hit. They hang on what is beside them, above them and below them.
 *  was: their cod. b: the piece of wall over the opening. solid(x, y, z): is anything there? */
export function fittings(was, b, solid) {
  const along = b.w > b.d, half = Math.max(b.w, b.d), foot = b.under - (b.pane ? 1.6 : 2.4), mid = (foot + b.under) / 2, at = (u, y) => solid(along ? b.x + u : b.x, y, along ? b.z : b.z + u);
  const over = at(0, b.under + 0.25), sides = [-1, 1].map((s) => over && at(s * (half + 0.3), mid)), sill = !b.pane || at(0, foot - 0.25), out = [];
  for (let c = 0; c < was.length; c += FLOATS) {
    const u = along ? was[c + 12] - b.x : was[c + 14] - b.z, y = was[c + 13], s = +(u > 0), edge = Math.abs(u) > half * 0.7;
    if (edge ? !sides[s] : !(y > mid + 0.7 ? over && sides[0] && sides[1] : y < foot + 0.2 ? sill : over && sill && sides[0] && sides[1])) continue;
    for (let v = 0; v < FLOATS; v++) out.push(was[c + v]);
  }
  return { cod: out, whole: over && sill && sides[0] && sides[1] };
}
const SQUARE = 5, square = (x, z) => Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE), where = new WeakMap(); // where each pane is, not to look at all of them
/** Break every pane that something crosses on its way from a to b. Returns those it broke. */
export function crack(panes, a, b) {
  if (!where.has(panes)) { const by = new Map(); for (const p of panes) { const k = square(p.at[0], p.at[2]); if (by.has(k)) by.get(k).push(p); else by.set(k, [p]); } where.set(panes, by); }
  const by = where.get(panes), hit = [], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / SQUARE)), seen = new Set();
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[2] + ((b[2] - a[2]) * i) / n;
    for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) seen.add(square(x + u * SQUARE, z + v * SQUARE));
  }
  for (const k of seen) for (const p of by.get(k) ?? []) {
    if (p.broken) continue;
    const k = p.along ? 2 : 0, u = p.along ? 0 : 2, da = a[k] - p.at[k], db = b[k] - p.at[k];
    if (da * db > 0 || da === db) continue;
    const t = da / (da - db);
    if (Math.abs(a[u] + (b[u] - a[u]) * t - p.at[u]) < p.w / 2 && Math.abs(a[1] + (b[1] - a[1]) * t - p.at[1]) < p.h / 2) { p.broken = 1; hit.push(p); }
  }
  return hit;
}
