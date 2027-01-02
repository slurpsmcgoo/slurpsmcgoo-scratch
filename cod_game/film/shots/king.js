const g = F.stage({ map: 'arena', rules: { mode: 'solo', cods: 10, gold: 0, kegs: 0, armor: 0, pads: 0 }, need: 14, wide: 4 });
let T0 = 0;
const spots = [
  [0.5, 0.12],
  [-0.15, 0.18],
  [0.15, -0.12],
  [-0.5, 0.02],
  [0.3, 0.25],
];
window.EACH = (s) => {
  T0 = s;
  const e = F.put(1, 7, 0.3, 1.5 + Math.sin(s * 2) * 0.1, { big: 2.7, team: 1, w: 0 });
  e.skin = { ...F.SK.THEMES[3][1], gear: 24 };
  e.copter = false;
  e.salvo = 0;
  window.info = JSON.stringify([e.w, e.skin, Object.keys(e).filter((k) => e[k] === true)]);
  F.put(2, 2.9, -2.6, -0.5, { w: 1, team: 0 });
  F.put(3, 3.2, 2.9, 0.5, { w: 1, team: 0 });
  spots.forEach((q, i) => {
    if (s > 0.15 + i * 0.22)
      F.once('r' + i, () => {
        const by = 2 + (i % 2),
          b = g.ents[by],
          k = 2.7,
          fx = -Math.sin(e.yaw),
          fz = -Math.cos(e.yaw),
          x = e.x + fx * q[0] * k,
          y = e.y + 0.8 * k + q[1] * k,
          z = e.z + fz * q[0] * k,
          d = [x - b.x, y - b.y - 1, z - b.z],
          l = Math.hypot(...d);
        g.events.push({ type: 'rail', id: by, x: b.x, y: b.y + 1, z: b.z, tx: x + (d[0] / l) * 9, ty: y + (d[1] / l) * 9, tz: z + (d[2] / l) * 9 });
        g.events.push({ type: 'splat', id: 1, by, shot: -1, hurt: true, x, y, z });
        window.BUMP = true;
      });
  });
};
window.CAM = () => F.cam([1.2 + T0 * 0.4, 0, 1.2], [7, 0.2, 2.3], 0.03, 1.2);
