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
// ---------- hats for feats ----------
// Measured in metres from the top of the head: across, up and forward. The model is stretched, so at() undoes that. All of it is
// rings of small cod nose to tail: laid any other way, their tails stick out. plain: -1 folds their fins in.
/** Sizes here are in model lengths: how many cod wide and high, and metres long. */
const sized = (list) => fit(list.map((p) => ({ ...p, size: [p.size[0] * 0.236, p.size[1] * 0.316, p.size[2]] })));
const TOP = unit([0, 1, 0.16]), FORE = unit([0, TOP[2], -TOP[1]]);
const at = (r, u, f) => [r / 3.05, 0.146 + (u * TOP[1] + f * FORE[1]) / 3, -0.285 + (u * TOP[2] + f * FORE[2]) / 2.1];
const way = (r, u, f) => [r, u * TOP[1] + f * FORE[1], u * TOP[2] + f * FORE[2]];
const hat = (p, out, back, size, tint, more) => ({ hat: true, at: at(...p), out: way(...out), back: way(...back), size, tint, plain: -1, ...more });
const hued = (tint, a) => (typeof tint === 'function' ? tint(a) : tint);
/** Part of a ring r metres out. up: how high, or how high at an angle, 0 being the front. lie: 0 flat like a brim, 1 upright like a wall. from, to: which part. mid: where its middle is. */
const hoop = (r, up, wide, tint, { lie = 1, thick = 0.26, from = 0, to = TAU, mid = [0, 0], more } = {}) => {
  const n = Math.max(3, Math.round((r * (to - from)) / 0.27)), step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = from + (i + 0.5) * step, high = typeof up === 'function' ? up(a) : up, [s, c] = [Math.sin(a), Math.cos(a)], size = [(wide / 0.236) * (lie > 0.6 ? 1.25 : 1.75), thick, r * step * 1.5];
    return hat([mid[0] + s * r, high, mid[1] + c * r], [s * lie, 1.001 - lie, c * lie], [c, 0, -s], lie > 0.6 ? [thick, (wide / 0.316) * 1.25, size[2]] : size, hued(tint, a), more);
  }).map((p) => (lie > 0.6 ? { ...p, out: way(0, 1, 0) } : p));
};
/** A round top, r wide and high tall, in rings one above the other. */
const dome = (r, high, tint, more) => [0.1, 0.42, 0.74, 1.05].flatMap((t) => hoop(r * Math.cos(t), high * Math.sin(t) - 0.03, 0.15 + r * 0.05, tint, { lie: t < 0.8 ? 1 : 0.4, thick: 0.34, more })).concat(hat([0, high - 0.04, 0], [0, 1, 0], [0, 0, -1], [0.7, 0.22, 0.3], hued(tint, 0), more));
/** The same in panels: cod side by side, their tails together at the top under a button. */
const panels = (n, r, high, tint, more) => [...Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * TAU, [s, c] = [Math.sin(a), Math.cos(a)]; return [[0.16, 0.5, 0.62], [0.62, 0.42, 0.42]].map(([t, w, long], k) => hat([s * r * Math.cos(t + 0.12), high * Math.sin(t + 0.12) - 0.03, c * r * Math.cos(t + 0.12)], [s * Math.cos(t), Math.sin(t) + 0.1, c * Math.cos(t)], [-s * Math.sin(t), Math.cos(t), -c * Math.sin(t)], [((TAU * r) / n / 0.236) * (k ? 1.25 : 1.6), 0.3, long * r * 1.5], hued(tint, a), more)); }).flat(), ...hoop(r * 0.42, high * 0.86, 0.13, tint, { lie: 0.4, thick: 0.3, more }), hat([0, high - 0.03, 0], [0, 1, 0], [0, 0, -1], [0.9, 0.24, 0.3], hued(tint, 0), more)];
/** Straight sides, from u0 to u1, r0 wide below and r1 above. */
const sides = (r0, r1, u0, u1, tint, more) => { const n = Math.max(1, Math.round((u1 - u0) / 0.13)), one = (u1 - u0) / n; return Array.from({ length: n }, (_, i) => hoop(r0 + ((r1 - r0) * (i + 0.5)) / n, u0 + (i + 0.5) * one, one, tint, { thick: 0.34, more })).flat(); };
/** A brim, or a flat top. */
const flat = (r0, r1, up, tint, more) => { const n = Math.max(1, Math.round((r1 - r0) / 0.1)), one = (r1 - r0) / n; return Array.from({ length: n }, (_, i) => { const r = r0 + (i + 0.5) * one, t = (i + 1) / n; return hoop(r, typeof up === 'function' ? (a) => up(a, t) : up, one, tint, { lie: 0, thick: 0.14, more }); }).flat(); };
/** What keeps the sun off: s is 1 in front and -1 behind. */
const peak = (s, tint, r = 0.33, long = 0.24) => [0, 1, 2].flatMap((i) => hoop(r + ((i + 0.5) * long) / 3, (a) => (s > 0 ? -0.03 - i * 0.02 : 0.05 + i * 0.015) - 0.05 * Math.sin(a) ** 2, long / 3, tint, { lie: 0, thick: 0.14, from: (s > 0 ? 0 : Math.PI) - 0.95 + i * 0.16, to: (s > 0 ? 0 : Math.PI) + 0.95 - i * 0.16 }));
/** A little cod on the front, side on. */
const badge = (s, u, r, k, tint, more) => hat([0, u, s * r], [0, 1, 0], [1, 0, 0], [0.12, 0.42 * k, 0.32 * k], tint, more);
const BLUE = [0.16, 0.36, 0.86], DEEP = [0.1, 0.2, 0.5], FELT = [0.46, 0.35, 0.26], TAN = [0.8, 0.58, 0.34], NAVY = [0.12, 0.17, 0.38], WINE = [0.76, 0.1, 0.18], VIOLET = [0.4, 0.22, 0.74], SAFE = [1, 0.8, 0.12];
const cap = (s) => sized([...panels(9, 0.35, 0.33, BLUE, { team: true }), ...peak(s, DEEP, 0.33, s > 0 ? 0.24 : 0.32), badge(s, 0.12, 0.38, 1, WHITE), hat([0, 0.31, 0], [0, 1, 0], [0, 0, 1], [0.3, 0.3, 0.1], WHITE), ...(s < 0 ? hoop(0.37, -0.02, 0.05, DEEP, { from: -0.6, to: 0.6 }) : [])]); // backwards, the strap shows in front
/** A crown with a dent along the top. */
const pinched = (tint, r, high) => [...sides(r, r * 0.86, -0.03, high, tint), ...[-1, 1].map((s) => hat([s * r * 0.45, high + 0.01, 0.02], [0, 1, 0], [0, 0.04, -1], [r * 2.4, 0.3, r * 1.9], tint)), hat([0, high - 0.035, 0.02], [0, 1, 0], [0, 0.04, -1], [0.3, 0.2, r * 1.6], tint.map((v) => v * 0.6))];
const FEDORA = sized([...flat(0.24, 0.55, (a, t) => -0.02 + t * (0.07 * Math.sin(a) ** 2 - 0.08 * Math.max(0, Math.cos(a))), FELT), ...pinched(FELT, 0.29, 0.31), ...hoop(0.31, 0.03, 0.08, BLACK), hat([0.31, 0.12, 0.02], [0, 0, 1], [0.1, -1, 0.25], [0.24, 0.08, 0.32], [0.95, 0.5, 0.25], { wiggle: 0.2 })]);
const COWBOY = sized([...flat(0.24, 0.68, (a, t) => -0.02 + t * t * (0.14 * Math.sin(a) ** 4 - 0.06 * Math.cos(a) ** 2), TAN), ...pinched(TAN, 0.29, 0.38), ...hoop(0.31, 0.03, 0.06, [0.4, 0.2, 0.1]), badge(1, 0.05, 0.34, 0.8, GOLD, { glow: 0.15 })]);
const BERET = sized([...hoop(0.31, -0.02, 0.07, WINE.map((v) => v * 0.5)), ...[[0.38, 0.06, 0.13, 0.75], [0.31, 0.13, 0.13, 0.3], [0.19, 0.17, 0.14, 0], [0.08, 0.185, 0.12, 0]].flatMap(([r, u, w, lie]) => hoop(r, (a) => u - 0.14 * Math.sin(a) * r, w, WINE, { lie, thick: 0.3, mid: [0.09, -0.02], more: { team: true } })), hat([0.09, 0.23, -0.02], [1, 0, 0], [0, -1, 0], [0.12, 0.12, 0.13], WINE.map((v) => v * 0.5))]);
const HARDHAT = sized([...dome(0.38, 0.37, SAFE), ...flat(0.36, 0.46, -0.05, SAFE.map((v) => v * 0.92)), ...peak(1, SAFE, 0.42, 0.14), ...[-0.4, 0, 0.4, 0.8, 1.2].map((t) => hat([0, Math.cos(t - 0.4) * 0.37 - 0.01, -Math.sin(t - 0.4) * 0.36], [0, Math.cos(t - 0.4), -Math.sin(t - 0.4)], [0, -Math.sin(t - 0.4), -Math.cos(t - 0.4)], [0.4, 0.26, 0.22], [1, 0.92, 0.5])), hat([0, 0.13, 0.41], [0, 1, 0], [1, 0, 0], [0.3, 0.5, 0.17], [1, 1, 0.8], { glow: 0.6 }), hat([0, 0.13, 0.4], [1, 0, 0], [0, 1, 0], [0.3, 0.5, 0.17], [1, 1, 0.8], { glow: 0.6 })]);
const CAPTAIN = sized([...sides(0.33, 0.35, -0.05, 0.11, NAVY), ...hoop(0.42, (a) => 0.19 + 0.04 * Math.cos(a), 0.15, WHITE, { thick: 0.34 }), ...[0.36, 0.25, 0.13].flatMap((r) => hoop(r, (a) => 0.27 + r * 0.12 * Math.cos(a), 0.13, WHITE, { lie: 0, thick: 0.2 })), ...peak(1, BLACK, 0.34, 0.18), ...hoop(0.365, -0.03, 0.04, GOLD, { from: -1.1, to: 1.1 }), badge(1, 0.06, 0.39, 0.9, GOLD, { glow: 0.2 }), badge(1, 0.17, 0.45, 0.6, GOLD, { glow: 0.2 })]);
const CHEF = sized([...sides(0.3, 0.3, -0.04, 0.24, WHITE), ...hoop(0.32, -0.02, 0.05, [0.9, 0.28, 0.24]), ...[[0.38, 0.34, 0.2, 1], [0.36, 0.45, 0.18, 0.7], [0.24, 0.53, 0.18, 0], [0.09, 0.56, 0.16, 0]].flatMap(([r, u, w, lie]) => hoop(r, (a) => u + 0.02 * Math.sin(a * 5), w, (a) => (Math.sin(a * 5) > 0 ? WHITE : [0.88, 0.88, 0.86]), { lie, thick: 0.45 }))]);
const PIE = [[0.95, 0.28, 0.25], [1, 0.8, 0.2], [0.3, 0.75, 0.4], [0.25, 0.55, 0.95], [0.95, 0.5, 0.15], [0.6, 0.35, 0.85]];
const BEANIE = sized([...panels(12, 0.35, 0.33, (a) => PIE[Math.floor(((a % TAU) / TAU) * 6 + 6) % 6]), ...hoop(0.36, -0.03, 0.06, PIE[0]), hat([0, 0.4, 0], [1, 0, 0], [0, -1, 0], [0.1, 0.1, 0.2], [0.85, 0.86, 0.9]), ...[1, -1].map((s) => hat([0, 0.5, 0], [0, 1, 0], [s, s * 0.04, 0], [0.3, 0.1, 0.6], s > 0 ? PIE[1] : PIE[0], { spin: 7 }))]);
const PHONES = sized([...[-3, -2, -1, 0, 1, 2, 3].map((i) => { const a = i * 0.42; return { at: [Math.sin(a) * 0.135, 0.03 + Math.cos(a) * 0.15, -0.215], out: [0, 0, 1], back: [Math.cos(a), -Math.sin(a), 0], size: [0.3, 0.12, 0.26], tint: BLACK, plain: -1 }; }),
  ...both((s) => [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU; return { at: [s * 0.142, 0.045 + (Math.sin(a) * 0.12) / 3, -0.215 + (Math.cos(a) * 0.12) / 2.1], out: [s, 0, 0], back: [0, Math.cos(a), -Math.sin(a)], size: [0.5, 0.4, 0.17], tint: [0.14, 0.15, 0.2], plain: -1 }; })),
  ...both((s) => [{ at: [s * 0.165, 0.045, -0.215], out: [0, 1, 0], back: [0, 0, 1], size: [0.2, 0.5, 0.2], tint: [0.2, 0.95, 1], glow: 0.5, plain: -1 }])]);
