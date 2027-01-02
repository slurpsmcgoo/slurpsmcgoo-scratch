// @scene
const T = F.SK.THEMES,
  cast = [
    [T[1][1], 6, 0],
    [T[2][1], 10, 0],
    [T[4][1], 7, 6],
    [T[6][1], 16, 0],
    [T[3][1], 0, 2],
  ].map(([s, g, f]) => ({ ...s, gear: g, face: f }));
const bub = Array.from({ length: 46 }, (_, i) => ({ x: Math.sin(i * 7.3) * 3.6, z: -2 - ((i * 5.7) % 7), t: (i * 1.37) % 8.5, k: 0.05 + ((i * 13) % 10) / 55 }));
window.SCENE = () => {
  const s = S0,
    l = [],
    gl = [];
  for (const b of bub) {
    const a = s - b.t;
    if (a < 0) continue;
    const y = -3 + a * (1.1 + b.k * 3);
    if (y < 4) put(gl, [b.x + Math.sin(a * 3 + b.x) * 0.12, y, b.z], [a, a * 0.7, a], [b.k, b.k, b.k * 1.1], [0.75, 0.95, 1], { plain: 1, flash: 0.3 });
  }
  let x = 0,
    y = 0,
    z = -6,
    yaw = 1.5,
    roll = 0,
    pitch = 0;
  const run = E((s - 7.35) / 0.5);
  if (s < 2.4) {
    const k = E(s / 2.4);
    y = mx(-3.4, 0.1, k) + Math.sin(s * 2.6) * 0.12;
    roll = mx(2.9, 0, E((s - 0.9) / 1.3));
    yaw = 1.5 + Math.sin(s * 1.4) * 0.3;
  } else if (s < 4.1) {
    const k = E((s - 2.4) / 1.1);
    z = mx(-6, -1.72, k);
    y = mx(0.1, -0.1, k) + Math.sin(s * 2.6) * 0.03;
    yaw = mx(1.5, Math.PI, E((s - 2.3) / 0.8));
    roll = Math.sin(s * 2) * 0.12 + (s > 3.5 ? Math.sin((s - 3.5) * 9) * 0.1 : 0);
  } else {
    const k = E((s - 4.1) / 0.7);
    z = mx(-1.72, -4.6, k);
    yaw = Math.PI + (s > 6.0 && s < 7.1 ? Math.sin((s - 6) * 5.7) * 0.75 : 0);
    y = Math.sin(s * 2.6) * 0.1;
  }
  cod(l, null, [x, y - run * 0.5, z - run * 9], [yaw + run * 3.1, pitch, roll]);
  if (s > 3.3)
    for (let i = 0; i < 5; i++) {
      const a = s - 3.35 - i * 0.13;
      if (a > 0)
        put(
          gl,
          [0.05 * i + Math.sin(a * 5 + i) * 0.05, -0.05 + a * 1.5, mx(-1.0, -1.9, Math.min(1, a))],
          [a, a, 0],
          [0.09 + i * 0.03, 0.09 + i * 0.03, 0.1 + i * 0.03],
          [0.8, 0.97, 1],
          { plain: 1, flash: 0.3 },
        );
    }
  cast.forEach((c, i) => {
    const a = s - 4.5 - i * 0.22;
    if (a < 0) return;
    const X = [-2.1, 2.15, -3.7, 3.9, -0.2][i],
      Z = [-5, -5.2, -6.4, -6.6, -7.2][i],
      k = E(a / 0.5),
      over = Math.sin(Math.min(1, a / 0.9) * Math.PI) * 0.35;
    const gl2 = s > 6.0 && s < 7.1 ? Math.sin((s - 6) * 5.7 + i * 2) * 0.9 : 0;
    cod(
      l,
      c,
      [X + run * (i % 2 ? 6 : -6), mx(-4.5, [0.1, -0.15, 0.5, 0.6, 1.35][i], k) + over * (1 - k) + Math.sin(s * 2.6 + i) * 0.12, Z - run * 4],
      [Math.PI - X * 0.12 + gl2 + run * (i % 2 ? -1.6 : 1.6), 0, Math.sin(s * 2 + i) * 0.1],
      0.95,
      { phase: i * 2, speed: run > 0 ? 30 : 6 },
    );
  });
  window.GOG = s > 6.95 ? 1.5 * E((s - 6.95) / 0.12) : 0;
  for (const L of [l, gl])
    for (let i = 0; i < L.length; i += 24) {
      for (const j of [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]) L[i + j] *= 0.34;
    }
  show(l, gl, [0, 0, 0], 0, 0, 0, 0.95, true, -0.18);
};
