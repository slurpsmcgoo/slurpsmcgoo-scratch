// @kill
const g = kill('roofs', { mode: 'solo', guns: 'all' }, 2, null, 10);
window.EACH = (s) => { mine(2, s, 0.06, 0.14); F.put(1, 6.5, 0.2, Math.PI + Math.sin(s * 9) * 0.3); if (s > 0.28) F.once('k', () => { const e = g.ents[1]; F.boom(e.x, e.y + 0.6, e.z, 0); F.kill(1, 'rocket', 0, {}, 0, 0, { blast: true }); }); };
