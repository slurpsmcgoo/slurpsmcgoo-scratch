import { course } from './course.js';
import { layRoad } from './roed.js';
// The arenas: square, `size` metres from the middle to a wall. Boxes are centre, half sizes and height; a jump
// clears 1.2 m, so stacks that rise in steps of 1.1 can be climbed. Bots stay on the ground.
const box = (x, z, w, d, h) => ({ x, z, w, d, h });
/** A box and its twin on the opposite side, so no corner is luckier than another. */
const pair = (x, z, w, d, h) => [box(x, z, w, d, h), box(-x, -z, w, d, h)];
/** The same for things to pick up. */
const twins = (kind, x, z, ...y) => [[kind, x, z, ...y], [kind, -x, -z, ...y]];
/** 1 out in the arena, easing to 0 at the walls over `width` metres. */
const shore = (x, z, size = 22, width = 6) => { const t = Math.max(0, Math.min(1, (size - 1.5 - Math.max(Math.abs(x), Math.abs(z))) / width)); return t * t * (3 - 2 * t); };
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** A hill and its twin on the opposite side: height h, r across. */
const twinHills = (x, z, a, b, h, r) => h * (Math.exp(-((x - a) ** 2 + (z - b) ** 2) / r ** 2) + Math.exp(-((x + a) ** 2 + (z + b) ** 2) / r ** 2));
/** Distance from a line between two points. */
const fromLine = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
// The Trenches: one side's lines; the other side's are the same, turned round.
const DUG = [[-23, 8, -14, 6], [-14, 6, -7, 9], [-7, 9, 0, 6.5], [0, 6.5, 8, 9], [8, 9, 15, 6], [15, 6, 23, 8], [-7, 9, -9, 20], [-9, 20, -16, 21], [15, 6, 14, 18], [14, 18, 8, 21.5], [0, 6.5, 0, 0]];
const CRATERS = [[-4, 2.4, 3], [5, -1.8, 4], [-13, 1.2, 4.5], [13, 2, 3], [20, -2.5, 4], [-20, 12.5, 3], [20, 12.5, 3.5]];

export const MAPS = [
  {
    id: 'flats', name: 'The Flats',
    boxes: [
      box(0, 0, 2.6, 2.6, 2.6), ...pair(-9, -6, 3.2, 0.7, 1.9), ...pair(7, -9, 0.7, 3.2, 1.9),
      ...pair(-15, 3, 1.3, 1.3, 1.1), ...pair(2, 14.5, 1.3, 1.3, 1.1), ...pair(-15.5, -14.5, 1.6, 0.7, 2.2),
    ],
    kegs: [[-2, 3.5], [2, -3.5], [7, 4], [-7, -4], [1, 12], [-1, -12]],
    golds: [[-12, 14], [12, -14], [-13, -2], [13, 2]],
    picks: [...twins('snipe', 10.5, -17.5), ...twins('saw', 10.5, -2.5), ...twins('smg', 9.5, 20.5), ...twins('mini', -11, 7), ...twins('plate', -18, -10), ...twins('zap', -4, 12), ...twins('shell', -9, -12), ...twins('rail', 0, 6), ...twins('rocket', -18, 9), ...twins('armor', 5, -3)],
    floor: [0.93, 0.8, 0.55], wall: [0.36, 0.56, 0.72], crates: [[0.86, 0.52, 0.3], [0.45, 0.64, 0.5], [0.8, 0.66, 0.36], [0.58, 0.5, 0.72]],
  },
  {
    id: 'club', name: 'Club Cod', night: true, // a dance floor round the DJ, who has the box in the middle
    boxes: [
      box(0, 0, 3, 3, 2.4), ...pair(-8.5, -8.5, 1.1, 1.1, 3), ...pair(8.5, -8.5, 1.1, 1.1, 3), // speakers
      ...pair(-15, 0, 0.7, 4, 1.7), ...pair(0, 13.5, 4, 0.8, 1.7), ...pair(15.5, 14.5, 2.2, 2.2, 1.1), ...pair(-15.5, 14.5, 1.5, 1.5, 1.1), ...pair(-7, 17.5, 0.7, 1.6, 2),
    ],
    kegs: [[-10, 5], [10, -5], [6, 12], [-6, -12]],
    golds: [[0, 17.5], [0, -17.5], [-18.5, 0], [18.5, 0]],
    picks: [...twins('snipe', 17.5, -4.5), ...twins('saw', -7.5, -4.5), ...twins('smg', -9.5, 21.5), ...twins('mini', -11, 11), ...twins('plate', -18, -9), ...twins('zap', 5, 8), ...twins('shell', -5, 8), ...twins('rail', 0, 6), ...twins('rocket', -18, 9), ...twins('armor', 11, -2)],
    floor: [0.72, 0.7, 0.82], wall: [0.4, 0.34, 0.62], crates: [[0.3, 0.28, 0.4], [0.62, 0.36, 0.7], [0.36, 0.56, 0.78], [0.8, 0.44, 0.6]],
  },
  {
    id: 'trawler', name: 'The Trawler', // a deck: long holds, a wheelhouse, climbable cargo
    boxes: [
      box(0, -12, 4, 2.1, 3.2), box(-6, -1, 1.2, 5, 2.2), box(6, -1, 1.2, 5, 2.2), box(0, 3, 2.4, 1.6, 1.1),
      ...pair(-14, 7.8, 2.4, 1.5, 1.1), ...pair(-14, 11, 2.4, 1.5, 2.2), ...pair(-16, -5, 0.7, 3.6, 1.5),
      box(6, 13.5, 3.5, 0.7, 1.9), box(-5, 14, 0.7, 2.2, 1.9), box(-10, -14, 0.7, 2.4, 1.9),
    ],
    kegs: [[-3.5, 4.5], [3.5, -4.5], [8.5, 3], [-8.5, -3], [5, 11.5], [-5, -11.5]],
    golds: [[0, 9], [0, -6.5], [-10.5, 4], [10.5, -4]],
    picks: [...twins('snipe', 15.5, -17.5), ...twins('saw', -13.5, -2.5), ...twins('smg', -8.5, 21.5), ...twins('mini', -19, -10), ...twins('plate', 9, 18), ...twins('zap', -19, 9), ...twins('shell', 9, -14), ['rail', 0, -2], ['rail', 0, 17], ...twins('rocket', 18, 0), ...twins('armor', -11, -8)],
    floor: [0.62, 0.5, 0.38], wall: [0.72, 0.24, 0.2], crates: [[0.9, 0.86, 0.76], [0.24, 0.46, 0.62], [0.24, 0.46, 0.62], [0.88, 0.62, 0.2], [0.42, 0.6, 0.4]],
  },
  {
    id: 'reef', name: 'The Reef', // a forest of pillars: short sight lines, close fights
    boxes: [
      box(0, 0, 1.6, 1.6, 3.2), ...pair(5.6, 3.2, 1.1, 1.1, 2.6), ...pair(3.4, -6.6, 1.2, 1.2, 1.1), ...pair(11, -2.6, 1.2, 1.2, 3),
      ...pair(8.8, 9.6, 1.3, 1.3, 2.4), ...pair(1.6, 12.4, 1.1, 1.1, 3), ...pair(-9.6, 13, 1.2, 1.2, 1.1), ...pair(-5.6, 7.4, 1, 1, 2.6),
      ...pair(15.6, 5.2, 1.1, 1.1, 2.6), ...pair(15, 14.6, 1, 1, 1.1), ...pair(-15.8, 9, 1.1, 1.1, 3), ...pair(-11, 5.4, 0.9, 0.9, 1.1),
    ],
    golds: [[-2.4, 3.6], [2.4, -3.6], [12.4, 10], [-12.4, -10]],
    picks: [...twins('snipe', 19.5, -14.5), ...twins('saw', -5.5, -8.5), ...twins('smg', -21.5, -10.5), ...twins('mini', -6, -13), ...twins('plate', -9, 18), ...twins('zap', -9, -19), ...twins('shell', -10, 9), ...twins('rail', 0, 9), ...twins('rocket', -18, 4), ...twins('armor', 8, 0)],
    floor: [0.42, 0.74, 0.68], wall: [0.2, 0.42, 0.56], crates: [[0.95, 0.42, 0.5], [0.96, 0.62, 0.32], [0.7, 0.42, 0.8], [0.95, 0.78, 0.36]],
  },
  {
    id: 'cannery', name: 'The Cannery', // corridors around a tower with steps up both sides
    boxes: [
      box(0, 0, 2, 2, 3.3), ...pair(3.4, 0, 1.2, 1.4, 2.2), ...pair(5.8, 0, 1.1, 1.4, 1.1),
      ...pair(-10, -10, 0.7, 4.4, 2.6), ...pair(10, -10, 4.4, 0.7, 2.6), ...pair(0, 10.5, 3, 0.7, 1.9),
      ...pair(-14.5, 0, 0.7, 3.4, 1.9), ...pair(-17, 15, 1.2, 1.2, 1.1), ...pair(-4.6, -16.4, 0.7, 1.8, 2.2),
    ],
    kegs: [[-3.5, 2.5], [3.5, -2.5], [8, 6], [-8, -6], [0, 12.5], [0, -12.5]],
    golds: [[0, 6], [0, -6], [-16.6, -8], [16.6, 8]],
    picks: [...twins('snipe', -16.5, -14.5), ...twins('saw', 11.5, -1.5), ...twins('smg', -21.5, 9.5), ...twins('mini', -9, -19), ...twins('plate', -9, 16), ...twins('zap', -9, -2), ...twins('shell', -11, 7), ...twins('rail', 0, 5), ...twins('rocket', -18, -9), ...twins('armor', 12, 11)],
    floor: [0.66, 0.68, 0.7], wall: [0.44, 0.48, 0.46], crates: [[0.8, 0.8, 0.78], [0.86, 0.7, 0.2], [0.86, 0.7, 0.2], [0.72, 0.3, 0.24], [0.4, 0.56, 0.62]],
  },
  {
    id: 'dunes', name: 'The Dunes', // rolling hills: slide down them, hide behind them
    height: (x, z) => shore(x, z) * Math.max(0, 1.5 + 1.35 * Math.sin(x * 0.24 + 1) * Math.cos(z * 0.21) + 0.85 * Math.sin(x * 0.12 - z * 0.17 + 2)),
    boxes: [box(0, 0, 1.5, 1.5, 1.8), ...pair(-8.5, 4, 1.7, 0.7, 1.6), ...pair(4, 11.5, 0.7, 2, 1.7), ...pair(14, 8, 1.2, 1.2, 1.1), ...pair(10, -9.5, 2, 0.7, 1.8)],
    golds: [[-14, 13], [14, -13], [-5, -5], [5, 5]],
    picks: [...twins('snipe', 3.5, -0.5), ...twins('saw', -1.5, -14.5), ...twins('smg', 21.5, -8.5), ...twins('mini', -19, -8), ...twins('plate', -7, -12), ...twins('zap', -9, 1), ...twins('shell', -6, 13), ...twins('rail', 0, 7), ...twins('rocket', 17, 0), ...twins('armor', -14, -14)],
    floor: [0.95, 0.72, 0.42], wall: [0.72, 0.42, 0.3], crates: [[0.5, 0.66, 0.6], [0.86, 0.84, 0.7], [0.62, 0.46, 0.36], [0.4, 0.56, 0.7]],
  },
  {
    id: 'seamount', name: 'The Seamount', // king of the hill, with a golden cod in the crater
    height: (x, z) => {
      const r = x * x + z * z;
      const knoll = (a, b) => 1.9 * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / 10);
      return shore(x, z) * (5.4 * Math.exp(-r / 58) - 2.7 * Math.exp(-r / 7) + knoll(12.5, 12.5) + knoll(-12.5, -12.5) + knoll(12.5, -12.5) + knoll(-12.5, 12.5));
    },
    boxes: [...pair(11.5, 0, 0.8, 2.2, 1.9), ...pair(0, 12, 2.2, 0.8, 1.9), ...pair(6, 6.5, 1.1, 1.1, 1.3), ...pair(17, -7, 1.1, 1.1, 1.2), ...pair(-7, 17, 1.1, 1.1, 1.2)],
    golds: [[0, 0], [-15, 6], [15, -4], [2, -16]],
    picks: [...twins('snipe', 4.5, -0.5), ...twins('saw', -13.5, -1.5), ...twins('smg', -9.5, 21.5), ...twins('mini', -8, -19), ...twins('plate', -5, -10), ...twins('zap', -19, -8), ...twins('shell', -3, 9), ...twins('rail', 9, 0), ...twins('rocket', 12.5, 12.5), ...twins('armor', -12.5, 12.5)],
    floor: [0.5, 0.56, 0.66], wall: [0.26, 0.32, 0.46], crates: [[0.9, 0.5, 0.36], [0.44, 0.7, 0.72], [0.92, 0.76, 0.4], [0.62, 0.46, 0.7]],
  },
  {
    id: 'harbour', name: 'The Harbour', size: 34, // rows of containers, with long lanes between
    boxes: [
      box(0, 0, 5.5, 2, 3.3), ...pair(0, 3.6, 2.2, 1.6, 2.2), ...pair(0, 6.4, 1.6, 1.2, 1.1),
      ...pair(-14, 4, 1.4, 5, 2.6), ...pair(-14, -9, 1.4, 5, 2.6), ...pair(-20, -2, 1.4, 4.5, 2.6), ...pair(-22.5, -2, 1.1, 1.8, 1.1),
      ...pair(9, 14, 5, 1.4, 2.6), ...pair(-7, 16, 5, 1.4, 2.6), ...pair(3, 20.5, 5, 1.4, 1.5), ...pair(-17, 18, 1.4, 4, 2.6),
      ...pair(-27, 13, 1.4, 5, 2.6), ...pair(-27, 26, 3.5, 1.4, 1.9), ...pair(17, 25, 5, 1.4, 2.6), ...pair(-9, 27, 1.2, 2.6, 1.1),
      ...pair(24, 8, 2, 2, 1.1), ...pair(26, 17, 1.4, 1.4, 2.2),
    ],
    kegs: [[-6.5, 0.5], [6.5, -0.5], [0, 8.5], [0, -8.5], [-11.5, 8], [11.5, -8], [11.5, 7], [-11.5, -7]],
    golds: [[-10, 10], [10, -10], [-23, 21], [23, -21], [30, 2], [-30, -2]],
    picks: [...twins('snipe', -29.5, -22.5), ...twins('saw', -6.5, -8.5), ...twins('smg', 14.5, -33.5), ...twins('mini', -31, -19), ...twins('plate', -11, 22), ...twins('zap', -11, -19), ...twins('shell', -15, -29), ...twins('shell', -22, 8), ...twins('rail', 0, 11), ...twins('rail', -30, 30), ...twins('rocket', -17, -3), ...twins('rocket', 20, 14), ...twins('armor', 9, 3), ...twins('armor', -3, 30)],
    floor: [0.6, 0.66, 0.68], wall: [0.3, 0.42, 0.5], crates: [[0.86, 0.34, 0.26], [0.2, 0.5, 0.72], [0.94, 0.7, 0.22], [0.3, 0.6, 0.42], [0.86, 0.5, 0.24]],
  },
  {
    id: 'trench', name: 'The Trench', size: 38, // a winding canyon between two plateaus
    height: (x, z) => {
      const d = z + 7 * Math.sin(x * 0.11);
      return shore(x, z, 38, 11) * (5.6 * (1 - Math.exp(-d * d / 95)) + 0.45 * (1 + Math.cos(x * 0.3) * Math.cos(z * 0.27)));
    },
    boxes: [
      box(0, 0, 1.6, 1.6, 2), ...pair(-13, 5.5, 1.8, 0.8, 1.8), ...pair(-24, 2, 0.8, 2, 1.7), ...pair(8, -11, 2.4, 0.8, 1.8),
      ...pair(-6, 17, 0.8, 2.6, 1.8), ...pair(12, 16, 2.6, 0.8, 1.8), ...pair(-20, 18, 1.4, 1.4, 1.2), ...pair(24, 24, 2.4, 0.8, 1.9),
      ...pair(2, 27, 2.4, 0.8, 1.9), ...pair(-29, 27, 0.8, 2.4, 1.9), ...pair(27, 9, 1.4, 1.4, 1.2), ...pair(-14, 29, 1.2, 1.2, 1.1),
    ],
    kegs: [[-11.5, 3.5], [11.5, -3.5], [-4, 15.5], [4, -15.5], [9.5, 14], [-9.5, -14], [-22, 3], [22, -3]],
    golds: [[-8, 5], [8, -5], [-30, 10], [30, -10], [17, 21], [-17, -21]],
    picks: [...twins('snipe', -16.5, -25.5), ...twins('saw', 24.5, -7.5), ...twins('smg', -0.5, 24.5), ...twins('mini', -9, -29), ...twins('plate', -15, 35), ...twins('zap', -8, 24), ...twins('shell', -34, -17), ...twins('shell', -18, -7), ...twins('rail', 4, 3), ...twins('rail', -25, 24), ...twins('rocket', 5, 19), ...twins('rocket', 28, -3), ...twins('armor', -15, 13), ...twins('armor', 20, 30)],
    floor: [0.62, 0.5, 0.56], wall: [0.34, 0.24, 0.36], crates: [[0.5, 0.72, 0.62], [0.92, 0.6, 0.4], [0.56, 0.5, 0.76], [0.9, 0.82, 0.56]],
  },
  {
    id: 'atlantis', name: 'Atlantis', size: 40, // a stepped temple to climb, in a ruined city
    boxes: [
      box(0, 0, 8, 8, 1.1), box(0, 0, 6, 6, 2.2), box(0, 0, 4, 4, 3.3), box(0, 0, 2, 2, 4.4),
      ...[[13, 5], [5, 13], [-5, 13], [-13, 5]].flatMap(([x, z]) => pair(x, z, 0.8, 0.8, 4.2)),
      ...pair(-22, 0, 0.8, 6, 2.4), ...pair(-26, 10, 4.5, 0.8, 2.4), ...pair(-26, -10, 4.5, 0.8, 1.5), ...pair(-29, 0, 1.4, 1.4, 1.1),
      ...pair(0, 22, 6, 0.8, 2.4), ...pair(11, 26, 0.8, 4.5, 2.4), ...pair(-11, 26, 0.8, 4.5, 1.5), ...pair(0, 30, 1.4, 1.4, 1.1),
      ...pair(24, 24, 3, 3, 1.1), ...pair(24, 24, 1.4, 1.4, 2.2), ...pair(-24, 24, 3, 3, 1.1), ...pair(-24, 24, 1.4, 1.4, 2.2),
      ...pair(17, 17, 0.8, 0.8, 3.4), ...pair(-17, 17, 0.8, 0.8, 3.4), ...pair(33, 14, 0.8, 3, 1.9), ...pair(-14, 34, 3, 0.8, 1.9),
    ],
    golds: [[0, 11], [0, -11], [-26, 4], [26, -4], [30, 30], [-30, -30], [-30, 30], [30, -30]],
    picks: [...twins('snipe', -28.5, -35.5), ...twins('saw', -5.5, -24.5), ...twins('smg', 23.5, 39.5), ...twins('mini', -26, -18), ...twins('plate', -16, 37), ...twins('zap', -14, -21), ...twins('shell', -16, 20), ...twins('shell', -37, -16), ...twins('rail', 0, 25), ...twins('rail', -34, 20), ...twins('rocket', -26, -3), ...twins('rocket', 20, 9), ...twins('armor', -11, 0), ...twins('armor', 9, 34)],
    floor: [0.72, 0.82, 0.74], wall: [0.5, 0.66, 0.66], crates: [[0.92, 0.9, 0.82], [0.84, 0.88, 0.84], [0.9, 0.84, 0.7], [0.78, 0.86, 0.88]],
  },
  {
    id: 'trenches', name: 'The Trenches', size: 26, rim: 2.3, tile: 0.85, // two dug-in lines, with craters between
    height: (x, z) => {
      const d = Math.min(...DUG.map((s) => fromLine(x, z, ...s)), ...DUG.map((s) => fromLine(-x, -z, ...s)));
      const bank = 0.5 * Math.exp(-(((d - 3) / 0.7) ** 2)) * shore(x, z, 26, 4);
      const holes = CRATERS.reduce((sum, [a, b, r]) => sum + Math.exp(-((x - a) ** 2 + (z - b) ** 2) / r) + Math.exp(-((x + a) ** 2 + (z + b) ** 2) / r), 0);
      return Math.max(0, (2.3 + bank - 1.7 * Math.min(1, holes)) * ease((d - 1.2) / 1.7));
    },
    boxes: [...pair(-8, 1.5, 1.8, 0.35, 0.9), ...pair(8, 2.6, 1.8, 0.35, 0.9), ...pair(18, 1, 1.6, 0.35, 0.9), ...pair(-15, 15.5, 1.6, 1.2, 1.8), ...pair(4, 16, 1.6, 1.2, 1.8), ...pair(20, 17, 1.2, 1.2, 1.2), ...pair(-4, 21, 0.7, 1.1, 1.6)],
    kegs: [[-5, 1.5], [5, -1.5], [2.5, 13.5], [-2.5, -13.5], [-16.5, 0.5], [16.5, -0.5]],
    golds: [[-20, 8], [20, -8], [12, 20], [-12, -20]],
    picks: [...twins('snipe', 22.5, -11.5), ...twins('saw', 14.5, -6.5), ...twins('smg', 17.5, -14.5), ...twins('mini', -11, 23), ...twins('plate', -23, -11), ...twins('zap', -2, -10), ...twins('shell', -12, -2), ['rail', 0, 0], ...twins('rail', -22, 20), ...twins('rocket', 12, 14), ...twins('armor', -8, 13)],
    floor: [0.6, 0.48, 0.36], wall: [0.42, 0.4, 0.34], crates: [[0.72, 0.62, 0.42], [0.5, 0.54, 0.4], [0.62, 0.5, 0.36]],
  },
  {
    id: 'terraces', name: 'The Terraces', size: 32, rim: 5.2, // steps up from a river to a high bank on each side
    height: (x, z) => {
      const up = Math.max(0, Math.min(3.999, (Math.abs(z + 5 * Math.sin(x * 0.16)) - 4) / 5.2));
      return 1.3 * (Math.floor(up) + ease((up % 1) / 0.3));
    },
    boxes: [box(0, 0, 1.4, 1.4, 1.9), ...pair(-12, 0, 1.8, 0.7, 1.6), ...pair(23, 4, 0.7, 1.8, 1.6), ...pair(-22, 9, 1.8, 0.7, 1.6), ...pair(3, 11, 2.2, 0.7, 1.7), ...pair(14, 14, 0.7, 2, 1.7), ...pair(-9, 17, 1.8, 0.7, 1.7), ...pair(-24, 23, 1.2, 1.2, 1.2), ...pair(9, 24, 2, 0.7, 1.8), ...pair(24, 21, 0.7, 2, 1.7)],
    kegs: [[3, 9], [-3, -9], [-10.5, 2], [10.5, -2], [12, 12], [-12, -12], [-6, 16.5], [6, -16.5]],
    golds: [[-20, 1], [20, -1], [0, 7], [0, -7], [-16, 26], [16, -26]],
    picks: [...twins('snipe', -23.5, -26.5), ...twins('saw', -28.5, -7.5), ...twins('smg', -8.5, 31.5), ...twins('mini', -4, -22), ...twins('plate', -27, 14), ...twins('zap', -8, -15), ...twins('shell', -14, -24), ...twins('shell', -13, 13), ...twins('rail', 7, 0), ...twins('rail', -29, 28), ...twins('rocket', 18, 9), ...twins('armor', -4, 23), ...twins('armor', 28, 14)],
    floor: [0.5, 0.68, 0.42], wall: [0.44, 0.5, 0.36], crates: [[0.86, 0.68, 0.42], [0.72, 0.44, 0.34], [0.92, 0.86, 0.66]],
  },
  {
    id: 'highlands', name: 'The Highlands', size: 36, // the tallest hills, and passes between them
    height: (x, z) => shore(x, z, 36, 10) * (0.45 * (1 + Math.cos(x * 0.27) * Math.cos(z * 0.23)) + twinHills(x, z, 14, 9, 7.4, 7.5) + twinHills(x, z, -8, 17, 5.2, 6) + twinHills(x, z, 25, -10, 6, 6) + twinHills(x, z, 7, -26, 3.6, 5)),
    boxes: [box(0, 0, 1.8, 1.8, 2.2), ...pair(-4, 7, 1.8, 0.7, 1.7), ...pair(5, 15, 0.7, 1.8, 1.7), ...pair(-20, 8, 0.7, 2, 1.8), ...pair(20, 1, 1.8, 0.7, 1.7), ...pair(16, 24, 2, 0.7, 1.8), ...pair(-20, 25, 1.4, 1.4, 1.2), ...pair(28, 14, 0.7, 2, 1.8), ...pair(1, 26, 2, 0.7, 1.7)],
    golds: [[-12, 0], [12, 0], [7, 21], [-7, -21], [30, 24], [-30, -24]],
    picks: [...twins('snipe', 9.5, -20.5), ...twins('saw', 17.5, -3.5), ...twins('smg', -24.5, 9.5), ...twins('mini', -13, -33), ...twins('plate', -23, 5), ...twins('zap', -19, -20), ...twins('shell', -16, 32), ...twins('shell', -13, 14), ...twins('rail', 14, 9), ...twins('rail', -30, 14), ...twins('rocket', 3, 5), ...twins('rocket', -26, 19), ...twins('armor', -1, 20), ...twins('armor', 25, 30)],
    floor: [0.52, 0.62, 0.5], wall: [0.36, 0.42, 0.46], crates: [[0.7, 0.7, 0.68], [0.56, 0.44, 0.6], [0.8, 0.56, 0.4]],
  },
  {
    id: 'caldera', name: 'The Caldera', size: 36, // a ring of mountain with two gaps, and a peak inside
    height: (x, z) => {
      const r = Math.hypot(x, z), gap = Math.exp(-((1 - Math.abs(x) / (r + 0.01)) / 0.07));
      return shore(x, z, 36, 8) * (6.6 * Math.exp(-(((r - 18) / 4.6) ** 2)) * (1 - 0.92 * gap) + 4.2 * Math.exp(-((r / 5) ** 2)) + 0.3 * (1 + Math.cos(x * 0.3) * Math.cos(z * 0.3)));
    },
    boxes: [...pair(9, 3, 0.7, 1.8, 1.7), ...pair(3, -9.5, 1.8, 0.7, 1.7), ...pair(-7, 8, 1.2, 1.2, 1.2), ...pair(18, 0, 0.8, 1.6, 1.6), ...pair(29, 6, 0.8, 2.4, 1.9), ...pair(27, -20, 2, 0.8, 1.8), ...pair(10, 28, 2.2, 0.8, 1.8), ...pair(-13, 27, 0.8, 2, 1.8), ...pair(24, 27, 1.3, 1.3, 1.2)],
    golds: [[11, -3], [-11, 3], [30, 0], [-30, 0], [18, 30], [-18, -30]],
    picks: [...twins('snipe', 5.5, -18.5), ...twins('saw', -4.5, -1.5), ...twins('smg', -10.5, 14.5), ...twins('mini', -15, -19), ...twins('plate', -15, 33), ...twins('zap', -27, 13), ...twins('shell', -27, -16), ...twins('shell', -15, 18), ['rail', 0, 0], ...twins('rail', 0, 18), ...twins('rocket', 23, 0), ...twins('rocket', 6, 26), ...twins('armor', 10, 9), ...twins('armor', -28, 26)],
    floor: [0.5, 0.36, 0.34], wall: [0.3, 0.22, 0.26], crates: [[0.9, 0.42, 0.22], [0.36, 0.34, 0.4], [0.94, 0.66, 0.3]],
  },
];

/** Hills are worked out once, on a grid, then read between its points. */
function onGrid(height, size, STEP = 0.25) {
  const n = (size * 2) / STEP + 1;
  let grid = null;
  return (x, z) => {
    if (!grid) {
      grid = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) grid[j * n + i] = Math.max(0, height(i * STEP - size, j * STEP - size));
    }
    const u = Math.max(0, Math.min(n - 1.001, (x + size) / STEP)), v = Math.max(0, Math.min(n - 1.001, (z + size) / STEP));
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i;
    return (grid[k] * (1 - a) + grid[k + 1] * a) * (1 - b) + (grid[k + n] * (1 - a) + grid[k + n + 1] * a) * b;
  };
}

/** Height of the sea bed. Always 0 or more, and about `rim` high by the walls. */
export const groundAt = (map, x, z) => (map.height ? map.height(x, z) : 0);
/** How steeply it rises along x and z. */
export const slopeAt = (map, x, z) => (map.height ? [(map.height(x + 0.2, z) - map.height(x - 0.2, z)) / 0.4, (map.height(x, z + 0.2) - map.height(x, z - 0.2)) / 0.4] : [0, 0]);

// ---------- buildings ----------
const SILL = 0.7; // how high a window starts: eyes are at 1.15, so any higher and you can't see the street from upstairs
const DOOR = 2.6, HEAD = 2.4; // how wide a door is, and how high
/** Boxes and the same turned half way round. */
const both = (list) => [...list, ...list.map((b) => ({ ...b, x: -b.x, z: -b.z, ...(b.panes ? { panes: b.panes.map((v) => -v) } : {}) }))];
/** A wall 0.4 m thick from one point to another, straight along x or z, from height low to top. doors: how far along each is. */
function wall(x0, z0, x1, z1, top, doors = [], low = 0, look = 0) {
  const flat = z0 === z1, from = flat ? Math.min(x0, x1) : Math.min(z0, z1), to = flat ? Math.max(x0, x1) : Math.max(z0, z1), out = [];
  const add = (a, b, foot) => { if (b - a < 0.3) return; const mid = (a + b) / 2, half = (b - a) / 2; out.push({ x: flat ? mid : x0, z: flat ? z0 : mid, w: flat ? half : 0.2, d: flat ? 0.2 : half, h: top, look, ...(foot > 0 ? { under: foot } : {}) }); };
  let at = from;
  for (const d of [...doors].sort((a, b) => a - b)) { add(at, d - DOOR / 2, low); add(d - DOOR / 2, d + DOOR / 2, low + HEAD); if (out.length) out.at(-1).door = true; at = d + DOOR / 2; }
  add(at, to, low);
  return out;
}
/** A floor or roof in panels about `size` across, 0.4 m thick, with its top at height top. holes: [x0, z0, x1, z1] left open. */
function deck(x0, z0, x1, z1, top, { size = 4, holes = [], roof = false, look = 1 } = {}) {
  const nx = Math.max(1, Math.round((x1 - x0) / size)), nz = Math.max(1, Math.round((z1 - z0) / size)), w = (x1 - x0) / nx, d = (z1 - z0) / nz, out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (i + 0.5) * w, z = z0 + (j + 0.5) * d;
    if (holes.some(([a, b, c, e]) => x > a && x < c && z > b && z < e)) continue;
    out.push({ x, z, w: w / 2, d: d / 2, h: top, under: top - 0.4, look, ...(roof ? { roof: true } : {}) });
  }
  return out;
}
/** Steps up to a height, a metre deep each, starting at x, z and rising along dx, dz. The last is level with it.
 *  Bots find their way by square metres, so start at a whole number and put the middle at a half. */
function stairs(x, z, dx, dz, top, low = 0, wide = 1.3) {
  const n = Math.round((top - low) / 0.55);
  return Array.from({ length: n }, (_, i) => { const t = i + 0.5; return { x: x + dx * t, z: z + dz * t, w: dx ? 0.5 : wide, d: dz ? 0.5 : wide, h: low + ((i + 1) * (top - low)) / n, look: 2, ...(low > 0 ? { under: low } : {}) }; });
}
const post = (x, z, top, low = 0, r = 0.4) => ({ x, z, w: r, d: r, h: top, look: 3, ...(low > 0 ? { under: low } : {}) });
const crate = (x, z, w, d, h, low = 0) => ({ x, z, w, d, h: low + h, look: 4 + ((Math.abs(x * 3 + z) | 0) % 2), ...(low > 0 ? { under: low } : {}) });
const PAINT = [[0.93, 0.9, 0.8], [0.62, 0.45, 0.32], [0.55, 0.4, 0.3], [0.45, 0.52, 0.58], [0.86, 0.55, 0.3], [0.4, 0.6, 0.55]];
const grid = (list) => list.flatMap((x) => list.map((z) => [x, z]));

