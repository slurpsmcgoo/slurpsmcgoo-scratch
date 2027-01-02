// The other end of that: under a copter that is really up there, and really firing.
const g = F.start({ map: 'city', ghost: false, rules: { mode: 'teams', cods: 14, dark: 1 }, skip: 2, seed: 5 }); window.REAL = true; let T0 = 0;
const e = g.ents[12]; Object.assign(e, { copter: true, dead: 0, off: false, team: 0 }); F.S.call(g, e);
for (let i = 0; i < 740; i++) { Object.assign(e, { hp: 5, dead: 0, shield: 1 }); F.S.step(g, { yaw: 0, pitch: 0, x: 0, z: 0 }, 1 / 60); g.events.length = 0; }
const c = g.copters[0]; F.clear(g, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); F.skins(g, 5);
// a street it can see into, and we look up it, towards the copter
const P = F.S.copterNow(g, c); let most = -99, seen = 0;
for (let n = 0; n < 40; n++) { F.srand(n + 1); const L = F.lane(g, 14, 2.5, 200, [P.x * 0.6, P.z * 0.6, 26], true); for (const flip of [0, Math.PI]) {
  const a = L[3] + flip, at = (f, h) => [L[1] - Math.sin(a) * f, F.M.groundAt(g.map, L[1], L[2]) + h, L[2] - Math.cos(a) * f], d = [P.x - L[1], P.z - L[2]], far = Math.hypot(...d), on = (-Math.sin(a) * d[0] - Math.cos(a) * d[1]) / far;
  const clear = [[-1, 1], [5, 1], [9, 1]].filter(([f, h]) => { const q = at(f, h), w = [P.x - q[0], P.y - q[1], P.z - q[2]], l = Math.hypot(...w); return F.S.rayWorld(g.map, ...q, ...w.map((v) => v / l), l) > l - 1.5; }).length, room = F.S.rayWorld(g.map, ...at(-1, 1), -Math.sin(a), 0, -Math.cos(a), 30);
  const score = clear * 2 + on + Math.min(room, 16) * 0.2; if (score > most) { most = score; seen = clear; F.O = { x: L[1], z: L[2], a }; } } }
window.EACH = (s) => {
  T0 = s; e.hp = 5; e.dead = 0; e.off = false; e.bot = false; e.remote = true; e.shield = 1; c.hp = 99; c.man = true; c.trigger = true;
  const live = []; for (let i = 1; i < 11; i++) { const q = F.put(i, 4.5 + (i % 5) * 2 - s * 2.4, -3 + i * 0.6, Math.PI + Math.sin(s * 6 + i) * 0.3, { team: 1 }); if (s < 0.05) q.hp = 0.7; if (!q.fin) live.push(q); }
  const p = F.S.copterNow(g, c), q = live[Math.floor(s * 7) % Math.max(1, live.length)] ?? e, to = [q.x - p.x + Math.sin(s * 31) * 0.5, q.y + 0.6 - p.y, q.z - p.z + Math.cos(s * 27) * 0.5];
  e.yaw = Math.atan2(-to[0], -to[2]); e.pitch = Math.atan2(to[1], Math.hypot(to[0], to[2]));
};
window.CAM = () => F.cam([-1 - T0 * 0.5, 0.8, 0.9], [7, 0, 2.6], 0.05 + Math.sin(T0 * 37) * 0.008, 1.2);
