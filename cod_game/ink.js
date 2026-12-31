// Tattoos and badges, drawn once onto one picture that gl.js paints cod with: eight across and four down, white on nothing. The names are in skin.js
// (TATTOOS and BADGES), in the same order. Drawing only.
const TAU = Math.PI * 2, CELL = 128;
/** Every design draws in a square from -1 to 1, y down, nose of the cod to the left. */
const poly = (c, pts, fill = true) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) c.fill(); else c.stroke(); };
const ring = (c, x, y, r, w, from = 0, to = TAU) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, from, to); c.stroke(); };
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const line = (c, w, ...pts) => { c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const star = (n, out, into, turn = -Math.PI / 2, x = 0, y = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = turn + (i * Math.PI) / n, r = i % 2 ? into : out; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const curve = (c, w, x0, y0, ...bits) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); for (const b of bits) c.bezierCurveTo(...b); c.stroke(); };
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; };
const words = (c, text, y, size, font = 'Georgia,serif') => { c.save(); c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, y); c.restore(); };
const heart = (c, k, y = 0) => { c.beginPath(); c.moveTo(0, y + k); c.bezierCurveTo(-1.5 * k, y - 0.1 * k, -0.9 * k, y - 1.15 * k, 0, y - 0.45 * k); c.bezierCurveTo(0.9 * k, y - 1.15 * k, 1.5 * k, y - 0.1 * k, 0, y + k); c.fill(); };
const fish = (c, k, x, y, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.beginPath(); c.moveTo(-1, 0); c.quadraticCurveTo(-0.2, -0.75, 0.55, 0); c.quadraticCurveTo(-0.2, 0.75, -1, 0); c.fill(); poly(c, [[0.4, 0], [1, -0.45], [0.82, 0], [1, 0.45]]); cut(c, () => dot(c, -0.6, -0.1, 0.09)); c.restore(); };

