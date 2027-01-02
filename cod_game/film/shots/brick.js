// Along a street, up to a wall, and one of its bricks.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 12 }, skip: 2, seed: 5 });
const [B, f0, at] = F.houses(g).flatMap((b) => F.front(g, b, 1.5).filter((f) => f.room > 9).map((f) => [b, f, F.solid(g, b, f, 1.3)])).filter((q) => q[2] !== null)[7], look = Math.atan2(-f0.n[0], -f0.n[1]), side = Math.atan2(-f0.t[0], -f0.t[1]);
window.say = JSON.stringify([B.x, B.z, f0, at]);
let T0 = 0; window.EACH = (s) => { T0 = s; };
const RED = [0.66, 0.27, 0.19], COD = [0.95, 0.62, 0.2], H = 1.32;
window.EXTRA = (list) => {
  const s = T0, loose = F.ease((s - 0.95) / 0.5), g1 = F.ease((s - 1.15) / 0.75), off = Math.max(0, s - 1.9), jig = s > 0.75 && s < 1.25 ? Math.sin(s * 70) * 0.02 : 0;
  F.K.put(list, F.by(B, f0, 0.2, at, H), [side, 0, 0], [0.1, 0.36, 1.02], [0.09, 0.05, 0.04], { plain: -0.97 }); // where it was
  const p = F.by(B, f0, 0.3 + loose * 0.75 + off * off * 0.5, at - off * off * 1.3, H + loose * 0.1 + Math.sin(off * 3) * 0.08);
  F.K.put(list, p, [side + jig + Math.sin(s * 2) * 0.1 * g1 - off * 0.35, jig, 0], [F.mix(0.34, 0.4, g1), F.mix(0.34, 0.5, g1), F.mix(0.98, 1.12, g1)], RED.map((v, i) => F.mix(v, COD[i], g1)), { plain: -2 - g1, wiggle: 0.5 * g1, speed: 11 });
};
window.CAM = () => { const k = F.ease(T0 / 1.0), walk = Math.sin(T0 * 8) * 0.03 * (1 - k); return F.look(F.by(B, f0, F.mix(6.5, 2.7, k), at - F.mix(3.2, 0.5, k), 1.45 + walk), F.by(B, f0, F.mix(0, 0.4, k), at - 0.05, F.mix(1.5, H, k)), 0, F.mix(1.1, 0.85, k)); };
