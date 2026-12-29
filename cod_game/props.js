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
const IRON = [0.17, 0.18, 0.22];
/** The cod gun: an assault rifle, all of it cod. A stout one for the body, thin dark ones for the barrel, a flat one for the
 *  stock, and a curved magazine with a live one looking out. at: the middle of its body. k: how big. mag: how far out the magazine
 *  is, 0 to 1. kick: how hard it has just fired. */
export function rifle(list, [x, y, z], yaw, pitch, k, tint, { mag = 0, kick = 0, flash = 0, wounds = 0, wiggle = 0 } = {}) {
  const [f, r] = [[-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], [Math.cos(yaw), 0, -Math.sin(yaw)]];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const piece = (ahead, up, tilt, size, c, more = {}) => put(list, [0, 1, 2].map((i) => [x, y, z][i] + (f[i] * ahead + u[i] * up) * k), [yaw, pitch + tilt, 0], size.map((v) => v * k), c, { flash, ...more });
  const dark = tint.map((v) => v * 0.6);
  piece(0, 0, 0, [0.17, 0.24, 0.72], tint, { wounds, wiggle: 0.03 + wiggle, speed: 9 }); // the body, mouth to the front
  piece(0.42, 0.025, 0, [0.15, 0.17, 0.56], dark, { plain: 0.6 }); // what the front hand would hold
  piece(0.8 - kick * 0.05, 0.035, 0, [0.075, 0.085, 0.6], IRON, { plain: 1 }); // the barrel
  piece(1.04 - kick * 0.05, 0.035, 0, [0.12, 0.13, 0.2], IRON, { plain: 1 }); // and the end of it
  piece(0.06, 0.135, 0, [0.055, 0.05, 0.42], IRON, { plain: 1 }); // the rail along the top, and a sight at each end
  piece(0.72, 0.115, Math.PI / 2, [0.05, 0.05, 0.17], IRON, { plain: 1 });
  piece(-0.1, 0.165, Math.PI / 2, [0.05, 0.03, 0.08], IRON, { plain: 1 });
  piece(-0.52, -0.02, 0.05, [0.12, 0.24, 0.5], dark, { plain: 0.6 }); // the stock
  piece(-0.22, -0.18, 1.15, [0.1, 0.12, 0.3], IRON, { plain: 1 }); // the grip
  if (mag < 1) for (const [ahead, up, tilt, c] of [[0.13, -0.17, 1.42, [1, 0.62, 0.3]], [0.19, -0.33, 1.12, IRON]]) piece(ahead + mag * 0.1, up - mag * 0.75, tilt + mag * 0.5, [0.1, 0.15, 0.3], c, { plain: c === IRON ? 1 : 0 }); // the magazine, curving forward
}
