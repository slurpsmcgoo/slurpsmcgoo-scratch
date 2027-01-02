// Smoke. Closer. No: cod. It is the smoke that stands over any wreck in the game.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 3, seed: 5 });
const [, x, z, a] = F.lane(g, 24, 4, 2500, null, true); F.O = { x, z, a }; let T0 = 0;
window.EACH = (s) => { T0 = s; F.once('b', () => { const c = F.p(20, 0); F.K.burn(c[0], c[2], 1); F.K.plumes[0].t = F.K.clock - 14; }); };
window.CAM = () => { const k = F.ease((T0 - 0.25) / 0.75); return F.cam([F.mix(-4, 14.5, k), 0.3 * k, F.mix(1.6, 6.6, k)], [20, 0, F.mix(8, 7, k)], 0.1 * k, F.mix(1.1, 0.8, k)); };
