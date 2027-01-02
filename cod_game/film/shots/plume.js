// Smoke. Closer. No: cod.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 3, seed: 5 });
const [, x, z] = F.lane(g, 24, 4, 2500, null, true), a = F.lane(g, 24, 4, 2500, null, true)[3]; F.O = { x, z, a }; let T0 = 0;
const n = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
window.EACH = (s) => { T0 = s; };
const near = () => F.ease((T0 - 0.25) / 0.75);
window.EXTRA = (list) => {
  const c = F.p(20, 0), k = near();
  for (let i = 0; i < 260; i++) { const up = ((n(i, 1) + T0 * 0.05) % 1), r = 0.8 + up * 4.2, q = n(i, 2) * 6.28 + T0 * 0.3, out = Math.sqrt(n(i, 3)) * r, big = 0.5 + up * 0.9, shade = 0.16 + up * 0.3 + n(i, 4) * 0.1; F.K.put(list, [c[0] + Math.cos(q) * out + up * up * 4, c[1] + up * 17, c[2] + Math.sin(q) * out], [q + T0, n(i, 5) * 2 - 1, n(i, 6) * 3], [big * 0.8, big * 0.9, big * 1.7], [shade, shade, shade * 1.05], { plain: 1 - k * 0.95, wiggle: 0.3, phase: i, speed: 4 }); }
};
window.CAM = () => { const k = near(); return F.cam([F.mix(-4, 15.2, k), 0.3 * k, F.mix(1.6, 6.6, k)], [20, 0, F.mix(8, 7, k)], 0.1 * k, F.mix(1.1, 0.8, k)); };
