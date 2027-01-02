const g = F.stage({ map: 'caves', ghost: false, rules: { mode: 'teams', cods: 8, kits: 2, dark: 2 }, need: 7, wide: 1.2 });
window.NOGUN = false;
const me = g.ents[0];
me.lo = F.A.cleanLoadout([7, F.A.fitted(0, 0, 2), 9, F.A.fitted(0, 0, 2), 0, 3]);
me.w = 15;
F.C.input.w = 15;
window.EACH = (s) => {
  const m = F.me(0, 0, (s < 0.7 ? 0.8 - F.ease(s / 0.7) * 0.8 : 0) + Math.sin(s * 9) * 0.01, -0.05);
  m.w = 15;
  m.torch = true;
  const e = F.put(1, 3.9, 0, Math.PI + 0.1, { w: 0, team: 1 });
  e.skin = { ...F.SK.THEMES[1][1], gear: 6 };
  F.C.input.fire = s > 1.0 && s < 1.2;
  if (s > 1.06) F.once('k', () => F.kill(1, 'shotgun', 0, { arm: 7 }, 0, 0, { shot: -2, n: 9 }));
};
