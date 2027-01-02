// The map maker, by somebody in a hurry.
window.PAGE = true; const css = document.createElement('style'); css.textContent = '#gate, #version, #note, #ed-say { display: none !important }'; document.head.append(css);
const { blank, packLand, pointsOf, LAND } = F.MADE, size = 26, N = pointsOf(size), land = (k) => { const l = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * LAND - size, z = j * LAND - size; l.push(k * (7 * Math.exp(-((x - 12) ** 2 + (z + 12) ** 2) / 90) + 7 * Math.exp(-((x + 12) ** 2 + (z - 12) ** 2) / 90))); } return packLand(l); };
const things = [['house', -12, -12, 0, 0, 0, 2, 0], ['tower', -19, 1, 0, 0, 0, 4, 2], ['tree', -4, -14, 0, 0, 1], ['tree', 6, -8, 0, 0, 2], ['hedge', -8, 2, 0, 0, 8, 2], ['car', 8, 12, 0, 0, 0, 5], ['crate', -2, 10, 0, 0, 2, 1, 3], ['gold', 3.5, 7.5, 0], ['boulder', 18, -2, 0, 0, 1]];
const doc = (s) => ({ ...blank(size, 0), name: 'Codhenge', twin: true, land: land(F.ease((s - 0.25) / 0.8)), things: things.slice(0, Math.max(0, Math.floor((s - 1.0) / 0.14))) });
F.K.edit({ key: 'film', doc: doc(0), at: 0 });
window.EACH = (s) => { const d = doc(s), k = d.things.length * 99 + Math.round(F.ease((s - 0.25) / 0.8) * 12); if (window.ON !== k) { window.ON = k; F.C.editor.open(d, true); } F.C.editor.tick(1 / 30); };
