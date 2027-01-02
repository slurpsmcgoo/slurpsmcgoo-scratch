// @kill
// A plate on its edge, and somebody who was facing it.
const g = kill('market', { mode: 'solo', guns: 'all' }, 4, null, 7);
window.RATE = (t) => (t > 0.3 ? 0.35 : 1);
window.EACH = (s) => { const m = mine(4, s, 9, 9, 0); Object.assign(m, { plates: 9, deep: true }); F.C.input.deep = true; F.C.input.fire = false; if (s > 0.1) F.once('f', () => { m.cool = 0; F.C.input.fire = true; }); if (s < 0.1) F.put(1, 2.7, 0, Math.PI + 0.12).hp = 3; }; // after that it is between the plate and the cod
