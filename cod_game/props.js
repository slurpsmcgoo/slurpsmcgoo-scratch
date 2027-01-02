// Things made of cod that belong to neither the arena nor a player's body: the cod shield, and jump pads.
import { put } from './gl.js';
import { COVER } from './sim.js';
import { packSkin, rgb } from './skin.js';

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
// ---------- modern guns (arsenal.js) ----------
const DRAB = [0.3, 0.34, 0.24], COAL = [0.12, 0.125, 0.14], SLATE = [0.2, 0.21, 0.235], SAND = [0.56, 0.47, 0.33], WALNUT = [0.45, 0.24, 0.12], CHROME = [0.62, 0.65, 0.7], OLIVE = [0.27, 0.3, 0.2], SHELL = [0.78, 0.16, 0.13], UPRIGHT = Math.PI / 2;
/** How each is put together, in the order of ARMS. long: half its body, barrel: how far that sticks out, fat: how thick it is; stock: 0 none, 1 a plain one, 2 a skeleton, 3 wood;
 *  mag: [how far ahead, how long, how it leans, how wide], or null for a tube. guard: what is round the barrel. high: from its middle to where one looks along it. */
export const SHAPES = [
  { long: 0.36, barrel: 0.3, fat: 0.055, stock: 2, mag: [0.14, 0.44, 0.22, 0.065], own: COAL, guard: [0.42, 0.34, 0.11, COAL], high: 0.15 }, // MP Cod5
  { long: 0.34, barrel: 0.14, fat: 0.07, stock: 2, mag: [0.06, 0.42, 0.05, 0.075], own: SLATE, guard: [0.3, 0.26, 0.17, COAL], high: 0.17, squat: true }, // Codtor
  { long: 0.4, barrel: 0.46, fat: 0.045, stock: 1, mag: [0.16, 0.38, 0.12, 0.075], own: COAL, guard: [0.52, 0.46, 0.115, SLATE], high: 0.18, handle: true }, // M4
  { long: 0.42, barrel: 0.44, fat: 0.05, stock: 3, mag: [0.18, 0.5, 0.42, 0.085], own: SLATE, guard: [0.5, 0.4, 0.12, WALNUT], high: 0.16, tube: true }, // AK
  { long: 0.44, barrel: 0.4, fat: 0.055, stock: 1, mag: [0.18, 0.34, 0.06, 0.1], own: SAND, guard: [0.5, 0.42, 0.135, SAND], high: 0.18 }, // SCAR
  { long: 0.5, barrel: 0.62, fat: 0.048, stock: 3, mag: [0.16, 0.28, 0.05, 0.1], own: OLIVE, guard: [0.56, 0.5, 0.11, OLIVE], high: 0.17 }, // Mk 14
  { long: 0.46, barrel: 0.72, fat: 0.055, stock: 1, mag: [0.16, 0.26, 0.05, 0.1], own: SAND, guard: [0.6, 0.62, 0.12, COAL], high: 0.18 }, // SR-2Cod5
  { long: 0.4, barrel: 0.66, fat: 0.062, stock: 3, mag: null, own: COAL, guard: [0.5, 0.34, 0.13, WALNUT], high: 0.14, pump: true }, // Codington
  { long: 0.42, barrel: 0.6, fat: 0.064, stock: 2, mag: null, own: SLATE, guard: [0.48, 0.4, 0.125, COAL], high: 0.15 }, // Codnelli
  { long: 0.27, barrel: 0.06, fat: 0.05, stock: 0, mag: null, own: COAL, high: 0.12, slide: SLATE }, // Codlock
  { long: 0.29, barrel: 0.05, fat: 0.05, stock: 0, mag: null, own: CHROME, high: 0.12, slide: CHROME, grip: WALNUT }, // Codt
  { long: 0.28, barrel: 0.12, fat: 0.045, stock: 0, mag: null, own: SLATE, high: 0.12, slide: COAL, tail: true }, // Codetta
  { long: 0.35, barrel: 0.08, fat: 0.07, stock: 0, mag: null, own: [0.72, 0.58, 0.28], high: 0.14, slide: [0.8, 0.66, 0.34] }, // Desert Codgle
  { long: 0.4, barrel: 0.18, fat: 0.055, stock: 1, mag: null, top: true, own: SLATE, guard: [0.36, 0.24, 0.15, COAL], high: 0.2, squat: true }, // Cod90: its clip lies along the top
  { long: 0.46, barrel: 0.56, fat: 0.055, stock: 1, mag: null, belt: true, own: [0.17, 0.19, 0.17], guard: [0.56, 0.36, 0.13, COAL], high: 0.18, legs: true }, // M2Cod9
  { long: 0.5, barrel: 0.6, fat: 0.06, stock: 3, mag: null, belt: true, own: SLATE, guard: [0.58, 0.3, 0.13, SLATE], high: 0.18, legs: true }, // PKCod
  { long: 0.44, barrel: 0.6, fat: 0.055, stock: 3, mag: [0.18, 0.56, 0.4, 0.09], own: SLATE, guard: [0.52, 0.4, 0.12, WALNUT], high: 0.16, tube: true, legs: true }, // RPCod
  { long: 0.44, barrel: 0.7, fat: 0.05, stock: 3, mag: [0.12, 0.16, 0.02, 0.07], own: WALNUT, guard: [0.5, 0.46, 0.115, WALNUT], high: 0.16, bolt: true }, // Codington 700
  { long: 0.5, barrel: 0.76, fat: 0.058, stock: 1, mag: [0.12, 0.2, 0.02, 0.09], own: OLIVE, guard: [0.56, 0.44, 0.14, OLIVE], high: 0.18, bolt: true, legs: true }, // AWCod
  { long: 0.62, barrel: 0.92, fat: 0.075, stock: 1, mag: [0.16, 0.34, 0.03, 0.13], own: SAND.map((v) => v * 0.8), guard: [0.72, 0.5, 0.16, SLATE], high: 0.2, legs: true, brake: true }, // Codrett
  { long: 0.44, barrel: 0.52, fat: 0.045, stock: 3, mag: [0.1, 0.1, 0.02, 0.07], own: WALNUT, guard: [0.5, 0.52, 0.12, WALNUT], high: 0.16 }, // Cod Garand
  { long: 0.4, barrel: 0.4, fat: 0.055, stock: 3, mag: [0.16, 0.44, 0.02, 0.06], own: COAL, guard: [0.5, 0.26, 0.11, WALNUT], high: 0.16 }, // Tommy cod
  { long: 0.44, barrel: 0.72, fat: 0.045, stock: 3, mag: [0.1, 0.12, 0.02, 0.07], own: [0.38, 0.21, 0.11], guard: [0.56, 0.6, 0.11, [0.38, 0.21, 0.11]], high: 0.16, bolt: true }, // Codabiner
  { long: 0.36, barrel: 0.34, fat: 0.05, stock: 2, mag: [0.2, 0.52, 0, 0.06], own: SLATE, guard: [0.36, 0.2, 0.12, [0.25, 0.17, 0.12]], high: 0.15 }, // MP Cod 40
  { long: 0.48, barrel: 0.92, fat: 0.05, stock: 3, mag: null, own: [0.5, 0.31, 0.17], guard: [0.7, 0.9, 0.1, [0.5, 0.31, 0.17]], high: 0.15, bayonet: true }, // Codsket
  { long: 0.24, barrel: 0.3, fat: 0.062, stock: 0, mag: null, own: [0.6, 0.63, 0.68], high: 0.13, slide: CHROME, grip: WALNUT, drum: true }, // Codvolver
  { long: 0.7, barrel: 0, fat: 0.17, stock: 3, own: DRAB, high: 0.18, tubed: 1 }, // RPG-Cod7: these two are `launcher`, below
  { long: 0.7, barrel: 0, fat: 0.22, stock: 3, own: OLIVE, high: 0.2, tubed: 2 }, // Carl Codstaf
];
/** What each kind of warhead looks like: its colour, and how fat and how long next to an ordinary one. */
export const NOSES = [{ tint: [1, 0.42, 0.32], size: [1, 1] }, { tint: [0.34, 0.38, 0.46], size: [0.7, 1.35] }, { tint: [0.98, 0.86, 0.42], size: [1.25, 0.9] }, { tint: [0.17, 0.17, 0.2], size: [1.35, 1.25] }];
const BELTED = [0.86, 0.66, 0.26];
/** Everything put on the list since `from`, k times as big, about one point. */
export function enlarge(list, from, at, k) {
  for (let i = from; i < list.length; i += 24) { for (const j of [0, 1, 2, 4, 5, 6, 8, 9, 10]) list[i + j] *= k; for (let j = 0; j < 3; j++) list[i + 12 + j] = at[j] + (list[i + 12 + j] - at[j]) * k; }
}
/** How high from the middle one looks along it, with nothing on it. */
export const sightLine = (n) => (SHAPES[n].tubed ? 0.2 : !SHAPES[n].stock ? 0.115 : SHAPES[n].top ? 0.2 : SHAPES[n].squat ? 0.145 : SHAPES[n].belt ? 0.155 : 0.11);
/** One of them at x, y, z, every piece a cod. on: [muzzle, optic, rail]. load: 0 to 1 how far through changing the clip, kick: 0 to 1 how lately it fired. */
export function modernGun(list, n, [x, y, z], yaw, pitch, k, on = [0, 0, 0], { load = 1, kick = 0, wounds = 0, lit = false, flash = 0, wrap = null, bolt = 0, weed = null, head = 0, armed = true } = {}) { // weed: one colour for all of it, in the hands of somebody hiding. head: the warhead in a launcher, and armed: is there one?
  if (SHAPES[n].tubed) return launcher(list, [x, y + 0.06 * k, z], yaw, pitch, k, { load, armed, kick: Math.min(1.2, kick), wounds, ...NOSES[head], fat: SHAPES[n].tubed === 2, coat: wrap && { skin: packSkin(wrap.skin), flash: wrap.glow || 0, hue: rgb(wrap.skin.body) }, weed });
  const shape = SHAPES[n], coat = wrap && { skin: packSkin(wrap.skin), plain: 0, flash: wrap.glow || flash }, hue = wrap && rgb(wrap.skin.body), S = wrap ? { ...shape, own: hue, slide: shape.slide && hue, grip: hue, guard: shape.guard && [...shape.guard.slice(0, 3), hue] } : shape, f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const piece = (ahead, up, tilt, size, c, more = {}, side = 0, turn = 0) => put(list, [0, 1, 2].map((i) => [x, y, z][i] + (f[i] * ahead + u[i] * up + r[i] * side) * k), [yaw + turn, pitch + tilt, 0], size.map((v) => v * k), weed ?? c, { plain: 0.4, flash, ...more, ...(coat && c === hue && !weed ? coat : {}), ...(weed ? { plain: 0.94 } : {}) });
  const pistol = !S.stock, mouth = S.long + S.barrel, dark = shape.own.map((v) => v * 0.62), out = load < 1 ? ease(load, 0.06, 0.28) * (1 - ease(load, 0.55, 0.82)) : 0, back = Math.min(1, kick) * 0.06, eyes = { wounds, wiggle: 0.04, speed: 6 };
  if (pistol) {
    piece(0, 0, 0, [0.13, 0.15, S.long * 1.9], S.own, eyes); // the frame, which has the face
    if (S.drum) { // six little cod in a ring that turns, and swings out to the side to be filled. The hammer comes back with each shot
      const turn2 = (kick > 0 ? kick * 1.05 : 0) + out * 5;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + turn2; piece(0.05, 0.03 + Math.sin(a) * 0.062 - out * 0.05, 0, [0.07, 0.075, 0.24], i % 2 ? [0.3, 0.32, 0.36] : SLATE, { plain: 1 }, Math.cos(a) * 0.062 - out * 0.17); }
      piece(0, 0.125, 0, [0.06, 0.05, S.long * 1.9], S.slide, { plain: 1 }); // over the wheel
      piece(-S.long * 0.95, 0.12 - back, 0.9, [0.035, 0.05, 0.11], dark, { plain: 1 });
      if (out > 0.3) for (let i = 0; i < 3; i++) piece(-0.06 - i * 0.03, -0.2 - out * 0.3 - i * 0.07, 1.2, [0.03, 0.035, 0.1], SHELL, { wiggle: 0.6, speed: 24, phase: i }, -0.14);
    } else piece(-0.01 - back * 1.6 - (load > 0.8 && load < 0.93 ? 0.08 : 0), 0.075, 0, [0.12, 0.1, S.long * 2], S.slide, { plain: 1 });
    piece(S.long + S.barrel * 0.4, 0.07, 0, [S.fat * 1.1, S.fat * 1.1, S.barrel + 0.08], dark, { plain: 1 });
    piece(-S.long * 0.55, -0.19, 1.28, [0.11, 0.15, 0.34], S.grip ?? dark); // the grip, and in it the clip
    if (out > 0 && !S.drum) piece(-S.long * 0.55 - out * 0.04, -0.27 - out * 0.45, 1.28, [0.07, 0.1, 0.3], CHROME, { wiggle: out, speed: 22 });
    if (S.tail) piece(S.long * 0.7, -0.13, 1.1, [0.05, 0.06, 0.2], dark);
    piece(0.02, -0.1, 0.5, [0.035, 0.05, 0.13], dark);
  } else {
    piece(0, 0, 0, [S.squat ? 0.17 : 0.145, S.squat ? 0.26 : 0.2, S.long * 2], S.own, eyes);
    piece(S.long + S.barrel / 2, 0.035, 0, [S.fat, S.fat, S.barrel + 0.14], dark, { plain: 1 });
    piece(S.guard[0] + (S.pump ? -Math.max(0, Math.sin(Math.min(1, kick) * Math.PI)) * 0.16 : 0), S.pump ? -0.035 : 0.02, 0, [S.guard[2], S.guard[2] * 1.12, S.guard[1]], S.guard[3]);
    if (S.tube) piece(S.guard[0], 0.1, 0, [0.05, 0.05, 0.4], dark, { plain: 1 });
    if (S.top) piece(0.02, 0.15 + out * 0.5, out * 0.4, [0.13, 0.08, 0.78], [0.5, 0.42, 0.24], { wiggle: 0.04 + out, speed: 20 });
    if (S.legs) for (const q of [-1, 1]) piece(S.long + S.barrel * 0.52, -0.1, 0.12 + 0.02 * q, [0.035, 0.04, 0.36], dark, { plain: 1 }, q * 0.05); // two legs, folded
    if (S.bayonet) piece(mouth + 0.24, 0.0, 0, [0.03, 0.05, 0.56], [0.88, 0.92, 0.97], { plain: 1, flash: 0.08 });
    if (S.brake) { piece(mouth + 0.02, 0.035, 0, [0.15, 0.13, 0.14], dark, { plain: 1 }); piece(mouth + 0.12, 0.035, 0, [0.12, 0.1, 0.1], dark, { plain: 1 }); }
    if (S.bolt) piece(-0.14 - bolt * 0.2, 0.09 + 0.06 * Math.min(1, bolt * 3), 0, [0.045, 0.05, 0.17], CHROME, { plain: 1 }, 0.1);
    if (S.belt) { // open the lid, the empty box drops, a full one goes up, its belt is laid across, the lid shuts, and back with the handle
      const lid = load < 1 ? ease(load, 0.03, 0.14) * (1 - ease(load, 0.8, 0.9)) : 0, gone = load < 1 ? ease(load, 0.16, 0.32) * (1 - ease(load, 0.4, 0.58)) : 0, laid = load < 1 ? (load < 0.16 ? 0 : ease(load, 0.58, 0.78)) : 1, pull = load < 1 ? Math.sin(Math.max(0, Math.min(1, (load - 0.9) / 0.1)) * Math.PI) : 0;
      piece(0.04 - lid * 0.12, 0.12 + lid * 0.17, lid * 1.25, [0.13, 0.06, 0.36], S.own); // the lid, hinged at the front
      piece(0.04 + gone * 0.05, -0.27 - gone * 0.8, 0, [0.2, 0.26, 0.3], [0.24, 0.27, 0.18], { plain: 1, wiggle: gone * 0.5, speed: 20 }, -0.1); // the box
      const feed = kick > 0 ? kick * 0.05 : 0;
      for (let i = 0; i < 9; i++) { const u = i / 8; if (u > laid + 0.01 || (gone > 0.05 && load < 0.4)) continue; const bend = Math.sin(u * Math.PI); piece(0.06, 0.09 - u * 0.24 - gone * 0.8 * u + lid * 0.03 * (1 - u), 0, [0.032, 0.036, 0.17], BELTED, { wiggle: 0.5 + kick, speed: 16, phase: i, plain: 0.5 }, -0.02 - bend * 0.15 - u * 0.06 + feed * (1 - u)); } // from the box round to the side it goes in by
      piece(-0.02 - pull * 0.16, 0.03, 0, [0.04, 0.045, 0.13], CHROME, { plain: 1 }, 0.11);
    }
    if (!S.mag && !S.top && !S.belt) piece(S.long + S.barrel * 0.38, -0.045, 0, [S.fat * 0.95, S.fat * 0.95, S.barrel * 0.95], S.own, { plain: 1 }); // the tube under the barrel
    piece(-0.2, -0.2, 1.18, [0.09, 0.12, 0.3], S.stock === 3 && !wrap ? WALNUT : wrap ? hue : dark);
    piece(-0.05, -0.13, 0.4, [0.035, 0.05, 0.15], dark);
    if (S.stock === 1) { piece(-S.long - 0.13, 0.0, 0, [0.07, 0.08, 0.3], dark, { plain: 1 }); piece(-S.long - 0.27, -0.04, 0.06, [0.1, 0.22, 0.32], S.own); }
    if (S.stock === 2) { for (const q of [-0.045, 0.045]) piece(-S.long - 0.14, 0.02, 0.03, [0.03, 0.045, 0.42], dark, { plain: 1 }, q); piece(-S.long - 0.33, -0.03, UPRIGHT, [0.1, 0.05, 0.26], dark, { plain: 1 }); }
    if (S.stock === 3) piece(-S.long - 0.2, -0.07, 0.14, [0.11, 0.2, 0.58], wrap ? hue : n === 5 ? OLIVE : WALNUT);
    if (S.mag) { const [a, l, lean, w] = S.mag; piece(a + out * 0.05 + lean * 0.12, -0.12 - l * 0.4 - out * 0.7, UPRIGHT - lean + out * 0.4, [w, w * 1.7, l], n === 3 || n === 16 ? WALNUT.map((v) => v * 0.8) : [0.16, 0.165, 0.18], { wiggle: 0.05 + out, speed: 20 }); }
    else if (out > 0 && !S.top && !S.belt) for (let i = 0; i < 2; i++) piece(0.12 + i * 0.1, -0.16 - out * 0.22, 0.5, [0.05, 0.055, 0.15], SHELL, { wiggle: 0.6, speed: 24, phase: i }); // fresh ones, up into the belly
    if (S.handle && !on[1]) { piece(-0.08, 0.165, 0, [0.04, 0.05, 0.34], dark, { plain: 1 }); }
    for (let i = 0; i < 5; i++) piece(-0.22 + i * 0.11, S.squat ? 0.122 : 0.09, 0, [0.06, 0.03, 0.08], dark, { plain: 1 }); // a rail to put things on
  }
  const top = pistol ? 0.115 : S.top ? 0.2 : S.squat ? 0.145 : S.belt ? 0.155 : 0.11;
  if (!on[1]) { piece(pistol ? S.long * 0.85 : S.long + S.barrel * 0.75, top - 0.005, UPRIGHT, [0.02, 0.03, 0.07], dark, { plain: 1 }); for (const q of [-0.028, 0.028]) piece(pistol ? -S.long * 0.8 : -S.long * 0.6, top + 0.01, UPRIGHT, [0.018, 0.026, 0.06], dark, { plain: 1 }, q); }
  if (on[1] === 1) { // a round-eyed one that looks through itself: a hoop, and in it a red spark
    const a = pistol ? -S.long * 0.5 : -0.02, h = top + 0.07;
    piece(a, top + 0.005, 0, [0.075, 0.04, 0.17], COAL, { plain: 1 });
    for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; piece(a, h + Math.sin(t) * 0.06, 0, [0.028, 0.028, 0.12], COAL, { plain: 1 }, Math.cos(t) * 0.06); }
    piece(a + 0.02, h, 0, [0.02, 0.02, 0.03], [1, 0.12, 0.08], { plain: 1, flash: 0.35 });
  }
  if (on[1] === 3) { // a fat square one, with a green eye
    const h = top + 0.1;
    for (const a of [-0.1, 0.1]) piece(a, top + 0.02, UPRIGHT, [0.05, 0.05, 0.12], dark, { plain: 1 });
    piece(0, h, 0, [0.13, 0.14, 0.4], COAL, { plain: 0.8 }); piece(0.22, h, 0, [0.15, 0.155, 0.16], COAL, { plain: 1 }); piece(-0.2, h, 0, [0.11, 0.115, 0.14], COAL, { plain: 1 }); piece(0.3, h, 0, [0.1, 0.105, 0.03], [0.2, 0.9, 0.35], { plain: 1, flash: 0.3 }); piece(0.02, h + 0.08, 0, [0.06, 0.06, 0.2], SLATE, { plain: 1 });
  }
  if (on[1] === 2) { // a long one, wide at both ends, with a blue eye
    const h = top + 0.09;
    for (const a of [-0.12, 0.12]) piece(a, top + 0.02, UPRIGHT, [0.05, 0.05, 0.12], dark, { plain: 1 });
    piece(0, h, 0, [0.085, 0.09, 0.56], COAL, { plain: 0.8 }); piece(0.27, h, 0, [0.12, 0.125, 0.18], COAL, { plain: 1 }); piece(-0.26, h, 0, [0.105, 0.11, 0.12], COAL, { plain: 1 }); piece(0.36, h, 0, [0.09, 0.095, 0.03], [0.35, 0.6, 0.95], { plain: 1, flash: 0.35 });
    piece(0, h + 0.06, UPRIGHT, [0.05, 0.05, 0.06], COAL, { plain: 1 });
  }
  const under = pistol ? [S.long * 0.55, -0.1, 0] : [S.guard[0] + 0.12, 0.02, S.guard[2] * 0.62 + 0.03];
  if (on[2]) {
    const [a, h, q] = under, lamp = on[2] === 2, c = lamp ? [1, 0.95, 0.72] : [1, 0.14, 0.1];
    piece(a, h, 0, lamp ? [0.085, 0.09, 0.24] : [0.065, 0.07, 0.2], COAL, { plain: 0.7 }, q);
    piece(a + 0.13, h, 0, lamp ? [0.1, 0.105, 0.05] : [0.03, 0.03, 0.04], lamp && !lit ? c.map((v) => v * 0.55) : c, { plain: 1, flash: lamp ? (lit ? 0.6 : 0.05) : 0.3 }, q);
  }
  if (on[0]) { const h = pistol ? 0.07 : 0.035, l = pistol ? 0.34 : n === 7 || n === 8 ? 0.5 : 0.46, w = S.fat > 0.06 ? 0.13 : 0.11; piece(mouth + l / 2 - 0.05, h, 0, [w, w * 1.05, l], COAL, { plain: 0.75 }); piece(mouth - 0.02, h, 0, [w * 1.12, w * 1.16, 0.06], SLATE, { plain: 1 }); }
}
export function rifle(list, [x, y, z], yaw, pitch, k, tint, { mag = 0, kick = 0, flash = 0, wounds = 0, wiggle = 0 } = {}) {
  const [f, r] = [[-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], [Math.cos(yaw), 0, -Math.sin(yaw)]];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const piece = (ahead, up, tilt, size, c, more = {}) => put(list, [0, 1, 2].map((i) => [x, y, z][i] + (f[i] * ahead + u[i] * up) * k), [yaw, pitch + tilt, 0], size.map((v) => v * k), c, { flash, ...more });
  piece(0, 0, 0, [0.24, 0.32, 0.95], tint, { wounds, wiggle: 0.04 + wiggle, speed: 9 }); // the body, mouth to the front
  piece(0.68 - kick * 0.05, 0.03, 0, [0.1, 0.12, 0.66], tint); // the barrel, out of its mouth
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
const IRON = [0.17, 0.18, 0.19], TIMBER = [0.5, 0.31, 0.17];
/** A rocket: a fat cod for the warhead, mouth forward, on a thin one with four little ones for fins. on(ahead, up, side) → a place, turn: how it lies. */
function rocketOn(list, on, turn, k, { tint, skin = null, wiggle = 0.15, speed = 6, flash = 0, spin = 0, open = 0, size: [wide, long] = [1, 1] }) {
  const part = (d, size, c, more = {}, tip = 0, side = 0) => put(list, on(d), [turn[0] + side, turn[1] + tip, turn[2] + spin], size.map((v) => v * k), c, { plain: -0.96, ...more });
  put(list, on(0), [turn[0], turn[1], turn[2] + spin], [0.2 * k * wide, 0.23 * k * wide, 0.46 * k * long], tint, { skin, wiggle, speed, flash });
  part(-0.24, [0.13, 0.13, 0.16], IRON);
  part(-0.44, [0.075, 0.075, 0.42], [0.62, 0.62, 0.56]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4 + spin, r = 0.05 + open * 0.07; put(list, on(-0.62 - open * 0.02, Math.sin(a) * r * k, Math.cos(a) * r * k), [turn[0] + Math.cos(a) * open * 0.7, turn[1] + Math.sin(a) * open * 0.7, a], [0.02 * k, 0.05 * k, 0.17 * k], IRON, { plain: -0.95 }); }
}
/** The rocket launcher: a tube on the shoulder with a bell at its back and the rocket sticking out of its front, which is where the next one goes in.
 *  load: 0 to 1, how far through that we are. armed: is there one for it? */
export function launcher(list, [x, y, z], yaw, pitch, k, { load = 1, armed = true, kick = 0, wounds = 0, tint = [1, 0.42, 0.32], skin = null, size, fat = false, coat = null, weed = null } = {}) { // fat: the other one, which is thicker. coat: what its tube wears
  const up = load < 1 ? ease(load, 0.02, 0.2) * (1 - ease(load, 0.82, 1)) : 0, tip = pitch + up * 0.42, face = yaw + up * 0.3; // the front comes up and in, to be reached
  const f = [-Math.sin(face) * Math.cos(tip), Math.sin(tip), -Math.cos(face) * Math.cos(tip)], r = [Math.cos(face), 0, -Math.sin(face)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const back = kick * 0.12 + up * 0.3, on = (d, lift = 0, side = 0) => [x, y, z].map((v, i) => v + f[i] * (d * k - back * k) + u[i] * lift + r[i] * side), turn = [face, tip, 0];
  const part = (d, lift, size, c, tilt = 0, side = 0, more = {}) => put(list, on(d, lift * k, side * k), [face, tip + tilt, 0], size.map((v) => v * k), c, { plain: -0.96, ...more });
  put(list, on(0.02), turn, [(fat ? 0.23 : 0.17) * k, (fat ? 0.25 : 0.19) * k, 1.42 * k], weed ?? coat?.hue ?? (fat ? OLIVE : DRAB), { wiggle: 0.03, speed: 5, wounds, ...(coat ? { skin: coat.skin, flash: coat.flash } : {}) }); // the tube is a long thin one, mouth open to the front
  part(-0.1, 0, [0.185, 0.2, 0.5], TIMBER); for (const d of [-0.33, 0.13]) part(d, 0, [0.2, 0.21, 0.05], IRON); // wood, so as not to burn anybody
  part(-0.62, 0, [0.18, 0.18, 0.2], IRON); part(-0.76, 0, [0.26, 0.26, 0.14], DRAB); part(-0.825, 0, [0.2, 0.2, 0.05], [0.05, 0.05, 0.05]); // the bell
  part(0.58, 0, [0.18, 0.18, 0.07], IRON);
  part(0.16, -0.19, [0.08, 0.12, 0.27], TIMBER, 1.2); part(-0.2, -0.19, [0.08, 0.11, 0.24], TIMBER, 1.35); part(0.27, -0.15, [0.03, 0.03, 0.16], IRON, 0.1); // two handles and a trigger
  part(0.3, 0.14, [0.035, 0.1, 0.035], IRON); part(-0.02, 0.17, [0.07, 0.09, 0.26], IRON, 0, -0.1); part(0.12, 0.17, [0.075, 0.095, 0.03], [0.45, 0.75, 0.85], 0, -0.1, { flash: 0.1 }); // sights
  if (!armed) return;
  const come = ease(load, 0.16, 0.5), push = ease(load, 0.54, 0.78), off = 1 - come, out = (1 - push) * 0.62; // up from below, in line with it, and in, tail first
  if (load < 0.16) return;
  rocketOn(list, (d, lift = 0, side = 0) => on(0.8 + out + d + off * 0.1, lift - off * 1.0 * k, side - off * 0.45 * k), [face - off * 0.9, tip + off * 0.7, 0], k, { tint, skin, size, wiggle: load < 1 ? 0.25 : 0.04, speed: load < 1 ? 14 : 5, spin: ease(load, 0.78, 0.86) * 0.8 });
}
/** One on its way. */
export const flyingRocket = (list, at, yaw, pitch, spin, how) => { const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)]; rocketOn(list, (d, lift = 0, side = 0) => [at[0] + f[0] * d * 1.6 + r[0] * side, at[1] + f[1] * d * 1.6 + lift, at[2] + f[2] * d * 1.6 + r[2] * side], [yaw, pitch, 0], 1.6, { ...how, spin, open: 1, wiggle: 0.6, speed: 40 }); };

