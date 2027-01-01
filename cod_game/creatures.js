// How each kind of zombie is put together, all of it from cod. Drawing only; zombies.js has what they
// are like and sim.js what they do. pose: { x, y, z, yaw } of the middle of its body.
import { put } from './gl.js';
import { BOSS, CRAB, EEL, JELLY, PUFFER, SPITTER } from './zombies.js';

const TAU = Math.PI * 2;
/** A cod from one place to another, nose first: [width, height] at its thickest. */
function reach(list, a, b, [w, h], tint, more) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d) || 0.01;
  put(list, a.map((v, i) => v + d[i] / 2), [Math.atan2(-d[0], -d[2]), Math.asin(Math.max(-1, Math.min(1, d[1] / len))), 0], [w, h, len * 1.12], tint, more);
}
const dim = (c, k) => c.map((v) => v * k);
/** Draw the special ones. Returns whether it did: the others are cod with their fins held out.
 *  t: its own clock, snap: how far through a bite, 0 to 1, swell: a puffer about to go, wind: the big one's slam, 0 to 1. */
export function creature(list, kind, { x, y, z, yaw }, k, tint, skin, t, { snap = 0, swell = 0, wind = 0, flash = 0, wounds = 0, row = 0 } = {}) {
  const f = [-Math.sin(yaw), -Math.cos(yaw)], at = (right, up, ahead) => [x + (f[0] * ahead - f[1] * right) * k, y + up * k, z + (f[1] * ahead + f[0] * right) * k], more = { skin, flash, wounds }, body = { ...more, row }; // its wounds are on the biggest cod in it
  if (kind === PUFFER) { // a ball of spikes, tighter and tighter
    const big = 1 + swell * 0.75 + Math.sin(t * 2.2) * 0.04, r = 0.52 * big, hot = [tint, [1, 0.32, 0.1]].reduce((a, b) => a.map((v, i) => v + (b[i] - v) * swell));
    put(list, at(0, 0, snap * 0.3), [yaw, Math.sin(t * 1.4) * 0.12, Math.sin(t * 0.9) * 0.1], [1.75 * k * big, 1.85 * k * big, 1.7 * k * big], hot, { ...body, flash: Math.max(flash, swell * 0.35), wiggle: 0.12, speed: 5 });
    for (let i = 0; i < 20; i++) { const a = i * 2.4, up = 1 - (i + 0.5) / 10, o = Math.sqrt(1 - up * up), d = [Math.cos(a) * o, up, Math.sin(a) * o]; if (d[2] > 0.72) continue; reach(list, at(d[0] * r * 0.7, d[1] * r * 0.75, d[2] * r * 0.7), at(d[0] * (r + 0.36), d[1] * (r + 0.36), d[2] * (r + 0.36)), [0.13 * k, 0.15 * k], i % 2 ? [0.95, 0.86, 0.6] : dim(hot, 0.75), { plain: 1, flash }); }
    return true;
  }
  if (kind === SPITTER) { // stands up on its tail like a cobra, hood out, with something glowing in its throat
    const sway = Math.sin(t * 1.5) * 0.16, head = at(sway, 0.62, 0.1 + snap * 0.4);
    reach(list, at(0, -0.72, -0.75), at(sway * 0.4, -0.35, 0.05), [0.42 * k, 0.4 * k], dim(tint, 0.9), more);
    reach(list, at(0, -0.5, -0.08), head, [0.5 * k, 0.44 * k], tint, { ...more, wiggle: 0.15 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) reach(list, at(sway + s * 0.08, 0.42 - i * 0.2, 0.03), at(sway + s * (0.62 - i * 0.12), 0.5 - i * 0.26 + Math.sin(t * 2 + i) * 0.03, -0.12), [0.1 * k, 0.34 * k], dim(tint, 1.15 - i * 0.18), { plain: 0.4, flash });
    put(list, at(sway, 0.66, 0.38 + snap * 0.4), [yaw, -0.1, 0], [0.5 * k, 0.55 * k, 1.05 * k], tint, body);
    put(list, at(sway, 0.36, 0.2), [yaw, 1.2, 0], [0.24 * k, 0.24 * k, 0.4 * k], [0.72, 1, 0.25], { plain: 1, flash: 0.35 + 0.15 * Math.sin(t * 2.4), wiggle: 0.4 });
    return true;
  }
  if (kind === EEL) { // a chain of them, each following the last
    const spot = (i) => at(Math.sin(t * 3.4 - i * 0.85) * (0.1 + i * 0.075), -0.12 + Math.sin(t * 2 - i) * 0.04, 0.75 - i * 0.52 + snap * (i ? 0.1 : 0.6));
    for (let i = 8; i > 0; i--) { const s = 1 - i * 0.085; reach(list, spot(i), spot(i - 1), [0.44 * s * k, 0.5 * s * k], i % 2 ? tint : dim(tint, 1.5), { ...more, wiggle: 0.1 }); }
    const [a, b] = [spot(0), spot(1)], turn = Math.atan2(b[0] - a[0], b[2] - a[2]);
    put(list, a, [turn, 0.05 - snap * 0.3, 0], [0.6 * k, 0.6 * k, 1.25 * k], tint, { ...body, wiggle: 0.2 });
    for (const s of [-1, 1]) reach(list, a, [a[0] + Math.sin(turn + s * 0.7) * 0.6 * k, a[1] + 0.5 * k, a[2] + Math.cos(turn + s * 0.7) * 0.6 * k], [0.08 * k, 0.3 * k], [0.55, 0.35, 0.95], { plain: 1, flash: Math.max(flash, 0.15) });
    return true;
  }
  if (kind === CRAB) { // under a shell of flat ones, on six thin ones, with two that snap
    put(list, at(0, -0.12, 0.1), [yaw, 0, 0], [1.5 * k, 0.75 * k, 1.35 * k], tint, body);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; reach(list, at(Math.sin(a) * 0.66, 0.3 - Math.abs(a) * 0.28, 0.55 * Math.cos(a)), at(Math.sin(a) * 0.5, 0.36 - Math.abs(a) * 0.3, -0.62 * Math.cos(a)), [0.36 * k, 0.3 * k], i % 2 ? dim(tint, 0.62) : dim(tint, 0.8), { plain: 0.6, flash }); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) { const step = Math.sin(t * 6 + i * 2.1 + (s > 0 ? 0 : 1.6)) * 0.14, knee = at(s * 0.95, 0.05 + Math.max(0, step) * 0.6, 0.35 - i * 0.38 + step * 0.4); reach(list, at(s * 0.4, -0.12, 0.28 - i * 0.3), knee, [0.13 * k, 0.17 * k], dim(tint, 0.85), { plain: 0.8, flash }); reach(list, knee, at(s * 1.15, -0.62, 0.4 - i * 0.44 + step), [0.1 * k, 0.13 * k], dim(tint, 0.6), { plain: 0.8, flash }); }
      const open = 0.16 + 0.12 * Math.sin(t * 2.4 + s) - snap * 0.12, wrist = at(s * 0.72, 0.1, 0.82 + snap * 0.35);
      reach(list, at(s * 0.5, -0.1, 0.4), wrist, [0.2 * k, 0.24 * k], dim(tint, 0.8), { plain: 0.8, flash });
      for (const q of [-1, 1]) reach(list, wrist, at(s * 0.72 + q * open * s, 0.16, 1.5 + snap * 0.35), [0.2 * k, 0.3 * k], q > 0 ? tint : dim(tint, 1.25), { plain: 0.5, flash });
    }
    for (const s of [-1, 1]) reach(list, at(s * 0.16, 0.2, 0.62), at(s * 0.24, 0.62, 0.74), [0.1 * k, 0.12 * k], [1, 0.85, 0.3], { plain: 1, flash: Math.max(flash, 0.3) });
    return true;
  }
  if (kind === JELLY) { // a bell of them that opens and shuts, and long thin ones trailing
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.3), wide = 0.62 + pulse * 0.16, top = 0.62 + pulse * 0.1;
    put(list, at(0, 0.34, 0), [yaw, 0, 0], [1.05 * k, 0.8 * k, 1.05 * k], tint, { ...body, flash: Math.max(flash, 0.18 + 0.12 * pulse) });
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; reach(list, at(0, top, 0), at(Math.cos(a) * wide, 0.05, Math.sin(a) * wide), [0.44 * k, 0.16 * k], i % 2 ? tint : dim(tint, 1.3), { ...more, flash: Math.max(flash, 0.12) }); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3, r = 0.2 + (i % 3) * 0.12, sway = Math.sin(t * 1.7 + i * 1.3) * 0.16; for (let j = 0; j < 2; j++) reach(list, at(Math.cos(a) * r + sway * j, 0.1 - j * 0.75, Math.sin(a) * r), at(Math.cos(a) * r + sway * (j + 1), -0.62 - j * 0.7, Math.sin(a) * r + snap * 0.5 * j), [0.1 * k, 0.13 * k], j ? [1, 0.75, 1] : dim(tint, 1.2), { plain: 1, wiggle: 0.8, speed: 5, phase: i, flash: Math.max(flash, 0.3) }); }
    return true;
  }
  if (kind !== BOSS) return false;
  // The big one: a vast face on a nest of arms, crowned with what it has eaten.
  const heave = Math.sin(t * 0.9) * 0.05 + wind * 0.45;
  put(list, at(0, 0.25 + heave, 0), [yaw, 0.12 + wind * 0.4 - snap * 0.3, Math.sin(t * 0.6) * 0.06], [1.5 * k, 1.7 * k, 2.1 * k], tint, { ...body, wiggle: 0.1, speed: 3 });
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.34; reach(list, at(Math.sin(a) * 0.3, 0.72 + heave, -0.05 + Math.cos(a) * 0.1), at(Math.sin(a) * 0.72, 1.12 + heave + Math.cos(a) * 0.22, -0.2), [0.12 * k, 0.16 * k], i % 2 ? [0.9, 0.84, 0.66] : [0.55, 0.12, 0.1], { plain: 1, flash }); }
  for (const s of [-1, 1]) put(list, at(s * 0.3, 0.42 + heave, 0.72), [yaw, 0, 0], [0.2 * k, 0.2 * k, 0.24 * k], [1, 0.25, 0.08], { plain: 1, flash: 0.45 });
  for (let i = 0; i < 9; i++) { // eight arms, and one to grow into
    const side = (i - 4) / 4, a = side * 2.3, front = Math.cos(a);
    let p = at(Math.sin(a) * 0.4, -0.02 + heave * 0.6, front * 0.5);
    for (let j = 0; j < 4; j++) {
      const out = 0.62 + j * 0.42, curl = Math.sin(t * 1.4 + i * 1.7 - j * 0.9), up = wind > 0 ? 0.1 + j * 0.42 * wind : [0.06, -0.12, -0.2, -0.12][j] + (curl + 1) * 0.07 * j;
      const q = at(Math.sin(a + curl * 0.13 * j) * out, up, front * out + curl * 0.06 * j + (snap && front > 0.3 ? snap * 0.12 * j : 0));
      reach(list, p, q, [(0.34 - j * 0.07) * k, (0.38 - j * 0.075) * k], j % 2 ? dim(tint, 1.4) : tint, { ...more, wiggle: 0.08 });
      p = q;
    }
  }
  return true;
}
