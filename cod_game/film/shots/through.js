// One shot from a railcod: somebody in the street, somebody indoors, and somebody in the street behind. We go along with it, through the walls.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12, guns: 'all' }, skip: 1, seed: 5 }); F.skins(g, 23);
// a house with room before it, in it and behind it, all in one line
let best = null;
for (const B of F.FALL.storeysOf(g.map).filter((s) => s.ground)) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let u = -5; u <= 5; u += 0.5) {
  const half = dx ? B.w : B.d, x = B.x - dx * (half + 9) + (dz ? u : 0), z = B.z - dz * (half + 9) + (dx ? u : 0); if (Math.abs(u) > (dx ? B.d : B.w) - 2) continue;
  const y = F.M.groundAt(g.map, x, z), far = 2 * half + 17, clear = (side, up) => { const w = F.T.pierces(g.map, [x - dz * side, y + up, z + dx * side], [dx, 0, dz], far); return [...w, far]; };
  if (Math.max(Math.abs(x), Math.abs(z), Math.abs(x + dx * far), Math.abs(z + dz * far)) > g.map.size - 1) continue;
  const w = clear(0, 0.95); if (w.length !== 5 || w[0] < 7.5 || w[2] - w[1] < 5 || far - w[3] < 6) continue; // in and out of one wall, and of the other
  const near = Math.min(...[-1.3, 1.3].map((s) => { const q = clear(s, 1.5); return q.length === 5 ? q[2] - q[1] : 0; })), score = Math.min(9, w[2] - w[1]) + near;
  if (!best || score > best.score) best = { score, x, y, z, dx, dz, w, far };
}
const { x, y, z, dx, dz, w } = best, at = (d, side, up) => [x + dx * d - dz * side, y + up, z + dz * d + dx * side], face = Math.atan2(-dx, -dz);
F.clear(g, [1, 2, 3, 4]); g.picks.length = 0;
const SPOTS = [[1, w[0] - 2.6, 1.35], [3, (w[1] + w[2]) / 2, -1.2], [4, w[3] + 2.8, 1.5]];
let film = 0; window.RATE = (t) => { film = t; return t > 0.42 ? 0.13 : 1; };
window.EACH = (s) => {
  for (const [i] of SPOTS) { const e = g.ents[i]; if (e.set && e.dead > 0 && !e.fin) { e.fin = true; e.out = e.dead = 60; window.BUMP = true; } }
  for (const [i, d, turn] of SPOTS) if (!g.ents[i].fin) F.stand(i, ...at(d, 0, 0), face + turn + Math.sin(s * 3 + i) * 0.12, { team: 1, w: i === 3 ? 8 : 0 });
  const b = F.stand(2, ...at(-0.5, 0, 0), face, { w: 1, rails: 2, team: 0 });
  if (s > 0.4) F.once('r', () => F.S.rail(g, b, [dx, -0.012, dz]));
};
window.CAM = () => { const k = F.ease((film - 0.3) / 1.65), d = F.mix(w[0] - 7.2, w[3] + 0.2, k); return F.look(at(d, 1.25, 1.55), at(d + 4.6, -0.1, 0.75), -0.05 * Math.sin(k * 3.1), 1.05); };
