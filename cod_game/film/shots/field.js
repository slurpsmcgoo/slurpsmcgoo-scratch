// Down a long scope, over the corncod. Nothing there. Then some of it moves.
const g = F.stage({ map: 'corn', rules: { mode: 'teams', cods: 8, kits: 2 }, need: 30, wide: 2 });
let T0 = 0;
const moved = (s) => F.ease((s - 1.35) / 0.9), SHOT = 3.0;
window.EACH = (s) => {
  T0 = s;
  const e = F.put(1, 27, 2.1 - moved(s) * 1.5, Math.PI / 2 + 0.2, { team: 1, w: 15, low: 0.15, lift0: 0.8 + 0.85 * F.ease((s - 1.5) / 0.5) }); e.lo = F.A.cleanLoadout([17, F.A.fitted(1, 2, 0), 9, 0, 0, 3]);
  F.put(2, -2, -6, 0);
  if (s > SHOT) F.once('k', () => F.kill(1, 'sniper', 2, { arm: 18 }, 0.25, 0.1, { shot: -4 }));
};
window.CAM = () => {
  const s = T0, seen = F.ease((s - 1.75) / 0.8), kick = s > SHOT ? Math.max(0, 1 - (s - SHOT) * 2.6) ** 2 : 0, side = F.mix(-1.2 + s * 0.35, 0.62, seen) + Math.sin(s * 1.9) * 0.05;
  return F.cam([0, 0, 5.2], [27, side, 2.0 + Math.sin(s * 2.6) * 0.05 + kick * 0.9], 0, 0.17);
};
