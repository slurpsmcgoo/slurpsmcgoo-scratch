// What C-Day looks like: its guns, vehicles, emplacements and landing craft, all of cod. Drawing only.
import { put } from './gl.js';
import { HALF, SHIPS, fired } from './landing.js';
import { fineCraft } from './vehicles.js';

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
export function gunner(list, at, yaw, pitch, hot, change = 1, thirty = false) { // thirty: the American one, with a fat sleeve full of holes and a square body
  // change: 0 to 1, how far through changing the belt
  const c = Math.cos(pitch), s = Math.sin(pitch), root = at(0, 0, 0), f = [-Math.sin(yaw) * c, s, -Math.cos(yaw) * c], on = (d, up = 0, side = 0) => [root[0] + f[0] * d + Math.cos(yaw) * side, root[1] + f[1] * d + up, root[2] + f[2] * d - Math.sin(yaw) * side];
  put(list, on(0), [yaw, pitch, 0], [0.17, 0.22, 0.75], STEEL, { plain: 0.6, wiggle: 0.03 });
  if (thirty) {
    put(list, on(0.02, 0.01), [yaw, pitch, UP], [0.2, 0.2, 0.7], [0.3, 0.32, 0.28], { plain: 1 });
    put(list, on(0.74, 0.03), [yaw, pitch, 0], [0.19, 0.2, 0.86], [0.3, 0.32, 0.28], { plain: 1, flash: hot * 0.12 });
    for (let i = 0; i < 5; i++) for (const q of [-1, 1]) put(list, on(0.5 + i * 0.12, 0.05, q * 0.062), [yaw, pitch, 0], [0.03, 0.05, 0.07], [0.06, 0.06, 0.06], { plain: 1 }); // the holes in it
    put(list, on(1.2, 0.03), [yaw, pitch, 0], [0.09, 0.1, 0.24], STEEL, { plain: 1 });
    put(list, on(-0.42, -0.07), [yaw, pitch + 1.1, 0], [0.08, 0.1, 0.26], [0.16, 0.16, 0.16], { plain: 1 }); // a grip, and no butt
  } else {
    put(list, on(0.72, 0.03), [yaw, pitch, 0], [0.13, 0.14, 1], PALE, { plain: 0.6, flash: hot * 0.3 });
    put(list, on(1.2, 0.03), [yaw, pitch, 0], [0.17, 0.18, 0.2], STEEL, { plain: 1 });
    put(list, on(-0.48, -0.05), [yaw, pitch, 0], [0.13, 0.22, 0.45], [0.3, 0.2, 0.13], { plain: 0.6 });
  }
  const lid = change < 1 ? smooth(change, 0.03, 0.15) * (1 - smooth(change, 0.82, 0.92)) : 0, laid = change < 1 ? smooth(change, 0.4, 0.78) : 1, box = change < 1 ? smooth(change, 0.15, 0.3) * (1 - smooth(change, 0.36, 0.55)) : 0;
  put(list, on(0.1 - lid * 0.1, 0.13 + lid * 0.14), [yaw, pitch + lid * 1.2, 0], [0.13, 0.06, 0.34], STEEL, { plain: 0.6 }); // the lid over the belt
  put(list, on(0.02, -0.42 - box * 0.7, -0.3), [yaw, 0, 0], [0.2, 0.24, 0.3], [0.3, 0.33, 0.22], { plain: 1 }); // and the box it comes out of
  for (let i = 0; i < 5; i++) if ((change >= 0.38 || change < 0.02) && (4 - i) / 4 <= laid + 0.01) put(list, on(0.02, -0.02 - i * 0.075, -0.13 - i * 0.035), [yaw + UP, 0, 0], [0.05, 0.06, 0.24], BRASS, { wiggle: 0.5 + hot * 2, speed: 14, phase: i }); // the belt: each has the next by the tail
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
    if (!mine) gunner(list, (r, u, a) => at(r, 0.62 + u, a), aim[0], aim[1], hot, 1, t.slow);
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
  const board = (r, u, a, size, c, turn = 0, tip = 0, roll2 = 0) => put(list, at(r, u, a), [flat[0] + turn, flat[1] + tip, flat[2] + roll2], size, c, more);
  if (t.kind === 'track') { // a bonnet and two wheels in front, a cab, and an open box behind with somebody in it, on tracks
    for (const e of [0, 1]) board((e - 0.5) * 0.5, 1.02, 1.72, [0.95, 0.85, 1.9], dull(e ? 1 : 1.06), e * PI); // the bonnet: heads and tails, so that it is a block
    for (let i = -2; i <= 2; i++) board(i * 0.19, 1, 2.58, [0.13, 0.12, 0.72], dark, 0, UP); // slats across its nose
    board(0, 0.62, 2.6, [0.24, 0.26, 2.1], dark, UP); // a bar to push things with
    for (const s of [-1, 1]) {
      wheelAt(s * 1.0, 1.75, 0.46, s);
      board(s * 0.98, 1.12, 1.72, [0.42, 0.14, 1.5], dull(0.8), 0, -0.04); // mudguards
      board(s * 0.5, 1.4, 2.35, [0.2, 0.22, 0.26], [0.96, 0.93, 0.74]); // lamps
      board(s * 0.62, 1.72, 0.72, [0.52, 0.12, 0.74], dull(0.95), 0, UP * 0.86); // two shutters for a windscreen
      board(s * 1.08, 1.12, 0.35, [0.14, 0.8, 1.1], dull(0.9)); // the doors
      for (const [u, v] of [[1.02, 0.82], [1.52, 0.98]]) for (const e of [0, 1]) board(s * 1.14, u, -1.2 + (e - 0.5) * 0.9, [0.16, 0.72, 1.75], dull(v), e * PI); // high sides
      board(s * 0.9, 0.46, -1.15, [0.42, 0.78, 2.5], [0.15, 0.16, 0.17]); // solid behind the tracks
      for (let i = 0; i < 5; i++) board(s * 1.07, i === 0 || i === 4 ? 0.52 : 0.34, -2.12 + i * 0.49, [0.44, 0.46, 0.36], dull(0.62), s * UP, 0, gone / 0.23); // what they run on
      for (let i = 0; i < 16; i++) { // round and round: along the ground, up, and back
        const all = 6.2, q = (((i / 16) * all + gone) % all + all) % all, half = 2.35, [a, u, tip] = q < half ? [half / 2 - q, 0.09, 0] : q < half + 0.75 ? [-half / 2 - 0.16, 0.09 + (q - half), UP] : q < half * 2 + 0.75 ? [q - half - 0.75 - half / 2, 0.84, 0] : [half / 2 + 0.16, 0.84 - (q - half * 2 - 0.75), UP];
        board(s * 1.06, u, a - 1.15, [0.46, 0.2, 0.5], i % 2 ? [0.3, 0.33, 0.36] : [0.41, 0.44, 0.47], 0, tip);
      }
    }
    board(0, 0.98, -1.15, [2.1, 0.24, 2.7], dull(0.7)); // the floor of the box, and its back
    for (const e of [-0.5, 0.5]) board(e, 1.3, -2.45, [0.16, 0.95, 1.4], dull(0.88), UP);
    if (crew) for (const s of [-1, 1]) for (const a of [-0.75, -1.65]) put(list, at(s * 0.62, 1.55 + Math.sin(time * 3 + a * 4 + s) * 0.03, a), [flat[0] - s * UP * 0.85, 0.15, 0], [0.42, 0.55, 1.05], own, { wiggle: 0.25, speed: 6, phase: a + s, flash: glow }); // along for the ride, looking out over the sides
    if (!mine) gunner(list, (r, u, a) => at(r, 2.3 + u, a + 0.35), aim[0], aim[1], hot);
    return;
  }
  if (t.kind === 'codvee') { // the same as up close, in far fewer pieces
    for (const q of [-0.45, 0.45]) { board(q, 0.95, 0, [0.95, 0.72, 4.1], dull(q > 0 ? 1 : 0.95)); board(q, 1.74, -0.4, [0.95, 0.16, 2.3], dull(0.92)); }
    for (const s of [-1, 1]) { for (const a of [1.38, -1.32]) wheelAt(s * 0.98, a, 0.44, s + a); for (const a of [0.75, -0.34, -1.5]) board(s * 0.88, 1.38, a, [0.12, 0.72, 0.16], dull(0.85)); board(s * 0.6, 1.0, 2.1, [0.24, 0.24, 0.16], [0.96, 0.93, 0.74]); }
    board(0, 1.38, 0.84, [1.6, 0.08, 0.7], [0.36, 0.5, 0.56], 0, 0.98);
    if (!mine) gunner(list, (r, u, a) => at(r, 2.2 + u, a + 0.35), aim[0], aim[1], hot);
    return;
  }
  const long = 2.1;
  for (const q of [-0.5, 0, 0.5]) piece(q, 1.02, 0, [0.9, 0.8, 3.9], dull(q ? 0.92 : 1));
  piece(0, 1.02, long - 0.75, [1.25, 0.72, 1.9], dull(1.08)); // the nose
  for (const s of [-1, 1]) {
    for (const a of [long - 0.7, 0.1 - long / 2]) wheelAt(s * 0.98, a, 0.42, s + a);
    piece(s * 0.98, 1.35, -0.1, [0.2, 0.6, 3.2], dull(0.8)); // its sides
    piece(s * 0.8, 0.6, 0.2, [0.4, 0.6, 1.3], dark); // and between the wheels
    for (let i = 0; i < 2; i++) piece(s * 0.42, 1.05, long + 0.02, [0.24, 0.26, 0.2], [0.96, 0.92, 0.7]);
  }
  const [y, p] = aim, f = [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)], root = at(0, 1.72, -0.1), on = (d) => root.map((v, i) => v + f[i] * (d - hot * 0.25));
  put(list, root, [y, 0, 0], [1.6, 0.8, 1.6], dull(1.12), more);
  put(list, on(1.45), [y, p, 0], [0.2, 0.22, 1.9], STEEL, more);
  piece(0.3, 2.1, -0.4, [0.55, 0.22, 0.55], dark, time * 0.05);
}

