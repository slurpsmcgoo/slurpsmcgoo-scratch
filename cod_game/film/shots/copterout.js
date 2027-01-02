// The codcopter at night over Cod City, its gun going.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 24, dark: 1 }, skip: 4, seed: 5 });
const e = g.ents[3]; Object.assign(e, { copter: true, dead: 0, off: false }); F.S.call(g, e); F.run(g, 9);
const c = g.copters[0]; let T0 = 0, aim = [0, 0];
window.EACH = (s) => {
  T0 = s; e.dead = 0; e.hp = 5; e.bot = false; e.remote = true; c.man = true; c.trigger = true;
  const p = F.S.copterNow(g, c), to = [p.x * 0.2 - p.x + Math.sin(s * 2) * 5, -p.y, p.z * 0.2 - p.z + s * 5];
  e.yaw = Math.atan2(-to[0], -to[2]); e.pitch = Math.atan2(to[1], Math.hypot(to[0], to[2]));
};
window.CAM = () => { const p = F.S.copterNow(g, c), a = Math.atan2(p.x, p.z) + 1.25; return F.look([p.x + Math.sin(a) * 10, p.y + 1.6 - T0, p.z + Math.cos(a) * 10], [p.x * 0.86, p.y - 2.2, p.z * 0.86], 0.06, 1.2); };
