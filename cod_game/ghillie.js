// The camouflage of All Gilled Up. A cod in a ghillie suit is a tuft of weed: the very same strands, colours and sway as the weed that
// grows there, and the same tufts stand about with nobody in them. So nothing gives one away but moving, or firing. Drawing only.
import { put } from './gl.js';

const HALF = Math.PI / 2, luck = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const WEED = [[0.35, 0.47, 0.2], [0.43, 0.5, 0.22], [0.3, 0.41, 0.18], [0.5, 0.5, 0.25], [0.38, 0.4, 0.2]];
/** What grows on an arena (`weed` in maps.js), and so what everybody there wears. tints: of the strands. suit: what is under them. tall, wide: against
 *  ordinary weed. lean: how far they hang over. head: the colour of an ear at the top of some, if they have one. */
export const weedOf = (map) => ({ tints: WEED, suit: [0.3, 0.33, 0.17], tall: 1, wide: 1, lean: 0.5, head: null, ...map.weed });
const PLAIN = weedOf({}), cloths = new WeakMap();
/** A suit for somewhere that has no weed: rags in the colours of its ground, its trees and its walls. */
export function ragsOf(map) {
  if (map.ghillie) return weedOf(map);
  const whole = map.whole ?? map;
  if (!cloths.has(whole)) { const f = whole.floor ?? [0.5, 0.5, 0.45], w = whole.wall ?? f, l = whole.leaves ?? [w], tone = (c, k) => c.map((v) => Math.min(1, v * k)); cloths.set(whole, { ...PLAIN, tints: [tone(f, 0.92), tone(f, 0.76), tone(l[0], 0.95), tone(l[1] ?? w, 0.85), tone(f, 1.05)], suit: tone(f, 0.7), tall: 0.95, lean: 0.75 }); }
  return cloths.get(whole);
}
/** One strand, standing on its tail at x, y, z. n: which, so that it is the same every time. w: of what kind. */
export function strand(list, x, y, z, high, n, time = null, w = PLAIN) {
  const c = w.tints[Math.floor(luck(n) * w.tints.length)], v = 0.84 + luck(n + 0.3) * 0.3, tall = high * w.tall, turn = luck(n + 0.5) * 6.28, tilt = (luck(n + 0.7) - 0.5) * w.lean, phase = time ?? x + z;
  put(list, [x, y + tall * 0.42, z], [turn, -HALF + tilt, 0], [tall * 0.15 * w.wide, tall * 0.21 * w.wide, tall], c.map((q) => q * v), { wiggle: 0.5, phase, speed: 1.6, plain: 0.94 });
  if (w.head && luck(n + 0.9) < 0.4) put(list, [x - Math.sin(turn) * tilt * tall * 0.4, y + tall * 0.72, z - Math.cos(turn) * tilt * tall * 0.4], [turn + 1, HALF - 0.25, 0], [0.13, 0.15, 0.42], w.head.map((q) => q * v), { wiggle: 0.3, phase, speed: 1.6, plain: 0.94 });
}
export const STRANDS = 30, ACROSS = 0.95; // in a tuft, and how far from its middle they stand
/** A tuft at x, z. ground(x, z): how high it is there. seed: which. turn: which way whoever is in it looks, squash: 0 to 1 how low they are. */
export function tuft(list, x, z, ground, seed, { turn = 0, low = 0, over = null, weed = PLAIN } = {}) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (let i = 0; i < STRANDS; i++) {
    const a = i * 2.4 + luck(seed) * 6, d = Math.sqrt((i + 0.5) / STRANDS), u = Math.cos(a) * d * ACROSS * 0.72, v = Math.sin(a) * d * ACROSS * 1.12, px = x + u * c + v * s, pz = z - u * s + v * c;
    strand(list, px, over ?? ground(px, pz), pz, (1.28 + luck(seed + i * 0.37) * 0.62) * (1 - d * 0.22) * (1 - low * 0.45), seed * 31 + i, seed + i * 0.2, weed);
  }
}

/** The suit on somebody who is no longer standing in it: strands all over a body, or what is left of one, hanging whichever way is down.
 *  at, rot: as for `put`. long: of a whole cod, in metres. [a, b]: which part of it there is, from -0.5 at the nose to 0.5, and mid, where the middle of the piece is. */
export function shroud(list, at, [yaw, pitch, roll], long, [a, b], mid, seed, w = PLAIN) {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const back = [sy * cp, -sp, cy * cp], side = [cy, 0, -sy], up = [sy * sp, cp, cy * sp], n = Math.round(STRANDS * 0.9 * (b - a) + 4);
  for (let i = 0; i < n; i++) {
    const z = a + ((i + 0.5) / n) * (b - a), turn = i * 2.4 + luck(seed) * 6 + roll, c = Math.cos(turn), s = Math.sin(turn), fat = 0.13 * (1 - Math.abs(z + 0.12) * 1.3), tall = long * (0.3 + luck(seed + i * 0.37) * 0.2) * Math.min(w.tall, 1.2);
    const out = [0, 1, 2].map((k) => side[k] * c * (cr + 0.001) + up[k] * s), d = out.map((v, k) => v * 0.75 + back[k] * (0.55 + luck(seed + i) * 0.4) + (k === 1 ? -0.3 : 0)), l = Math.hypot(...d) || 1, tint = w.tints[Math.floor(luck(seed * 31 + i) * w.tints.length)], v = 0.8 + luck(seed + i + 0.3) * 0.3;
    for (let k = 0; k < 3; k++) d[k] /= l;
    put(list, at.map((p, k) => p + long * (back[k] * (z - mid) + out[k] * fat) + d[k] * tall * 0.4), [Math.atan2(-d[0], -d[2]), Math.asin(Math.max(-1, Math.min(1, d[1]))), sr], [tall * 0.17 * w.wide, tall * 0.23 * w.wide, tall], tint.map((q) => q * v), { wiggle: 0.2, phase: seed + i, speed: 0.6, plain: 0.94 });
  }
}
