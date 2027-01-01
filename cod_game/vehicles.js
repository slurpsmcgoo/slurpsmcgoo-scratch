// Vehicles up close, for every way of drawing but Classic: plates, wheels, tracks and fittings, each of them a cod with its eyes shut. Drawing only.
// Further off, and in Classic, they are the simple ones in main.js and warview.js.
import { put } from './gl.js';
import { slab } from './looks.js';
import { lie } from './world.js';

const { PI } = Math, UP = PI / 2, SACK = -0.96;
const dim = (c, k) => c.map((v) => v * k), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const STEEL = [0.27, 0.29, 0.31], RUBBER = [0.1, 0.1, 0.11], LINK = [0.36, 0.37, 0.38], WOOD = [0.44, 0.31, 0.19], CANVAS = [0.56, 0.52, 0.38], SOOT = [0.12, 0.11, 0.1], LAMP = [0.97, 0.94, 0.76];
/** Something on wheels at x, y, z, facing yaw, on ground that rises sx along x and sz along z, k times as big as it is written down here.
 *  at(right, up, ahead) is a place on it, and turn(more, tip, roll) how a thing lies there. */
export function frame([x, y, z], [sx, sz], yaw, k = 1) {
  const tall = Math.hypot(sx, 1, sz), top = [-sx / tall, 1 / tall, -sz / tall], p = Math.sin(yaw), q = Math.cos(yaw), a = Math.hypot(1, q * sx - p * sz), b = Math.hypot(1, -p * sx - q * sz);
  return {
    k, yaw, slope: [sx, sz], root: [x, y, z],
    at: (r0, u0, a0) => { const [r, u, f] = [r0 * k, u0 * k, a0 * k]; return [x + (q * r) / a - (p * f) / b + top[0] * u, y + ((q * sx - p * sz) * r) / a + ((-p * sx - q * sz) * f) / b + top[1] * u, z - (p * r) / a - (q * f) / b + top[2] * u]; },
    turn: (more = 0, tip = 0, roll = 0) => { const [c, d, e] = lie(sx, sz, yaw + more); return [c, d + tip, e + roll]; },
  };
}
/** What draws a part: plate is squared off, lump is round. hurt: 0 to 1, how sooty. */
function kit(list, F, glow, hurt) {
  const dirt = (c, i) => (hurt > 0 ? blend(c, SOOT, Math.min(0.8, hurt * (0.45 + 0.5 * Math.abs(Math.sin(i * 7.7))))) : c);
  let n = 0;
  return {
    plate: (r, u, a, size, c, turn = 0, tip = 0, roll = 0, flash = 0) => slab(list, F.at(r, u, a), F.turn(turn, tip, roll), dim(size, F.k), dirt(c, n++), { flash: glow || flash }),
    lump: (r, u, a, size, c, turn = 0, tip = 0, roll = 0, flash = 0) => put(list, F.at(r, u, a), F.turn(turn, tip, roll), dim(size, F.k * 1.06), dirt(c, n++), { plain: SACK, flash: glow || flash }),
  };
}
/** A wheel on its axle. big: how wide across. gone: how far it has turned. */
function wheel({ plate, lump }, r, u, a, big, wide, gone, tyre, hub, s) {
  for (const k of [0, 1, 2, 3]) plate(r, u, a, [wide, big * 0.42, big * 0.98], tyre, 0, gone + (k * PI) / 4);
  lump(r + s * wide * 0.32, u, a, [big * 0.62, big * 0.62, wide * 0.55], hub, s * UP);
  for (const k of [0, 1, 2]) plate(r + s * wide * 0.5, u, a, [wide * 0.12, big * 0.09, big * 0.5], dim(hub, 0.7), 0, gone + (k * PI) / 3);
}
/** A pair of tracks: links all the way round, on wheels. x: how far out. half: half its length on the ground. high: how high the top run is. */
function tracks(K, { x, half, high, wide, links, wheels, big, gone, body }) {
  const { plate, lump } = K, r = high / 2, round = PI * r, all = half * 4 + round * 2;
  for (const s of [-1, 1]) {
    const g = gone[s > 0 ? 1 : 0];
    for (let i = 0; i < links; i++) {
      let a = ((((i / links) * all + g) % all) + all) % all, u, f, tip;
      if (a < half * 2) [f, u, tip] = [half - a, 0.07, PI];
      else if ((a -= half * 2) < round) [f, u, tip] = [-half - Math.sin(a / r) * r, 0.07 + r - Math.cos(a / r) * r, PI - a / r];
      else if ((a -= round) < half * 2) [f, u, tip] = [a - half, 0.07 + r * 2 - 0.05 * Math.sin((a / half / 2) * PI * 3) ** 2, 0]; // it sags between the rollers
      else { a -= half * 2; [f, u, tip] = [half + Math.sin(a / r) * r, 0.07 + r + Math.cos(a / r) * r, -a / r]; }
      plate(s * x, u, f, [wide, 0.1, (all / links) * 0.86], i % 2 ? LINK : dim(LINK, 0.72), 0, tip);
    }
    plate(s * (x - wide * 0.3), high * 0.52, 0, [wide * 0.4, high * 0.7, half * 2 + 0.2], [0.13, 0.13, 0.14]);
    for (let i = 0; i < wheels; i++) wheel(K, s * (x + 0.02), 0.1 + big / 2, -half * 0.92 + (i / (wheels - 1)) * half * 1.84, big, wide * 0.72, -g / (big / 2), RUBBER, body, s);
    for (const [e, k] of [[1, 0.9], [-1, 0.75]]) { // what drives it, in front, and what it comes back round
      lump(s * (x + 0.02), 0.07 + r, e * half, [high * k, high * k, wide * 0.7], dim(body, 0.8), s * UP);
      for (let i = 0; i < 4; i++) plate(s * (x + wide * 0.36), 0.07 + r, e * half, [0.05, 0.09, high * k * 0.95], STEEL, 0, (i * PI) / 4 - g / r);
    }
  }
}
/** The tank. T: a frame for its turret, turned the way the gun is. aim: [yaw, pitch] of the gun, and way the same as a direction. back: how far the
 *  gun has jumped back. hp: 0 to 1. */
