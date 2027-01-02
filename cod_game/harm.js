// What has been done to each body, and where: bullet holes, pieces gone, holes right through, cuts, burns and lost tails. Pure, and for this
// device alone. Each cod that has been hit has a row of its own in a small table, which gl.js hands to the graphics chip, and a body keeps
// its row when its owner comes back with a new one. Places are on the model in cod.js: z from -0.5 at the nose to 0.5 at the tail, y up.
export const ROWS = 128, EACH = 24, USUAL = 8; // bodies, the first of them nobody's, and how many wounds there may be on the biggest, and on most
export const HOLE = 1, CRATER = 2, THROUGH = 3, CUT = 4, BURN = 5, TAILLESS = 6, SLICE = 7;
/** Where a tail comes off: where gl.js ends a body without one. */
export const STUMP = 0.15;
/** Half the height of the body at z, as in cod.js. */
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const tall = (z) => (z < -0.12 ? 0.012 + 0.146 * smooth(-0.52, -0.16, z) : 0.158 - 0.122 * Math.max(0, Math.min(1, (z + 0.12) / 0.48)));

/** Where on the model a hit at [x, y, z] landed. e: { x, y, z, yaw }, with y at its middle. size: [width, height, length]. dx, dz: the way it was going.
 *  Returns { z, y, side }, side 1 for the right. */
export function placeOn(e, [w, h, l], [x, y, z], dx, dz) {
  const fx = -Math.sin(e.yaw), fz = -Math.cos(e.yaw), rx = Math.cos(e.yaw), rz = -Math.sin(e.yaw);
  const along = -((x - e.x) * fx + (z - e.z) * fz) / l, side = -(dx * rx + dz * rz) >= 0 ? 1 : -1, at = Math.max(-0.43, Math.min(0.46, along)), t = tall(at);
  return { z: at, y: Math.max(-t * 1.15, Math.min(t * 1.25, ((y - e.y) / h) * 0.316)), side };
}
/** What a shot does to a body: how wide, and whether it comes out of the other side. gun: from arsenal.js, or null. w: which weapon, in the order of WEAPONS. */
export function bore(w, gun) {
  const kind = gun?.kind ?? { 6: 'smg', 7: 'smg', 8: 'big', 10: 'big', 11: 'dmr', 12: 'smg', 13: 'sniper', 14: 'smg' }[w] ?? 'rifle';
  if (gun && /\.50/.test(gun.name)) return { r: 0.085, through: true, huge: true };
  if (w === 1) return { r: 0.115, through: true, clean: true }; // a railcod takes all that was in its way
  if (w === 17) return { r: 0.05, through: true }; // the bolt of a codbow
  return { smg: { r: 0.019 }, pistol: { r: 0.022 }, rifle: { r: 0.025 }, lmg: { r: 0.027 }, dmr: { r: 0.034, through: true }, sniper: { r: 0.045, through: true }, big: { r: 0.052, through: true }, shotgun: { r: 0.018 } }[kind] ?? { r: 0.025 };
}

/** The table. */
export function newHarm() {
  const data = new Float32Array(ROWS * EACH * 4), row = new Map(), used = new Uint8Array(ROWS), stale = new Set();
  let next = 1;
  const rowOf = (id) => {
    if (row.has(id)) return row.get(id);
    const busy = new Set(row.values());
    for (let i = 0; i < ROWS && busy.has(next); i++) next = next % (ROWS - 1) + 1; // the living keep theirs: the oldest body loses its wounds first
    const r = next; next = next % (ROWS - 1) + 1;
    data.fill(0, r * EACH * 4, (r + 1) * EACH * 4); used[r] = 0; row.set(id, r); stale.add(r);
    return r;
  };
  const kindAt = (r, i) => Math.floor(data[(r * EACH + i) * 4 + 3]);
  return {
    data,
    /** kind: HOLE and so on. at: from placeOn. r: how big. turn: 0 to 1, how a cut lies, or for the others, how it is torn. most: how many it has room for. */
    add(id, kind, { z, y, side }, r, turn = Math.random(), most = USUAL) {
      const q = rowOf(id);
      if (kind === TAILLESS) { for (let i = 0; i < used[q]; i++) if (kindAt(q, i) === TAILLESS) return; }
      let i = used[q];
      if (i < most) used[q]++; else { i = 0; while (i < used[q] - 1 && kindAt(q, i) !== HOLE && kindAt(q, i) !== BURN) i++; } // a small one makes room
      data.set([z, y, r * side, kind + Math.min(0.99, Math.max(0, turn))], (q * EACH + i) * 4);
      stale.add(q);
    },
    /** Which row, for `put`: 0 for a cod in one piece. */
    row: (id) => row.get(id) ?? 0,
    tailless: (id) => { const q = row.get(id); if (!q) return false; for (let i = 0; i < used[q]; i++) if (kindAt(q, i) === TAILLESS) return true; return false; },
    count: (id) => (row.has(id) ? used[row.get(id)] : 0),
    kinds: (id) => (row.has(id) ? Array.from({ length: used[row.get(id)] }, (_, i) => kindAt(row.get(id), i)) : []),
    /** Its body keeps what was done to it: whoever it was starts afresh. Returns the row. */
    leave(id) { const q = row.get(id) ?? 0; row.delete(id); return q; },
    clear() { row.clear(); },
    /** The rows that have changed since last time. */
    fresh() { const out = [...stale]; stale.clear(); return out; },
  };
}
