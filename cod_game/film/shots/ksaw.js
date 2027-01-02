// @kill
// A codsaw, all the way through.
const g = kill('cannery', { mode: 'solo', guns: 'all' }, 9, null, 5);
window.EACH = (s) => { const m = mine(9, s, 0, 1.3, 0.05); Object.assign(m, { fuel: 90 }); const e = F.put(1, Math.max(1.75, 3.2 - s * 5), Math.sin(s * 40) * 0.03 * (s > 0.25), Math.PI / 2 + 0.25 + Math.sin(s * 13) * 0.08, {}); for (let i = 0; i < 6; i++) if (s > 0.25 + i * 0.09) F.once('h' + i, () => F.hit(1, 0.25 - i * 0.08, 0.15 - (i % 3) * 0.12, 0, { shot: -4, n: 3 })); if (s > 0.82) F.once('k', () => F.kill(1, 'saw', 0, {}, 0, 0, { shot: -4 })); };
