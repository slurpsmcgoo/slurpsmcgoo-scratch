// Things cod wear, made of smaller cod. Each outfit is a list of pieces placed on the one model:
// at: where, in the model's own measurements (see cod.js); out and back: which way the piece's
// back and tail point; size: in metres on a regular cod. To add one, append it to GEAR in skin.js
// and to OUTFITS here. Drawing only.
import { put } from './gl.js';
import { packSkin } from './skin.js';

const RED = [0.86, 0.1, 0.12], WHITE = [0.98, 0.97, 0.94], BLACK = [0.13, 0.12, 0.15], GOLD = [1, 0.8, 0.2];
const TAU = Math.PI * 2;
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const WIDTHS = [[-0.4, 0.105, 0.085], [-0.28, 0.145, 0.115], [-0.12, 0.158, 0.118], [0.06, 0.125, 0.092], [0.22, 0.072, 0.05]]; // the body's half height and half width, from cod.js
const girth = (z) => {
  const i = Math.max(1, WIDTHS.findIndex((w) => w[0] >= z)), [a, b] = [WIDTHS[i - 1], WIDTHS[i]], f = (z - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
};
const skinAt = (z, a, over = 0) => { const [h, w] = girth(z); return [Math.sin(a) * (w + over), Math.cos(a) * (h + over), z]; };
/** Cod nose to tail round the body. */
const ring = (z, n, size, tint, over, more) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, [h, w] = girth(z); return { at: skinAt(z, a, over), out: [Math.sin(a) / w, Math.cos(a) / h, 0], back: [Math.cos(a) * w, -Math.sin(a) * h, 0], size, tint, ...more }; });
const HAT = [0, 0.15, -0.3], UP = unit([0, 0.86, 0.45]), TIP = [0, HAT[1] + UP[1] * 0.19, HAT[2] + UP[2] * 0.27];
const fit = (list) => list.map((p) => { // work out each piece's three directions once
  const Z = unit(p.back), Y0 = unit(p.out), X = unit(cross(Y0, Z));
  return { ...p, basis: [X, cross(Z, X), Z] };
});
const SANTA = fit([
  // The coat: red cod lying along the body, side by side. team: takes the team's colour.
  ...[[-0.21, -0.03, 11, 0], [-0.04, 0.15, 11, 0.5]].flatMap(([from, till, n, off]) => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * TAU, [p, q] = [skinAt(from, a, 0.014), skinAt(till, a, 0.022)]; return { at: p.map((v, k) => (v + q[k]) / 2), out: [Math.sin(a), Math.cos(a), 0.15], back: [(q[0] - p[0]) * 3, (q[1] - p[1]) * 3, (q[2] - p[2]) * 2.1], size: [0.36, 0.16, 0.56], tint: RED, team: true }; })),
  ...ring(-0.225, 9, [0.24, 0.24, 0.42], WHITE, 0.022),
  ...ring(0.165, 6, [0.2, 0.2, 0.36], WHITE, 0.022),
  ...ring(-0.02, 9, [0.17, 0.13, 0.44], BLACK, 0.042),
  ...[1, -1].map((s) => ({ at: skinAt(-0.02, s * 1.75, 0.062), out: [s, -0.1, 0], back: [0, 0, 1], size: [0.26, 0.1, 0.36], tint: GOLD })), // a buckle each side
  // The hat: a brim, a cod standing on its nose, and another that flops over the back.
  ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU; return { hat: true, at: [HAT[0] + Math.sin(a) * 0.072, HAT[1] - Math.cos(a) * 0.022, HAT[2] - Math.cos(a) * 0.09], out: [Math.sin(a) * 0.4, 1, 0.45], back: [Math.cos(a), 0, Math.sin(a)], size: [0.19, 0.2, 0.34], tint: WHITE }; }),
  { hat: true, at: [0, HAT[1] + UP[1] * 0.1, HAT[2] + UP[2] * 0.14], out: [0, -0.45, 0.86], back: UP, size: [0.46, 0.46, 0.78], tint: RED, team: true },
  { hat: true, at: [0, TIP[1] - 0.012, TIP[2] + 0.085], out: [0, 1, 0.2], back: [0, -0.25, 1], size: [0.24, 0.24, 0.5], tint: RED, team: true, wiggle: 0.5 },
  { hat: true, at: [0, TIP[1] - 0.05, TIP[2] + 0.2], out: [0, 1, 0], back: [0, -0.3, 1], size: [0.26, 0.28, 0.26], tint: WHITE, wiggle: 0.3 },
  // The beard and moustache.
  ...Array.from({ length: 9 }, (_, i) => { const x = (i % 5) - (i < 5 ? 2 : 1.5), low = i < 5 ? 0 : 1; return { at: [x * 0.034, -0.115 - 0.012 * (4 - x * x) + low * 0.012, -0.385 - low * 0.05], out: [x * 0.12, 0.25, -1], back: [x * 0.16, -1, -0.12], size: [0.17, 0.13, 0.42 - Math.abs(x) * 0.05], tint: WHITE, wiggle: 0.35 }; }),
  ...[1, -1].map((s) => ({ at: [s * 0.055, -0.022, -0.468], out: [0, 0.4, -1], back: [s, -0.3, 0.35], size: [0.13, 0.13, 0.32], tint: WHITE, wiggle: 0.3 })),
]);
const both = (f) => [1, -1].flatMap(f), ICE = [0.78, 0.95, 1], FIRE = [[1, 0.35, 0.08], [1, 0.62, 0.14], [1, 0.88, 0.35]], RUBY = [0.7, 0.12, 0.14];
// Won from zombies. A piece's nose points away from `back`, so spikes stand with their tails in the fish.
const SPIKES = fit(Array.from({ length: 15 }, (_, i) => { const z = -0.3 + (i % 8) * 0.075, a = i < 8 ? 0 : (i % 2 ? 0.55 : -0.55), big = 1 - Math.abs(i % 8 - 3) * 0.11; return { at: skinAt(z, a, 0.045 * big), out: [0, 0, 1], back: [-Math.sin(a), -Math.cos(a), -0.35], size: [0.16, 0.16, 0.62 * big], tint: i % 3 ? ICE : [0.5, 0.82, 1], glow: 0.25, plain: 1 }; }));
const FLAMES = fit(Array.from({ length: 20 }, (_, i) => { const z = -0.27 + (i % 10) * 0.056, a = (i < 10 ? 0.28 : -0.28) * (i % 2 ? 1 : 0.2), k = 0.75 + (i * 7 % 5) * 0.12; return { at: skinAt(z, a, 0.04), out: [1, 0, 0], back: [-Math.sin(a) * 0.6, -1, -0.9], size: [0.17, 0.2, 0.62 * k], tint: FIRE[i % 3], glow: 0.35, wiggle: 0.5, plain: 1 }; }));
const HORNS = fit([
  ...both((s) => [{ at: [s * 0.06, 0.135, -0.33], out: [s, 0, 0], back: [-s * 0.35, -0.75, -0.6], size: [0.17, 0.17, 0.62], tint: GOLD, hat: true, plain: 1 }, { at: [s * 0.085, 0.215, -0.235], out: [s, 0, 0], back: [s * 0.1, -0.55, -1], size: [0.12, 0.12, 0.46], tint: [1, 0.9, 0.5], hat: true, plain: 1 }]),
  ...both((s) => [0, 1, 2, 3].map((i) => ({ at: [s * (0.17 + i * 0.05), 0.12 + 0.05 * (3 - i), -0.06 + i * 0.045], out: [0, 0.4, -1], back: [-s, -0.75 + i * 0.22, -0.25 - i * 0.12], size: [0.1, 0.36, 1.15 - i * 0.14], tint: i % 2 ? RUBY : [0.86, 0.28, 0.12], wiggle: 0.25 }))), // each wing is four of them, spread
  ...Array.from({ length: 7 }, (_, i) => ({ at: skinAt(-0.1 + i * 0.055, 0, 0.02), out: [1, 0, 0], back: [0, -1, -0.5], size: [0.1, 0.12, 0.3 - i * 0.02], tint: GOLD, plain: 1 })),
]);
const CROWN = fit([
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return { hat: true, at: [HAT[0] + Math.sin(a) * 0.082, HAT[1] - Math.cos(a) * 0.03 + 0.01, HAT[2] - Math.cos(a) * 0.095], out: [Math.sin(a) * 0.4, 1, 0.45], back: [Math.cos(a), 0, Math.sin(a)], size: [0.17, 0.17, 0.32], tint: GOLD, glow: 0.12, plain: 1 }; }),
  ...Array.from({ length: 7 }, (_, i) => { const a = ((i + 0.5) / 7) * TAU; return { hat: true, at: [HAT[0] + Math.sin(a) * 0.092, HAT[1] - Math.cos(a) * 0.034 + 0.075, HAT[2] - Math.cos(a) * 0.11 + 0.02], out: [Math.cos(a), 0, Math.sin(a)], back: [-Math.sin(a) * 0.25, -1, -0.3], size: [0.13, 0.13, 0.4], tint: i % 2 ? GOLD : [1, 0.93, 0.6], glow: 0.18, plain: 1 }; }),
  ...Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; return { at: [Math.sin(a) * 0.3, 0.05 + Math.cos(a) * 0.33, 0.03], out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.1, 0.12, 0.36], tint: [[1, 0.85, 0.35], [0.7, 0.55, 1], [0.5, 0.9, 1]][i % 3], glow: 0.45, wiggle: 0.6 }; }), // a ring of them that goes everywhere it does
  ...[-2, -1, 0, 1, 2].map((i) => ({ at: [i * 0.045, 0.12 - Math.abs(i) * 0.035, 0.09], out: [i * 0.3, 1, 0], back: [i * 0.1, 0.12, 1], size: [0.24, 0.07, 1.05], tint: i % 2 ? [0.55, 0.1, 0.5] : [0.4, 0.08, 0.55], wiggle: 0.5 })), // and a cape
]);
// Brought by levels.
const PARTY = fit([
  { hat: true, at: [0, HAT[1] + UP[1] * 0.115, HAT[2] + UP[2] * 0.12], out: [0, -0.45, 0.86], back: UP.map((v) => -v), size: [0.4, 0.4, 0.8], tint: [1, 0.36, 0.62], plain: 1 },
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, up = 0.03 + (i % 3) * 0.06, r = 0.062 - (i % 3) * 0.017; return { hat: true, at: [Math.sin(a) * r, HAT[1] + UP[1] * up - Math.cos(a) * r * 0.4, HAT[2] + UP[2] * up - Math.cos(a) * r], out: [Math.sin(a), 0.2, -Math.cos(a)], back: UP, size: [0.1, 0.1, 0.14], tint: [[1, 0.88, 0.3], [0.35, 0.85, 1], [1, 1, 1]][i % 3], plain: 1 }; }),
  ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU; return { hat: true, at: [0, HAT[1] + UP[1] * 0.26, HAT[2] + UP[2] * 0.27], out: [0, 1, 0], back: [Math.cos(a), Math.sin(a) * 0.8, 0.3], size: [0.1, 0.1, 0.2], tint: [1, 0.88, 0.3], wiggle: 0.6, plain: 1 }; }),
]);
const TOPHAT = fit([ // a brim, a stout one standing on its nose, and a band
  ...Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU; return { hat: true, at: [Math.sin(a) * 0.092, HAT[1] - Math.cos(a) * 0.035 + 0.012, HAT[2] - Math.cos(a) * 0.105], out: [0, 1, 0.45], back: [Math.cos(a), 0, Math.sin(a)], size: [0.2, 0.1, 0.34], tint: BLACK, plain: 1 }; }),
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return { hat: true, at: [Math.sin(a) * 0.052, HAT[1] + UP[1] * 0.12 - Math.cos(a) * 0.022, HAT[2] + UP[2] * 0.13 - Math.cos(a) * 0.06], out: [Math.sin(a), 0, -Math.cos(a)], back: UP, size: [0.2, 0.15, 0.55], tint: BLACK, plain: 1 }; }),
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return { hat: true, at: [Math.sin(a) * 0.07, HAT[1] + UP[1] * 0.05 - Math.cos(a) * 0.028, HAT[2] + UP[2] * 0.05 - Math.cos(a) * 0.082], out: [Math.sin(a), 0, -Math.cos(a)], back: [Math.cos(a), 0, Math.sin(a)], size: [0.12, 0.1, 0.26], tint: RED, plain: 1 }; }),
]);
const SCARF = fit([
  ...[0, 0.03].flatMap((z, k) => Array.from({ length: 10 }, (_, i) => { const a = ((i + k * 0.5) / 10) * TAU, [h, w] = girth(-0.23 + z); return { at: skinAt(-0.23 + z, a, 0.022), out: [Math.sin(a) / w, Math.cos(a) / h, 0], back: [Math.cos(a) * w, -Math.sin(a) * h, 0], size: [0.2, 0.2, 0.42], tint: i % 2 ? [0.95, 0.3, 0.25] : [1, 0.93, 0.8], plain: 1 }; })),
  ...[0, 1, 2].map((i) => ({ at: [0.15 + i * 0.012, -0.02 - i * 0.012, -0.12 + i * 0.1], out: [1, 0, 0], back: [0.12, -0.14, 1], size: [0.2, 0.1, 0.4], tint: i % 2 ? [1, 0.93, 0.8] : [0.95, 0.3, 0.25], wiggle: 0.8, plain: 1 })),
]);
const HALO = fit(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return { hat: true, at: [Math.sin(a) * 0.115, 0.27 + Math.cos(a) * 0.02, -0.28 - Math.cos(a) * 0.12], out: [0, 1, 0.2], back: [Math.cos(a), 0, Math.sin(a)], size: [0.09, 0.09, 0.32], tint: [1, 0.9, 0.45], glow: 0.55, plain: 1 }; }));
const STEEL = [[0.8, 0.84, 0.9], [0.64, 0.69, 0.77]];
const HELMET = fit([ // steel plates over the skull and down the cheeks, a gold band, a nose guard, and a plume in the team's colour
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 3.7; return { hat: true, at: skinAt(-0.245, a, 0.022), out: [Math.sin(a), Math.cos(a), 0], back: [0, -0.1, 1], size: [0.27, 0.12, 0.66], tint: STEEL[i % 2], plain: 1 }; }),
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 3.9; return { hat: true, at: skinAt(-0.135, a, 0.04), out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.12, 0.12, 0.32], tint: GOLD, plain: 1 }; }),
  ...Array.from({ length: 5 }, (_, i) => { const a = (i / 4 - 0.5) * 1.5; return { hat: true, at: skinAt(-0.345, a, 0.04), out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.11, 0.11, 0.26], tint: GOLD, plain: 1 }; }),
  { hat: true, at: [0, 0.075, -0.43], out: [0, 0.55, -1], back: [0, 1, 0.62], size: [0.12, 0.1, 0.4], tint: STEEL[0], plain: 1 },
  ...Array.from({ length: 8 }, (_, i) => { const t = i / 7; return { hat: true, at: [0, 0.215 + Math.sin(0.5 + t * 2.3) * 0.055, -0.36 + t * 0.34], out: [1, 0, 0], back: [0, 0.75 - t * 1.05, 0.75 + t * 0.3], size: [0.13, 0.3, 0.46 + 0.12 * Math.sin(t * 3.1)], tint: i % 2 ? RED : [1, 0.3, 0.25], team: true, wiggle: 0.35 + t * 0.4 }; }),
]);
const OUTFITS = [null, SANTA, SPIKES, FLAMES, HORNS, CROWN, PARTY, TOPHAT, SCARF, HALO, HELMET];

