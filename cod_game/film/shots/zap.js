const g = F.stage({ map: 'market', rules: { mode: 'solo', cods: 6 }, need: 8, wide: 1.5 });
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
  F.put(2, 1.5, 1.6, 0.4, { w: 5 });
  const e = F.put(1, 4.5, 0, Math.PI - 0.7, { heat: Math.min(1, s * 1.1) });
  if (s > 0.85)
    F.once('k', () => {
      g.events.push({ type: 'zap', id: 2 });
      F.kill(1, 'zap', 2);
    });
};
window.CAM = () => F.cam([1.2 + T0 * 0.4, -0.4, 1.1], [4.5, 0, 0.9], -0.04, 1.1);