/** A landing craft: high steel sides, an engine behind, and a front that comes down to be run over. c: from craft() in landing.js. */
export function drawCraft(list, c, time, close = false) {
  const wide = c.big ? 1.29 : 1, long = c.big ? 1.42 : 1, [w, l] = [HALF[0] * wide, HALF[1] * long], grey = [0.4, 0.45, 0.46], pale = [0.5, 0.55, 0.55], roll = Math.sin(time * 1.3 + c.lane) * 0.05 * (c.in > 0 ? 1 : 0.1), at = (x, y, z) => [c.x + x, c.y + y + x * roll, c.z + z], more = { plain: -1 };
  if (close) fineCraft(list, c, [w, l], roll, time);
  else {
  for (const q of [-1.1, -0.4, 0.4, 1.1]) for (const e of [0, 1]) put(list, at((q + e * 0.35 - 0.17) * wide, 0.14 - e * 0.05, -0.2), [PI * e, 0, 0], [wide, 0.25, l * 2], e ? grey : pale, more); // the floor: heads and tails, or there would be gaps
  for (const s of [-1, 1]) for (const [u, k] of [[0.55, 0.85], [1.15, 1], [1.7, 0.9]]) put(list, at(s * w, u, -0.2), [PI, 0, 0], [0.24, 0.75, l * 2.02], pale.map((v) => v * k), more);
  for (const u of [0.6, 1.2, 1.75]) put(list, at(0, u, -l), [UP, 0, 0], [0.3, 0.75, w * 2.1], grey, more);
  put(list, at(0, 1.3, -l + 0.8), [PI, 0, 0], [1, 1, 1.3], [0.34, 0.38, 0.4], { plain: -1, wiggle: 0.15, speed: 20 }); // what drives it, and chugs
  const tip = UP - c.ramp * 1.75, reach = 1.05; // the ramp: up in front of them, then flat on the sand
  for (let i = -4; i <= 4; i++) { const e = i % 2 ? 1 : 0; put(list, at(i * 0.34 * wide, 0.25 + Math.sin(tip) * reach, l - 0.1 + Math.cos(tip) * reach + e * 0.06), [e ? 0 : PI, e ? -tip : tip, 0], [0.72 * wide, 0.24, 2.5], e ? grey : pale, more); }
  }
  if (c.in > 0) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = (time * 1.6 + i / 6) % 1; put(list, [c.x + s * (w + 0.3 + k * 1.3), 0.35, c.z + l - 0.6 - k * 4.5], [PI + s * 0.5, 0, 0.3 * s], [0.5 * (1 - k), 0.32 * (1 - k), 1.5 * (1 - k * 0.5)], [0.9, 0.94, 0.95], { plain: 1, wiggle: 1, speed: 18, phase: i }); } // white water
}
/** A parachute over somebody at x, y, z: a big round one with its fins folded, a ring of others round it, and thin ones for the cords. */

