// @kill
const g = kill('house', { mode: 'teams', kits: 2 }, 15, [0, F.A.fitted(1, 1, 0), 9, 0, 0, 3, 6, 0], 6);
window.EACH = (s) => { mine(15, s, 0.1, 0.8); F.put(1, 4.2, 0.1, Math.PI + 0.5 + Math.sin(s * 5) * 0.2, { team: 1 }); for (let i = 0; i < 10; i++) if (s > 0.14 + i * 0.065) F.once('h' + i, () => F.hit(1, 0.35 - (i % 6) * 0.12, 0.15 - (i % 3) * 0.1)); if (s > 0.78) F.once('k', () => F.kill(1, 'smg', 0, { arm: 0 }, 0.3, 0.1)); };