const INDOORS = [
  {
    id: 'market', name: 'The Fish Market', inside: true, rim: 0.8, size: 22, // nine rooms under one roof, and thin walls between them
    boxes: [
      ...both([
        ...wall(-22, -8, -8, -8, 4.1, [-15]), ...wall(-8, -8, 8, -8, 4.1, [-4.5, 4.5]), ...wall(8, -8, 22, -8, 4.1, [15]),
        ...wall(-8, -22, -8, -8.2, 4.1, [-15]), ...wall(-8, -7.8, -8, 7.8, 4.1, [0]),
        ...wall(8, -22, 8, -8.2, 4.1, [-15]),
        crate(-4, -3, 1.6, 0.6, 1.1), crate(4, -3, 1.6, 0.6, 1.1), // stalls
        crate(-14, -12, 1, 1, 1.1), crate(-19.5, -14.5, 0.8, 1.6, 2.2), crate(-11.5, -19.8, 1.4, 0.8, 1.1),
        crate(14, -19, 1, 1, 2.2), crate(18.5, -12.5, 1.6, 0.8, 1.1), crate(11, -13, 0.7, 1.4, 1.1),
        crate(0, -14, 2, 0.6, 1.1), crate(-16, 3.5, 0.6, 1.8, 1.1), crate(-13, -3.6, 1.2, 0.8, 1.7),
      ]),
      crate(0, 0, 1.2, 1.2, 1.7),
      ...deck(-22, -22, 22, 22, 4.5, { size: 5.5, roof: true, look: 0, holes: [[-5.5, -5.5, 5.5, 5.5]] }),
    ],
    kegs: [[-6.5, 1.5], [6.5, -1.5], [2.5, 9.5], [-2.5, -9.5], [-9, 14], [9, -14]],
    golds: [[-16, -18], [16, 18], [16, -16], [-16, 16]],
    picks: [...twins('snipe', -6.5, -15.5), ...twins('saw', 9.5, -6.5), ...twins('smg', 19.5, 9.5), ...twins('mini', -13, 5), ...twins('rail', 0, 6), ...twins('rocket', -19, 0), ...twins('armor', 19, -19), ...twins('shell', -11, -11), ...twins('plate', 5, -12), ...twins('zap', -12, 16.5)],
    floor: [0.72, 0.78, 0.78], wall: [0.93, 0.9, 0.8], crates: PAINT, tile: 1.3,
  },
  {
    id: 'house', name: 'The Codfather’s House', inside: true, levels: true, rim: 3.6, size: 22, // two floors round a hall, with a staircase up each side
    boxes: [
      ...both([
        ...wall(-22, -7, -7, -7, 2.9, [-18, -11]), ...wall(-7, -7, 7, -7, 2.9, [0]), ...wall(-7, -22, -7, -7.2, 2.9, [-14]), ...wall(7, -22, 7, -7.2, 2.9, [-14]), ...wall(-7, -6.8, -7, 6.8, 2.9, [3.5]),
        ...stairs(0, -4.5, 1, 0, 3.3),
        post(-3.4, -5, 2.9),
        crate(-15, -14, 1.5, 0.7, 1.1), crate(-19.5, -10, 0.7, 1.2, 1.7), crate(-11, -20, 1.2, 0.8, 1.1), crate(15, -11, 1.6, 0.6, 1.1), crate(11, -18.5, 0.8, 1.2, 1.7), crate(-2, -12, 1.4, 0.6, 1.1), crate(3, -17, 0.7, 0.7, 1.7), crate(-14, 1.5, 0.7, 1.6, 1.1),
        // upstairs
        ...wall(-22, -9, -9, -9, 6.3, [-15], 3.3), ...wall(9, -9, 22, -9, 6.3, [15], 3.3), ...wall(-9, -22, -9, -9.2, 6.3, [-15], 3.3), ...wall(9, -22, 9, -9.2, 6.3, [-15], 3.3),
        crate(-16, -16, 1.4, 0.7, 1.1, 3.3), crate(17, -18, 0.8, 1.2, 1.7, 3.3), crate(-12, 0, 0.7, 1.6, 1.1, 3.3), crate(0, -15, 1.8, 0.6, 1.1, 3.3),
      ]),
      crate(0, 0, 1, 1, 1.1),
      ...deck(-22, -22, 22, 22, 3.3, { size: 4, holes: [[-6, -6, 6, 6]] }),
      ...deck(-22, -22, 22, 22, 6.7, { size: 5.5, roof: true, look: 0, holes: [[-5.5, -5.5, 5.5, 5.5]] }),
    ],
    kegs: [[8.5, 0.5], [-8.5, -0.5], [0, 6.5], [0, -6.5], [-5.5, 15.5], [5.5, -15.5]],
    golds: [[-18, -18, 3.3], [18, 18, 3.3], [16, -14], [-16, 14]],
    picks: [...twins('snipe', 19.5, -10.5), ...twins('saw', 5.5, -9.5), ...twins('smg', -20.5, -6.5, 3.3), ...twins('mini', -10, 7), ...twins('rail', 0, 11, 3.3), ...twins('rocket', -12, -4, 3.3), ...twins('armor', 19, -4), ...twins('shell', -4, -18), ...twins('plate', 13, -14, 3.3), ...twins('zap', -11, -11)],
    floor: [0.6, 0.42, 0.34], wall: [0.72, 0.3, 0.28], crates: [[0.88, 0.78, 0.6], [0.62, 0.42, 0.3], [0.5, 0.33, 0.24], [0.9, 0.86, 0.76], [0.7, 0.3, 0.28], [0.35, 0.5, 0.42]], tile: 1.3,
  },
  {
    id: 'rig', name: 'The Oil Rig', levels: true, size: 27, // decks on legs, three storeys up, joined by walkways
    boxes: [
      ...grid([-9, 0, 9]).map(([x, z]) => post(x, z, 2.9, 0, 0.5)),
      ...deck(-10, -10, 10, 10, 3.3),
      ...grid([-3.4, 3.4]).map(([x, z]) => post(x, z, 6.2, 3.3)),
      ...deck(-4, -4, 4, 4, 6.6),
      ...both([
        ...grid([-3, 3]).map(([x, z]) => post(-18 + x, -15 + z, 2.9, 0, 0.5)), ...deck(-22, -19, -14, -11, 3.3),
        ...grid([-3, 3]).map(([x, z]) => post(18 + x, -15 + z, 2.9, 0, 0.5)), ...deck(14, -19, 22, -11, 3.3),
        ...deck(-14, -16.2, 14, -13.8, 3.3), post(-5, -15, 2.9), post(5, -15, 2.9), // the walkway along each end
        ...deck(-1.2, -13.8, 1.2, -10, 3.3), // and one in to the middle
        ...stairs(-16, -4.5, 1, 0, 3.3), ...stairs(18.5, -5, 0, -1, 3.3), ...stairs(-10, 2.5, 1, 0, 6.6, 3.3),
        crate(-18, -17, 1.2, 0.6, 1.1, 3.3), crate(19.5, -13, 0.6, 1.2, 1.1, 3.3), crate(-12, -20, 1.4, 0.8, 1.7), crate(9, -22, 0.8, 1.6, 1.1), crate(22.5, -4, 0.8, 1.4, 1.7), crate(-22, 6, 1.4, 0.8, 1.1), crate(6.5, -7, 0.8, 0.8, 1.1, 3.3), crate(13, -7, 1.2, 0.7, 1.1),
      ]),
    ],
    kegs: [[0, 7.5], [0, -7.5], [-7.5, 0.5], [7.5, -0.5], [-6.5, 15], [6.5, -15], [6.5, 15], [-6.5, -15]],
    golds: [[-20, -13, 3.3], [20, 13, 3.3], [12, -4], [-12, 4]],
    picks: [...twins('snipe', -23.5, -4.5), ...twins('saw', 11.5, -13.5), ...twins('smg', -11.5, 26.5), ...twins('mini', -13, -24), ...twins('rail', 0, 2.6, 6.6), ...twins('rocket', 16, -17, 3.3), ...twins('armor', -10, -12), ...twins('shell', -4, 4), ...twins('plate', 21, -21), ...twins('zap', 7, 4, 3.3)],
    floor: [0.35, 0.6, 0.72], wall: [0.3, 0.42, 0.5], crates: [[0.95, 0.75, 0.25], [0.72, 0.74, 0.76], [0.9, 0.5, 0.25], [0.85, 0.4, 0.28], [0.95, 0.7, 0.2], [0.35, 0.55, 0.65]],
  },
  {
    id: 'carpark', name: 'The Cod Park', levels: true, size: 21, // three open storeys on pillars: knock enough of them out and the floors come down
    boxes: [
      ...grid([-13.5, -4.5, 4.5, 13.5]).map(([x, z]) => post(x, z, 2.9, 0, 0.45)),
      ...grid([-13.5, -4.5, 4.5, 13.5]).map(([x, z]) => post(x, z, 6.2, 3.3, 0.45)),
      ...deck(-15, -15, 15, 15, 3.3, { size: 3.75, holes: [[-7.6, -11.3, 0, -7.5], [0, 7.5, 7.6, 11.3]] }),
      ...deck(-15, -15, 15, 15, 6.6, { size: 3.75, holes: [[7.4, -7.6, 11.3, 0], [-11.3, 0, -7.4, 7.6]] }),
      ...both([
        ...stairs(-6, -9.5, 1, 0, 3.3), ...stairs(9.5, -6, 0, 1, 6.6, 3.3), ...stairs(-21, 9.5, 1, 0, 3.3),
        crate(-9, -13, 1.6, 0.8, 1.1), crate(9, -11, 1.6, 0.8, 1.1), crate(-10, -2, 0.8, 1.6, 1.1), crate(0, -4, 1.6, 0.8, 1.1), crate(18, -9, 0.8, 1.6, 1.7), crate(4, -18, 1.6, 0.8, 1.1),
        crate(-11, -11, 1.6, 0.8, 1.1, 3.3), crate(4, -12, 1.6, 0.8, 1.1, 3.3), crate(-9, -1, 0.8, 1.6, 1.1, 3.3), crate(0, -3, 0.8, 0.8, 1.7, 3.3),
        crate(-9, -9, 1.6, 0.8, 1.1, 6.6), crate(3, -9, 0.8, 1.6, 1.1, 6.6), crate(-4, 0, 1, 1, 1.1, 6.6),
      ]),
    ],
    kegs: [[-2.5, 3.5], [2.5, -3.5], [8, 3.5], [-8, -3.5], [2.5, 12], [-2.5, -12]],
    golds: [[-12, -7, 6.6], [12, 7, 6.6], [11, -14, 3.3], [-11, 14, 3.3]],
    picks: [...twins('snipe', -13.5, -15.5), ...twins('saw', 13.5, -9.5), ...twins('smg', 2.5, 3.5, 6.6), ...twins('mini', -9, -18), ...twins('rail', 0, -13, 6.6), ...twins('rocket', 12, -3, 3.3), ...twins('armor', 0, -8.5, 3.3).map(([k, x, z]) => [k, x + (z < 0 ? 3 : -3), z, 3.3]), ...twins('shell', -13, 2), ...twins('plate', -18, -13), ...twins('zap', 7, -7)],
    floor: [0.5, 0.52, 0.55], wall: [0.6, 0.62, 0.62], crates: [[0.75, 0.75, 0.72], [0.7, 0.7, 0.68], [0.85, 0.75, 0.3], [0.62, 0.62, 0.6], [0.85, 0.3, 0.28], [0.3, 0.45, 0.8]],
  },
];
MAPS.push(...INDOORS);

// ---------- huge arenas ----------
/** An outline that isn't square: rock everywhere that inside(x, z) isn't, in 2 m steps, and the lines to draw its edge along. */
function outline(size, inside, G = 2) {
  const n = (size * 2) / G, rock = [], border = [], out = (i, j) => i < 0 || j < 0 || i >= n || j >= n || !inside((i + 0.5) * G - size, (j + 0.5) * G - size), at = (i) => i * G - size;
  let rows = [];
  for (let j = 0; j <= n; j++) { // strips of rock, joined to the same strip in the row before
    const now = [];
    if (j < n) for (let i = 0; i < n; i++) if (out(i, j)) { let k = i; while (k < n && out(k, j)) k++; now.push([i, k, j]); i = k; }
    for (const r of rows) { const same = now.find((s) => s[0] === r[0] && s[1] === r[1]); if (same) same[2] = r[2]; else rock.push({ x: (at(r[0]) + at(r[1])) / 2, z: (at(r[2]) + at(j)) / 2, w: ((r[1] - r[0]) * G) / 2, d: ((j - r[2]) * G) / 2, h: 40, rock: true }); }
    rows = now;
  }
  // Every run of edge, along x and then along z, a little inside the rock.
  for (let a = 0; a <= n; a++) for (const flat of [true, false]) for (let b = 0; b < n; b++) {
    const side = (c) => (flat ? out(c, a) - out(c, a - 1) : out(a, c) - out(a - 1, c)), s = side(b);
    if (!s) continue;
    let c = b;
    while (c < n && side(c) === s) c++;
    border.push(flat ? [at(b), at(a) + 0.35 * s, at(c), at(a) + 0.35 * s] : [at(a) + 0.35 * s, at(b), at(a) + 0.35 * s, at(c)]);
    b = c - 1;
  }
  return { rock, border, within: (x, z, room) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => Math.abs(x + a * room) < size && Math.abs(z + b * room) < size && inside(x + a * room, z + b * room)) };
}
/** Ground with flat places in it for buildings: pads are [x0, z0, x1, z1, height], and it eases into them over `ease` metres. */
const flattened = (land, pads, soft = 5) => {
  const all = pads.flatMap(([a, b, c, d, y]) => [[a, b, c, d, y], [-c, -d, -a, -b, y]]);
  return (x, z) => {
    let h = land(x, z);
    for (const [a, b, c, d, y] of all) { const off = Math.hypot(Math.max(0, a - x, x - c), Math.max(0, b - z, z - d)); if (off < soft) h += (y - h) * ease(1 - off / soft); }
    return h;
  };
};
/** The side of a building with doors and windows in it: like wall, with windows from SILL to 2.3 m up. */
function front(x0, z0, x1, z1, low, doors = [], windows = [], look = 0) {
  const flat = z0 === z1, out = wall(x0, z0, x1, z1, low + 2.9, doors, low, look);
  return out.flatMap((b) => {
    const mid = flat ? b.x : b.z, half = flat ? b.w : b.d, holes = windows.filter((v) => Math.abs(v - mid) < half - 0.9 && b.under !== low + HEAD).sort((p, q) => p - q);
    if (!holes.length) return [b];
    const part = (a, c, foot, top) => ({ ...b, ...(flat ? { x: (a + c) / 2, w: (c - a) / 2 } : { z: (a + c) / 2, d: (c - a) / 2 }), h: low + top, ...(low + foot > 0 ? { under: low + foot } : {}) });
    const parts = [];
    let from = mid - half;
    for (const v of holes) { parts.push(part(from, v - 0.8, 0, 2.9), part(v - 0.8, v + 0.8, 0, SILL), { ...part(v - 0.8, v + 0.8, 2.3, 2.9), pane: true }); from = v + 0.8; }
    parts.push(part(from, mid + half, 0, 2.9));
    return parts.map((p) => { if (b.under === undefined && p.under === low) delete p.under; return p; });
  });
}
/** A floor with one hole in it, for stairs. */
const holed = (x0, z0, x1, z1, top, [a, b, c, d]) => [[x0, z0, x1, b], [x0, d, x1, z1], [x0, b, a, d], [c, b, x1, d]].filter(([p, q, r, s]) => r - p > 0.1 && s - q > 0.1).flatMap((r) => deck(...r, top, { size: 3.4 }));
/** A building you can go all over: a to each side along x (6 or more), b along z. Doors on three sides,
 *  windows, a wall inside, stairs up along the south wall, and from there along the north one to the roof. */
function house(x, z, a, b, floors = 2, look = 0) {
  const out = [], [w, e, s, n] = [x - a, x + a, z - b, z + b];
  for (let f = 0; f < floors; f++) {
    const y = f * 3.3, up = f % 2 === 0;
    out.push(
      ...front(w, s, e, s, y, [], [x - 2.5, x + 2.5], look), ...front(w, n, e, n, y, f ? [] : [x], f ? [x - 2.5, x + 2.5] : [x - a + 2, x + a - 2], look),
      ...front(w, s + 0.2, w, n - 0.2, y, f ? [] : [z + 1], f ? [z] : [], look), ...front(e, s + 0.2, e, n - 0.2, y, f ? [] : [z + 1], f ? [z] : [], look),
      ...wall(x + 0.5, s + 3.2, x + 0.5, n - 3.2, y + 2.9, [z], y, look),
      ...stairs(up ? w + 1 : e - 1, up ? s + 1.5 : n - 1.5, up ? 1 : -1, 0, y + 3.3, y),
      ...holed(w - 0.2, s - 0.2, e + 0.2, n + 0.2, y + 3.3, up ? [w + 2, s + 0.2, w + 7, s + 2.8] : [e - 7, n - 2.8, e - 2, n - 0.2]),
      crate(x + a - 1.6, up ? s + 1.4 : s + 1.4, 0.9, 0.7, 1.1, y),
    );
  }
  const top = floors * 3.3; // a low wall round the roof
  out.push(...[[w, s, e, s], [w, n, e, n], [w, s + 0.2, w, n - 0.2], [e, s + 0.2, e, n - 0.2]].flatMap((r) => wall(...r, top + 0.9, [], top, look)), crate(x, z, 1.4, 0.7, 1.1, top));
  return out;
}
/** One tall room with wide doors, a gallery along its north side, and stacks of crates. */
function hall(x, z, a, b, look = 0) {
  const [w, e, s, n] = [x - a, x + a, z - b, z + b];
  return [
    ...wall(w, s, e, s, 6.2, [x - 3, x, x + 3], 0, look), ...wall(w, n, e, n, 3.3, [x - 3], 0, look), ...front(w, n, e, n, 3.3, [], [x - a / 2, x, x + a / 2], look), ...wall(w, s + 0.2, w, n - 0.2, 6.2, [z - 1.3, z + 1.3], 0, look), ...wall(e, s + 0.2, e, n - 0.2, 6.2, [z - 1.3, z + 1.3], 0, look),
    ...deck(w - 0.2, s - 0.2, e + 0.2, n + 0.2, 6.6, { size: 5, roof: true, look }),
    ...deck(w + 0.2, n - 3.2, e - 0.2, n - 0.2, 3.3, { size: 3.4 }), ...[-0.6, 0, 0.6].map((t) => post(x + a * t, n - 2.8, 2.9)),
    ...stairs(e - 1.5, n - 9, 0, 1, 3.3),
    crate(x - 3, z - 2, 1.4, 1.4, 2.2), crate(x - 5.4, z - 2, 1, 1.4, 1.1), crate(x + 3, z + 1, 0.8, 1.8, 1.7), crate(x - a + 2, n - 1.6, 1, 0.6, 1.1, 3.3),
  ];
}
/** A lookout on four legs. */
const lookout = (x, z) => [...grid([-2, 2]).map(([i, j]) => post(x + i, z + j, 2.9)), ...deck(x - 3, z - 3, x + 3, z + 3, 3.3, { size: 3 }), ...stairs(x - 9, z + 0.5, 1, 0, 3.3), ...wall(x - 3, z - 3, x + 3, z - 3, 4.2, [], 3.3), ...wall(x + 3, z - 2.8, x + 3, z + 2.8, 4.2, [], 3.3)];
/** One side of a tall building, closed but for its doors and a row of windows, as few boxes as will do: one along the bottom, one along the top, and
 *  what is between the windows. The one along the top knows what is under it: `panes`, how far along each window is. windows: their middles. */
function facade(x0, z0, x1, z1, low, doors, windows, look) {
  const flat = z0 === z1, [from, to] = flat ? [x0, x1] : [z0, z1], out = [], side = flat ? z0 : x0;
  const add = (a, b, foot, top, more = {}) => { if (b - a > 0.12) out.push({ x: flat ? (a + b) / 2 : side, z: flat ? side : (a + b) / 2, w: flat ? (b - a) / 2 : 0.2, d: flat ? 0.2 : (b - a) / 2, h: low + top, ...(low + foot > 0 ? { under: low + foot } : {}), look, city: true, ...more }); };
  let at = from;
  for (const d of [...[...doors].sort((p, q) => p - q), null]) { // each stretch between two doors
    const end = d === null ? to : d - DOOR / 2, seen = windows.filter((v) => v - 0.8 > at + 0.25 && v + 0.8 < end - 0.25);
    if (!seen.length) add(at, end, 0, 2.9);
    else {
      add(at, end, 0, SILL);
      let edge = at;
      for (const v of seen) { add(edge, v - 0.8, SILL, 2.3); edge = v + 0.8; }
      add(edge, end, SILL, 2.3);
      add(at, end, 2.3, 2.9, { panes: seen });
    }
    if (d !== null) { add(d - DOOR / 2, d + DOOR / 2, HEAD, 2.9, { door: true }); at = d + DOOR / 2; }
  }
  return out;
}
/** A tall building: a lobby with doors all round and pillars, stairs to two floors above it, and more floors that only
 *  a ladder or a jump through a window gets you into. All of it breaks: what stands over a missing piece comes down. */
function tower(x, z, a, b, floors, look = 0) {
  const [w, e, s, n] = [x - a, x + a, z - b, z + b], out = [];
  const ring = (low, top) => [...wall(w, s, e, s, top, [], low, look), ...wall(w, n, e, n, top, [], low, look), ...wall(w, s + 0.2, w, n - 0.2, top, [], low, look), ...wall(e, s + 0.2, e, n - 0.2, top, [], low, look)];
  // A window every 2.7 m or so, but none behind a ladder: there, one to each side of it, to climb in by.
  const row = (mid, half) => { const n = Math.floor((half * 2 - 1) / 2.7), gap = (half * 2 - 1) / n; return Array.from({ length: n }, (_, i) => mid - half + 0.5 + (i + 0.5) * gap); };
  const beside = (l) => { const all = []; for (const s of [-1, 1]) for (let v = l + s * 1.85; Math.abs(v - z) < b - 1.3; v += s * 2.7) all.push(v); return all.sort((p, q) => p - q); };
  const sides = (y, [south, north, west, east]) => [...facade(w, s, e, s, y, south, row(x, a), look), ...facade(w, n, e, n, y, north, row(x, a), look), ...facade(w, s + 0.2, w, n - 0.2, y, west, beside(z - b * 0.6), look), ...facade(e, s + 0.2, e, n - 0.2, y, east, beside(z + b * 0.6), look)];
  for (let f = 0; f < floors; f++) {
    const y = f * 3.3, up = f % 2 === 0;
    out.push(...sides(y, f ? [[], [], [], []] : [[x + a / 2], [x - a / 2, x + a / 2], [z + 0.5], [z]]));
    if (!f) out.push(...[-0.45, 0.45].map((i) => post(x + i * a, z + 0.45 * b, 2.9, 0, 0.5)));
    out.push(post(x, z, y + 2.9, y, 1));
    if (f < 2) out.push(...stairs(up ? w + 1 : e - 1, up ? s + 1.5 : n - 1.5, up ? 1 : -1, 0, y + 3.3, y), ...holed(w - 0.2, s - 0.2, e + 0.2, n + 0.2, y + 3.3, up ? [w + 2, s + 0.2, w + 7, s + 2.8] : [e - 7, n - 2.8, e - 2, n - 0.2]));
    else out.push(...deck(w - 0.2, s - 0.2, e + 0.2, n + 0.2, y + 3.3, { size: 5 }));
  }
  out.push(...ring(floors * 3.3, floors * 3.3 + 0.8));
  return out.map((q) => ({ ...q, coarse: 1.9 }));
}
/** Two ladders up a building, on its east and west sides, clear of the doors: where to stand, which way the wall is, and how high it goes. */
const ladders = (x, z, a, b, top) => [{ x: x + a + 1.7, z: z + b * 0.6, dx: -1, dz: 0, top }, { x: x - a - 1.7, z: z - b * 0.6, dx: 1, dz: 0, top }].flatMap((l) => [l, { ...l, x: -l.x, z: -l.z, dx: -l.dx }]);
const GLASS = 6, LEAF = 7, BARK = 8; // looks: which of an arena's crates
/** A car to hide behind, or a van. along: it stands along x. */
const car = (x, z, along, look, tall = 0) => [{ x, z, w: along ? 2.1 : 0.95, d: along ? 0.95 : 2.1, h: 1.1 + tall, look, car: tall ? 'van' : 'car' }, ...(tall ? [] : [{ x, z, w: along ? 1 : 0.8, d: along ? 0.8 : 1, h: 1.7, look: GLASS, car: 'cab' }])];
// ---------- foliage ----------
// leaf and bark boxes are walls like any other, only drawn as greenery (world.js). A crown rests on its trunk, and falls with it.
/** high: where the crown starts. r: half its width. feet: on a slope, both stand on the ground by the trunk. */
const tree = (x, z, high = 3.4, r = 2.1, deep = 2.7, thick = 0.42) => [{ x, z, w: thick, d: thick, h: high, look: BARK, bark: true, feet: thick }, { x, z, w: r, d: r, h: high + deep, under: high, look: LEAF, leaf: true, feet: thick }];
const hedge = (x0, z0, x1, z1, h = 2.1, thick = 0.5) => { const flat = z0 === z1; return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: flat ? Math.abs(x1 - x0) / 2 : thick, d: flat ? thick : Math.abs(z1 - z0) / 2, h, look: LEAF, leaf: true, square: true }; };
const log = (x, z, along, half = 2.4) => ({ x, z, w: along ? half : 0.6, d: along ? 0.6 : half, h: 1.1, look: BARK, bark: true, lying: true });
const boulder = (x, z, w, d, h) => ({ x, z, w, d, h, look: 3 });
/** Beds of tall weed: nothing solid. Bots don't notice who is in one from afar. */
const beds = (list) => list.flatMap(([x, z, r]) => [[x, z, r], [-x, -z, r]]);
const canal = (x) => 5 * Math.sin(x * 0.055), gorge = (x) => 9 * Math.sin(x * 0.045);

