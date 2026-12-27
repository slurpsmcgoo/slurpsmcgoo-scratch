// Colours and backdrop of the Mountain King level: green hills at the start,
// dusk and pine woods, ash, and at last the king's own burning mountain.
const TAU = Math.PI * 2;

const SNOW = { ground: '#b9d9f2', beat: '#a3c8e6', bar: '#86b3d8', cap: '#f4faff', brick: '#a9623f', mortar: '#8a4b2f', spike: '#2fd4ff', shade: '#0a6fa8', edge: '#ffffff' };

// One colour per stage of the journey, blended between.
const AT = [0, 0.3, 0.62, 1];
const JOURNEY = {
  skyTop: ['#58b4ea', '#5d5a96', '#2b2036', '#0a0406'],
  skyLow: ['#fdf0b8', '#f3a062', '#7a3b33', '#9a200a'],
  far: ['#9fd08a', '#857a8c', '#41303d', '#1f0e11'],
  near: ['#4f9a48', '#42603f', '#261f27', '#0e0607'],
  ground: ['#8a5a34', '#6b4a38', '#3a2b30', '#1a1013'],
  beat: ['#7b4e2c', '#5d3f2f', '#2f2328', '#3d120a'],
  bar: ['#6b4124', '#4e3427', '#241a1f', '#7a1f0a'],
  cap: ['#6cc24a', '#8a9a4e', '#6b5c5c', '#40302f'],
  brick: ['#b99468', '#94735c', '#55434a', '#33211f'],
  mortar: ['#8d6b47', '#6b5243', '#382b31', '#7a1f0a'],
  spike: ['#c2416b', '#a34058', '#6a4a5a', '#2a1114'],
  shade: ['#862548', '#6f263c', '#432c3a', '#120607'],
  edge: ['#ffffff', '#ffe9cf', '#ffb070', '#ff6a2a'],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const TABLE = Object.entries(JOURNEY).map(([k, v]) => [k, v.map(rgb)]);

export function palette(song, t) {
  if (!song.journey) return SNOW;
  const i = t < AT[1] ? 0 : t < AT[2] ? 1 : 2;
  const f = Math.max(0, Math.min(1, (t - AT[i]) / (AT[i + 1] - AT[i])));
  const out = {};
  for (const [k, v] of TABLE) out[k] = `rgb(${v[i].map((a, c) => Math.round(a + (v[i + 1][c] - a) * f)).join()})`;
  return out;
}

const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/** Everything behind the ground. t is progress 0..1, pulse the beat 0..1. */
export function drawJourney(g, { W, H, U, x, ground, t, pulse, total, colors }) {
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, colors.skyTop);
  sky.addColorStop(1, colors.skyLow);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  const sun = 1 - ramp(t, 0.3, 0.5);
  if (sun > 0) {
    const sy = H * 0.2 + t * H * 0.9;
    const r = Math.min(W, H) * 0.1;
    g.fillStyle = '#fff6c4';
    g.globalAlpha = 0.25 * sun;
    g.beginPath(); g.arc(W * 0.72, sy, r * 1.6, 0, TAU); g.fill();
    g.globalAlpha = sun;
    g.beginPath(); g.arc(W * 0.72, sy, r, 0, TAU); g.fill();
    g.globalAlpha = 1;
  }

  const rise = ramp(t, 0.38, 0.95);
  if (rise > 0) king(g, W * 0.66, ground, Math.min(W * 0.62, H * 0.62) * (0.35 + 0.65 * rise), rise, t, pulse);

  // Hills sharpen into crags as the land turns.
  const crag = ramp(t, 0.4, 0.85);
  ridge(g, W, H, U, x * U * 0.08, ground, 2.6, colors.far, crag);
  const off = x * U * 0.22;
  const top = ridge(g, W, H, U, off, ground, 1.5, colors.near, crag * 0.6);
  const gap = U * 1.7;
  for (let i = Math.floor(off / gap) - 1; i * gap - off < W + U; i++) {
    const sx = i * gap - off + ((((i * 37) % 11) + 11) % 11) * U * 0.06;
    const s = U * (0.75 + ((((i * 53) % 7) + 7) % 7) * 0.09);
    // Each tree's kind depends on where it stands, so none change on screen.
    tree(g, sx, top(sx) + 4, s, (i * gap - W * 0.5) / (total * U * 0.22), colors.near);
  }
}

function ridge(g, W, H, U, off, ground, height, color, crag) {
  const saw = (v) => Math.abs((((v % 2) + 2) % 2) - 1);
  const top = (sx) => {
    const v = (sx + off) / U;
    const soft = 0.55 + 0.3 * Math.sin(v / 3.1) + 0.15 * Math.sin(v / 1.3);
    const sharp = 0.25 + 0.75 * saw(v / 2.3) * (0.6 + 0.4 * saw(v / 5.7)) + 0.18 * saw(v / 0.7);
    return ground - height * U * (soft + (sharp - soft) * crag);
  };
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, H);
  for (let sx = 0; sx <= W + 8; sx += 8) g.lineTo(sx, top(sx));
  g.lineTo(W + 8, H);
  g.fill();
  return top;
}

