// Put in front of every shot that starts with `// @sea`: the bottom of the sea, as Cod Life draws it (realview.js).
const { gfx, put } = F.K, { floorOf, hash } = F.REAL, { rifle } = F.P;
const bed = gfx.bed(), things = gfx.rough(true, true), alive = gfx.fine(true), HALF = Math.PI / 2, TAU = HALF * 4;
const SAND = [0.5, 0.45, 0.36], COD = [0.43, 0.37, 0.22], ROCK = [0.24, 0.25, 0.24];
window.S0 = 0;
window.EACH = (s) => { S0 = s; };
const sand = [];
for (const [one, out, wide, long, thick, off] of [[0.32, 6, 0.72, 0.95, 0.1, 0], [0.55, 17, 1.5, 1.95, 0.16, 40]]) for (let i = -Math.ceil(out / one); i <= out / one; i++) for (let j = -Math.ceil(out / one); j <= out / one; j++) {
  const x = (i + hash(i, j, off + 3) * 0.7) * one, z = (j + hash(i, j, off + 4) * 0.7) * one, d = Math.hypot(x, z);
  if (d > out || (off && d < 4.8)) continue;
  const k = 0.92 + hash(i, j, off + 5) * 0.12;
  put(sand, [x, floorOf(x, z) - thick * 0.45, z], [hash(i, j, off + 6) * 0.9 - 0.45, Math.atan((floorOf(x, z - 0.4) - floorOf(x, z + 0.4)) / 0.8), HALF], [thick, wide, long], SAND.map((c) => c * k), { plain: 1 });
}
const stone = (x, z, big) => { for (let q = 0; q < 3; q++) put(sand, [x + (hash(x, z, 20 + q) - 0.5) * big, floorOf(x, z) + big * 0.12, z + (hash(x, z, 24 + q) - 0.5) * big], [hash(x, z, 28 + q) * 6, 0, 1.2], [big * 0.8, big * 1.1, big * 1.7], ROCK.map((c) => c * (0.8 + q * 0.2)), { plain: 1 }); };
const snow = Array.from({ length: 160 }, (_, i) => [hash(i, 1) * 9 - 4.5, hash(i, 2) * 4 - 1, hash(i, 3) * 9 - 4.5, hash(i, 4) * TAU]);
const fish = (list, x, y, z, yaw, len, o = {}) => put(list, [x, y, z], [yaw, o.pitch ?? 0, o.roll ?? 0], [len * 0.19, len * 0.27, len], o.tint ?? COD, { wiggle: 0.34, phase: S0 * (o.beat ?? 5), speed: 0 });
/** half: how far to either side one sees, in radians. */
const sea = (eye, yaw, pitch, roll, half, bits, cods, light = 1) => {
  for (const s of snow) { const w = (v, c, n) => ((((v - c) % n) + n) % n) - n / 2; put(bits, [eye[0] + w(s[0] + S0 * 0.03, eye[0], 9), eye[1] + w(s[1] - S0 * 0.05, eye[1], 4), eye[2] + w(s[2], eye[2], 9)], [s[3], s[3], 0], [0.006, 0.006, 0.014], [0.75, 0.8, 0.76], { plain: 1 }); }
  const s = { look: F.GL.lookFrom(eye, yaw, pitch, roll), light, sight: F.REAL.SIGHT, half, aspect: 16 / 9, at: [0, 0] };
  bed.set(sand); things.set(bits); alive.set(cods);
  gfx.gritty = false;
  gfx.begin(1280, 720, pitch, 1, null, [light, half, 16 / 9, Math.max(0, Math.min(1, 1.6 - (eye[1] - floorOf(eye[0], eye[2])) / 2.5))]);
  gfx.draw(s.look, eye, S0, { plain: [bed, things, alive], sea: s });
};
/** The gun, as it lies there. */
const GUN = [2.0, -2.7];
const lying = (bits) => { const [x, z] = GUN; rifle(bits, [x, floorOf(x, z) + 0.06, z], 0.95, -0.05, 0.36, [0.55, 0.62, 0.66], { flash: 0.1 + 0.08 * Math.sin(S0 * 2.2) }); };
