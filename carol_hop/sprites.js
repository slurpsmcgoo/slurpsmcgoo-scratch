// Characters and hazards. Each is drawn from simple shapes around its feet, with
// a pale rim so it stays readable on the darkest backgrounds.
const TAU = Math.PI * 2;

/** parts: [colour, path(g)]. Rim first, then the fills on top of it. */
function figure(g, parts, rim, width) {
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = rim;
  g.lineWidth = width;
  for (const [, path] of parts) { g.beginPath(); path(g); g.stroke(); }
  for (const [color, path] of parts) { g.fillStyle = color; g.beginPath(); path(g); g.fill(); }
}
const blob = (x, y, rx, ry = rx, a = 0) => (g) => g.ellipse(x, y, rx, ry, a, 0, TAU);
const poly = (...p) => (g) => { for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const box = (x, y, w, h, r) => (g) => g.roundRect(x, y, w, h, r);

/** The player: a small, curly-haired, barefoot traveller. Festive on carol levels. */
export function drawTraveller(g, x, y, U, { spin, stride, air, festive }) {
  g.save();
  g.translate(x, y);
  g.scale(U, U);
  if (air) { g.translate(0, -0.5); g.rotate(spin); g.translate(0, 0.5); }
  const s = air ? 0.55 : Math.sin(stride);
  const lift = air ? 0.12 : 0;
  const bob = air ? 0 : -Math.abs(Math.cos(stride)) * 0.04;
  const cloth = festive ? '#c9263e' : '#7c3f7d';
  const parts = [
    [cloth, poly(-0.1, -0.62 + bob, -0.46 - 0.05 * s, -0.2 + bob, -0.3, -0.13 + bob, 0.08, -0.2 + bob)], // cloak
    ['#6a4630', box(-0.17, -0.3 + bob, 0.15, 0.2, 0.05)],
    ['#6a4630', box(0.03, -0.3 + bob, 0.15, 0.2, 0.05)],
    ['#e9b48a', blob(-0.08 - s * 0.17, -0.06 - lift - Math.max(0, -s) * 0.1, 0.15, 0.075)], // big bare feet
    ['#e9b48a', blob(0.14 + s * 0.17, -0.06 - lift - Math.max(0, s) * 0.1, 0.15, 0.075)],
    [festive ? '#1f8a5b' : '#d99a2b', box(-0.2, -0.62 + bob, 0.42, 0.4, 0.12)], // waistcoat
    ['#fff3dc', blob(0.2 - s * 0.08, -0.42 + bob, 0.07, 0.13, -0.7)], // sleeve
    ['#e9b48a', blob(0.29 - s * 0.1, -0.36 + bob, 0.06)],
    ['#e9b48a', poly(-0.2, -0.8 + bob, -0.35, -0.92 + bob, -0.14, -0.9 + bob)], // ear
    ['#f3c49c', blob(0.02, -0.8 + bob, 0.24, 0.22)],
    ...[[-0.2, -0.93], [-0.08, -1.02], [0.07, -1.03], [0.19, -0.95], [-0.23, -0.8]].map(([a, b]) => ['#6b3a1e', blob(a, b + bob, 0.11)]),
  ];
  if (festive) parts.push(['#e0304a', poly(-0.24, -1 + bob, 0.24, -1 + bob, 0.05, -1.25 + bob, -0.3, -1.3 + bob)], ['#fff', box(-0.28, -1.05 + bob, 0.56, 0.12, 0.06)], ['#fff', blob(-0.31, -1.29 + bob, 0.08)]);
  figure(g, parts, '#fff8e4', 0.1);
  g.fillStyle = '#2b1a12';
  g.beginPath(); g.arc(0.11, -0.81 + bob, 0.035, 0, TAU); g.arc(0.2, -0.81 + bob, 0.03, 0, TAU); g.fill();
  g.strokeStyle = '#8a4a30';
  g.lineWidth = 0.03;
  g.beginPath(); g.arc(0.14, -0.74 + bob, 0.06, 0.2, 2.4); g.stroke();
  g.restore();
}

/** The archer. draw is 0..1, how far the bow is pulled; aim is 1 for a high shot. */
export function drawArcher(g, x, y, U, { stride, draw, aim, squash }) {
  g.save();
  g.translate(x, y);
  g.scale(U * (1 + squash * 0.5), U * (1 - squash * 0.8));
  const s = Math.sin(stride);
  figure(g, [
    ['#3a2c26', box(-0.24 - s * 0.1, -0.24, 0.2, 0.24, 0.05)],
    ['#3a2c26', box(0.06 + s * 0.1, -0.24, 0.2, 0.24, 0.05)],
    ['#4d4038', box(-0.32, -0.6, 0.64, 0.42, 0.14)], // hide armour
    ['#6f8f45', blob(-0.36, -0.46, 0.15, 0.1, 0.3)], // bow arm
    ['#6f8f45', blob(0.26 + draw * 0.06, -0.48, 0.13, 0.1, -0.3)],
    ['#6f8f45', poly(0.2, -0.8, 0.52, -0.93, 0.24, -0.66)], // ear
    ['#7fa04f', blob(-0.03, -0.75, 0.3, 0.23)],
    ['#7fa04f', blob(-0.17, -0.62, 0.21, 0.13)], // heavy jaw
    ['#5b5f66', poly(-0.34, -0.84, 0.3, -0.84, 0.24, -1.02, 0.1, -1.03, 0, -1.22, -0.1, -1.03, -0.26, -1.0)], // helmet
  ], '#ffb27a', 0.09);
  g.fillStyle = '#ffe14d';
  g.beginPath(); g.ellipse(-0.18, -0.76, 0.055, 0.04, 0.4, 0, TAU); g.ellipse(-0.03, -0.76, 0.055, 0.04, -0.2, 0, TAU); g.fill();
  g.fillStyle = '#fff5d8';
  g.beginPath(); g.moveTo(-0.32, -0.6); g.lineTo(-0.3, -0.75); g.lineTo(-0.25, -0.6); g.moveTo(-0.14, -0.58); g.lineTo(-0.1, -0.73); g.lineTo(-0.06, -0.58); g.fill();
  // Bow and the burning arrow on its string.
  g.translate(-0.48, -0.46);
  g.rotate(aim * 0.55);
  g.strokeStyle = '#d9a066';
  g.lineWidth = 0.07;
  g.beginPath(); g.arc(0.3, 0, 0.42, Math.PI * 0.68, Math.PI * 1.32); g.stroke();
  g.strokeStyle = '#fff';
  g.lineWidth = 0.025;
  g.beginPath(); g.moveTo(0.075, -0.35); g.lineTo(0.08 + draw * 0.3, 0); g.lineTo(0.075, 0.35); g.stroke();
  g.restore();
  if (draw > 0.15 && !squash) drawArrow(g, x - U * (0.62 - draw * 0.14), y - U * (0.46 + aim * 0.12), U, draw * 0.7, aim * 0.55);
}

export function drawArrow(g, x, y, U, heat = 1, tilt = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(U, U);
  g.strokeStyle = '#f3dcae';
  g.lineWidth = 0.07;
  g.beginPath(); g.moveTo(-0.25, 0); g.lineTo(0.45, 0); g.stroke();
  const f = 0.85 + Math.random() * 0.3;
  for (const [c, r, l] of [['#ff5a1f', 0.2, 0.75], ['#ffb52e', 0.14, 0.5], ['#fff6c9', 0.08, 0.28]]) {
    g.fillStyle = c;
    g.beginPath(); g.arc(-0.28, 0, r * heat, Math.PI / 2, Math.PI * 1.5); g.quadraticCurveTo(-0.1, -r * heat, -0.28 + l * f * heat, 0); g.quadraticCurveTo(-0.1, r * heat, -0.28, r * heat); g.fill();
  }
  g.restore();
}

/** A spiked beam on chains. bottom is the spike tips. */
export function drawBeam(g, x0, x1, bottom, U, C) {
  const top = bottom - U * 0.95;
  g.strokeStyle = C.edge;
  g.globalAlpha = 0.6;
  g.lineWidth = Math.max(2, U * 0.07);
  g.setLineDash([U * 0.16, U * 0.1]);
  for (const cx of [x0 + U * 0.3, x1 - U * 0.3]) { g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, Math.min(-10, top - 10)); g.stroke(); }
  g.setLineDash([]);
  g.globalAlpha = 1;
  g.fillStyle = C.spike;
  g.lineJoin = 'round';
  const n = Math.max(1, Math.round((x1 - x0) / (U * 0.5)));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w;
    g.beginPath(); g.moveTo(a + 2, top + U * 0.35); g.lineTo(a + w / 2, bottom); g.lineTo(a + w - 2, top + U * 0.35); g.closePath(); g.fill();
    g.strokeStyle = C.edge; g.lineWidth = Math.max(2, U * 0.05); g.stroke();
  }
  g.fillStyle = C.mortar;
  g.strokeStyle = C.edge;
  g.beginPath(); g.roundRect(x0, top, x1 - x0, U * 0.42, U * 0.1); g.fill(); g.stroke();
}
