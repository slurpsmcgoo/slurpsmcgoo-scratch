// The Codder of Doom, and what a couple of rockets take out of it.
const g = F.stage({ map: 'arena', rules: { mode: 'solo', cods: 10, gold: 0, kegs: 0, armor: 0, pads: 0 }, need: 14, wide: 4 });
let T0 = 0; const { THROUGH, CRATER, HOLE } = F.H;
window.RATE = (t) => (t > 0.5 && t < 1.5 ? 0.55 : 1);
window.EACH = (s) => {
  T0 = s;
  const e = F.put(1, 7, 0.3, 1.5 + Math.sin(s * 2) * 0.1, { big: 2.7, team: 1, w: 0, hp: 3 }); e.skin = { ...F.SK.THEMES[3][1], gear: 24 }; e.copter = false; e.salvo = 0;
  F.put(2, 2.6, -3.4, -0.5, { w: 2, team: 0 }); F.put(3, 2.9, 3.4, 0.5, { w: 2, team: 0 });
  const bite = (k, when, z, y, r) => { if (s > when) F.once(k, () => { const at = [e.x - Math.sin(e.yaw) * -z * 5.6, e.y + 0.8 * 2.7 + y * 5, e.z - Math.cos(e.yaw) * -z * 5.6]; F.boom(...at, 0); for (let i = 0; i < 5; i++) F.hit(1, -z * 2 + (i - 2) * 0.12, y * 2 + (i % 2) * 0.15, 2, { n: 12, blast: true }); for (const side of [1, -1]) F.C.gore.harm.add(1, r[0], { z, y, side }, r[1], 0.4, 24); }); };
  bite('a', 0.45, 0.02, 0.01, [THROUGH, 0.13]); bite('b', 1.25, 0.2, 0.09, [CRATER, 0.16]); bite('c', 1.95, -0.16, 0.13, [CRATER, 0.12]);
};
window.CAM = () => F.cam([1.5 + T0 * 0.5, 0, 1.3], [7, 0.2, 2.2], 0.03 + Math.sin(T0 * 31) * 0.006, 1.15);
