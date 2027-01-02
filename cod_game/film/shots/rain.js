// The other end of that.
const g = F.stage({ map: 'city', rules: { mode: 'teams', cods: 14, dark: 1 }, need: 16, wide: 3, sky: true });
let T0 = 0; const from = F.p(34, 9, 46, true);
window.EACH = (s) => {
  T0 = s;
  for (let i = 1; i < 11; i++) { F.put(i, 4.5 + (i % 5) * 2 - s * 2.4, -3 + i * 0.6, Math.PI + Math.sin(s * 6 + i) * 0.3, { team: i % 2 }); if (s > 0.15 + i * 0.13) F.once('k' + i, () => { F.hit(i, 0.2, 0.2, 12); F.kill(i, 'copter', 12, {}, 0, 0.2); const e = g.ents[i]; if (i % 2) F.boom(e.x + 0.6, e.y + 0.1, e.z, 0); }); }
};
window.EXTRA = (list, glassy) => {
  for (let i = 0; i < 34; i++) { const n = (k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }, to = F.p(3 + n(1) * 11, -4 + n(2) * 8), d = to.map((v, j) => v - from[j]), l = Math.hypot(...d), u = d.map((v) => v / l), far = ((T0 + n(4) * 0.6) * 100) % 60; if (far < l - 2) F.tracer(list, glassy, from.map((v, j) => v + u[j] * far), u, 5, 0.1); }
};
window.CAM = () => F.cam([-1 - T0 * 0.5, 0.8, 0.9], [7, 0, 2.6], 0.05 + Math.sin(T0 * 37) * 0.008, 1.2);
