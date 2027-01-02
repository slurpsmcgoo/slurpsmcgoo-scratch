// A plate, and somebody who was all in one piece.
const g = F.stage({ map: 'market', rules: { mode: 'solo', cods: 6, gold: 0 }, need: 8, wide: 1.5 }); F.skins(g, 77);
let T0 = 0; window.RATE = (t) => (t > 0.25 ? 0.4 : 1);
window.EACH = (s) => { T0 = s; F.put(1, 4, 0, Math.PI / 2 + 0.15); F.put(2, 7.5, 2.2, 0.4, { w: 4 }); if (s > 0.25) F.once('k', () => { F.g.blamed = 0; F.kill(1, 'plate', 2, {}, 0.05, 0.05, { shot: -3 }); }); };
window.EXTRA = (list) => { const k = (T0 - 0.25) * (T0 > 0.25 ? 9 : 26), p = F.p(4 - k * 0.55, -k * 0.9, 0.85); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + T0 * 22; F.K.put(list, [p[0] + Math.cos(a) * 0.17, p[1], p[2] + Math.sin(a) * 0.17], [-a, 0, Math.PI / 2], [0.07, 0.2, 0.34], i % 2 ? [0.95, 0.95, 0.98] : [0.45, 0.65, 0.95], { plain: 0.8 }); } };
window.CAM = () => F.cam([1.5 + T0 * 0.3, -0.5, 1.0], [4, 0, 0.9], 0.06, 1.0);
