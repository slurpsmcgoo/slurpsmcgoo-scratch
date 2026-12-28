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
    picks: [...twins('plate', -18, -10), ...twins('zap', -4, 12), ...twins('shell', -9, -12), ...twins('rail', 0, 6), ...twins('rocket', -18, 9), ...twins('armor', 5, -3)],
    floor: [0.93, 0.8, 0.55], wall: [0.36, 0.56, 0.72], crates: [[0.86, 0.52, 0.3], [0.45, 0.64, 0.5], [0.8, 0.66, 0.36], [0.58, 0.5, 0.72]],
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
    picks: [...twins('plate', 9, 18), ...twins('zap', -19, 9), ...twins('shell', 9, -14), ['rail', 0, -2], ['rail', 0, 17], ...twins('rocket', 18, 0), ...twins('armor', -11, -8)],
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
    picks: [...twins('plate', -9, 18), ...twins('zap', -9, -19), ...twins('shell', -10, 9), ...twins('rail', 0, 9), ...twins('rocket', -18, 4), ...twins('armor', 8, 0)],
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
    picks: [...twins('plate', -9, 16), ...twins('zap', -9, -2), ...twins('shell', -11, 7), ...twins('rail', 0, 5), ...twins('rocket', -18, -9), ...twins('armor', 12, 11)],
    floor: [0.66, 0.68, 0.7], wall: [0.44, 0.48, 0.46], crates: [[0.8, 0.8, 0.78], [0.86, 0.7, 0.2], [0.86, 0.7, 0.2], [0.72, 0.3, 0.24], [0.4, 0.56, 0.62]],
  },
  {
    id: 'dunes', name: 'The Dunes', // rolling hills: slide down them, hide behind them
    height: (x, z) => shore(x, z) * Math.max(0, 1.5 + 1.35 * Math.sin(x * 0.24 + 1) * Math.cos(z * 0.21) + 0.85 * Math.sin(x * 0.12 - z * 0.17 + 2)),
    boxes: [box(0, 0, 1.5, 1.5, 1.8), ...pair(-8.5, 4, 1.7, 0.7, 1.6), ...pair(4, 11.5, 0.7, 2, 1.7), ...pair(14, 8, 1.2, 1.2, 1.1), ...pair(10, -9.5, 2, 0.7, 1.8)],
    golds: [[-14, 13], [14, -13], [-5, -5], [5, 5]],
    picks: [...twins('plate', -7, -12), ...twins('zap', -9, 1), ...twins('shell', -6, 13), ...twins('rail', 0, 7), ...twins('rocket', 17, 0), ...twins('armor', -14, -14)],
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
    picks: [...twins('plate', -5, -10), ...twins('zap', -19, -8), ...twins('shell', -3, 9), ...twins('rail', 9, 0), ...twins('rocket', 12.5, 12.5), ...twins('armor', -12.5, 12.5)],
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
    picks: [...twins('plate', -11, 22), ...twins('zap', -11, -19), ...twins('shell', -15, -29), ...twins('shell', -22, 8), ...twins('rail', 0, 11), ...twins('rail', -30, 30), ...twins('rocket', -17, -3), ...twins('rocket', 20, 14), ...twins('armor', 9, 3), ...twins('armor', -3, 30)],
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
    picks: [...twins('plate', -15, 35), ...twins('zap', -8, 24), ...twins('shell', -34, -17), ...twins('shell', -18, -7), ...twins('rail', 4, 3), ...twins('rail', -25, 24), ...twins('rocket', 5, 19), ...twins('rocket', 28, -3), ...twins('armor', -15, 13), ...twins('armor', 20, 30)],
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
    picks: [...twins('plate', -16, 37), ...twins('zap', -14, -21), ...twins('shell', -16, 20), ...twins('shell', -37, -16), ...twins('rail', 0, 25), ...twins('rail', -34, 20), ...twins('rocket', -26, -3), ...twins('rocket', 20, 9), ...twins('armor', -11, 0), ...twins('armor', 9, 34)],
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
    picks: [...twins('plate', -23, -11), ...twins('zap', -2, -10), ...twins('shell', -12, -2), ['rail', 0, 0], ...twins('rail', -22, 20), ...twins('rocket', 12, 14), ...twins('armor', -8, 13)],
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
    picks: [...twins('plate', -27, 14), ...twins('zap', -8, -15), ...twins('shell', -14, -24), ...twins('shell', -13, 13), ...twins('rail', 7, 0), ...twins('rail', -29, 28), ...twins('rocket', 18, 9), ...twins('armor', -4, 23), ...twins('armor', 28, 14)],
    floor: [0.5, 0.68, 0.42], wall: [0.44, 0.5, 0.36], crates: [[0.86, 0.68, 0.42], [0.72, 0.44, 0.34], [0.92, 0.86, 0.66]],
  },
  {
    id: 'highlands', name: 'The Highlands', size: 36, // the tallest hills, and passes between them
    height: (x, z) => shore(x, z, 36, 10) * (0.45 * (1 + Math.cos(x * 0.27) * Math.cos(z * 0.23)) + twinHills(x, z, 14, 9, 7.4, 7.5) + twinHills(x, z, -8, 17, 5.2, 6) + twinHills(x, z, 25, -10, 6, 6) + twinHills(x, z, 7, -26, 3.6, 5)),
    boxes: [box(0, 0, 1.8, 1.8, 2.2), ...pair(-4, 7, 1.8, 0.7, 1.7), ...pair(5, 15, 0.7, 1.8, 1.7), ...pair(-20, 8, 0.7, 2, 1.8), ...pair(20, 1, 1.8, 0.7, 1.7), ...pair(16, 24, 2, 0.7, 1.8), ...pair(-20, 25, 1.4, 1.4, 1.2), ...pair(28, 14, 0.7, 2, 1.8), ...pair(1, 26, 2, 0.7, 1.7)],
    golds: [[-12, 0], [12, 0], [7, 21], [-7, -21], [30, 24], [-30, -24]],
    picks: [...twins('plate', -23, 5), ...twins('zap', -19, -20), ...twins('shell', -16, 32), ...twins('shell', -13, 14), ...twins('rail', 14, 9), ...twins('rail', -30, 14), ...twins('rocket', 3, 5), ...twins('rocket', -26, 19), ...twins('armor', -1, 20), ...twins('armor', 25, 30)],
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
    picks: [...twins('plate', -15, 33), ...twins('zap', -27, 13), ...twins('shell', -27, -16), ...twins('shell', -15, 18), ['rail', 0, 0], ...twins('rail', 0, 18), ...twins('rocket', 23, 0), ...twins('rocket', 6, 26), ...twins('armor', 10, 9), ...twins('armor', -28, 26)],
    floor: [0.5, 0.36, 0.34], wall: [0.3, 0.22, 0.26], crates: [[0.9, 0.42, 0.22], [0.36, 0.34, 0.4], [0.94, 0.66, 0.3]],
  },
];

