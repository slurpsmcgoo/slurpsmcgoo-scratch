// The shape of a rally course: a closed line through some points, and where anything is along it. Pure, and only numbers.
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** points: [x, z]s it goes smoothly through, in order, and back to the first. Gives { at: [x, z, ahead x, ahead z, how sharply it turns], a metre or so apart, long, near }. */
export function course(points, step = 1.5) {
  const n = points.length, fine = [], P = (i) => points[(i + n) % n];
  for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) {
    const t = k / 60, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));
    fine.push(q);
  }
  const lens = fine.map((p, i) => Math.hypot(fine[(i + 1) % fine.length][0] - p[0], fine[(i + 1) % fine.length][1] - p[1])), long = lens.reduce((a, b) => a + b, 0), many = Math.round(long / step), at = [];
  for (let i = 0, k = 0, gone = 0; i < many; i++) { // the same distance between all of them
    const want = (i * long) / many;
    while (gone + lens[k] < want) gone += lens[k++];
    const f = (want - gone) / lens[k], p = fine[k], q = fine[(k + 1) % fine.length];
    at.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
  }
  at.forEach((p, i) => { const a = at[(i + many - 1) % many], b = at[(i + 1) % many], d = Math.hypot(b[0] - a[0], b[1] - a[1]); p[2] = (b[0] - a[0]) / d; p[3] = (b[1] - a[1]) / d; });
  const way = at.map((p) => Math.atan2(-p[2], -p[3]));
  at.forEach((p, i) => { p[4] = turn(way[(i + many - 4) % many], way[(i + 4) % many]) / (8 * (long / many)); }); // to the left is more than 0
  const cells = new Map(), G = 8, key = (x, z) => Math.floor(x / G) * 1000 + Math.floor(z / G);
  at.forEach(([x, z], i) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = key(x + a * G, z + b * G); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); } });
  return {
    at, long, each: long / many, way,
    /** The nearest of them to a place: [which, how far off]. Beyond 16 m it may only say 99. */
    near(x, z) { let best = -1, least = 99; for (const i of cells.get(key(x, z)) ?? []) { const d = Math.hypot(at[i][0] - x, at[i][1] - z); if (d < least) [least, best] = [d, i]; } return [best, least]; },
    /** The same, but only from `back` before number i to `on` after it: where it crosses itself, the nearest may be the other road. */
    along(x, z, i, back = 6, on = 14) { let best = i, least = Infinity; for (let k = -back; k <= on; k++) { const j = (i + k + many) % many, d = Math.hypot(at[j][0] - x, at[j][1] - z); if (d < least) [least, best] = [d, j]; } return [best, least]; },
  };
}
