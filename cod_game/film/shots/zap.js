// @kill
// The microwave, from behind it. It takes a moment. Then: done.
const g = kill('market', { mode: 'solo', guns: 'all' }, 5, null, 7); const POP = 1.12; g.ents[1].skin = { ...F.SK.THEMES[3][1], gear: 18 };
window.EACH = (s) => { mine(5, s, 0.05, POP, 0.012); const e = F.put(1, 2.9, 0, Math.PI - 0.5 + Math.sin(s * 34) * 0.05 * s, { heat: Math.min(1, s / POP) }); if (s < POP && Math.floor(s * 12) !== window.ZN) { window.ZN = Math.floor(s * 12); g.events.push({ type: 'zap', id: 0, to: 1, heat: e.heat }); } if (s > POP) F.once('k', () => F.kill(1, 'zap', 0)); };
window.CAM = () => ({ fov: 0.85 });