const WIZARD = sized([...flat(0.2, 0.52, (a, t) => -0.02 + t * 0.05 * Math.sin(a * 3), VIOLET), ...sides(0.3, 0.05, -0.02, 0.62, VIOLET), hat([0, 0.68, -0.05], [0, 1, 0.5], [0, -0.7, 1], [0.3, 0.26, 0.28], VIOLET, { wiggle: 0.3 }), ...hoop(0.315, 0.03, 0.07, GOLD),
  ...[[0.22, 0.17, 0.16], [-0.17, 0.25, 0.14], [0.03, 0.36, 0.17], [0.17, 0.3, -0.08], [-0.22, 0.16, -0.14], [-0.1, 0.44, 0.02]].map(([r, u, f]) => hat([r, u, f], [0, 1, 0], [f, 0, -r], [0.1, 0.24, 0.13], [1, 0.9, 0.4], { glow: 0.5 }))]);
/** A square board on a skullcap, with a tassel that hangs over one side. */
const mortar = (tint, edge, tassel) => [...sides(0.34, 0.33, 0.0, 0.17, tint), ...hoop(0.345, -0.03, 0.05, edge),
  ...[-2, -1, 0, 1, 2].map((i) => hat([i * 0.165, 0.21, 0], [0, 1, 0], [0, 0, -1], [1.25, 0.1, 1.2], tint)),
  ...[1, -1].flatMap((s) => [-1, 0, 1].flatMap((i) => [hat([s * 0.43, 0.215, i * 0.27], [0, 1, 0], [0, 0, 1], [0.2, 0.16, 0.42], edge), hat([i * 0.27, 0.215, s * 0.43], [0, 1, 0], [1, 0, 0], [0.2, 0.16, 0.42], edge)])),
  hat([0, 0.26, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.3, 0.16], tassel, { glow: 0.2 }),
  ...[0.1, 0.24, 0.38].map((r) => hat([r, 0.25, r * 0.8], [0, 1, 0], [1, 0, 0.8], [0.2, 0.16, 0.26], tassel, { glow: 0.2 })),
  ...[-0.06, 0, 0.06].map((q) => hat([0.47, 0.04, 0.38 + q], [1, 0, 0], [0, -1, 0], [0.26, 0.2, 0.46], tassel, { glow: 0.2, wiggle: 0.35 }))];
