// What C-Day looks like: its guns, vehicles, emplacements and landing craft, all of cod. Drawing only.
import { put } from './gl.js';
import { HALF } from './landing.js';

const { PI } = Math, UP = PI / 2, TAU = PI * 2;
const WOOD = [0.42, 0.27, 0.15], STEEL = [0.24, 0.25, 0.28], PALE = [0.42, 0.44, 0.48], BRASS = [0.9, 0.68, 0.26], OLIVE = [0.36, 0.4, 0.24];
const smooth = (k, a, b) => { const t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); };

/** One of the four guns, mouth forward, with the middle of its body at x, y, z. k: how big. kick: how hard it has just fired. load: 0 to 1 how far
 *  through putting in another clip. bolt: 0 to 1 how far back the bolt is. top: how far its sights are above its middle, for whoever looks down them. */
export function warGun(list, w, [x, y, z], yaw, pitch, k, { kick = 0, load = 1, bolt = 0, wounds = 0 } = {}) {
  const [f, r] = [[-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], [Math.cos(yaw), 0, -Math.sin(yaw)]];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const piece = (ahead, up, tilt, size, c, more = {}, side = 0) => put(list, [0, 1, 2].map((i) => [x, y, z][i] + (f[i] * ahead + u[i] * up + r[i] * side) * k), [yaw, pitch + tilt, 0], size.map((v) => v * k), c, { plain: 0.4, ...more });
  const out = load < 1 ? smooth(load, 0.08, 0.3) * (1 - smooth(load, 0.6, 0.85)) : 0, body = { wounds, wiggle: 0.04, speed: 5 }; // the clip: out, and another in
  if (w === 11 || w === 13) {
    const long = w === 13 ? 1.12 : 1, c = w === 13 ? [0.36, 0.22, 0.13] : WOOD;
    piece(0.05, 0, 0, [0.13, 0.18, 1.5 * long], c, body);
    piece(-0.62, -0.08, 0.12, [0.12, 0.25, 0.5], c.map((v) => v * 0.9)); // the butt
    piece(0.55 * long, 0.075, 0, [0.055, 0.055, 0.95 * long], STEEL);
    piece(-0.05, 0.09, 0, [0.08, 0.09, 0.5], PALE);
    piece(0.98 * long, 0.12, UP, [0.025, 0.05, 0.08], STEEL); // the front sight
    piece(-0.22, -0.13, 0.9, [0.05, 0.07, 0.16], STEEL); // the trigger, and what guards it
    if (w === 13) piece(-0.08 - bolt * 0.2, 0.1 + 0.05 * Math.min(1, bolt * 3), 0, [0.05, 0.05, 0.16], [0.8, 0.82, 0.86], {}, 0.09);
    if (out > 0) for (let i = 0; i < (w === 13 ? 5 : 4); i++) piece(-0.02 + i * 0.045, 0.14 + out * 0.32, UP * 0.92, [0.035, 0.04, 0.17], BRASS, { wiggle: 0.6, speed: 20 }); // small gold ones, nose down
  } else {
    const tommy = w === 12;
    piece(0, 0, 0, [0.15, 0.19, 0.72], tommy ? PALE : STEEL, body);
    piece(tommy ? 0.55 : 0.5, 0.03, 0, [tommy ? 0.1 : 0.075, tommy ? 0.11 : 0.08, 0.62], STEEL);
    if (tommy) for (let i = 0; i < 4; i++) piece(0.36 + i * 0.07, 0.03, UP, [0.14, 0.035, 0.12], PALE); // fins round the barrel
    if (tommy) piece(0.42, -0.11, 0.1, [0.09, 0.11, 0.36], WOOD);
    piece(-0.16, -0.17, 1.2, [0.08, 0.11, 0.27], tommy ? WOOD : [0.2, 0.15, 0.13]);
    if (tommy) piece(-0.55, -0.07, 0.14, [0.1, 0.2, 0.55], WOOD); else for (const q of [-0.05, 0.05]) piece(-0.52, -0.02, 0.05, [0.035, 0.05, 0.5], PALE, {}, q); // two thin ones to fold away
    piece(0.12 + out * 0.06, -0.24 - out * 0.7, UP + (tommy ? -0.08 : 0.06) + out * 0.5, [0.075, 0.13, tommy ? 0.42 : 0.54], [0.3, 0.31, 0.34], { wiggle: 0.1 + out });
    piece(tommy ? 0.8 : 0.76, 0.09, UP, [0.025, 0.05, 0.08], STEEL);
  }
}
/** How it is held to be looked along: how far its top is above its middle. */
export const SIGHTED = { 11: 0.135, 12: 0.125, 13: 0.135, 14: 0.125 };

