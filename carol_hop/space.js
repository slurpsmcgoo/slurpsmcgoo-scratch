// The Dies Irae level: a rocket crossing the gravity wells of several planets.
// Three parts of the music each drive something you can see:
//   rhythm   → gravity   (note length sets hop length, see core.js)
//   pitch    → altitude  (the constellation, and how high each comet flies)
//   loudness → the star  (it swells and reddens as the choir grows)
const TAU = Math.PI * 2;

// Keyed by hop length in beats.
const WELL = {
  2: { name: '½ g', hint: 'long, high hops', surface: '#59617a', cap: '#dfe6f5', planet: ['#aab3c8', '#7f89a3'], size: 1.1, spike: '#c9d6f2', pull: 0.55 },
  1: { name: '1 g', hint: 'normal hops', surface: '#174a63', cap: '#4fd1c5', planet: ['#2f8fb8', '#3fae8c'], size: 1.7, spike: '#4fe0ff', pull: 1 },
  0.5: { name: '2 g', hint: 'short, low hops', surface: '#5a2a1c', cap: '#ff9d4d', planet: ['#d07a3f', '#a8502c'], size: 3, spike: '#ffb35c', pull: 1.9 },
};
export const wellLook = (hop) => WELL[hop];
export const SPACE_COLORS = { ground: '#0a0c1c', beat: '#0000', bar: '#0000', cap: '#4fd1c5', brick: '#3b4a6b', mortar: '#28334f', spike: '#4fe0ff', shade: '#0b2a4a', edge: '#ffffff' };

/** Loudness 0..1 at a beat, easing into each new section. */
export function loudness(marks, beat) {
  const i = Math.max(0, marks.findLastIndex((m) => m.at <= beat));
  const now = Number(marks[i].name);
  const was = i ? Number(marks[i - 1].name) : now;
  return (was + (now - was) * Math.min(1, Math.max(0, beat - marks[i].at) / 4)) / 10;
}

export function drawSpace(g, { W, H, U, x, beat, left, ground, loud, pulse, level, notes, V }) {
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, '#05060f');
  sky.addColorStop(1, `rgb(${Math.round(24 + loud * 70)},${Math.round(20 - loud * 4)},${Math.round(58 - loud * 20)})`);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // The star.
  const sx = W * 0.8, sy = H * 0.2;
  const r = Math.min(W, H) * (0.04 + 0.17 * loud) * (1 + pulse * 0.08 * loud);
  const halo = g.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 3.4);
  halo.addColorStop(0, `rgba(255,${Math.round(210 - 150 * loud)},${Math.round(140 - 120 * loud)},${0.35 + 0.4 * loud})`);
  halo.addColorStop(1, 'rgba(255,60,20,0)');
  g.fillStyle = halo;
  g.fillRect(sx - r * 3.4, sy - r * 3.4, r * 6.8, r * 6.8);
  g.fillStyle = `rgb(255,${Math.round(225 - 135 * loud)},${Math.round(160 - 125 * loud)})`;
  g.beginPath();
  for (let i = 0; i < 48; i++) { // a ragged, flaring edge once it gets loud
    const a = (i / 48) * TAU;
    const flare = 1 + loud * loud * (0.12 * Math.sin(i * 2.4 + beat) + 0.14 * pulse * (i % 3 === 0));
    g.lineTo(sx + Math.cos(a) * r * flare, sy + Math.sin(a) * r * flare);
  }
  g.fill();

  // One planet per well, sized by its gravity.
  for (const w of level.wells) {
    const look = WELL[w.hop];
    const px = left + ((w.at + w.len / 2) * V - x) * U * 0.42;
    const pr = look.size * U;
    if (px < -pr * 2 || px > W + pr * 2) continue;
    const py = ground - U * 1.9 - pr * 0.35;
    g.save();
    g.globalAlpha = 0.85;
    g.beginPath(); g.arc(px, py, pr, 0, TAU); g.clip();
    g.fillStyle = look.planet[0];
    g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    g.fillStyle = look.planet[1];
    if (w.hop === 0.5) for (let k = -3; k < 4; k += 2) g.fillRect(px - pr, py + k * pr * 0.24, pr * 2, pr * 0.2);
    else for (const [a, b, c] of [[-0.4, -0.3, 0.34], [0.35, 0.1, 0.42], [-0.15, 0.55, 0.28], [0.3, -0.6, 0.2]]) { g.beginPath(); g.arc(px + a * pr, py + b * pr, c * pr, 0, TAU); g.fill(); }
    g.fillStyle = '#05060faa';
    g.beginPath(); g.arc(px, py, pr * 1.6, 0, TAU); g.arc(px + pr * 0.45, py - pr * 0.4, pr * 1.15, 0, TAU, true); g.fill();
    g.restore();
    if (w.hop === 0.5) { g.strokeStyle = '#ffd9a8aa'; g.lineWidth = U * 0.12; g.beginPath(); g.ellipse(px, py, pr * 1.55, pr * 0.3, -0.18, -0.35, Math.PI + 0.35); g.stroke(); }
  }

  // The tune as a constellation: height is pitch, and each star lights as it is sung.
  const PX = (n) => left + (n.at * V - x) * U;
  const PY = (n) => H * 0.46 - (Math.max(0, Math.min(34, n.midi - 58)) / 34) * H * 0.36;
  g.lineWidth = 1.5;
  let prev = null;
  for (const n of notes) {
    const a = PX(n);
    if (a < -U * 9) continue;
    if (prev) { g.strokeStyle = n.at <= beat ? '#ffe9a8bb' : '#9fb4ff44'; g.beginPath(); g.moveTo(PX(prev), PY(prev)); g.lineTo(a, PY(n)); g.stroke(); }
    const age = beat - n.at;
    g.fillStyle = age >= 0 ? '#ffe9a8' : '#9fb4ff';
    g.beginPath(); g.arc(a, PY(n), U * (0.07 + (age >= 0 ? 0.13 * Math.max(0, 1 - age * 1.5) : 0)), 0, TAU); g.fill();
    prev = n;
    if (a > W + U * 9) break;
  }
}