export function fineTank(list, F, T, { aim, way, back, gone, own, glow, hp, time, still }) {
  const hurt = Math.max(0, 0.8 - hp), K = kit(list, F, glow, hurt), { plate, lump } = K, t = kit(list, T, glow, hurt), pale = blend(own, [0.9, 0.9, 0.8], 0.12), dark = dim(own, 0.62), left = (at) => hp > at; // left: things that are knocked off one by one
  tracks(K, { x: 1.18, half: 1.72, high: 0.84, wide: 0.5, links: 34, wheels: 6, big: 0.56, gone, body: dim(own, 0.8) });
  plate(0, 0.72, 0, [1.9, 0.72, 3.9], dark);
  for (const q of [-0.72, -0.24, 0.24, 0.72]) { // the front, in two slopes, and the back
    plate(q, 1.2, 1.86, [0.5, 0.16, 1.02], q % 0.48 ? pale : own, 0, -0.78);
    plate(q, 0.62, 1.94, [0.5, 0.16, 0.8], dark, 0, 0.82);
    plate(q, 1.12, -2.02, [0.5, 0.15, 0.95], own, 0, UP);
  }
  for (const a of [-1.55, -0.55, 0.45, 1.25]) for (const s of [-1, 1]) plate(s * 0.5, 1.5, a, [1, 0.12, 1.02], (a > 0) === (s > 0) ? own : dim(own, 0.94)); // the deck
  for (const s of [-1, 1]) {
    for (const a of [-1.42, 0, 1.3]) plate(s * 1.2, 1.24, a - 0.05, [0.72, 0.44, 1.4], own); // over the tracks
    plate(s * 1.22, 0.99, 0, [0.72, 0.05, 4.35], dim(own, 0.8));
    if (left(0.7)) plate(s * 1.22, 0.92, 2.3, [0.66, 0.05, 0.36], dim(own, 0.75), 0, -0.45); // mudguards
    if (left(s > 0 ? 0.3 : 0.55)) for (const a of [-1.45, -0.5, 0.45, 1.4]) plate(s * 1.46, 0.84, a, [0.05, 0.34, 0.9], dim(own, a > 0 ? 0.88 : 0.95)); // skirts
    lump(s * 0.86, 1.52, 1.62, [0.24, 0.24, 0.2], LAMP, 0, 0, 0, 0.1);
    plate(s * 0.86, 1.62, 1.55, [0.3, 0.05, 0.3], dark);
    lump(s * 0.62, 1.04, -2.2, [0.2, 0.2, 0.62], STEEL, 0, 0.35); // exhausts
    if (left(0.62)) lump(s * 1.2, 1.6, -1.5, [0.42, 0.34, 0.95], s > 0 ? CANVAS : dim(CANVAS, 0.85)); // rolled canvas
    for (let i = 0; i < 6; i++) plate(s * 1.47, 1.4, -1.8 + i * 0.7, [0.05, 0.05, 0.06], dim(own, 1.25)); // rivets
  }
  for (let i = 0; i < 7; i++) plate(0, 1.57, -1.94 + i * 0.16, [1.5, 0.06, 0.07], [0.13, 0.13, 0.14]); // what the engine breathes through
  if (left(0.45)) for (let i = 0; i < 5; i++) plate(-0.5 + i * 0.25, 1.22, 1.99, [0.2, 0.1, 0.4], LINK, 0, -0.78); // spare links on the front
  if (left(0.5)) { plate(1.32, 1.49, 0.35, [0.05, 0.05, 1.5], WOOD); plate(1.32, 1.5, 1.2, [0.18, 0.04, 0.3], STEEL); for (let i = 0; i < 6; i++) lump(-1.36, 1.5, -0.7 + i * 0.36, [0.07, 0.07, 0.42], LINK, i % 2 ? 0.1 : -0.1); } // a shovel, and a cable
  lump(-0.5, 1.58, 1.12, [0.5, 0.16, 0.55], dark); // where whoever drives looks out
  plate(-0.5, 1.64, 1.36, [0.34, 0.1, 0.08], [0.2, 0.3, 0.34]);
  // the turret
  t.lump(0, 1.98, -0.1, [1.95, 0.86, 2.05], dim(own, 1.04));
  for (const s of [-1, 1]) {
    t.plate(s * 0.82, 1.98, -0.1, [0.18, 0.56, 1.5], own, s * -0.12); t.plate(s * 0.5, 2, 0.86, [0.62, 0.56, 0.2], pale, s * 0.5);
    put(list, T.at(s * 0.95, 2.02, -0.25), T.turn(0, 0, 0), [0.07, 0.3, 0.72].map((v) => v * F.k), blend(own, [1, 1, 0.9], 0.75), { flash: glow, phase: 1 }); // its badge: one of us, wide awake
    for (let i = 0; i < 3; i++) t.lump(s * 0.93, 2.22, 0.5 - i * 0.14, [0.09, 0.09, 0.24], STEEL, s * -0.7, 0.6); // smoke pots
  }
  t.plate(0, 2.02, -1.2, [1.35, 0.46, 0.7], dim(own, 0.9));
  if (left(0.58)) { t.lump(-0.36, 2.06, -1.62, [0.5, 0.3, 0.34], CANVAS, UP); t.plate(0.38, 2.04, -1.6, [0.34, 0.44, 0.16], dim(own, 0.7)); } // bags and a can
  t.plate(0, 2.3, -0.2, [1.25, 0.1, 1.5], dim(own, 0.96));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; t.plate(0.36 + Math.cos(a) * 0.33, 2.4, -0.35 + Math.sin(a) * 0.33, [0.1, 0.2, 0.25], i % 3 ? own : [0.22, 0.3, 0.34], -a); }
  t.lump(0.36, 2.52, -0.35, [0.58, 0.1, 0.58], dark);
  t.lump(-0.42, 2.37, 0, [0.44, 0.1, 0.5], dark);
  const lean = still ? 0 : Math.sin(time * 5) * 0.05;
  t.plate(-0.66, 2.95, -0.8, [0.025, 0.025, 1.3], [0.1, 0.1, 0.1], 0, UP + lean); // an aerial
  const from = F.at(0, 1.92, 0), on = (d) => from.map((v, i) => v + way[i] * (d - back * Math.min(1, d)) * F.k), gun = (d, size, c, round = true) => put(list, on(d), [aim[0], aim[1], 0], size.map((v) => v * F.k), hurt > 0 ? blend(c, SOOT, hurt * 0.4) : c, { plain: round ? SACK : -0.97, flash: glow });
  gun(0.98, [0.8, 0.56, 0.42], dim(own, 0.86)); gun(1.16, [0.42, 0.4, 0.4], dark);
  gun(1.55, [0.3, 0.3, 0.9], dim(own, 0.8)); gun(2.5, [0.21, 0.21, 1.9], STEEL); gun(2.15, [0.27, 0.27, 0.34], dark);
  gun(3.5, [0.34, 0.34, 0.26], [0.2, 0.21, 0.22], false); gun(3.8, [0.32, 0.32, 0.2], [0.17, 0.18, 0.19], false); gun(3.63, [0.2, 0.2, 0.3], RUBBER);
}
/** The others that drive: a half-track, or an armoured car with a gun on top (aim, way, back as for a tank). gone: how far it has gone. riders: is
 *  anybody in it? */
