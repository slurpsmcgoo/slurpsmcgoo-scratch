// A bouncing codty, and somebody out for a walk.
const g = F.stage({ map: 'highlands', rules: { mode: 'teams', cods: 6, kits: 2 }, need: 9, wide: 2 }); F.skins(g, 21);
let T0 = 0; window.RATE = (t) => (t > 0.42 && t < 0.8 ? 0.45 : 1);
window.EACH = (s) => { T0 = s; F.put(1, 4, -1.5 + Math.min(1.5, s * 3.6), -Math.PI / 2 + Math.sin(s * 11) * 0.15); if (s > 0.72) F.once('k', () => { const q = F.p(3.8, 0.1, 1.1); g.events.push({ type: 'boom', id: 2, x: q[0], y: q[1], z: q[2], nade: 9, kind: 5 }); F.kill(1, 'codty', 2, {}, 0, 0, { blast: true }); }); };
window.EXTRA = (list) => { if (T0 < 0.72) { const q = F.p(3.8, 0.1, 0.02), h = Math.max(0, T0 - 0.42) / 0.3; F.P.drawMine(list, { kind: 5, x: q[0], y: q[1] + Math.sin(Math.min(1, h) * 1.57) * 1.15, z: q[2], yaw: 1 }, { hop: h > 0 ? Math.min(1, h) : 0, time: T0 }); } };
window.CAM = () => F.cam([0.9 + T0 * 0.3, 0.7, 0.55], [4, 0, 0.95], 0.05, 1.05);
