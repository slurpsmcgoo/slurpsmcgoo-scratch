// From its gun, in infrared: whoever is warm glows.
const g = F.start({ map: 'city', ghost: false, rules: { mode: 'teams', cods: 24, dark: 1 }, skip: 2, seed: 5 });
const me = g.ents[0]; Object.assign(me, { copter: true, dead: 0, off: false, team: 0 }); F.S.call(g, me); 
const hold = () => Object.assign(me, { hp: 5, dead: 0, shield: 1 });
for (let i = 0; i < 740; i++) { hold(); F.S.step(g, { yaw: 0, pitch: 0, x: 0, z: 0 }, 1 / 60); g.events.length = 0; }
const c = g.copters[0]; c.man = true;
F.clear(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); Object.assign(me, { off: false, dead: 0, remote: false });
const P0 = F.S.copterNow(g, c), near = F.lane(g, 14, 2.5, 2500, [P0.x * 0.8, P0.z * 0.8, 16], true); F.O = { x: near[1], z: near[2], a: near[3] };
window.REAL = true;
let at = null; // from one that is still swimming to the next
const spot = (s) => { const live = g.ents.slice(1, 12).filter((e) => !e.fin && !e.dead), e = live[Math.floor(s * 2.5) % Math.max(1, live.length)], to = e ? [e.x, e.y + 0.5, e.z] : at ?? F.p(5, 0, 0.6); return at = at ? at.map((v, i) => v + (to[i] - v) * 0.3) : to; };
window.EACH = (s) => {
  hold(); c.man = true; window.T1 = s;
  for (let i = 1; i < 12; i++) F.put(i, 3 + (i % 4) * 2.4 + s * 2.6, -4 + (i * 0.75) + Math.sin(s * 4 + i) * 0.4, Math.sin(s * 3 + i) * 0.4, { team: 1 }).hp = Math.min(g.ents[i].hp, 0.7);
  const p = F.S.copterNow(g, c), q = spot(s), d = [q[0] - p.x, q[1] - p.y + 1.6, q[2] - p.z], yaw = Math.atan2(-d[0], -d[2]) + Math.sin(s * 23) * 0.004, pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])) + Math.sin(s * 31) * 0.003;
  Object.assign(F.C.input, { yaw, pitch, fire: s > 0.35 }); me.yaw = yaw; me.pitch = pitch;
};
window.NOGUN = false; window.CAM = null;