const INK = [0.12, 0.13, 0.2], SATIN = [0.42, 0.12, 0.5];
const SCHOLAR = sized(mortar([0.17, 0.18, 0.27], [0.42, 0.45, 0.6], GOLD));
/** The gown: long dark panels down the body, and a satin hood with gold edges round the neck. */
const GOWN = [...sized(mortar(SATIN, GOLD, GOLD)), ...fit([
  ...[[-0.2, 0.0, 9, 0], [-0.02, 0.2, 8, 0.5]].flatMap(([from, till, n, off]) => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * TAU, [p, q] = [skinAt(from, a, 0.014), skinAt(till, a, 0.026)]; return { at: p.map((v, k) => (v + q[k]) / 2), out: [Math.sin(a), Math.cos(a), 0.15], back: [(q[0] - p[0]) * 3, (q[1] - p[1]) * 3, (q[2] - p[2]) * 2.1], size: [0.46, 0.16, 0.62], tint: INK, plain: -1 }; })),
  ...ring(-0.215, 7, [0.26, 0.24, 0.54], GOLD, 0.026, { plain: -1, glow: 0.12 }),
  ...ring(-0.175, 7, [0.3, 0.22, 0.54], SATIN, 0.03, { plain: -1 }),
  ...ring(-0.135, 7, [0.2, 0.2, 0.54], GOLD, 0.03, { plain: -1, glow: 0.12 }),
  ...both((s) => [0, 1, 2].map((i) => ({ at: [s * (0.15 + i * 0.02), 0.0 - i * 0.03, -0.1 + i * 0.05], out: [s, 0.3, 0], back: [s * 0.35, -0.5, 1], size: [0.34, 0.12, 0.62], tint: i % 2 ? SATIN : INK, wiggle: 0.35, plain: -1 }))), // wide sleeves, over the fins
])];
// ---------- and a few more, won the same way ----------
const IRON = [0.55, 0.58, 0.64], HORN = [0.95, 0.9, 0.76], CONE = [1, 0.45, 0.08], FOIL = [0.82, 0.86, 0.92], PAIL = [0.62, 0.68, 0.74], WOOL = [0.16, 0.55, 0.62], STRAW = [0.93, 0.78, 0.42], ICING = [1, 0.66, 0.8], SPONGE = [0.93, 0.75, 0.48];
const VIKING = sized([...dome(0.38, 0.38, IRON), ...hoop(0.39, -0.02, 0.1, GOLD), ...[-0.5, 0, 0.5, 1].map((t) => hat([0, Math.cos(t) * 0.38 - 0.02, -Math.sin(t) * 0.37], [0, Math.cos(t), -Math.sin(t)], [0, -Math.sin(t), -Math.cos(t)], [0.3, 0.24, 0.26], GOLD)),
  ...both((s) => [[0.44, 0.1, 0.5, 1, 0.15], [0.58, 0.2, 0.42, 0.75, 0.75], [0.66, 0.37, 0.32, 0.2, 1], [0.66, 0.53, 0.2, -0.3, 1]].map(([r, u, k, out, up]) => hat([s * r, u, 0], [0, 0, 1], [-s * out, -up, 0], [k * 1.3, k, 0.3], HORN)))]);
