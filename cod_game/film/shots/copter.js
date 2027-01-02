const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 24 }, skip: 12, seed: 5 });
const e = g.ents[3];
e.copter = true;
e.dead = 0;
F.S.call(g, e);
F.run(g, 9);
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
  window.info = JSON.stringify([g.copters.length, g.copters[0] && F.S.copterNow(g)]);
};
window.CAM = () => {
  const c = F.S.copterNow(g);
  if (!c) return;
  const a = Math.atan2(c.x, c.z) + 0.35;
  return F.look([c.x + Math.sin(a) * 9, c.y - 2.5, c.z + Math.cos(a) * 9], [c.x * 0.9, c.y - 1, c.z * 0.9], 0.06, 1.1);
};
