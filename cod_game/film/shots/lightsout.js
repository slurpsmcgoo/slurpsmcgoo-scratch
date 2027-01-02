// Nothing to see. Something runs. A light goes on, and there it is, much too close.
const g = F.stage({ map: 'caves', ghost: false, rules: { mode: 'teams', cods: 8, kits: 2, dark: 2 }, need: 11, wide: 1.2 });
window.NOGUN = false;
const me = g.ents[0], ON = 1.55, SHOT = 2.7;
window.EACH = (s) => {
  const m = F.me(0, 0, (s < ON ? Math.sin(s * 1.7) * 0.22 : Math.sin(ON * 1.7) * 0.22 * (1 - F.ease((s - ON) / 0.35))) + Math.sin(s * 9) * 0.008, -0.05);
  me.lo = F.A.cleanLoadout([7, F.A.fitted(0, 0, s < ON ? 0 : 2), 9, 0, 0, 3]); m.w = 15; F.C.input.w = 15; m.torch = s >= ON;
  const far = s < ON ? 10.5 - s * 1.2 : 8.6 - (s - ON) * 5.0, e = F.put(1, Math.max(2.6, far), Math.sin(s * 7) * 0.25, Math.PI + Math.sin(s * 9) * 0.12, { w: 0, team: 1 }); e.skin = { ...F.SK.THEMES[1][1], gear: 6 };
  F.C.input.fire = s > SHOT - 0.05 && s < SHOT + 0.15;
  if (s > SHOT) F.once('k', () => F.kill(1, 'shotgun', 0, { arm: 7 }, 0, 0, { shot: -2, n: 9 }));
};