const PIRATE = sized([...sides(0.31, 0.29, -0.04, 0.16, BLACK), ...flat(0.03, 0.3, 0.18, BLACK), // three sides turned up, a gold edge, and a white cod on the front
  ...[0, 1, 2].flatMap((k) => { const a = (k / 3) * TAU, [s, c] = [Math.sin(a), Math.cos(a)]; return [-2, -1, 0, 1, 2].flatMap((i) => { const x = i * 0.15, high = 0.3 - 0.025 * i * i, r = 0.4 - Math.abs(i) * 0.02; return [hat([s * r + c * x, high * 0.5 - 0.02, c * r - s * x], [s, 0.3, c], [s * 0.3, -1, c * 0.3], [0.9, 0.28, high * 1.15], BLACK), hat([s * r + c * x, high, c * r - s * x], [s, 0.3, c], [c, 0, -s], [0.14, 0.14, 0.22], GOLD, { glow: 0.12 })]; }); }),
  badge(1, 0.14, 0.45, 1.3, WHITE)]);
const TRAFFIC = sized([...flat(0.12, 0.5, -0.04, CONE.map((v) => v * 0.85)), ...sides(0.33, 0.24, -0.02, 0.24, CONE), ...sides(0.24, 0.18, 0.24, 0.4, WHITE, { glow: 0.15 }), ...sides(0.18, 0.06, 0.4, 0.74, CONE), hat([0, 0.76, 0], [0, 1, 0], [0, 0, -1], [0.3, 0.2, 0.14], CONE)]);
const FEZ = sized([...sides(0.31, 0.25, -0.03, 0.36, [0.72, 0.08, 0.14]), ...flat(0.02, 0.25, 0.37, [0.66, 0.07, 0.12]), hat([0, 0.4, 0], [0, 1, 0], [0, 0, 1], [0.24, 0.2, 0.12], BLACK), ...[0.08, 0.2].map((r) => hat([r, 0.4, 0], [0, 1, 0], [1, 0, 0], [0.12, 0.1, 0.18], BLACK)), ...[-0.04, 0, 0.04].map((q) => hat([0.3, 0.26, q], [1, 0, 0], [0, -1, 0], [0.16, 0.14, 0.32], BLACK, { wiggle: 0.35 }))]);
const TINFOIL = sized([...sides(0.4, 0.3, -0.05, 0.16, (a) => (Math.sin(a * 7) > 0 ? FOIL : FOIL.map((v) => v * 0.78)), { glow: 0.1 }), ...sides(0.3, 0.05, 0.16, 0.58, (a) => (Math.sin(a * 5 + 1) > 0 ? FOIL : FOIL.map((v) => v * 0.72)), { glow: 0.1 }), hat([0.03, 0.63, 0], [0, 1, 0], [0.4, -1, 0], [0.2, 0.2, 0.2], FOIL, { glow: 0.2 })]);
const BUCKET = sized([...sides(0.36, 0.28, -0.1, 0.42, PAIL), ...flat(0.02, 0.28, 0.43, PAIL.map((v) => v * 0.9)), ...hoop(0.385, -0.1, 0.07, PAIL.map((v) => v * 1.2)), ...hoop(0.335, 0.16, 0.04, PAIL.map((v) => v * 0.7)),
  ...[-3, -2, -1, 0, 1, 2, 3].map((i) => { const a = i * 0.5; return hat([Math.sin(a) * 0.39, -0.08 - Math.cos(a) * 0.3, 0.14], [0, 0, 1], [Math.cos(a), Math.sin(a), 0], [0.1, 0.08, 0.26], [0.3, 0.32, 0.36]); })]); // its handle, for a chin strap