/** What stands about to be driven, facing the middle: [kind, x, z], and the same across from it, as [x, z, which way, kind]. */
const cars = (list) => list.flatMap(([kind, x, z]) => [[x, z, z < 0 ? Math.PI : 0, kind], [-x, -z, z < 0 ? 0 : Math.PI, kind]]);
const HUGE = [
  {
    id: 'codchester', name: 'Codchester', levels: true, size: 56, rim: 2.6, tile: 1.7, grain: 1.35, // a town on both banks of a canal, inside eight sides
    ...outline(56, (x, z) => Math.abs(x) + Math.abs(z) < 84),
    height: flattened((x, z) => 2.4 * ease((Math.abs(z - canal(x)) - 4) / 3.5) + twinHills(x, z, -29, -44, 3.6, 7) + twinHills(x, z, 45, -20, 3, 6), [[-28, -31, -10, -15, 2.4], [9, -33, 23, -17, 2.4], [-50, -24, -28, -9, 2.4], [27, -40, 41, -26, 2.4], [-9, -50, 9, -36, 2.4]]),
    boxes: both([
      ...house(-19, -23, 7, 6, 2), ...house(16, -25, 6, 6, 2, 4), ...hall(-40, -16, 9, 6, 1), ...house(34, -33, 6, 5, 1, 5),
      ...lookout(4, -43),
      ...deck(-32, -11, -28, 4, 2.4, { size: 3 }).map((b) => ({ ...b, fixed: true })), // one bridge each, and half of the middle one
      ...deck(-3, -8, 3, 0, 2.4, { size: 3 }).map((b) => ({ ...b, fixed: true })),
      ...[[0, -6.4, 3, 1.4], [-30, -11, 2, 1.1], [-30, 1.4, 2, 1.4]].map(([x, z, w, d]) => ({ x, z, w, d, h: 2, look: 3, fixed: true })), // solid under each end
      crate(-6, -12, 1.8, 0.7, 1.6), crate(5, -16, 0.7, 2, 1.7), crate(-9, -34, 2, 0.8, 1.7), crate(26, -16, 1.2, 1.2, 1.2), crate(25, -46, 1.6, 0.8, 1.7), crate(-22, -36, 0.8, 1.8, 1.7), crate(47, -12, 0.8, 2, 1.8), crate(38, -14, 2, 0.8, 1.6), crate(-14, -48, 0.8, 1.6, 1.7), crate(14, 0, 1.4, 0.8, 1.6), crate(-41, -31, 1.4, 1.4, 1.2),
    ]),
    spawns: [[-14, -52], [14, 52], [14, -52], [-14, 52], [52, -8], [-52, 8], [-51, -5], [51, 5]], bases: [[0, -52], [0, 52]],
    golds: [[35.5, 11.5, 5.7], [-35.5, -11.5, 5.7], [33.5, 20.5], [-33.5, -20.5], [16.5, 3.5], [-16.5, -3.5], [-46.5, 33.5], [46.5, -33.5], [13, 41], [-13, -41]],
    kegs: [[-20.5, 27.5], [20.5, -27.5], [-30, 34], [30, -34], [-3, 18], [3, -18], [-41.5, 14.5], [41.5, -14.5], [52.5, 28.5], [-52.5, -28.5], [23.5, 30.5], [-23.5, -30.5], [27, 9], [-27, -9], [-23.5, 15.5], [23.5, -15.5], [-8.5, 29.5], [8.5, -29.5], [32.5, 48.5], [-32.5, -48.5]],
    picks: [...twins('snipe', 49.5, -19.5), ...twins('saw', -3.5, -1.5), ...twins('smg', 43.5, -21.5), ...twins('smg', 5.5, -41.5, 5.7), ...twins('mini', -19, 40), ...twins('rail', 23.5, 19.5, 9), ...twins('rocket', -33.5, 29.5, 5.7), ...twins('armor', -1.5, 2.5, 2.4), ...twins('shell', -6.5, 42.5), ...twins('zap', 48, 16), ...twins('plate', 23.5, 55.5), ...twins('rail', -56, 16), ...twins('rocket', -30.5, 5.5), ...twins('armor', 38, 37), ...twins('shell', -28.5, 51.5), ...twins('zap', -14.5, 20.5, 9), ...twins('plate', 14, 19), ...twins('shell', 14, 27, 9), ...twins('armor', -49, 0)],
    floor: [0.62, 0.66, 0.5], wall: [0.55, 0.42, 0.34], crates: PAINT,
  },
  {
    id: 'canyon', name: 'Cod Canyon', roads: 8, tanks: [[19, -45, Math.PI], [-19, 45, 0]], cars: cars([['codvee', 28, -48], ['codvee', 10, -40], ['track', 8, -48]]), feast: [[32, -52, Math.PI], [-32, 52, 0]], levels: true, size: 60, rim: 7.5, tile: 2.1, grain: 1.35, // a mining town on a Z of high ground, split by a gorge with a mine in it
    ...outline(60, (x, z) => !(x > 24 && z > 22 && x + z > 56) && !(x < -24 && z < -22 && x + z < -56)),
    height: flattened((x, z) => 6.6 * ease((Math.abs(z - gorge(x)) - 7) / 6) + twinHills(x, z, 47, -47, 3.4, 7) + twinHills(x, z, -12, -47, 2.6, 6) + 0.25 * (1 + Math.cos(x * 0.35) * Math.cos(z * 0.3)), [[20, -39, 38, -23, 6.6], [-9, -37, 11, -21, 6.6], [43, -28, 58, -12, 6.6], [-13, -7, 13, 7, 0]], 6),
    boxes: both([
      ...house(29, -31, 7, 6, 2), ...hall(1, -29, 8, 6, 1), ...lookout(53, -20),
      ...grid([-9, -3]).map(([x, z]) => post(x, z, 6.2, 0, 0.5)), ...[-9, -3].map((x) => post(x, 3, 6.2, 0, 0.5)),
      ...deck(-13, -13, 0, 13, 6.6, { size: 3.6, look: 1 }).map((b) => ({ ...b, fixed: true })), // the roof of the mine is the way across
      ...[[-6.5, 11.55, 6.5, 1.45], [-6.5, -11.55, 6.5, 1.45], [38, -2.6, 2, 1.4], [38, 20.4, 2, 1.4]].map(([x, z, w, d]) => ({ x, z, w, d, h: 6.2, look: 3, fixed: true })), // solid under each end, where the slope meets it
      ...deck(-11, -2.4, 0, 2.4, 3.3, { size: 2.6 }), ...stairs(-17, -0.5, 1, 0, 3.3).map((b) => ({ ...b })),
      ...deck(36, -4, 40, 22, 6.6, { size: 3.4 }).map((b) => ({ ...b, fixed: true })), post(38, 5, 6.2, 0, 0.5), post(38, 12, 6.2, 0, 0.5), // and a bridge near each end
      crate(-6, -5.5, 1.6, 0.8, 1.1), crate(5, -5.4, 0.8, 1.2, 1.7), crate(22, 8, 1.8, 0.8, 1.7), crate(30, 13, 0.8, 1.8, 1.7), crate(50, 6, 1.6, 0.8, 1.7), crate(16, -18, 2, 0.8, 1.7), crate(-15, -26, 0.8, 2, 1.7), crate(14, -46, 1.8, 0.8, 1.7), crate(36, -48, 0.8, 1.8, 1.7), crate(-6, -10.5, 1.6, 0.7, 1.1, 0),
    ]),
    spawns: [[4, -56], [-4, 56], [30, -56], [-30, 56], [56, -40], [-56, 40], [56, 2], [-56, -2]], bases: [[18, -55], [-18, 55]],
    golds: [[-11, 10, 6.6], [11, -10, 6.6], [-1, 7], [1, -7], [18, 28], [-18, -28], [24.5, 15.5], [-24.5, -15.5], [-46.5, 39.5], [46.5, -39.5]],
    kegs: [[-13, 2], [13, -2], [5.5, 24.5], [-5.5, -24.5], [56.5, 20.5], [-56.5, -20.5], [-11, 46], [11, -46], [-29.5, 38.5], [29.5, -38.5], [-10.5, 23.5], [10.5, -23.5], [-38, 49], [38, -49], [22.5, 40.5], [-22.5, -40.5], [-27.5, 23.5], [27.5, -23.5], [-42.5, 20.5], [42.5, -20.5]],
    picks: [...twins('snipe', 52.5, -9.5), ...twins('saw', -53.5, -13.5), ...twins('smg', -45.5, 49.5), ...twins('smg', -52.5, 20.5, 9.9), ...twins('mini', -8, -44), ...twins('rail', -3, 0, 3.3), ...twins('rocket', -34.5, 30.5, 9.9), ...twins('armor', 38, 19, 6.6), ...twins('shell', -2, 33), ...twins('zap', -54, 20), ...twins('plate', -56.5, 55.5), ...twins('rail', 22, 53), ...twins('rocket', -24, 55), ...twins('armor', 59, 7), ...twins('shell', -26.5, 5.5), ...twins('zap', 11.5, 7.5, 6.6), ...twins('plate', 39.5, 3.5), ...twins('shell', -23.5, 30.5, 13.2), ...twins('armor', 0, 57)],
    floor: [0.78, 0.5, 0.34], wall: [0.6, 0.34, 0.24], crates: [[0.86, 0.72, 0.5], [0.56, 0.4, 0.28], [0.5, 0.36, 0.26], [0.42, 0.4, 0.4], [0.82, 0.52, 0.28], [0.44, 0.56, 0.54]],
  },
  {
    id: 'fort', name: 'Fort Cod', roads: 20, tanks: [[1, -43, Math.PI], [-1, 43, 0]], cars: cars([['codvee', 20, -35], ['codvee', 0, -34.5], ['track', 16, -58]]), feast: [[-16, -59, Math.PI], [16, 59, 0]], levels: true, size: 64, rim: 3, tile: 1.45, grain: 1.4, // a base in the shape of a cross: hangars, barracks, trenches, and a hill in the middle
    ...outline(64, (x, z) => !(Math.abs(x) > 38 && Math.abs(z) > 30)),
    height: flattened((x, z) => {
      const r = Math.hypot(x, z), ring = Math.abs(r - 24), cut = Math.min(ring, Math.abs(z - 0.9 * x) + (r < 24 ? 0 : 99)); // a trench round the hill, and one over it
      return 2 * ease((cut - 1.3) / 1.6) + 4.6 * Math.exp(-((r / 11) ** 2)) + twinHills(x, z, 32, -52, 2.6, 7);
    }, [[-27, -56, -5, -36, 2], [3, -54, 22, -36, 2], [-63, -18, -37, 18, 2], [-5, -5, 5, 5, 6.6]], 5),
    boxes: both([
      ...house(-16, -46, 7, 6, 2), ...house(13, -45, 6, 6, 1, 5), ...hall(-51, 0, 9, 13, 3),
      ...lookout(31, -24), crate(-23, -27, 1.4, 1.4, 1.1), crate(-23, -28.4, 1.4, 0.8, 2.2), crate(-55, -21, 1.6, 0.8, 1.2), crate(24, -8, 0.8, 1.6, 1.6), crate(35, 4, 0.8, 2.2, 1.8), crate(-1, -20, 1.8, 0.7, 1.5),
      ...[-3, 3].map((x) => post(x, -3, 2.9)), ...deck(-4, -4, 4, 0, 3.3, { size: 2.6 }), ...stairs(-10, -1.5, 1, 0, 3.3).map((b) => ({ ...b })), ...wall(-4, -4, 4, -4, 4.2, [], 3.3),
      crate(-32, -8, 0.8, 2, 1.7), crate(-33, -22, 1.8, 0.8, 1.7), crate(32, -14, 0.8, 1.8, 1.7), crate(0, -31, 2, 0.8, 1.6), crate(-10, -32, 0.8, 1.4, 1.2), crate(28, -36, 1.6, 0.8, 1.7), crate(-32, -40, 0.8, 1.8, 1.7), crate(12, -30, 1.4, 1.4, 1.2), crate(46, -22, 1.8, 0.8, 1.7), crate(57, -22, 0.8, 1.2, 1.2), crate(-46, -23, 1.8, 0.8, 1.7), crate(9, -13, 1.6, 0.7, 1.4), crate(-14, -9, 0.7, 1.6, 1.4),
    ]),
    spawns: [[-30, -60], [30, 60], [30, -60], [-30, 60], [60, -25], [-60, 25], [-60, -25], [60, 25]], bases: [[0, -59], [0, 59]],
    golds: [[-8.5, 46.5, 5.3], [8.5, -46.5, 5.3], [43.5, 10.5], [-43.5, -10.5], [0, 29], [0, -29], [2, 63], [-2, -63], [-33, 42], [33, -42]],
    kegs: [[-58, 10], [58, -10], [16, 40], [-16, -40], [36.5, 40.5], [-36.5, -40.5], [-46, 24], [46, -24], [14, 6], [-14, -6], [-6.5, 13.5], [6.5, -13.5], [-14.5, 29.5], [14.5, -29.5], [-18.5, 52.5], [18.5, -52.5], [30, 6], [-30, -6], [-24, 5], [24, -5]],
    picks: [...twins('snipe', 28.5, -55.5), ...twins('saw', 32.5, -35.5), ...twins('smg', 36.5, -12.5), ...twins('smg', 51.5, -10.5, 5.3), ...twins('mini', -37, -25), ...twins('rail', 17.5, 47.5, 5.3), ...twins('rocket', -15.5, 41.5, 5.3), ...twins('armor', 12, 47, 8.6), ...twins('shell', -46, 2), ...twins('zap', 2, 1), ...twins('plate', -36.5, 62.5), ...twins('rail', 22.5, 20.5), ...twins('rocket', 52.5, 28.5), ...twins('armor', -22.5, 17.5), ...twins('shell', -63.5, 28.5), ...twins('zap', 21, 45, 8.6), ...twins('plate', 57, 9), ...twins('shell', -29.5, 24.5, 5.3), ...twins('armor', 36, 63)],
    floor: [0.56, 0.6, 0.44], wall: [0.42, 0.46, 0.38], crates: [[0.5, 0.56, 0.4], [0.5, 0.48, 0.42], [0.42, 0.4, 0.36], [0.62, 0.66, 0.68], [0.78, 0.6, 0.32], [0.4, 0.5, 0.42]],
  },
  {
    id: 'city', name: 'Cod City', roads: 26, tanks: [[-26, -40, Math.PI], [26, 40, 0]], cars: cars([['codvee', -6.5, -52], ['codvee', 6.5, -52], ['track', 0, -39]]), feast: [[26, -46, Math.PI], [-26, 46, 0]], levels: true, size: 62, rim: 5, tile: 1.75, grain: 1.35, // blocks of towers, flats and shops, a park on each side, and a railway overhead
    ...outline(62, (x, z) => Math.abs(x) + Math.abs(z) < 98),
    paint: (x, z) => { // streets, with a line down the middle, pavements, grass and blocks
      const lane = (v) => Math.min(...[-26, 0, 26].map((c) => Math.abs(v - c))), a = lane(x), b = lane(z), way = Math.min(a, b);
      if (way < 4) return way < 0.55 && Math.max(a, b) > 5 ? [0.95, 0.82, 0.4] : [0.34, 0.35, 0.4];
      if (way < 5.4) return [0.74, 0.73, 0.72];
      return (x > 4 && x < 22 && z < -4 && z > -22) || (x < -4 && x > -22 && z > 4 && z < 22) ? [0.42, 0.66, 0.34] : null;
    },
    boxes: both([
      ...tower(-13, -39, 7, 6, 6, 0), ...tower(-13, -13, 6, 6, 5, 9), ...tower(40, -40, 5, 6, 4, 10), ...tower(45, -13, 6, 6, 5, 4),
      ...house(-39, -39, 7, 6, 2, 10), ...house(13, -39, 7, 7, 2, 9), ...hall(-39, -13, 8, 7, 5),
      ...[[7.5, -8], [18.5, -8], [7.5, -18.5], [18.5, -18.5], [12.5, -20]].flatMap(([x, z]) => tree(x, z)), hedge(9.5, -7, 16.5, -7, 1.1), hedge(20.5, -16, 20.5, -11, 1.1), boulder(13, -13.5, 1.6, 1.6, 1.1),
      ...tree(-30.6, -30.6, 3.2, 1.6, 2.2), ...tree(30.6, -30.6, 3.2, 1.6, 2.2), ...tree(-21.5, -52, 3.2, 1.6, 2.2), ...tree(21.5, -52, 3.2, 1.6, 2.2),
      ...car(-24, -20, false, 4), ...car(24, -36, false, 10), ...car(-36, -24, true, 11), ...car(6, -28, true, 12), ...car(-2, -34, false, 11), ...car(2, -47, false, 4), ...car(34, -2.5, true, 12), ...car(-46, 2, true, 10), ...car(28, -17, false, 5, 1.2), ...car(-8, -23.6, true, 9, 1.2), ...car(50, -24.5, true, 11), ...car(-28, -48, false, 12),
      ...deck(-28, -2, 0, 2, 3.3, { size: 4, look: 3 }), ...[-26, -18, -10, -3].flatMap((x) => [post(x, -1.5, 2.9), post(x, 1.5, 2.9)]), ...stairs(-34, -0.5, 1, 0, 3.3), ...wall(-28, -2, 0, -2, 4.2, [], 3.3, 3), // the railway
      crate(-14, 0, 0.8, 0.8, 1.1, 3.3),
      crate(-26, -31, 0.8, 1.4, 1.2), crate(33, -28, 1.4, 0.8, 1.2), crate(-51, -26, 0.8, 1.6, 1.7), crate(3, -8, 0.8, 1.4, 1.2), crate(33, -46, 0.8, 1.6, 1.7), crate(-22, -46, 0.8, 1.6, 1.2), crate(56, -30, 0.8, 1.6, 1.2),
    ]),
    ladders: [...ladders(-13, -39, 7, 6, 20.6), ...ladders(-13, -13, 6, 6, 17.3), ...ladders(40, -40, 5, 6, 14), ...ladders(45, -13, 6, 6, 17.3), ...ladders(-39, -39, 7, 6, 7.5), ...ladders(13, -39, 7, 7, 7.5), ...ladders(-39, -13, 8, 7, 6.6)],
    beds: beds([[10, -11, 1.7], [16.5, -11.5, 1.5], [15.5, -17, 1.7], [9.5, -16, 1.3]]),
    spawns: [[-26, -56], [26, 56], [26, -56], [-26, 56], [58, -7], [-58, 7], [-58, -7], [58, 7]], bases: [[0, -56], [0, 56]],
    golds: [[38.5, 34.5, 6.6], [-38.5, -34.5, 6.6], [-43.5, -50.5], [43.5, 50.5], [18.5, -34.5, 6.6], [-18.5, 34.5, 6.6], [1.5, -20.5], [-1.5, 20.5], [47.5, -19.5], [-47.5, 19.5], [7.5, 39.5], [-7.5, -39.5]],
    kegs: [[15.5, 20.5], [-15.5, -20.5], [28.5, -20.5], [-28.5, 20.5], [-50.5, 40.5], [50.5, -40.5], [-57.5, -36.5], [57.5, 36.5], [-11.5, 1.5], [11.5, -1.5], [-7.5, 34.5], [7.5, -34.5], [-36.5, -15.5], [36.5, 15.5], [-25.5, -35.5], [25.5, 35.5], [-28.5, 38.5], [28.5, -38.5], [39.5, -5.5], [-39.5, 5.5], [61.5, -26.5], [-61.5, 26.5]],
    picks: [...twins('snipe', -8.5, -57.5), ...twins('snipe', -15.5, -36.5, 6.6), ...twins('snipe', 48.5, -11.5, 3.3), ...twins('saw', 7.5, -12.5), ...twins('smg', 43.5, -31.5), ...twins('smg', -35.5, -40.5, 3.3), ...twins('mini', -25.5, -5.5), ...twins('rail', -8.5, 42.5, 6.6), ...twins('rocket', 44.5, 28.5), ...twins('armor', -40.5, 53.5), ...twins('shell', 42.5, 40.5, 3.3), ...twins('zap', 15.5, -17.5), ...twins('plate', 59.5, 23.5), ...twins('rail', 40.5, 7.5, 3.3), ...twins('rocket', -14.5, 48.5), ...twins('armor', 23.5, -8.5), ...twins('shell', 16.5, -41.5, 3.3), ...twins('zap', -11.5, 60.5), ...twins('plate', 11.5, 51.5), ...twins('shell', -18.5, -0.5, 3.3), ...twins('armor', 5.5, 10.5)],
    floor: [0.68, 0.67, 0.66], wall: [0.46, 0.5, 0.58], crates: [[0.86, 0.82, 0.74], [0.6, 0.6, 0.64], [0.66, 0.64, 0.6], [0.4, 0.42, 0.48], [0.92, 0.72, 0.25], [0.45, 0.6, 0.72], [0.55, 0.84, 0.95], [0.3, 0.6, 0.26], [0.5, 0.34, 0.22], [0.78, 0.42, 0.32], [0.42, 0.62, 0.6], [0.86, 0.26, 0.26], [0.28, 0.44, 0.8]],
  },
];
// The biggest: a city for 64, in blocks 34 m apart. Row by row, half of it, and the other half is the same turned round.
const METRO = 34;
HUGE.push({
  id: 'metro', name: 'Codopolis', levels: true, size: 100, rim: 6, tile: 2.6, grain: 1.7,
  ...outline(100, (x, z) => Math.abs(x) + Math.abs(z) < 164),
  paint: (x, z) => {
    const lane = (v) => Math.abs(v - Math.round(v / METRO) * METRO), a = lane(x), b = lane(z), way = Math.min(a, b);
    if (way < 4) return way < 0.8 ? [0.42, 0.43, 0.47] : [0.34, 0.35, 0.4];
    if (way < 5.8) return [0.74, 0.73, 0.72];
    const green = (i, j) => Math.abs(x - i) < 13 && Math.abs(z - j) < 13;
    return green(17, -17) || green(-17, 17) || green(-85, -51) || green(85, 51) ? [0.42, 0.66, 0.34] : green(51, -51) || green(-51, 51) ? [0.72, 0.58, 0.4] : null;
  },
  boxes: both([
    // by the middle
    ...tower(-17, -18, 9, 7, 6, 10), ...hall(-51, -17, 10, 8, 5), ...tower(51, -19, 7, 7, 5, 9),
    ...[[8, -9], [26, -9], [8, -26], [26, -26], [17, -28]].flatMap(([x, z]) => tree(x, z)), hedge(11, -8, 23, -8, 1.1), hedge(28, -22, 28, -13, 1.1), boulder(17, -17.5, 2, 2, 1.4), // the park
    // a car park of two floors, open on all sides
    ...grid([-9, 0, 9]).flatMap(([i, j]) => [post(-85 + i, -17 + j, 2.9, 0, 0.5), post(-85 + i, -17 + j, 6.2, 3.3, 0.5)]),
    ...deck(-96, -28, -74, -6, 3.3, { size: 3.7, look: 3, holes: [[-93, -28, -85, -23.5]] }), ...deck(-96, -28, -74, -6, 6.6, { size: 3.7, look: 3, holes: [[-85, -10.5, -77, -6]] }),
    ...stairs(-92, -25.5, 1, 0, 3.3), ...stairs(-78, -8.5, -1, 0, 6.6, 3.3), ...car(-80, -20, false, 11), ...car(-90, -13, true, 12), crate(-80, -14, 1.6, 0.8, 1.1, 3.3), crate(-91, -17, 0.8, 1.6, 1.1, 3.3), crate(-84, -22, 1.6, 0.8, 1.1, 6.6),
    ...house(85, -18, 7, 7, 2, 4),
    // the next row
    ...house(-92, -56, 6, 5, 1, 9), ...house(-79, -44, 6, 5, 1, 4), ...tree(-93, -43, 3.2, 1.6, 2.2), ...tree(-77, -58, 3.2, 1.6, 2.2), ...tower(-51, -51, 8, 8, 4, 0), ...tower(-17, -52, 7, 6, 8, 4), ...house(17, -51, 9, 7, 3, 10), ...hall(85, -51, 9, 8, 1),
    // a building site
    ...grid([-7, 7]).flatMap(([i, j]) => [post(51 + i, -51 + j, 2.9), post(51 + i, -51 + j, 6.2, 3.3), post(51 + i, -51 + j, 9.5, 6.6)]),
    ...deck(43, -59, 59, -43, 3.3, { size: 4, look: 3, holes: [[47, -55, 55, -47]] }), ...deck(43, -59, 51, -43, 6.6, { size: 4, look: 3 }), ...deck(51, -59, 59, -51, 9.9, { size: 4, look: 3 }),
    ...stairs(37, -44.5, 1, 0, 3.3), ...stairs(58, -51, 0, -1, 6.6, 3.3).map((b) => ({ ...b, x: 57.5 })), crate(41, -56, 1.4, 1.4, 2.2), crate(61.5, -46, 0.8, 1.8, 1.1), crate(45, -62, 1.8, 0.8, 1.7),
    // home
    ...house(-51, -85, 7, 6, 2, 9), ...tower(-17, -88, 6, 5, 3, 10), ...house(51, -86, 6, 6, 2, 0), ...[[78, -80], [70, -86], [-72, -80]].flatMap(([x, z]) => tree(x, z, 3.4, 2, 2.6)), crate(17, -88, 2, 0.8, 1.7), crate(10, -80, 0.8, 1.6, 1.2), crate(24, -79, 0.8, 1.6, 1.2),
    // the railway overhead, from side to side through the middle, and its stairs
    ...deck(-68, -2, 0, 2, 3.3, { size: 5, look: 3 }), ...[-66, -54, -42, -30, -18, -6].flatMap((x) => [post(x, -1.5, 2.9), post(x, 1.5, 2.9)]), ...stairs(-74, -0.5, 1, 0, 3.3), ...stairs(-34.5, -8, 0, 1, 3.3), ...wall(-68, -2, -37, -2, 4.2, [], 3.3, 3), ...wall(-32, -2, 0, -2, 4.2, [], 3.3, 3), crate(-48, 0, 0.8, 0.8, 1.1, 3.3), crate(-20, 0, 0.8, 0.8, 1.1, 3.3),
    // streets
    ...[[-31.5, -28, 0, 4], [-36.5, -46, 0, 10], [2.5, -40, 0, 11], [-2.5, -58, 0, 12], [31.5, -40, 0, 9], [36.5, -62, 0, 4], [66, -26, 0, 5], [-66, -36, 0, 11], [-70, -60, 0, 10], [70, -44, 0, 12]].flatMap(([x, z, , c]) => car(x, z, false, c)),
    ...[[-24, -31.5, 9], [10, -36.5, 4], [42, -31.5, 11], [60, -36.5, 12], [-58, -36.5, 5], [-8, -65.5, 10], [26, -70, 9], [-44, -66, 4], [82, -31.5, 11], [-88, -36.5, 12], [22, -2.5, 4], [56, -5, 9]].flatMap(([x, z, c], i) => car(x, z, true, c, i % 4 === 3 ? 1.2 : 0)),
    crate(-36, -13, 0.8, 1.6, 1.7), crate(3, -14, 0.8, 1.6, 1.2), crate(36, -20, 0.8, 1.6, 1.7), crate(-3, -76, 0.8, 1.6, 1.7), crate(33, -80, 0.8, 1.6, 1.2), crate(-34, -78, 0.8, 1.6, 1.7), crate(70, -12, 0.8, 1.6, 1.2), crate(-20, -36, 1.6, 0.8, 1.2), crate(48, -69, 1.6, 0.8, 1.7), crate(68, -66, 1.4, 1.4, 1.1), crate(-64, -68, 1.4, 1.4, 2.2),
    boulder(6, -5.5, 1.4, 1, 1.3), crate(-8, -5.5, 1.6, 0.8, 1.2),
  ]),
  ladders: [...ladders(-17, -18, 9, 7, 20.6), ...ladders(51, -19, 7, 7, 17.3), ...ladders(-51, -51, 8, 8, 14), ...ladders(-17, -52, 7, 6, 27.2), ...ladders(17, -51, 9, 7, 10.8), ...ladders(-17, -88, 6, 5, 10.7), ...ladders(-51, -85, 7, 6, 7.5), ...ladders(-51, -17, 10, 8, 6.6)],
  beds: beds([[12, -14, 2], [22, -13.5, 2], [21, -22, 2.2], [12.5, -22, 1.8], [-85, -50, 2.2], [-96, -49, 1.8], [74, -83, 2.2]]),
  spawns: [[-34, -92], [34, 92], [34, -92], [-34, 92], [0, -92], [0, 92], [17, -94], [-17, 94]], bases: [[0, -92], [0, 92]],
  tanks: [[-34, -68, Math.PI], [34, 68, 0]], roads: METRO, cars: cars([['codvee', -51, -68], ['codvee', -17, -68], ['codvee', 8.5, -68], ['track', -59.5, -68]]),
  feast: [[-68, -74, Math.PI], [0, -76, Math.PI], [68, -76, Math.PI]].flatMap(([x, z, a]) => [[x, z, a], [-x, -z, a - Math.PI]]), // more of them, for a microwave dinner
  posts: [[17.5, -83.5], [51.5, -51.5], [-51.5, -34.5], [0.5, -0.5], [51.5, 34.5], [-51.5, 51.5], [-17.5, 83.5]],
  golds: [[1.5, -21.5], [38.5, -36.5], [-36.5, -34.5], [-66.5, -14.5], [68.5, -33.5], [17.5, -72.5], [-84.5, -66.5], [8.5, -57.5, 3.3], [-0.5, -88.5], [84.5, -35.5]].flatMap(([x, z, ...y]) => [[x, z, ...y], [-x, -z, ...y]]).filter((p) => p.length < 3),
  kegs: [[5.5, -30.5], [-29.5, -5.5], [30.5, -5.5], [-38.5, -24.5], [38.5, -10.5], [62.5, -30.5], [-62.5, -30.5], [-5.5, -45.5], [40.5, -48.5], [-72.5, -28.5], [72.5, -62.5], [-30.5, -72.5], [30.5, -66.5], [5.5, -74.5]].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  picks: [
    ...twins('rail', 51.5, -47.5), ...twins('rail', -84.5, -11.5, 6.6), ...twins('rail', -34.5, -61.5), ...twins('snipe', -51.5, -0.5, 3.3), ...twins('snipe', 45.5, -57.5, 3.3), ...twins('snipe', -80.5, -26.5, 6.6), ...twins('snipe', 0.5, -80.5),
    ...twins('rocket', -14.5, -34.5), ...twins('rocket', 68.5, -50.5), ...twins('rocket', 29.5, -87.5), ...twins('armor', 17.5, -12.5), ...twins('armor', -66.5, -48.5), ...twins('armor', 34.5, -72.5), ...twins('armor', -0.5, -32.5),
    ...twins('shell', -8.5, -8.5), ...twins('shell', 34.5, -28.5), ...twins('shell', -70.5, -70.5), ...twins('zap', 23.5, -17.5), ...twins('zap', -34.5, -18.5), ...twins('plate', 59.5, -66.5), ...twins('plate', -92.5, -34.5), ...twins('plate', 0.5, -50.5),
    ...twins('mini', -24.5, -0.5, 3.3), ...twins('mini', 34.5, -48.5), ...twins('smg', 0.5, -66.5), ...twins('smg', -66.5, -8.5), ...twins('smg', 64.5, -14.5), ...twins('saw', 17.5, -34.5), ...twins('saw', -46.5, -34.5), ...twins('armor', 84.5, -5.5),
  ],
  floor: [0.68, 0.67, 0.66], wall: [0.42, 0.46, 0.56], crates: HUGE.find((m) => m.id === 'city').crates,
});
// The widest: farmland, rolling, for 64 cod and eight tanks. Half of it, and the other half is the same turned round.
/** A barn, open at both ends for something as big as a tank, with a hayloft and a stepped roof. along: which way it runs. a: half its length, b: half its width. */
function barn(x, z, along, look = 0, a = 9, b = 6) {
  const gap = 2.7, out = [
    ...[-1, 1].flatMap((s) => [...wall(s * a, -b, s * a, -gap, 5, [], 0, look), ...wall(s * a, gap, s * a, b, 5, [], 0, look), ...wall(s * a, -gap, s * a, gap, 5, [], 4, look)]), // its ends
    ...[-1, 1].flatMap((s) => wall(-a + 0.2, s * b, a - 0.2, s * b, 5, [s * 4], 0, look)),
    ...deck(-a + 0.2, b - 3, a - 0.2, b - 0.2, 3.3, { size: 3.6, look: 2 }), ...[-0.7, 0, 0.7].map((t) => post(a * t, b - 2.6, 2.9)), ...stairs(-a + 1, -b + 1.5, 1, 0, 3.3), ...deck(-a + 7, -b + 0.2, -a + 10, -b + 2.8, 3.3, { size: 3, look: 2 }), // the loft, and a landing for whoever is quick
    ...deck(-a - 0.2, -b - 0.2, a + 0.2, b + 0.2, 5.4, { size: 5, roof: true, look: 9 }),
    ...[-1, 1].flatMap((s) => [[b - 1.6, 5.4, 6.4], [b - 3.4, 6.4, 7.4]].map(([d, low, top]) => ({ x: (s * a) / 2, z: 0, w: a / 2, d, h: top, under: low, look: 9, coarse: 1.8 }))),
    crate(a - 2, b - 1.4, 1.1, 0.8, 1.1, 3.3), crate(2.5, b - 1.3, 1.1, 0.8, 1.1, 3.3), crate(a - 1.6, -b + 1.5, 1.1, 1, 1.1),
  ];
  return out.map((q) => ({ ...q, ...(along ? { x: x + q.x, z: z + q.z } : { x: x + q.z, z: z - q.x, w: q.d, d: q.w }) }));
}
/** A silo, near enough round, and the ladder up it. */
const silo = (x, z, top = 10) => [{ x, z, w: 1.9, d: 1.25, h: top, look: 10 }, { x, z, w: 1.25, d: 1.9, h: top, look: 10 }, { x, z, w: 1.1, d: 1.1, h: top + 0.7, under: top, look: 9 }];
const siloLadder = (x, z, top) => [{ x: x + 3.4, z, dx: -1, dz: 0, top }, { x: -x - 3.4, z: -z, dx: 1, dz: 0, top }];
const waterTower = (x, z) => [...grid([-1.7, 1.7]).map(([i, j]) => post(x + i, z + j, 5.6, 0, 0.3)), { x, z, w: 2.4, d: 2.4, h: 6, under: 5.6, look: 2 }, { x, z, w: 2, d: 2, h: 8.6, under: 6, look: 9 }];
/** A fence in lengths that follow the ground. gaps: how far along each opening is. */
function fence(x0, z0, x1, z1, gaps = [], look = 2, h = 1.05, thick = 0.13) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 4)), u = [(x1 - x0) / len, (z1 - z0) / len], out = [];
  for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * len; if (!gaps.some((g) => Math.abs(g - t) < 3)) out.push({ x: x0 + u[0] * t, z: z0 + u[1] * t, w: u[0] ? len / n / 2 : thick, d: u[1] ? len / n / 2 : thick, h, look }); }
  return out;
}
const bale = (x, z, two = false) => [crate(x, z, 1.05, 1.05, 1.3), ...(two ? [crate(x, z, 0.9, 0.9, 1.1, 1.3)] : [])];
const tractor = (x, z, along) => [{ x, z, w: along ? 1.9 : 0.95, d: along ? 0.95 : 1.9, h: 1.4, look: 11 }, { x: x + (along ? 0.8 : 0), z: z + (along ? 0 : 0.8), w: along ? 0.75 : 0.8, d: along ? 0.8 : 0.75, h: 2.3, look: GLASS }];
/** A wall with a window in it, for somebody to stand behind. */
const hallWindow = (x, z) => front(x - 5, z + 2.4, x + 5, z + 2.4, 0, [], [x]);
const DALES = (x, z) => 1.7 * (1 + Math.cos(x * 0.062 + z * 0.028)) + 1.5 * (1 + Math.cos(x * 0.034 - z * 0.071)) + twinHills(x, z, 4, -38, 4.6, 17) + twinHills(x, z, -92, -58, 5, 17) + twinHills(x, z, 100, -22, 5.4, 16) + twinHills(x, z, 34, -86, 4.4, 14) + twinHills(x, z, -30, -16, 3.4, 13);
const YARDS = [[-78, -84, -30, -50, 3], [40, -62, 88, -34, 3.4], [6, -116, 30, -96, 2.6], [-116, -30, -84, -4, 3], [84, -98, 108, -76, 3]]; // flat ground for each farm, and how high
const lane = (x, z) => Math.min(Math.abs(x - 9 * Math.sin(z * 0.05)), Math.abs(z - 8 * Math.sin(x * 0.045)), Math.abs(Math.abs(x - z * 0.9) - 78));
const FIELDS = [[-26, -112, 2, -72, 0], [44, -28, 82, -4, 1], [-80, -44, -46, -18, 2], [56, -116, 80, -70, 3], [-112, -76, -84, -36, 1], [14, -70, 38, -46, 2]];
const CROPS = [[[0.86, 0.72, 0.34], [0.78, 0.62, 0.28]], [[0.5, 0.36, 0.24], [0.42, 0.3, 0.2]], [[0.42, 0.62, 0.26], [0.34, 0.52, 0.22]], [[0.8, 0.78, 0.4], [0.7, 0.7, 0.34]]];
const COPSE = [[-8, -52], [-14, -47], [10, -54], [16, -30], [-104, -92], [-98, -98], [-90, -104], [-118, -48], [-114, -88], [118, -52], [112, -60], [116, -8], [108, -40], [40, -78], [46, -84], [38, -98], [-36, -104], [-44, -108], [-52, -98], [-20, -30], [-40, -10], [-46, -4], [-62, -10], [26, -16], [34, -8], [92, -8], [-26, -120], [48, -120], [-70, -112], [-10, -92], [98, -66], [62, -66]];
HUGE.push({
  id: 'farm', name: 'Codfield Farm', levels: true, size: 130, rim: 2, tile: 3, grain: 1.7,
  ...outline(130, (x, z) => Math.abs(x) + Math.abs(z) < 212),
  height: flattened(DALES, YARDS, 9),
  paint: (x, z) => {
    if (lane(x, z) < 3) return lane(x, z) < 0.9 ? [0.56, 0.5, 0.32] : [0.66, 0.54, 0.36];
    for (const s of [1, -1]) {
      for (const [a, b, c, d] of YARDS) if (x * s > a + 2 && x * s < c - 2 && z * s > b + 2 && z * s < d - 2) return [0.68, 0.58, 0.42];
      for (const [a, b, c, d, k] of FIELDS) if (x * s > a && x * s < c && z * s > b && z * s < d) return CROPS[k][Math.abs(Math.floor((k % 2 ? x : z) / 3)) % 2];
    }
    return Math.sin(x * 0.11) * Math.cos(z * 0.09) > 0.3 ? [0.44, 0.64, 0.3] : [0.5, 0.7, 0.34];
  },
  boxes: both([
    // the big farm
    ...barn(-60, -74, true), ...house(-41, -60, 7, 6, 2, 1), ...silo(-74, -60), ...silo(-74, -65), ...waterTower(-56, -56), ...tractor(-48, -72, false), ...bale(-66, -56), ...bale(-66, -53.5, true), ...bale(-34, -74), ...bale(-36.5, -74, true), ...car(-34, -68, false, 5),
    // the one with two barns
    ...barn(54, -48, false), ...barn(80, -46, false, 1), ...silo(66, -58), ...silo(70.5, -58), ...tractor(67, -48, true), ...bale(66, -39), ...bale(68.5, -39, true), ...bale(44, -58), ...bale(63, -36.5), ...waterTower(72, -38),
    // home, with a farmhouse
    ...house(18, -106, 7, 6, 2, 1), crate(29, -98, 0.8, 1.6, 1.3), ...bale(-14, -110), ...bale(-16.5, -110, true), ...bale(-6, -104), ...tractor(-22, -106, true),
    // out by the edge
    ...barn(-100, -18, true, 3), ...bale(-88, -24, true), ...bale(-90.5, -24), ...bale(-112, -8), ...silo(-112, -26), ...tractor(-88, -10, false),
    ...hall(96, -87, 9, 7, 3), ...bale(88, -77), ...bale(104, -78, true),
    // fences and walls round the fields, with ways through
    ...fence(-26, -72, 2, -72, [14]), ...fence(-26, -112, -26, -72, [18, 34]), ...fence(44, -28, 82, -28, [10, 28]), ...fence(82, -28, 82, -4, [12]), ...fence(-80, -44, -46, -44, [6, 26]), ...fence(-80, -44, -80, -18, [14]), ...fence(-80, -18, -46, -18, [18]), ...fence(56, -70, 80, -70, [12]), ...fence(56, -116, 56, -70, [10, 32]), ...fence(-84, -76, -84, -36, [8, 28]), ...fence(-112, -36, -84, -36, [14]),
    ...fence(14, -70, 38, -70, [12], 3, 1.2, 0.35), ...fence(14, -46, 38, -46, [8], 3, 1.2, 0.35), ...fence(14, -70, 14, -46, [12], 3, 1.2, 0.35), ...fence(8, -8, 28, -8, [10], 3, 1.2, 0.35), ...fence(-14, -14, -14, -2, [], 3, 1.2, 0.35),
    ...[[-20, -80], [-12, -86], [-20, -96], [-4, -78], [52, -20], [62, -14], [74, -20], [-70, -38], [-56, -26], [-66, -24], [62, -80], [74, -92], [64, -104], [-104, -44], [-92, -66], [-106, -68], [22, -52], [32, -64], [24, -62]].flatMap(([x, z], i) => bale(x, z, i % 4 === 3)), // hay in the fields
    ...COPSE.flatMap(([x, z], i) => tree(x, z, 3 + (i % 3) * 0.5, 1.9 + (i % 4) * 0.25, 2.6, 0.45)),
    hedge(-6, -24, 4, -24, 1.5), hedge(-34, -92, -34, -84, 1.5), hedge(92, -34, 92, -26, 1.5), hedge(-60, -96, -50, -96, 1.5), hedge(44, -108, 44, -100, 1.5),
    boulder(5, -4, 1.6, 1.2, 1.5), boulder(-6, -40, 1.5, 1.9, 1.7), boulder(14, -36, 1.4, 1.2, 1.4), boulder(-96, -56, 1.6, 1.3, 1.6), boulder(102, -20, 1.5, 1.8, 1.7), boulder(30, -90, 1.4, 1.4, 1.5), log(-24, -44, true), log(26, -34, false), log(108, -30, true), log(-76, -96, false), log(-30, -34, true),
    ...car(4, -84, false, 4), ...car(34, -40, true, 5),
  ]),
  ladders: [...siloLadder(-74, -60, 13), ...siloLadder(70.5, -58, 13.4), ...siloLadder(-112, -26, 13)],
  beds: beds([[-16, -106, 2.6], [-10, -98, 2.8], [-18, -88, 2.6], [-6, -86, 2.6], [50, -12, 2.6], [70, -10, 2.8], [-74, -30, 2.6], [-60, -38, 2.8], [-52, -22, 2.4], [60, -90, 2.8], [72, -80, 2.6], [68, -110, 2.8], [-98, -72, 2.6], [-108, -50, 2.6], [20, -58, 2.6], [30, -52, 2.4]]),
  spawns: [[0, -118], [0, 118], [-34, -114], [34, 114], [38, -114], [-38, 114], [12, -122], [-12, 122]], bases: [[-2, -120], [2, 120]],
  tanks: [[-38, -94, Math.PI], [36, -108, Math.PI], [-96, -31, Math.PI], [90, -66, Math.PI]].flatMap(([x, z, a]) => [[x, z, a], [-x, -z, a - Math.PI]]), roads: 24, road: (x, z) => lane(x, z) < 3.6,
  cars: cars([['codvee', -16, -118], ['codvee', 24, -122], ['track', 30, -115]]),
  haul: { // where crates come down, on either side; one team's depots (the other's are across from them); and what stands at home
    sites: [[-96, 0], [-48, -24], [48, 0], [-72, -24], [96, -24], [72, -24]], middle: [0, 0], depots: [[-48, -96], [48, -96]],
    cars: cars([['codvee', -16, -118], ['codvee', 24, -122], ['track', 30, -115], ['codvee', -46, -120], ['track', -6, -113], ['codvee', 8, -117], [undefined, -38, -94]]),
  },
  golds: [[-62.5, -105.5], [128.5, -14.5], [-54.5, -63.5], [107.5, -94.5], [53.5, -84.5], [-21.5, -35.5], [-8.5, -127.5], [-103.5, -19.5], [-30.5, -63.5], [20.5, -128.5], [-83.5, -98.5]].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  kegs: [[79.5, -35.5], [-17.5, -105.5], [-61.5, -82.5], [-127.5, -48.5], [-96.5, -5.5], [108.5, -55.5], [31.5, -14.5], [-77.5, -60.5], [66.5, -30.5], [17.5, -114.5], [23.5, -48.5], [-55.5, -126.5], [53.5, -49.5], [-95.5, -81.5], [83.5, -13.5], [67.5, -102.5], [80.5, -61.5], [-43.5, -100.5]].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  picks: [...twins('smg', 40.5, -34.5), ...twins('plate', -74.5, -75.5), ...twins('zap', 6.5, -106.5), ...twins('rail', -84.5, -12.5), ...twins('armor', 87.5, -96.5), ...twins('shell', -40.5, -51.5), ...twins('rocket', -114.5, -29.5), ...twins('smg', 84.5, -49.5), ...twins('saw', -47.5, -77.5), ...twins('mini', 43.5, -61.5), ...twins('armor', 47.5, -109.5), ...twins('rocket', -29.5, -6.5), ...twins('rail', -66.5, -50.5), ...twins('armor', -80.5, -126.5), ...twins('shell', 127.5, -43.5), ...twins('snipe', -128.5, -71.5), ...twins('shell', -110.5, -4.5), ...twins('plate', -33.5, -122.5), ...twins('smg', 0.5, -45.5), ...twins('armor', 27.5, -103.5), ...twins('zap', 62.5, -39.5), ...twins('rail', -107.5, -99.5), ...twins('rocket', 114.5, -76.5), ...twins('armor', -13.5, -77.5), ...twins('rocket', 5.5, -12.5), ...twins('rail', 93.5, -76.5), ...twins('zap', 59.5, -8.5), ...twins('snipe', 72.5, -128.5), ...twins('saw', 64.5, -61.5), ...twins('snipe', 102.5, -23.5), ...twins('mini', -98.5, -58.5), ...twins('rocket', -51.5, -23.5), ...twins('snipe', 19.5, -73.5), ...twins('armor', -30.5, -83.5), ...twins('rocket', -86.5, -29.5)],
  floor: [0.5, 0.7, 0.34], wall: [0.44, 0.5, 0.34], leaves: [[0.32, 0.56, 0.24], [0.42, 0.62, 0.24], [0.62, 0.56, 0.2], [0.3, 0.5, 0.28]],
  crates: [[0.72, 0.2, 0.16], [0.94, 0.92, 0.84], [0.56, 0.42, 0.3], [0.62, 0.6, 0.56], [0.92, 0.76, 0.32], [0.86, 0.66, 0.26], [0.56, 0.78, 0.9], [0.4, 0.6, 0.26], [0.46, 0.34, 0.26], [0.42, 0.4, 0.42], [0.76, 0.8, 0.82], [0.24, 0.56, 0.26]],
});
for (const m of HUGE) m.boxes.push(...m.rock);
MAPS.push(...HUGE);