/** Hills are worked out once, on a grid, then read between its points. */
const STEP = 0.25;
function onGrid(height, size) {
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
const DOOR = 2.6, HEAD = 2.4; // how wide a door is, and how high
/** Boxes and the same turned half way round. */
const both = (list) => [...list, ...list.map((b) => ({ ...b, x: -b.x, z: -b.z }))];
/** A wall 0.4 m thick from one point to another, straight along x or z, from height low to top. doors: how far along each is. */
function wall(x0, z0, x1, z1, top, doors = [], low = 0, look = 0) {
  const flat = z0 === z1, from = flat ? Math.min(x0, x1) : Math.min(z0, z1), to = flat ? Math.max(x0, x1) : Math.max(z0, z1), out = [];
  const add = (a, b, foot) => { if (b - a < 0.3) return; const mid = (a + b) / 2, half = (b - a) / 2; out.push({ x: flat ? mid : x0, z: flat ? z0 : mid, w: flat ? half : 0.2, d: flat ? 0.2 : half, h: top, look, ...(foot > 0 ? { under: foot } : {}) }); };
  let at = from;
  for (const d of [...doors].sort((a, b) => a - b)) { add(at, d - DOOR / 2, low); add(d - DOOR / 2, d + DOOR / 2, low + HEAD); at = d + DOOR / 2; }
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
    picks: [...twins('rail', 0, 6), ...twins('rocket', -19, 0), ...twins('armor', 19, -19), ...twins('shell', -11, -11), ...twins('plate', 5, -12), ...twins('zap', -12, 16.5)],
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
    picks: [...twins('rail', 0, 11, 3.3), ...twins('rocket', -12, -4, 3.3), ...twins('armor', 19, -4), ...twins('shell', -4, -18), ...twins('plate', 13, -14, 3.3), ...twins('zap', -11, -11)],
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
    picks: [...twins('rail', 0, 2.6, 6.6), ...twins('rocket', 16, -17, 3.3), ...twins('armor', -10, -12), ...twins('shell', -4, 4), ...twins('plate', 21, -21), ...twins('zap', 7, 4, 3.3)],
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
    picks: [...twins('rail', 0, -13, 6.6), ...twins('rocket', 12, -3, 3.3), ...twins('armor', 0, -8.5, 3.3).map(([k, x, z]) => [k, x + (z < 0 ? 3 : -3), z, 3.3]), ...twins('shell', -13, 2), ...twins('plate', -18, -13), ...twins('zap', 7, -7)],
    floor: [0.5, 0.52, 0.55], wall: [0.6, 0.62, 0.62], crates: [[0.75, 0.75, 0.72], [0.7, 0.7, 0.68], [0.85, 0.75, 0.3], [0.62, 0.62, 0.6], [0.85, 0.3, 0.28], [0.3, 0.45, 0.8]],
  },
];
MAPS.push(...INDOORS);

