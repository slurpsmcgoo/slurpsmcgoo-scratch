const g = F.stage({ map: 'bracken', rules: { mode: 'teams', cods: 8, kits: 2 }, need: 14 });
window.EACH = (s) => {
  const e = F.put(1, 3, 0, Math.PI + 0.25 + Math.sin(s * 0.7) * 0.05, { low: 1, w: 15, team: 1 });
  e.lo = F.A.cleanLoadout([17, F.A.fitted(0, 2, 0), 9, 0, 0, 3]);
};
window.CAM = () => {
  const k = F.K.clock % 100;
  return F.cam([1.0, 0.5, 0.55], [3, 0, 0.5], 0.03, 0.95);
};
