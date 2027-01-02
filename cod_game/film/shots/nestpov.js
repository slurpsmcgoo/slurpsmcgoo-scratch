const g = F.start({ map: 'codmandy', rules: F.L.LISTS.landing.of[0][0], skip: 43, seed: 5, ghost: false });
const t = g.tanks[1];
const me = g.ents[0];
me.boat = 0;
me.team = 1;
const o = g.ents[t.gun];
if (o) {
  o.ride = 0;
  t.gun = -1;
  o.dead = 9;
  o.off = true;
}
me.dead = 0;
F.T.mount(g, t, me);
window.NOGUN = false;
F.O = { x: me.x, z: me.z, a: 0 };
window.CAM = () => ({ fov: 0.8 });
const mine = g.ents.filter((e) => !e.team && e.id).slice(0, 14);
mine.forEach((e) => {
  e.bot = false;
  e.remote = true;
  e.boat = 0;
  e.ride = 0;
  e.tank = 0;
  e.aboard = 0;
});
window.EACH = (s) => {
  me.hp = 5;
  me.dead = 0;
  t.hp = 40;
  mine.forEach((e, k) => {
    F.put(e.id, 36 - s * 5 + (k % 4) * 4, -9 + k * 1.4 + Math.sin(s * 3 + k) * 0.3, Math.PI + 0.1, { team: 0 });
  });
  const q = mine.find((e) => !e.fin);
  if (q) {
    const yw = Math.atan2(-(q.x - me.x), -(q.z - me.z)),
      pt = Math.atan2(q.y + 0.7 - me.y - 1.5, Math.hypot(q.x - me.x, q.z - me.z));
    window.YY = window.YY === undefined ? yw - 0.1 : YY + (yw - YY) * 0.4;
    window.PP = window.PP === undefined ? pt : PP + (pt - PP) * 0.3;
  }
  F.C.input.yaw = YY;
  F.C.input.pitch = PP;
  F.C.input.fire = true;
  mine.forEach((e, k) => {
    if (s > 0.13 * k + 0.2)
      F.once('n' + k, () => {
        F.hit(e.id, 0.3, 0.1, 0);
        F.kill(e.id, 'mg', 0, {}, 0.1, 0.1);
      });
  });
};
