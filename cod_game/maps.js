// The arenas. All are the same size. Boxes are centre, half sizes and height; a jump
// clears 1.2 m, so stacks that rise in steps of 1.1 can be climbed. Bots stay on the ground.
const box = (x, z, w, d, h) => ({ x, z, w, d, h });
/** A box and its twin on the opposite side, so no corner is luckier than another. */
const pair = (x, z, w, d, h) => [box(x, z, w, d, h), box(-x, -z, w, d, h)];
/** 1 out in the arena, easing to 0 at the walls. */
const shore = (x, z) => { const t = Math.max(0, Math.min(1, (20.5 - Math.max(Math.abs(x), Math.abs(z))) / 6)); return t * t * (3 - 2 * t); };
const CORNERS = [[-19, -19], [19, 19], [-19, 19], [19, -19]];
const EDGES = [[0, -19], [0, 19], [-19, 0], [19, 0]];

export const MAPS = [
  {
    id: 'flats', name: 'The Flats',
    boxes: [
      box(0, 0, 2.6, 2.6, 2.6), ...pair(-9, -6, 3.2, 0.7, 1.9), ...pair(7, -9, 0.7, 3.2, 1.9),
      ...pair(-15, 3, 1.3, 1.3, 1.1), ...pair(2, 14.5, 1.3, 1.3, 1.1), ...pair(-15.5, -14.5, 1.6, 0.7, 2.2),
    ],
    golds: [[-12, 14], [12, -14], [-13, -2], [13, 2]],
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
    floor: [0.66, 0.68, 0.7], wall: [0.44, 0.48, 0.46], crates: [[0.8, 0.8, 0.78], [0.86, 0.7, 0.2], [0.86, 0.7, 0.2], [0.72, 0.3, 0.24], [0.4, 0.56, 0.62]],
  },
  {
    id: 'dunes', name: 'The Dunes', // rolling hills: slide down them, hide behind them
    height: (x, z) => shore(x, z) * Math.max(0, 1.5 + 1.35 * Math.sin(x * 0.24 + 1) * Math.cos(z * 0.21) + 0.85 * Math.sin(x * 0.12 - z * 0.17 + 2)),
    boxes: [box(0, 0, 1.5, 1.5, 1.8), ...pair(-8.5, 4, 1.7, 0.7, 1.6), ...pair(4, 11.5, 0.7, 2, 1.7), ...pair(14, 8, 1.2, 1.2, 1.1), ...pair(10, -9.5, 2, 0.7, 1.8)],
    golds: [[-14, 13], [14, -13], [-5, -5], [5, 5]],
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
    floor: [0.5, 0.56, 0.66], wall: [0.26, 0.32, 0.46], crates: [[0.9, 0.5, 0.36], [0.44, 0.7, 0.72], [0.92, 0.76, 0.4], [0.62, 0.46, 0.7]],
  },
];

/** Height of the sea bed. Always 0 or more, and level by the walls. */
export const groundAt = (map, x, z) => (map.height ? map.height(x, z) : 0);
/** How steeply it rises along x and z. */
export const slopeAt = (map, x, z) => (map.height ? [(map.height(x + 0.2, z) - map.height(x - 0.2, z)) / 0.4, (map.height(x, z + 0.2) - map.height(x, z - 0.2)) / 0.4] : [0, 0]);

for (const m of MAPS) {
  m.spawns = [...CORNERS, ...EDGES];
  // On hilly maps a box's height is measured from the ground under it.
  if (m.height) for (const b of m.boxes) {
    const feet = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => m.height(b.x + i * b.w, b.z + j * b.d));
    b.h += Math.max(...feet);
    b.base = Math.max(0, Math.min(...feet) - 0.3);
  }
}
export const mapById = (id) => MAPS.find((m) => m.id === id) ?? MAPS[0];
