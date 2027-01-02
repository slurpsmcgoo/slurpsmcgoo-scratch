// Two lumps of C-Cod, stuck to a wall, and then no wall.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 1, seed: 5 });
F.clear(g, [1, 2, 3]); F.skins(g, 8);
const [B, f0, at] = F.houses(g).flatMap((b) => F.front(g, b, 1.5).filter((f) => f.room > 9).map((f) => [b, f, F.solid(g, b, f, 1.5)])).find((q) => q[2] !== null), look = Math.atan2(-f0.n[0], -f0.n[1]);
window.say = JSON.stringify([B.x, B.z, f0, at]);
let T0 = 0; window.RATE = (t) => (t > 0.55 && t < 1.3 ? 0.45 : 1);
window.EACH = (s) => {
  T0 = s;
  F.stand(1, ...F.by(B, f0, -1.6, at - 0.8, 0.1), look + Math.sin(s * 3) * 0.3); F.stand(2, ...F.by(B, f0, -1.9, at + 1.2, 0.1), look + Math.sin(s * 4) * 0.4);
  if (s > 0.55) F.once('b', () => { for (const q of [-1.1, 1.1]) { F.boom(...F.by(B, f0, 0, at + q, 1.5), 2); F.boom(...F.by(B, f0, 0, at + q, 0.5), 1); } F.boom(...F.by(B, f0, 0, at, 2.2), 2); for (const i of [1, 2]) F.kill(i, 'charge', 3, {}, 0, 0, { blast: true }); });
};
window.EXTRA = (list) => { if (T0 < 0.55) for (const q of [-0.9, 0.9]) F.P.charge(list, F.by(B, f0, 0.42, at + q, 1.4), look + Math.PI, T0, 2.2); };
window.CAM = () => F.look(F.by(B, f0, 6.2, at + 2.8 - T0, 1.9), F.by(B, f0, 0, at, 1.6), 0.03, 1.0);