// ---------- woods and gardens ----------
const MAZE = [[-17, -17, -3, -17], [3, -17, 17, -17], [-17, -17, -17, -8], [-17, -4.5, -17, 4.5], [-17, 8, -17, 17], [-11.5, -11.5, -1.5, -11.5], [2.5, -11.5, 11.5, -11.5], [-11.5, -11.5, -11.5, -9], [-6, -6, 1.5, -6], [-6, -6, -6, 2.5], [-3, -17, -3, -14.5], [6.5, -11.5, 6.5, -8.5], [-17, 0, -14.6, 0]];
MAPS.push(
  {
    id: 'forest', name: 'The Codwoods', levels: true, size: 44, rim: 3, tile: 1.35, // tall trees, weed to hide in, and houses up in the biggest of them
    height: flattened((x, z) => shore(x, z, 44, 9) * (0.5 * (1 + Math.cos(x * 0.21) * Math.cos(z * 0.24)) + twinHills(x, z, -17, 13, 3.6, 7) + twinHills(x, z, 24, 26, 3, 6.5) + twinHills(x, z, -34, -8, 2.4, 5)), [[-9, -9, 9, 9, 0.6], [15, -33, 30, -19, 0.8]], 5),
    paint: (x, z) => (Math.abs(z + 9 * Math.sin(x * 0.09)) < 1.7 || (Math.abs(x - 6 * Math.sin(z * 0.1)) < 1.5) ? [0.62, 0.5, 0.32] : null), // paths
    boxes: [
      { x: 0, z: 0, w: 1.6, d: 1.6, h: 9, look: BARK, bark: true }, { x: 0, z: 0, w: 6.5, d: 6.5, h: 13.6, under: 9, look: LEAF, leaf: true }, // the great tree
      ...both([
        ...deck(-6, -6, 6, -1.8, 3.3, { size: 3 }), ...deck(-6, -1.8, -1.8, 0, 3.3, { size: 2.2 }), ...deck(1.8, -1.8, 6, 0, 3.3, { size: 2.2 }), post(-5, -5, 2.9), post(5, -5, 2.9), post(0, -5, 2.9), post(-5, 0, 2.9), ...stairs(-12, -4.5, 1, 0, 3.3), // and a floor round it
        { x: 22, z: -26, w: 1.1, d: 1.1, h: 8, look: BARK, bark: true }, { x: 22, z: -26, w: 4.4, d: 4.4, h: 11.6, under: 8, look: LEAF, leaf: true, feet: 1.1 },
        ...deck(17, -31, 27, -21, 3.3, { size: 3.4 }), ...grid([-4.4, 4.4]).map(([i, j]) => post(22 + i, -26 + j, 2.9)), ...stairs(11, -23.5, 1, 0, 3.3), ...wall(17, -31, 27, -31, 4.2, [], 3.3, 3), ...wall(27, -30.8, 27, -21.2, 4.2, [], 3.3, 3), crate(19.5, -28.5, 0.8, 0.8, 1.1, 3.3),
        ...[[-7, -14, 4.2, 2.6], [8, -13, 3.6, 2.2], [-15, -9, 3.6, 2.3], [15, -7, 4.4, 2.7], [-20, -17, 4, 2.6], [-10, -22, 3.5, 2.2], [3, -23, 4.6, 2.8], [-26, -26, 4.2, 2.7], [-17, -32, 3.6, 2.3], [-3, -34, 4, 2.6], [10, -36, 3.6, 2.2], [33, -34, 4.4, 2.7], [35, -20, 3.6, 2.3], [27, -11, 4, 2.6], [37, -7, 3.6, 2.2], [-37, -34, 4, 2.4], [-38, -20, 3.6, 2.4], [-29, -12, 3.5, 2.2], [20, 0, 3.6, 2.3], [30, 2, 4.4, 2.7]].flatMap(([x, z, h, r]) => tree(x, z, h, r, 2.4 + r * 0.35, 0.36 + r * 0.05)),
        log(-13, -15.5, true), log(12, -18.5, false), log(-24, -21, false, 2), log(30.5, -16, true, 2), log(-31, -31, true), log(24, -4, false, 2),
        boulder(-4, -18.5, 1.4, 1.1, 1.5), boulder(8.5, -28, 1.2, 1.5, 1.6), boulder(-33, -26, 1.5, 1.2, 1.1), boulder(37.5, -27.5, 1.2, 1.6, 1.6), boulder(-22, -7, 1.2, 1.2, 1.5), boulder(38, 1, 1, 1.4, 1.2),
        hedge(-32, -17.5, -27, -17.5, 1.3), hedge(31, -27, 31, -23, 1.3), hedge(-9, -27.5, -4, -27.5, 1.3), hedge(17, -14, 21, -14, 1.3),
      ]),
    ],
    beds: beds([[-11, -11.5, 2.2], [11, -9, 2], [-2, -28, 2.4], [-23, -31, 2.4], [15.5, -36, 2], [32, -9, 2.4], [-33, -14, 2.2], [-15, -26, 2.2], [24, -36.5, 2], [38, -13.5, 2], [-17.5, -4, 2.2], [27, -3, 1.8], [6, -19, 2], [-37, -4, 2]]),
    golds: [[23.5, -0.5], [-23.5, 0.5], [14.5, -28.5], [-14.5, 28.5], [33.5, 10.5], [-33.5, -10.5], [-43.5, 28.5], [43.5, -28.5], [-25.5, 29.5, 4.1], [25.5, -29.5, 4.1]],
    kegs: [[13.5, -14.5], [-13.5, 14.5], [-21.5, -16.5], [21.5, 16.5], [-21.5, 41.5], [21.5, -41.5], [32.5, -18.5], [-32.5, 18.5], [20.5, 37.5], [-20.5, -37.5], [-42.5, -20.5], [42.5, 20.5], [2.5, 11.5], [-2.5, -11.5], [1.5, 26.5], [-1.5, -26.5]],
    picks: [...twins('snipe', 38.5, -34.5), ...twins('saw', 9.5, -2.5), ...twins('smg', -10.5, 38.5), ...twins('smg', 24.5, -24.5, 4.1), ...twins('mini', 6.5, -0.5), ...twins('rail', 5.5, -5.5, 3.9), ...twins('rocket', 27.5, 27.5), ...twins('armor', 43.5, -12.5), ...twins('shell', -18.5, 23.5, 4.1), ...twins('zap', 10.5, 40.5), ...twins('plate', 15.5, 27.5), ...twins('shell', -2.5, -2.5, 3.9), ...twins('armor', -13.5, -8.5)],
    floor: [0.44, 0.6, 0.3], wall: [0.36, 0.42, 0.26], crates: [[0.66, 0.48, 0.3], [0.7, 0.54, 0.34], [0.62, 0.46, 0.3], [0.56, 0.56, 0.54], [0.76, 0.6, 0.36], [0.6, 0.5, 0.34], [0.5, 0.7, 0.8], [0.26, 0.54, 0.22], [0.46, 0.31, 0.2]],
    leaves: [[0.26, 0.54, 0.22], [0.34, 0.62, 0.24], [0.5, 0.66, 0.24], [0.2, 0.46, 0.28], [0.86, 0.56, 0.2]],
  },
  {
    id: 'maze', name: 'The Hedge Maze', size: 22, rim: 0.4, // green walls, and rockets make their own way
    paint: (x, z) => (Math.max(Math.abs(x), Math.abs(z)) < 5 ? [0.86, 0.82, 0.72] : null),
    boxes: [
      box(0, 0, 1.7, 1.7, 1.1), box(0, 0, 0.7, 0.7, 2.4), // the fountain
      ...both([...MAZE.map((m) => hedge(...m)), ...tree(-19.8, -13, 3.2, 1.5, 2.2), ...tree(13.6, -14.3, 3.2, 1.5, 2.2), ...tree(-8.7, -8.7, 3.2, 1.6, 2.2), box(5.4, -3, 0.4, 1.2, 0.9)]),
    ].map((b, i) => (i < 2 ? { ...b, look: 3 } : b)),
    beds: beds([[-14.3, -8, 1.1], [9, -14.4, 1.2], [-3.6, -8.8, 1.1], [19.6, -4, 1.2]]),
    golds: [[-9.5, -19.5], [9.5, 19.5], [-18.5, -9.5], [18.5, 9.5], [-9.5, 20.5], [9.5, -20.5]],
    kegs: [[-7.5, 6.5], [7.5, -6.5], [6.5, 7.5], [-6.5, -7.5], [-21.5, 9.5], [21.5, -9.5]],
    picks: [...twins('snipe', 19.5, -13.5), ...twins('saw', -4.5, -4.5), ...twins('smg', 8.5, -13.5), ...twins('mini', -11.5, -1.5), ...twins('plate', 13.5, -12.5), ...twins('zap', 0.5, -10.5), ...twins('shell', -0.5, 3.5), ...twins('rail', -13.5, -13.5), ...twins('rocket', 6.5, -14.5), ...twins('armor', -14.5, 6.5)],
    kegs: [[-4.5, 5.5], [4.5, -5.5], [6.5, 8.5], [-6.5, -8.5], [-9.5, -21.5], [9.5, 21.5]],
    picks: [...twins('mini', 13.5, -6.5), ...twins('plate', -11.5, -0.5), ...twins('zap', 12.5, 14.5), ...twins('shell', -7.5, 21.5), ...twins('rail', -1.5, 11.5), ...twins('rocket', 15.5, -12.5), ...twins('armor', 3.5, 0.5)],
    floor: [0.56, 0.7, 0.38], wall: [0.62, 0.44, 0.36], crates: [[0.9, 0.86, 0.76], [0.6, 0.5, 0.4], [0.7, 0.6, 0.5], [0.82, 0.84, 0.86], [0.76, 0.6, 0.36], [0.6, 0.5, 0.34], [0.5, 0.7, 0.8], [0.24, 0.52, 0.24], [0.46, 0.31, 0.2]],
    leaves: [[0.24, 0.52, 0.24], [0.28, 0.56, 0.26], [0.22, 0.48, 0.22]],
  },
);

// ---------- small arenas for ranked ----------
// None of them square, all of them with somewhere to be above somebody. The hills carry slopes for running up; ladders are
// short cuts for people, since bots don't climb, so whatever is worth having can be got to by a slope or steps too.
const fixed = (list) => list.map((b) => ({ ...b, fixed: true })); // measured from 0, whatever the ground does
/** Rises from 0 to h as t goes from 0 to 1, at the same steepness all the way. */
const incline = (t, h) => h * Math.max(0, Math.min(1, t));
/** How far out we are in an oval a by b: 1 is its edge. */
const oval = (x, z, a, b) => Math.hypot(x / a, z / b);

const TIGHTS = [
  {
    id: 'light', name: 'The Lighthouse', levels: true, size: 22, rim: 0.6, // round: a rock with a tower on it, and a beach all the way round
    ...outline(22, (x, z) => Math.hypot(x, z) < 21),
    height: (x, z) => {
      const r = Math.hypot(x, z), turn = Math.atan2(z, x), gully = Math.exp(-((Math.sin(turn - 0.9) / 0.28) ** 2)); // two gentle ways up, and a steeper bank between them
      return 3.2 * (gully * incline((17 - r) / 7, 1) + (1 - gully) * ease((14 - r) / 3)) + 0.25 * (1 + Math.cos(x * 0.6) * Math.cos(z * 0.6)) * ease((r - 14) / 3);
    },
    paint: (x, z) => { const r = Math.hypot(x, z); return r < 9.5 ? [0.72, 0.76, 0.66] : r > 17.5 ? [0.92, 0.84, 0.62] : null; },
    boxes: [
      ...fixed([{ x: 0, z: 0, w: 4, d: 4, h: 6.5, look: 0 }, { x: 0, z: 0, w: 1.1, d: 1.1, h: 9.4, look: 1 }]),
      ...both([
        ...fixed(stairs(-10, -1.5, 1, 0, 6.5, 3.2).map(({ under, ...b }) => b)),
        ...fixed([{ x: -2.4, z: -3.9, w: 1.4, d: 0.1, h: 7.4, look: 0 }, { x: 3.9, z: -1.9, w: 0.1, d: 1.2, h: 7.4, look: 0 }]), // bits of railing
        crate(-6.5, 6, 1.3, 0.7, 1.6), crate(8, -3.5, 0.7, 1.4, 1.2), crate(-2, -17.2, 1.7, 0.7, 1.7), crate(-15.2, -9.2, 0.8, 1.2, 1.5), crate(15.5, -8.5, 1.2, 1.2, 1.1), crate(-18, 2.5, 0.7, 1.7, 1.7), crate(8.2, -15, 0.8, 1.4, 1.7),
      ]),
    ],
    ladders: [{ x: 1.5, z: 5.7, dx: 0, dz: -1, top: 6.5 }, { x: -1.5, z: -5.7, dx: 0, dz: 1, top: 6.5 }],
    spawns: [[-12, -12.5], [12, 12.5], [12.5, -12], [-12.5, 12], [4.5, -17.5], [-4.5, 17.5], [17.5, 5.5], [-17.5, -5.5]], bases: [[0, -19], [0, 19]],
    picks: [...twins('rail', -2.5, 2.5, 6.5), ...twins('armor', -2.5, -0.5, 6.5), ...twins('shell', -6.5, -18.5), ...twins('smg', -2.5, -13.5), ...twins('plate', 2.5, -9.5), ...twins('rocket', -12.5, -0.5), ...twins('mini', 8.5, -7.5), ...twins('zap', 18.5, -6.5), ...twins('snipe', -2.5, -8.5), ...twins('saw', 13.5, -4.5)],
    golds: [[-10.5, 10.5], [10.5, -10.5]],
    kegs: [[-7.5, -7.5], [7.5, 7.5], [16.5, 0.5], [-16.5, -0.5]],
    floor: [0.62, 0.66, 0.5], wall: [0.4, 0.5, 0.56], crates: [[0.96, 0.95, 0.9], [0.95, 0.35, 0.25], [0.8, 0.78, 0.7], [0.5, 0.52, 0.52], [0.7, 0.5, 0.32], [0.3, 0.5, 0.62]],
  },
  {
    id: 'arena', name: 'The Codosseum', levels: true, size: 22, rim: 3.9, // oval: banks of seats round a sandy floor, with a bridge across it
    ...outline(22, (x, z) => oval(x, z, 21.5, 18) < 1),
    height: (x, z) => {
      const out = oval(x, z, 21.5, 18), up = Math.max(0, Math.min(2.999, (out - 0.52) / 0.125)), turn = Math.atan2(z / 18, x / 21.5); // and four aisles that are ramps
      const seats = 1.3 * (Math.floor(up) + ease((up % 1) / 0.3)), ramp = incline((out - 0.44) / 0.4, 3.9), aisle = Math.max(Math.exp(-((Math.sin(turn - 0.85) / 0.2) ** 2)), Math.exp(-((Math.sin(turn + 0.85) / 0.2) ** 2)));
      return seats * (1 - aisle) + ramp * aisle;
    },
    paint: (x, z) => (oval(x, z, 21.5, 18) < 0.5 ? [0.93, 0.82, 0.58] : null),
    boxes: [
      ...fixed(deck(-18, -1.5, 18, 1.5, 4.1, { size: 3, look: 1 })), ...fixed([{ x: -16.4, z: 0, w: 1.7, d: 1.5, h: 3.7, look: 3 }, { x: 16.4, z: 0, w: 1.7, d: 1.5, h: 3.7, look: 3 }, { x: 0, z: 0, w: 1.4, d: 1.1, h: 3.7, look: 3 }, { x: 0, z: 0, w: 1, d: 0.6, h: 5.3, look: 4 }]),
      ...both([
        ...fixed([post(-6, 0, 3.7, 0, 0.6)]), ...fixed(wall(-13, -1.5, -4, -1.5, 5, [], 4.1, 3)),
        ...[[-3.6, -5.6], [3.6, -5.6], [-8, -4.4], [8, -4.4]].map(([x, z], i) => ({ x, z, w: 0.6, d: 0.6, h: [3.4, 1.7, 1.2, 3.4][i], look: 3 })), // columns, some of them broken
        crate(0, -8.2, 1.7, 0.6, 1.2), crate(-6.5, -14.2, 1.2, 0.5, 1.3), crate(7.5, -13.6, 1.2, 0.5, 1.6), crate(17.6, -5.5, 0.5, 1.2, 1.5), crate(-16.6, -7, 0.6, 1, 1.2),
      ]),
    ],
    spawns: [[-12, -12.5], [12, 12.5], [12.5, -12], [-12.5, 12], [18, -3.5], [-18, 3.5], [2, -16], [-2, 16]], bases: [[-18, -4], [18, 4]],
    picks: [...twins('rail', 3.5, 0.2, 4.1), ...twins('rocket', -14.5, -0.5, 4.1), ...twins('shell', -6.5, -16.5), ...twins('smg', -2.5, -11.5), ...twins('plate', -16.5, -9.5), ...twins('armor', 0.5, -5.5), ...twins('mini', 6.5, -11.5), ...twins('zap', -8.5, -7.5), ...twins('snipe', 16.5, -8.5), ...twins('saw', 5.5, -4.5)],
    golds: [[-10, 0.5], [10, -0.5]],
    kegs: [[-5, -2.6], [5, 2.6], [11.5, -4], [-11.5, 4]],
    floor: [0.78, 0.68, 0.52], wall: [0.7, 0.58, 0.44], crates: [[0.88, 0.8, 0.66], [0.8, 0.7, 0.56], [0.75, 0.65, 0.5], [0.94, 0.9, 0.8], [0.7, 0.35, 0.28], [0.6, 0.45, 0.32]],
  },
  {
    id: 'wreck', name: 'The Shipwreck', levels: true, size: 22, rim: 0.5, // six-sided: a ship snapped in two, with sand banked up to each broken end
    ...outline(22, (x, z) => Math.abs(x) < 19 && Math.abs(x) * 0.62 + Math.abs(z) < 23),
    height: (x, z) => {
      const bank = (a, b) => { const side = ease((4.6 - Math.abs(a + 5)) / 1.6); return b < -1.4 ? 0 : side * incline((8 - b) / 8.4, 3.3); }; // up from the open sand to the bow half's deck
      return Math.max(bank(x, z), bank(-x, -z)) + 0.3 * (1 + Math.sin(x * 0.45) * Math.sin(z * 0.45)) * ease((Math.abs(x) - 9.5) / 3);
    },
    boxes: both([
      // the bow half: its hull comes to a point, there is a hold inside with two ways in, and a deck on top
      ...fixed([
        ...wall(-8.5, -11, -8.5, -1.8, 2.9, [-5.5], 0, 0), ...wall(-1.5, -11, -1.5, -1.8, 2.9, [-7.5], 0, 0),
        ...wall(-7.5, -13, -7.5, -11.2, 2.9, [], 0, 0), ...wall(-2.5, -13, -2.5, -11.2, 2.9, [], 0, 0), ...wall(-6.5, -15, -6.5, -13.2, 2.9, [], 0, 0), ...wall(-3.5, -15, -3.5, -13.2, 2.9, [], 0, 0), ...wall(-6.3, -15, -3.7, -15, 2.9, [], 0, 0),
        ...deck(-8.7, -11, -1.3, -1.2, 3.3, { size: 3 }), ...deck(-7.7, -13, -2.3, -11, 3.3, { size: 3 }), ...deck(-6.7, -15.2, -3.3, -13, 3.3, { size: 3 }),
        ...wall(-8.6, -11, -8.6, -5, 4.2, [], 3.3, 0), ...wall(-6.6, -15, -3.4, -15, 4.2, [], 3.3, 0), // what is left of the rail
        { x: -5, z: -7.4, w: 0.35, d: 0.35, h: 9, look: 8, bark: true }, ...deck(-6.2, -8.6, -3.8, -6.2, 6.6, { size: 3 }), // the mast, and a crow's nest
        { x: -5, z: -1.5, w: 3.3, d: 0.3, h: 2.9, look: 0 }, // the bulkhead, which the sand is against
        { x: -3.2, z: -11.6, w: 0.8, d: 0.6, h: 4.4, under: 3.3, look: 5 },
      ]),
      crate(-13.5, -5, 0.8, 1.6, 1.7), crate(-12, 5.5, 1.5, 0.7, 1.2), crate(12.5, -10.5, 1.4, 0.8, 1.7), crate(4.5, -14, 0.8, 1.5, 1.3), crate(-16.5, 0.8, 0.7, 1.3, 1.2), crate(4, -18.2, 1.4, 0.7, 1.6), log(9.5, -5.2, false, 1.8),
    ]),
    ladders: [[-10.2, -9, 1, 3.3], [0.2, -4.2, -1, 3.3]].flatMap(([x, z, dx, top]) => [{ x, z, dx, dz: 0, top }, { x: -x, z: -z, dx: -dx, dz: 0, top }]),
    spawns: [[-14, -12.5], [14, 12.5], [14.5, -6], [-14.5, 6], [7.5, -15.5], [-7.5, 15.5], [-15.5, -8], [15.5, 8]], bases: [[-13, -12], [13, 12]],
    picks: [...twins('rail', -5, -10, 3.3), ...twins('rocket', -7.5, -4.5, 3.3), ...twins('shell', -8.5, -16.5), ...twins('smg', 1.5, -10.5), ...twins('plate', 4.5, -0.5), ...twins('armor', 6.5, -6.5), ...twins('mini', -16.5, -1.5), ...twins('zap', 2.5, -21.5), ...twins('snipe', -2.5, -5.5, 3.3), ...twins('saw', 2.5, -4.5)],
    golds: [[-13.5, 8], [13.5, -8]],
    kegs: [[-11, 1], [11, -1], [-0.5, -16.5], [0.5, 16.5]],
    floor: [0.9, 0.8, 0.58], wall: [0.36, 0.52, 0.6], crates: [[0.5, 0.34, 0.24], [0.66, 0.48, 0.32], [0.6, 0.44, 0.3], [0.5, 0.5, 0.5], [0.72, 0.5, 0.3], [0.8, 0.62, 0.3], [0.5, 0.7, 0.8], [0.3, 0.5, 0.3], [0.44, 0.3, 0.2]],
  },
  {
    id: 'roofs', name: 'The Rooftops', levels: true, size: 22, rim: 0, // a Z of streets: two flat-roofed houses with a crooked bridge between, and an alley under it
    ...outline(22, (x, z) => Math.abs(z) < 19 && !(x > 7 && z < -9) && !(x < -7 && z > 9)),
    paint: (x, z) => (Math.abs(x) < 2.6 || Math.abs(z) > 12.4 ? [0.42, 0.42, 0.46] : null),
    boxes: [
      ...both([
        ...house(-10, -5, 6, 5, 1, 0).filter((b) => b.under !== 3.3 || b.h !== 4.2),
        ...wall(-16, -10, -4, -10, 4.2, [], 3.3, 0), ...wall(-16, -9.8, -16, -3, 4.2, [], 3.3, 0), ...wall(-4, -9.8, -4, -5.4, 4.2, [], 3.3, 0), // half of the wall round the roof
        ...deck(-3.8, -4, 1.2, -1.4, 3.3, { size: 2.6, look: 1 }), ...deck(-1.2, -1.4, 1.2, 0, 3.3, { size: 2.4, look: 1 }),
        ...wall(-1, -4, 1.2, -4, 4.2, [], 3.3, 3),
        { x: -6.3, z: -8.2, w: 1.4, d: 1, h: 5, under: 3.3, look: 3 }, // a water tank
        ...car(9, -7, false, 11), ...car(-11, 2, true, 12), crate(3.2, -9.5, 0.8, 1.6, 1.7), crate(-3, -14.6, 1.6, 0.8, 1.2), crate(20.8, -7.4, 0.7, 1.2, 1.7), crate(-19.2, -4, 0.7, 1.6, 1.2), crate(-12, -13.8, 1.5, 0.7, 1.7), crate(4.2, -14, 0.7, 1.2, 1.2),
      ]),
    ],
    ladders: [{ x: -17.7, z: -7, dx: 1, dz: 0, top: 3.3 }, { x: 17.7, z: 7, dx: -1, dz: 0, top: 3.3 }, { x: -2.3, z: -7.4, dx: -1, dz: 0, top: 3.3 }, { x: 2.3, z: 7.4, dx: 1, dz: 0, top: 3.3 }],
    spawns: [[-19, -14.5], [19, 14.5], [1, -14], [-1, 14], [19, -6.5], [-19, 6.5], [-19, 0.5], [19, -0.5]], bases: [[-18, -14], [18, 14]],
    picks: [...twins('rail', 0, -2.7, 3.3), ...twins('rocket', -11.5, -2.5, 3.3), ...twins('shell', 6.5, -11.5), ...twins('smg', -21.5, -8.5), ...twins('plate', -7.5, -8.5), ...twins('armor', -6.5, -1.5), ...twins('mini', -14.5, -5.5), ...twins('zap', 5.5, -5.5), ...twins('snipe', -4.5, -12.5), ...twins('saw', -11.5, -1.5)],
    golds: [[-14, 5.5], [14, -5.5]],
    kegs: [[-1.6, -6], [1.6, 6], [12, -6.5], [-12, 6.5]],
    floor: [0.72, 0.68, 0.62], wall: [0.56, 0.44, 0.4], crates: [[0.9, 0.78, 0.62], [0.68, 0.5, 0.38], [0.6, 0.56, 0.52], [0.5, 0.54, 0.6], [0.86, 0.5, 0.3], [0.36, 0.55, 0.6], [0.55, 0.84, 0.95], [0.3, 0.6, 0.26], [0.5, 0.34, 0.22], [0.78, 0.42, 0.32], [0.42, 0.62, 0.6], [0.86, 0.26, 0.26], [0.28, 0.44, 0.8]],
  },
  {
    id: 'quarry', name: 'The Quarry', levels: true, size: 24, rim: 3.6, // a diamond: benches down into a pit, with a stack of rock left standing in the middle
    ...outline(24, (x, z) => Math.abs(x) + Math.abs(z) < 29),
    height: (x, z) => {
      const d = (Math.abs(x) + Math.abs(z)) * 0.7071, up = Math.max(0, Math.min(2.999, (d - 7) / 3.4)), way = Math.exp(-(((z - 0.25 * x) / 2.6) ** 2)); // a haul road up each side
      const lip = 3.6 * ease((Math.abs(z) - 15.5) / 1.2) * ease((3.6 - Math.abs(x)) / 1.4); // where the planks rest
      return Math.max(lip, 1.2 * (Math.floor(up) + ease((up % 1) / 0.3)) * (1 - way) + incline((Math.abs(x) - 6) / 13, 3.6) * way);
    },
    boxes: [
      ...fixed([{ x: 0, z: 0, w: 3, d: 3, h: 3.6, look: 3 }, { x: 0, z: 0, w: 1.2, d: 0.7, h: 5.1, look: 0 }]),
      ...both([
        ...fixed(deck(-1.4, -17, 1.4, -2.8, 3.9, { size: 2.6, look: 1 })), ...fixed([post(0, -8, 3.5, 0, 0.5), { x: 0, z: -16.2, w: 1.4, d: 0.8, h: 3.5, look: 3 }]), // planks from the rim to the stack
        crate(-5.5, -5, 1.2, 1.2, 1.5), crate(6, -4.2, 0.8, 1.6, 1.7), crate(-10.5, -8, 1.4, 0.7, 1.4), crate(9.5, -9, 0.7, 1.4, 1.7), crate(-15.5, -3.8, 0.7, 1.4, 1.6), crate(4.5, -14.5, 1.3, 0.7, 1.2), crate(-4.5, -17.5, 0.8, 1.2, 1.5), boulder(15.5, -6.5, 1.1, 1.1, 1.3),
      ]),
    ],
    ladders: [{ x: 4.7, z: 1, dx: -1, dz: 0, top: 3.6 }, { x: -4.7, z: -1, dx: 1, dz: 0, top: 3.6 }],
    spawns: [[-12, -13], [12, 13], [13, -12], [-13, 12], [20.5, -3.5], [-20.5, 3.5], [3.5, -21], [-3.5, 21]], bases: [[-4, -20], [4, 20]],
    picks: [...twins('rail', 2.1, -1.8, 3.6), ...twins('rocket', -6.5, -20.5), ...twins('shell', 8.5, -17.5), ...twins('smg', -2.5, -15.5), ...twins('plate', -20.5, -6.5), ...twins('armor', 4.5, -7.5), ...twins('mini', -14.5, -7.5), ...twins('zap', -16.5, -1.5), ...twins('snipe', -23.5, -1.5), ...twins('saw', -8.5, -5.5)],
    golds: [[-9, 0.5], [9, -0.5]],
    kegs: [[-3.5, -8.5], [3.5, 8.5], [15.5, 0.5], [-15.5, -0.5]],
    floor: [0.72, 0.56, 0.42], wall: [0.52, 0.38, 0.3], crates: [[0.84, 0.72, 0.56], [0.72, 0.56, 0.38], [0.6, 0.5, 0.42], [0.62, 0.5, 0.42], [0.92, 0.72, 0.25], [0.45, 0.5, 0.54]],
  },
];
// Two that are cut out of solid rock, so that most of the plan is rooms and the ways between them.
/** Rooms [x0, z0, x1, z1, height] and passages [x0, z0, x1, z1, from, to], which slope along whichever way they are longer. Each has its twin. */
const plan = (rooms, ways) => {
  const all = [...rooms.map((r) => [...r.slice(0, 5), r[4]]), ...ways].flatMap(([a, b, c, d, p, q]) => [[a, b, c, d, p, q], [-c, -d, -a, -b, q, p]]);
  const off = ([a, b, c, d], x, z) => Math.hypot(Math.max(0, a - x, x - c), Math.max(0, b - z, z - d));
  return {
    inside: (x, z) => all.some((r) => off(r, x, z) === 0),
    height: (x, z) => { // where several meet, the first counts for most, and it eases from one to the other
      let sum = 0, of = 0;
      for (const r of all) { const [a, b, c, d, p, q] = r, t = c - a > d - b ? (x - a) / (c - a) : (z - b) / (d - b), w = 1 / (0.02 + off(r, x, z) ** 3); sum += w * (p + (q - p) * Math.max(0, Math.min(1, t))); of += w; }
      return sum / of;
    },
  };
};
const SEWER = plan([
  [-24, -26, -10, -14, 2.8], // the cistern
  [8, -24, 22, -12, 0], // the pump room
  [-6, -6, 6, 6, 0], // where it all meets
  [-26, -6, -14, 4, 1.4], // the workshop
], [
  [-10, -22, 8, -18, 2.8, 0], // cistern to pumps, straight down
  [-2, -18, 2, -6, 1.4, 0], // and off it to the middle
  [-22, -14, -18, -6, 2.8, 1.4], [16, -12, 20, -4, 0, 1.4], [-14, -4, -6, 0, 1.4, 0],
  [-12, -14, -8, -8, 2.8, 2.6], [-12, -10, -2, -6, 2.6, 1], // the way round behind, ending above the middle
  [8, -12, 12, -2, 0, 0], [6, -6, 12, -2, 0, 0], [22, -20, 26, -16, 0, 0.7], [22, -20, 26, -4, 0.7, 1.4], // a dog-leg to the middle, and the long way round the outside. None is narrower than 4 m: bots need two squares
]);
// The caves: chambers [x, z, how wide, height], and tunnels between them.
const CAVES = [[0, 0, 6.2, 0], [-11, -13, 5.4, 3.4], [8, -15, 4.8, 1.2], [-19, 1, 4.8, 2], [11, 13, 5.4, 3.4], [-8, 15, 4.8, 1.2], [19, -1, 4.8, 2]];
const TUNNELS = [[0, 1, 2.9], [0, 2, 2.8], [1, 2, 2.9], [1, 3, 2.8], [3, 5, 2.9], [0, 3, 2.9], [0, 4, 2.9], [0, 5, 2.8], [4, 5, 2.9], [4, 6, 2.8], [6, 2, 2.9], [0, 6, 2.9]].map(([a, b, r]) => [CAVES[a], CAVES[b], r]); // under 2.7 wide, a slanting one pinches shut for bots
const along = (x, z, [p, q]) => { const dx = q[0] - p[0], dz = q[1] - p[1]; return Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz))); };
const cave = {
  inside: (x, z) => CAVES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || TUNNELS.some((t) => fromLine(x, z, t[0][0], t[0][1], t[1][0], t[1][1]) < t[2]),
  height: (x, z) => {
    let sum = 0, of = 0;
    const add = (d, h) => { const w = 1 / (0.05 + Math.max(0, d) ** 3); sum += w * h; of += w; };
    for (const [a, b, r, h] of CAVES) add(Math.hypot(x - a, z - b) - r * 0.75, h);
    for (const t of TUNNELS) { const [p, q] = t, far = Math.hypot(q[0] - p[0], q[1] - p[1]), u = along(x, z, t) * far; add(fromLine(x, z, p[0], p[1], q[0], q[1]) - 0.5 + 1.2, p[3] + (q[3] - p[3]) * Math.max(0, Math.min(1, (u - p[2]) / (far - p[2] - q[2])))); }
    return sum / of;
  },
};
/** The top of a doorway, for a passage to go under. */
const lintel = (x, z, w, d, y, high = 2.5) => ({ x, z, w, d, h: y + high + 0.9, under: y + high, look: 0, fixed: true });
TIGHTS.push(
  {
    id: 'sewer', name: 'The Sewers', levels: true, size: 28, rim: 3.4, // four rooms a side, joined by sloping passages, with a narrow way round and a long one
    ...outline(28, SEWER.inside), height: SEWER.height,
    paint: (x, z) => (Math.abs(x) < 6 && Math.abs(z) < 6 ? (Math.hypot(x, z) < 3.4 ? [0.34, 0.6, 0.5] : [0.6, 0.62, 0.58]) : null),
    boxes: both([
      ...fixed([lintel(-10, -20, 0.4, 2, 2.6), lintel(8, -20, 0.4, 2, 0.1), lintel(-20, -14, 2, 0.4, 2.7), lintel(18, -12, 2, 0.4, 0.1), lintel(-14, -2, 0.4, 2, 1.4), lintel(0, -6, 2, 0.4, 0.1)]),
      ...fixed([{ x: -4.4, z: -3.4, w: 0.6, d: 0.6, h: 4.2, look: 3 }, { x: 2.8, z: -4, w: 0.6, d: 0.6, h: 4.2, look: 3 }]), // pillars in the middle
      ...fixed(deck(-24, -26, -20, -14.4, 6.1, { size: 3, look: 1 })), ...fixed(stairs(-14, -24.5, -1, 0, 6.1, 2.8)), ...fixed([{ x: -20.3, z: -20.5, w: 0.2, d: 2.4, h: 7, under: 6.1, look: 3 }, post(-20.6, -15.2, 5.7), post(-20.6, -20, 5.7)]), // a gantry over the cistern
      crate(-11.4, -24.4, 0.8, 1, 1.7), crate(21, -14.6, 0.7, 1.3, 1.7), crate(17.5, -21.6, 1.5, 0.7, 1.2), crate(10.5, -16, 0.7, 0.9, 1.4), crate(-21, -1.4, 0.7, 1.6, 1.7), crate(-17, 1.8, 1.3, 0.7, 1.2), crate(2.2, -1.9, 0.8, 0.8, 1.2), crate(0, -13, 0.7, 0.7, 1.4),
    ]),
    picks: [...twins('rail', -4, -0.5), ...twins('rocket', -22.5, -24.5, 6.1), ...twins('shell', -6.5, -20.5), ...twins('smg', -0.5, -20.5), ...twins('plate', -21.5, -20.5, 6.1), ...twins('armor', -0.5, -5.5), ...twins('mini', 5.5, -19.5), ...twins('zap', 15.5, -18.5), ...twins('snipe', -11.5, -16.5), ...twins('saw', 7.5, -4.5)],
    golds: [[-24.5, 2.5], [24.5, -2.5]], kegs: [[-11, -16], [11, 16], [9, -13.4], [-9, 13.4]],
    spawns: [[-22, -16.5], [22, 16.5], [11, -22.5], [-11, 22.5], [-24.5, -4], [24.5, 4], [20.6, -22.7], [-20.6, 22.7]], bases: [[-18, -16.5], [18, 16.5]],
    floor: [0.56, 0.58, 0.54], wall: [0.5, 0.44, 0.38], crates: [[0.7, 0.62, 0.52], [0.6, 0.62, 0.62], [0.56, 0.56, 0.54], [0.5, 0.46, 0.42], [0.4, 0.56, 0.42], [0.76, 0.5, 0.28]],
  },
  {
    id: 'caves', name: 'The Caves', levels: true, size: 26, rim: 3.6, // seven chambers at different heights, and a dozen tunnels
    ...outline(26, cave.inside), height: cave.height,
    paint: (x, z) => (Math.hypot(x, z) < 3.4 ? [0.36, 0.7, 0.74] : null),
    boxes: both([
      ...fixed([{ x: -2.6, z: -3.4, w: 0.8, d: 0.8, h: 3.6, look: 3 }, { x: 3.4, z: -2.2, w: 0.7, d: 0.7, h: 2.6, look: 3 }]),
      boulder(-15.4, -13, 0.7, 0.9, 1.6), boulder(-11, -17.5, 1, 0.7, 1.4), boulder(12, -15.5, 0.6, 0.9, 1.5), boulder(4.1, -14.6, 0.6, 0.8, 1.2), boulder(-20.6, 2.4, 0.9, 0.9, 1.6), boulder(-17.4, -0.8, 0.8, 0.7, 1.1),
    ]),
    picks: [...twins('rail', -1.5, 2), ...twins('rocket', -8.5, -7.5), ...twins('shell', -2.5, -14.5), ...twins('smg', 3.5, -10.5), ...twins('plate', -15.5, -4.5), ...twins('armor', -7.5, -0.5), ...twins('mini', 14.5, -8.5), ...twins('zap', 13.5, -1.5), ...twins('snipe', -3.5, -5.5), ...twins('saw', 4.5, -5.5)],
    golds: [[-21.5, -0.5], [21.5, 0.5]], kegs: [[-16.5, -6], [16.5, 6], [-1.5, -14], [1.5, 14]],
    spawns: [[-8.5, -14], [8.5, 14], [10.5, -13.5], [-10.5, 13.5], [-18.5, 4], [18.5, -4], [-13.5, -11.5], [13.5, 11.5]], bases: [[-11, -14], [11, 14]],
    floor: [0.5, 0.46, 0.52], wall: [0.38, 0.32, 0.4], crates: [[0.6, 0.5, 0.42], [0.6, 0.46, 0.34], [0.56, 0.5, 0.56], [0.5, 0.44, 0.52], [0.6, 0.5, 0.42], [0.5, 0.56, 0.6]],
  },
);
for (const m of TIGHTS) { m.tight = true; m.boxes.push(...m.rock); }
MAPS.push(...TIGHTS);

