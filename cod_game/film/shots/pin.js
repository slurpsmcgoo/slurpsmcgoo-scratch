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
window.EACH = (s) => {
  T0 = s;
  const e = F.put(1, W - 3.6 - Math.sin(s * 3) * 0.2, 0, -0.95 + Math.sin(s * 2) * 0.1, { team: 1 });
  e.skin = { ...F.SK.THEMES[7][1], gear: 31 };
  const b = F.put(2, W - 8.5, 0, 0, { w: 1, rails: 5, team: 0 });
  if (s > 0.5)
    F.once('r', () => {
      F.S.rail(g, b, [-Math.sin(F.O.a), 0, -Math.cos(F.O.a)]);
      e.fin = true;
      e.out = e.dead = 60;
      window.BUMP = true;
    });
};
window.CAM = () => F.cam([W - 4.2 + T0 * 0.3, 2.9 - T0 * 0.25, 1.15], [W - 2.0 + E0(T0) * 1.2, 0, 1.0], -0.04, 1.2);
window.E0 = (t) => F.ease((t - 0.5) * 2);
