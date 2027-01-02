// What is left of somebody. Closer.
const g = F.stage({ map: 'flats', rules: { mode: 'solo', cods: 6, gold: 0, kegs: 0, pads: 0 }, need: 12, wide: 3 }); let T0 = 0;
const n = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
window.RATE = (t) => (t > 0.16 ? 0.35 : 1);
window.EACH = (s) => { T0 = s; F.put(1, 5, 0, 1.3); if (s > 0.1) F.once('k', () => { const e = g.ents[1]; F.hit(1, 0, 0); e.fin = true; Object.assign(e, { off: true, dead: 99, x: -90 }); }); };
window.EXTRA = (list) => { // one piece of it, towards us
  if (T0 < 0.14) return; const t = T0 - 0.14, p = F.p(5 - t * 0.9, 0.25 + t * 0.1, 1.0 + t * 0.9 - t * t * 0.35);
  F.K.put(list, p, [F.O.a + 1.1 + t * 1.5, 0.3 + t * 0.9, t], [0.19, 0.21, 0.42], [0.82, 0.16, 0.14], { plain: 0.2, wiggle: 0.5, speed: 9 });
  for (let i = 0; i < 42; i++) F.K.put(list, F.p(5 + t * (n(i, 1) * 2.4 - 0.5), (n(i, 2) - 0.5) * (0.5 + t * 4.4), 0.9 + t * (n(i, 3) * 2.2 - 0.3) - t * t * 0.4), [i, t * 3 + i, i * 2], [0.13, 0.15, 0.3], [0.7 + n(i, 4) * 0.2, 0.13, 0.12], { plain: 0.2, wiggle: 0.5, speed: 9, phase: i });
  window.BIT = p;
};
window.CAM = () => { const k = F.ease((T0 - 0.35) / 0.65), a = F.p(0.6, 1.4, 1.2), q = window.BIT ?? F.p(5, 0, 1), c = F.mixv(a, [q[0] + (a[0] - q[0]) * 0.3, q[1] + 0.1, q[2] + (a[2] - q[2]) * 0.3], k); return F.look(c, F.mixv(F.p(5, 0, 1.1), q, F.ease(T0 * 3)), 0.1 * k, F.mix(1.05, 0.75, k)); };
