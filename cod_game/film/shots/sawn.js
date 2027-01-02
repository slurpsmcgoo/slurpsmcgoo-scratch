// Through a wall, with a codsaw, to somebody who thought that it was a wall.
const g = F.start({ map: 'city', ghost: false, rules: { mode: 'teams', cods: 12, guns: 'all' }, skip: 1, seed: 5 });
F.clear(g, [1]); window.NOGUN = false; F.skins(g, 3);
const [B, f0, at] = F.houses(g).flatMap((b) => F.front(g, b, 1.5).filter((f) => f.room > 5).map((f) => [b, f, F.solid(g, b, f, 1.2)])).find((q) => q[2] !== null), look = Math.atan2(-f0.n[0], -f0.n[1]), me = g.ents[0];
window.EACH = (s) => {
  const at0 = F.by(B, f0, 1.35 - s * 0.25, at, 0), yaw = look + Math.PI + Math.sin(s * 5) * 0.28, pitch = -0.08 + Math.sin(s * 3.3) * 0.22;
  Object.assign(me, { off: false, dead: 0, hp: 5, remote: false, x: at0[0], px: at0[0], z: at0[2], y: F.M.groundAt(g.map, at0[0], at0[2]), w: 9, saw: 99, fuel: 99, vx: 0, vz: 0, yaw, pitch }); me.pz = me.z; me.py = me.y;
  Object.assign(F.C.input, { yaw, pitch, w: 9, fire: true });
  F.stand(1, ...F.by(B, f0, -1.5, at, 0.1), look + Math.PI + Math.PI);
  for (let i = 0; i < 14; i++) if (s > 0.06 + i * 0.09) F.once('c' + i, () => { const q = i * 1.3, p = F.by(B, f0, 0.02, at + Math.cos(q) * 0.45, me.y + 1.2 + Math.sin(q) * 0.45); g.events.push({ type: 'chip', id: 0, x: p[0], y: p[1], z: p[2], k: 0.4 }); if (i > 4) F.S.blow(g, ...p, false, 0.42); window.BUMP = true; });
  if (s > 1.05) F.once('k', () => { F.hit(1, 0.3, 0.2, 0, { shot: -4 }); F.kill(1, 'saw', 0, {}, 0.1, 0.1, { shot: -4 }); });
};