// Fish in a Barrel: a round one, open at the top. Two paths climb the inside of the staves, one turn each, starting on opposite
// sides, so one is always half a storey-and-a-half above the other. Where each is level with the other's middle a bridge crosses.
const TURN = 20, RISE = 0.38, STAVES = 21.5, LEDGE = 15.4; // steps in a turn, how high each is, how far out the wall is, and the inner edge of the paths
/** How high the first path is at x, z. The second is the same, seen from the other side. */
const climb = (x, z) => (Math.floor((((Math.atan2(z, x) / 6.28319) % 1) + 1) % 1 * TURN) + 1) * RISE;
const spiral = () => {
  const out = [], n = Math.ceil(STAVES), row = [];
  for (let j = -n; j < n; j++) for (let i = -n, from = null; i <= n; i++) { // strips of squares at one height, each joined to the same strip in the row before
    const r = Math.hypot(i + 0.5, j + 0.5), h = i < n && r < STAVES + 0.7 && r > LEDGE ? climb(i + 0.5, j + 0.5) : 0;
    if (from && h !== from[1]) { const same = row.find((q) => q[0] === from[0] && q[1] === i && q[2] === from[1] && q[4] === j); if (same) same[4] = j + 1; else row.push([from[0], i, from[1], j, j + 1]); from = null; }
    if (h && !from) from = [i, h];
  }
  for (const [a, b, h, c, d] of row) out.push({ x: (a + b) / 2, z: (c + d) / 2, w: (b - a) / 2, d: (d - c) / 2, h, look: Math.round(h / RISE) % 2, fixed: true, ...(h > 2.1 ? { under: h - 0.45 } : {}) });
  return out;
};
/** Something on the path, at an angle in turns: [x, z, height], in the middle of a square. */
const onPath = (turn, r = 19) => { const [x, z] = [Math.cos(turn * 6.28319), Math.sin(turn * 6.28319)].map((v) => Math.floor(v * r) + 0.5); return [x, z, climb(x, z)]; };
const parapet = (turn) => { const [x, z, y] = onPath(turn, 16.3); return crate(x, z, 0.35, 0.35, 1.1, y); };
const BARREL = {
  id: 'barrel', name: 'Fish in a Barrel', levels: true, size: 23, rim: 12, barrel: STAVES,
  ...outline(23, (x, z) => Math.hypot(x, z) < STAVES, 1),
  paint: (x, z) => (Math.hypot(x, z) < 5 ? [0.36, 0.6, 0.66] : Math.abs(((x + 40) % 3.2) - 1.6) < 0.35 ? [0.42, 0.28, 0.17] : null), // boards, and what is left in the bottom
  boxes: both([
    ...spiral(),
    ...deck(-17, -1.5, 0, 1.5, 10 * RISE, { size: 3.4, look: 2 }).map((b) => ({ ...b, fixed: true })), ...deck(-17, -1.5, 0, 1.5, TURN * RISE, { size: 3.4, look: 2 }).map((b) => ({ ...b, fixed: true })), // half of each bridge
    ...deck(-4.5, -4.5, 0, -1.5, 10 * RISE, { size: 2.6, look: 2 }).map((b) => ({ ...b, fixed: true })), ...deck(0, -4.5, 4.5, -1.5, 10 * RISE, { size: 2.6, look: 2 }).map((b) => ({ ...b, fixed: true })), // and room to stand in the middle of the lower one
    ...[[-3, -3], [3, -3]].map(([x, z]) => ({ x, z, w: 0.45, d: 0.45, h: 10 * RISE - 0.4, look: 3, fixed: true })),
    ...[0.13, 0.175, 0.225, 0.325, 0.375, 0.425, 0.475, 0.625, 0.675, 0.725, 0.775, 0.875, 0.925].map(parapet),
    crate(-3.4, -3.6, 0.6, 0.5, 1.1, 10 * RISE), crate(-8.5, 0.9, 0.6, 0.3, 1.1, TURN * RISE),
    crate(-9, -7.5, 1.5, 0.8, 2.2), crate(2.5, -11, 0.8, 1.6, 2.2), crate(9.5, -5, 0.9, 1.4, 2.2), crate(-1.5, -9.5, 1.1, 0.6, 1.2), crate(9.5, -8.6, 1.2, 0.6, 1.7), crate(-6.8, -2.6, 0.6, 1.4, 2.2), crate(-12, -1, 0.7, 1, 1.2), crate(0, -7, 1.2, 0.6, 1.1),
  ]),
  picks: [...twins('rail', -0.5, -0.5, TURN * RISE), ...twins('snipe', ...onPath(0.775)), ...twins('rocket', ...onPath(0.525)), ...twins('armor', -0.5, -3.5, 10 * RISE), ...twins('shell', ...onPath(0.225)), ...twins('smg', -6.5, -11.5), ...twins('mini', ...onPath(0.675)), ...twins('zap', 6.5, -7.5), ...twins('plate', -11.5, -4.5), ...twins('saw', 2.5, -13.5)],
  golds: [[-4.5, -5.5], [4.5, 5.5], [...onPath(0.875)], [-onPath(0.875)[0], -onPath(0.875)[1], onPath(0.875)[2]]],
  kegs: [[-8.5, -1.5], [8.5, 1.5], [-4.5, -8.5], [4.5, 8.5], [3.5, -6.5], [-3.5, 6.5], [3.5, -1.5], [-3.5, 1.5]],
  spawns: [[-5.5, -12.5], [5.5, 12.5], ...[0.275, 0.575, 0.825].flatMap((t) => { const [x, z, y] = onPath(t, 18.6); return [[x, z, y], [-x, -z, y]]; })], bases: [[0, -13], [0, 13]], sites: [[-4.5, 11.5], [12.5, 3.5]], // its floor has no clearing big enough for one to be found
  floor: [0.52, 0.36, 0.22], wall: [0.6, 0.4, 0.23], crates: [[0.66, 0.45, 0.26], [0.58, 0.38, 0.21], [0.78, 0.6, 0.38], [0.42, 0.42, 0.46], [0.86, 0.7, 0.3], [0.72, 0.36, 0.26]],
};
BARREL.boxes.push(...BARREL.rock);
MAPS.push(BARREL);

/** The test range: not one of the arenas to pick. targets: cod that stay put. sway: how far one goes to and fro. */
export const RANGE = {
  id: 'range', name: 'The Test Range', levels: true, size: 70, rim: 2, tile: 1.9, grain: 1.35,
  // Level in the middle and the west; to the east, hills to roll over, a bank too steep for comfort, and a trench; to the north, a long lane.
  height: (x, z) => {
    const out = shore(x, z, 70, 9), east = ease((x - 33) / 9) * out, line = Math.abs(z - 47 - 3 * Math.sin(x * 0.13));
    const hills = 1.5 * (1 + Math.cos(x * 0.2 + z * 0.06)) + 1.3 * (1 + Math.cos(z * 0.17 - x * 0.05)) + 5 * Math.exp(-((x - 54) ** 2 + (z + 36) ** 2) / 170) + 3.4 * ease((x - 52) / 5) * ease((22 - Math.abs(z - 12)) / 6);
    return east * hills + 2.2 * ease((line - 1.5) / 1.8) * ease((12 - line) / 4) * ease((22 - Math.abs(x - 6)) / 5) * out;
  },
  paint: (x, z) => (Math.abs(x + 33) < 4.5 && z > -60 && z < 58 ? (Math.abs(x + 33) < 0.35 ? [0.8, 0.78, 0.6] : [0.42, 0.43, 0.47]) : Math.abs(x) < 9 && z < -20 && Math.abs(((z + 200) % 10) - 5) < 0.45 ? [0.86, 0.84, 0.72] : x > 38 ? [0.44, 0.62, 0.36] : null), // a street, and a stripe every ten metres down the lane
  boxes: [
    ...wall(-19, 12, -11, 12, 3.3, [-13]), // walls to knock about
    ...wall(-19, 6, -11, 6, 3.3), ...wall(-19, 6.2, -19, 11.8, 3.3), ...wall(-11, 6.2, -11, 11.8, 3.3),
    ...grid([-3, 3]).map(([x, z]) => post(-17 + x, -13 + z, 2.9, 0, 0.5)), ...deck(-21, -17, -13, -9, 3.3), ...stairs(-7, -12.5, -1, 0, 3.3), // a floor to bring down
    crate(8, 13, 1.4, 0.8, 1.1), crate(19, -8, 1.6, 1.6, 2.2), crate(16, -8, 1, 1, 1.1), crate(22.2, -8, 1, 1, 1.1), crate(-4, 17.5, 1.2, 0.6, 1.1), crate(10, -20, 2.5, 1, 1.7),
    // the west: a street with a house, a tall building with ladders, a barn with room for a tank, and cars to drive over
    ...house(-49, -24, 7, 6, 2, 9), ...tower(-50, 6, 8, 7, 4, 10), ...barn(-50, 38, false, 11).map((b) => ({ ...b, look: { 9: 3, 11: 11, 2: 1 }[b.look] ?? b.look })),
    ...car(-35.5, -12, false, 9), ...car(-31, -2, false, 4), ...car(-35, 16, false, 11), ...car(-31, 27, false, 10, 1.2), ...car(-41, -42, true, 9), ...car(-46.5, -42, true, 5),
    ...fence(-58, -52, -40, -52, [], 1), ...fence(-28, 34, -28, 54, [], 1),
    // the long lane
    crate(-7, -34, 1.2, 0.8, 1.1), crate(7, -46, 0.8, 1.6, 1.7), ...hallWindow(0, -64),
    // the east
    ...tree(44, 24), ...tree(49, 30, 3.8, 2.4), ...tree(42, 33, 3.2, 1.8), ...tree(40, -14), ...tree(63, -56, 3.8, 2.3), ...tree(58, 40), boulder(47, -8, 1.6, 1.3, 1.5), boulder(60, -14, 1.3, 1.6, 1.8), log(46, 14, true), hedge(37, 4, 37, 12, 1.6),
    // the tank yard
    crate(24, -30, 1.6, 1.6, 2.2), crate(28, -30, 1.6, 1.6, 1.1), boulder(34, -44, 1.5, 1.2, 1.5),
  ],
  ladders: [{ x: -40.3, z: 10.2, dx: -1, dz: 0, top: 14 }, { x: -59.7, z: 1.8, dx: 1, dz: 0, top: 14 }],
  beds: [[52, 20, 2.6], [47, 38, 2.4], [24, 24, 2.4]],
  golds: [], picks: [],
  kegs: [[15, 5], [16.6, 4], [21, 14], [21, 11.5], [21, 9], [22.5, 6.8], [-14.4, -10.4], [-19.6, -15.6], [-13, 8.5], [6, -12], [-37, -6], [-29, 8], [-41, 24], [30, -24], [48, -20]],
  tanks: [[12, 30, 0], [26, -36, Math.PI / 2], [34, -44, 0]], // one to drive, one to shoot at, and one that somebody drives round and round
  targets: [
    { at: [-7, 18] }, { at: [-3.5, 14] }, { at: [3, 9], armor: 3 }, { at: [6, 3] }, { at: [2, -6] }, { at: [7, -15] }, // further and further off
    { at: [0, 0], sway: 7 }, { at: [10, 17], armor: 3, turn: 0.7 },
    { at: [16.6, 6] }, { at: [-15, 9] }, { at: [-17, -13, 3.3] }, // by the barrels, behind a wall, and up on the deck
    { at: [-3, -26] }, { at: [4, -36], armor: 3 }, { at: [-5, -46], sway: 3 }, { at: [3, -56] }, { at: [0, -63.2] }, // down the lane, every ten metres, and one at a window
    { at: [-45.5, -25] }, { at: [-46, 6, 3.3] }, { at: [-50, 6, 14] }, // in the house, up in the tall building, and on its roof
    { at: [54, -36] }, { at: [62, 12] }, { at: [44, 4], sway: 4 }, { at: [6, 47], sway: 8 }, // on the hill, on the bank, in a dip, and in the trench
    { at: [38, -30], tank: 2, round: 9 }, // waits there until there is a tank for them
  ],
  floor: [0.55, 0.66, 0.5], wall: [0.62, 0.5, 0.36], leaves: [[0.32, 0.56, 0.24], [0.42, 0.62, 0.24]],
  crates: [...PAINT, [0.56, 0.78, 0.9], [0.4, 0.6, 0.26], [0.46, 0.34, 0.26], [0.3, 0.52, 0.72], [0.82, 0.76, 0.6], [0.72, 0.24, 0.18]],
};
// ---------- the beach ----------
// For C-Day (landing.js) only, and so neither in MAPS nor the same turned round: a strip 260 m long, from the sea, up a beach and over
// bluffs, to a village. The ways up for tanks and bots are two draws, and in the middle there are ladders.
const DRAW = 34, TOP = 10;
const PITS = [[-44, -52, 3.2], [-27, -58, 2.6], [-12, -46, 3.4], [4, -56, 2.8], [18, -48, 3.2], [40, -54, 3], [50, -40, 2.6], [-50, -36, 2.8], [-22, -36, 3], [8, -34, 2.8], [29, -38, 3.2], [-4, 50, 3.2], [-44, 40, 3], [12, 38, 2.8], [46, 48, 3.2], [-16, 56, 2.6], [22, 56, 2.8]];
const LINES = [[-56, 25, -48, 22], [-48, 22, -41, 25], [-27, 25, -18, 22], [-18, 22, -7, 26], [-7, 26, 7, 23], [7, 23, 18, 26], [18, 26, 27, 23], [41, 23, 48, 26], [48, 26, 56, 23], [-18, 22, -20, 33], [18, 26, 20, 33], [0, 24.5, 0, 42]], LOW = [[-25, -12, -14, -9], [-14, -9, 0, -12], [0, -12, 14, -9], [14, -9, 25, -12]];
const cutBy = (all, x, z, wide, soft) => 1 - ease((Math.min(...all.map((l) => fromLine(x, z, ...l))) - wide) / soft);
/** A concrete box on the very edge of the bluffs, with a long slit in the front, which is towards the sea, and a way in behind. The slit starts low, so that whoever is at the gun can fire down on to the sand. */
const EDGE = 8.6;
const pillbox = (x, z = EDGE, w = 2.6, d = 2.2) => [
  { x, z: z - d, w, d: 0.3, h: 0.35, slit: true }, { x, z: z - d, w, d: 0.3, h: 2.9, under: 2.15, slit: true }, ...[-1, 1].flatMap((s) => [{ x: x + s * (w - 0.15), z: z - d, w: 0.3, d: 0.3, h: 2.15 }, { x: x + s * w, z, w: 0.3, d, h: 2.9 }, { x: x + s * (w + 0.9) / 2, z: z + d, w: (w - 0.9) / 2, d: 0.3, h: 2.9 }]),
  { x, z, w: w + 0.4, d: d + 0.4, h: 3.4, under: 2.9 },
].map((b) => ({ ...b, look: 3, fixed: true, h: TOP + b.h, ...(b.under ? { under: TOP + b.under } : { base: TOP - 2.6 }) }));
/** Three steel beams crossed: they stop tanks, and bullets. None stand where the tanks have to get through. */
const trap = (x, z) => ({ x, z, w: 0.65, d: 0.65, h: 1.25, look: 10, trap: true });
const WRECKS = [[-54, -57], [-27, -53], [8, -57], [50, -57], [-9.5, -41], [27, -42], [-45, -38], [10, -37], [47, -34], [-27, -31], [-1, -30]]; // landing craft that got no further, between the lanes for vehicles: what there is to run between
const TRAPS = [-60, -52, -44, -35].flatMap((z, j) => Array.from({ length: 16 }, (_, i) => [-56 + i * 7.4 + (j % 2) * 3.7, z + ((i * 7 + j * 3) % 5) * 0.5 - 1])).filter(([x, z]) => Math.abs(x) < 56 && Math.abs(Math.abs(x) - DRAW) > 3.4 && Math.abs(Math.abs(x) - 19) > 5 && !WRECKS.some(([a, b]) => Math.abs(x - a) < 3.4 && Math.abs(z - b) < 3));
/** Sandbags on three sides of a gun that looks at the sea. */
const bags = (x, z, w = 1.5, h = 0.66) => [{ x, z: z - 1.25, w, d: 0.35, h, look: 9, slit: true }, ...[-1, 1].map((s) => ({ x: x + s * (w + 0.3), z: z - 0.4, w: 0.35, d: 1.2, h: 0.95, look: 9 }))];
const seaWall = [[-57, -39.5], [-28.5, -19], [-15, -4], [4, 15], [19, 28.5], [39.5, 57]].map(([a, b]) => ({ x: (a + b) / 2, z: -22, w: (b - a) / 2, d: 0.45, h: 1.15, look: 3 }));
const rows = (z, h, gaps, look) => { const out = []; let a = -57; for (const [p, q] of [...gaps, [57, 57]]) { if (p - a > 0.6) out.push(hedge(a, z, p, z, h, 0.7)); a = q; } return out.map((b) => ({ ...b, ...look })); };
export const BEACH = {
  id: 'codmandy', name: 'Codmandy Beach', levels: true, size: 130, rim: 2, tile: 2.6, grain: 1.7, steep: 2.15, roads: 17,
  ...outline(130, (x) => Math.abs(x) < 58),
  height: (x, z) => {
    const sand = 1.1 * ease((z + 71) / 9) + 1.1 * Math.max(0, Math.min(1, (z + 60) / 36)), off = Math.abs(Math.abs(x) - DRAW), draw = 1 - ease((off - 5) / 4);
    let h = sand + (TOP - 2.2) * (ease((z - 3) / 4) * (1 - draw) + Math.max(0, Math.min(1, (z + 3) / 30)) * draw);
    for (const [a, b, r] of PITS) { const d = Math.hypot(x - a, z - b); if (d < r) h -= 0.85 * (1 - (d / r) ** 2); }
    if (z > 15 && z < 48) h -= 1.75 * cutBy(LINES, x, z, 0.95, 1.7);
    if (z < 0 && z > -20) h -= 1.1 * cutBy(LOW, x, z, 0.9, 1.4);
    return Math.max(0, h);
  },
  wet: (x, z) => z < -69.5,
  paint: (x, z) => {
    const edge = -69 + 1.2 * Math.sin(x * 0.16) + 0.6 * Math.sin(x * 0.41);
    if (z < edge - 1.6) return Math.sin(z * 0.9 + Math.sin(x * 0.12) * 2) > 0.8 ? [0.44, 0.55, 0.58] : [0.24, 0.36, 0.42];
    if (z < edge) return [0.86, 0.88, 0.86]; // foam
    if (z < -61) return [0.55, 0.5, 0.4]; // wet
    if (z < -1) return PITS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * 0.85) ? [0.5, 0.45, 0.36] : [0.76, 0.7, 0.55];
    if (Math.abs(Math.abs(x) - DRAW) < 3.4) return [0.56, 0.48, 0.36];
    if (z < 7.5) return [0.58, 0.55, 0.48]; // the face of the bluffs
    if (z < 48 && z > 15 && cutBy(LINES, x, z, 0.95, 1.7) > 0.35) return [0.4, 0.32, 0.24];
    if (z > 66 && (Math.min(...[0, 17, 34, 51].map((r) => Math.abs(Math.abs(x) - r))) < 2.6 || Math.min(...[68, 85, 102, 119].map((r) => Math.abs(z - r))) < 2.4)) return [0.56, 0.54, 0.5]; // cobbles
    return Math.sin(x * 0.13) * Math.cos(z * 0.11) > 0.25 ? [0.36, 0.47, 0.27] : [0.41, 0.53, 0.3];
  },
  boxes: [
    ...seaWall,
    ...TRAPS.map(([x, z]) => trap(x, z)),
    ...[[-24, -49], [7, -45], [45, -50], [-52, -40], [30, -33]].map(([x, z], i) => log(x, z, i % 2 === 0, 1.7)),
    { x: -5, z: -57.5, w: 1.6, d: 2.5, h: 1.9, look: 10 }, { x: 28, z: -51, w: 1.5, d: 2.4, h: 1.7, look: 10 }, { x: -46, z: -49, w: 2.4, d: 1.5, h: 1.7, look: 10 }, // hulks that got no further
    ...WRECKS.map(([x, z], i) => ({ x, z, w: i % 3 ? 1.9 : 2.3, d: i % 3 ? 1.5 : 1.2, h: 1.75 + (i % 2) * 0.3, look: 10 })), // and more, to run between
    ...[-1, 1].flatMap((s) => [...bags(s * 15.3, 8.6, 1.1, 0.35), ...bags(s * 5.6, 9.4, 0.9, 0.4), ...bags(s * 45.4, 9.2, 0.9, 0.4)]), // for whoever fires from the edge
    crate(-39, -6, 1.6, 0.7, 1.2), crate(39, -6, 1.6, 0.7, 1.2), crate(-29, -5, 0.8, 1.4, 1.5), crate(29, -5, 0.8, 1.4, 1.5),
    // the bluffs
    { x: 0, z: 6.5, w: 3.4, d: 3.4, h: TOP, look: 11, fixed: true }, // a face to lean ladders on
    ...pillbox(-20.6), ...pillbox(20.6), ...pillbox(-50.6), ...pillbox(50.6), ...pillbox(-9.5, EDGE, 2.4), ...pillbox(9.5, EDGE, 2.4),
    // the batteries
    ...[-1, 1].flatMap((s) => [
      { x: s * 28, z: 51.2, w: 3.6, d: 0.4, h: 3, look: 3 }, { x: s * 28 - 3.6, z: 48.6, w: 0.4, d: 2.6, h: 3, look: 3 }, { x: s * 28 + 3.6, z: 48.6, w: 0.4, d: 2.6, h: 3, look: 3 }, { x: s * 28, z: 49.4, w: 4, d: 2.2, h: 3.6, under: 3, look: 3 }, // open to the front
      crate(s * 21, 40, 0.7, 1.5, 1.2), crate(s * 24, 31.5, 1.4, 0.7, 1.2), crate(s * 40, 38, 0.7, 1.6, 1.6), crate(s * 44, 31, 1.4, 0.8, 1.2), crate(s * 12, 47, 1.5, 0.8, 1.6), ...bags(s * 38.5, 31.5), ...bags(s * 8, 33),
    ]),
    // hedgerows
    ...rows(61, 2, [[-37.5, -30.5], [-19, -15], [-3, 3], [15, 19], [30.5, 37.5]]), hedge(-24, 53, -24, 60, 1.6, 0.6), hedge(24, 53, 24, 60, 1.6, 0.6), hedge(-9, 53, -9, 60, 1.6, 0.6), hedge(9, 53, 9, 60, 1.6, 0.6),
    ...tree(-52, 55), ...tree(52, 55), ...tree(-46, 57, 3.8, 2.4), ...tree(47, 34, 3.2, 1.9), ...tree(-53, 32, 3.4, 2),
    // the village
    ...house(-8.5, 76.5, 6, 5.4, 2, 0), ...house(8.5, 76.5, 6, 5.4, 1, 1), ...house(-25.5, 76.5, 6, 5.4, 1, 2), ...house(25.5, 76.5, 6, 5.4, 2, 0), ...house(-42.5, 76.5, 6, 5.4, 1, 0), ...house(42.5, 76.5, 6, 5.4, 1, 1),
    ...house(-8.5, 93.5, 6, 5.4, 1, 1), ...house(8.5, 93.5, 6, 5.4, 2, 2), ...house(42.5, 93.5, 6, 5.4, 2, 0),
    ...house(-8.5, 110.5, 6, 5.4, 1, 2), ...house(8.5, 110.5, 6, 5.4, 1, 0), ...house(-25.5, 110.5, 6, 5.4, 1, 1), ...house(25.5, 110.5, 6, 5.4, 1, 2),
    ...hall(-42.5, 93.5, 5.8, 6.4, 3), { x: -42.5, z: 101.6, w: 2.2, d: 1.6, h: 15, look: 3 }, { x: -42.5, z: 101.6, w: 1.4, d: 1, h: 18.5, under: 15, look: 2 }, // the church, and its steeple
    ...[-1, 1].flatMap((s) => [crate(s * 25.5 - 5, 88.6, 1.4, 0.6, 1.2), crate(s * 25.5 + 5, 98.2, 1.4, 0.6, 1.2), crate(s * 25.5 - 5.2, 98, 0.6, 1.2, 1.6), crate(s * 25.5 + 5.2, 89, 0.6, 1.2, 1.6), ...bags(s * 17, 71.5, 1.3), ...car(s * 34, 88, false, 10)]), ...bags(0, 88, 1.3), ...car(-51, 108, false, 9), ...car(51, 82, false, 10),
  ],
  ladders: [{ x: -1.7, z: 2.4, dx: 0, dz: 1, top: TOP }, { x: 1.7, z: 2.4, dx: 0, dz: 1, top: TOP }],
  beds: [[-6, 57, 2], [15, 41, 2], [-40, 55, 2.2], [40, 56, 2.2], [-14, 40, 2]],
  posts: [[-21, 18], [21, 18], [-28, 39], [28, 39], [-25.5, 93.5], [25.5, 93.5]],
  spawns: [[-34, -30], [34, -30], [0, 66], [-17, 119], [17, 119]], bases: [[0, -64], [0, 119]],
  golds: [], kegs: [], picks: [],
  front: {
    bunkers: [-50.6, -20.6, -9.5, 9.5, 20.6, 50.6].map((x) => [x, EDGE]),
    share: 1.35, // it takes this many more lives than elsewhere
    storm: -25, pits: PITS, ditch: LOW, // how far up they go from cover to cover, and where to get down (storm.js)
    words: { say: ['When the ramp drops, get off the sand and up the draws. Take the bunkers at A and B', 'Hold the bunkers at A and B. Get on a machine gun, and keep them on the sand'], on: [['', 'Off the beach', 'Into the village'], ['', 'They are off the beach', 'They are in the village']], lives: 'Landing' },
    craft: { lanes: [-48, -34.5, -21, -7, 7, 21, 34.5, 48], from: -125, to: -68 },
    lines: [ // shelled: where the guns are aimed. stands: good places to shoot from. attack: none, since they come by sea
      { defend: [-48, 28, 48, 46], shelled: [-54, -64, 54, -25], stands: [[-24.4, 10], [24.4, 10], [-5.6, 9.5], [5.6, 9.5], [-45.4, 9.3], [45.4, 9.3], [-12, 24], [12, 24.5], [-22, 23.5], [22, 24.5], [-42, 24], [42, 24]] },
      { attack: [-46, -6, 46, 14], defend: [-48, 63, 48, 72], shelled: [-52, -12, 52, 50], stands: [[-45, 23.5], [45, 24.5], [-22, 23.5], [22, 24.5], [-12, 24], [12, 24.5], [0, 34], [-19, 31], [19, 31], [-33.5, 42.5], [33.5, 42.5], [-7, 26], [7, 23]] },
      { attack: [-48, 28, 48, 50], defend: [-50, 115, 50, 125], shelled: [-50, 52, 50, 100], stands: [[-17, 73], [17, 73], [0, 73], [-34, 82], [34, 80], [-34, 97], [34, 97], [0, 90], [-17, 99], [17, 99], [-16.5, 88], [25.5, 69.5]] },
    ],
    // What stands where: its kind, whose it is, and where it is while each line holds. null: not then.
    kit: [
      ...[[-20.6, 7.7], [20.6, 7.7], [-50.6, 7.7], [50.6, 7.7], [-15.3, 7.9], [15.3, 7.9]].map(([x, z]) => ['nest', 1, [x, z, 0], null, null]), ['gun', 1, [-9.5, 8.6, 0], null, null], ['gun', 1, [9.5, 8.6, 0], null, null],
      ...[[-38.5, 31.5], [38.5, 31.5], [-8, 33], [8, 33]].map(([x, z]) => ['nest', 1, null, [x, z, 0], null]), ['gun', 1, null, [-28, 48, 0], null], ['gun', 1, null, [28, 48, 0], null],
      ...[[-17, 71.5], [17, 71.5], [0, 88]].map(([x, z]) => ['nest', 1, null, null, [x, z, 0]]), ['gun', 1, null, null, [0, 101, 0]],
      ['tank', 0, [-34.5, -68, Math.PI], [-34, -18, Math.PI], [-34, 34, Math.PI]], ['tank', 0, [34.5, -68, Math.PI], [34, -18, Math.PI], [34, 34, Math.PI]],
      ['track', 0, [-21, -68, Math.PI], [-20, -18, Math.PI], [-17, 50, Math.PI]], ['track', 0, [21, -68, Math.PI], [20, -18, Math.PI], [17, 50, Math.PI]], ['car', 0, null, [0, -19, Math.PI], [0, 48, Math.PI]],
      ['tank', 1, null, [0, 68, 0], [-17, 119, 0]], ['car', 1, null, [-34, 68, 0], [17, 119, 0]], ['track', 1, null, [34, 68, 0], [34, 119, 0]],
    ],
  },
  floor: [0.42, 0.54, 0.31], wall: [0.44, 0.48, 0.5], leaves: [[0.26, 0.42, 0.2], [0.32, 0.46, 0.2], [0.3, 0.4, 0.22]],
  crates: [[0.72, 0.68, 0.6], [0.62, 0.5, 0.4], [0.6, 0.36, 0.28], [0.56, 0.56, 0.53], [0.46, 0.38, 0.28], [0.4, 0.42, 0.3], [0.5, 0.62, 0.68], [0.28, 0.44, 0.2], [0.34, 0.26, 0.2], [0.62, 0.56, 0.42], [0.32, 0.31, 0.32], [0.6, 0.56, 0.48]],
};
BEACH.boxes.push(...BEACH.rock);

