// Things made of cod that belong to neither the arena nor a player's body: the cod shield, and jump pads.
import { put } from './gl.js';
import { COVER } from './sim.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2;
const SILVER = [[0.6, 0.93, 1], [0.36, 0.74, 0.95]], WORN = [0.95, 0.5, 0.42];
export const WARD = 1.08; // how far out the shield stands
const PLANKS = 9;
/** A cod shield, for a list of things you can see through: cod standing side by side, round the front and both sides of somebody. Nothing behind.
 *  left: hits it can still take. size: 1, or less as it goes. splats: blood on the inside, [angle, height, size]. */
export function drawWard(list, [x, y, z], yaw, { left = 3, size = 1, flash = 0, splats = [], solid = list } = {}) {
  const worn = Math.max(0, 1 - left / 3);
  for (let i = 0; i < PLANKS; i++) {
    const a = yaw - COVER + ((i + 0.5) / PLANKS) * COVER * 2, tip = Math.sin(i * 7.3) * worn, hue = SILVER[i % 2];
    put(list, [x - Math.sin(a) * WARD, y - 0.08 + tip * 0.12, z - Math.cos(a) * WARD], [a + HALF, (i % 2 ? 1 : -1) * HALF + tip * 0.35, 0], [0.1 * size, 0.84 * size, 1.08 * size], hue.map((v, k) => v + (WORN[k] - v) * worn * 0.6), { wiggle: 0.12, phase: i, speed: 3, flash, wounds: flash ? 0 : worn * 0.6 });
  }
  for (const [a, up, k] of splats) put(solid, [x - Math.sin(yaw + a) * (WARD - 0.12), y + up, z - Math.cos(yaw + a) * (WARD - 0.12)], [yaw + a + HALF, up * 9, 0], [0.06 * size, k * 0.8 * size, k * size], [0.72, 0.02, 0.03], { plain: 1 });
}
/** The top of your own, along the bottom of what you see. list: things held in front of the eye. */
export function drawOwnWard(list, left, flash) {
  for (let i = 0; i < PLANKS; i++) {
    const a = -COVER + ((i + 0.5) / PLANKS) * COVER * 2, worn = Math.max(0, 1 - left / 3), tip = Math.sin(i * 7.3) * worn;
    if (Math.abs(a) < HALF * 1.1) put(list, [Math.sin(a) * 1.35, -1.12 + tip * 0.08, -Math.cos(a) * 1.35], [-a + HALF, HALF + tip * 0.3, 0], [0.1, 0.72, 0.9], SILVER[i % 2].map((v, k) => v + (WORN[k] - v) * worn * 0.6), { flash });
  }
}
/** A jump pad: a ring of cod with their noses the way it throws you, and three more leaping that way. since: seconds since it last went off. */
export function drawPad(list, p, y, time, since) {
  const way = Math.atan2(-(p.tx - p.x), -(p.tz - p.z)), kick = Math.max(0, 1 - since * 2.5), up = y + 0.1 + kick * 0.7;
  for (const t of [0, HALF]) put(list, [p.x, up - 0.02, p.z], [way + t, 0, 0], [2.1, 0.1, 2.3], [0.12, 0.3, 0.34], { plain: 1 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; put(list, [p.x + Math.sin(a) * 1.02, up + 0.06, p.z + Math.cos(a) * 1.02], [a + HALF, 0, HALF], [0.3, 0.22, 0.78], i % 2 ? [0.25, 0.95, 0.85] : [0.95, 0.98, 0.45], { plain: 0.5, flash: 0.15 + kick * 0.4 }); }
  for (let i = 0; i < 3; i++) { // one after another, along the way you will go
    const t = (time * 0.8 + i / 3) % 1, far = -0.5 + t * 2.2, k = Math.sin(t * Math.PI);
    put(list, [p.x - Math.sin(way) * far, y + 0.35 + t * 1.7, p.z - Math.cos(way) * far], [way, 0.75, 0], [0.26 * k, 0.34 * k, 0.8 * k], [0.4, 1, 0.8], { plain: 0.4, flash: 0.35, wiggle: 0.6, speed: 12 });
  }
}
/** The cod gun: four cod. A stout one for the body, a thin one for the barrel, one standing under it for a magazine, and a little
 *  one for a handle. at: the middle of its body. k: how big. mag: how far out the magazine is, 0 to 1. kick: how hard it has just fired. */
const MUTE = [0.1, 0.105, 0.12];
export function rifle(list, [x, y, z], yaw, pitch, k, tint, { mag = 0, kick = 0, flash = 0, wounds = 0, wiggle = 0, quiet = false } = {}) {
  const [f, r] = [[-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], [Math.cos(yaw), 0, -Math.sin(yaw)]];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const piece = (ahead, up, tilt, size, c, more = {}) => put(list, [0, 1, 2].map((i) => [x, y, z][i] + (f[i] * ahead + u[i] * up) * k), [yaw, pitch + tilt, 0], size.map((v) => v * k), c, { flash, ...more });
  piece(0, 0, 0, [0.24, 0.32, 0.95], tint, { wounds, wiggle: 0.04 + wiggle, speed: 9 }); // the body, mouth to the front
  piece(0.68 - kick * 0.05, 0.03, 0, [0.1, 0.12, 0.66], tint); // the barrel, out of its mouth
  if (quiet) { piece(1.2, 0.03, 0, [0.17, 0.19, 0.62], MUTE, { flash: 0 }); piece(0.95, 0.03, 0, [0.19, 0.21, 0.1], MUTE.map((v) => v * 1.9), { flash: 0 }); } // a silencer
  piece(-0.2, -0.2, 1.15, [0.1, 0.13, 0.32], tint.map((v) => v * 0.6)); // the handle
  if (mag < 1) piece(0.14 + mag * 0.1, -0.25 - mag * 0.75, 1.3 + mag * 0.5, [0.13, 0.19, 0.44], [1, 0.62, 0.3]); // the magazine
}
const ease = (k, a, b) => { const t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Somebody else's Codsket, held at x, y, z. load: 0 to 1 how far through loading it they are, which is done with it stood on its tail:
 *  powder from a horn, then the ramrod, up and down. stab: 0 to 1 how far out the blade is. */
export function longCod(list, [x, y, z], yaw, pitch, { load = 1, stab = 0 } = {}) {
  const up = load < 1 ? ease(load, 0.01, 0.06) * (1 - ease(load, 0.94, 1)) * (1 - Math.min(1, stab * 2)) : 0, tip = pitch * (1 - up) + up * 1.38, out = stab * 0.75;
  const [fx, fz] = [-Math.sin(yaw), -Math.cos(yaw)], c = Math.cos(tip), s = Math.sin(tip), base = [x + fx * (0.75 + up * 0.35), y - up * 0.25, z + fz * (0.75 + up * 0.35)];
  const on = (d, lift = 0, side = 0) => [base[0] + fx * (c * (d + out) - s * lift) - fz * side, base[1] + s * (d + out) + c * lift, base[2] + fz * (c * (d + out) - s * lift) + fx * side];
  put(list, on(0), [yaw, tip, 0], [0.15, 0.21, 1.8], [0.5, 0.31, 0.17]);
  put(list, on(0.35, 0.1), [yaw, tip, 0], [0.07, 0.07, 1.5], [0.3, 0.31, 0.35], { plain: 1 });
  put(list, on(1.3, 0.05), [yaw, tip, 0], [0.07, 0.09, 0.95], [0.88, 0.92, 0.96], { plain: 1 });
  if (up < 0.5) return;
  const pour = ease(load, 0.08, 0.13) * (1 - ease(load, 0.24, 0.29)), pump = load > 0.4 && load < 0.88 ? Math.abs(Math.sin(((load - 0.4) / 0.48) * Math.PI * 4)) : 0;
  if (pour > 0) put(list, on(1.2, 0.05 + 0.1 * pour, 0.28), [yaw + 1.4, -0.7 * pour, 0], [0.17, 0.2, 0.5], [0.86, 0.78, 0.6]); // the horn
  if (load > 0.36 && load < 0.92) put(list, on(1.75 - pump * 0.75, 0.14), [yaw, tip, 0], [0.055, 0.06, 1.5], [0.86, 0.66, 0.42], { plain: 1 }); // the ramrod
}
const DRAB = [0.3, 0.34, 0.24], IRON = [0.17, 0.18, 0.19], TIMBER = [0.5, 0.31, 0.17];
/** A rocket: a fat cod for the warhead, mouth forward, on a thin one with four little ones for fins. on(ahead, up, side) → a place, turn: how it lies. */
function rocketOn(list, on, turn, k, { tint, skin = null, wiggle = 0.15, speed = 6, flash = 0, spin = 0, open = 0 }) {
  const part = (d, size, c, more = {}, tip = 0, side = 0) => put(list, on(d), [turn[0] + side, turn[1] + tip, turn[2] + spin], size.map((v) => v * k), c, { plain: -0.96, ...more });
  put(list, on(0), [turn[0], turn[1], turn[2] + spin], [0.2 * k, 0.23 * k, 0.46 * k], tint, { skin, wiggle, speed, flash });
  part(-0.24, [0.13, 0.13, 0.16], IRON);
  part(-0.44, [0.075, 0.075, 0.42], [0.62, 0.62, 0.56]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4 + spin, r = 0.05 + open * 0.07; put(list, on(-0.62 - open * 0.02, Math.sin(a) * r * k, Math.cos(a) * r * k), [turn[0] + Math.cos(a) * open * 0.7, turn[1] + Math.sin(a) * open * 0.7, a], [0.02 * k, 0.05 * k, 0.17 * k], IRON, { plain: -0.95 }); }
}
/** The rocket launcher: a tube on the shoulder with a bell at its back and the rocket sticking out of its front, which is where the next one goes in.
 *  load: 0 to 1, how far through that we are. armed: is there one for it? */
export function launcher(list, [x, y, z], yaw, pitch, k, { load = 1, armed = true, kick = 0, wounds = 0, tint = [1, 0.42, 0.32], skin = null } = {}) {
  const up = load < 1 ? ease(load, 0.02, 0.2) * (1 - ease(load, 0.82, 1)) : 0, tip = pitch + up * 0.42, face = yaw + up * 0.3; // the front comes up and in, to be reached
  const f = [-Math.sin(face) * Math.cos(tip), Math.sin(tip), -Math.cos(face) * Math.cos(tip)], r = [Math.cos(face), 0, -Math.sin(face)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const back = kick * 0.12 + up * 0.3, on = (d, lift = 0, side = 0) => [x, y, z].map((v, i) => v + f[i] * (d * k - back * k) + u[i] * lift + r[i] * side), turn = [face, tip, 0];
  const part = (d, lift, size, c, tilt = 0, side = 0, more = {}) => put(list, on(d, lift * k, side * k), [face, tip + tilt, 0], size.map((v) => v * k), c, { plain: -0.96, ...more });
  put(list, on(0.02), turn, [0.17 * k, 0.19 * k, 1.42 * k], DRAB, { wiggle: 0.03, speed: 5, wounds }); // the tube is a long thin one, mouth open to the front
  part(-0.1, 0, [0.185, 0.2, 0.5], TIMBER); for (const d of [-0.33, 0.13]) part(d, 0, [0.2, 0.21, 0.05], IRON); // wood, so as not to burn anybody
  part(-0.62, 0, [0.18, 0.18, 0.2], IRON); part(-0.76, 0, [0.26, 0.26, 0.14], DRAB); part(-0.825, 0, [0.2, 0.2, 0.05], [0.05, 0.05, 0.05]); // the bell
  part(0.58, 0, [0.18, 0.18, 0.07], IRON);
  part(0.16, -0.19, [0.08, 0.12, 0.27], TIMBER, 1.2); part(-0.2, -0.19, [0.08, 0.11, 0.24], TIMBER, 1.35); part(0.27, -0.15, [0.03, 0.03, 0.16], IRON, 0.1); // two handles and a trigger
  part(0.3, 0.14, [0.035, 0.1, 0.035], IRON); part(-0.02, 0.17, [0.07, 0.09, 0.26], IRON, 0, -0.1); part(0.12, 0.17, [0.075, 0.095, 0.03], [0.45, 0.75, 0.85], 0, -0.1, { flash: 0.1 }); // sights
  if (!armed) return;
  const come = ease(load, 0.16, 0.5), push = ease(load, 0.54, 0.78), off = 1 - come, out = (1 - push) * 0.62; // up from below, in line with it, and in, tail first
  if (load < 0.16) return;
  rocketOn(list, (d, lift = 0, side = 0) => on(0.8 + out + d + off * 0.1, lift - off * 1.0 * k, side - off * 0.45 * k), [face - off * 0.9, tip + off * 0.7, 0], k, { tint, skin, wiggle: load < 1 ? 0.25 : 0.04, speed: load < 1 ? 14 : 5, spin: ease(load, 0.78, 0.86) * 0.8 });
}
/** One on its way. */
export const flyingRocket = (list, at, yaw, pitch, spin, how) => { const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)]; rocketOn(list, (d, lift = 0, side = 0) => [at[0] + f[0] * d * 1.6 + r[0] * side, at[1] + f[1] * d * 1.6 + lift, at[2] + f[2] * d * 1.6 + r[2] * side], [yaw, pitch, 0], 1.6, { ...how, spin, open: 1, wiggle: 0.6, speed: 40 }); };
