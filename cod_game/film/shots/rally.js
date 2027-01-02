const g = F.start({ map: 'codmarsh', rules: F.L.LISTS.rally.of[0][0], skip: 24, seed: 5 });
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
  window.TT ??= [...g.tanks]
    .filter((t) => t.by >= 0)
    .sort(
      (a, b) =>
        Math.min(...g.tanks.filter((q) => q !== a).map((q) => Math.hypot(q.x - a.x, q.z - a.z))) -
        Math.min(...g.tanks.filter((q) => q !== b).map((q) => Math.hypot(q.x - b.x, q.z - b.z))),
    )[0];
};
window.CAM = () => {
  const t = TT,
    f = [-Math.sin(t.hull), -Math.cos(t.hull)];
  window.CP ??= t.hull;
  CP += Math.atan2(Math.sin(t.hull - CP), Math.cos(t.hull - CP)) * 0.12;
  const q = [-Math.sin(CP), -Math.cos(CP)];
  return F.look([t.x + q[0] * 5.5 + q[1] * 1.6, t.y + 1.0, t.z + q[1] * 5.5 - q[0] * 1.6], [t.x, t.y + 1.3, t.z], Math.sin(T0 * 3) * 0.05, 1.25);
};