const BOBBLE = sized([...dome(0.37, 0.42, (a) => (Math.sin(a * 6) > 0 ? WOOL : WOOL.map((v) => v * 1.3)), { team: true }), ...hoop(0.39, -0.03, 0.14, WHITE, { thick: 0.5 }), ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, up = i % 2 ? 0.5 : -0.4; return hat([Math.sin(a) * 0.07, 0.5 + up * 0.08, Math.cos(a) * 0.07], [Math.sin(a), up, Math.cos(a)], [Math.cos(a), 0.3, -Math.sin(a)], [0.5, 0.4, 0.2], WHITE, { wiggle: 0.25 }); })]);
const SOMBRERO = sized([...[[0.36, -0.03], [0.53, 0.02], [0.7, 0.09]].flatMap(([r, u]) => hoop(r, u, 0.19, (a) => (Math.sin(a * 10) > 0 ? STRAW : STRAW.map((v) => v * 0.9)), { lie: 0, thick: 0.14 })), ...sides(0.28, 0.17, -0.02, 0.42, STRAW), ...flat(0.02, 0.17, 0.43, STRAW), ...hoop(0.3, 0.04, 0.07, RED), ...hoop(0.79, 0.14, 0.05, (a) => (Math.sin(a * 8) > 0 ? RED : [0.2, 0.65, 0.4]))]);
const CAKE = sized([...flat(0.06, 0.48, -0.05, WHITE), ...sides(0.36, 0.36, -0.03, 0.12, SPONGE), ...hoop(0.37, 0.12, 0.07, ICING, { thick: 0.5 }), ...flat(0.2, 0.36, 0.16, ICING), ...sides(0.22, 0.22, 0.18, 0.32, SPONGE), ...hoop(0.23, 0.32, 0.07, WHITE, { thick: 0.5 }), ...flat(0.02, 0.22, 0.36, WHITE),
  ...[0, 1, 2, 3, 4].flatMap((i) => { const a = (i / 5) * TAU, [s, c] = [Math.sin(a) * 0.13, Math.cos(a) * 0.13]; return [hat([s, 0.45, c], [0, 0, 1], [0, 1, 0], [0.14, 0.11, 0.2], [[0.3, 0.7, 1], [1, 0.85, 0.3], [0.6, 0.9, 0.4]][i % 3]), hat([s, 0.59, c], [0, 0, 1], [0, -1, 0], [0.16, 0.13, 0.13], [1, 0.72, 0.2], { glow: 0.7, wiggle: 0.4 })]; })]);
// ---------- hats for Codterloo ----------
const PITCH = [0.1, 0.1, 0.14];
/** Worn side to side: a front and a back, high in the middle and out to two points, edged with gold, with a cockade. */
const BICORNE = sized([...sides(0.33, 0.32, -0.04, 0.1, PITCH),
  ...[1, -1].flatMap((s) => [-3, -2, -1, 0, 1, 2, 3].flatMap((i) => { const x = i * 0.16, high = 0.4 - 0.036 * i * i, r = 0.3 - Math.abs(i) * 0.062; return [
    hat([x, high * 0.42, s * r], [0, 0.25, s], [0, -1, s * 0.25], [0.95, 0.3, 0.2 + high * 0.75], PITCH), hat([x, high * 0.86 + 0.02, s * r * 0.92], [0, 0.3, s], [1, -0.1 * i, 0], [0.16, 0.16, 0.24], GOLD, { glow: 0.12 })]; })),
  ...[1, -1].map((s) => hat([s * 0.56, 0.06, 0], [0, 1, 0], [-s, 0, 0], [0.24, 0.26, 0.24], PITCH)),
  hat([0.12, 0.24, 0.33], [0, 0, 1], [0, -1, 0], [0.42, 0.16, 0.2], RED, { team: true }), hat([0.12, 0.25, 0.36], [0, 0, 1], [0, -1, 0], [0.22, 0.14, 0.11], WHITE), hat([0.12, 0.36, 0.33], [0, 0, 1], [0, 1, 0], [0.18, 0.2, 0.2], RED, { team: true, wiggle: 0.3 })]);
/** For the ranks: tall, wider at the top, with a peak, a brass plate, cords, and a plume in the team's colour. */
const SHAKO = sized([...sides(0.31, 0.37, -0.04, 0.5, PITCH), ...flat(0.03, 0.37, 0.52, PITCH), ...hoop(0.385, 0.48, 0.07, RED, { more: { team: true } }), ...hoop(0.33, -0.02, 0.06, GOLD), ...peak(1, PITCH, 0.32, 0.17),
  hat([0, 0.22, 0.375], [0, 0, 1], [0, 1, 0], [0.42, 0.2, 0.26], GOLD, { glow: 0.2 }), ...[-2, -1, 0, 1, 2].map((i) => hat([i * 0.11, 0.33 - 0.07 * (1 - (i * i) / 4), 0.385 - Math.abs(i) * 0.035], [0, 0, 1], [1, i * 0.32, 0], [0.12, 0.12, 0.17], WHITE)),
  ...[0.56, 0.68, 0.8].map((u, i) => hat([0, u, 0.33], [0, 0, 1], [0, -1, 0], [0.42 - i * 0.08, 0.4 - i * 0.08, 0.24], i === 2 ? WHITE : RED, { team: i < 2, wiggle: 0.2 + i * 0.15 }))]);