/** A machine gun on three legs, or up on a vehicle. at(right, up, ahead) → a place. */
export function gunner(list, at, yaw, pitch, hot) {
  const c = Math.cos(pitch), s = Math.sin(pitch), root = at(0, 0, 0), f = [-Math.sin(yaw) * c, s, -Math.cos(yaw) * c], on = (d, up = 0, side = 0) => [root[0] + f[0] * d + Math.cos(yaw) * side, root[1] + f[1] * d + up, root[2] + f[2] * d - Math.sin(yaw) * side];
  put(list, on(0), [yaw, pitch, 0], [0.17, 0.22, 0.75], STEEL, { plain: 0.6, wiggle: 0.03 });
  put(list, on(0.72, 0.03), [yaw, pitch, 0], [0.13, 0.14, 1], PALE, { plain: 0.6, flash: hot * 0.3 });
  put(list, on(1.2, 0.03), [yaw, pitch, 0], [0.17, 0.18, 0.2], STEEL, { plain: 1 });
  put(list, on(-0.48, -0.05), [yaw, pitch, 0], [0.13, 0.22, 0.45], [0.3, 0.2, 0.13], { plain: 0.6 });
  for (let i = 0; i < 5; i++) put(list, on(0.02, -0.02 - i * 0.075, -0.13 - i * 0.035), [yaw + UP, 0, 0], [0.05, 0.06, 0.24], BRASS, { wiggle: 0.5 + hot * 2, speed: 14, phase: i }); // the belt: each has the next by the tail
  if (hot > 0) for (let i = 0; i < 5; i++) put(list, on(1.45 + i * 0.05, 0.03), [yaw, pitch, i * 1.3 + hot * 9], [0.2 * hot, 0.26 * hot, 0.75 * hot], i % 2 ? [1, 0.8, 0.35] : [1, 0.55, 0.2], { flash: 0.35, plain: 1 });
}
/** Everything but the tank. t: which. at(right, up, ahead) and flat: a place on it, and how it lies. aim: [yaw, pitch] of whoever fires it, hot: 0 to 1
 *  how lately it fired, gone: how far its wheels have turned, own: its side's colour, glow: 0 to 1, when it is hit. crew: is somebody behind it? */