export function drawChute(list, [x, y, z], id, time, calm, mine, dark) { // mine: without the cords, which would be right in front of us
  const sway = calm ? 0 : Math.sin(time * 0.9 + id) * 0.35, top = [x + sway, y + 4.6, z + Math.cos(time * 0.7 + id * 2) * (calm ? 0 : 0.25)], pale = id % 3 ? [0.62, 0.66, 0.5] : [0.8, 0.79, 0.68];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + id, c = Math.cos(a), s = Math.sin(a);
    put(list, [top[0] + c * 1.15, top[1] - 0.12, top[2] + s * 1.15], [-a - UP, -0.42, 0], [1.25, 0.3, 2.3], i % 2 ? pale : pale.map((v) => v * 0.85), { plain: -1, flash: dark ? 0.2 : 0 });
    if (i % 2 && !mine) { const e = [top[0] + c * 1.9, top[1] - 0.6, top[2] + s * 1.9], b = [x, y + 0.9, z], d = e.map((v, k) => v - b[k]), len = Math.hypot(...d); put(list, e.map((v, k) => (v + b[k]) / 2), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), 0], [0.03, 0.035, len], [0.75, 0.73, 0.66], { plain: 1 }); }
  }
  put(list, [top[0], top[1] + 0.32, top[2]], [id, 0, 0], [1.7, 0.4, 1.7], pale, { plain: -1, flash: dark ? 0.2 : 0 });
}
/** The planes they jump from: three abreast, low over wherever the next will come down, every so often. */
export function drawPlanes(list, g, time, high) {
  const every = 15, t = g.t % every, n = Math.floor(g.t / every), zone = g.map.front.lines[g.line].attack, [, z0, , z1] = Array.isArray(zone[0]) ? zone[0] : zone, way = n % 2 ? 1 : -1, zm = (z0 + z1) / 2;
  for (const [back, side] of [[0, 0], [16, 13], [16, -13]]) {
    const x = way * (-230 + t * 34 - back), y = high + side * 0.06, z = zm + side + ((n * 7) % 3) * 6 - 6, c = [0.32, 0.36, 0.3], yaw = -way * UP;
    if (Math.abs(x) > 240) continue;
    put(list, [x, y, z], [yaw, 0, 0], [3.2, 3.6, 17], c, { wiggle: 0.03, speed: 3, phase: side });
    for (const s of [-1, 1]) { put(list, [x, y - 0.4, z + s * 6.5], [s > 0 ? PI : 0, 0, 0], [2.8, 0.9, 13], c.map((v) => v * 0.9), { plain: 0.6 }); put(list, [x + way * 2.4, y - 0.6, z + s * 4.2], [yaw, 0, 0], [1.1, 1.2, 3.6], c.map((v) => v * 0.8), { plain: 0.6 }); }
    for (const q of [-1.5, 0, 1.5]) put(list, [x - way * 4, y, z + q], [yaw, 0, 0], [0.25, 3.7, 1.2], [0.9, 0.9, 0.86], { plain: 1 }); // stripes
  }
}
/** Searchlights over the town: long see-through ones, feeling about. */
export function drawLights(glassy, solid, g, time, calm) {
  g.map.front.lights.forEach(([x, z], i) => {
    const t = calm ? i : time * 0.16 + i * 2.1, yaw = Math.sin(t) * 1.3 + (i - 1) * 0.5, pitch = 0.95 + Math.sin(t * 1.37 + i) * 0.28, c = Math.cos(pitch), d = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], y = g.map.height(x, z) + 1.6;
    put(solid, [x, y - 0.6, z], [yaw, 0.4, 0], [1.1, 1.2, 1.5], [0.35, 0.38, 0.36], { plain: 0.6 });
    for (const [far, w, k] of [[24, 1.9, 1], [58, 4.2, 0.7]]) put(glassy, [x + d[0] * far, y + d[1] * far, z + d[2] * far], [yaw, pitch, 0], [w, w, far * 1.15], [0.2 * k, 0.22 * k, 0.28 * k], { plain: 1, flash: 0.1 });
  });
}
/** A shell on its way down, `left` seconds before it lands. low: the height there. */
export function drawShell(list, s, left, low, time) {
  const at = (q) => [s.x + q * 9, low + q * 62, s.z + q * 26], here = at(left), turn = [Math.atan2(9, 26), Math.asin(-62 / Math.hypot(9, 62, 26)), time * 6]; // from inland, high up. Nose first
  put(list, here, [turn[0], turn[1], turn[2]], [0.7, 0.8, 2.2], [0.24, 0.25, 0.23], { plain: 1 });
  for (let j = 1; j < 3; j++) put(list, at(left + j * 0.04), turn, [0.45 - j * 0.12, 0.5 - j * 0.12, 1.6], [1, 0.72, 0.3], { plain: 1, flash: 0.4 });
}
/** The ships, far off and grey: a long fat cod for each hull, smaller ones on top of it, and a flash when it fires. */
export function drawShips(list, g, time, calm) {
  SHIPS.forEach(([x, z, long], s) => {
    const k = long / 40, face = s % 2 ? UP : -UP, d = s % 2 ? -1 : 1, roll = calm ? 0 : Math.sin(time * 0.5 + s) * 0.012, c = [0.36, 0.4, 0.43], at = (a, u) => [x + d * a * k, u * k, z], put2 = (a, u, size, v = 1, turn = 0, tip = 0) => put(list, at(a, u), [face + turn, tip, roll], size.map((q) => q * k), c.map((q) => q * v), { plain: -1 });
    put2(0, 1.6, [6.5, 5.5, 44]); put2(0, 3.4, [5.4, 2.2, 38], 1.12); // the hull, and its deck
    put2(1, 6.2, [4, 4.4, 12], 0.95); put2(2.5, 9, [2.8, 3.2, 6], 1.08); put2(-6, 7.4, [2.6, 6, 3], 0.7); put2(-1.5, 8.2, [2.4, 6.5, 2.8], 0.72); // the bridge, and two funnels
    put2(2.4, 13, [0.5, 0.5, 9], 0.8, 0, UP);
    const since = fired(g, s), hot = Math.max(0, 1 - since / 0.28), back = Math.max(0, 1 - since / 0.8) * 0.8;
    for (const [a, u] of [[13, 5.4], [9, 6.8], [-13, 5.4]]) { // its guns, all turned to the shore
      put2(a, u, [3.2, 2, 3.6], 1.05);
      for (const q of [-0.7, 0.7]) put(list, [x + d * (a + q) * k, (u + 1.1) * k, z + (2.6 - back) * k], [PI, 0.28, 0], [0.45 * k, 0.5 * k, 5.2 * k], c.map((n) => n * 0.75), { plain: -1 });
      if (hot > 0) for (let i = 0; i < 4; i++) put(list, [x + d * a * k, (u + 2.2 + i * 0.3) * k, z + (6 + i * 0.9) * k], [PI, 0.3, i * 1.6], [2.2 * hot * k, 2.4 * hot * k, 5 * hot * k], i % 2 ? [1, 0.82, 0.45] : [1, 0.6, 0.25], { flash: 0.5, plain: -1 });
    }
    if (since < 5) for (let i = 0; i < 4; i++) put(list, [x + d * (13 - i * 8) * k + since * 1.4, (7 + since * 1.3 + i % 2) * k, z + 7 * k], [i, 0.3, 0], [2.6, 2.4, 5].map((q) => q * k * (0.5 + since * 0.3) * (1 - since / 5)), [0.62, 0.61, 0.58], { plain: -1 }); // and the smoke drifting off
  });
}
/** A shell from one of them, over everybody's heads. b: from inbound() in landing.js. */
export function drawSalvo(list, b, time) {
  const [sx, sz] = b.from, k = 1 - Math.max(0, b.left) / b.whole, at = (q) => [sx + (b.x - sx) * q, 9 + (b.y - 9) * q + Math.sin(q * PI) * 46, sz + (b.z - sz) * q], here = at(k), next = at(Math.min(1, k + 0.02)), d = next.map((v, i) => v - here[i]), len = Math.hypot(...d) || 1, turn = [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), time * 5];
  put(list, here, turn, [0.9, 1, 2.8], [0.2, 0.2, 0.2], { plain: -1 });
  for (let j = 1; j < 4; j++) put(list, at(Math.max(0, k - j * 0.012)), turn, [0.7 - j * 0.14, 0.8 - j * 0.15, 2.4], [1, 0.7 - j * 0.1, 0.3], { plain: -1, flash: 0.4 });
}