// ---------- the forest ----------
// Another assault: December 1944. Out of a snowed-up wood, over open fields and a frozen stream, through the wood on the other side, and into
// a small town. The strip is as big as the beach, and its streets are as far apart.
const FOX = [[-46, -3], [-29, -4], [-21, -2], [-8, -4], [8, -4], [21, -2], [29, -4], [46, -3], [-11, 5], [11, 5], [-41, 6], [41, 6]].map(([x, z]) => [x, z, 1.7]); // foxholes
const HOLLOWS = [[-40, -58, 3], [-9, -46, 2.8], [24, -58, 3], [44, -44, 2.8], [-24, -30, 3], [9, -28, 2.6], [40, -22, 3], [-47, -24, 2.6], [-6, -18, 2.4], [26, -14, 2.4]];
const DUGOUT = [[-48, 13, -38, 16], [-30, 16, -21, 13], [-13, 15, -4, 13], [4, 13, 13, 15], [21, 13, 30, 16], [38, 16, 48, 13]];
const fir = (x, z, s = 1) => tree(x, z, 1.7 * s, 1.7 * s, 4.8 * s, 0.34);
const FIRS = [ // never where the roads are: 0, 17, 34 and 51 metres from the middle
  ...[-121, -113.5, -94, -89, -77, -72].flatMap((z, j) => [-55.5, -45.5, -39.5, -28.5, -22.5, -11.5, -5.5, 5.5, 11.5, 22.5, 28.5, 39.5, 45.5, 55.5].filter((_, i) => (i * 5 + j * 3) % 4).map((x, i) => [x + ((i * 7 + j) % 3) * 0.5 - 0.5, z + ((i * 5 + j * 2) % 5) * 0.8 - 1.6, 0.85 + ((i + j) % 4) * 0.12])),
  ...[9.5, 22, 28.5].flatMap((z, j) => [-55, -45, -39.7, -28, -22.5, -11.5, -5.8, 5.8, 11.5, 22.5, 28, 39.7, 45, 55].filter((_, i) => (i * 3 + j) % 3).map((x, i) => [x, z + ((i * 5 + j) % 4) * 0.7 - 1, 0.8 + ((i + j) % 4) * 0.12])),
  ...[-11.5, -6, 6, 11.5].flatMap((x, i) => [[x, 39 + (i % 2) * 2, 0.95], [x + 0.5, 46 - (i % 2) * 2, 0.85]]), ...[-55, -46, 46, 55].flatMap((x, i) => [[x, 56 + (i % 2) * 2, 0.9]]),
].filter(([x, z]) => ![[-24, 8], [24, 8]].some(([a, b]) => Math.hypot(x - a, z - b) < 5.5) && !FOX.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 1.2) && !DUGOUT.some((l) => fromLine(x, z, ...l) < 2));
const wallOf = (x, z, w) => ({ x, z, w, d: 0.4, h: 1.15, look: 3 }), stack2 = (x, z) => ({ x, z, w: 1.5, d: 1.3, h: 1.9, look: 9 });
/** A place dug in and roofed with logs, open to the front and the back. */
const dugout = (x, z, look = BARK) => [...[-1, 1].map((s) => ({ x: x + s * 2.4, z, w: 0.3, d: 2, h: 1.95, look })), { x, z: z - 2, w: 2.1, d: 0.3, h: 0.5, look: 9, slit: true }, { x, z, w: 2.9, d: 2.4, h: 2.4, under: 1.95, look }];
export const BULGE = {
  id: 'codennes', name: 'The Codennes', levels: true, size: 130, rim: 2, tile: 2.6, grain: 1.7, steep: 2.15, roads: 17, snow: true,
  ...outline(130, (x) => Math.abs(x) < 58),
  height: (x, z) => {
    let h = 3.2 - 1.9 * ease((z + 92) / 34) + 2.6 * ease((z + 32) / 28) + 0.35 * Math.sin(x * 0.11 + 1) * Math.sin(z * 0.09) * (1 - ease((z - 55) / 10));
    h -= 1.1 * (1 - ease((Math.abs(z + 38 + 3 * Math.sin(x * 0.07)) - 2.2) / 2.6)); // the stream
    for (const [a, b, r] of HOLLOWS) { const d = Math.hypot(x - a, z - b); if (d < r) h -= 0.8 * (1 - (d / r) ** 2); }
    for (const [a, b, r] of FOX) { const d = Math.hypot(x - a, z - b); if (d < r) h -= 0.95 * (1 - (d / r) ** 2); }
    if (z > 9 && z < 20) h -= 1.5 * cutBy(DUGOUT, x, z, 0.9, 1.6);
    return Math.max(0, h);
  },
  paint: (x, z) => {
    if (Math.abs(z + 38 + 3 * Math.sin(x * 0.07)) < 2.7) return [0.62, 0.77, 0.86]; // ice
    if (HOLLOWS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * 0.8) || FOX.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * 0.8) || (z > 9 && z < 20 && cutBy(DUGOUT, x, z, 0.9, 1.6) > 0.4)) return [0.42, 0.35, 0.3];
    const lanes = Math.min(...[0, 17, 34].map((r) => Math.abs(Math.abs(x) - r)));
    if (lanes < 1.8 && (z < -62 || (z > -12 && z < 66))) return [0.66, 0.65, 0.65]; // slush
    if (z > 66 && (Math.min(...[0, 17, 34, 51].map((r) => Math.abs(Math.abs(x) - r))) < 2.4 || Math.min(...[68, 85, 102, 119].map((r) => Math.abs(z - r))) < 2.2)) return [0.7, 0.71, 0.74]; // streets, trodden
    return Math.sin(x * 0.13) * Math.cos(z * 0.11) > 0.25 ? [0.86, 0.9, 0.96] : [0.93, 0.95, 0.98];
  },
  boxes: [
    ...FIRS.flatMap((f) => fir(...f)),
    // the fields: walls, stacks of hay, and a few that broke down on the way
    ...[-54, -26, -9, 9, 26, 54].flatMap((x, i) => [wallOf(x, -53 + (i % 2), Math.abs(x) > 50 ? 2.6 : 3.6), wallOf(x + (i % 2 ? 1 : -1), -24 - (i % 2) * 2, Math.abs(x) > 50 ? 2.6 : 3.4)]),
    ...[[-44, -50], [-28, -45], [-11, -41], [8, -46], [27, -44], [46, -52], [-45, -33], [-8, -31], [24, -33], [44, -31], [-27, -15], [-11, -11], [11, -17], [28, -20], [46, -13], [-46, -12]].map(([x, z]) => stack2(x, z)),
    log(-23, -20, true, 1.8), log(7, -36, true, 1.8), log(-43, -41, true, 1.8), log(40.5, -38, true, 1.8), ...car(23, -49, false, 10), ...car(-10, -56, true, 10),
    // the edge of the wood
    ...dugout(-24, 8), ...dugout(24, 8), ...[-40, -14, 14, 40].flatMap((x) => bags(x, 0.5)), ...[-26, 26].flatMap((x) => bags(x, 1.6, 1.9, 0.5)),
    // the farms at the crossroads
    ...house(-42.5, 42.5, 6, 5.4, 1, 1), ...house(42.5, 42.5, 6, 5.4, 1, 0), crate(-22, 40, 0.7, 1.5, 1.2), crate(22, 45, 0.7, 1.5, 1.2), crate(-30.4, 45, 0.7, 1.5, 1.6), crate(30.4, 40, 0.7, 1.5, 1.6), ...[-26, 26].flatMap((x) => bags(x, 38.5, 1.7)), ...[-36.5, 0, 36.5].flatMap((x) => bags(x, 31.6, 1.2)),
    ...[-54, -41, -25.5, -8.5, 8.5, 25.5, 41, 54].map((x) => hedge(x - 4, 61, x + 4, 61, 1.7, 0.7)),
    // the town
    ...house(-8.5, 76.5, 6, 5.4, 1, 1), ...house(8.5, 76.5, 6, 5.4, 2, 2), ...house(-25.5, 76.5, 6, 5.4, 2, 0), ...house(25.5, 76.5, 6, 5.4, 1, 1), ...house(-42.5, 76.5, 6, 5.4, 1, 2), ...house(42.5, 76.5, 6, 5.4, 2, 0),
    ...house(-8.5, 93.5, 6, 5.4, 2, 0), ...house(8.5, 93.5, 6, 5.4, 1, 1), ...house(-42.5, 93.5, 6, 5.4, 1, 1),
    ...house(-8.5, 110.5, 6, 5.4, 1, 0), ...house(8.5, 110.5, 6, 5.4, 1, 2), ...house(-25.5, 110.5, 6, 5.4, 2, 1), ...house(25.5, 110.5, 6, 5.4, 1, 0), ...house(-42.5, 110.5, 6, 5.4, 1, 2), ...house(42.5, 110.5, 6, 5.4, 1, 0),
    ...hall(42.5, 93.5, 5.8, 6.4, 3), { x: 42.5, z: 101.6, w: 2.2, d: 1.6, h: 15, look: 3 }, { x: 42.5, z: 101.6, w: 1.4, d: 1, h: 18.5, under: 15, look: 2 }, // the church
    ...[-1, 1].flatMap((s) => [crate(s * 25.5 - 5, 98.4, 1.4, 0.6, 1.2), crate(s * 25.5 + 5, 88.8, 1.4, 0.6, 1.2), crate(s * 25.5 - 5.2, 89, 0.6, 1.2, 1.6), crate(s * 25.5 + 5.2, 98, 0.6, 1.2, 1.6), ...bags(s * 17, 71.5, 1.3), ...car(s * 34, 107, false, 10)]), ...bags(0, 88, 1.3), ...car(51, 90, false, 9), ...car(-51, 100, false, 10), ...fir(-25.5, 93.5, 1.25),
  ],
  ladders: [], beds: [],
  posts: [[-24, 8], [24, 8], [-26, 42.5], [26, 42.5], [-23, 95.5], [25.5, 93.5]],
  spawns: [[-34, -84], [34, -84], [0, 60], [-17, 119], [17, 119]], bases: [[0, -100], [0, 119]],
  golds: [], kegs: [], picks: [],
  front: {
    swap: true, // the attackers have the others' guns and helmets
    first: 28, take: [34, 46, 50], share: 0.75, // of the lives that attackers have on the beach
    words: { say: ['Out of the wood, over the fields and the stream. Take the dugouts at A and B', 'Hold the edge of the wood at A and B. Keep your head down until their guns stop'], on: [['', 'Through the wood', 'Into the town'], ['', 'They are in the wood', 'They are in the town']], lives: 'Assault' },
    batteries: [[-70, -230], [-30, -240], [10, -245], [45, -238], [80, -228]], bunkers: [], pounded: [-54, -9, 54, 19], short: -12,
    storm: -12, pits: HOLLOWS, ditch: [],
    lines: [
      { attack: [-48, -98, 48, -80], defend: [-48, 25, 48, 36], shelled: [-52, -62, 52, -8], stands: [...FOX.map(([x, z]) => [x, z]), [-24, 7], [24, 7], [-43, 14.5], [43, 14.5], [-8.5, 14], [8.5, 14]] },
      { attack: [-46, -20, 46, 0], defend: [-48, 63, 48, 72], shelled: [-52, 0, 52, 56], stands: [[-26, 40], [26, 40], [-21, 39], [20, 37.5], [-29, 41], [29, 43], [-9, 42], [9, 42], [-36.5, 33], [36.5, 33], [-46, 34.5], [46, 34.5]] },
      { attack: [-48, 28, 48, 50], defend: [-50, 115, 50, 125], shelled: [-50, 52, 50, 100], stands: [[-17, 73], [17, 73], [0, 73], [-34, 80], [34, 82], [-34, 97], [34, 97], [0, 90], [-17, 99], [17, 99], [-16.5, 88], [25.5, 69.5]] },
    ],
    kit: [
      ...[[-40, 0], [-14, 0], [14, 0], [40, 0], [-21, 5], [21, 5]].map(([x, z]) => ['nest', 1, [x, z, 0], null, null]), ['gun', 1, [-26, 1.4, 0], null, null], ['gun', 1, [26, 1.4, 0], null, null],
      ...[[-36.5, 31.4], [0, 31.4], [36.5, 31.4]].map(([x, z]) => ['nest', 1, null, [x, z, 0], null]), ['gun', 1, null, [-26, 38.4, 0], null], ['gun', 1, null, [26, 38.4, 0], null],
      ...[[-17, 71.5], [17, 71.5], [0, 88]].map(([x, z]) => ['nest', 1, null, null, [x, z, 0]]), ['gun', 1, null, null, [0, 101, 0]],
      ['tank', 0, [-34, -106, Math.PI], [-34, -14, Math.PI], [-34, 30, Math.PI]], ['tank', 0, [34, -106, Math.PI], [34, -14, Math.PI], [34, 30, Math.PI]], ['tank', 0, [0, -106, Math.PI], [0, -14, Math.PI], [0, 50, Math.PI]],
      ['track', 0, [-17, -104, Math.PI], [-17, -16, Math.PI], [-17, 50, Math.PI]], ['track', 0, [17, -104, Math.PI], [17, -16, Math.PI], [17, 50, Math.PI]],
      ['car', 1, [0, 24, 0], [0, 68, 0], [17, 119, 0]], ['tank', 1, null, [-34, 68, 0], [-17, 119, 0]], ['track', 1, [34, 26, 0], [34, 68, 0], [34, 119, 0]],
    ],
  },
  floor: [0.92, 0.94, 0.97], wall: [0.44, 0.48, 0.5], leaves: [[0.2, 0.3, 0.26], [0.9, 0.93, 0.97], [0.24, 0.36, 0.3], [0.8, 0.86, 0.92]],
  crates: [[0.72, 0.68, 0.6], [0.62, 0.5, 0.4], [0.6, 0.36, 0.28], [0.56, 0.56, 0.53], [0.46, 0.38, 0.28], [0.4, 0.42, 0.3], [0.5, 0.62, 0.68], [0.28, 0.4, 0.3], [0.34, 0.26, 0.2], [0.66, 0.58, 0.4], [0.32, 0.31, 0.32], [0.6, 0.56, 0.48]],
};
BULGE.boxes.push(...BULGE.rock);
// ---------- the night before ----------
// The assault that comes before C-Day: at night, by parachute, into the fields all round a small town. Behind the town stand the guns that would
// fire on the beach in the morning. Twice as wide as the others, so that there is somewhere to come down.
const SAFE_ROAD = (v) => Math.min(...[0, 17, 34, 51, 68].map((r) => Math.abs(Math.abs(v) - r)));
const FLOOD = (x, z) => ((x + 56) / 21) ** 2 + ((z + 88) / 17) ** 2 < 1; // a field under water
const HEDGED = [
  ...[-110.5, -76.5, -42.5, 59.5, 110.5].flatMap((z, j) => [-73, -59.5, -42.5, -25.5, -8.5, 8.5, 25.5, 42.5, 59.5, 73].filter((_, i) => (i * 7 + j * 5) % 6).map((x) => [x - 5.7, z, x + 5.7, z])),
  ...[-59.5, -25.5, 25.5, 59.5].flatMap((x, j) => [-93.5, -59.5].filter((_, i) => (i + j) % 3).map((z) => [x, z - 5.9, x, z + 5.9])),
  ...[-59.5, 59.5].flatMap((x) => [-25.5, -8.5, 8.5, 25.5, 42.5, 76.5, 93.5].filter((_, i) => i % 3 !== 1).map((z) => [x, z - 5.9, x, z + 5.9])),
].filter(([a, b, c, d]) => !FLOOD((a + c) / 2, (b + d) / 2));
const YARD2 = [[-25.5, -25.5], [25.5, -25.5], [-25.5, 8.5], [25.5, 8.5], [-25.5, 80], [25.5, 80]];
const ORCHARD = [[-69, -112], [-48, -104], [-30, -116], [-14, -101], [8, -115], [23, -103], [43, -113], [70, -103], [66, -86], [47, -91], [12, -86], [-10, -88], [-31, -85], [-13, -65], [10, -69], [41, -68], [70, -68], [-46, -63], [-70, -57], [-72, -34], [-65, -5], [-72, 15], [-66, 37], [-71, 63], [-64, 90], [-71, 112], [70, -36], [64, -12], [72, 11], [66, 32], [71, 57], [65, 84], [72, 108], [-43, 60], [43, 62], [-8, 58], [10, 100], [-10, 113], [40, 108], [-42, 101], [28, 119], [-27, 117], [-12, 42], [13, 44], [-41, 42], [40, 45]];
/** One of the big guns, looking out over the coast, with sacks of sand round it. */
const bigGun = (x, z) => [{ x, z, w: 1.1, d: 1.4, h: 1.9, look: 10 }, { x, z: z + 4, w: 0.29, d: 3.6, h: 2.75, under: 2.1, look: 10 }, ...[-1, 1].map((s) => ({ x: x + s * 3, z: z + 0.5, w: 0.4, d: 2.6, h: 1.05, look: 9 })), { x, z: z - 3, w: 2, d: 0.4, h: 1.05, look: 9 }, crate(x + 1.9, z - 1.4, 0.5, 0.5, 0.8)];
export const DROP = {
  id: 'morue', name: 'Sainte-Morue', levels: true, size: 130, rim: 2, tile: 2.6, grain: 1.7, steep: 2.15, roads: 17,
  ...outline(130, (x) => Math.abs(x) < 80),
  height: (x, z) => {
    const town = (1 - ease((Math.abs(x) - 50) / 10)) * (1 - ease((Math.abs(z - 4) - 46) / 10)), guns = (1 - ease((Math.abs(x) - 46) / 10)) * (1 - ease((Math.abs(z - 82) - 12) / 9)), flat = Math.max(town, guns);
    const h = 2 + 0.8 * Math.sin(x * 0.05 + 0.6) * Math.cos(z * 0.045) + 0.5 * Math.sin(z * 0.08 + x * 0.03);
    return Math.max(0, FLOOD(x, z) ? 0.9 : h + (2 - h) * flat);
  },
  wet: FLOOD,
  paint: (x, z) => {
    if (FLOOD(x, z)) return Math.sin(z * 0.9 + Math.sin(x * 0.2) * 2) > 0.8 ? [0.44, 0.55, 0.58] : [0.26, 0.38, 0.42];
    const road = Math.min(SAFE_ROAD(x), SAFE_ROAD(z)), town = Math.abs(x) < 52 && z > -36 && z < 36;
    if (town) return road < 2.6 ? [0.56, 0.54, 0.5] : YARD2.some(([a, b]) => Math.abs(x - a) < 6 && Math.abs(z - b) < 6) ? [0.6, 0.55, 0.46] : [0.45, 0.5, 0.33];
    if (Math.abs(x) < 46 && z > 70 && z < 95) return [0.5, 0.47, 0.41];
    if (Math.min(...[0, 34].map((r) => Math.abs(Math.abs(x) - r)), Math.abs(z + 51), Math.abs(z - 51)) < 1.8) return [0.55, 0.47, 0.35];
    return (Math.floor((x + 200) / 34) * 3 + Math.floor((z + 200) / 34) * 5) % 4 === 1 ? [0.6, 0.56, 0.32] : Math.sin(x * 0.13) * Math.cos(z * 0.11) > 0.25 ? [0.36, 0.47, 0.27] : [0.41, 0.53, 0.3];
  },
  boxes: [
    ...HEDGED.map(([a, b, c, d]) => hedge(a, b, c, d, 1.9, 0.6)),
    ...ORCHARD.filter(([x, z]) => !FLOOD(x, z)).flatMap(([x, z], i) => tree(x, z, 3 + (i % 3) * 0.4, 2 + (i % 2) * 0.4)),
    ...[[-24, -96], [30, -94], [58, -100], [-12, -54], [15, -57], [45, -55], [-40, -72], [22, -74], [64, -50], [-66, -20], [66, 20], [-66, 52], [64, 98], [-28, 63], [30, 57], [-6, 66]].map(([x, z]) => stack2(x, z)),
    wallOf(-8.5, -37.5, 5), wallOf(8.5, -37.5, 5), wallOf(-42.5, -37.5, 5), wallOf(42.5, -37.5, 5),
    // the town: two farmyards at its edge, and two squares in the middle
    ...house(-8.5, -25.5, 6, 5.4, 1, 2), ...house(8.5, -25.5, 6, 5.4, 2, 0), ...house(-42.5, -25.5, 6, 5.4, 1, 1), ...house(42.5, -25.5, 6, 5.4, 1, 2),
    ...house(-8.5, -8.5, 6, 5.4, 2, 1), ...house(8.5, -8.5, 6, 5.4, 1, 0), ...house(-25.5, -8.5, 6, 5.4, 1, 0), ...house(25.5, -8.5, 6, 5.4, 2, 2), ...house(-42.5, -8.5, 6, 5.4, 1, 2), ...house(42.5, -8.5, 6, 5.4, 1, 1),
    ...house(-8.5, 8.5, 6, 5.4, 1, 0), ...house(8.5, 8.5, 6, 5.4, 2, 1), ...house(-42.5, 8.5, 6, 5.4, 2, 1),
    ...house(-8.5, 25.5, 6, 5.4, 2, 2), ...house(8.5, 25.5, 6, 5.4, 1, 1), ...house(-25.5, 25.5, 6, 5.4, 1, 1), ...house(25.5, 25.5, 6, 5.4, 1, 0), ...house(-42.5, 25.5, 6, 5.4, 1, 0), ...house(42.5, 25.5, 6, 5.4, 2, 2),
    ...hall(42.5, 8.5, 5.8, 5.4, 3), { x: 42.5, z: 15.4, w: 2, d: 1.2, h: 15, look: 3 }, { x: 42.5, z: 15.4, w: 1.3, d: 0.9, h: 18.5, under: 15, look: 2 },
    ...[-1, 1].flatMap((s) => [crate(s * 25.5 - 4.6, -21.5, 1.4, 0.6, 1.2), crate(s * 25.5 + 4.6, -29.6, 0.6, 1.4, 1.2), stack2(s * 25.5 + s * 4.4, -22.5), ...bags(s * 25.5, -31, 1.7), crate(s * 25.5 - 4.6, 12.4, 1.4, 0.6, 1.2), crate(s * 25.5 + 4.8, 4.6, 0.6, 1.4, 1.6), ...bags(s * 34, -31.5, 1.2), ...bags(s * 17, 1, 1.2)]), { x: -30, z: 4.8, w: 1.1, d: 1.1, h: 1.3, look: 3 }, { x: -30, z: 4.8, w: 0.45, d: 0.45, h: 2.6, look: 3 }, // a well
    ...bags(0, -31.5, 1.2), ...bags(0, 1, 1.2), ...car(-17, -14, false, 10), ...car(34, 20, false, 9),
    // the battery
    ...[-37.5, -13.5, 13.5, 37.5].flatMap((x) => bigGun(x, 82)), ...dugout(-25.5, 80, 3), ...dugout(25.5, 80, 3), ...[-34, 0, 34].flatMap((x) => bags(x, 67, 1.2)), ...[-20, 20].map((x) => crate(x, 88, 1.6, 0.8, 1.6)), wallOf(-25.5, 71, 3.4), wallOf(25.5, 71, 3.4), wallOf(-8.5, 71.5, 3.4), wallOf(8.5, 71.5, 3.4),
  ],
  ladders: [], beds: [],
  posts: YARD2, spawns: [[-34, -68], [34, -68], [0, 60], [-17, 119], [17, 119]], bases: [[0, -100], [0, 119]],
  golds: [], kegs: [], picks: [],
  lamps: [[-17, -34], [17, -34], [-34, -17], [0, -17], [34, -17], [-17, 0], [17, 0], [-34, 17], [0, 17], [34, 17], [-17, 34], [17, 34], [-51, 0], [51, 0], [-25.5, 74], [25.5, 74], [0, 80]],
  front: {
    half: 80, air: true, // they come down by parachute, all the time
    first: 0, quiet: true, take: [44, 64, 76], share: 0.51, storm: -38, calm: -66, pits: [], ditch: [], lights: [[-42, 34], [40, -34], [2, 62]],
    words: { say: ['Steer on the way down, and find each other. Take the farmyards at A and B, and be at the guns before the clock runs out', 'They are coming down in the fields. Hold the farmyards at A and B until the guns can fire'], on: [['', 'Into the town', 'To the guns'], ['', 'They are in the town', 'They are at the guns']], lives: 'Drop', late: ['The guns are firing', 'They are firing on the beach'] },
    bunkers: [],
    lines: [
      { attack: [[-72, -106, 72, -54], [-76, -38, -57, 26], [57, -38, 76, 26]], defend: [-50, 0, 50, 34], stands: [[-34, -29.5], [0, -29.5], [34, -29.5], [-17, -22], [17, -22], [-25.5, -28.5], [25.5, -28.5], [-31, -20], [31, -20], [-51, -17], [51, -17], [0, -18]] },
      { attack: [[-72, -80, 72, -44], [-76, -44, -60, 16], [60, -44, 76, 16]], defend: [-50, 38, 50, 58], stands: [[-17, 3], [0, 3], [17, 3], [-22, 13], [30, 12.5], [-34, 0], [34, 0], [-17, 14], [17, 14], [-25.5, 15], [25.5, 15], [0, 17]] },
      { attack: [[-50, 38, 50, 52], [-76, 20, -60, 66], [60, 20, 76, 66]], defend: [-50, 100, 50, 124], stands: [[-34, 69], [0, 69], [34, 69], [-20, 78], [20, 78], [-31, 78], [31, 78], [-8, 80], [8, 80], [-44, 80], [44, 80], [0, 86]] },
    ],
    kit: [
      ...[[-34, -32], [0, -32], [34, -32]].map(([x, z]) => ['nest', 1, [x, z, 0], null, null]), ...[[-17, 0.5], [0, 0.5], [17, 0.5], [-34, 18.5], [34, 14]].map(([x, z]) => ['nest', 1, null, [x, z, 0], null]), ...[[-34, 66.5], [0, 66.5], [34, 66.5], [-20, 76], [20, 76]].map(([x, z]) => ['nest', 1, null, null, [x, z, 0]]),
      ['car', 1, [0, 17, 0], [0, 51, 0], [17, 102, 0]], ['tank', 1, null, [-17, 34, 0], [0, 102, 0]], ['track', 1, null, [34, 51, 0], [-17, 102, 0]],
    ],
  },
  floor: [0.42, 0.54, 0.31], wall: [0.44, 0.48, 0.5], leaves: [[0.26, 0.42, 0.2], [0.32, 0.46, 0.2], [0.3, 0.4, 0.22]],
  crates: BEACH.crates,
};
DROP.boxes.push(...DROP.rock);
/** The arenas for an assault, in which one side attacks from line to line (landing.js). */
// ---------- for Cod Team Six ----------
// A star-shaped fort of earth on a moor, with a ditch round it, two more batteries out on the hills, and a jetty behind. For that mode (six.js) only.
const FORT = [0, 14], points = (a) => { const u = ((((a / (Math.PI * 2)) * 5) % 1) + 1) % 1; return 1 - Math.abs(u * 2 - 1); }; // 0 between two points of the star, 1 at the tip of one
const wallAt = (x, z) => { const dx = x - FORT[0], dz = z - FORT[1]; return Math.hypot(dx, dz) - 19 - 8 * points(Math.atan2(dx, dz) + Math.PI / 5); }; // metres outside its wall, less than 0 inside
const gateAt = (x, z) => Math.max(0, 1 - Math.max(0, Math.abs(x) - 2.6) / 1.6) * ease((Math.abs(z - FORT[1]) - 6) / 4); // 1 in the way through, north and south
const REDANS = [[52, -12, 5.2, 12], [-52, 4, 4.4, 12]], TRACK = [[0, -84, 0, 84], [0, -30, 46, -14], [0, -34, -46, 0], [46, -14, 40, 52], [-46, 0, -38, 54]];
const moor = (x, z) => { let h = 2.4 + 1.1 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) + 0.5 * Math.sin(x * 0.17 - z * 0.13); for (const [a, b, up, r] of REDANS) h += up * Math.exp(-((((x - a) ** 2 + (z - b) ** 2) / (r * r)) ** 1.5)); return h; };
const redan = (x, z, turn) => { const at = (u, v) => [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; return [...[-2.6, 0, 2.6].map((u) => { const [a, b] = at(u, -2.6); return { x: a, z: b, w: Math.abs(Math.cos(turn)) > 0.5 ? 1.3 : 0.4, d: Math.abs(Math.cos(turn)) > 0.5 ? 0.4 : 1.3, h: 0.75, look: 9 }; }), ...[-4.2, 4.2].map((u) => { const [a, b] = at(u, -0.8); return { x: a, z: b, w: Math.abs(Math.cos(turn)) > 0.5 ? 0.4 : 1.6, d: Math.abs(Math.cos(turn)) > 0.5 ? 1.6 : 0.4, h: 1.1, look: 9 }; })]; };
const tent = (x, z, along) => { const w = along ? 2 : 1.3, d = along ? 1.3 : 2; return [{ x, z, w, d, h: 1, look: 2 }, { x, z, w: along ? 2 : 0.7, d: along ? 0.7 : 2, h: 1.8, look: 2 }]; }; // canvas, too low to get into
// The way in: a wooded glen between rocks, that winds so much that nobody sees the fort until they are out of it. Half a minute at a run.
const DROPPED = [0, -162], GLEN = [[...DROPPED, 42, -147], [42, -147, 42, -131], [42, -131, -42, -112], [-42, -112, -42, -98], [-42, -98, 0, -76]], inGlen = (x, z) => Math.min(...GLEN.map((l) => fromLine(x, z, ...l)));
const chance = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
/** Places along it, one every `gap` metres, near to far metres to either side. */
const lining = (gap, near, far, salt) => GLEN.flatMap(([a, b, c, d], k) => { const long = Math.hypot(c - a, d - b), n = Math.round(long / gap); return Array.from({ length: n }, (_, i) => { const q = salt + k * 40 + i, t = (i + 0.2 + chance(q) * 0.6) / n, off = (chance(q + 0.5) < 0.5 ? -1 : 1) * (near + chance(q + 0.7) * (far - near)); return [a + (c - a) * t - ((d - b) / long) * off, b + (d - b) * t + ((c - a) / long) * off]; }); })
  .filter(([x, z]) => z < -80 && inGlen(x, z) > near - 0.4 && inGlen(x, z) < 8.6 && Math.hypot(x - DROPPED[0], z - DROPPED[1]) > 9);
/** The same arena further north, `by` metres, so that what is added in the south fits. */
const northward = (m, by) => { const at = (list) => list.map(([x, z, ...rest]) => [x, z + by, ...rest]); return { ...m,
  height: (x, z) => m.height(x, z - by), paint: (x, z) => m.paint(x, z - by), boxes: m.boxes.map((b) => ({ ...b, z: b.z + by })), picks: m.picks.map(([k, x, z]) => [k, x, z + by]),
  ...Object.fromEntries(['beds', 'posts', 'spawns', 'bases', 'golds', 'kegs'].map((k) => [k, at(m[k])])),
  six: { ...m.six, ...Object.fromEntries(['guns', 'posts', 'camps', 'sentries'].map((k) => [k, at(m.six[k])])), from: at([m.six.from])[0], out: at([m.six.out])[0] } }; };
const NORTH = 46;
export const STAR = northward({
  id: 'codworth', name: 'Fort Codworth', levels: true, size: 130, rim: 3, tile: 2.2, grain: 1.5, steep: 2.15,
  ...outline(130, (x, z) => { z -= NORTH; return z > -78 ? Math.abs(x) + Math.abs(z) < 136 && Math.abs(x) < 84 && z < 84 : inGlen(x, z) < 10 || Math.hypot(x - DROPPED[0], z - DROPPED[1]) < 13.5; }),
  height: (x, z) => {
    const base = moor(x, z), near = ease((34 - Math.hypot(x - FORT[0], z - FORT[1])) / 10), level = base * (1 - near) + 2.6 * near, d = wallAt(x, z), gate = gateAt(x, z);
    const wall = d < -8.5 ? 0 : d < -3.4 ? 4.4 * ((d + 8.5) / 5.1) : d < 0 ? 4.4 : d < 2 ? 4.4 - 3.1 * d : d < 4.6 ? -1.8 : d < 7.4 ? -1.8 + 2.4 * ((d - 4.6) / 2.8) : 0.6 * Math.max(0, 1 - (d - 7.4) / 7);
    return Math.max(0, level + wall * (1 - gate));
  },
  paint: (x, z) => {
    const d = wallAt(x, z), way = Math.min(...TRACK.map((l) => fromLine(x, z, ...l)));
    if (d < -9 || (way < 1.7 && Math.abs(z) < 78) || (z < -76 && inGlen(x, z) < 1.1)) return [0.56, 0.49, 0.38]; // trodden
    if (z < -80) return Math.sin(x * 0.4) * Math.cos(z * 0.37) > 0.2 ? [0.3, 0.27, 0.18] : [0.24, 0.35, 0.18]; // moss and old leaves
    if (d > 0 && d < 5 && gateAt(x, z) < 0.5) return [0.36, 0.31, 0.24];
    if (REDANS.some(([a, b]) => Math.hypot(x - a, z - b) < 5)) return [0.5, 0.44, 0.33];
    if (z > 74) return [0.62, 0.58, 0.46];
    return Math.sin(x * 0.11 + 2) * Math.cos(z * 0.09) > 0.35 ? [0.42, 0.4, 0.3] : Math.sin(x * 0.05) * Math.sin(z * 0.07 + 1) > 0.3 ? [0.46, 0.36, 0.4] : [0.33, 0.45, 0.26]; // heather in patches
  },
  boxes: [
    // inside: barracks, a powder store, and what is left about
    ...house(-7.5, 21, 6, 4.6, 1, 3), crate(8, 20.5, 2.4, 2, 2.6), crate(8, 25, 1, 0.8, 1.1), crate(5.5, 9, 0.8, 1.6, 1.2), crate(-6, 8.5, 1.6, 0.8, 1.2), crate(10.5, 12.5, 0.8, 1.2, 1.1), ...tent(-11, 11, false),
    ...redan(0, -5.4, 0).filter((b) => Math.abs(b.x) > 3.3), // either side of the south gate
    ...redan(52, -12, Math.PI / 2), ...redan(-52, 4, -Math.PI / 2),
    // the farm to the south west, with walls round it, and a mill to the east
    ...house(-27, -40, 6, 5, 2, 1), ...house(-41, -29, 6, 4.6, 1, 0), wallOf(-27, -50, 6), wallOf(-15, -41, 3), wallOf(-16, -27, 4), stack2(-35, -47), stack2(-19, -34), crate(-34, -33, 0.8, 1.6, 1.4),
    ...house(30, -40, 6, 5, 1, 2), ...house(40, -30, 6, 4.6, 1, 1), wallOf(24, -30, 4), wallOf(33, -51, 5), stack2(20, -44), stack2(47, -40), crate(36, -36, 1.4, 0.8, 1.4),
    // the fields between: walls and hedges to run to
    ...[[-8, -56, 4], [10, -49, 4], [-9, -38, 3.4], [9, -31, 3.6], [-10, -20, 3], [12, -17, 3.4], [-26, -12, 4], [28, -16, 4], [-34, 16, 3.4], [34, 8, 3.4], [-30, 36, 3.6], [30, 34, 3.6], [12, 50, 3.6], [-12, 52, 3.6], [-22, 62, 3], [22, 62, 3]].map(([x, z, w]) => wallOf(x, z, w)),
    hedge(-44, -56, -30, -56, 2, 0.6), hedge(44, -57, 54, -57, 2, 0.6), hedge(-62, -18, -62, -4, 2, 0.6), hedge(64, 4, 64, 18, 2, 0.6), hedge(-52, 26, -40, 26, 1.8, 0.6), hedge(42, 24, 54, 24, 1.8, 0.6),
    ...[[-12, -68], [13, -66], [-24, -66], [25, -69], [-38, -66], [38, -65], [-4, -74], [6, -77], [-56, -40], [58, -40], [-66, 20], [68, -20], [-58, 40], [58, 42], [-44, 66], [44, 66], [17, -58], [-18, -60], ...lining(3.1, 2.9, 8.4, 1)].flatMap(([x, z], i) => tree(x, z, 3.2 + (i % 3) * 0.4, 2 + (i % 2) * 0.4, 3)),
    // their camps
    ...[[-46, 46], [-41, 50], [-47, 52], [46, 46], [41, 50], [47, 53]].flatMap(([x, z], i) => tent(x, z, i % 2 === 0)), log(-38, 45, true, 1.6), log(38, 45, true, 1.6),
    // the jetty
    ...[-6, 6].flatMap((x) => [crate(x, 77, 1.2, 0.8, 1.2), crate(x * 1.5, 71, 0.8, 1.4, 1.5)]), wallOf(0, 66, 3),
  ],
  ladders: [],
  beds: [[-6, -62, 2.4], [7, -58, 2], [-20, -22, 2.6], [20, -24, 2.6], [-40, -12, 2.4], [40, -6, 2.4], [-22, 46, 2.4], [22, 48, 2.4], [-2, -47, 2.2], [36, 20, 2], [-38, 28, 2], [-14, -70, 2.6], [12, -72, 2.6], ...lining(8, 1.2, 5.5, 300).map(([x, z], i) => [x, z, 2.1 + (i % 3) * 0.35])],
  posts: [[0, 14]],
  spawns: [DROPPED, [-46, 58], [46, 58]], bases: [DROPPED, [0, 60]],
  golds: [], // ammunition is all there is to find
  kegs: [[5, 22.5], [6.5, 23.5], [10.8, 18], [48.5, -7.5], [-48.5, 8.5], [-30.5, -46], [27, -34], [-10, 27]],
  picks: [['ammo', 0, -74], ['ammo', 48, -9], ['ammo', -48, 7], ['ammo', 2.5, 18], ['ammo', 0, 72], ['ammo', -24, -40], ['ammo', 33, -40], ['ammo', 8, 17]].map(([k, x, z]) => [k, x, z]),
  six: {
    from: [...DROPPED, 7], out: [0, 75], // where the Six begin, how far apart, and where they are picked up
    guns: [[-22.4, 21.3, 0], [52, -12, 0], [-52, 4, 0]].map(([x, z, a]) => [x, z, a]),
    posts: [[0, 14, 11], [0, 14, 11], [52, -10, 7], [-52, 6, 7], [0, -26, 9], [-28, -34, 9], [32, -34, 9], [-44, 48, 9], [44, 48, 9], [0, 58, 9]], // where the others stand to begin with: [x, z, how far apart]
    sentries: [[41, -134], [43, -137], [-41, -104], [-43, -101]], // in pairs, in the glen
    camps: [[-46, 58, 8], [46, 58, 8], [0, 14, 9], [-60, -20, 7], [60, -28, 7]],
    say: ['Three guns to silence, then out by the jetty. Nobody knows you’re coming', 'A few of them, and a lot of you. One ball, then the codonet. Come at them from every side'],
  },
  floor: [0.33, 0.45, 0.26], wall: [0.34, 0.36, 0.34], leaves: [[0.24, 0.38, 0.2], [0.3, 0.42, 0.2], [0.4, 0.36, 0.2]],
  crates: [[0.72, 0.68, 0.6], [0.6, 0.36, 0.28], [0.66, 0.62, 0.5], [0.5, 0.5, 0.48], [0.46, 0.36, 0.24], [0.42, 0.34, 0.24], [0.5, 0.62, 0.68], [0.24, 0.38, 0.2], [0.34, 0.26, 0.2], [0.6, 0.52, 0.36], [0.4, 0.4, 0.4], [0.5, 0.44, 0.36]],
}, NORTH);
// ---------- All Gilled Up ----------
// Overgrown farmland for hiding in, all hills, with a trench across each half. Everybody wears a ghillie suit there (`ghillie`: ghillie.js draws it, and
// `spots` in sim.js says what still gives somebody away). Half of it, and the other half is the same turned round.
const DITCH = [[-74, -14, -52, -20], [-52, -20, -33, -13], [-33, -13, -14, -21], [-14, -21, 0, -12], [-33, -13, -36, 6], [-52, -20, -58, -36], [22, -34, 40, -27], [40, -27, 62, -34], [40, -27, 43, -10]];
const ditch = (x, z) => Math.min(...DITCH.map((l) => Math.min(fromLine(x, z, ...l), fromLine(-x, -z, ...l))));
const PLOTS = [[-64, -66, -28, -42, 3.6], [44, -74, 72, -48, 3.2], [2, -58, 20, -42, 4]]; // flat ground for each farm, and how high
const WOLDS = flattened((x, z) => 2.1 * (1 + Math.cos(x * 0.071 + z * 0.034)) + 1.7 * (1 + Math.cos(x * 0.036 - z * 0.083)) + twinHills(x, z, -12, -40, 3.4, 11) + twinHills(x, z, 30, -14, 3.8, 12) + twinHills(x, z, -82, -40, 3, 13) + 0.35 * (1 + Math.cos(x * 0.21 + z * 0.17)), PLOTS, 9);
const path = (x, z) => Math.min(Math.abs(x - 7 * Math.sin(z * 0.06)), Math.abs(z - 34 - 6 * Math.sin(x * 0.05)), Math.abs(z + 34 - 6 * Math.sin(x * 0.05)));
const clearOf = (x, z, r) => PLOTS.every(([a, b, c, d]) => [1, -1].every((s) => x * s < a - r || x * s > c + r || z * s < b - r || z * s > d + r)) && ditch(x, z) > 2.4 + r && Math.abs(x) + Math.abs(z) < 138 && Math.max(Math.abs(x), Math.abs(z)) < 92;
/** n places all over one half, the same every time. */
const strewn = (n, salt, r) => Array.from({ length: n * 3 }, (_, i) => [-92 + chance(salt + i) * 184, -92 + chance(salt + i + 0.5) * 91]).filter(([x, z]) => clearOf(x, z, r) && path(x, z) > r + 0.6).slice(0, n);
const WOOD = strewn(34, 900, 1), GRASS = strewn(74, 1300, 1.5).map(([x, z], i) => [x, z, 2 + chance(i + 71) * 2]), SCRUB = strewn(16, 1700, 1.6);
export const GILLED = {
  id: 'gilled', name: 'All Gilled Up', levels: true, posts: [[30.5, -55.5], [-54.5, -35.5], [-0.5, -7.5], [0.5, 7.5], [54.5, 35.5], [-30.5, 55.5]], size: 100, rim: 2.4, tile: 2, grain: 1.7, ghillie: true, roads: 30,
  ...outline(100, (x, z) => Math.abs(x) + Math.abs(z) < 146 && Math.max(Math.abs(x), Math.abs(z)) < 96),
  height: (x, z) => { const d = ditch(x, z), bank = 0.45 * Math.exp(-(((d - 3.1) / 0.8) ** 2)); return Math.max(0, WOLDS(x, z) + bank - 1.75 * ease((2.5 - d) / 1.4)); },
  paint: (x, z) => { const d = ditch(x, z), way = path(x, z), rough = Math.sin(x * 0.31 + 1) * Math.cos(z * 0.27) + Math.sin(x * 0.11 - z * 0.13); return d < 1.7 ? [0.33, 0.29, 0.2] : way < 1.1 ? [0.44, 0.41, 0.25] : rough > 0.7 ? [0.43, 0.46, 0.23] : rough < -0.8 ? [0.3, 0.39, 0.18] : [0.36, 0.45, 0.2]; },
  boxes: both([
    ...barn(-52, -54, true), ...house(-35, -53, 6, 5.4, 2, 1), ...silo(-61, -45), ...bale(-41, -45), ...bale(-43.4, -45, true), ...tractor(-59, -63, true), crate(-39, -62, 0.8, 1.6, 1.3),
    ...house(56, -66, 6, 5.4, 1, 2), ...hall(60, -54, 6, 4.6, 3), ...bale(48, -52), ...bale(48, -54.3, true), ...car(68, -66, false, 5), ...house(11, -50, 6, 5, 1, 1),
    ...fence(-68, -40, -30, -40, [10, 26]), ...fence(-68, -70, -68, -40, [16]), ...fence(42, -46, 76, -46, [12, 24]), ...fence(-8, -66, 24, -66, [14], 3, 1.2, 0.35), ...fence(74, -76, 74, -46, [18]),
    ...WOOD.flatMap(([x, z], i) => tree(x, z, 3 + (i % 3) * 0.5, 1.9 + (i % 4) * 0.3, 2.8, 0.42)),
    ...SCRUB.map(([x, z], i) => hedge(x - (i % 2 ? 1.6 : 0), z - (i % 2 ? 0 : 1.6), x + (i % 2 ? 1.6 : 0), z + (i % 2 ? 0 : 1.6), 1.3 + (i % 3) * 0.2, 0.7)),
    log(-22, -36, true), log(-70, -26, false), log(16, -24, true), log(70, -20, true), log(-44, -84, true), log(34, -84, false), boulder(-24, -4, 1.6, 1.2, 1.5), boulder(24, -6, 1.4, 1.7, 1.6), boulder(-80, -58, 1.5, 1.4, 1.5), boulder(82, -44, 1.6, 1.3, 1.6), boulder(-4, -76, 1.5, 1.3, 1.5), boulder(52, -8, 1.5, 1.8, 1.7),
  ]),
  ladders: siloLadder(-61, -45, 10), beds: beds(GRASS),
  tufts: [...strewn(210, 2100, 0.8), ...strewn(60, 2900, 0.3)].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  spawns: [[-20, -86], [20, 86], [20, -86], [-20, 86], [-46, -80], [46, 80], [44, -84], [-44, 84]], bases: [[0, -84], [0, 84]],
  golds: [[-24.5, -28.5], [64.5, -24.5], [-76.5, -30.5], [28.5, -58.5], [-10.5, -60.5]].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  kegs: [[-45.5, -44.5], [62.5, -47.5], [16.5, -42.5], [-64.5, -50.5], [34.5, -44.5]].flatMap(([x, z]) => [[x, z], [-x, -z]]),
  picks: [...twins('snipe', -24.5, -74.5), ...twins('snipe', 50.5, -40.5), ...twins('rail', 6.5, -30.5), ...twins('rocket', -70.5, -8.5), ...twins('shell', -47.5, -36.5), ...twins('smg', 28.5, -72.5), ...twins('smg', -19.5, -58.5), ...twins('mini', 80.5, -30.5), ...twins('plate', -60.5, -76.5), ...twins('zap', 40.5, -56.5), ...twins('saw', -84.5, -20.5)],
  floor: [0.36, 0.45, 0.2], wall: [0.38, 0.4, 0.3], leaves: [[0.27, 0.39, 0.17], [0.34, 0.44, 0.19], [0.4, 0.42, 0.2]], crates: HUGE.find((q) => q.id === 'farm').crates,
};
// ---------- more of the same, elsewhere ----------
// Other country to hide in, each with its own weed and so its own suits (`weed`: see weedOf in ghillie.js). `wild` lays one out: half of it, and the other
// half is the same turned round. dug: trenches, plots: flat ground for buildings [x0, z0, x1, z1, how high], way: paths, 0 along the middle of one.
function wild({ salt, dug, plots, land, way: lane = () => 99, deep = 1.75, flats = () => 0, woods = 30, high, fell = tree, grass = 70, fields = [], built, paint, half = 100, ...more }) {
  const way = (x, z) => Math.min(lane(x, z), lane(-x, -z)); // everything is the same turned half round, or it would be better on one side: no hill may break that either
  const cut = (x, z) => Math.min(99, ...dug.map((l) => Math.min(fromLine(x, z, ...l), fromLine(-x, -z, ...l)))), shape = flattened(land, plots, 9), edge = (x, z) => Math.abs(x) + Math.abs(z) < 138 && Math.max(Math.abs(x), Math.abs(z)) < 92;
  const clear = (x, z, r) => plots.every(([a, b, c, d]) => [1, -1].every((s) => x * s < a - r || x * s > c + r || z * s < b - r || z * s > d + r)) && cut(x, z) > 2.4 + r && edge(x, z);
  const strew = (n, from, r) => Array.from({ length: n * 4 }, (_, i) => [-92 + chance(salt + from + i) * 184, -92 + chance(salt + from + i + 0.5) * 91]).filter(([x, z]) => clear(x, z, r) && way(x, z) > r + 0.6).slice(0, n);
  const starts = [[-20, -86], [20, -86], [-46, -80], [44, -84], [0, -84]], wood = strew(woods, 900, 1).filter(([x, z]) => !flats(x, z) && starts.every(([a, b]) => Math.hypot(a - x, b - z) > 5)), rows = fields.flatMap(([a, b, c, d]) => { const out = []; for (let x = a + 2.5; x <= c - 1.5; x += 5.1) for (let z = b + 2.5; z <= d - 1.5; z += 5.1) if (cut(x, z) > 3.8 && way(x, z) > 3) out.push([x, z, 2.95]); return out; });
  const map = {
    levels: true, size: half, rim: 2.4, tile: 2, grain: 1.7, ghillie: true, roads: 30,
    ...outline(half, (x, z) => Math.abs(x) + Math.abs(z) < 146 && Math.max(Math.abs(x), Math.abs(z)) < 96),
    height: (x, z) => { const d = cut(x, z), bank = 0.45 * Math.exp(-(((d - 3.1) / 0.8) ** 2)); return Math.max(0, shape(x, z) + bank - deep * ease((2.5 - d) / 1.4)); },
    paint: (x, z) => paint(x, z, cut(x, z), way(x, z)),
    boxes: both([...built, ...wood.flatMap(([x, z], i) => fell(x, z, i))]),
    beds: beds([...rows, ...strew(grass, 1300, 1.5).filter(([x, z]) => !flats(x, z)).map(([x, z], i) => [x, z, 2 + chance(i + salt) * 2])]),
    tufts: [...strew(220, 2100, 0.8), ...strew(60, 3100, 0.3)].filter(([x, z]) => !flats(x, z)).flatMap(([x, z]) => [[x, z], [-x, -z]]),
    spawns: [[-20, -86], [20, 86], [20, -86], [-20, 86], [-46, -80], [46, 80], [44, -84], [-44, 84]], bases: [[0, -84], [0, 84]],
    crates: HUGE.find((q) => q.id === 'farm').crates, ...more,
  };
  map.boxes.push(...map.rock);
  return map;
}
const paired = (list) => list.flatMap(([x, z]) => [[x, z], [-x, -z]]);
const cabin = (x, z, look = 9) => house(x, z, 4.6, 4.2, 1, look); // logs
// Snow: firs, a frozen river across the middle, cabins and a sawmill. Frosted reeds, and suits the same.
const ICE = (x, z) => Math.abs(z * 0.94 + x * 0.34 - 5 * Math.sin(x * 0.05)), WINTER = wild({
  id: 'winter', name: 'Cod Winter', salt: 4200, snow: true, wind: [6.2, 2.4],
  dug: [[-80, -30, -58, -24], [-58, -24, -38, -34], [-38, -34, -20, -28], [-58, -24, -62, -44], [16, -38, 38, -44], [38, -44, 60, -36], [38, -44, 36, -62]],
  plots: [[-52, -70, -26, -50, 4], [54, -72, 78, -50, 4.6], [-6, -54, 12, -38, 3.6]],
  land: (x, z) => (2.6 + 1.9 * Math.cos(x * 0.06 - z * 0.045) + 1.5 * Math.cos(x * 0.034 + z * 0.09) + twinHills(x, z, -30, -16, 3.2, 11) + twinHills(x, z, 52, -14, 4, 13) + twinHills(x, z, -78, -58, 3.4, 13) + 1.2) * ease((ICE(x, z) - 4) / 11) + 0.25,
  flats: (x, z) => ICE(x, z) < 6.5, way: (x, z) => Math.abs(z + 45 - 7 * Math.sin(x * 0.045)),
  woods: 74, fell: (x, z, i) => fir(x, z, 0.95 + (i % 4) * 0.17), grass: 66,
  built: [
    ...cabin(-44, -62), ...cabin(-32, -57), crate(-38.5, -54, 0.8, 1.6, 1.3), log(-47, -53, true), ...hall(66, -61, 7, 5, 3), log(58, -54, true), log(58, -56, true), log(74, -54, false), crate(60, -67, 1.6, 0.8, 1.3), ...cabin(3, -46), log(-3, -41, false),
    ...fence(-56, -48, -22, -48, [12, 24], 3, 1.2, 0.35), ...fence(50, -48, 80, -48, [16], 3, 1.2, 0.35),
    log(-20, -12, true), log(24, -22, false), log(-66, -10, true), log(70, -30, true), log(-10, -72, true), log(34, -78, true), boulder(-46, -8, 1.7, 1.3, 1.7), boulder(12, -14, 1.5, 1.8, 1.6), boulder(-84, -40, 1.5, 1.4, 1.6), boulder(84, -30, 1.6, 1.3, 1.7), boulder(26, -56, 1.4, 1.6, 1.5), boulder(-14, -58, 1.6, 1.3, 1.6),
  ],
  paint: (x, z, d, way) => (d < 1.7 ? [0.5, 0.46, 0.42] : ICE(x, z) < 3.6 ? (Math.sin(x * 0.4 + z * 0.2) > 0.6 ? [0.72, 0.84, 0.91] : [0.62, 0.77, 0.86]) : way < 1.1 ? [0.76, 0.75, 0.75] : Math.sin(x * 0.13) * Math.cos(z * 0.11) > 0.25 ? [0.7, 0.75, 0.82] : [0.77, 0.8, 0.85]),
  weed: { tints: [[0.84, 0.88, 0.93], [0.74, 0.78, 0.83], [0.93, 0.95, 0.98], [0.72, 0.69, 0.58], [0.84, 0.83, 0.78]], suit: [0.78, 0.81, 0.86] },
  golds: paired([[-30.5, -24.5], [62.5, -20.5], [-70.5, -36.5], [22.5, -64.5], [-18.5, -78.5]]), kegs: paired([[-24.5, -52.5], [52.5, -58.5], [10.5, -34.5], [-58.5, -60.5], [36.5, -32.5]]),
  picks: [...twins('snipe', -24.5, -72.5), ...twins('snipe', 46.5, -28.5), ...twins('rail', 14.5, -28.5), ...twins('rocket', -72.5, -20.5), ...twins('shell', -46.5, -42.5), ...twins('smg', 26.5, -72.5), ...twins('mini', 80.5, -42.5), ...twins('plate', -62.5, -74.5), ...twins('zap', 44.5, -52.5), ...twins('saw', -86.5, -24.5)],
  floor: [0.92, 0.94, 0.97], wall: [0.5, 0.52, 0.56], leaves: [[0.2, 0.3, 0.24], [0.26, 0.36, 0.3], [0.3, 0.38, 0.34]],
});
// Late autumn on a moor: bracken, peat cuttings, stone walls, a ring of standing stones and a chapel with no roof. Brown, all of it.
const RING = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 0.698) * 7.5, Math.sin(i * 0.698) * 7.5]), MOOR = wild({
  id: 'bracken', name: 'Bracken Point', salt: 7300,
  dug: [[-70, -46, -46, -40], [-46, -40, -30, -48], [-30, -48, -10, -40], [-46, -40, -44, -20], [20, -24, 42, -18], [42, -18, 66, -26], [42, -18, 46, -40]],
  plots: [[-76, -76, -50, -58, 5], [8, -72, 30, -54, 4.4], [60, -60, 80, -42, 5.2], [-10, -10, 10, 0, 5.4]],
  land: (x, z) => 2.6 + 2.2 * Math.cos(x * 0.052 + z * 0.06) + 1.8 * Math.cos(x * 0.09 - z * 0.03) + twinHills(x, z, 0, 0, 1.9, 17) + twinHills(x, z, -16, -26, 3.2, 10) + twinHills(x, z, 34, -56, 3.4, 12) + twinHills(x, z, -84, -18, 4.2, 14) + 0.4 * Math.cos(x * 0.24 + z * 0.19),
  way: (x, z) => Math.abs(z + 32 + 8 * Math.sin(x * 0.04 + 0.5)), woods: 20, fell: (x, z, i) => tree(x, z, 2.7 + (i % 3) * 0.5, 1.6 + (i % 3) * 0.3, 2.2, 0.4), grass: 92,
  built: [
    ...wall(-72, -72, -56, -72, 4.4, [-64], 0, 3), ...wall(-72, -62, -62, -62, 3.4, [-68], 0, 3), ...wall(-72, -71.8, -72, -62.2, 5.6, [], 0, 3), ...wall(-56, -71.8, -56, -65, 3.4, [-68.4], 0, 3), boulder(-59, -62.4, 1.3, 0.9, 1.1), boulder(-65, -67, 0.9, 0.5, 1.1), // the chapel
    ...cabin(19, -63, 3), ...bale(26, -58, true), crate(12, -58, 0.8, 1.6, 1.3), ...barn(70, -51), ...bale(63, -46), ...tractor(77, -44, true),
    ...RING.filter(([, z], i) => z < -0.2 || i === 0).map(([x, z], i) => boulder(x, z, 0.75, 0.55, 2.6 + (i % 3) * 0.5)),
    ...fence(-80, -56, -46, -56, [14, 28], 3, 1.15, 0.45), ...fence(6, -50, 34, -50, [14], 3, 1.15, 0.45), ...fence(-28, -12, -28, -34, [10], 3, 1.15, 0.45), ...fence(56, -8, 56, -36, [14], 3, 1.15, 0.45),
    log(-40, -70, true), log(50, -72, false), log(-60, -30, true), log(16, -34, true), boulder(-20, -8, 1.8, 1.4, 1.8), boulder(30, -8, 1.5, 1.9, 1.9), boulder(-86, -42, 1.7, 1.4, 1.7), boulder(84, -20, 1.7, 1.5, 1.8), boulder(-14, -62, 1.5, 1.6, 1.6), boulder(46, -56, 1.6, 1.4, 1.7), boulder(-54, -8, 1.5, 1.5, 1.6),
  ],
  paint: (x, z, d, way) => { const rough = Math.sin(x * 0.29 + 1) * Math.cos(z * 0.25) + Math.sin(x * 0.1 - z * 0.14); return d < 1.7 ? [0.2, 0.15, 0.11] : way < 1 ? [0.5, 0.43, 0.32] : rough > 0.7 ? [0.47, 0.38, 0.2] : rough < -0.8 ? [0.33, 0.25, 0.15] : [0.41, 0.32, 0.18]; },
  weed: { tints: [[0.48, 0.32, 0.15], [0.56, 0.4, 0.18], [0.39, 0.26, 0.13], [0.6, 0.47, 0.24], [0.44, 0.36, 0.17]], suit: [0.36, 0.26, 0.14], wide: 1.25, lean: 0.95, tall: 0.95 },
  golds: paired([[-22.5, -56.5], [54.5, -44.5], [-64.5, -52.5], [32.5, -30.5], [2.5, -76.5]]), kegs: paired([[-48.5, -66.5], [58.5, -56.5], [4.5, -56.5], [-36.5, -30.5], [28.5, -74.5]]),
  picks: [...twins('snipe', -34.5, -76.5), ...twins('snipe', 64.5, -32.5), ...twins('rail', 4.5, -26.5), ...twins('rocket', -74.5, -28.5), ...twins('shell', -52.5, -50.5), ...twins('smg', 38.5, -78.5), ...twins('mini', 82.5, -50.5), ...twins('plate', -46.5, -84.5), ...twins('zap', 24.5, -44.5), ...twins('saw', -86.5, -30.5)],
  floor: [0.42, 0.33, 0.19], wall: [0.42, 0.4, 0.36], leaves: [[0.5, 0.31, 0.13], [0.58, 0.4, 0.16], [0.42, 0.25, 0.12]],
});
// The end of summer: whole fields of corn over low hills, with a farm in each corner and lanes between. Taller than you are, and gold.
const CORN = wild({
  id: 'corn', name: 'Children of the Cod', salt: 9100,
  dug: [[-88, -34, -62, -36], [-14, -30, 8, -36], [8, -36, 30, -32], [8, -36, 6, -54]], deep: 1.6,
  plots: [[-60, -78, -30, -56, 3], [50, -74, 80, -52, 3.4], [14, -60, 30, -44, 3]],
  land: (x, z) => 1.5 + 1.3 * Math.cos(x * 0.05 + z * 0.04) + 1.1 * Math.cos(x * 0.028 - z * 0.066) + twinHills(x, z, -30, -14, 2.4, 13) + twinHills(x, z, 60, -24, 2.6, 14) + 0.25 * Math.cos(x * 0.2 + z * 0.16),
  way: (x, z) => Math.min(Math.abs(x + 22 - 3 * Math.sin(z * 0.05)), Math.abs(x - 22 + 3 * Math.sin(-z * 0.05)), Math.abs(Math.abs(z) - 47 - 2 * Math.sin(x * 0.05) * Math.sign(z))), woods: 16, fell: (x, z, i) => tree(x, z, 3 + (i % 3) * 0.5, 2 + (i % 3) * 0.3, 2.8, 0.42), grass: 22,
  fields: [[-88, -30, -56, -4], [-50, -40, -26, -4], [-16, -26, 16, -2], [28, -42, 52, -4], [60, -44, 88, -6], [-10, -80, 12, -58], [-86, -72, -66, -52], [32, -84, 48, -56]],
  built: [
    ...barn(-50.6, -69.4, true), ...house(-35.2, -62, 5.4, 5, 2, 1), ...silo(-56, -59.4), ...bale(-46, -59), ...tractor(-37, -74.4, true), crate(-33, -70.6, 0.8, 1.6, 1.3), ...house(64, -64, 6, 5.4, 2, 2), ...hall(74, -58, 5, 4.4, 3), ...car(56, -57, false, 5), ...bale(54, -70, true), ...cabin(22, -52, 1), ...bale(28, -46),
    ...fence(-62, -54, -28, -54, [10, 26]), ...fence(48, -50, 82, -50, [14]), ...bale(-60, -48), ...bale(18, -38), ...bale(44, -48, true), ...bale(-20, -82), ...bale(80, -48),
    log(-24, -24, true), log(56, -14, false), log(-72, -44, true), log(20, -76, true),
  ],
  paint: (x, z, d, way) => { const rough = Math.sin(x * 0.33 + 1) * Math.cos(z * 0.28) + Math.sin(x * 0.12 - z * 0.13); return d < 1.7 ? [0.4, 0.31, 0.2] : way < 1.2 ? [0.62, 0.5, 0.33] : rough > 0.6 ? [0.7, 0.57, 0.26] : rough < -0.8 ? [0.54, 0.42, 0.2] : [0.63, 0.5, 0.23]; },
  weed: { tints: [[0.82, 0.62, 0.24], [0.74, 0.57, 0.22], [0.9, 0.72, 0.32], [0.62, 0.54, 0.22], [0.78, 0.56, 0.2]], suit: [0.62, 0.46, 0.18], tall: 1.22, wide: 0.85, lean: 0.35, head: [0.95, 0.78, 0.26] },
  golds: paired([[-20.5, -34.5], [54.5, -34.5], [-62.5, -44.5], [32.5, -52.5], [-24.5, -86.5]]), kegs: paired([[-30.5, -50.5], [58.5, -47.5], [16.5, -64.5], [-64.5, -78.5], [24.5, -24.5]]),
  picks: [...twins('snipe', -26.5, -74.5), ...twins('snipe', 56.5, -20.5), ...twins('rail', 20.5, -14.5), ...twins('rocket', -53.5, -46.5), ...twins('shell', -26.5, -54.5), ...twins('smg', 26.5, -84.5), ...twins('mini', 84.5, -48.5), ...twins('plate', -58.5, -82.5), ...twins('zap', 46.5, -44.5), ...twins('saw', -90.5, -46.5)],
  floor: [0.6, 0.5, 0.25], wall: [0.46, 0.42, 0.32], leaves: [[0.4, 0.45, 0.17], [0.52, 0.5, 0.2], [0.6, 0.48, 0.18]],
});
/** Everywhere that people wear a ghillie suit. */
export const WILDS = ['gilled', 'winter', 'bracken', 'corn'];
GILLED.boxes.push(...GILLED.rock);
MAPS.push(GILLED, WINTER, MOOR, CORN);
// ---------- indoors ----------
// Whole buildings with nothing outside them: no copter, no artillery (`inside`), no tanks. The far end of most is laid out like the near one, so that neither
// side has the better of it, but it is not the same place: `ends` gives it other colours, by what each thing looks like. The church is not the same at all.
const ends = (list, swap = {}) => [...list, ...list.map((b) => ({ ...b, x: -b.x, z: -b.z, look: swap[b.look] ?? b.look, ...(b.panes ? { panes: b.panes.map((v) => -v) } : {}) }))];
const slab = (x, z, w, d, h, look, low = 0) => ({ x, z, w, d, h: low + h, look, ...(low > 0 ? { under: low } : {}) });
const rail = (x0, z0, x1, z1, low) => slab((x0 + x1) / 2, (z0 + z1) / 2, Math.max(0.1, Math.abs(x1 - x0) / 2), Math.max(0.1, Math.abs(z1 - z0) / 2), 1, 3, low);
const sides = (f) => [-1, 1].flatMap(f);

