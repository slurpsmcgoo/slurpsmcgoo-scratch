// One arena after another, the camera never stopping.
const ids = ['harbour', 'city', 'trawler', 'farm', 'house', 'quarry', 'market', 'atlantis', 'fort', 'church'];
window.EACH = (s) => { const n = Math.min(ids.length - 1, Math.floor(s / 0.2857 + 1e-6)); if (window.ON !== n) { window.ON = n; F.start({ map: ids[n], rules: { mode: 'solo', cods: 10 }, skip: 1, seed: 5 }); } window.T0 = s; };
window.CAM = () => { const r = Math.min(36, F.g.map.size * 0.95), a = 0.6 + T0 * 0.35; return F.look([Math.sin(a) * r, r * 0.5 + 2, Math.cos(a) * r], [0, 1, 0], 0.03, 1.0); };