/** Surface of each world, and the bent grid of space beneath it. */
export function drawWells(g, { W, H, U, SX, ground, level, V, x, left }) {
  for (const w of level.wells) {
    const a = Math.max(-5, SX((w.at - 0.5) * V)), b = Math.min(W + 5, SX((w.at + w.len - 0.5) * V));
    if (b <= a) continue;
    g.fillStyle = WELL[w.hop].surface;
    g.fillRect(a, ground, b - a + 1, H);
  }
  const pullAt = (wx) => {
    const beat = wx / V + 0.5;
    let p = WELL[level.wells[0].hop].pull;
    for (const w of level.wells) p += (WELL[w.hop].pull - p) * Math.max(0, Math.min(1, (beat - w.at + 0.6) / 1.2));
    return p;
  };
  g.strokeStyle = '#ffffff3a';
  g.lineWidth = 1.5;
  const pulls = [];
  for (let sx = 0; sx <= W + 14; sx += 14) pulls.push(pullAt(x + (sx - left) / U));
  for (let row = 1; row < 9; row++) {
    g.beginPath();
    pulls.forEach((p, i) => g.lineTo(i * 14, ground + row * row * 0.09 * U * p + row * 0.2 * U * p));
    g.stroke();
  }
  for (const w of level.wells) {
    const a = Math.max(-5, SX((w.at - 0.5) * V)), b = Math.min(W + 5, SX((w.at + w.len - 0.5) * V));
    if (b <= a) continue;
    g.fillStyle = WELL[w.hop].cap;
    g.fillRect(a, ground - 2, b - a + 1, U * 0.15);
    const edge = SX((w.at - 0.5) * V);
    if (edge < -U * 5 || edge > W || w.at === 0) continue;
    g.strokeStyle = WELL[w.hop].cap;
    g.globalAlpha = 0.7;
    g.lineWidth = 3;
    g.setLineDash([U * 0.2, U * 0.2]);
    g.beginPath(); g.moveTo(edge, ground); g.lineTo(edge, ground - U * 5.2); g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    g.textAlign = 'left';
    g.fillStyle = WELL[w.hop].cap;
    g.font = `900 ${U * 0.62}px Nunito, system-ui, sans-serif`;
    g.fillText(WELL[w.hop].name, edge + U * 0.2, ground - U * 4.75);
    g.font = `700 ${Math.max(13, U * 0.32)}px Nunito, system-ui, sans-serif`;
    g.fillText(WELL[w.hop].hint, edge + U * 0.2, ground - U * 4.3);
  }
}

