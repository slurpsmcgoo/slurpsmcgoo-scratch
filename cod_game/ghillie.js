// The camouflage of All Gilled Up. A cod in a ghillie suit is a tuft of weed: the very same strands, colours and sway as the weed that
// grows there, and the same tufts stand about with nobody in them. So nothing gives one away but moving, or firing. Drawing only.
import { put } from './gl.js';

const HALF = Math.PI / 2, luck = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const WEED = [[0.35, 0.47, 0.2], [0.43, 0.5, 0.22], [0.3, 0.41, 0.18], [0.5, 0.5, 0.25], [0.38, 0.4, 0.2]];
/** One strand, standing on its tail at x, y, z. n: which, so that it is the same every time. */
export function strand(list, x, y, z, tall, n, time = null) {
  const c = WEED[Math.floor(luck(n) * WEED.length)], v = 0.84 + luck(n + 0.3) * 0.3;
  put(list, [x, y + tall * 0.42, z], [luck(n + 0.5) * 6.28, -HALF + (luck(n + 0.7) - 0.5) * 0.5, 0], [tall * 0.15, tall * 0.21, tall], c.map((q) => q * v), { wiggle: 0.5, phase: time ?? x + z, speed: 1.6, plain: 0.94 });
}
export const STRANDS = 30, ACROSS = 0.95; // in a tuft, and how far from its middle they stand
/** A tuft at x, z. ground(x, z): how high it is there. seed: which. turn: which way whoever is in it looks, squash: 0 to 1 how low they are. */
export function tuft(list, x, z, ground, seed, { turn = 0, low = 0, over = null } = {}) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (let i = 0; i < STRANDS; i++) {
    const a = i * 2.4 + luck(seed) * 6, d = Math.sqrt((i + 0.5) / STRANDS), u = Math.cos(a) * d * ACROSS * 0.72, v = Math.sin(a) * d * ACROSS * 1.12, px = x + u * c + v * s, pz = z - u * s + v * c;
    strand(list, px, over ?? ground(px, pz), pz, (1.28 + luck(seed + i * 0.37) * 0.62) * (1 - d * 0.22) * (1 - low * 0.45), seed * 31 + i, seed + i * 0.2);
  }
}