export function fineTruck(list, F, kind, { aim, way, back, gone, own, glow, hp, riders, driver, colour, time }) {
  const hurt = Math.max(0, 0.8 - hp), K = kit(list, F, glow, hurt), { plate, lump } = K, dark = dim(own, 0.62), left = (at) => hp > at;
  if (kind === 'track') {
    tracks(K, { x: 1.02, half: 0.98, high: 0.72, wide: 0.42, links: 24, wheels: 4, big: 0.44, gone: [gone, gone], body: dim(own, 0.8) }, 0);
  }
  const wheelman = (r, u, a) => { if (driver) put(list, F.at(r, u + Math.sin(time * 3) * 0.02, a), [F.yaw, 0.1, 0], [0.44, 0.58, 1.1], colour, { wiggle: 0.25, speed: 6, flash: glow }); };
  if (kind === 'codvee') { // wide and low: a bonnet, a slanting windscreen, four windows with nothing in them, and a flat back with a rack over it
    for (const s of [-1, 1]) {
      for (const a of [1.38, -1.32]) { wheel(K, s * 0.98, 0.46, a, 0.92, 0.34, -gone / 0.46, RUBBER, dim(own, 0.85), s); plate(s * 0.98, 1.02, a, [0.42, 0.08, 1.1], dim(own, 0.8)); }
      plate(s * 0.9, 0.86, 0.02, [0.1, 0.42, 1.62], own); plate(s * 0.96, 0.52, 0.02, [0.22, 0.08, 1.55], dark); // doors, and a step
      for (const a of [-0.34]) plate(s * 0.9, 1.4, a, [0.1, 0.72, 0.16], own); // between the windows
      plate(s * 0.88, 1.36, 0.78, [0.1, 0.86, 0.13], own, 0, 0.55); plate(s * 0.9, 1.4, -1.5, [0.1, 0.72, 0.14], own);
      plate(s * 0.9, 1.72, -0.35, [0.14, 0.1, 2.35], dim(own, 0.9)); // the edge of the roof
      plate(s * 0.9, 0.9, -1.5, [0.1, 0.5, 0.5], own);
      lump(s * 0.62, 0.98, 2.12, [0.24, 0.24, 0.16], LAMP, 0, 0, 0, 0.1); lump(s * 0.8, 0.98, -2.14, [0.14, 0.14, 0.1], [0.8, 0.2, 0.15], 0, 0, 0, 0.1);
      if (left(0.6)) lump(s * 0.98, 1.28, 0.95, [0.1, 0.22, 0.16], STEEL); // mirrors
      for (let i = 0; i < 4; i++) plate(s * 0.96, 1.0, -0.6 + i * 0.4, [0.04, 0.05, 0.05], dim(own, 1.3));
      for (const q of [0.24, 0.66]) { plate(s * q, 1.1, 1.52, [0.44, 0.14, 1.22], q > 0.5 ? own : dim(own, 1.06), 0, -0.05); plate(s * q, 1.76, -0.35, [0.44, 0.1, 2.3], dim(own, q > 0.5 ? 0.95 : 1)); plate(s * q, 1.0, -1.82, [0.44, 0.1, 0.62], dim(own, 0.92)); }
      plate(s * 0.45, 1.38, 0.86, [0.82, 0.07, 0.62], [0.36, 0.5, 0.56], 0, 0.98, 0, 0.05); // glass
      plate(s * 0.44, 0.84, -2.12, [0.86, 0.1, 0.62], own, 0, UP);
      lump(s * 0.42, 1.0, 0.1, [0.34, 0.6, 0.2], dim(CANVAS, 0.7)); lump(s * 0.42, 1.0, -1.15, [0.34, 0.6, 0.2], dim(CANVAS, 0.7)); // seats
    }
    plate(0, 0.62, 0, [1.55, 0.2, 4.1], dark); plate(0, 0.86, 2.1, [1.5, 0.44, 0.1], dark); for (let i = -4; i <= 4; i++) plate(i * 0.13, 0.88, 2.17, [0.06, 0.34, 0.05], STEEL); plate(0, 0.6, 2.24, [1.8, 0.16, 0.14], STEEL);
    if (left(0.5)) wheel(K, 0, 1.05, -2.28, 0.8, 0.22, 0, RUBBER, own, 1);
    if (left(0.4)) { plate(0.78, 2.3, -1.3, [0.025, 0.025, 1.1], [0.1, 0.1, 0.1], 0, UP + Math.sin(time * 5) * 0.06); lump(-0.4, 1.92, -1.1, [0.4, 0.3, 0.8], CANVAS); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; plate(Math.cos(a) * 0.4, 1.86, 0.2 + Math.sin(a) * 0.4, [0.07, 0.07, 0.34], STEEL, -a); } plate(0, 2.0, 0.35, [0.09, 0.09, 0.4], STEEL, 0, UP);
    lump(-0.42, 1.22, 0.58, [0.32, 0.32, 0.05], RUBBER, 0, 0.5); wheelman(-0.42, 1.28, 0.1);
    return;
  }
  if (kind === 'car') {
    for (const s of [-1, 1]) for (const a of [1.35, -0.95]) wheel(K, s * 0.98, 0.43, a, 0.86, 0.32, -gone / 0.43, RUBBER, dim(own, 0.85), s);
    plate(0, 0.72, 0, [1.4, 0.5, 3.8], dark);
    for (const s of [-1, 1]) {
      for (const a of [-1.15, 0, 1.0]) { plate(s * 0.8, 1.05, a, [0.16, 0.6, 1.16], own, 0, 0, s * 0.16); plate(s * 0.72, 1.44, a * 0.92, [0.3, 0.12, 1.08], dim(own, 0.95), 0, 0, s * -0.5); }
      for (const a of [1.35, -0.95]) plate(s * 0.99, 0.95, a, [0.4, 0.08, 1.06], dim(own, 0.8)); // mudguards
      plate(s * 0.9, 1.05, 0.2, [0.06, 0.52, 0.62], dim(own, 0.86)); lump(s * 0.95, 1.12, 0.02, [0.05, 0.05, 0.16], STEEL); // doors
      if (left(0.6)) { plate(s * 1.0, 0.86, 0.2, [0.26, 0.26, 0.6], dim(CANVAS, 0.9)); lump(s * 0.62, 1.62, -1.35, [0.34, 0.28, 0.7], CANVAS); }
      lump(s * 0.6, 1.02, 2.0, [0.22, 0.22, 0.18], LAMP, 0, 0, 0, 0.1);
      for (let i = 0; i < 5; i++) plate(s * 0.86, 1.32, -1.4 + i * 0.66, [0.04, 0.05, 0.05], dim(own, 1.25));
    }
    for (const q of [-0.36, 0.36]) { plate(q, 1.2, 1.7, [0.74, 0.14, 0.86], own, 0, -0.62); plate(q, 0.78, 1.96, [0.74, 0.14, 0.5], dark, 0, 0.9); plate(q, 1.48, -0.1, [0.74, 0.12, 2.6], dim(own, 0.94)); plate(q, 1.08, -1.92, [0.74, 0.14, 0.8], own, 0, UP - 0.2); }
    for (const q of [-0.3, 0.3]) plate(q, 1.36, 1.52, [0.32, 0.12, 0.1], [0.2, 0.3, 0.34]); // slits to look through
    for (let i = 0; i < 5; i++) plate(0, 1.56, -1.6 + i * 0.15, [0.9, 0.05, 0.07], [0.13, 0.13, 0.14]);
    lump(0.7, 0.7, -2.0, [0.16, 0.16, 0.7], STEEL, 0, 0.2);
    if (left(0.5)) wheel(K, 0, 1.12, -2.06, 0.66, 0.2, 0, RUBBER, own, 1);
    const T = frame(F.root, F.slope, aim[0], F.k), t = kit(list, T, glow, hurt);
    t.lump(0, 1.78, -0.05, [1.36, 0.62, 1.4], dim(own, 1.05));
    for (const s of [-1, 1]) t.plate(s * 0.55, 1.78, -0.05, [0.14, 0.42, 1.05], own, s * -0.1);
    t.lump(0.2, 2.1, -0.2, [0.5, 0.1, 0.54], dark); t.plate(0, 1.8, -0.72, [0.8, 0.34, 0.3], dim(own, 0.85)); t.plate(-0.45, 2.5, -0.5, [0.025, 0.025, 0.95], [0.1, 0.1, 0.1], 0, UP + Math.sin(time * 5) * 0.05);
    const from = F.at(0, 1.78, 0), gun = (d, size, c) => put(list, from.map((v, i) => v + way[i] * (d - back) * F.k), [aim[0], aim[1], 0], size, c, { plain: SACK, flash: glow });
    gun(0.72, [0.5, 0.4, 0.34], dim(own, 0.8)); gun(1.5, [0.14, 0.14, 1.5], STEEL); gun(1.1, [0.2, 0.2, 0.6], dark); gun(2.25, [0.2, 0.2, 0.2], [0.17, 0.18, 0.19]);
    return;
  }
  for (const s of [-1, 1]) {
    wheel(K, s * 1.0, 0.44, 1.78, 0.88, 0.3, -gone / 0.44, RUBBER, dim(own, 0.85), s);
    plate(s * 1.0, 0.98, 1.72, [0.42, 0.07, 1.0], dim(own, 0.8)); plate(s * 1.0, 0.86, 2.24, [0.42, 0.07, 0.4], dim(own, 0.8), 0, -0.95); plate(s * 1.0, 0.74, 0.98, [0.42, 0.07, 0.7], dim(own, 0.8), 0, 0.7); // mudguards, and a step
    lump(s * 0.62, 1.32, 2.3, [0.25, 0.25, 0.2], LAMP, 0, 0, 0, 0.1);
    plate(s * 0.57, 1.02, 1.6, [0.1, 0.56, 1.7], own); for (let i = 0; i < 4; i++) plate(s * 0.63, 1.04, 1.2 + i * 0.22, [0.04, 0.34, 0.05], dark); // the side of the bonnet
    plate(s * 1.02, 1.12, 0.35, [0.09, 0.76, 0.98], own); plate(s * 1.05, 1.62, 0.42, [0.07, 0.34, 0.78], dim(own, 0.86)); lump(s * 1.1, 1.2, 0.05, [0.05, 0.05, 0.2], STEEL); // doors, with a flap up
    plate(s * 0.48, 1.68, 0.86, [0.88, 0.36, 0.08], dim(own, 0.92), 0, -0.25); plate(s * 0.48, 1.72, 0.92, [0.44, 0.1, 0.06], [0.2, 0.3, 0.34], 0, -0.25); // armour over the windscreen
    for (const [u, k] of [[1.05, 0.92], [1.5, 1]]) for (const a of [-0.65, -1.6]) plate(s * 1.14, u, a - 0.05, [0.1, 0.46, 0.98], dim(own, k * (a < -1 ? 0.95 : 1))); // high sides
    plate(s * 1.14, 1.76, -1.15, [0.16, 0.08, 1.98], dark);
    for (let i = 0; i < 6; i++) plate(s * 1.2, 1.28, -0.35 - i * 0.33, [0.04, 0.05, 0.05], dim(own, 1.3));
    if (left(0.6)) { plate(s * 1.27, 1.28, -0.75, [0.16, 0.42, 0.34], dim(own, 0.7)); lump(s * 1.28, 1.3, -1.55, [0.26, 0.34, 0.8], s > 0 ? CANVAS : dim(CANVAS, 0.85)); } // cans and bedrolls
    plate(s * 0.72, 1.04, -1.15, [0.42, 0.1, 1.9], WOOD); // benches
    plate(s * 0.55, 1.3, -2.18, [1.04, 0.09, 0.86], dim(own, 0.92), 0, UP);
  }
  plate(0, 1.32, 1.58, [1.16, 0.1, 1.7], own, 0, -0.05); plate(0, 1.38, 1.58, [0.06, 0.06, 1.6], dark, 0, -0.05); // the bonnet
  for (let i = -3; i <= 3; i++) plate(i * 0.15, 1.02, 2.42, [0.09, 0.07, 0.6], dark, 0, UP); // slats
  for (const u of [0.56, 0.7]) plate(0, u, 2.62, [0.14, 0.12, 2.1], dark, UP); lump(0, 0.72, 2.7, [0.26, 0.28, 1.2], STEEL, UP); // a bumper, and a drum of cable
  plate(0, 0.84, -0.6, [1.9, 0.12, 3.2], dark); plate(0, 1.2, 0.2, [1.7, 0.5, 0.16], WOOD);
  if (left(0.45)) { plate(0.55, 1.28, -2.28, [0.05, 0.05, 1], WOOD, UP); lump(-0.5, 1.3, -2.32, [0.5, 0.5, 0.2], RUBBER); }
  for (const s of [-1, 1]) lump(s * 0.36, 1.36, 0.28, [0.3, 0.5, 0.2], dim(CANVAS, 0.7)); // seats
  lump(-0.36, 1.5, 0.62, [0.34, 0.34, 0.05], RUBBER, 0, 0.5); // the steering wheel
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; plate(Math.cos(a) * 0.4, 1.98, 0.35 + Math.sin(a) * 0.4, [0.07, 0.07, 0.34], STEEL, -a); } // the ring its gun goes round on
  plate(0, 2.12, 0.35, [0.09, 0.09, 0.4], STEEL, 0, UP); plate(0, 1.98, 0.35, [0.82, 0.05, 0.08], STEEL); // what it stands on
  wheelman(-0.36, 1.62, 0.25);
  if (riders) for (const s of [-1, 1]) for (const a of [-0.75, -1.65]) put(list, F.at(s * 0.62, 1.55 + Math.sin(time * 3 + a * 4 + s) * 0.03, a), [F.yaw - s * UP * 0.85, 0.15, 0], [0.42, 0.55, 1.05], colour, { wiggle: 0.25, speed: 6, phase: a + s, flash: glow });
}
/** The anti-tank gun: a shield in two layers, spokes, what takes up the kick, and two legs with spades. */
export function fineGun(list, F, { aim, way, back, own, glow, hp }) {
  const { plate, lump } = kit(list, F, glow, Math.max(0, 0.8 - hp)), K = { plate, lump }, dark = dim(own, 0.62);
  for (const s of [-1, 1]) {
    wheel(K, s * 0.95, 0.42, -0.1, 0.84, 0.2, s, RUBBER, dim(own, 0.8), s);
    plate(s * 0.48, 0.3, -1.45, [0.14, 0.16, 2.1], dim(own, 0.8), s * 0.28, 0.1); plate(s * 0.76, 0.14, -2.4, [0.5, 0.34, 0.1], STEEL, s * 0.28);
    for (const [q, h, u] of [[0.3, 0.95, 0.88], [0.66, 0.8, 0.82]]) plate(s * q, u, 0.36, [0.38, 0.07, h], q > 0.5 ? dim(own, 0.92) : own, 0, UP * 0.9);
    plate(s * 0.68, 1.26, 0.27, [0.34, 0.07, 0.24], own, 0, UP * 0.7); plate(s * 0.48, 0.32, 0.4, [0.8, 0.05, 0.3], dim(own, 0.85), 0, UP * 0.95);
    for (let i = 0; i < 4; i++) plate(s * 0.82, 0.5 + i * 0.22, 0.41, [0.05, 0.05, 0.05], dim(own, 1.3));
  }
  plate(0, 0.42, -0.1, [1.8, 0.14, 0.16], STEEL); plate(0, 0.72, -0.1, [0.4, 0.5, 0.5], dark);
  const from = F.at(0, 1.08, 0), part = (d, size, c, up = 0, kick = back) => put(list, from.map((v, i) => v + way[i] * (d - kick) + (i === 1 ? up : 0)), [aim[0], aim[1], 0], size, c, { plain: SACK, flash: glow });
  part(1.35, [0.16, 0.16, 2.3], STEEL); part(0.55, [0.24, 0.24, 0.9], dim(own, 0.8)); part(2.55, [0.28, 0.24, 0.26], [0.17, 0.18, 0.19]); part(2.74, [0.24, 0.2, 0.16], [0.14, 0.15, 0.16]);
  part(-0.3, [0.34, 0.36, 0.44], dark); part(0.5, [0.14, 0.12, 1.3], dark, -0.18, 0); part(-0.1, [0.08, 0.08, 0.3], RUBBER, 0.22, 0);
  lump(0.62, 0.2, -1.2, [0.42, 0.3, 0.8], WOOD); for (let i = 0; i < 3; i++) lump(0.5 + i * 0.12, 0.38, -1.2, [0.1, 0.1, 0.6], [0.86, 0.66, 0.26]); // its shells
}
/** The copter. F: where it is, without a slope; its lean is put on each part. blades: how far round they are. */
export function fineCopter(list, glassy, F, lean, { own, blades, calm, black = false }) {
  const c = Math.cos(lean), s = Math.sin(lean), at = (r, u, a) => F.at(r * c - u * s, r * s + u * c, a), turn = (t = 0, tip = 0, roll = 0) => { const side = Math.cos(t); return [F.yaw + t, tip - Math.sin(t) * lean, roll + side * lean]; };
  const part = (r, u, a, size, col, t, tip, roll, more) => slab(list, at(r, u, a), turn(t, tip, roll), size, col, more), lump = (r, u, a, size, col, t, tip, roll) => put(list, at(r, u, a), turn(t, tip, roll), size, col, { plain: SACK }), dark = dim(own, 0.55), pale = dim(own, 1.12);
  lump(0, -0.1, 0.1, [1.95, 1.9, 3.3], own); lump(0, -0.5, 1.7, [1.5, 0.9, 1.4], dim(own, 0.92)); part(0, -0.92, 0, [1.5, 0.2, 3.2], dark);
  for (const [t, x] of [[0.2, 0.42], [-0.2, -0.42]]) { put(glassy, at(x, 0.3, 1.72), turn(t, -0.62), [0.78, 0.08, 1.15], [0.4, 0.62, 0.72], { plain: -0.97, flash: 0.08 }); part(x * 1.98, 0.3, 1.62, [0.07, 0.07, 1.1], dark, 0, -0.62); }
  part(0, 0.32, 1.76, [0.07, 0.08, 1.15], dark, 0, -0.62);
  for (const q of [-1, 1]) {
    for (const a of [-0.55, 0.45]) { part(q * 0.97, -0.05, a, [0.08, 1.15, 0.9], a > 0 ? pale : own); put(glassy, at(q * 1.03, 0.22, a), turn(), [0.05, 0.42, 0.6], [0.4, 0.62, 0.72], { plain: -0.97, flash: 0.08 }); part(q * 1.03, -0.22, a - 0.28, [0.05, 0.05, 0.18], black ? dark : [0.8, 0.8, 0.8]); }
    part(q * 0.85, -1.42, 0.15, [0.14, 0.12, 3.3], STEEL); part(q * 0.85, -1.3, 1.9, [0.14, 0.12, 0.5], STEEL, 0, 0.6);
    for (const a of [-0.7, 0.9]) part(q * 0.7, -1.12, a, [0.1, 0.1, 0.62], STEEL, 0, UP + 0.02, q * 0.3); // struts
    lump(q * 0.5, 1.0, -0.5, [0.55, 0.5, 1.5], dim(own, 0.86)); lump(q * 0.5, 1.0, -1.3, [0.36, 0.36, 0.4], [0.12, 0.12, 0.13]); // engines
    part(q * 0.85, 0.2, -4.1, [1.1, 0.07, 0.5], own);
    if (!black) put(list, at(q * 1.06, -0.5, -0.1), turn(), [0.06, 0.34, 0.95], blend(own, [1, 1, 0.92], 0.8)); // its badge, wide awake. The black one has none
    for (let i = 0; i < 5; i++) part(q * 1.02, 0.6, -0.9 + i * 0.45, [0.04, 0.05, 0.05], dim(own, 1.3));
  }
  for (const [a, w] of [[-1.9, 0.95], [-2.8, 0.7], [-3.7, 0.52]]) lump(0, 0.22 + (-a - 1.9) * 0.08, a, [w * 0.72, w * 0.85, 1.25], a < -3 ? dim(own, 0.85) : own);
  part(0, 0.42, -3.35, [0.36, 0.16, 0.24], black ? dark : [0.95, 0.76, 0.3], UP); part(0, 0.95, -4.45, [0.1, 0.5, 1.2], own, 0, -0.95); part(0, -0.02, -4.35, [0.08, 0.4, 0.6], dark, 0, 0.7);
  lump(0, 1.28, -0.1, [0.42, 0.7, 0.5], dark); lump(0, 1.72, -0.1, [0.5, 0.2, 0.5], STEEL);
  const hub = at(0, 1.86, -0.1);
  for (let i = 0; i < 4; i++) { const a = blades + i * UP; for (const [d, l] of [[1.15, 1.9], [2.95, 1.9]]) slab(list, [hub[0] - Math.sin(a) * d, hub[1], hub[2] - Math.cos(a) * d], [a, 0.03, 0], [0.34, 0.06, l], d > 2 ? [0.2, 0.2, 0.22] : [0.28, 0.28, 0.3]); slab(list, [hub[0] - Math.sin(a) * 3.95, hub[1], hub[2] - Math.cos(a) * 3.95], [a, 0.03, 0], [0.34, 0.06, 0.24], [0.95, 0.76, 0.3]); }
  for (let i = 0; i < 3; i++) part(0.2, 1.1, -4.75, [0.05, 0.13, 1.3], [0.2, 0.2, 0.22], 0, blades * 1.4 + (i * PI) / 3);
  if (!calm) lump(0, -1.0, 0.9, [0.14, 0.14, 0.14], [1, 0.25, 0.2]);
}
/** A landing craft: planked sides with ribs, a cabin, and a ramp on chains. The same shape as `drawCraft` in warview.js. roll: how it rocks. */
export function fineCraft(list, c, [w, l], roll, time) {
  const at = (x, y, z) => [c.x + x, c.y + y + x * roll, c.z + z], P = (x, y, z, size, col, t = 0, tip = 0, r = 0) => slab(list, at(x, y, z), [PI + t, tip, r], size, col), grey = [0.45, 0.49, 0.5], dark = [0.28, 0.31, 0.32], n = Math.round(w / 0.32);
  for (let i = 0; i < n; i++) P(-w + ((i + 0.5) / n) * w * 2, 0.1, -0.2, [(w * 2) / n, 0.16, l * 2], i % 2 ? WOOD : dim(WOOD, 0.85)); // a wooden floor
  for (const s of [-1, 1]) {
    for (const [u, k] of [[0.35, 0.8], [0.8, 1], [1.25, 1.05], [1.7, 0.95]]) for (const e of [-0.5, 0.5]) P(s * w, u, e * l - 0.2, [0.12, 0.44, l * 1.0], dim(grey, k * (e > 0 ? 1 : 0.95)));
    for (let i = 0; i < 6; i++) P(s * (w - 0.1), 1, -l + 0.4 + i * ((l * 2 - 0.9) / 5), [0.12, 0.1, 1.8], dark, 0, UP); // ribs
    P(s * w, 1.97, -0.2, [0.24, 0.12, l * 2.02], dark); P(s * (w + 0.08), 0.62, -0.2, [0.12, 0.14, l * 2], [0.32, 0.25, 0.17]);
    for (let i = 0; i < 4; i++) put(list, at(s * (w + 0.12), 0.95, -l * 0.6 + i * l * 0.42), [UP, 0, 0], [0.42, 0.42, 0.18], RUBBER, { plain: SACK }); // old tyres
    const reach = Math.cos(c.ramp * 1.75 - UP + 0) * 0, tipY = 0.25 + Math.sin(UP - c.ramp * 1.75) * 2.1, tipZ = l - 0.1 + Math.cos(UP - c.ramp * 1.75) * 2.1, a = at(s * (w - 0.06), 1.9, l - 0.5 + reach), b = at(s * (w - 0.1), tipY, tipZ), d = b.map((v, i) => v - a[i]), len = Math.hypot(...d);
    for (let i = 0; i < 5; i++) put(list, a.map((v, k) => v + d[k] * ((i + 0.5) / 5)), [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / len), i % 2 ? UP : 0], [0.05, 0.09, (len / 5) * 1.1], dark, { plain: SACK }); // chains
  }
  for (const u of [0.35, 0.8, 1.25, 1.7]) P(0, u, -l, [0.14, 0.44, w * 2.05], grey, UP);
  P(0, 1.1, -l + 0.75, [1.15, 1.3, 1.1], dim(grey, 0.9)); P(0, 1.82, -l + 0.75, [1.3, 0.1, 1.25], dark); P(0, 1.5, -l + 1.32, [0.8, 0.24, 0.06], [0.2, 0.3, 0.34]); put(list, at(0.75, 1.5, -l + 0.4), [0, UP, 0], [0.2, 0.2, 1.1], dark, { plain: SACK });
  const tip = UP - c.ramp * 1.75, reach = 1.05, m = Math.round((w * 2) / 0.42);
  for (let i = 0; i < m; i++) P(-w + ((i + 0.5) / m) * w * 2, 0.25 + Math.sin(tip) * reach, l - 0.1 + Math.cos(tip) * reach, [(w * 2) / m, 0.12, 2.15], i % 2 ? grey : dim(grey, 0.92), 0, tip);
  for (const q of [0.3, 0.9, 1.5, 2.05]) P(0, 0.25 + Math.sin(tip) * q + 0.08, l - 0.1 + Math.cos(tip) * q - 0.08, [0.08, 0.08, w * 1.9], dark, UP); // bars to keep a footing
  put(list, at(w * 0.55, 1.5, l + 0.02 + Math.cos(tip) * 0.2), [PI, 0, 0], [0.05, 0.05, 0.05], dark, { plain: SACK });
}
/** A field gun of 1815, on two big wheels and a trail. hot: 0 to 1, how lately it fired. */
export function fieldGun(list, F, { hot = 0, glow = 0 }) {
  const { plate, lump } = kit(list, F, glow, 0), bronze = [0.62, 0.47, 0.22], back = hot * 0.5, green = [0.3, 0.36, 0.3];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; plate(s * 0.72, 0.6 + Math.sin(a) * 0.54, Math.cos(a) * 0.54 - back, [0.12, 0.11, 0.32], WOOD, 0, a + UP); }
    for (let i = 0; i < 6; i++) plate(s * 0.72, 0.6, -back, [0.06, 0.07, 1.0], dim(WOOD, 0.8), 0, (i * PI) / 6);
    lump(s * 0.74, 0.6, -back, [0.2, 0.2, 0.26], STEEL, UP);
    plate(s * 0.26, 0.5, -0.75 - back, [0.12, 0.22, 1.7], green, 0, 0.32);
  }
  plate(0, 0.6, -back, [1.5, 0.12, 0.14], STEEL); plate(0, 0.24, -1.55 - back, [0.5, 0.14, 0.2], STEEL);
  lump(0, 0.92, -0.35 - back, [0.42, 0.42, 0.7], bronze, 0, 0.12); lump(0, 1.0, 0.4 - back, [0.34, 0.34, 1.3], bronze, 0, 0.12); lump(0, 1.07, 1.0 - back, [0.4, 0.4, 0.18], dim(bronze, 0.85), 0, 0.12); lump(0, 0.88, -0.75 - back, [0.16, 0.16, 0.16], bronze);
  for (let i = 0; i < 6; i++) lump(1.15 + (i % 3) * 0.24 - (i > 2 ? 0.12 : 0), i > 2 ? 0.32 : 0.12, -0.6, [0.23, 0.23, 0.23], [0.13, 0.13, 0.14]); // its balls
  plate(-1.15, 0.3, -0.7, [0.5, 0.5, 0.7], WOOD); if (hot > 0) lump(0, 1.15, 1.5, [0.9 * hot, 0.9 * hot, 1.3 * hot], [1, 0.7, 0.3], 0, 0, 0, 0.5);
}