/** The Flash Freezer: a chest freezer of a cod, white, with a cold mouth and icicles under it. on: is it blowing? left: how much is in it, 0 to 1. */
export function freezer(list, [x, y, z], yaw, pitch, k, on, left = 1, wounds = 0) {
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], at = (d, up = 0, side = 0) => [x + (f[0] * d + r[0] * side) * k, y + (f[1] * d + up) * k, z + (f[2] * d + r[2] * side) * k];
  const part = (d, up, side, size, c, more = {}, tilt = 0, turn = 0) => put(list, at(d, up, side), [yaw + turn, pitch + tilt, 0], size.map((v) => v * k), c, { plain: 0.4, ...more });
  part(-0.05, 0, 0, [0.36, 0.34, 0.66], [0.93, 0.96, 0.98], { plain: 0, wiggle: on ? 0.12 : 0.03, speed: on ? 40 : 4, wounds });
  part(-0.08, 0.19, 0, [0.38, 0.07, 0.6], [0.75, 0.82, 0.88], { plain: -0.9 }); // the lid
  part(0.1, 0.25, 0, [0.05, 0.05, 0.22], [0.3, 0.34, 0.4], { plain: 1 }, 0, HALF); // and its handle
  part(0.42, 0.02, 0, [0.2, 0.2, 0.36], [0.35, 0.62, 0.8], { plain: 1 });
  part(0.64, 0.02, 0, [0.27, 0.27, 0.16], on ? [0.85, 1, 1] : [0.55, 0.85, 1], { plain: -0.9, flash: on ? 0.5 : 0.12 });
  for (const q of [-0.1, 0, 0.1]) part(0.56, -0.16 - Math.abs(q) * 0.3, q, [0.035, 0.035, 0.17], [0.85, 0.97, 1], { plain: 1, flash: 0.1 }, -1.5);
  for (let i = 0; i < 5; i++) part(-0.26 + i * 0.09, 0.02, -0.19, [0.02, 0.06, 0.06], i < left * 5 ? [0.35, 0.85, 1] : [0.2, 0.24, 0.28], { plain: 1, flash: i < left * 5 ? 0.3 : 0 }); // what is left in it, on the side we see
}
/** A sticky charge: two blocks of pale cod taped together, and a light that blinks slowly. */
export function charge(list, [x, y, z], yaw, time, k = 1) {
  for (const q of [-0.07, 0.07]) put(list, [x + Math.cos(yaw) * q * k, y, z - Math.sin(yaw) * q * k], [yaw, 0, 0], [0.16 * k, 0.17 * k, 0.4 * k], [0.86, 0.82, 0.68], { plain: 0.7 });
  put(list, [x, y, z], [yaw + HALF, 0, 0], [0.1 * k, 0.2 * k, 0.34 * k], [0.14, 0.15, 0.17], { plain: 1 });
  put(list, [x, y + 0.12 * k, z], [time, 0, 0], [0.06 * k, 0.06 * k, 0.07 * k], [1, 0.14, 0.1], { plain: 1, flash: time % 1 < 0.5 ? 0.8 : 0.05 });
}
/** A sticky grenade: a fat green one with spines all round it, and a light that hurries. left: seconds to go, or undefined while it is in the air. */
export function spiny(list, [x, y, z], time, left, k = 1) {
  const on = left === undefined ? 0 : Math.sin(time * (14 + 22 * Math.max(0, 1.6 - left))) > 0 ? 0.9 : 0.05;
  put(list, [x, y, z], [time * (left === undefined ? 6 : 0), 0.4, 0], [0.26 * k, 0.28 * k, 0.36 * k], [0.36, 0.62, 0.34], { plain: 0.5 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, u = Math.asin(((i + 0.5) / 9) * 2 - 1), c = Math.cos(u), o = [Math.sin(a) * c, Math.sin(u), Math.cos(a) * c]; put(list, [x + o[0] * 0.13 * k, y + o[1] * 0.13 * k, z + o[2] * 0.13 * k], [a, -u, 0], [0.03 * k, 0.03 * k, 0.17 * k], [0.84, 0.9, 0.62], { plain: 1 }); }
  put(list, [x, y + 0.15 * k, z], [time, 0, 0], [0.07 * k, 0.07 * k, 0.08 * k], [1, 0.14, 0.1], { plain: 1, flash: on });
}
const YEW = [0.56, 0.34, 0.16], STRING = [0.95, 0.93, 0.85], SHAFT = [0.95, 0.62, 0.2];
/** The codbow: a stock, a limb to each side, a string, and a bolt on top. load: 0 to 1 how far it is drawn, and there is no bolt until it is. */
export function codbow(list, [x, y, z], yaw, pitch, k, { load = 1, wounds = 0 } = {}) {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)], f = [-sy * cp, sp, -cy * cp], u = [sy * sp, cp, cy * sp], at = (r, up, d) => [x + (cy * r + u[0] * up + f[0] * d) * k, y + (u[1] * up + f[1] * d) * k, z + (-sy * r + u[2] * up + f[2] * d) * k];
  const drawn = Math.min(1, load / 0.75), back = 0.42 - 0.36 * drawn, bend = 0.1 + 0.1 * drawn;
  put(list, at(0, 0, 0), [yaw, pitch, 0], [0.13 * k, 0.17 * k, 1.15 * k], YEW, { wiggle: 0.04, speed: 5, wounds });
  put(list, at(0, -0.1, -0.4), [yaw, pitch + 0.2, 0], [0.1 * k, 0.2 * k, 0.4 * k], YEW.map((v) => v * 0.8), { plain: 0.6 });
  for (const s of [-1, 1]) {
    put(list, at(s * 0.2, 0.04, 0.48 - bend * 0.3), [yaw + s * (1.57 - bend * 2), pitch * 0.3, 0], [0.07 * k, 0.1 * k, 0.5 * k], [0.72, 0.46, 0.2], { plain: 0.5 }); // the limbs: two cod, tails out
    const end = [s * 0.42, 0.04, 0.44 - bend], mid = [0, 0.07, back], d = end.map((v, i) => v - mid[i]), l = Math.hypot(...d);
    put(list, at(...end.map((v, i) => (v + mid[i]) / 2)), [yaw - Math.atan2(d[0], d[2]), pitch * 0.5, 0], [0.014 * k, 0.014 * k, l * k], STRING, { plain: 1 });
  }
  if (load > 0.75) put(list, at(0, 0.11, 0.36 - (1 - load) * 1.2), [yaw, pitch, 0], [0.06 * k, 0.07 * k, 0.8 * k], SHAFT, { plain: 0.3, flash: 0.12 });
}
/** A bottle with a tail of cod burning in its neck. */
export function bottle(list, [x, y, z], [yaw, pitch], time, k = 1) {
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], at = (d) => [x + f[0] * d * k, y + f[1] * d * k, z + f[2] * d * k];
  put(list, at(-0.05), [yaw, pitch, 0], [0.2 * k, 0.2 * k, 0.42 * k], [0.25, 0.42, 0.2], { plain: 0.6, flash: 0.1 }); put(list, at(0.22), [yaw, pitch, 0], [0.08 * k, 0.08 * k, 0.26 * k], [0.25, 0.42, 0.2], { plain: 1 });
  for (let i = 0; i < 3; i++) put(list, at(0.38 + i * 0.06), [yaw + Math.sin(time * 6 + i) * 0.4, pitch + 0.5, 0], [0.13 * k, 0.15 * k, 0.3 * k], i % 2 ? [1, 0.82, 0.3] : [1, 0.45, 0.1], { plain: 1, flash: 0.5, wiggle: 1, speed: 14, phase: i });
}
/** A mine where it lies: a Codmore on two little legs, or a bouncing one with only its prongs out of the ground. hop: how high it has jumped. ours: ours to know about. */
export function drawMine(list, { kind, x, y, z, yaw }, { hop = 0, ours = false, time = 0, left = 2 } = {}) {
  const [s, c] = [Math.sin(yaw), Math.cos(yaw)], at = (r, u, a) => [x + r * c - a * s, y + u, z - r * s - a * c], green = [0.32, 0.38, 0.22];
  if (kind === 4) {
    for (const q of [-1, 0, 1]) put(list, at(q * 0.13, 0.27, 0.03 - Math.abs(q) * 0.05), [yaw - q * 0.35 + HALF, 0, 0], [0.09, 0.3, 0.24], green, { plain: 0.6 });
    for (const q of [-0.14, 0.14]) for (const d of [-1, 1]) put(list, at(q, 0.09, d * 0.05), [yaw, d * 0.9 + HALF, 0], [0.025, 0.03, 0.22], [0.16, 0.17, 0.14], { plain: 1 });
    if (ours) for (const q of [-0.55, 0.55]) put(list, at(q * 0.6, 0.3, 0.75), [yaw - q, 0, 0], [0.012, 0.012, 1.2], [1, 0.16, 0.1], { plain: 1, flash: 0.2 });
  } else if (kind === 7) { // a wide flat one, with a plate on it to be driven over
    for (const t of [0, HALF, HALF / 2, -HALF / 2]) put(list, [x, y + 0.07, z], [t, 0, 0], [0.5, 0.14, 0.62], green.map((v) => v * 0.9), { plain: 0.8 });
    for (const t of [0, HALF]) put(list, [x, y + 0.15, z], [t, 0, 0], [0.26, 0.07, 0.3], [0.2, 0.22, 0.16], { plain: 1 });
    if (ours) put(list, [x, y + 0.26, z], [time, 0, 0], [0.06, 0.06, 0.06], [1, 0.16, 0.1], { plain: 1, flash: 0.4 });
  } else if (kind === 8) charge(list, [x, y, z], yaw, time);
  else if (kind === 10) spiny(list, [x, y, z], time, left);
  else {
    put(list, [x, y + 0.05 + hop, z], [time * hop * 12, HALF, 0], [0.24, 0.24, 0.26], [0.3, 0.3, 0.24], { plain: 0.6 });
    for (let i = 0; i < 3; i++) put(list, [x + Math.cos(i * 2.1) * 0.05, y + 0.22 + hop, z + Math.sin(i * 2.1) * 0.05], [i * 2.1, HALF - 0.4, 0], [0.018, 0.02, 0.14], [0.5, 0.5, 0.44], { plain: 1 });
    if (ours) put(list, [x, y + 0.3 + hop, z], [time, 0, 0], [0.05, 0.05, 0.05], [1, 0.16, 0.1], { plain: 1, flash: 0.4 });
  }
}
