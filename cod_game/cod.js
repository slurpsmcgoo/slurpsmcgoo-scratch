// The one and only model in the game: an Atlantic cod. Nose at z = -0.5, tail at
// z = 0.5, one unit long. Everything on screen is this mesh, moved and stretched.
// Each vertex: position, normal, part (0 body, 1 fin, 2 eye white, 3 pupil).

/** detail: how many sides the body has. The floor's cod can skip their eyes. far: for a long way off, where only the shape,
 *  the tail and the eyes can be made out. */
export function codMesh(detail = 10, eyes = true, far = false) {
  const out = [];
  const tri = (a, b, c, part, normal) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const flat = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const p of [a, b, c]) {
      const n = normal ? normal(p) : flat;
      const l = Math.hypot(...n) || 1;
      out.push(...p, n[0] / l, n[1] / l, n[2] / l, part);
    }
  };

  // Body: rings from nose to the root of the tail. [z, half height, half width, centre y]
  const rings = [[-0.5, 0.012, 0.012, -0.012], [-0.47, 0.058, 0.05, -0.008], [-0.4, 0.105, 0.085, 0], [-0.28, 0.145, 0.115, 0], [-0.12, 0.158, 0.118, -0.004], [0.06, 0.125, 0.092, 0], [0.22, 0.072, 0.05, 0.006], [0.36, 0.036, 0.024, 0.008], [0.41, 0.036, 0.014, 0.008]];
  const at = (r, i) => {
    const a = (i / detail) * Math.PI * 2;
    return [Math.sin(a) * r[2], r[3] + Math.cos(a) * r[1], r[0]];
  };
  const round = (r) => (p) => [p[0] / r[2] ** 2, (p[1] - r[3]) / r[1] ** 2, p[2] < -0.46 ? -30 : 0];
  if (far) rings.splice(0, rings.length, rings[0], rings[3], rings[5], [0.42, 0.03, 0.02, 0]);
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < detail; i++) {
      const [a, b, c, d] = [at(rings[k], i), at(rings[k], i + 1), at(rings[k + 1], i), at(rings[k + 1], i + 1)];
      const n = (p) => round(p[2] === rings[k][0] ? rings[k] : rings[k + 1])(p);
      tri(a, c, b, 0, n);
      tri(b, c, d, 0, n);
    }

  // Fins are thin wedges, so they catch light on both sides.
  const fin = (points) => {
    for (let i = 1; i + 1 < points.length; i++) for (const s of [1, -1]) {
      const p = [points[0], points[i], points[i + 1]].map(([y, z, x = 0]) => [x + s * 0.004, y, z]);
      tri(p[0], p[s > 0 ? 1 : 2], p[s > 0 ? 2 : 1], 1, () => [s, 0.35, 0]);
    }
  };
  if (far) {
    for (const p of [[[0.13, -0.22], [0.235, -0.1], [0.09, 0.14]], [[-0.1, 0], [-0.19, 0.1], [-0.05, 0.2]], [[0, 0.38], [0.13, 0.5], [-0.12, 0.5]]]) tri(...p.map(([y, z]) => [0, y, z]), 1, () => [1, 0.35, 0]);
    if (eyes) for (const s of [1, -1]) for (const [r, x, part] of [[0.055, 0.1, 2], [0.027, 0.112, 3]]) { const q = [0, 1, 2, 3, 4, 5].map((k) => [s * x, 0.064 + Math.sin(k * 1.0472) * r * 1.1, -0.39 + Math.cos(k * 1.0472) * r * 1.1]); for (let k = 1; k < 5; k++) tri(q[0], q[k], q[k + 1], part, () => [s, 0, 0]); }
    return new Float32Array(out);
  }
  fin([[0.13, -0.24], [0.245, -0.14], [0.2, -0.06], [0.14, -0.05]]); // three on the back
  fin([[0.13, -0.03], [0.215, 0.05], [0.16, 0.13], [0.09, 0.14]]);
  fin([[0.08, 0.16], [0.145, 0.23], [0.095, 0.32], [0.04, 0.33]]);
  fin([[-0.12, 0.0], [-0.195, 0.09], [-0.12, 0.16], [-0.07, 0.15]]); // two below
  fin([[-0.06, 0.18], [-0.13, 0.25], [-0.07, 0.33], [-0.03, 0.32]]);
  fin([[0.008, 0.38], [0.13, 0.5], [0.06, 0.485], [0.008, 0.48], [-0.045, 0.485], [-0.115, 0.5]]); // square tail
  for (const s of [1, -1]) { // one on each side
    const p = [[s * 0.1, -0.03, -0.24], [s * 0.21, -0.07, -0.1], [s * 0.17, -0.11, -0.07], [s * 0.105, -0.07, -0.2]];
    for (const side of [1, -1]) { tri(p[0], p[1], p[2], 1, () => [s * 0.4, side, 0]); tri(p[0], p[2], p[3], 1, () => [s * 0.4, side, 0]); }
  }
  // The barbel: the little whisker on a cod's chin.
  tri([-0.012, -0.066, -0.445], [0.012, -0.066, -0.445], [0, -0.15, -0.425], 1);
  tri([0, -0.066, -0.455], [0, -0.066, -0.432], [0, -0.15, -0.425], 1);

  // Big cartoon eyes.
  const ball = (cx, cy, cz, r, part) => {
    const n = (p) => [p[0] - cx, p[1] - cy, p[2] - cz];
    const S = detail > 8 ? 8 : 4, T = detail > 8 ? 6 : 3;
    const pt = (i, j) => {
      const a = (i / S) * Math.PI * 2, b = (j / T) * Math.PI;
      return [cx + r * Math.sin(b) * Math.cos(a), cy + r * Math.cos(b), cz + r * Math.sin(b) * Math.sin(a)];
    };
    for (let j = 0; j < T; j++) for (let i = 0; i < S; i++) {
      tri(pt(i, j), pt(i + 1, j), pt(i, j + 1), part, n);
      tri(pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), part, n);
    }
  };
  if (eyes) for (const s of [1, -1]) {
    ball(s * 0.07, 0.062, -0.385, 0.05, 2);
    ball(s * 0.093, 0.068, -0.412, 0.026, 3);
  }
  return new Float32Array(out);
}