/** The test range: not one of the arenas to pick. targets: cod that stay put. sway: how far one goes to and fro. */
export const RANGE = {
  id: 'range', name: 'The Test Range', levels: true, size: 30,
  boxes: [
    ...wall(-19, 12, -11, 12, 3.3, [-13]), // walls to knock about
    ...wall(-19, 6, -11, 6, 3.3), ...wall(-19, 6.2, -19, 11.8, 3.3), ...wall(-11, 6.2, -11, 11.8, 3.3),
    ...grid([-3, 3]).map(([x, z]) => post(-17 + x, -13 + z, 2.9, 0, 0.5)), ...deck(-21, -17, -13, -9, 3.3), ...stairs(-7, -12.5, -1, 0, 3.3), // a floor to bring down
    crate(8, 13, 1.4, 0.8, 1.1), crate(19, -8, 1.6, 1.6, 2.2), crate(16, -8, 1, 1, 1.1), crate(22.2, -8, 1, 1, 1.1), crate(-4, 17.5, 1.2, 0.6, 1.1), crate(10, -20, 2.5, 1, 1.7),
  ],
  golds: [], picks: [],
  kegs: [[15, 5], [16.6, 4], [21, 14], [21, 11.5], [21, 9], [22.5, 6.8], [-14.4, -10.4], [-19.6, -15.6], [-13, 8.5], [6, -12]],
  targets: [
    { at: [-7, 18] }, { at: [-3.5, 14] }, { at: [3, 9] }, { at: [6, 3] }, { at: [2, -6] }, { at: [7, -15] }, // further and further off
    { at: [0, 0], sway: 7 }, { at: [10, 17], armor: 3 },
    { at: [16.6, 6] }, { at: [-15, 9] }, { at: [-17, -13, 3.3] }, // by the barrels, behind a wall, and up on the deck
  ],
  floor: [0.55, 0.66, 0.5], wall: [0.62, 0.5, 0.36], crates: PAINT,
};
for (const m of [...MAPS, RANGE]) {
  m.size ??= 22;
  m.rim ??= 0;
  if (m.height) m.height = onGrid(m.height, m.size);
  const s = m.size - 3;
  m.spawns = [[-s, -s], [s, s], [-s, s], [s, -s], [0, -s], [0, s], [-s, 0], [s, 0]];
  m.bases = [[0, -s], [0, s]]; // where each team's cod lives
  // On hilly maps a box's height is measured from the ground under it.
  if (m.height) for (const b of m.boxes) {
    const feet = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => m.height(b.x + i * b.w, b.z + j * b.d));
    b.h += Math.max(...feet);
    b.base = Math.max(0, Math.min(...feet) - 0.3);
  }
}
RANGE.spawns = [[0, 24]];
export const mapById = (id) => [...MAPS, RANGE].find((m) => m.id === id) ?? MAPS[0];
