// The arenas: square, `size` metres from the middle to a wall. Boxes are centre, half sizes and height; a jump
// clears 1.2 m, so stacks that rise in steps of 1.1 can be climbed. Bots stay on the ground.
const box = (x, z, w, d, h) => ({ x, z, w, d, h });
/** A box and its twin on the opposite side, so no corner is luckier than another. */
const pair = (x, z, w, d, h) => [box(x, z, w, d, h), box(-x, -z, w, d, h)];
/** The same for things to pick up. */
const twins = (kind, x, z) => [[kind, x, z], [kind, -x, -z]];
/** 1 out in the arena, easing to 0 at the walls over `width` metres. */
const shore = (x, z, size = 22, width = 6) => { const t = Math.max(0, Math.min(1, (size - 1.5 - Math.max(Math.abs(x), Math.abs(z))) / width)); return t * t * (3 - 2 * t); };

export const MAPS = [
  {
    id: 'flats', name: 'The Flats',
    boxes: [
      box(0, 0, 2.6, 2.6, 2.6), ...pair(-9, -6, 3.2, 0.7, 1.9), ...pair(7, -9, 0.7, 3.2, 1.9),
      ...pair(-15, 3, 1.3, 1.3, 1.1), ...pair(2, 14.5, 1.3, 1.3, 1.1), ...pair(-15.5, -14.5, 1.6, 0.7, 2.2),
    ],
    golds: [[-12, 14], [12, -14], [-13, -2], [13, 2]],
    picks: [...twins('rail', 0, 6), ...twins('rocket', -18, 9), ...twins('armor', 5, -3)],
    floor: [0.93, 0.8, 0.55], wall: [0.36, 0.56, 0.72], crates: [[0.86, 0.52, 0.3], [0.45, 0.64, 0.5], [0.8, 0.66, 0.36], [0.58, 0.5, 0.72]],
  },
  {
    id: 'trawler', name: 'The Trawler', // a deck: long holds, a wheelhouse, climbable cargo
    boxes: [
      box(0, -12, 4, 2.1, 3.2), box(-6, -1, 1.2, 5, 2.2), box(6, -1, 1.2, 5, 2.2), box(0, 3, 2.4, 1.6, 1.1),
      ...pair(-14, 7.8, 2.4, 1.5, 1.1), ...pair(-14, 11, 2.4, 1.5, 2.2), ...pair(-16, -5, 0.7, 3.6, 1.5),
      box(6, 13.5, 3.5, 0.7, 1.9), box(-5, 14, 0.7, 2.2, 1.9), box(-10, -14, 0.7, 2.4, 1.9),
    ],
    golds: [[0, 9], [0, -6.5], [-10.5, 4], [10.5, -4]],
    picks: [['rail', 0, -2], ['rail', 0, 17], ...twins('rocket', 18, 0), ...twins('armor', -11, -8)],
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
    picks: [...twins('rail', 0, 9), ...twins('rocket', -18, 4), ...twins('armor', 8, 0)],
    floor: [0.42, 0.74, 0.68], wall: [0.2, 0.42, 0.56], crates: [[0.95, 0.42, 0.5], [0.96, 0.62, 0.32], [0.7, 0.42, 0.8], [0.95, 0.78, 0.36]],
  },
  {
    id: 'cannery', name: 'The Cannery', // corridors around a tower with steps up both sides
    boxes: [
      box(0, 0, 2, 2, 3.3), ...pair(3.4, 0, 1.2, 1.4, 2.2), ...pair(5.8, 0, 1.1, 1.4, 1.1),
      ...pair(-10, -10, 0.7, 4.4, 2.6), ...pair(10, -10, 4.4, 0.7, 2.6), ...pair(0, 10.5, 3, 0.7, 1.9),
      ...pair(-14.5, 0, 0.7, 3.4, 1.9), ...pair(-17, 15, 1.2, 1.2, 1.1), ...pair(-4.6, -16.4, 0.7, 1.8, 2.2),
    ],
    golds: [[0, 6], [0, -6], [-16.6, -8], [16.6, 8]],
    picks: [...twins('rail', 0, 5), ...twins('rocket', -18, -9), ...twins('armor', 12, 11)],
    floor: [0.66, 0.68, 0.7], wall: [0.44, 0.48, 0.46], crates: [[0.8, 0.8, 0.78], [0.86, 0.7, 0.2], [0.86, 0.7, 0.2], [0.72, 0.3, 0.24], [0.4, 0.56, 0.62]],
  },
  {
    id: 'dunes', name: 'The Dunes', // rolling hills: slide down them, hide behind them
    height: (x, z) => shore(x, z) * Math.max(0, 1.5 + 1.35 * Math.sin(x * 0.24 + 1) * Math.cos(z * 0.21) + 0.85 * Math.sin(x * 0.12 - z * 0.17 + 2)),
    boxes: [box(0, 0, 1.5, 1.5, 1.8), ...pair(-8.5, 4, 1.7, 0.7, 1.6), ...pair(4, 11.5, 0.7, 2, 1.7), ...pair(14, 8, 1.2, 1.2, 1.1), ...pair(10, -9.5, 2, 0.7, 1.8)],
    golds: [[-14, 13], [14, -13], [-5, -5], [5, 5]],
    picks: [...twins('rail', 0, 7), ...twins('rocket', 17, 0), ...twins('armor', -14, -14)],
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
    picks: [...twins('rail', 9, 0), ...twins('rocket', 12.5, 12.5), ...twins('armor', -12.5, 12.5)],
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
    golds: [[-10, 10], [10, -10], [-23, 21], [23, -21], [30, 2], [-30, -2]],
    picks: [...twins('rail', 0, 11), ...twins('rail', -30, 30), ...twins('rocket', -17, -3), ...twins('rocket', 20, 14), ...twins('armor', 9, 3), ...twins('armor', -3, 30)],
    floor: [0.6, 0.66, 0.68], wall: [0.3, 0.42, 0.5], crates: [[0.86, 0.34, 0.26], [0.2, 0.5, 0.72], [0.94, 0.7, 0.22], [0.3, 0.6, 0.42], [0.86, 0.5, 0.24]],
  },
  {
    id: 'trench', name: 'The Trench', size: 38, // a winding canyon between two plateaus
    height: (x, z) => {
      const d = z + 7 * Math.sin(x * 0.11);
      return shore(x, z, 38, 11) * (5.6 * (1 - Math.exp(-d * d / 95)) + 0.45 * (1 + Math.sin(x * 0.3) * Math.cos(z * 0.27)));
    },
    boxes: [
      box(0, 0, 1.6, 1.6, 2), ...pair(-13, 5.5, 1.8, 0.8, 1.8), ...pair(-24, 2, 0.8, 2, 1.7), ...pair(8, -11, 2.4, 0.8, 1.8),
      ...pair(-6, 17, 0.8, 2.6, 1.8), ...pair(12, 16, 2.6, 0.8, 1.8), ...pair(-20, 18, 1.4, 1.4, 1.2), ...pair(24, 24, 2.4, 0.8, 1.9),
      ...pair(2, 27, 2.4, 0.8, 1.9), ...pair(-29, 27, 0.8, 2.4, 1.9), ...pair(27, 9, 1.4, 1.4, 1.2), ...pair(-14, 29, 1.2, 1.2, 1.1),
    ],
    golds: [[-8, 5], [8, -5], [-30, 10], [30, -10], [17, 21], [-17, -21]],
    picks: [...twins('rail', 4, 3), ...twins('rail', -25, 24), ...twins('rocket', 5, 19), ...twins('rocket', 28, -3), ...twins('armor', -15, 13), ...twins('armor', 20, 30)],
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
    picks: [...twins('rail', 0, 25), ...twins('rail', -34, 20), ...twins('rocket', -26, -3), ...twins('rocket', 20, 9), ...twins('armor', -11, 0), ...twins('armor', 9, 34)],
    floor: [0.72, 0.82, 0.74], wall: [0.5, 0.66, 0.66], crates: [[0.92, 0.9, 0.82], [0.84, 0.88, 0.84], [0.9, 0.84, 0.7], [0.78, 0.86, 0.88]],
  },
];

/** Height of the sea bed. Always 0 or more, and level by the walls. */
export const groundAt = (map, x, z) => (map.height ? map.height(x, z) : 0);
/** How steeply it rises along x and z. */
export const slopeAt = (map, x, z) => (map.height ? [(map.height(x + 0.2, z) - map.height(x - 0.2, z)) / 0.4, (map.height(x, z + 0.2) - map.height(x, z - 0.2)) / 0.4] : [0, 0]);

for (const m of MAPS) {
  m.size ??= 22;
  const s = m.size - 3;
  m.spawns = [[-s, -s], [s, s], [-s, s], [s, -s], [0, -s], [0, s], [-s, 0], [s, 0]];
  // On hilly maps a box's height is measured from the ground under it.
  if (m.height) for (const b of m.boxes) {
    const feet = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => m.height(b.x + i * b.w, b.z + j * b.d));
    b.h += Math.max(...feet);
    b.base = Math.max(0, Math.min(...feet) - 0.3);
  }
}
export const mapById = (id) => MAPS.find((m) => m.id === id) ?? MAPS[0];