export function vehicle(list, t, at, flat, { aim, hot, gone, own, glow, crew, mine, time }) {
  const more = { plain: -1, flash: glow }, dull = (v) => own.map((q, i) => q * 0.45 * v + [0.3, 0.32, 0.22][i] * v), dark = dull(0.6);
  const piece = (r, u, a, size, c, turn = 0, tip = 0, extra = {}) => put(list, at(r, u, a), [flat[0] + turn, flat[1] + tip, flat[2]], size, c, { ...more, ...extra });
  const wheelAt = (r, a, big, i) => { for (let k = 0; k < 3; k++) put(list, at(r, big, a), [flat[0], gone / big + (k * PI) / 3 + i, 0], [0.3, big * 0.75, big * 2.15], k ? [0.16, 0.16, 0.17] : [0.24, 0.24, 0.24], { plain: 1, flash: glow }); };
  if (t.kind === 'nest') {
    for (const a of [0.5, 2.6, 4.7]) put(list, at(Math.cos(a) * 0.26, 0.24, Math.sin(a) * 0.3), [a - UP, 0.95, 0], [0.09, 0.09, 0.66], STEEL, more);
    if (!mine) gunner(list, (r, u, a) => at(r, 0.62 + u, a), aim[0], aim[1], hot);
    return;
  }
  if (t.kind === 'gun') { // a shield, two wheels, a long barrel, and a pair of legs behind
    const [y, p] = aim, f = [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)], root = at(0, 1.1, 0), back = hot * 0.6, on = (d) => root.map((v, i) => v + f[i] * (d - back));
    for (const s of [-1, 1]) { wheelAt(s * 0.95, -0.1, 0.42, s); put(list, at(s * 0.45, 0.3, -1.5), [flat[0] + s * 0.28, 0.12, 0], [0.18, 0.2, 2], dark, more); }
    for (const [r, h] of [[-0.72, 1.05], [-0.36, 1.2], [0.36, 1.2], [0.72, 1.05]]) put(list, at(r, 0.35 + h / 2, 0.35), [flat[0], UP * 0.9, 0], [0.5, 0.12, h * 1.15], dull(1), more);
    put(list, on(1.4), [y, p, 0], [0.24, 0.26, 2.6], dull(0.8), more);
    put(list, on(2.6), [y, p, 0], [0.36, 0.36, 0.4], dark, more);
    put(list, on(-0.1), [y, p, 0], [0.42, 0.46, 0.8], dark, more);
    if (crew) put(list, at(-0.75, 1.0, -1.1), [flat[0] - 0.2, 0.1, 0], [0.5, 0.65, 1.4], own, { wiggle: 0.4, speed: 8, flash: glow }); // whoever serves it
    return;
  }
  const track = t.kind === 'track', long = track ? 2.5 : 2.1;
  for (const q of [-0.5, 0, 0.5]) piece(q, track ? 0.95 : 1.02, track ? -0.5 : 0, [0.9, 0.8, track ? 3.2 : 3.9], dull(q ? 0.92 : 1));
  piece(0, 1.02, long - 0.75, [1.25, 0.72, 1.9], dull(1.08)); // the nose
  for (const s of [-1, 1]) {
    wheelAt(s * (track ? 1.02 : 0.98), long - 0.7, 0.42, s);
    if (track) for (let i = 0; i < 9; i++) { const n = ((i / 9 + gone / 4.2) % 1) * 2, low = n < 1, a = (low ? 0.5 - n : n - 1.5) * 2.1 - 1; piece(s * 1.02, low ? 0.12 : 0.72, a, [0.5, 0.14, 0.5], i % 2 ? [0.3, 0.33, 0.36] : [0.4, 0.43, 0.46]); } else { wheelAt(s * 0.98, 0.1 - long / 2, 0.42, s + 1); }
    piece(s * 0.98, track ? 1.5 : 1.35, track ? -1.05 : -0.1, [0.2, track ? 0.9 : 0.6, track ? 2.7 : 3.2], dull(0.8)); // its sides
    for (let i = 0; i < 2; i++) piece(s * 0.42, 1.05, long + 0.02, [0.24, 0.26, 0.2], [0.96, 0.92, 0.7]);
  }
  if (track) {
    piece(0, 1.6, 0.72, [1.7, 0.6, 0.24], dull(0.9), 0, 0.2);
    for (let i = 0; i < 3; i++) if (crew) piece(i % 2 ? 0.45 : -0.45, 1.55, -0.6 - i * 0.65, [0.42, 0.55, 1.1], own, 0.2 * (i - 1), 0.4, { wiggle: 0.3, speed: 6, phase: i }); // along for the ride
    if (!mine) gunner(list, (r, u, a) => at(r, 2.25 + u, a + 0.35), aim[0], aim[1], hot);
    return;
  }
  const [y, p] = aim, f = [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)], root = at(0, 1.72, -0.1), on = (d) => root.map((v, i) => v + f[i] * (d - hot * 0.25));
  put(list, root, [y, 0, 0], [1.6, 0.8, 1.6], dull(1.12), more);
  put(list, on(1.45), [y, p, 0], [0.2, 0.22, 1.9], STEEL, more);
  piece(0.3, 2.1, -0.4, [0.55, 0.22, 0.55], dark, time * 0.05);
}

