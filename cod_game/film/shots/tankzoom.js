// A tank. Closer.
const g = F.start({ map: 'farm', rules: F.L.LISTS.big.of[0][0], skip: 5, seed: 5 });
const t = g.tanks.find((q) => q.kind === 'tank') ?? g.tanks[0]; let T0 = 0; window.say = JSON.stringify([t.kind, t.x, t.z]);
window.EACH = (s) => { T0 = s; };
window.CAM = () => { const k = F.ease((T0 - 0.25) / 0.75), a = t.hull + 0.75 + Math.PI, r = F.mix(10, 4.2, k), R = [Math.cos(a), -Math.sin(a)]; return F.look([t.x + Math.sin(a) * r, t.y + F.mix(3, 2.6, k), t.z + Math.cos(a) * r], [t.x + R[0] * k * 1.1, t.y + F.mix(1.2, 2.3, k), t.z + R[1] * k * 1.1], -0.08 * k, F.mix(1, 0.5, k)); };
