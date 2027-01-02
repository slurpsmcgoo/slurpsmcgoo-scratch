const g = F.stage({ map: 'flats', rules: { mode: 'solo', cods: 6, gold: 0, kegs: 0, pads: 0 }, need: 12, wide: 3 });
const W = (() => {
  const dx = -Math.sin(F.O.a),
    dz = -Math.cos(F.O.a),
    L = g.map.size;
  return Math.min(Math.abs(dx) > 0.01 ? (Math.sign(dx) * L - F.O.x) / dx : 99, Math.abs(dz) > 0.01 ? (Math.sign(dz) * L - F.O.z) / dz : 99);
})();
window.info = String(W);
let T0 = 0;
window.RATE = (t) => (t > 0.5 && t < 1.9 ? 0.11 : 1);
// three of them, which is what a Coddayum is, in a row before the wall
const trio = [[1, 3.6, 7, 31, -0.95], [3, 5.2, 2, 7, 0.9], [4, 6.9, 5, 10, -0.7]];
window.EACH = (s) => {
  T0 = s;
  for (const [i] of trio) { const e = g.ents[i]; if (e.set && e.dead > 0 && !e.fin) { e.fin = true; e.out = e.dead = 60; window.BUMP = true; } } // before they are put where they were, or there would be two of each
  for (const [i, out, theme, gear, face] of trio) if (!g.ents[i].fin) F.put(i, W - out - Math.sin(s * 3 + i) * 0.15, 0, face * 1.5 + Math.sin(s * 2 + i) * 0.1, { team: 1 }).skin = { ...F.SK.THEMES[theme][1], gear };
  const b = F.put(2, W - 12, 0, 0, { w: 17, bolts: 6, team: 0, cool: 0 });
  if (s > 0.42) F.once('r', () => F.S.fire(g, b, [-Math.sin(F.O.a), 0.012, -Math.cos(F.O.a)]));
};
window.CAM = () => F.cam([W - 4.6 + T0 * 0.5, 4.1 - T0 * 0.35, 1.3], [W - 4.0 + E0(T0) * 2.3, 0, 0.95], -0.04, 1.2);
window.E0 = (t) => F.ease((t - 0.5) * 2);