const DESIGNS = [
  (c) => { ring(c, 0, -0.68, 0.17, 0.12); line(c, 0.15, [0, -0.5], [0, 0.8]); line(c, 0.13, [-0.38, -0.3], [0.38, -0.3]); ring(c, 0, 0.12, 0.7, 0.15, 0.25, Math.PI - 0.25); poly(c, [[-0.9, 0.42], [-0.72, 0.02], [-0.44, 0.38]]); poly(c, [[0.9, 0.42], [0.72, 0.02], [0.44, 0.38]]); }, // anchor
  (c) => { poly(c, star(5, 0.92, 0.38)); cut(c, () => poly(c, star(5, 0.6, 0.23))); poly(c, star(5, 0.4, 0.16)); }, // star
  (c) => { heart(c, 0.8, 0.02); cut(c, () => { c.fillRect(-1, -0.2, 2, 0.46); }); c.fillRect(-0.98, -0.14, 1.96, 0.34); cut(c, () => words(c, 'MUM', 0.04, 0.34)); }, // a heart with a scroll
  (c) => { dot(c, 0, -0.2, 0.66); c.fillRect(-0.34, 0.2, 0.68, 0.55); cut(c, () => { dot(c, -0.27, -0.14, 0.19); dot(c, 0.27, -0.14, 0.19); poly(c, [[0, 0.06], [-0.1, 0.27], [0.1, 0.27]]); for (const x of [-0.17, 0, 0.17]) c.fillRect(x - 0.025, 0.42, 0.05, 0.36); }); }, // skull
  (c) => { poly(c, [[0.25, -0.95], [-0.5, 0.12], [-0.05, 0.12], [-0.28, 0.95], [0.52, -0.22], [0.06, -0.22]]); }, // lightning
  (c) => { curve(c, 0.13, 0.05, -0.75, [0.05, 0.1, 0.1, 0.5, -0.1, 0.72], [-0.35, 0.98, -0.72, 0.7, -0.6, 0.35]); poly(c, [[-0.72, 0.45], [-0.6, 0.05], [-0.42, 0.42]]); ring(c, 0.05, -0.83, 0.1, 0.08); }, // hook
  (c) => { line(c, 0.09, [-0.4, 0], [0.62, 0]); for (let i = 0; i < 5; i++) { const x = -0.18 + i * 0.18, h = 0.46 - i * 0.07; line(c, 0.07, [x + 0.12, -h], [x, 0], [x + 0.12, h]); } poly(c, [[-0.95, 0], [-0.5, -0.36], [-0.36, 0], [-0.5, 0.36]]); poly(c, [[0.55, 0], [0.95, -0.4], [0.82, 0], [0.95, 0.4]]); cut(c, () => dot(c, -0.64, -0.08, 0.07)); }, // fishbone
  (c) => { poly(c, [[-0.95, 0], [-0.3, -0.14], [0.4, -0.14], [0.4, 0.14], [-0.3, 0.14]]); c.fillRect(0.4, -0.4, 0.13, 0.8); c.fillRect(0.53, -0.1, 0.32, 0.2); dot(c, 0.88, 0, 0.13); cut(c, () => line(c, 0.04, [-0.8, 0], [0.36, 0])); }, // dagger
  (c) => { ring(c, 0, 0, 0.88, 0.06); ring(c, 0, 0, 0.7, 0.04); poly(c, star(4, 0.8, 0.17)); cut(c, () => poly(c, [[0, 0], [0, -0.72], [0.12, -0.12]])); poly(c, star(4, 0.42, 0.13, -Math.PI / 4)); }, // compass
  (c) => { ring(c, 0, 0, 0.62, 0.13); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; line(c, 0.1, [Math.cos(a) * 0.15, Math.sin(a) * 0.15], [Math.cos(a) * 0.95, Math.sin(a) * 0.95]); } dot(c, 0, 0, 0.2); }, // ship's wheel
  (c) => { line(c, 0.13, [0, -0.6], [0, 0.95]); for (const s of [-1, 1]) { curve(c, 0.12, 0, 0, [s * 0.5, 0, s * 0.52, -0.2, s * 0.5, -0.6]); poly(c, [[s * 0.5, -0.92], [s * 0.36, -0.55], [s * 0.64, -0.55]]); } poly(c, [[0, -0.98], [-0.17, -0.5], [0.17, -0.5]]); }, // trident
  (c) => { for (let i = 0; i < 3; i++) curve(c, 0.15 - i * 0.02, -0.95, -0.4 + i * 0.42, [-0.6, -0.95 + i * 0.42, -0.35, 0.1 + i * 0.42, 0, -0.35 + i * 0.42], [0.3, -0.8 + i * 0.42, 0.6, 0.1 + i * 0.42, 0.95, -0.45 + i * 0.42]); }, // waves
  (c) => { c.beginPath(); c.moveTo(-0.95, 0.1); c.bezierCurveTo(-0.5, -0.9, 0.1, -0.7, 0.2, -0.1); c.bezierCurveTo(0.5, -0.6, 0.85, -0.5, 0.95, -0.7); c.bezierCurveTo(0.8, 0.1, 0.5, 0.15, 0.2, 0.2); c.bezierCurveTo(0.1, 0.8, -0.5, 0.9, -0.7, 0.55); c.bezierCurveTo(-0.3, 0.6, -0.2, 0.2, -0.45, 0.1); c.bezierCurveTo(-0.65, 0, -0.8, 0.15, -0.95, 0.1); c.fill(); cut(c, () => curve(c, 0.07, -0.6, -0.05, [-0.3, -0.45, 0, -0.35, 0.05, 0.05])); }, // tribal
  (c) => { for (const s of [1, 0.72, 0.44]) ring(c, 0, 0, s * 0.9, 0.045); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; line(c, 0.045, [0, 0], [Math.cos(a) * 0.96, Math.sin(a) * 0.96]); } dot(c, 0.4, 0.38, 0.12); line(c, 0.03, [0.28, 0.24], [0.52, 0.52]); line(c, 0.03, [0.52, 0.24], [0.28, 0.52]); }, // web
  (c) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.1 + i * 0.09; c.lineWidth = 0.09; c.beginPath(); c.arc(Math.cos(a) * r * 0.45, -0.25 + Math.sin(a) * r * 0.45, 0.13 + i * 0.055, a, a + 3.4); c.stroke(); } curve(c, 0.09, 0, 0.32, [0.05, 0.6, -0.05, 0.75, 0, 0.98]); poly(c, [[0.02, 0.6], [0.4, 0.42], [0.55, 0.66], [0.25, 0.76]]); poly(c, [[-0.02, 0.76], [-0.4, 0.6], [-0.5, 0.82], [-0.2, 0.92]]); }, // rose
  (c) => { poly(c, [[-0.85, 0.5], [-0.95, -0.4], [-0.45, 0.02], [0, -0.7], [0.45, 0.02], [0.95, -0.4], [0.85, 0.5]]); c.fillRect(-0.85, 0.58, 1.7, 0.18); for (const [x, y] of [[-0.95, -0.5], [0, -0.82], [0.95, -0.5]]) dot(c, x * 0.95, y, 0.1); }, // crown
  (c) => { dot(c, 0, 0, 0.9); cut(c, () => dot(c, 0, 0, 0.46)); words(c, '8', 0.05, 0.75, 'Arial,sans-serif'); }, // eight ball
  (c) => { dot(c, -0.1, 0, 0.8); cut(c, () => dot(c, 0.25, -0.12, 0.68)); poly(c, star(5, 0.27, 0.11, -Math.PI / 2, 0.42, -0.3)); poly(c, star(5, 0.17, 0.07, -Math.PI / 2, 0.62, 0.28)); }, // moon and stars
  (c) => { for (let i = 0; i < 4; i++) line(c, 0.11, [-0.66 + i * 0.3, -0.62], [-0.72 + i * 0.3, 0.62]); line(c, 0.11, [-0.92, 0.42], [0.5, -0.46]); line(c, 0.11, [0.74, -0.62], [0.68, 0.62]); }, // tally
  (c) => { const w = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 1, 2, 3, 1, 2, 1, 3]; let x = -0.9; w.forEach((k, i) => { if (i % 2 === 0) c.fillRect(x, -0.65, k * 0.048, 1.05); x += k * 0.048; }); words(c, '1 COD 99', 0.62, 0.3, 'monospace'); }, // barcode
  (c) => { ring(c, 0, 0, 0.82, 0.12); dot(c, -0.28, -0.22, 0.12); dot(c, 0.28, -0.22, 0.12); ring(c, 0, 0.02, 0.46, 0.11, 0.35, Math.PI - 0.35); }, // smile
  (c) => { fish(c, 0.52, -0.1, -0.42, 0.35); fish(c, 0.52, 0.1, 0.42, Math.PI + 0.35); }, // two fish, going round
  (c) => { words(c, 'COD', -0.18, 0.86); line(c, 0.07, [-0.85, 0.36], [0.85, 0.36]); words(c, 'FOR LIFE', 0.62, 0.36); }, // cod for life
  (c) => { curve(c, 0.17, 0.8, 0.75, [0.1, 1.05, 0.2, 0.35, 0.45, 0.2], [0.8, -0.05, 0.6, -0.5, 0.05, -0.2], [-0.6, 0.15, -0.75, -0.2, -0.45, -0.55]); poly(c, [[-0.62, -0.42], [-0.62, -0.75], [-0.2, -0.95], [-0.15, -0.6], [-0.4, -0.38]]); line(c, 0.04, [-0.2, -0.85], [0.08, -0.95]); }, // sea snake
];
/** Badges, for the arm of whoever is on a side: each a shape cut out of a solid patch. */
const SHAPES = [
  (c) => poly(c, star(5, 0.62, 0.25)),
  (c) => { for (const y of [-0.28, 0.12]) poly(c, [[-0.55, y + 0.3], [0, y - 0.12], [0.55, y + 0.3], [0.55, y + 0.52], [0, y + 0.1], [-0.55, y + 0.52]]); },
  (c) => poly(c, [[0, -0.62], [0.45, 0], [0, 0.62], [-0.45, 0]]),
  (c) => { dot(c, 0, 0, 0.55); },
  (c) => { for (const x of [-0.36, 0, 0.36]) c.fillRect(x - 0.11, -0.5, 0.22, 1); },
  (c) => poly(c, [[0, -0.55], [0.58, 0.45], [-0.58, 0.45]]),
  (c) => fish(c, 0.6, 0, 0),
];
export function inkSheet() {
  const s = document.createElement('canvas'), c = s.getContext('2d');
  s.width = CELL * 8; s.height = CELL * 4;
  c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
  const at = (i, f) => { c.save(); c.beginPath(); c.rect((i % 8) * CELL, Math.floor(i / 8) * CELL, CELL, CELL); c.clip(); c.translate((i % 8 + 0.5) * CELL, (Math.floor(i / 8) + 0.5) * CELL); c.scale(CELL * 0.46, CELL * 0.46); f(c); c.restore(); };
  DESIGNS.forEach((f, i) => at(i + 1, f));
  SHAPES.forEach((f, i) => at(DESIGNS.length + 1 + i, (k) => { k.beginPath(); k.roundRect(-0.94, -0.94, 1.88, 1.88, 0.3); k.fill(); cut(k, () => f(k)); }));
  return s;
}
/** One design by itself, to put on a button. */
export function inkPicture(i, colour) {
  const s = document.createElement('canvas'), c = s.getContext('2d');
  s.width = s.height = 72; c.fillStyle = c.strokeStyle = colour; c.lineCap = c.lineJoin = 'round';
  c.translate(36, 36); c.scale(32, 32);
  DESIGNS[i - 1]?.(c);
  return s.toDataURL();
}
