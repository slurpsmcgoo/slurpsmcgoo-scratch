// A rocket makes a second window next to the first one. There was somebody at the first one.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 1, seed: 5 });
F.clear(g, [1, 2]); F.skins(g, 12);
const B = F.FALL.storeysOf(g.map).filter((s) => s.ground).sort((a, b) => b.above.length - a.above.length)[3], face = Math.sign(-B.z) || 1;
const win = g.map.boxes.filter((b) => b.glass && Math.abs(b.x - B.x) < B.w - 1.5 && Math.abs(b.z - (B.z + face * B.d)) < 0.6 && (b.under ?? 0) > 3 && (b.under ?? 0) < 6.4).sort((p, q) => Math.abs(p.x - B.x) - Math.abs(q.x - B.x))[0];
window.say = JSON.stringify([B.x, B.z, B.w, B.d, win && [win.x, win.z, win.w, win.under, win.h]]);
const X = win?.x ?? B.x, low = Math.floor((win?.under ?? 4) / 3.3) * 3.3, z = B.z + face * B.d, hit = [X - 0.1, (win?.under ?? 4.2) + 0.9, z];
let T0 = 0; window.RATE = (t) => (t > 0.6 && t < 1.3 ? 0.5 : 1);
window.EACH = (s) => {
  T0 = s; F.stand(1, X + 1.95 + Math.sin(s * 3) * 0.15, low + 0.75, z - face * 0.7, (face > 0 ? Math.PI : 0) + Math.sin(s * 2) * 0.35, { w: 8 }).skin = { ...F.SK.THEMES[4][1], gear: 7 };
  if (s > 0.6) F.once('b', () => { F.boom(...hit, 1); F.boom(hit[0], hit[1] + 0.5, z, 1); F.boom(hit[0] + 0.5, hit[1] - 0.5, z, 1); F.kill(1, 'rocket', 2, {}, 0.1, 0.1, { blast: true }); });
};
window.EXTRA = (list, glassy) => { const left = 0.6 - T0; if (left > 0) { const u = [0.12, 0.12, -face], p = hit.map((v, i) => v - u[i] * left * 38); F.K.put(list, p, [Math.atan2(-u[0], -u[2]), 0.12, T0 * 9], [0.34, 0.4, 1.3], [1, 0.42, 0.32]); for (let j = 1; j < 9; j++) F.K.put(list, p.map((v, i) => v - u[i] * j * 0.9), [j, T0 * 3, j], [0.2 + j * 0.05, 0.2 + j * 0.05, 0.5 + j * 0.08], [0.85, 0.83, 0.78], { plain: -1 }); } };
window.CAM = () => F.look([X + 3.2 - T0 * 0.6, low + 1.9, z + face * 5.6], [X + 0.9, low + 1.8, z], -0.03, 0.9);
