// Straight on to the DJ, over the heads of the dancers, who are not only dancing.
const g = F.start({ map: 'club', rules: { mode: 'party', cods: 12, song: 'techno' }, skip: 14, seed: 5 });
let T0 = 0; F.skins(g, 9);
window.EACH = (s) => {
  T0 = s; const t = g.t * 0.33 + 0.5, a = t; F.O = { x: 0, z: 0, a: a + Math.PI };
  for (let i = 1; i < 11; i++) { const e = g.ents[i], far = i < 7 ? 4 + (i % 3) * 1.1 : 3.4, side = ((i * 2.3) % 7) - 3.4 + Math.sin(s * 2 + i) * 0.3; if (e.fin) continue; const hop = Math.abs(Math.sin(s * 6.9 + (i % 2) * 0.4)) * 0.75; F.put(i, far, side, Math.PI * (i % 2) + Math.sin(s * 5 + i) * 0.7, { lift0: hop, w: 0, team: 0 }); e.grounded = false; }
  for (const [by, at, when] of [[1, 4, 0.5], [2, 5, 1.1], [3, 8, 1.7], [6, 9, 2.3]]) if (s > when) F.once('k' + at, () => { F.hit(at, 0.3, 0.1, by); F.kill(at, 'shot', by, {}, 0.1, 0.1); });
};
window.CAM = () => F.cam([9.6 - T0 * 0.5, 0.3, 2.9], [1.0, 0, 2.95], 0.05 * Math.sin(T0 * 2.2), 0.7);
