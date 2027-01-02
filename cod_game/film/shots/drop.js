const g = F.start({ map: 'morue', rules: F.L.LISTS.drop.of[0][0], skip: 3, seed: 5 });
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
  window.info = JSON.stringify(
    g.ents
      .filter((e) => e.chute && !e.dead)
      .slice(0, 4)
      .map((e) => [Math.round(e.x), Math.round(e.y), Math.round(e.z)]),
  );
};
window.CAM = () => {
  const q = g.ents.filter((e) => e.chute && !e.dead && e.y > 12);
  const e = (window.TT ??= q[3] ?? g.ents[1]);
  return F.look([e.x + 7, e.y + 1.5, e.z + 6], [e.x, e.y + 1.6, e.z], 0.05, 1.2);
};