// ---------- helmets for C-Day ----------
const DRAB = [0.34, 0.37, 0.22], NET = [0.24, 0.28, 0.17], GREY = [0.36, 0.41, 0.4], RUST = [0.29, 0.34, 0.33];
/** A round pot with a net over it, and a strap. */
const POT = sized([...dome(0.42, 0.42, DRAB), ...flat(0.38, 0.45, -0.05, DRAB.map((v) => v * 0.85)), ...hoop(0.43, 0.03, 0.05, NET, { thick: 0.4 }), ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU; return hat([Math.sin(a) * 0.3, 0.27, Math.cos(a) * 0.3], [Math.sin(a), 1, Math.cos(a)], [Math.cos(a), 0, -Math.sin(a)], [0.1, 0.14, 0.24], NET, { wiggle: 0.1 }); }), badge(1, 0.16, 0.42, 0.45, RED, { team: true })]);
/** The other side's: a low crown, a short visor, and a deep skirt that steps out over the sides and comes down over the back of the neck. */
const lowAt = (a) => 0.5 - 0.5 * Math.cos(a); // 0 at the front, 1 at the back
const SCUTTLE = sized([...dome(0.42, 0.36, GREY), ...hoop(0.425, 0.0, 0.1, GREY, { thick: 0.36 }),
  ...hoop(0.47, (a) => -0.1 - 0.05 * lowAt(a), 0.17, RUST, { thick: 0.4 }), ...hoop(0.54, (a) => -0.2 - 0.09 * lowAt(a), 0.16, RUST, { lie: 0.75, thick: 0.34, from: 0.75, to: TAU - 0.75 }), ...hoop(0.6, (a) => -0.25 - 0.1 * lowAt(a), 0.09, GREY.map((v) => v * 1.12), { lie: 0.5, thick: 0.3, from: 0.85, to: TAU - 0.85 }), // the skirt, and its rolled edge
  ...peak(1, RUST, 0.42, 0.16), ...[-1, 1].map((s) => hat([s * 0.43, 0.06, 0.05], [s, 0, 0], [0, 0, 1], [0.12, 0.12, 0.12], GREY.map((v) => v * 0.6))), badge(1, 0.13, 0.43, 0.4, RED, { team: true })]);
// ---------- for Cod Team Six ----------
const NIGHT = [0.085, 0.09, 0.105], WEB = [0.15, 0.155, 0.17];
/** A black plate carrier with pouches and a strap over each shoulder, and a low black helmet with a rail on either side. */
const slab = (z, a, over, size, tint, more) => ({ at: skinAt(z, a, over), out: [Math.sin(a), Math.cos(a), 0], back: [0, 0, 1], size, tint, plain: -1, ...more });
const CARRIER = [...sized([...dome(0.39, 0.33, NIGHT, { plain: -1 }), ...hoop(0.4, -0.02, 0.12, NIGHT, { thick: 0.22, more: { plain: -1 } }), // the helmet
  ...[-1, 1].flatMap((s) => [hat([s * 0.42, 0.05, 0.0], [s, 0, 0], [0, 0, -1], [0.16, 0.1, 0.46], WEB, { plain: -1 }), hat([s * 0.41, -0.12, -0.04], [s, 0, 0], [0, -1, 0], [0.3, 0.16, 0.24], WEB, { plain: -1 })]), hat([0, 0.12, 0.41], [0, 0, 1], [0, -1, 0], [0.3, 0.16, 0.2], WEB, { plain: -1 })]), ...fit([ // rails, ears, and what the tubes hang from
  ...both((s) => [slab(-0.055, s * 0.62, 0.012, [0.62, 0.14, 0.62], NIGHT), slab(-0.055, s * 1.5, 0.012, [0.78, 0.14, 0.6], NIGHT), slab(-0.055, s * 2.45, 0.012, [0.7, 0.14, 0.62], NIGHT)]), // the plates, flat against it
  ...both((s) => [-0.12, -0.06, 0.0].map((z) => slab(z, s * 1.95, 0.036, [0.2, 0.16, 0.2], WEB, { back: [0, 1, 0] }))), // three magazines to a side
  ...both((s) => [-0.115, -0.02].map((z) => ({ ...slab(z, s * 1.2, 0.03, [0.09, 0.06, 0.34], WEB), back: [0, 1, 0] }))), // webbing
  slab(-0.06, 0, 0.03, [0.34, 0.2, 0.5], WEB), slab(-0.13, 0, 0.055, [0.16, 0.1, 0.12], RED, { team: true, glow: 0.35 }), // a pack, and a patch that friends can see at night
])];
export const POTS = ['attacker', 'defender']; // for whoever attacks, and whoever defends
/** Nobody wins these, so they have names, not places in the list: Codterloo puts them on everyone. */
export const CHIEF = 'chief', RANKS = 'ranks';
const OUTFITS = [null, SANTA, SPIKES, FLAMES, HORNS, CROWN, PARTY, TOPHAT, SCARF, HALO, HELMET, cap(1), cap(-1), FEDORA, BERET, HARDHAT, CAPTAIN, COWBOY, CHEF, BEANIE, PHONES, WIZARD, SCHOLAR, GOWN, VIKING, PIRATE, TRAFFIC, FEZ, TINFOIL, BUCKET, BOBBLE, SOMBRERO, CAKE];
Object.assign(OUTFITS, { [CHIEF]: BICORNE, [RANKS]: SHAKO, [POTS[0]]: POT, [POTS[1]]: SCUTTLE, carrier: CARRIER });
export const SPECIAL = { gear: 'carrier', face: 'tubes' };
/** Those that stand up well above the head: the camera steps back for them. */
export const tall = (skin) => [6, 7, 9, 10, 13, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32].includes(skin?.gear);