/** The cod copter, the same way: a cod with blades, a tail rotor and something to land on. */
export const copterIcon = `<svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="#2a1c10" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path fill="#dfe3ea" d="M2 9c12-7 30-6 44-2 14-4 34-5 50 2-16 6-36 5-50 1C32 14 14 15 2 9z"/><path fill="none" stroke-width="5" d="M46 10v12"/>
<path fill="#6f9a5a" d="M4 42C8 26 24 21 44 22c18 1 26 7 34 12l16-13v25l-16-6c-10 8-20 14-36 15C20 57 8 53 4 42z"/><path fill="#fff4dc" stroke="none" d="M7 45c12 3 32 3 52 0-10 6-14 8-24 8-17 1-25-3-28-8z"/>
<path fill="none" d="M20 56v8M50 55v9M10 65h52M4 44h9"/><circle cx="23" cy="35" r="7" fill="#fff"/><circle cx="21" cy="35" r="3" fill="#2a1c10"/></g></svg>`;
/** Three shells coming down, each a cod on its nose. */
export const tankIcon = `<svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="#2a1c10" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M58 24l34-9 5 7-34 12z" fill="#8a96a3"/><path d="M28 34c2-14 14-20 26-18 10 2 15 9 14 18z" fill="#9aa85c"/><path d="M6 44c10-14 60-14 84 0l8-7-2 10 3 9-9-6C66 58 16 58 6 44z" fill="#7e8f49"/><circle cx="24" cy="41" r="4" fill="#fff"/><circle cx="23" cy="41" r="1.4" fill="#2a1c10"/>
${[16, 34, 52, 70].map((x) => `<ellipse cx="${x + 3}" cy="59" rx="9" ry="6" fill="#59636e"/>`).join('')}</g></svg>`;
export const salvoIcon = `<svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="#2a1c10" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
${[[20, 0, '#ff8a5c'], [50, 10, '#ff5a3d'], [80, 2, '#ff8a5c']].map(([x, y, c]) => `<path fill="${c}" d="M${x - 9} ${y + 3}l9 9 9-9v8l-4 5c7 10 6 24-5 34-11-10-12-24-5-34l-4-5z"/><circle cx="${x + 3}" cy="${y + 40}" r="4.5" fill="#fff"/><circle cx="${x + 3}" cy="${y + 42}" r="2" fill="#2a1c10"/>`).join('')}</g></svg>`;
/** The same fish as a flat drawing, for buttons and gauges. Faces left. */
/** Small, for beside a name: a cod with an aerial and a square eye, because nobody is in there. In the colour of the words. */
export const botIcon = '<svg class="bot-mark" viewBox="0 0 34 26" role="img" aria-label="bot"><path fill="currentColor" d="M1 17c0-5 5-8 11-8 5 0 9 3 12 6l8-6-2 8 2 8-8-5c-3 3-7 5-12 5C6 25 1 22 1 17z"/><path d="M12 10V4" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="3" r="2.6" fill="currentColor"/><path fill="#04121c" d="M6 13h5v5H6z"/></svg>';
export const codIcon = (body = '#c98f3c', extra = '') => `<svg viewBox="0 0 100 54" aria-hidden="true" ${extra}>
<g stroke="#2a1c10" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path fill="${body}" d="M85 26 98 10l-3 17 3 18-13-14z"/><path fill="${body}" d="M28 11 38 1l8 5 1 6zM50 11l9-8 7 6 1 8zM70 18l7-7 6 6v8zM50 44l6 9 8-5v-9zM68 38l5 9 8-7v-7z"/>
<path fill="#000" stroke="none" opacity=".3" d="M87 26 97 13l-3 14 3 15-10-11zM30 11 38 3l6 4 1 4zM52 11l7-6 6 5v6zM71 18l6-5 4 5v6zM52 44l4 7 6-4v-7zM70 38l3 7 6-6v-5z"/>
<path fill="${body}" d="M5 30 8 20l9-8 14-4 17 1 17 6 16 8 6 2v6l-9 3-16 7-17 5-18-1-13-4z"/>
<path fill="#000" stroke="none" opacity=".14" d="M6 27l30 1 50 1v2l-9 3-16 7-16 4-18-1-13-4-7-8z"/>
<path fill="#f6ecd8" stroke="none" d="M8 34l22 3 30-1 17-3-16 7-16 4.5-17-1-13-4z"/>
<g fill="#000" stroke="none" opacity=".3"><circle cx="40" cy="14" r="1.7"/><circle cx="47" cy="15" r="1.7"/><circle cx="55" cy="18" r="1.7"/><circle cx="44" cy="28" r="1.7"/><circle cx="52" cy="29" r="1.7"/><circle cx="60" cy="30" r="1.7"/><circle cx="68" cy="30" r="1.5"/><circle cx="64" cy="21" r="1.5"/></g>
<path fill="none" stroke="#fff4dc" stroke-width="2.2" d="M35 20l22 3 28 5"/><path fill="none" stroke-width="3" d="M6 31l10 1"/><path fill="#2a1c10" d="M38 34l15 7-4 3-13-6z"/>
<ellipse cx="10" cy="17" rx="4.5" ry="6" fill="#fff"/><ellipse cx="23" cy="19" rx="7.5" ry="8.5" fill="#fff"/><ellipse cx="8.5" cy="17" rx="1.5" ry="3" fill="#2a1c10"/><ellipse cx="21.5" cy="19" rx="3" ry="4.6" fill="#2a1c10"/></g></svg>`;
