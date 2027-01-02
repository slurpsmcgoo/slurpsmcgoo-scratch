// @kill
const g = kill('fort', { mode: 'solo', guns: 'all', cods: 10 }, 6, null, 11);
window.EACH = (s) => { const m = mine(6, s, 0, 1.5); const y = F.O.a + 0.3 - s * 0.75; F.C.input.yaw = y; m.yaw = y; for (let i = 1; i < 6; i++) { F.put(i, 5.2 + (i % 2), -2.1 + i * 0.85, Math.PI + Math.sin(s * 6 + i) * 0.4); for (const d of [0.08, 0.04]) if (s > 0.1 + i * 0.1 - d) F.once(`h${i}${d}`, () => { F.hit(i, 0.3, 0.1); F.hit(i, -0.2, 0); }); if (s > 0.1 + i * 0.1) F.once('k' + i, () => F.kill(i, 'mini', 0, {}, 0.1, 0.1)); } };