// ---------- over the eyes ----------
const EYE = [0.114, 0.066, -0.392];
/** Cod in a ring round each eye, r metres out from it. */
const rims = (n, r, over, size, tint, more) => both((s) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return { at: [s * (EYE[0] + over), EYE[1] + (Math.sin(a) * r) / 3, EYE[2] + (Math.cos(a) * r) / 2.1], out: [s, 0, 0], back: [0, Math.cos(a), -Math.sin(a)], size, tint, plain: -1, ...more }; }));
/** Something round over each eye: three stout cod, one above the other. */
const panes = (over, r, tint, more) => both((s) => [[0, 1.95, 2.3], [0.5, 1.5, 2.1], [-0.5, 1.5, 2.1]].map(([up, w, l]) => ({ at: [s * (EYE[0] + over), EYE[1] + (up * r * 0.62) / 3, EYE[2] + (r * 0.12) / 2.1], out: [s, 0, 0], back: [0, 0, 1], size: [(r / 0.236) * w * 0.62, 0.2, r * l * (up ? 0.85 : 1)], tint, plain: -1, ...more })));
const glint = (over, size, tint, glow) => both((s) => [{ at: [s * (EYE[0] + over), EYE[1] + 0.026, EYE[2] - 0.022], out: [s, 0, 0], back: [0, 0.6, 1], size, tint, glow, plain: -1 }]);
const SKI = sized([
  ...panes(0.012, 0.2, [1, 0.5, 0.1], { glow: 0.2 }), ...glint(0.022, [0.2, 0.06, 0.2], [1, 0.95, 0.6], 0.5), // the glass, and the sky in it
  ...rims(11, 0.225, 0.008, [0.3, 0.3, 0.17], WHITE),
  ...[-1.5, -0.5, 0.5, 1.5].map((i) => ({ at: [i * 0.045, 0.125 - Math.abs(i) * 0.012, -0.405], out: [0, 1, -0.4], back: [1, -i * 0.12, 0], size: [0.34, 0.2, 0.2], tint: WHITE, plain: -1 })), // over the nose
  ...Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 4.6, z = -0.26; return { at: skinAt(z, a, 0.012), out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.55, 0.16, 0.27], tint: i % 2 ? [0.1, 0.78, 0.88] : [0.95, 0.25, 0.5], plain: -1 }; }), // the strap
]);
const SHADES = sized([
  ...panes(0.01, 0.185, [0.05, 0.05, 0.08]), ...glint(0.02, [0.12, 0.05, 0.15], [0.75, 0.88, 1], 0.4),
  ...both((s) => [-0.33, -0.28, -0.23].map((z) => ({ at: [s * 0.124, EYE[1] + 0.035, z], out: [0, 1, 0], back: [0, 0, 1], size: [0.12, 0.14, 0.15], tint: BLACK, plain: -1 }))),
  ...[-1, 0, 1].map((i) => ({ at: [i * 0.055, 0.12 - Math.abs(i) * 0.012, -0.4], out: [0, 1, -0.3], back: [1, -i * 0.2, 0], size: [0.18, 0.18, 0.22], tint: BLACK, plain: -1 })),
]);
/** Four green tubes: they see in the dark. */
const TUBES = sized([
  ...panes(0.03, 0.15, [0.25, 1, 0.45], { glow: 0.6 }), ...glint(0.045, [0.12, 0.05, 0.12], [0.8, 1, 0.85], 0.6), ...rims(8, 0.17, 0.02, [0.34, 0.5, 0.18], BLACK),
  ...both((s) => [{ at: [s * 0.075, 0.075, -0.45], out: [s * 0.3, 0, -1], back: [0, 0, 1], size: [0.24, 0.24, 0.3], tint: BLACK, plain: -1 }, { at: [s * 0.08, 0.075, -0.478], out: [0, 0, -1], back: [0, 1, 0], size: [0.15, 0.1, 0.14], tint: [0.25, 1, 0.45], glow: 0.6, plain: -1 }]),
  ...Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 4.6, z = -0.26; return { at: skinAt(z, a, 0.012), out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.55, 0.16, 0.27], tint: BLACK, plain: -1 }; }),
]);
/** A corn cod pipe: a bowl cut from a cob, small gold cod in rows, a thin dark stem in the corner of the mouth, and it is lit. */
const COB = [0.93, 0.76, 0.3], PIPE = fit([
  ...[0, 1, 2, 3].map((i) => ({ at: [0.03 + i * 0.02, -0.036 - i * 0.009, -0.418 - i * 0.013], out: [0, 1, 0], back: [-0.5, 0.12, 0.6], size: [0.05, 0.045, 0.085], tint: [0.2, 0.13, 0.08], plain: -1 })), // the stem
  ...[0, 1, 2, 3].flatMap((row) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + row * 0.4; return { at: [0.118 + Math.cos(a) * 0.034, -0.082 + row * 0.019, -0.474 + Math.sin(a) * 0.0135], out: [Math.cos(a), 0, Math.sin(a) * 0.6], back: [0, 1, 0], size: [0.055, 0.05, 0.075], tint: row % 2 ? COB : COB.map((v) => v * 0.86), plain: -1 }; })),
  { at: [0.118, -0.012, -0.474], out: [0, 1, 0], back: [0, 0, 1], size: [0.09, 0.04, 0.1], tint: [1, 0.4, 0.12], glow: 0.35, plain: -1 }, // the ember
  ...[0, 1, 2].map((i) => ({ at: [0.118 + Math.sin(i * 2) * 0.012, 0.03 + i * 0.045, -0.47 + i * 0.006], out: [0, 0, 1], back: [0.3, 1, 0], size: [0.05 + i * 0.03, 0.05 + i * 0.03, 0.12 + i * 0.03], tint: [0.8, 0.8, 0.78], wiggle: 0.5, plain: -1 })), // and its smoke
]);
/** A patch over one eye, and its band. */
const PATCH = sized([...[0.5, -0.1, -0.7].map((up) => ({ at: [EYE[0] + 0.014, EYE[1] + (up * 0.15) / 3, EYE[2]], out: [1, 0, 0], back: [0, 0, 1], size: [0.62, 0.2, 0.4 - Math.abs(up) * 0.1], tint: BLACK, plain: -1 })),
  ...Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 4.6, z = -0.29 - 0.03 * Math.sin(a); return { at: skinAt(z, a, 0.012), out: [Math.sin(a), Math.cos(a), 0], back: [Math.cos(a), -Math.sin(a), 0], size: [0.22, 0.14, 0.27], tint: BLACK, plain: -1 }; })]);
