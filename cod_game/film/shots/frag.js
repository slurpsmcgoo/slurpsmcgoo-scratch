const g = F.stage({ map: 'quarry', rules: { mode: 'solo', cods: 6 }, need: 10 });
window.RATE = (t) => (t > 0.5 && t < 1.6 ? 0.16 : 1);
let S0 = 0;
window.EACH = (s) => {
  S0 = s;
  F.put(1, 5, -1.1, -1.2, {});
  F.put(2, 6.6, 0.9, 2.1, {});
  F.put(3, 7.4, -1.3, 0.4, {});
  if (s > 0.5)
    F.once('b', () => {
      const q = F.p(5.9, -0.2, 0.15);
      F.g.events.push({ type: 'boom', id: 0, x: q[0], y: q[1], z: q[2], nade: 9, kind: 0 });
      F.g.t += 0;
      for (const i of [1, 2, 3]) F.kill(i, 'nade', 0, {}, 0, 0, { blast: true });
    });
};
window.CAM = () => F.cam([1.2 + S0 * 0.5, 0.6, 0.9], [6, -0.1, 1.1], -0.04, 1.05);
