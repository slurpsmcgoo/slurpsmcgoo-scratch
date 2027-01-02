// @kill
const g = kill('wreck', { mode: 'solo', guns: 'all' }, 3, null, 6);
window.EACH = (s) => { mine(3, s, 0.22, 0.5); F.put(1, Math.max(2.1, 4 - s * 5), 0, Math.PI + Math.sin(s * 9) * 0.2); if (s > 0.25) F.once('k', () => F.kill(1, 'both', 0, {}, 0, 0, { shot: -2, n: 18 })); };
