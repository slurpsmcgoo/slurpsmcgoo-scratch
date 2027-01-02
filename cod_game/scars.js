// What a battle leaves on walls and floors: bullet holes, scorch marks and slashes. Each is a flat dark cod or two laid on whatever was hit. For this
// device alone, and nothing else knows about them. The oldest go first, and so does any whose wall is no longer there. Nothing here draws: `list` gives
// the cod to main.js, which puts them on the graphics chip only when there are new ones.
import { groundAt, slopeAt } from './maps.js';

const NEAR = 0.3, LIFT = 0.035; // how far from a wall an impact may be said to be and still be on it, and how far off it a mark is laid
/** What is at a place: { n: which way it faces, at: the nearest spot on it, box }, or null in the open. */
export function surface(map, near, x, y, z, reach = NEAR) {
  let best = null;
  for (const b of near(map, x, z) ?? []) { // nothing, outside the arena
    const low = b.under ?? -50, dx = Math.abs(x - b.x) - b.w, dz = Math.abs(z - b.z) - b.d, top = y - b.h, under = low - y;
    if (b.leaf || b.bark || b.glass || dx > reach || dz > reach || top > reach || under > reach) continue;
    const [far, n] = [[dx, [Math.sign(x - b.x) || 1, 0, 0]], [dz, [0, 0, Math.sign(z - b.z) || 1]], [top, [0, 1, 0]], [under, [0, -1, 0]]].sort((p, q) => q[0] - p[0])[0]; // the face it is furthest out of
    if (!best || Math.abs(far) < Math.abs(best.far)) best = { far, n, box: b, at: [x - n[0] * far, y - n[1] * far, z - n[2] * far] };
  }
  const g = groundAt(map, x, z);
  if (Math.abs(y - g) < reach && (!best || Math.abs(y - g) < Math.abs(best.far))) return { far: y - g, n: [0, 1, 0], box: null, at: [x, g, z] };
  return best;
}
/** How a flat cod lies on it: [yaw, pitch, roll], and its size with the thin side outwards. turn: which way round. */
function laid(map, s, turn, long, wide) {
  const [nx, ny, nz] = s.n;
  if (!ny) return [[Math.atan2(-nz, nx), turn, 0], [0.02, wide, long]];
  const [sx, sz] = s.box ? [0, 0] : slopeAt(map, s.at[0], s.at[2]);
  return [[turn, Math.atan(-sx * Math.sin(turn) - sz * Math.cos(turn)), Math.atan(sx * Math.cos(turn) - sz * Math.sin(turn))], [wide, 0.02, long]];
}
const HOLE = [0.06, 0.05, 0.05], CHIP = [0.3, 0.27, 0.25], SOOT = [[0.07, 0.06, 0.06], [0.12, 0.1, 0.09], [0.17, 0.14, 0.12]], CUT = [0.1, 0.08, 0.08], MELTED = [1, 0.45, 0.12];
/** near: what is round a place, as the match has it. most: how many marks there may be. */
export function newScars(near, most = 300) {
  let all = [], fresh = false;
  const lay = (map, s, { turn, long, wide, tint, out = 0, kind }) => {
    const [pose, size] = laid(map, s, turn, long, wide);
    all.push({ at: s.at.map((v, i) => v + s.n[i] * (LIFT + out)), pose, size, tint, on: s.at, box: s.box, kind });
    if (all.length > most) all = all.slice(-most);
    fresh = true;
  };
  return {
    get count() { return all.length; },
    /** Has anything changed since we last asked? */
    changed() { const was = fresh; fresh = false; return was; },
    clear() { fresh ||= all.length > 0; all = []; },
    /** A bullet, or a pellet: a dark hole, in a chip of whatever it hit. big: for the heavy ones. */
    hole(map, x, y, z, big = 1, random = Math.random) {
      const s = surface(map, near, x, y, z); if (!s) return false;
      if (all.some((m) => m.kind === 'hole' && Math.hypot(...m.on.map((v, i) => v - s.at[i])) < 0.06)) return false; // there is one there already
      const k = big * (0.62 + random() * 0.22), turn = random() * 6.28;
      if (big > 2) { // right through: a round one, with a torn edge
        for (let i = 0; i < 5; i++) lay(map, s, { turn: turn + i * 0.63, long: (0.3 + random() * 0.09) * k, wide: 0.13 * k, tint: CHIP, out: i * 0.002, kind: 'chip' });
        for (let i = 0; i < 3; i++) lay(map, s, { turn: turn + i * 1.05, long: 0.17 * k, wide: 0.13 * k, tint: HOLE, out: 0.014 + i * 0.003, kind: 'hole' });
        return true;
      }
      lay(map, s, { turn, long: 0.25 * k, wide: 0.2 * k, tint: CHIP, kind: 'chip' });
      lay(map, s, { turn: turn + 1.2, long: 0.13 * k, wide: 0.11 * k, tint: HOLE, out: 0.012, kind: 'hole' });
      return true;
    },
    /** A blast: soot on the floor under it, and on a wall beside it. */
    scorch(map, x, y, z, k = 1, random = Math.random) {
      let any = false;
      for (const [dx, dy, dz] of [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
        let s = null; for (let d = 0.1; d < 1.7 * k && !s; d += 0.25) s = surface(map, near, x + dx * d, y + dy * d, z + dz * d, 0.2);
        if (!s || (dy ? s.n[1] < 0.5 : !(s.n[0] * dx + s.n[2] * dz < -0.5))) continue;
        for (let i = 0; i < 5; i++) { const turn = random() * 1.25 + i * 1.257; lay(map, s, { turn, long: (i ? 2.1 - i * 0.2 : 1.1) * k * (dy ? 1 : 0.7), wide: (i ? 0.5 : 0.85) * k * (dy ? 1 : 0.7), tint: SOOT[i % 3], out: i * 0.004, kind: 'soot' }); }
        any = true;
      }
      return any;
    },
    /** A blade that met a wall: one long thin cut. hot: from the codsaber. */
    slash(map, x, y, z, hot = false, random = Math.random) {
      const s = surface(map, near, x, y, z, 0.4); if (!s) return false;
      lay(map, s, { turn: 0.5 + random() * 0.6, long: 1.15 + random() * 0.3, wide: 0.06, tint: hot ? MELTED : CUT, kind: hot ? 'melt' : 'cut' });
      return true;
    },
    /** Something has been blown up near there: whatever was on it goes, and marks on the ground sink with it. */
    check(map, x, z, r) {
      const was = all.length;
      all = all.filter((m) => {
        if (Math.hypot(m.on[0] - x, m.on[2] - z) > r) return true;
        if (!m.box) { const y = groundAt(map, m.on[0], m.on[2]), d = y - m.on[1]; if (Math.abs(d) > 1e-3) { m.on = [m.on[0], y, m.on[2]]; m.at = [m.at[0], m.at[1] + d, m.at[2]]; fresh = true; } return true; }
        return !!surface(map, near, ...m.on, 0.12);
      });
      fresh ||= all.length !== was;
    },
    /** Every mark, for put: [where, which way, size, colour]. */
    list: () => all.map((m) => [m.at, m.pose, m.size, m.tint, m.kind]),
  };
}
