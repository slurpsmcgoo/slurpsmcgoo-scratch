// The cod who plays the party: on the box in the middle of Club Cod, with two decks, headphones and
// a ball of cod above. Drawing only.
import { put } from './gl.js';

const TAU = Math.PI * 2;
export const BOX = 2.4; // how high the DJ's box is
const DARK = [0.16, 0.15, 0.2], SILVER = [0.86, 0.88, 0.95];
/** Is the match still being explained? */
export const cutscene = (g) => g.t < g.song.INTRO - 1.4;
/** Where the camera is meanwhile: round the DJ, then up and away. */
export function shotOf(t, aspect) {
  const a = 0.5 + t * 0.33, wide = aspect > 1, far = (wide ? 4.9 : 5.9) + Math.max(0, t - 7) * 0.9, up = BOX + 2 + Math.max(0, t - 7) * 0.35; // the words are beside the DJ on a wide screen, below on a tall one
  return { eye: [Math.sin(a) * far, up, Math.cos(a) * far], yaw: a - (wide ? 0.42 : 0), pitch: -Math.atan2(up - BOX - (wide ? 1.3 : -0.1), far) };
}
/** song: null when nothing is playing. */
export function drawDJ(list, song, t, time, calm) {
  const on = !!song, beat = on ? song.beatAt(t) : 0.3, step = on ? song.stepAt(t) : 0, turn = calm ? 0 : (on ? t : time) * 0.33 + 0.5, hop = calm ? 0 : beat * 0.13;
  // Everything turns slowly together, so that everybody gets a look.
  const at = (x, y, z) => [Math.cos(turn) * x + Math.sin(turn) * z, BOX + y, -Math.sin(turn) * x + Math.cos(turn) * z];
  for (const s of [-1, 1]) put(list, at(s * 0.55, 0.42, 1.15), [turn + Math.PI / 2, 0, 0], [0.75, 0.85, 1.5], DARK, { plain: 1 }); // the desk
  put(list, at(0, 0.86, 1.15), [turn + Math.PI / 2, 0, 0], [1.05, 0.16, 2.9], [0.3, 0.26, 0.42], { plain: 1 });
  for (const s of [-1, 1]) { // a record on each side: cod chasing each other round
    const spin = calm ? 0 : time * (s > 0 && on && song.quiet(step) ? -7 : 3.5) * s;
    for (let i = 0; i < 7; i++) { const a = spin + (i / 7) * TAU; put(list, at(s * 0.82 + Math.cos(a) * 0.27, 0.99, 1.15 + Math.sin(a) * 0.27), [turn - a, 0, Math.PI / 2], [0.12, 0.22, 0.4], i % 2 ? DARK : [0.3, 0.28, 0.36], { plain: 1 }); }
    put(list, at(s * 0.82, 1.02, 1.15), [turn + spin, 0, 0], [0.2, 0.06, 0.24], s > 0 ? [1, 0.45, 0.6] : [0.4, 0.9, 1], { flash: 0.25, plain: 1 });
  }
  // The DJ, standing up behind them, nodding.
  const nod = calm ? 0 : Math.sin(time * 1.1) * 0.18, face = turn + Math.PI + nod, lean = 0.62 - beat * (calm ? 0 : 0.22), y = 1.62 + hop;
  put(list, at(0, y, 0), [face, lean, 0], [0.95, 1.2, 2.3], [1, 0.72, 0.2], { wiggle: 0.35, speed: 8 });
  const cf = Math.cos(face), sf = Math.sin(face), cl = Math.cos(lean), sl = Math.sin(lean), [bx, by, bz] = at(0, y, 0);
  const on2 = (x, u, f) => { const ahead = f * cl - u * sl, high = f * sl + u * cl; return [bx + cf * x - sf * ahead, by + high, bz - sf * x - cf * ahead]; }; // right, up and forward, from its middle
  for (const s of [-1, 1]) { // headphones: a cup on each side, and cod over the top between them
    put(list, on2(s * 0.46, 0.06, 0.62), [face, lean, 0], [0.2, 0.5, 0.42], [0.95, 0.2, 0.45], { plain: 1, flash: 0.15 + beat * 0.25 });
    put(list, on2(s * 0.37, 0.06, 0.62), [face, lean, 0], [0.14, 0.6, 0.52], DARK, { plain: 1 });
    put(list, on2(s * 0.62, -0.18 + (s > 0 ? beat * 0.12 : 0), 0.35), [face - s * 0.75, -0.35, 0], [0.16, 0.3, 0.75], [0.95, 0.6, 0.16], { wiggle: 0.4, speed: 10, phase: s }); // a fin on each deck
  }
  for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * Math.PI; put(list, on2(Math.cos(a) * 0.45, 0.12 + Math.sin(a) * 0.58, 0.62), [face + Math.PI / 2, 0, 0], [0.15, 0.15, 0.4], DARK, { plain: 1 }); }
  for (const s of [-1, 1]) put(list, on2(s * 0.3, 0.13, 0.93), [face, lean, 0], [0.1, 0.18, 0.34], [0.08, 0.08, 0.12], { plain: 1, flash: 0.02 }); // dark glasses
  // The ball.
  const ball = calm ? 0 : time * 0.5;
  for (let i = 0; i < 46; i++) {
    const up = 1 - (i + 0.5) / 23, r = Math.sqrt(Math.max(0, 1 - up * up)), a = i * 2.4 + ball, twinkle = Math.sin(i * 7.3 + time * 3) > 0.86;
    put(list, [Math.cos(a) * r * 1.25, 9.2 + up * 1.25, Math.sin(a) * r * 1.25], [-a, 0, Math.asin(up) * 0.9 + Math.PI / 2], [0.3, 0.42, 0.72], SILVER, { plain: 0.8, flash: twinkle ? 0.7 : 0.08 + beat * 0.2 });
  }
}