/** A landing craft: high steel sides, an engine behind, and a front that comes down to be run over. c: from craft() in landing.js. */
export function drawCraft(list, c, time) {
  const [w, l] = HALF, grey = [0.4, 0.45, 0.46], pale = [0.5, 0.55, 0.55], roll = Math.sin(time * 1.3 + c.lane) * 0.05 * (c.in > 0 ? 1 : 0.1), at = (x, y, z) => [c.x + x, c.y + y + x * roll, c.z + z], more = { plain: -1 };
  for (const q of [-1.1, -0.4, 0.4, 1.1]) for (const e of [0, 1]) put(list, at(q + e * 0.35 - 0.17, 0.14 - e * 0.05, -0.2), [PI * e, 0, 0], [1, 0.25, l * 2], e ? grey : pale, more); // the floor: heads and tails, or there would be gaps
  for (const s of [-1, 1]) for (const [u, k] of [[0.55, 0.85], [1.15, 1], [1.7, 0.9]]) put(list, at(s * w, u, -0.2), [PI, 0, 0], [0.24, 0.75, l * 2.02], pale.map((v) => v * k), more);
  for (const u of [0.6, 1.2, 1.75]) put(list, at(0, u, -l), [UP, 0, 0], [0.3, 0.75, w * 2.1], grey, more);
  put(list, at(0, 1.3, -l + 0.8), [PI, 0, 0], [1, 1, 1.3], [0.34, 0.38, 0.4], { plain: -1, wiggle: 0.15, speed: 20 }); // what drives it, and chugs
  const tip = UP - c.ramp * 1.75, reach = 1.05; // the ramp: up in front of them, then flat on the sand
  for (let i = -4; i <= 4; i++) { const e = i % 2 ? 1 : 0; put(list, at(i * 0.34, 0.25 + Math.sin(tip) * reach, l - 0.1 + Math.cos(tip) * reach + e * 0.06), [e ? 0 : PI, e ? -tip : tip, 0], [0.72, 0.24, 2.5], e ? grey : pale, more); }
  if (c.in > 0) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = (time * 1.6 + i / 6) % 1; put(list, [c.x + s * (w + 0.3 + k * 1.3), 0.35, c.z + l - 0.6 - k * 4.5], [PI + s * 0.5, 0, 0.3 * s], [0.5 * (1 - k), 0.32 * (1 - k), 1.5 * (1 - k * 0.5)], [0.9, 0.94, 0.95], { plain: 1, wiggle: 1, speed: 18, phase: i }); } // white water
}
/** A shell on its way down, `left` seconds before it lands. low: the height there. */
export function drawShell(list, s, left, low, time) {
  const at = (q) => [s.x + q * 9, low + q * 62, s.z + q * 26], here = at(left), turn = [Math.atan2(9, 26), Math.asin(-62 / Math.hypot(9, 62, 26)), time * 6]; // from inland, high up. Nose first
  put(list, here, [turn[0], turn[1], turn[2]], [0.7, 0.8, 2.2], [0.24, 0.25, 0.23], { plain: 1 });
  for (let j = 1; j < 3; j++) put(list, at(left + j * 0.04), turn, [0.45 - j * 0.12, 0.5 - j * 0.12, 1.6], [1, 0.72, 0.3], { plain: 1, flash: 0.4 });
}
