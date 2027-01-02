const g = F.stage({ map: 'flats', rules: { mode: 'solo', cods: 6, arms: 0, nades: 0 }, need: 12 });
window.RATE = (t) => (t > 0.5 && t < 1.6 ? 0.2 : 1);
let S0 = 0;
window.EACH = (s, i) => {
  S0 = s;
  const e = F.put(1, 5, -3.6 + Math.min(2.0, s * 3.6), -Math.PI / 2, { w: 0, team: 0 });
  e.skin = { ...F.SK.THEMES[2][1], blade: 6, gear: 10 };
  F.put(2, 5, 0.7, Math.PI / 2 - 0.2, { team: 1 });
  if (s > 0.4) F.once('s', () => F.g.events.push({ type: 'slap', id: 1, blade: 6 }));
  if (s > 0.5) F.once('k', () => F.kill(2, 'slap', 1, { blade: 6 }, 0.0, 0.05, { shot: -1 }));
};
window.CAM = () => F.cam([1.2 + S0 * 0.35, 0.6, 1.0], [5, -0.3, 1.05], 0.05, 1.0);
