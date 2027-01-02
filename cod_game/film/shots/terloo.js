const g = F.stage({ map: 'highlands', rules: F.L.LISTS.terloo.of[0][0], need: 16, wide: 5 });
let T0 = 0;
window.RATE = (t) => (t > 0.5 && t < 1.5 ? 0.45 : 1);
window.EACH = (s) => {
  T0 = s;
  for (let i = 1; i < 9; i++) F.put(i, 4 + Math.abs(i - 4.5) * 0.15, -5.6 + i * 1.25, 0, { w: 10, team: 0, flint: 9 });
  for (let i = 9; i < 16; i++) F.put(i, 13.5, -5 + (i - 9) * 1.5, Math.PI, { w: 10, team: 1 });
  for (let i = 1; i < 9; i++)
    if (s > 0.45 + ((i * 7) % 5) * 0.035)
      F.once('v' + i, () => {
        const e = g.ents[i],
          a = F.p(13.5, -5.6 + i * 1.25, 1);
        g.events.push({ type: 'snipe', id: i, ball: 1, x: e.x, y: e.y + 1, z: e.z, tx: a[0], ty: a[1], tz: a[2] });
        const v = 8 + i;
        if (v < 16 && i % 4) F.kill(v, 'musket', i, {}, 0.1, 0.1);
      });
};
window.CAM = () => F.cam([2.6 + T0 * 0.25, -7.2, 1.5], [7.5, 1, 1.0], 0, 1.1);
