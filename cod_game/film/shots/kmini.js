// @kill
const g = kill('fort', { mode: 'solo', guns: 'all', cods: 12 }, 6, null, 11); window.REAL = true;
window.EACH = (s) => { const m = mine(6, s, 0, 1.9); m.hp = 5; const y = F.O.a + 0.5 - s * 0.55; F.C.input.yaw = y; F.C.input.pitch = -0.02; m.yaw = y; for (let i = 1; i < 10; i++) { const e = F.put(i, 5.2 + (i % 2), -3.6 + i * 0.72, Math.PI + Math.sin(s * 6 + i) * 0.4); if (s < 0.05) e.hp = 1.2; } };
