// Along a street, up to a wall, and one of its bricks.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 2, seed: 5 });
const [B, f0, at] = F.houses(g).flatMap((b) => F.front(g, b, 1.5).filter((f) => f.room > 9).map((f) => [b, f, F.solid(g, b, f, 1.3)])).filter((q) => q[2] !== null)[7];
// The brick is the wall's own: taken out of the list that the wall is drawn from, and drawn by us from where it was, as it was, from then on.
FILMSTEP(1 / 60); // so that the wall has been laid
const want = F.by(B, f0, 0, at, 1.35), wall = F.K.arena.solid, along = (i) => Math.hypot(wall[i + 8], wall[i + 9], wall[i + 10]);
let best = 1e9, from = 0;
for (let i = 0; i < wall.length; i += 24) { const d = Math.hypot(wall[i + 12] - want[0], wall[i + 13] - want[1], wall[i + 14] - want[2]); if (d < best && Math.abs(wall[i + 23] + 0.97) < 0.02 && along(i) > 0.45 && along(i) < 1.3 && Math.abs(wall[i + 9]) < 0.2) [best, from] = [d, i]; }
const was = Array.from(wall.slice(from, from + 24)), long = along(from), unit = (i) => { const l = Math.hypot(was[i], was[i + 1], was[i + 2]); return [0, 1, 2].map((j) => was[i + j] / l); };
if (was[5] < 0) for (const i of [0, 1, 2, 4, 5, 6]) was[i] *= -1; // right way up: a brick looks the same either way
const like = []; F.K.put(like, [0, 0, 0], [0, 0, 0], [long * 0.36, long * 0.47, long * 1.05], [1, 1, 1]); const sizes = [0, 4, 8].map((i) => Math.hypot(like[i], like[i + 1], like[i + 2])), axes = [0, 4, 8].map(unit);
const P0 = was.slice(12, 15), COD = [0.95, 0.62, 0.2], nose = axes[2].map((v) => -v); window.say = JSON.stringify([best, long, P0]);
let T0 = 0, out = false;
window.EACH = (s) => { T0 = s; if (s > 0.7 && !out) { out = true; wall.fill ? wall.fill(0, from, from + 24) : 0; for (let i = from; i < from + 24; i++) wall[i] = 0; F.K.walls.patch(wall, [[from, from + 24]]); } };
window.EXTRA = (list) => {
  if (!out) return;
  const s = T0, loose = F.ease((s - 0.95) / 0.55), g1 = F.ease((s - 1.15) / 0.8), off = Math.max(0, s - 2.0), jig = s < 1.2 ? Math.sin(s * 70) * 0.012 * F.ease((s - 0.7) * 4) : 0, row = was.slice();
  [0, 4, 8].forEach((i, n) => { for (let j = 0; j < 3; j++) row[i + j] = F.mix(was[i + j], axes[n][j] * sizes[n], g1); });
  for (let j = 0; j < 3; j++) { row[12 + j] = P0[j] + [f0.n[0], 0, f0.n[1]][j] * (loose * 0.75 + off * off * 0.5) + nose[j] * (off * off * 1.3 + jig) + (j === 1 ? loose * 0.08 + Math.sin(off * 3) * 0.08 : 0); row[16 + j] = F.mix(was[16 + j], COD[j], g1); }
  row[19] = 0.5 * g1; row[22] = 11; row[23] = g1 > 0 ? -2 - g1 : was[23];
  list.push(...row);
};
window.CAM = () => { const k = F.ease(T0 / 1.0), walk = Math.sin(T0 * 8) * 0.03 * (1 - k), away = (q) => P0.map((v, j) => v + (j === 1 ? 0 : [f0.n[0], 0, f0.n[1]][j] * q)); const eye = away(F.mix(6.5, 2.6, k)), side = F.mix(3.2, 0.45, k); eye[0] -= f0.t[0] * side; eye[2] -= f0.t[1] * side; eye[1] = 1.45 + walk; return F.look(eye, away(0.3 * k), 0, F.mix(1.1, 0.85, k)); };