// The mall: two floors of shops round a concourse, with bridges over it, escalators, a fountain, and a food court at one end.
const MALL = {
  id: 'mall', name: 'Mall of Codmerica', inside: true, levels: true, size: 40, rim: 4.9, tile: 1.6,
  boxes: [
    ...ends([
      ...sides((s) => [
        ...wall(s * 11, -40, s * 11, -37, 3.2, [], 0, 9), ...wall(s * 11, -32, s * 11, -26.5, 3.2, [], 0, 9), ...wall(s * 11, -21, s * 11, -14.6, 3.2, [], 0, 9), ...wall(s * 11, -9.4, s * 11, -6, 3.2, [], 0, 9), // shop fronts, wide open
        ...wall(s * 11.2, -6, s * 40, -6, 3.2, [s * 18, s * 32]), ...wall(s * 11.2, -18, s * 40, -18, 3.2, [s * 33]), ...wall(s * 11.2, -29, s * 40, -29, 3.2, [s * 24]),
        ...wall(s * 13, -39.8, s * 13, -6, 7.6, [-35, -24, -12], 3.6, 9), ...wall(s * 13.2, -6, s * 40, -6, 7.6, [s * 22, s * 35], 3.6), ...wall(s * 13.2, -20, s * 40, -20, 7.6, [s * 28], 3.6), // upstairs
        slab(s * 17, -12, 0.45, 3.4, 1.9, 4), slab(s * 21, -12, 0.45, 3.4, 1.9, 5), slab(s * 25, -12, 0.45, 3.4, 1.9, 4), slab(s * 29.5, -10, 2.4, 0.7, 1.1, 10), slab(s * 36.5, -14, 1.2, 1.2, 1.7, 5), // racks, and a counter
        slab(s * 18, -24, 2.6, 0.45, 1.9, 5), slab(s * 18, -26.4, 2.6, 0.45, 1.9, 4), slab(s * 26, -22, 0.7, 1.8, 1.1, 10), slab(s * 31, -25.6, 1.6, 0.8, 1.7, 4), slab(s * 37, -22, 0.8, 1.7, 1.1, 5),
        slab(s * 17, -36.6, 1, 1, 1, 12), slab(s * 21.4, -33, 1, 1, 1, 12), slab(s * 25.6, -36.8, 1, 1, 1, 12), slab(s * 30, -33.2, 1, 1, 1, 12), slab(s * 36, -36, 0.7, 2.6, 1.2, 10), // tables
        slab(s * 19, -13, 2.4, 0.5, 1.8, 4, 3.6), slab(s * 27, -10, 0.5, 2.2, 1.8, 5, 3.6), slab(s * 34, -14.6, 1.8, 0.7, 1.1, 10, 3.6), slab(s * 18.6, -27, 0.5, 3, 1.8, 5, 3.6), slab(s * 25, -33, 2.4, 0.6, 1.1, 10, 3.6), slab(s * 33, -27, 1.1, 1.1, 1.7, 4, 3.6), slab(s * 36, -36, 1.4, 1.4, 1.1, 5, 3.6),
        slab(s * 8, -34.5, 0.6, 1.6, 0.9, 12), slab(s * 8, -23.6, 0.8, 0.8, 1, 11), slab(s * 8, -12, 0.6, 1.6, 0.9, 12), ...[-34, -26, -12].map((z) => post(s * 5.6, z, 3.2, 0, 0.35)), // benches, planters, pillars
        slab(s * 26, -2.6, 1.8, 0.6, 1.1, 10), slab(s * 17, 2.4, 0.8, 0.8, 1, 11), slab(s * 35, 1.6, 0.6, 1.7, 1.7, 4),
        rail(s * 4, -32, s * 4, -20.2, 3.6), rail(s * 4, -15.8, s * 4, -8, 3.6),
      ]),
      ...stairs(-2.5, -9, 0, -1, 3.6, 0, 1.2), ...stairs(2.5, -27.1, 0, 1, 3.6, 0, 1.2), rail(-3.8, -32, 3.8, -32, 3.6), rail(-0.9, -8, 3.8, -8, 3.6), rail(-3.8, -20.1, 1, -20.1, 3.6),
      slab(0, -37, 2.4, 0.8, 1.1, 10), slab(-7.8, -38, 0.6, 1, 2.2, 13),
      rail(-4, -4, 4, -4, 3.6), rail(-4, -3.8, -4, 3.8, 3.6),
    ], { 4: 14, 5: 15, 9: 16, 10: 17, 12: 18, 13: 19 }),
    slab(0, 0, 2.6, 2.6, 0.8, 20), slab(0, 0, 0.8, 0.8, 2.6, 21), // the fountain
    ...deck(-40, -40, 40, 40, 3.6, { size: 4, holes: [[-4, -32, 4, -20], [-4, -16, 4, -8], [-4, -4, 4, 4], [-4, 8, 4, 16], [-4, 20, 4, 32]] }),
    ...deck(-40, -40, 40, 40, 8, { size: 5, roof: true, look: 0, holes: [[-5, -30, 5, -10], [-5, 10, 5, 30]] }),
  ],
  kegs: paired([[-22.5, -9.5], [33.5, -31.5], [6.5, -20.5], [14.5, -3.5]]), golds: paired([[-37.5, -9.5], [28.5, -38.5], [38.5, -26.5]]),
  picks: [...twins('snipe', 1.5, -18.5, 3.6), ...twins('rail', -34.5, -32.5, 3.6), ...twins('rocket', 38.5, -38.5), ...twins('shell', 23.5, -8.5), ...twins('smg', -14.5, -33.5), ...twins('mini', 38.5, -9.5, 3.6), ...twins('plate', -28.5, -24.5), ...twins('zap', 14.5, -26.5), ...twins('saw', -38.5, -2.5), ...twins('armor', 6.5, -2.5)],
  spawns: [[-5, -38.5], [5, 38.5], [16, -39], [-16, 39], [-24, -31], [24, 31], [34, -38], [-34, 38]], bases: [[3.5, -38.5], [-3.5, 38.5]],
  floor: [0.82, 0.8, 0.76], wall: [0.8, 0.76, 0.7],
  crates: [[0.88, 0.84, 0.78], [0.74, 0.72, 0.7], [0.56, 0.6, 0.66], [0.62, 0.64, 0.68], [0.3, 0.5, 0.72], [0.84, 0.42, 0.5], [0.7, 0.86, 0.92], [0.36, 0.6, 0.3], [0.46, 0.34, 0.24], [0.4, 0.62, 0.72], [0.9, 0.88, 0.84], [0.3, 0.56, 0.3], [0.7, 0.46, 0.3], [0.86, 0.24, 0.22], [0.9, 0.7, 0.26], [0.4, 0.66, 0.46], [0.86, 0.56, 0.36], [0.5, 0.36, 0.3], [0.92, 0.84, 0.6], [0.2, 0.5, 0.86], [0.6, 0.66, 0.7], [0.36, 0.72, 0.88]],
};
// The church: a long nave with pews, aisles behind the pillars, an altar up steps at one end and an organ loft over the door at the other. A cloister down
// one side of it, chapels down the other.
const PANE = [22, 23, 24, 25], CHURCH = {
  id: 'church', name: 'Holy Cod', inside: true, levels: true, uneven: true, size: 30, rim: 8.6, tile: 1.6,
  boxes: [
    ...sides((s) => [
      ...wall(s * 14, -30, s * 14, 30, 11.4, [-22, -14, 0, 13, 24]), ...[-19, -7, 6, 18].map((z, i) => slab(s * 13.72, z, 0.09, 1.3, 5, PANE[(i + (s > 0 ? 0 : 2)) % 4], 4)), // stained glass
      ...[-15, -8, -1, 6, 13].map((z) => post(s * 8.4, z, 11.2, 0, 0.75)),
      ...Array.from({ length: 8 }, (_, i) => slab(s * 4.3, -9.6 + i * 3, 2.7, 0.34, 1.1, 4)), // pews
      slab(s * 5.4, -18.6, 0.45, 2, 1.1, 5), slab(s * 11.4, -18.5, 0.7, 0.7, 1.4, 9), slab(s * 11.6, 3, 0.5, 1.6, 1.1, 5), slab(s * 11.4, 17.2, 0.6, 0.6, 1.3, 10),
      ...stairs(s * 11.8, 14.6, 0, 1, 4.4, 0, 1.1), post(s * 5, 22.6, 4, 0, 0.45), // up to the loft
    ]),
    // the altar
    slab(0, -26, 8, 3.9, 1.1, 1), slab(0, -21.6, 8, 0.5, 0.55, 2), slab(0, -27.6, 2.2, 0.7, 1.1, 11, 1.1), slab(-5.6, -28, 0.5, 0.5, 2.4, 10, 1.1), slab(5.6, -28, 0.5, 0.5, 2.4, 10, 1.1), slab(-6.6, -24.2, 0.6, 0.6, 1.5, 9, 1.1), slab(0, -29.6, 3.4, 0.2, 7, 25, 2.2),
    // the loft, and the organ
    ...deck(-14, 22, 14, 30, 4.4, { size: 4 }), rail(-10.4, 22, 10.4, 22, 4.4), ...[-4.5, -3, -1.5, 0, 1.5, 3, 4.5].map((x, i) => slab(x, 29.2, 0.55, 0.55, 4.6 - Math.abs(i - 3) * 0.7, 10, 4.4)), slab(0, 27.6, 1.6, 0.6, 1.1, 5, 4.4),
    slab(0, 25.6, 1.2, 1.2, 1.2, 9), // the font, inside the door
    // the cloister, on one side: a covered walk round a garden
    ...[-22, -14, -6, 2, 10, 18].map((z) => post(-19, z, 4.2, 0, 0.4)), ...[-22, -14, 6, 18].map((z) => post(-26, z, 4.2, 0, 0.4)), slab(-22.5, -18, 2.4, 0.6, 1.3, 7), slab(-22.5, 14, 2.4, 0.6, 1.3, 7), slab(-22.5, -4, 1.1, 1.1, 1.4, 9), slab(-20.4, 6, 0.6, 1.8, 1.1, 12), slab(-24.8, -10, 0.6, 1.8, 1.1, 12), ...wall(-29.8, -25, -14.2, -25, 4.4, [-22]), ...wall(-29.8, 23, -14.2, 23, 4.4, [-24]),
    slab(-18, -28, 1.6, 0.6, 1.7, 4), slab(-26, 27, 0.6, 1.4, 1.7, 5),
    // the chapels, and the vestry, on the other
    ...wall(14.2, -18, 29.8, -18, 4.4, [23]), ...wall(14.2, -5, 29.8, -5, 4.4, [18, 27]), ...wall(14.2, 8, 29.8, 8, 4.4, [23]), ...wall(14.2, 20, 29.8, 20, 4.4, [18, 27]),
    slab(20, -24, 0.6, 2.4, 1.9, 5), slab(26, -27, 1.8, 0.7, 1.1, 11), slab(19, -11, 1.8, 0.4, 1.1, 4), slab(26, -13, 0.7, 0.7, 1.8, 10), slab(26, -9, 1.8, 0.4, 1.1, 4), slab(21, 2, 2, 0.4, 1.1, 4), slab(27.6, 1, 0.8, 1.4, 1.5, 9), slab(18.6, 14, 1.4, 1.4, 1.6, 5), slab(25.4, 15, 0.5, 2, 1.9, 4), slab(23, 25.6, 2, 0.7, 1.1, 11), slab(17.4, 26, 0.6, 0.6, 1.7, 9),
    ...deck(-30, -30, -14, 30, 4.8, { size: 4, roof: true, look: 0, holes: [[-26, -20, -18, 16]] }), ...deck(14, -30, 30, 30, 4.8, { size: 4, roof: true, look: 0 }), ...deck(-14, -30, 14, 30, 11.8, { size: 4.6, roof: true, look: 0 }),
  ],
  posts: [[0.5, -18.5], [-22.5, -8.5], [23.5, -1.5], [0.5, 19.5]],
  kegs: [[10.5, -22.5], [-6.5, 18.5], [-27.5, 4.5], [27.5, -21.5], [16.5, 11.5], [-19.5, -18.5]], golds: [[0.5, -24.5, 1.1], [0.5, 24.5, 4.4], [-28.5, -12.5], [28.5, 5.5], [21.5, 28.5], [-28.5, 28.5]],
  picks: [['snipe', 4.5, 24.5, 4.4], ['snipe', 4.5, -23.5, 1.1], ['rail', -28.5, 19.5], ['rail', 28.5, -15.5], ['rocket', 28.5, 28.5], ['rocket', -28.5, -28.5], ['shell', -11.5, -10.5], ['shell', 11.5, 9.5], ['smg', -16.5, 0.5], ['smg', 17.5, -7.5], ['mini', 23.5, -28.5], ['mini', -21.5, 28.5], ['plate', 16.5, 5.5], ['plate', -16.5, -13.5], ['zap', 10.5, 26.5], ['zap', -10.5, -27.5], ['saw', -23.5, 9.5], ['saw', 22.5, 18.5], ['armor', 0.5, -14.5], ['armor', 0.5, 15.5]],
  spawns: [[-2.5, -19.5], [2.5, 18.5], [11, -28], [-11, 27.5], [-16.5, -23], [17, 22.5], [17, -21], [-17, 20.5]], bases: [[0.5, -19.5], [0.5, 23.4]], sites: [[-2, 16], [-25, 10], [0, -14], [-20, -10]],
  floor: [0.62, 0.58, 0.54], wall: [0.66, 0.62, 0.56],
  crates: [[0.7, 0.66, 0.6], [0.56, 0.44, 0.34], [0.5, 0.4, 0.32], [0.78, 0.74, 0.66], [0.46, 0.3, 0.2], [0.38, 0.24, 0.17], [0.7, 0.86, 0.92], [0.34, 0.5, 0.26], [0.42, 0.32, 0.22], [0.8, 0.78, 0.72], [0.86, 0.68, 0.3], [0.92, 0.9, 0.84], [0.44, 0.36, 0.28], [0.6, 0.5, 0.4], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.82, 0.2, 0.24], [0.2, 0.42, 0.86], [0.95, 0.74, 0.2], [0.3, 0.68, 0.42]],
};
// The power station: a reactor in the middle with a gantry round it, a hall of turbines at one end and one of boilers at the other, control rooms and pipes.
const PLANT = {
  id: 'plant', name: 'Megacod Power', inside: true, levels: true, size: 36, rim: 8.9, tile: 1.6,
  boxes: [
    ...ends([
      ...wall(-36, -13, 36, -13, 11.8, [-30, -21, -7, 7, 18, 30]), // the hall
      ...[-20, 0, 20].flatMap((x) => [slab(x, -25, 1.7, 5.4, 2.9, 9), slab(x, -18.4, 1, 1.1, 2.1, 10), slab(x + 2.6, -29, 0.7, 0.7, 1.2, 5)]), // turbines
      ...[-29.6, -10, 10, 29.6].map((x) => post(x, -24, 11.6, 0, 0.7)),
      slab(-28, -33.6, 5, 0.5, 1.1, 11), slab(9.8, -33.6, 4, 0.5, 1.1, 11), slab(33, -29, 0.6, 3, 1.1, 11), slab(-33.6, -21, 0.7, 1.8, 1.7, 4), slab(28, -17, 1.6, 0.7, 1.7, 5), // pipes along the floor
      ...deck(-36, -36, -28, -28, 4.4, { size: 4 }), ...stairs(-34.6, -20.4, 0, -1, 4.4, 0, 1.2), rail(-28, -36, -28, -28, 4.4), rail(-33.2, -28, -28, -28, 4.4), slab(-31, -34, 1.8, 0.6, 1.2, 12, 4.4), // a lookout over it
      // beside the reactor: a control room, with a window, and stores
      ...wall(15, -12.8, 15, -4, 4.4, [-8]), ...wall(15.2, -4, 36, -4, 4.4, [20, 31]), slab(24, -10.8, 3.4, 0.6, 1.3, 12), slab(22, -7, 1.6, 0.6, 1.1, 12), slab(33, -9, 0.7, 1.8, 1.8, 13), ...deck(15, -13, 36, -4, 4.8, { size: 4.6 }), rail(15, -13, 15, -4, 4.8), rail(17.6, -4, 36, -4, 4.8),
      ...wall(-15, -12.8, -15, -3, 4.4, [-6]), slab(-22, -9, 0.7, 2.2, 1.9, 4), slab(-27, -6.4, 2, 0.7, 1.7, 5), slab(-33, -10, 1.3, 1.3, 1.6, 4), slab(-19, -3.6, 1.4, 0.7, 1.1, 5),
      // the gantry round the reactor
      ...deck(-9, -9, 9, -6.6, 4.8, { size: 3 }), ...deck(-9, -6.6, -6.6, 6.6, 4.8, { size: 3.3 }), rail(-9, -9, 9, -9, 4.8), rail(-9, -8.8, -9, -1.4, 4.8), rail(-9, 1.4, -9, 6.4, 4.8), rail(-6.4, -6.6, 6.4, -6.6, 4.8), post(-8.6, -8.6, 4.4), post(8.6, -8.6, 4.4), ...deck(15, -4, 18, 1.2, 4.8, { size: 2.6 }), rail(18, -4, 18, 1.2, 4.8),
      ...stairs(-12.6, 10.2, 0, -1, 4.8, 0, 1.1), ...deck(-15, -1.2, -9, 1.2, 4.8, { size: 3 }), rail(-12, -1.2, -9, -1.2, 4.8),
      slab(-5, -10.8, 1.6, 0.6, 1.2, 11), slab(-11, -4.6, 0.6, 1.6, 1.2, 11),
    ], { 4: 14, 5: 15, 9: 16, 10: 17, 11: 18, 12: 12 }),
    slab(0, 0, 3.6, 3.6, 0.9, 19), slab(0, 0, 2.6, 2.6, 7.4, 20), slab(0, 0, 1.6, 1.6, 4, 21, 7.4), // the reactor
    ...deck(-36, -36, 36, 36, 12.2, { size: 4.5, roof: true, look: 0 }),
  ],
  kegs: paired([[-15.5, -22.5], [24.5, -32.5], [17.5, -10.5], [-30.5, -4.5], [6.5, -11.5]]), golds: paired([[-34.5, -30.5], [34.5, -34.5], [28.5, -8.5]]),
  picks: [...twins('snipe', -30.5, -30.5, 4.4), ...twins('rail', 7.5, -7.5, 4.8), ...twins('rocket', 34.5, -15.5), ...twins('shell', -12.5, -8.5), ...twins('smg', 5.5, -20.5), ...twins('mini', -5.5, -29.5), ...twins('plate', -24.5, -11.5), ...twins('zap', 34.5, -6.5), ...twins('saw', -24.5, -15.5), ...twins('armor', 5.5, -4.5)],
  spawns: [[-8, -34], [8, 34], [18, -35], [-18, 35], [-25, -31], [25, 31], [26, -24], [-26, 24]], bases: [[4.5, -35], [-4.5, 35]],
  floor: [0.56, 0.58, 0.58], wall: [0.5, 0.54, 0.56],
  crates: [[0.6, 0.63, 0.64], [0.5, 0.52, 0.54], [0.86, 0.7, 0.2], [0.42, 0.45, 0.48], [0.3, 0.46, 0.62], [0.8, 0.5, 0.2], [0.7, 0.86, 0.92], [0.36, 0.6, 0.3], [0.46, 0.34, 0.24], [0.28, 0.5, 0.7], [0.72, 0.76, 0.8], [0.3, 0.62, 0.5], [0.78, 0.78, 0.7], [0.5, 0.5, 0.54], [0.56, 0.42, 0.32], [0.62, 0.62, 0.3], [0.66, 0.34, 0.24], [0.8, 0.72, 0.62], [0.84, 0.58, 0.24], [0.9, 0.76, 0.2], [0.66, 0.7, 0.72], [0.5, 0.95, 0.5]],
};
// The fish factory: belts right across it, gutting tables, a cold store, an office over the floor, and a dock at each end. In as fish, out as fillets.
const FACTORY = {
  id: 'factory', name: 'Fillet & Sons', inside: true, levels: true, size: 34, rim: 5.4, tile: 1.6,
  boxes: [
    ...ends([
      ...car(-24, -28.4, false, 9, 1.9), ...car(-15, -29.6, false, 9, 1.9), slab(-6, -30, 1.4, 1.4, 1.4, 4), slab(-6, -30, 1.2, 1.2, 1.3, 5, 1.4), slab(-1.6, -31, 1.2, 1.2, 1.4, 5), slab(6, -28.6, 1.4, 1.4, 1.4, 4), // the dock
      ...wall(-34, -22, 12, -22, 5, [-27, -18, -8, 2, 8]), ...wall(12, -34, 12, -10, 5, [-28, -16]), // and the cold store beside it
      ...[-29, -23, -17].flatMap((z) => [slab(17.6, z, 1.6, 0.8, 1.9, 10), slab(23, z + 1.6, 1.6, 0.8, 1.9, 10), slab(29, z, 1.6, 0.8, 1.9, 10)]), ...wall(12.2, -10, 34, -10, 5, [17, 29]),
      // belts, with a way through here and there, and what hangs over them
      slab(-26.4, -16, 5, 0.8, 1.1, 11), slab(-12.6, -16, 5.6, 0.8, 1.1, 11), slab(2.4, -16, 6, 0.8, 1.1, 11), slab(-20, -9, 8, 0.8, 1.1, 11), slab(-1, -9, 7.6, 0.8, 1.1, 11), ...[-30, -16, -3].map((x) => post(x, -12.5, 5.4, 0, 0.35)),
      ...[-26, -21, -12, -7, 2, 6].map((x) => slab(x, -12.5, 0.3, 0.7, 1.7, 12, 2.6)), // hung up by the tail
      ...[-28, -20, -12].flatMap((x) => [slab(x, -4, 1.7, 0.7, 1.1, 13)]), slab(-31.6, -2, 0.7, 1.6, 1.8, 5), slab(4, -3.6, 0.8, 0.8, 1.7, 4), slab(12, -5, 1.7, 0.7, 1.1, 13), slab(19, -6, 0.7, 1.6, 1.7, 5), slab(26, -4.6, 1.7, 0.7, 1.1, 13), slab(31.6, -6.6, 0.8, 0.8, 1.8, 4),
      ...deck(20, -10, 34, -2, 4.4, { size: 4 }), ...stairs(12.2, -1.2, 1, 0, 4.4, 0, 1.1), rail(20, -10, 20, -2.4, 4.4), rail(24, -2, 34, -2, 4.4), slab(28, -8, 1.8, 0.6, 1.1, 14, 4.4), slab(32, -5, 0.6, 1.2, 1.7, 5, 4.4), ...deck(18.2, -2.4, 24, 0, 4.4, { size: 3 }), // the office, over the floor
    ], { 4: 15, 5: 16, 9: 17, 10: 18, 12: 19 }),
    slab(0, 0, 2.4, 2.4, 2.6, 20), slab(0, 0, 1.2, 1.2, 1.6, 21, 2.6), // the machine it all goes through
    ...deck(-34, -34, 34, 34, 8.6, { size: 4.25, roof: true, look: 0 }),
  ],
  kegs: paired([[-32.5, -28.5], [9.5, -25.5], [10.5, -13.5], [-7.5, -12.5], [-16.5, -2.5]]), golds: paired([[-32.5, -32.5], [32.5, -32.5], [30.5, -12.5]]),
  picks: [...twins('snipe', 30.5, -6.5, 4.4), ...twins('rail', 26.5, -31.5), ...twins('rocket', -32.5, -18.5), ...twins('shell', 6.5, -12.5), ...twins('smg', -10.5, -26.5), ...twins('mini', 14.5, -31.5), ...twins('plate', -24.5, -6.5), ...twins('zap', 9.5, -1.5), ...twins('saw', -19.5, -19.5), ...twins('armor', -5.5, -5.5)],
  spawns: [[-10, -32], [10, 32], [2, -32], [-2, 32], [-20, -25], [20, 25], [21, -32.4], [-21, 32.4]], bases: [[1.5, -26], [-1.5, 26]],
  floor: [0.68, 0.72, 0.74], wall: [0.6, 0.68, 0.72],
  crates: [[0.8, 0.85, 0.87], [0.56, 0.6, 0.64], [0.82, 0.68, 0.24], [0.5, 0.54, 0.58], [0.24, 0.5, 0.76], [0.36, 0.62, 0.8], [0.7, 0.86, 0.92], [0.36, 0.6, 0.3], [0.46, 0.34, 0.24], [0.86, 0.88, 0.9], [0.7, 0.86, 0.94], [0.26, 0.28, 0.32], [0.76, 0.66, 0.48], [0.78, 0.82, 0.84], [0.56, 0.42, 0.3], [0.72, 0.54, 0.34], [0.8, 0.62, 0.42], [0.84, 0.3, 0.24], [0.9, 0.92, 0.94], [0.95, 0.78, 0.66], [0.9, 0.62, 0.2], [0.5, 0.54, 0.6]],
};
/** Whole buildings, for the lists. */
export const HALLS = ['mall', 'church', 'plant', 'factory'];
MAPS.push(MALL, CHURCH, PLANT, FACTORY);
STAR.boxes.push(...STAR.rock);
export const RAIDS = [STAR];
export const ASSAULTS = [BEACH, BULGE, DROP];
// Jump pads, on the big arenas only: where each is, where it throws you, and for how many seconds. Each has a twin half way round.
// The whole flight has to be clear, with room to land: tests/pads.test.js flies them all.
const JUMPS = {
  harbour: [[27.5, 31.5, 9.5, 9.5, 1.9], [3.5, 25.5, 1.5, -10.5, 1.9]],
  trench: [[-12.5, -26.5, 11.5, 9.5, 1.66], [-22.5, 25.5, 7.5, -4.5, 1.63]],
  atlantis: [[15.5, 37.5, -16.5, 5.5, 1.74], [-24.5, 37.5, 11.5, 9.5, 1.75]],
  highlands: [[17.5, 33.5, -12.5, 5.5, 1.58], [-28.5, 33.5, 1.5, 5.5, 1.9]],
  caldera: [[17.5, 33.5, -8.5, 1.5, 1.9], [29.5, -32.5, -2.5, -8.5, 2.3]],
  codchester: [[19.5, 53.5, -20.5, 11.5, 2.7], [25.5, -52.5, -16.5, -12.5, 2.23]],
  canyon: [[-50.5, 57.5, -10.5, 15.5, 2.23], [-12.5, 57.5, 21.5, 11.5, 2.7]],
  fort: [[33.5, 59.5, -6.5, 17.5, 2.23], [23.5, -46.5, -16.5, -4.5, 2.7]],
  city: [[-36.5, 55.5, 3.5, 13.5, 2.23], [5.5, 55.5, -26.5, 7.5, 2.3]],
  metro: [[68.5, -62.5, 68.5, -16.5, 2.3], [-34.5, -91.5, -34.5, -41.5, 2.3], [0.5, -70.5, 0.5, -27.5, 2.2]],
  farm: [[-23.5, -117.5, -23.5, -58.5, 2.3], [31.5, -124.5, 50.5, -66.5, 2.7], [-82.5, -94.5, -98.5, -42.5, 2.3], [104.5, -55.5, 93.5, -3.5, 2.3]],
  forest: [[25.5, 41.5, -8.5, 5.5, 2.7], [-32.5, 41.5, 5.5, 9.5, 2.7]],
};
/** The last touches to any arena: what it doesn't say, and its boxes measured from the ground. */
export function finish(m, step) {
  m.size ??= 22;
  m.rim ??= 0;
  m.beds ??= [];
  m.ladders ??= [];
  if (m.height) m.height = onGrid(m.height, m.size, step);
  const s = m.size - 3;
  m.spawns ??= [[-s, -s], [s, s], [-s, s], [s, -s], [0, -s], [0, s], [-s, 0], [s, 0]];
  m.bases ??= [[0, -s], [0, s]]; // where each team's cod lives
  // On hilly maps a box's height is measured from the ground under it.
  if (m.height) for (const b of m.boxes) {
    if (b.rock || b.fixed) continue; // measured from 0
    const feet = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => m.height(b.x + i * (b.feet ?? b.w), b.z + j * (b.feet ?? b.d)));
    b.h += Math.max(...feet);
    if (b.under !== undefined) { b.under += Math.max(...feet); continue; }
    b.base = Math.max(0, Math.min(...feet) - 0.3);
  }
  return m;
}
// ---------- the rally ----------
// A figure of eight through fields and woods: round the lake to the north, down over the jump and across the other road, round the farm to the south, and back
// across. x and z of some places on it, in order; course.js draws the line through them.
const ROUND = course([[44, -96], [4, -104], [-36, -96], [-50, -70], [-34, -46], [-16, -22], [0, 0], [18, 24], [44, 40], [62, 66], [50, 98], [16, 106], [-20, 92], [-46, 102], [-86, 96], [-108, 64], [-92, 34], [-54, 22], [-24, 12], [0, 0], [24, -12], [56, -22], [84, -8], [108, -26], [106, -62], [82, -92]]);
const WIDE_ROAD = 6.2, RAMPS = [[86, 1.9], [150, 1.5], [448, 1.7]], MUD = [[196, 226], [322, 352]], TARRED = [[540, 589], [0, 62], [262, 300], [392, 440]]; // half how wide the road is; where it has a jump, and how high; and what it is made of, by numbers of places on it
const rampAt = (x, z) => RAMPS.reduce((h, [i, high]) => { const [a, b, ax, az] = ROUND.at[i], on = (x - a) * ax + (z - b) * az, by = Math.abs((x - a) * az - (z - b) * ax); return h + (on < -13 || on > 9 || by > 12 ? 0 : high * (on < 0 ? ease(1 + on / 13) : ease(1 - on / 9)) * ease(Math.min(1, (12 - by) / 4))); }, 0);
const MOUNDS = (x, z) => 2.2 + 1.5 * Math.cos(x * 0.041 + 1) * Math.cos(z * 0.036) + 1.1 * Math.sin(x * 0.023 - z * 0.03) ;
const inRange = (list, i) => list.some(([a, b]) => i >= a && i <= b);
const roadside = (i, by) => { const [x, z, ax, az] = ROUND.at[i % ROUND.at.length]; return [x + az * by, z - ax * by]; }; // by: to the left is more than 0
const clearOfRoad = (x, z, r) => ROUND.near(x, z)[1] > WIDE_ROAD + r;
export const RALLY = {
  id: 'codmarsh', name: 'Codmarsh Rally', levels: true, size: 128, rim: 2.4, tile: 2.6, grain: 1.5, course: ROUND, uneven: true,
  ...outline(128, (x, z) => Math.abs(x) + Math.abs(z) < 214),
  height: (x, z) => Math.max(0, MOUNDS(x, z) + rampAt(x, z) - 1.3 * ease(Math.max(0, 1 - Math.hypot(x - 2, (z + 62) * 0.9) / 24))),
  /** What is underfoot: a name from SURFACES in car.js. */
  surface: (x, z) => { const [i, off] = ROUND.near(x, z); return off > WIDE_ROAD ? 'grass' : inRange(TARRED, i) ? 'tarmac' : inRange(MUD, i) ? 'mud' : 'gravel'; },
  paint: (x, z) => {
    const [i, off] = ROUND.near(x, z);
    if (off < WIDE_ROAD) {
      if (i < 2 || i > ROUND.at.length - 2) return (Math.floor(x / 1.6) + Math.floor(z / 1.6)) % 2 ? [0.95, 0.95, 0.93] : [0.12, 0.12, 0.13]; // the line
      if (inRange(TARRED, i)) return off > WIDE_ROAD - 0.7 ? [0.86, 0.84, 0.78] : off < 0.35 && i % 8 < 4 ? [0.9, 0.86, 0.6] : [0.33, 0.34, 0.37];
      if (inRange(MUD, i)) return Math.sin(x * 1.3) * Math.cos(z * 1.1) > 0.2 ? [0.3, 0.21, 0.13] : [0.37, 0.27, 0.17];
      return off > WIDE_ROAD - 0.8 ? [0.6, 0.5, 0.36] : Math.abs(off - 1.6) < 0.7 ? [0.72, 0.6, 0.43] : [0.78, 0.67, 0.49]; // with two ruts
    }
    return Math.sin(x * 0.09) * Math.cos(z * 0.08) > 0.35 ? [0.46, 0.62, 0.3] : Math.sin(x * 0.05 + 2) * Math.sin(z * 0.06) > 0.4 ? [0.74, 0.68, 0.36] : [0.42, 0.6, 0.28];
  },
  boxes: [
    ...barn(-66, 62, true), ...house(-40, 64, 7, 6, 2, 1), ...silo(-80, 62), ...silo(-80, 67), ...bale(-52, 74), ...bale(-54.5, 74, true), ...tractor(-58, 50, true), // the farm in the southern loop
    ...house(20, 70, 7, 6, 2, 1), ...house(36, 72, 6, 5, 1, 0), crate(28, 64, 0.8, 1.6, 1.3), ...barn(70, -52, false, 1), ...bale(58, -46), ...bale(58, -43.5, true), ...waterTower(78, -34),
    ...house(16, -72, 7, 6, 2, 0), ...waterTower(-14, -80), ...bale(0, -62), ...bale(-2.5, -62, true),
    // straw where people go off
    ...[[60, 1], [66, 1], [72, 1], [78, 1], [204, 1], [212, 1], [220, 1], [228, 1], [236, 1], [312, 1], [320, 1], [330, 1], [340, 1], [486, 1], [494, -1], [502, -1], [510, -1], [518, -1], [526, -1], [552, -1], [562, -1], [572, -1]].flatMap(([i, s], k) => { const bend = Math.sign(ROUND.at[i][4]) || s, [x, z] = roadside(i, -bend * 8.6); return clearOfRoad(x, z, 1.3) ? bale(x, z, k % 3 === 0) : []; }),
    ...Array.from({ length: 150 }, (_, i) => [-122 + chance(7100 + i) * 244, -122 + chance(7100.5 + i) * 244]).filter(([x, z]) => Math.abs(x) + Math.abs(z) < 200 && clearOfRoad(x, z, 4.2) && ![[-66, 62], [-40, 64], [-80, 64], [20, 70], [36, 72], [70, -52], [78, -34], [16, -72], [-14, -80]].some(([a, b]) => Math.hypot(a - x, b - z) < 15)).slice(0, 84).flatMap(([x, z], i) => tree(x, z, 3.1 + (i % 3) * 0.5, 1.9 + (i % 4) * 0.3, 2.8, 0.42)),
  ],
  spawns: [[44, -92]], bases: [[44, -92], [-44, 92]], golds: [], picks: [], kegs: [], roads: 24, road: () => true,
  floor: [0.42, 0.6, 0.28], wall: [0.4, 0.46, 0.34], leaves: [[0.32, 0.56, 0.24], [0.42, 0.62, 0.24], [0.62, 0.56, 0.2], [0.3, 0.5, 0.28]], crates: HUGE.find((m) => m.id === 'farm').crates,
};
RALLY.boxes.push(...RALLY.rock);
/** The mountain The Roe-d goes up. */
export const ROAD = layRoad({ house, hall, barn, lookout, tree, hedge, log, boulder, car, fence, tent, crate, bale, silo, wallOf });
ROAD.crates = [...HUGE.find((m) => m.id === 'farm').crates];
for (const m of [...MAPS, RANGE, ...ASSAULTS, ...RAIDS, RALLY, ROAD]) {
  m.jumps = (JUMPS[m.id] ?? []).flatMap(([x, z, tx, tz, time]) => [[x, z, tx, tz, time], [-x, -z, -tx, -tz, time]]);
  finish(m, m === ROAD ? 0.5 : undefined);
}
RANGE.spawns = [[0, 24]];
RANGE.jumps = [[-10.5, 26.5, -24.5, -6.5, 1.9]];
// Arenas people have made (made.js), by a number worked out from what is in them. They are let go of when no match, page or room has one.
const made = new Map();
export function keepMap(map) {
  for (const [id, ref] of made) if (!ref.deref()) made.delete(id);
  made.set(map.id, new WeakRef(map));
  return map;
}
/** Where a mode is played, when an arena has been picked: parties at the club, microwave dinners where there are tanks, and the Haul where there are farms. */
export const placeFor = (mode, id) => (mode === 'road' ? ROAD.id : mode === 'six' ? (RAIDS.find((m) => m.id === id) ?? STAR).id : mode === 'landing' ? (ASSAULTS.find((m) => m.id === id) ?? BEACH).id : mode === 'party' ? 'club' : mode === 'rally' ? RALLY.id : mode === 'dinner' && !mapById(id).tanks && !mapById(id).feast ? 'city' : mode === 'haul' && !mapById(id).haul ? 'farm' : id);
export const mapById = (id) => MAPS.find((m) => m.id === id) ?? [RANGE, ...ASSAULTS, ...RAIDS, RALLY, ROAD].find((m) => m.id === id) ?? made.get(id)?.deref() ?? MAPS[0];
/** Is there an arena of that name here? */
export const hasMap = (id) => typeof id === 'string' && mapById(id).id === id;
/** For made.js. */
export const BUILD = { wall, front, deck, stairs, post, house, hall, lookout, tower, tree, hedge, log, boulder, car, outline, ease, GLASS };
