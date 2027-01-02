const g = F.stage({ map: 'mall', ghost: false, rules: { mode: 'teams', cods: 12, kits: 2, hard: 0 }, need: 14, wide: 3 });
window.NOGUN = false;
const me = g.ents[0];
me.lo = F.A.cleanLoadout([2, F.A.fitted(0, 1, 1), 9, 0, 0, 3, 4, 0]);
F.C.input.w = 15;
window.EACH = (s) => {
  const m = F.me(0, 0, 0, -0.02);
  m.w = 15;
  m.prime = 90;
  let q = null;
  for (let i = 1; i < 7; i++) {
    const e = F.put(i, 7 + (i % 3) * 2.2, -4.2 + i * 1.3 + Math.sin(s * 3 + i) * 0.4, Math.PI + Math.sin(i) * 0.5, { team: 1, w: 15 });
    if (s > 0.15 + i * 0.2)
      F.once('k' + i, () => {
        F.hit(i, 0.2, 0.1);
        F.hit(i, -0.2, 0);
        F.kill(i, 'rifle', 0, { arm: 2 }, 0.1, 0.1);
      });
    if (!e.fin && !q) q = e;
  }
  if (q) {
    const yw = Math.atan2(-(q.x - me.x), -(q.z - me.z));
    window.YY = window.YY === undefined ? yw : YY + (yw - YY) * 0.45;
  }
  me.yaw = YY;
  F.C.input.yaw = YY;
  F.C.input.fire = s > 0.1 && s < 1.6;
};
