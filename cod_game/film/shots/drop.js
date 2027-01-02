// The Night Drop, at night: parachutes, searchlights feeling about for them, and tracers coming up.
const g = F.start({ map: 'morue', rules: { ...F.L.LISTS.drop.of[0][0], dark: 1 }, skip: 3, seed: 5 });
F.skins(g, 7);
let T0 = 0;
window.EACH = (s) => { T0 = s; };
const from = [[-42, 34], [40, -34], [2, 62], [14, 20], [-20, -12]];
window.EXTRA = (list, glassy) => {
  const e = window.TT; if (!e) return;
  for (const q of g.ents.filter((o) => o.chute && !o.dead).sort((p, o) => Math.hypot(p.x - e.x, p.z - e.z, p.y - e.y) - Math.hypot(o.x - e.x, o.z - e.z, o.y - e.y)).slice(0, 3)) F.K.streaks.push({ t: F.K.clock, far: 0.01, from: [q.x + 1, q.y + 1, q.z + 1.5], d: [0, 1, 0] }); // caught in the light
  for (let i = 0; i < 46; i++) { // tracers, coming up at whoever hangs there
    const [x, z] = from[i % 5], n = (k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }, o = [x, g.map.height?.(x, z) ?? 0, z], to = [e.x + (n(1) - 0.5) * 16, e.y + 3 + (n(2) - 0.5) * 12, e.z + (n(3) - 0.5) * 16], d = to.map((v, j) => v - o[j]), l = Math.hypot(...d), u = d.map((v) => v / l), far = ((T0 + n(4) * 2) * 85) % 170;
    if (far > 6) F.tracer(list, glassy, o.map((v, j) => v + u[j] * far), u, 5, 0.1);
  }
  from.forEach(([x, z], i) => { // and the searchlights that look for them
    const o = [x, 1, z], to = [e.x + Math.sin(T0 * 1.1 + i * 2) * 11, e.y + 2, e.z - 6 + Math.cos(T0 * 0.9 + i * 2.4) * 9], d = to.map((v, j) => v - o[j]), l = Math.hypot(...d), u = d.map((v) => v / l), far = 48;
    F.K.put(glassy, o.map((v, j) => v + u[j] * far), [Math.atan2(-u[0], -u[2]), Math.asin(u[1]), 0], [2.4, 2.4, far * 2.1], [0.27, 0.3, 0.38], { plain: 1, flash: 0.15 });
  });
};
window.CAM = () => {
  const q = g.ents.filter((e) => e.chute && !e.dead && e.y > 12), e = (window.TT ??= q[3] ?? g.ents[1]);
  return F.look([e.x + 4.6 - T0 * 0.8, e.y + 2.9, e.z + 4.6], [e.x - 0.6, e.y + 0.4, e.z - 0.6], 0.05, 1.2);
};
