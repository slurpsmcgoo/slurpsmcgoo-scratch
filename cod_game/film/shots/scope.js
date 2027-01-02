const g = F.stage({ map: 'canyon', rules: { mode: 'teams', cods: 8, kits: 2 }, need: 30, wide: 1 });
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
  const e = F.put(1, 26, 0, 1.4 + Math.sin(s * 3) * 0.15, { team: 1 });
  e.skin = { ...F.SK.THEMES[5][1], gear: 7 };
  if (s > 0.55) F.once('k', () => F.kill(1, 'sniper', 2, { arm: 19, head: true }, 0.5, 0.1, { eye: 1, shot: -5 }));
};
F.put(2, -2, -5, 0);
window.CAM = () =>
  F.cam([0, 0, 1.2], [26 + Math.sin(T0 * 1.3) * 0.1, 0.1 + Math.sin(T0 * 2.1) * 0.12, 0.95 + (T0 > 0.56 ? 0.5 * Math.max(0, 1 - (T0 - 0.56) * 2.5) : 0)], 0, 0.15);
