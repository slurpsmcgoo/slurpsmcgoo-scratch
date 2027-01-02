// The mountain The Roe-d goes up: the lie of the land, and what stands on it. maps.js hands over what it builds with. road.js has how it is played. Pure, and needs nothing.
// ---------- the lie of the land ----------
const HALF = 130, ALL = [0, 1, 2, 3, 4, 5];
/** Two abreast and three deep, and the road goes round them like an S. */
const COL = [0, 1, 1, 0, 0, 1], ROW = [0, 0, 1, 1, 2, 2], LINES = [43, -43];
/** Which area a point is in. */
export const areaAt = (x, z) => { const row = z > LINES[0] ? 0 : z > LINES[1] ? 1 : 2, i = row * 2 + (x > 0 ? 1 : 0); return [0, 1, 3, 2, 4, 5][i]; };
/** Is it on the ground of an area, and not up on the rocks between two or round the outside? */
export const clearOfRocks = (x, z) => Math.abs(x) > 7 && Math.abs(x) < HALF - 7 && Math.abs(z) < HALF - 7 && Math.abs(Math.abs(z) - 43) > 7;
/** Where the road goes from each to the next: x, z, how high, and which way the road runs there. */
export const PASSES = [[0, 86, 2, 'x'], [84, 43, 8.5, 'z'], [0, 2, 14, 'x'], [-84, -43, 20, 'z'], [0, -86, 28, 'x']];
const WAY = [
  [[-112, 104, 0], [-86, 97, 0], [-58, 74, 0.3], [-27, 84, 1]],
  [[24, 92, 3], [50, 106, 4.5], [78, 92, 5.5], [96, 68, 7]],
  [[72, 23, 10], [94, -2, 11], [66, -24, 12], [32, -10, 13.2]],
  [[-27, 11, 15], [-54, 0, 16], [-84, 13, 17], [-106, -12, 18.4]],
  [[-64, -64, 21.5], [-96, -88, 23.5], [-62, -108, 25], [-28, -97, 26.6]],
  [[28, -70, 30], [62, -60, 32], [92, -82, 34], [74, -104, 36], [56, -88, 37]],
];
/** The road through one area, ends and all. */
export const through = (a) => [...(a ? [PASSES[a - 1].slice(0, 3)] : []), ...WAY[a], ...(a < 5 ? [PASSES[a].slice(0, 3)] : [])];
const smooth = (pts) => pts.flatMap((p, i) => { // round its corners
  if (i === pts.length - 1) return [p];
  const [a, b, c, d] = [pts[i - 1] ?? p, p, pts[i + 1], pts[i + 2] ?? pts[i + 1]];
  return [0, 0.2, 0.4, 0.6, 0.8].map((t) => [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
});
const LINE = smooth(WAY.flatMap((w, a) => [...w, ...(a < 5 ? [PASSES[a].slice(0, 3)] : [])])), BYS = ALL.map((_, a) => LINE.filter(([x, z]) => { const [cx, cz] = [COL[a] ? 1 : -1, [86, 0, -86][ROW[a]]]; return x * cx > -1 && Math.abs(z - cz) < 45; }));
/** The same, worked out once for points `gap` apart and smoothed between them: the ground is asked for a million times while an arena is made. */
function sketch(f, gap) {
  const n = Math.ceil((HALF * 2) / gap) + 2, grid = new Float32Array(n * n).fill(NaN);
  const at = (i, j) => { const k = j * n + i; return grid[k] === grid[k] ? grid[k] : (grid[k] = f(i * gap - HALF, j * gap - HALF)); };
  return (x, z) => { const u = Math.max(0, Math.min(n - 1.01, (x + HALF) / gap)), v = Math.max(0, Math.min(n - 1.01, (z + HALF) / gap)), i = u | 0, j = v | 0, a = u - i, b = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
}
/** How far a point is from the middle of the road. */
export const offRoad = (x, z) => aside[areaAt(x, z)](x, z);
function fromRoad(a, x, z) {
  let least = Infinity;
  const pts = BYS[a];
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, l = dx * dx + dz * dz;
    if (l > 900) continue; // from one end of the area to the other
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l || 1)));
    least = Math.min(least, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return least;
}
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** How high an area lies, its bumps left out: as high as the road near by. */
const level = (a, x, z) => levels[a](x, z);
function highOf(a, x, z) {
  let sum = 0, all = 0;
  for (const [px, pz, h] of BYS[a]) { const w = 1 / (((x - px) ** 2 + (z - pz) ** 2) ** 2 + 30); sum += h * w; all += w; }
  return sum / all;
}
const aside = ALL.map((_, a) => sketch((x, z) => fromRoad(a, x, z), 1)), levels = ALL.map((_, a) => sketch((x, z) => highOf(a, x, z), 2.5));
/** Flat ground for what is built: x, z and how far round. */
export const YARDS = [[-88, 66, 13], [-34, 110, 10], [54, 70, 11], [22, 116, 9], [40, 20, 11], [102, 24, 8], [-32, -14, 11], [-58, 22, 11], [-76, -12, 11], [-106, 20, 11], [-48, -26, 10], [-114, -32, 8], [-38, -68, 10], [-82, -112, 9], [58, -94, 17], [106, -112, 9]];
const BUMPS = [
  (x, z) => 0.25 * (1 + Math.sin(x * 0.09) * Math.cos(z * 0.08)),
  (x, z) => 2.3 * (1 + Math.sin(x * 0.13 + 1) * Math.cos(z * 0.12 + 0.6)) + 0.7 * (1 + Math.sin(x * 0.05 - z * 0.21)),
  (x, z) => 0.8 * (1 + Math.sin(x * 0.17) * Math.cos(z * 0.15 + 1)),
  (x, z) => 0.2 * (1 + Math.sin(x * 0.07 + z * 0.06)),
  (x, z) => 1.5 * (1 + Math.sin(x * 0.11 + 2) * Math.cos(z * 0.14)),
  (x, z) => 1.4 * (1 + Math.cos(x * 0.1) * Math.sin(z * 0.13 + 1)),
];
const LIP = 4.6, TOP = 1.5, GAP = 5.4; // how much higher than either side the rocks between two areas are, half how wide they are on top, and half how wide the ways through are
/** How high the ground is. */
export function rise(x, z) {
  const a = areaAt(x, z), on = ease((offRoad(x, z) - 3) / 8), yard = YARDS.find(([p, q, r]) => areaAt(p, q) === a && Math.hypot(x - p, z - q) < r + 5);
  let low = level(a, x, z) + BUMPS[a](x, z) * on;
  if (yard) { const k = ease((yard[2] + 5 - Math.hypot(x - yard[0], z - yard[1])) / 5); low = low * (1 - k) + (level(a, yard[0], yard[1]) + 0.3) * k; }
  let h = low;
  // rocks between this one and its neighbours, and round the outside
  const over = (d, other, gap) => { const top = Math.max(low, other) + LIP + 0.9 * Math.sin(x * 0.31) * Math.cos(z * 0.27), slope = Math.max(1.7, (top - low) / 3.4), k = ease(1 - (d - TOP) / slope); return low + (top - low) * k * (1 - gap); };
  const across = (x < 0 ? -x : x), pass = (i) => { const [px, pz, , way] = PASSES[i], by = Math.abs(way === 'x' ? z - pz : x - px); return 1 - ease((by - GAP) / 2.6); };
  const beside = { 0: 1, 1: 0, 2: 3, 3: 2, 4: 5, 5: 4 }[a], between = { 0: 0, 1: 0, 2: 2, 3: 2, 4: 4, 5: 4 }[a];
  if (across < 16) h = Math.max(h, over(across, level(beside, x, z), pass(between)));
  for (const [i, line] of LINES.entries()) {
    const d = Math.abs(z - line);
    if (d > 16) continue;
    const row = z > line ? i + 1 : i, other = [[0, 1], [3, 2], [4, 5]][row][+(x > 0)], open = i === 0 && x > 0 ? 1 : i === 1 && x < 0 ? 3 : -1;
    h = Math.max(h, over(d, level(other, x, z), open < 0 ? 0 : pass(open)));
  }
  const edge = Math.min(HALF - Math.abs(x), HALF - Math.abs(z));
  return edge < 9 ? Math.max(h, low + (LIP + 1.2 + Math.sin((x + z) * 0.2)) * ease(1 - (edge - 3.5) / 2.2)) : h;
}


// ---------- what stands on it ----------
const chance = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
const STONE = [[0.46, 0.44, 0.4], [0.47, 0.43, 0.36], [0.4, 0.4, 0.37], [0.44, 0.43, 0.42], [0.5, 0.53, 0.58], [0.42, 0.43, 0.48]];
const TURF = [[[0.5, 0.7, 0.34], [0.62, 0.72, 0.36]], [[0.42, 0.62, 0.28], [0.56, 0.62, 0.3]], [[0.3, 0.42, 0.2], [0.38, 0.34, 0.2]], [[0.46, 0.56, 0.32], [0.52, 0.5, 0.34]], [[0.88, 0.92, 0.97], [0.76, 0.84, 0.92]], [[0.93, 0.95, 0.99], [0.7, 0.74, 0.8]]];
const RIME = [[0.86, 0.92, 0.96], [0.62, 0.78, 0.74], [0.8, 0.88, 0.94], [0.5, 0.68, 0.62]]; // trees with snow on them
const TRACK = [[0.72, 0.6, 0.42], [0.66, 0.54, 0.36], [0.46, 0.36, 0.24], [0.6, 0.57, 0.52], [0.66, 0.7, 0.76], [0.62, 0.66, 0.73]];
function paint(x, z) {
  const a = areaAt(x, z), steep = Math.hypot(rise(x + 0.8, z) - rise(x - 0.8, z), rise(x, z + 0.8) - rise(x, z - 0.8)) / 1.6;
  if (steep > 1) return STONE[a].map((v) => v * (0.9 + 0.2 * Math.sin(x * 0.9 + z * 1.3)));
  const d = offRoad(x, z) + 0.5 * Math.sin(x * 0.6) * Math.cos(z * 0.5);
  if (d < 3.1) return d < 0.7 ? TRACK[a].map((v) => v * 0.86) : TRACK[a];
  return TURF[a][Math.sin(x * 0.11 + a) * Math.cos(z * 0.09) > 0.25 ? 1 : 0];
}
/** The arena, out of what maps.js has to build with. */
export function layRoad({ house, hall, barn, lookout, tree, hedge, log, boulder, car, fence, tent, crate, bale, silo, wallOf }) {
  const built = [
    // the flats: a farm
    ...barn(-88, 66, true), ...silo(-106, 62), ...bale(-72, 62), ...bale(-75, 59, true), ...house(-34, 110, 7, 6, 1, 1), ...bale(-100, 84), ...bale(-62, 92, true), ...bale(-46, 64), ...bale(-40, 72, true), ...bale(-20, 98), ...car(-50, 92, true, 5),
    ...fence(-76, 84, -62, 84, [7]), ...fence(-120, 88, -104, 88, [8]), ...fence(-44, 94, -22, 94, [8]), hedge(-64, 112, -52, 112, 1.8), hedge(-24, 62, -12, 62, 1.8), crate(-112, 94, 1, 1, 1.2), crate(-96, 104, 1.4, 0.8, 1.3),
    // the hills: one cottage, a place to look out from, and dry stone walls
    ...house(54, 70, 7, 6, 2, 3), ...lookout(22, 116), wallOf(36, 84, 4), wallOf(62, 90, 4), wallOf(84, 104, 5), wallOf(40, 118, 4), wallOf(106, 84, 4), wallOf(30, 62, 4), hedge(66, 112, 78, 112, 1.9), hedge(100, 104, 112, 104, 1.9), log(88, 78, true), log(18, 74, false), ...bale(72, 78),
    // the wood: a cabin, a camp
    ...house(40, 20, 6, 5, 1, 1), ...tent(102, 24, true), ...tent(108, 20, false), ...tent(99, 29, false), crate(104, 28, 0.8, 0.8, 1), log(80, 8, true), log(58, -12, false), log(44, -24, true), log(86, -22, false), log(20, 10, true), log(112, -6, false), log(70, 34, true), log(18, -20, false),
    // the village
    ...house(-32, -14, 7, 6, 2, 3), ...house(-58, 22, 7, 6, 2, 0), ...house(-76, -12, 6, 5, 1, 1), ...hall(-106, 20, 9, 7, 3), ...house(-48, -26, 6, 5, 1, 0), ...car(-40, 12, true, 4), ...car(-92, 2, false, 5), ...car(-64, -2, true, 4), wallOf(-24, 24, 4), wallOf(-82, 28, 4), wallOf(-94, -30, 4), wallOf(-66, -32, 4), crate(-50, 10, 1, 1, 1.3), crate(-70, 10, 1.6, 0.8, 1.3), crate(-98, -14, 1, 1.2, 1.2), crate(-20, 4, 0.8, 1.6, 1.3),
    // the snow: a hut, and an expedition that got no further
    ...house(-38, -68, 6, 5, 1, 1), ...tent(-82, -112, true), ...tent(-76, -118, false), ...tent(-88, -117, false), crate(-84, -106, 1, 1, 1.1), crate(-52, -88, 1.2, 1, 1.3), crate(-20, -108, 1, 1.4, 1.2), ...car(-88, -66, true, 4),
    // the top: a ring of stones
    ...Array.from({ length: 11 }, (_, i) => { const a = (i + 0.5) / 11 * Math.PI * 2; return boulder(58 + Math.cos(a) * 14, -94 + Math.sin(a) * 14, 0.9, 0.9, 3 + (i % 3) * 0.5); }), boulder(58, -94, 2.2, 1.3, 1), ...lookout(108, -112),
    wallOf(34, -84, 4), wallOf(80, -66, 4), wallOf(44, -54, 4), wallOf(100, -96, 3), crate(70, -80, 1, 1, 1.2),
  ];
  // whatever grew there or rolled down, clear of the road, the buildings and each other
  const free = (x, z, r) => offRoad(x, z) > r + 3.6 && Math.abs(x) > 8 + r && Math.abs(x) < 122 && Math.abs(z) < 122 && Math.abs(Math.abs(z) - 43) > 8 + r && !YARDS.some(([p, q, s]) => Math.hypot(x - p, z - q) < s + r) && !built.some((b) => Math.abs(x - b.x) < b.w + r + 1.6 && Math.abs(z - b.z) < b.d + r + 1.6);
  for (let i = 0; i < 1500; i++) {
    const x = -122 + chance(i) * 244, z = -122 + chance(i + 0.5) * 244, a = areaAt(x, z), q = chance(i + 0.25);
    const wood = [0.1, 0.16, 0.75, 0.14, 0.22, 0.05][a], stone = [0.02, 0.14, 0.1, 0.05, 0.22, 0.26][a];
    if (q < wood) { if (free(x, z, 1)) built.push(...(a > 3 ? tree(x, z, 1.5, 1.35, 3.6, 0.35).map((b) => (b.leaf ? { ...b, pale: RIME } : b)) : tree(x, z, 3 + (i % 3) * 0.5, 1.9 + (i % 4) * 0.2, 2.8, 0.45))); } else if (q < wood + stone && free(x, z, 1.6)) built.push(boulder(x, z, 1 + chance(i + 0.1) * 0.9, 1 + chance(i + 0.2) * 0.9, 1.3 + chance(i + 0.3) * 1.5));
  }
  const gates = PASSES.flatMap(([x, z, , way], gate) => [[-5.2, 0.4, 1.6, 2.2, 3.9], [-2.3, -0.5, 1.9, 1.9, 4.6], [0.5, 0.3, 1.5, 2.3, 3.7], [3.1, -0.4, 1.7, 2, 4.4], [5.5, 0.5, 1.4, 1.8, 3.6], [-0.9, 2.1, 1.2, 0.9, 1.7], [3.6, -2.6, 1, 0.9, 1.4], [-4, -2.5, 1.1, 0.8, 1.5]].map(([a, b, w, d, h]) => ({ ...(way === 'x' ? boulder(x + b, z + a, d, w, h) : boulder(x + a, z + b, w, d, h)), gate })));
  const spread = (list) => list.map(([k, x, z]) => [k, x, z]);
  return {
    id: 'roed', name: 'The Roe-d', levels: true, size: 130, rim: 2, tile: 2.4, grain: 1.6, steep: 1.75, bare: true, border: [], rock: [], height: rise, paint,
    boxes: [...built, ...gates], ladders: [], kegs: [[-82, 60], [-30, 100], [60, 62], [90, 86], [36, 30], [96, 18], [-68, 24], [-40, -20], [-100, 8], [-44, -76], [-72, -108], [78, -74], [48, -104]],
    beds: [[-70, 104, 3], [-40, 84, 2.6], [-96, 110, 3], [-16, 70, 2.6], [36, 72, 2.4], [70, 104, 2.6], [110, 92, 2.6], [30, 30, 2.6], [58, 6, 2.8], [84, -10, 2.8], [100, -24, 2.6], [50, -34, 2.6], [-22, 32, 2.4], [-118, 2, 2.4]],
    starts: [0, 1, 2, 3, 4, 5].map((a) => { const [x, z] = through(a)[a ? 2 : 1]; return [x, z]; }), spawns: [[-113, 104], [-110, 100], [-114, 108], [-108, 106]], bases: [[-112, 104], [56, -88]],
    golds: [[-70, 76], [-24, 88], [34, 100], [92, 80], [80, 18], [44, -18], [-44, 4], [-94, 8], [-84, -78], [-46, -104], [44, -66], [84, -94]],
    picks: spread([['ammo', -90, 101], ['ammo', -40, 80], ['ammo', 44, 102], ['ammo', 90, 72], ['ammo', 84, 8], ['ammo', 50, -16], ['ammo', -36, 6], ['ammo', -98, 0], ['ammo', -76, -72], ['ammo', -74, -98], ['ammo', 48, -62], ['ammo', 82, -100],
      ['smg', -80, 90], ['shell', -48, 80], ['saw', 30, 96], ['plate', 70, 98], ['bow', 94, 76], ['zap', 78, 18], ['snipe', 88, -12], ['musket', 48, -20], ['mini', -46, -4], ['freeze', -90, 16], ['smg', -60, 2], ['rocket', -72, -70], ['shell', -84, -96], ['mini', -44, -106], ['rail', 46, -64], ['rocket', 86, -74], ['bow', 78, -100]]),
    roads: 24, road: (x, z) => offRoad(x, z) < 3.6, snowy: (x, z) => z < -43,
    floor: [0.5, 0.7, 0.34], wall: [0.46, 0.44, 0.4], leaves: [[0.32, 0.56, 0.24], [0.42, 0.62, 0.24], [0.6, 0.56, 0.2], [0.28, 0.48, 0.28]],
  };
}
