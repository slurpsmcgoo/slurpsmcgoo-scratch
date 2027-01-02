// From its gun, in infrared: whoever is warm glows.
const g = F.start({ map: 'city', ghost: false, rules: { mode: 'teams', cods: 24, dark: 1 }, skip: 2, seed: 5 });
const me = g.ents[0]; Object.assign(me, { copter: true, dead: 0, off: false, team: 0 }); F.S.call(g, me); 
const hold = () => Object.assign(me, { hp: 5, dead: 0, shield: 1 });
for (let i = 0; i < 740; i++) { hold(); F.S.step(g, { yaw: 0, pitch: 0, x: 0, z: 0 }, 1 / 60); g.events.length = 0; }
const c = g.copters[0]; c.man = true;
F.clear(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); Object.assign(me, { off: false, dead: 0, remote: false });
const P0 = F.S.copterNow(g, c), near = F.lane(g, 14, 2.5, 2500, [P0.x * 0.8, P0.z * 0.8, 16], true); F.O = { x: near[1], z: near[2], a: near[3] };
window.EACH = (s) => {
  hold(); c.man = true; window.T1 = s;
  for (let i = 1; i < 12; i++) F.put(i, 3 + (i % 4) * 2.4 + s * 2.6, -4 + (i * 0.75) + Math.sin(s * 4 + i) * 0.4, Math.sin(s * 3 + i) * 0.4, { team: 1 });
  const p = F.S.copterNow(g, c), q = F.p(4 + s * 2.6 + Math.sin(s * 2.2) * 2.5, Math.cos(s * 1.7) * -2.6, 0.6), d = [q[0] - p.x, q[1] - p.y + 1.6, q[2] - p.z], yaw = Math.atan2(-d[0], -d[2]) + Math.sin(s * 23) * 0.004, pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])) + Math.sin(s * 31) * 0.003;
  Object.assign(F.C.input, { yaw, pitch, fire: false }); me.yaw = yaw; me.pitch = pitch;
  for (let i = 1; i < 12; i++) if (s > 0.75 + i * 0.17) F.once('k' + i, () => { F.hit(i, 0.1, 0.2, 0, { shot: -1 }); F.kill(i, 'copter', 0, {}, 0, 0.2); const a = g.ents[i]; F.boom(a.x, a.y + 0.2, a.z, 0); });
};
window.EXTRA = (list, glassy) => { // its own shots, from under its chin
  const p = F.S.copterNow(g, c), yaw = me.yaw, pitch = me.pitch, f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)];
  if (window.T1 > 0.4) for (let i = 0; i < 7; i++) { const far = ((T1 * 110 + i * 5.3) % 37), from = (window.EYE ?? [p.x, p.y, p.z]).map((v, j) => v + r[j] * 1.7 * (1 - far / 37) - (j === 1 ? 1.3 * (1 - far / 37) : 0) + f[j] * (far + 4)); F.K.put(list, from, [yaw, pitch, 0], [0.26, 0.28, 3.2], [1, 1, 1], { plain: 1, flash: 1 }); }
};
window.CAM = (c) => { window.EYE = c.eye; return { fov: 0.5 }; };