/** The path the next hop will take, so a new gravity is never a surprise. */
export function drawArc(g, light, SX, SY, V, height, U, alpha) {
  g.fillStyle = WELL[light.hop].cap;
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    g.globalAlpha = alpha;
    g.beginPath(); g.arc(SX((light.beat + light.hop * t) * V), SY(4 * height * t * (1 - t) + 0.4), U * 0.055, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

export function drawRocket(g, x, y, U, { vy, burn, beat }) {
  g.save();
  g.translate(x, y - U * 0.44);
  g.scale(U, U);
  g.rotate(Math.max(-0.6, Math.min(0.6, -vy * 0.075)));
  const f = 0.8 + Math.random() * 0.4;
  for (const [c, w, l] of [['#ff5a1f', 0.17, 0.35 + burn * 0.75], ['#ffd24a', 0.1, 0.22 + burn * 0.45]]) {
    g.fillStyle = c;
    g.beginPath(); g.moveTo(-0.42, -w); g.lineTo(-0.42 - l * f, 0); g.lineTo(-0.42, w); g.fill();
  }
  const hull = () => { g.beginPath(); g.moveTo(-0.44, -0.24); g.quadraticCurveTo(0.2, -0.36, 0.62, 0); g.quadraticCurveTo(0.2, 0.36, -0.44, 0.24); g.closePath(); };
  const fins = () => { g.beginPath(); g.moveTo(-0.1, -0.24); g.lineTo(-0.52, -0.46); g.lineTo(-0.42, -0.1); g.lineTo(-0.42, 0.1); g.lineTo(-0.52, 0.46); g.lineTo(-0.1, 0.24); g.closePath(); };
  g.lineJoin = 'round';
  g.strokeStyle = '#0a0c1c';
  g.lineWidth = 0.12;
  fins(); g.stroke(); hull(); g.stroke();
  g.fillStyle = '#e23b4e'; fins(); g.fill();
  g.fillStyle = '#f5f2ea'; hull(); g.fill();
  g.save(); hull(); g.clip(); g.fillStyle = '#e23b4e'; g.fillRect(0.34, -0.4, 0.4, 0.8); g.fillStyle = '#0002'; g.fillRect(-0.5, 0.1, 1.2, 0.3); g.restore();
  // The traveller at the window.
  g.fillStyle = '#2c4a7c'; g.beginPath(); g.arc(0.08, -0.02, 0.19, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(0.08, -0.02, 0.16, 0, TAU); g.clip();
  g.fillStyle = '#6b3a1e'; for (const [a, b] of [[-0.04, -0.1], [0.06, -0.14], [0.16, -0.1]]) { g.beginPath(); g.arc(a, b, 0.08, 0, TAU); g.fill(); }
  g.fillStyle = '#f3c49c'; g.beginPath(); g.arc(0.08, 0.04, 0.12, 0, TAU); g.fill();
  g.fillStyle = '#2b1a12'; g.beginPath(); g.arc(0.1, 0.01, 0.02, 0, TAU); g.arc(0.17, 0.01, 0.02, 0, TAU); g.fill();
  g.restore();
  g.restore();
}

export function drawComet(g, x, y, U, high) {
  const c = high ? '#ff6b8b' : '#ffcf5a';
  const tail = g.createLinearGradient(x, y, x + U * 2.4, y);
  tail.addColorStop(0, c);
  tail.addColorStop(1, '#ffffff00');
  g.fillStyle = tail;
  g.beginPath(); g.moveTo(x, y - U * 0.27); g.lineTo(x + U * 2.4, y - U * 0.05); g.lineTo(x + U * 2.4, y + U * 0.05); g.lineTo(x, y + U * 0.27); g.fill();
  g.fillStyle = c;
  g.beginPath(); g.arc(x, y, U * 0.29, 0, TAU); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(x - U * 0.05, y, U * 0.16, 0, TAU); g.fill();
}

/** A drift of rubble: stay below it. */
export function drawRubble(g, x0, x1, bottom, U) {
  g.lineJoin = 'round';
  g.strokeStyle = '#ffb0a0';
  g.lineWidth = Math.max(2, U * 0.06);
  const w = x1 - x0;
  for (const [a, b, r] of [[0.14, 1.1, 0.36], [0.5, 1.25, 0.42], [0.84, 1.05, 0.38], [0.3, 0.42, 0.4], [0.7, 0.42, 0.42]]) {
    g.fillStyle = b < 1 ? '#6d5a68' : '#524556';
    g.beginPath();
    for (let i = 0; i < 7; i++) { const t = (i / 7) * TAU + a * 9; const k = r * (i % 2 ? 0.86 : 1) * U; g.lineTo(x0 + a * w + Math.cos(t) * k, bottom - b * U + Math.sin(t) * k); }
    g.closePath(); g.fill(); g.stroke();
  }
}

/** A blow of the bass drum, running through the ground. */
export function drawShock(g, x, y, U, pulse) {
  g.lineWidth = Math.max(2, U * 0.09);
  for (let i = 1; i < 4; i++) {
    g.strokeStyle = ['#fff', '#ffd24a', '#ff6a2a'][i - 1];
    g.beginPath(); g.arc(x, y, U * 0.17 * i * (1 + pulse * 0.2), Math.PI, 0); g.stroke();
  }
}

/** A checkpoint. */
export function drawBeacon(g, x, ground, U, reached) {
  g.strokeStyle = g.fillStyle = reached ? '#ffe9a8' : '#ffffff99';
  g.lineWidth = Math.max(2, U * 0.06);
  g.beginPath(); g.moveTo(x, ground); g.lineTo(x, ground - U * 3); g.stroke();
  g.beginPath(); g.moveTo(x, ground - U * 3); g.lineTo(x + U * 0.8, ground - U * 2.7); g.lineTo(x, ground - U * 2.4); g.fill();
}

/** Finish: a way out. */
export function drawPortal(g, x, y, U, beat) {
  for (let i = 5; i > 0; i--) {
    g.strokeStyle = ['#fff', '#ffe9a8', '#4fd1c5', '#7a8cff', '#b06bff'][i - 1];
    g.lineWidth = U * 0.14;
    g.beginPath(); g.ellipse(x, y - U * 2, U * 0.24 * i, U * 0.42 * i, 0, beat + i, beat + i + 5); g.stroke();
  }
}
