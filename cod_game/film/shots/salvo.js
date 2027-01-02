const g = F.stage({ map: 'farm', rules: { mode: 'teams', cods: 24 }, need: 26, wide: 6 });
const c = F.p(15, 0, 0);
let T0 = 0;
window.EACH = (t) => {
  T0 = t;
  for (let i = 1; i < 14; i++) {
    const e = g.ents[i];
    if (!e.fin && e.hp <= 0) e.fin = true;
    F.put(i, 12 + ((i * 5) % 9) - t * 2.2, -6 + i * 0.95, Math.PI + Math.sin(i) * 0.4, { team: i % 2, hp: e.hp > 0 && e.hp < 5 ? e.hp : 5 });
  }
  F.once('s', () => {
    g.salvo = { by: 20, from: g.t - 3.4, seed: 77, next: 0, x: c[0], y: c[1], z: c[2] };
  });
};
window.CAM = () => F.cam([-6, 2.5, 2.2], [14, 0, 2.4], Math.sin(T0 * 40) * 0.008, 1.15);
