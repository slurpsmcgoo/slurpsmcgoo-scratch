// Put in front of every shot that starts with `// @sea`: the bottom of the sea, as Cod Life draws it (realview.js).
const { gfx, put } = F.K, { floorOf, hash } = F.REAL;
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
/** What lies there: a computer with its keyboard and mouse, and a tablet, all of cod, and the game on both of them. */
const DESK = [2.36, -2.84], FACE = -0.62, r0 = [Math.cos(FACE), -Math.sin(FACE)], n0 = [Math.sin(FACE), Math.cos(FACE)];
const lying = (bits) => {
  const ground = floorOf(...DESK), lit = 0.34 + 0.05 * Math.sin(S0 * 2.2), DARK = [0.13, 0.14, 0.17], GREY = [0.62, 0.66, 0.7];
  const at = (a, b, c) => [DESK[0] + r0[0] * a + n0[0] * c, ground + b, DESK[1] + r0[1] * a + n0[1] * c];
  /** A screen: rows of cod, dark behind and glowing in front, and the name of the game on it. [cx, cy, cz]: its middle, lean: how far back it leans. */
  const screen = ([cx, cy, cz], w, h, lean, rows) => {
    const on = (a, b, c) => at(cx + a, cy + b * Math.cos(lean) + c * Math.sin(lean), cz - b * Math.sin(lean) + c * Math.cos(lean));
    const row = (b, c, l, t, thick, tint, more) => { for (const q of [-1, 1]) put(bits, on(q * l * 0.22, b, c), [FACE - HALF * q, 0, q * lean], [thick, t, l * 0.74], tint, { plain: 1, ...more }); };
    for (let i = 0; i < rows; i++) { const b = ((i + 0.5) / rows - 0.5) * h; row(b, -0.016, w * 1.12, (h / rows) * 2, 0.03, DARK); row(b * 0.9, 0.004, w * 0.98, (h / rows) * 1.7, 0.008, [0.05, 0.2, 0.34], { flash: lit * 0.45 }); }
    for (const b of [-0.53, 0.53]) row(b * h, 0.002, w * 1.12, h * 0.07, 0.03, DARK);
    for (const a of [-0.53, 0.53]) put(bits, on(a * w, 0, 0.002), [FACE - HALF, HALF, 0], [0.03, h * 0.07, h * 1.1], DARK, { plain: 1 });
    const L = h * 0.5, gold = (a, b, turn, l) => put(bits, on(a, b, 0.018), [FACE - HALF, turn, 0], [0.008, L * 0.17, l], [1, 0.84, 0.36], { plain: 1, flash: lit + 0.25, wiggle: 0.25, phase: a * 30 + S0 * 5, speed: 0 });
    const arc = (mid, from, to, n) => { for (let i = 0; i < n; i++) { const t = from + ((to - from) * (i + 0.5)) / n; gold(mid + Math.cos(t) * L * 0.34, Math.sin(t) * L * 0.42, t + HALF, L * 0.36); } };
    arc(-w * 0.3, 0.75, TAU - 0.75, 9); arc(0, 0, TAU, 12); gold(w * 0.22, 0, HALF, L * 1.02); arc(w * 0.25, -HALF, HALF, 7);
  };
  screen([-0.1, 0.25, -0.04], 0.44, 0.26, 0.06, 9);
  put(bits, at(-0.1, 0.07, -0.07), [FACE, HALF, 0], [0.05, 0.03, 0.16], GREY, { plain: 1 }); // its foot
  for (const q of [-1, 1]) put(bits, at(-0.1 + q * 0.05, 0.02, -0.05), [FACE - HALF * q, 0, 0], [0.13, 0.02, 0.2], GREY, { plain: 1 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) put(bits, at(-0.27 + i * 0.03, 0.028 - j * 0.002, 0.11 + j * 0.03), [FACE, 0.1, 0], [0.023, 0.02, 0.03], j === 1 && i % 9 === 1 ? [1, 0.84, 0.36] : GREY.map((v) => v * (i % 2 ? 1 : 0.9)), { plain: 1 }); // a cod for every key
  for (let j = 0; j < 3; j++) for (const q of [-1, 1]) put(bits, at(-0.12 + q * 0.07, 0.012, 0.115 + j * 0.04), [FACE - HALF * q, 0, 0], [0.06, 0.018, 0.25], DARK, { plain: 1 });
  put(bits, at(0.15, 0.03, 0.16), [FACE, 0, 0], [0.05, 0.036, 0.085], GREY, {}); // the mouse, which is a fish
  for (let i = 0; i < 5; i++) put(bits, at(0.15 - i * 0.012, 0.014, 0.105 - i * 0.034), [FACE + 0.3, 0, 0], [0.006, 0.006, 0.04], DARK, { plain: 1 });
  screen([0.35, 0.115, 0.03], 0.25, 0.17, 0.42, 7); // the tablet, leaning on a stone
  put(bits, at(0.36, 0.05, -0.09), [FACE + 1, 0.2, 1.2], [0.12, 0.15, 0.2], ROCK, { plain: 1 });
};