function tree(g, x, y, s, where, color) {
  g.fillStyle = g.strokeStyle = color;
  if (where < 0.3) {
    g.fillRect(x - s * 0.07, y - s * 0.7, s * 0.14, s * 0.7);
    g.beginPath();
    for (const [dx, dy, r] of [[0, 1.15, 0.45], [-0.32, 0.85, 0.33], [0.32, 0.85, 0.33]]) { g.moveTo(x + dx * s + r * s, y - dy * s); g.arc(x + dx * s, y - dy * s, r * s, 0, TAU); }
    g.fill();
  } else if (where < 0.58) {
    g.beginPath();
    for (const [w, a, b] of [[0.55, 0, 0.9], [0.42, 0.5, 1.35], [0.28, 1, 1.8]]) { g.moveTo(x - s * w, y - s * a); g.lineTo(x, y - s * b); g.lineTo(x + s * w, y - s * a); }
    g.fill();
  } else {
    g.lineCap = 'round';
    for (const [w, pts] of [[0.13, [0, 0, 0.04, 0.8]], [0.08, [0.04, 0.75, -0.25, 1.35]], [0.08, [0.04, 0.7, 0.35, 1.2]], [0.05, [-0.1, 1.05, -0.42, 1.12]], [0.05, [0.2, 0.96, 0.22, 1.42]]]) {
      g.lineWidth = s * w;
      g.beginPath(); g.moveTo(x + pts[0] * s, y - pts[1] * s); g.lineTo(x + pts[2] * s, y - pts[3] * s); g.stroke();
    }
  }
}

/** The mountain: a crowned stone head that wakes up as the music builds. */
function king(g, x, y, h, rise, t, pulse) {
  const glow = g.createRadialGradient(x, y - h, 0, x, y - h, h * 1.1);
  const heat = (0.25 + 0.55 * rise) * (0.8 + 0.2 * pulse);
  glow.addColorStop(0, `rgba(255,96,24,${heat})`);
  glow.addColorStop(1, 'rgba(255,60,10,0)');
  g.fillStyle = glow;
  g.fillRect(x - h * 1.2, y - h * 2.2, h * 2.4, h * 2.2);

  g.globalAlpha = Math.min(1, rise * 4);
  g.fillStyle = '#1b0f16';
  g.beginPath();
  // Shoulders, then a crown of five peaks.
  [[-1.15, 0], [-0.62, 0.42], [-0.44, 0.6], [-0.42, 1.02], [-0.27, 0.82], [-0.2, 1.12], [-0.08, 0.86], [0, 1.24], [0.08, 0.86], [0.2, 1.12], [0.27, 0.82], [0.42, 1.02], [0.44, 0.6], [0.62, 0.42], [1.15, 0]]
    .forEach(([a, b]) => g.lineTo(x + a * h, y - b * h));
  g.fill();

  const lava = ramp(t, 0.55, 0.9);
  if (lava > 0) {
    g.strokeStyle = `rgba(255,${90 + 50 * pulse},24,${lava})`;
    g.lineWidth = Math.max(1.5, h * 0.014);
    g.lineJoin = 'round';
    for (const line of [[-0.27, 0.8, -0.33, 0.6, -0.52, 0.42, -0.6, 0.1], [0.27, 0.8, 0.34, 0.58, 0.5, 0.4, 0.66, 0.1], [0, 0.34, -0.07, 0.2, 0.05, 0.08, 0, 0]]) {
      g.beginPath();
      for (let i = 0; i < line.length; i += 2) g.lineTo(x + line[i] * h, y - line[i + 1] * h);
      g.stroke();
    }
  }
  const wake = ramp(t, 0.68, 0.8);
  if (wake > 0) {
    g.fillStyle = pulse > 0.5 ? '#fff0b0' : '#ffb52e';
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + d * h * 0.08, y - h * 0.6);
      g.lineTo(x + d * h * 0.29, y - h * (0.6 + 0.1 * wake));
      g.lineTo(x + d * h * 0.24, y - h * (0.6 - 0.05 * wake));
      g.fill();
    }
    g.beginPath(); // a jagged grin
    for (let i = 0; i <= 8; i++) g.lineTo(x + (i / 8 - 0.5) * h * 0.46, y - h * (0.42 + (i % 2 ? -0.02 : 0.02) * wake + Math.abs(i / 8 - 0.5) * 0.12));
    for (let i = 8; i >= 0; i--) g.lineTo(x + (i / 8 - 0.5) * h * 0.46, y - h * (0.42 - (i % 2 ? 0.02 : 0.07) * wake + Math.abs(i / 8 - 0.5) * 0.12));
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Darkness closing in from the edges, over everything but the text. */
export function drawGloom(g, W, H, t) {
  const a = ramp(t, 0.35, 1) * 0.6;
  if (a <= 0) return;
  const v = g.createRadialGradient(W * 0.45, H * 0.6, Math.min(W, H) * 0.45, W * 0.45, H * 0.6, Math.max(W, H) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}

/** Finish: the gate into the hall. */
export function drawGate(g, x, y, U, pulse) {
  g.fillStyle = '#120a0c';
  g.strokeStyle = '#ff6a2a';
  g.lineWidth = Math.max(2, U * 0.06);
  g.beginPath(); g.moveTo(x - 1.6 * U, y); g.lineTo(x - 1.5 * U, y - 3.4 * U); g.lineTo(x - 0.8 * U, y - 4 * U); g.lineTo(x, y - 4.8 * U); g.lineTo(x + 0.8 * U, y - 4 * U); g.lineTo(x + 1.5 * U, y - 3.4 * U); g.lineTo(x + 1.6 * U, y); g.fill(); g.stroke();
  g.fillStyle = pulse > 0.4 ? '#ffd36a' : '#ff9a2e';
  g.beginPath(); g.moveTo(x - 0.9 * U, y); g.lineTo(x - 0.9 * U, y - 2 * U); g.arc(x, y - 2 * U, 0.9 * U, Math.PI, 0); g.lineTo(x + 0.9 * U, y); g.fill();
}