/** Dress a cod in outfit number `gear`. at, turn, size: as given to put for the cod itself.
 *  team: a colour for the coat. bare: it has lost its hat. bend: how it is swimming, so the clothes
 *  move with it: [wiggle, speed, phase, time], as gl.js does for the body. */
export function dress(list, gear, at, [yaw, pitch, roll], [w, h, l], { team, bare, bend, flash = 0, phase = 0 } = {}) {
  const outfit = OUTFITS[gear];
  if (!outfit) return;
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  const X = [cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr], Y = [-cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr], Z = [sy * cp, -sp, cy * cp]; // as in put
  const to = (v) => [0, 1, 2].map((k) => X[k] * v[0] + Y[k] * v[1] + Z[k] * v[2]);
  const all = `#${(team ?? RED).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`, cloth = packSkin({ body: all, belly: all, marks: all, fins: all, eyes: '#ffffff', pattern: 1, build: 0, gear: 0 }); // no pale belly
  const wide = (w / 0.72 + h / 0.95) / 2, long = l / 2.1;
  for (const p of outfit) {
    if (bare && p.hat) continue;
    let [bx, by, bz] = p.basis, x = p.at[0];
    if (bend) {
      const [wiggle, speed, off, time] = bend, z = p.at[2], turn = time * speed + off - z * 5, far = z + 0.45;
      x += Math.sin(turn) * far * far * wiggle;
      const lean = ((Math.sin(turn) * 2 * far - Math.cos(turn) * 5 * far * far) * wiggle * w) / (0.236 * l); // sideways, for each metre towards the tail
      const swing = ([a, b, c]) => { const k = Math.hypot(1, lean); return [(a + c * lean) / k, b, (c - a * lean) / k]; };
      [bx, by, bz] = [swing(bx), swing(by), swing(bz)];
    }
    const o = to([(x * w) / 0.236, (p.at[1] * h) / 0.316, p.at[2] * l]), [a, b, c] = [bx, by, bz].map(to);
    const along = Math.abs(p.basis[2][2]) > 0.8 && !p.hat ? long : wide;
    put(list, [at[0] + o[0], at[1] + o[1], at[2] + o[2]], [Math.atan2(c[0], c[2]), -Math.asin(Math.max(-1, Math.min(1, c[1]))), Math.atan2(a[1], b[1])], [p.size[0] * wide, p.size[1] * wide, p.size[2] * along], (p.team && team) || p.tint, { wiggle: p.wiggle ?? 0, phase: phase + p.at[0] * 30, speed: 7, flash: Math.max(flash, p.glow ?? 0), plain: p.plain ?? 0, skin: p.team ? cloth : null });
  }
}
/** What comes off when somebody is codded: [colour, length, shape]. */
export const loosened = (gear, team) => (gear > 1 ? OUTFITS[gear]?.slice(0, 10).map((p) => [p.tint, 0.45, [0.4, 0.45]]) ?? [] : OUTFITS[gear] ? [[team ?? RED, 0.8, [0.55, 0.55]], [team ?? RED, 0.5, [0.48, 0.48]], [WHITE, 0.28, [0.9, 0.95]], ...Array.from({ length: 6 }, () => [WHITE, 0.38, [0.45, 0.4]])] : []);
