const g = F.stage({ map: 'fort', rules: { mode: 'teams', cods: 12 }, need: 16 });
const t = g.tanks.find((q) => q.kind === 'tank') ?? g.tanks.find((q) => q.kind === 'track');
console.log(t);
window.KD = g.tanks.map((q) => q.kind + q.side).join();
if (!t) throw new Error('kinds ' + KD);
g.ents[9].off = false;
t.by = 9;
t.wait = 0;
t.hp = 40;
let S0 = 0;
window.EACH = (s) => {
  S0 = s;
  const q = F.p(17 - s * 9, 0, 0);
  F.put(9, 17 - s * 9, 0, Math.PI, { tank: t.i + 1, team: 0, hull: F.O.a + Math.PI });
  Object.assign(t, { x: q[0], y: q[1], z: q[2], hull: F.O.a + Math.PI, v: 9, by: 9 });
  for (let i = 1; i < 5; i++) {
    F.put(i, 3.5 + i * 1.9, i % 2 ? -0.5 : 0.6, i * 1.3, { team: 1 });
    if (17 - s * 9 - 2.6 < 3.5 + i * 1.9) F.once('c' + i, () => F.kill(i, 'squash', 9, {}, 0, 0, { shot: -1 }));
  }
};
window.CAM = () => F.cam([1.2, -2.4, 0.55], [9 - S0 * 2, 0, 1.3], 0.04, 1.15);