const TASH = [0.3, 0.18, 0.09], MOUSTACHE = sized([...both((s) => [[0.03, -0.022, 0.55, -0.15, 0.3], [0.075, -0.034, 0.46, 0.1, 0.28], [0.115, -0.022, 0.3, 0.7, 0.22]].map(([x, y, k, up, long]) => ({ at: [s * x, y, -0.478 + x * 0.25], out: [0, 0.3, -1], back: [s, up, 0.35], size: [k * 0.6, k, long], tint: TASH, plain: -1, wiggle: 0.15 })))]);
/** One round glass with a gold rim, and a chain that swings. */
const MONOCLE = sized([...rims(11, 0.19, 0.012, [0.24, 0.24, 0.16], GOLD, { glow: 0.15 }).filter((p) => p.at[0] > 0), ...glint(0.02, [0.12, 0.05, 0.15], [0.85, 0.95, 1], 0.5).filter((p) => p.at[0] > 0), ...[0, 1, 2, 3].map((i) => ({ at: [0.13 + i * 0.004, 0.0 - i * 0.032, -0.37 + i * 0.03], out: [1, 0, 0], back: [0, -1, 0.5], size: [0.08, 0.07, 0.14], tint: GOLD, glow: 0.15, plain: -1, wiggle: 0.4 }))]);
const OVER = { 1: SKI, 2: SHADES, 3: PIPE, 4: PATCH, 5: MOUSTACHE, 6: MONOCLE, tubes: TUBES };

/** Dress a cod in outfit number `gear`. at, turn, size: as given to put for the cod itself.
 *  team: a colour for the coat. bare: it has lost its hat. bend: how it is swimming, so the clothes
 *  move with it: [wiggle, speed, phase, time], as gl.js does for the body. face: what is over its eyes, or in its mouth. */
export function dress(list, gear, at, [yaw, pitch, roll], [w, h, l], { team, bare, bend, flash = 0, phase = 0, face = 0 } = {}) {
  const outfit = [...(OUTFITS[gear] ?? []), ...(OVER[face] ?? [])];
  if (!outfit.length) return;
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
    if (p.spin && bend) { // round and round, on the top of the head
      const a = bend[3] * p.spin + bend[2], [c, d] = [Math.cos(a), Math.sin(a)], turn = (v) => { const k = cross(TOP, v), m = (v[0] * TOP[0] + v[1] * TOP[1] + v[2] * TOP[2]) * (1 - c); return v.map((q, i) => q * c + k[i] * d + TOP[i] * m); };
      [bx, by, bz] = [turn(bx), turn(by), turn(bz)];
    }
    const o = to([(x * w) / 0.236, (p.at[1] * h) / 0.316, p.at[2] * l]), [a, b, c] = [bx, by, bz].map(to);
    const along = Math.abs(p.basis[2][2]) > 0.8 && !p.hat ? long : wide;
    put(list, [at[0] + o[0], at[1] + o[1], at[2] + o[2]], [Math.atan2(c[0], c[2]), -Math.asin(Math.max(-1, Math.min(1, c[1]))), Math.atan2(a[1], b[1])], [p.size[0] * wide, p.size[1] * wide, p.size[2] * along], (p.team && team) || p.tint, { wiggle: p.wiggle ?? 0, phase: phase + p.at[0] * 30, speed: 7, flash: Math.max(flash, p.glow ?? 0), plain: p.plain ?? 0, skin: p.team ? cloth : null });
  }
}
/** What comes off when somebody is codded: [colour, length, shape]. */
export const loosened = (gear, team) => (gear && gear !== 1 ? OUTFITS[gear]?.slice(0, 10).map((p) => [p.tint, 0.45, [0.4, 0.45]]) ?? [] : OUTFITS[gear] ? [[team ?? RED, 0.8, [0.55, 0.55]], [team ?? RED, 0.5, [0.48, 0.48]], [WHITE, 0.28, [0.9, 0.95]], ...Array.from({ length: 6 }, () => [WHITE, 0.38, [0.45, 0.4]])] : []);
