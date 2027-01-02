// @sea
// A cod, going nowhere, near the bottom. Nothing happens.
stone(-0.7, 0.5, 0.35); stone(1.6, -0.9, 0.55); stone(3.1, 0.3, 0.3);
window.SCENE = () => {
  const s = S0, bits = [], cods = [], x = -1.1 + s * 0.34, z = -0.45 + Math.sin(s * 0.4) * 0.08, y = floorOf(x, z) + 0.3 + Math.sin(s * 0.9) * 0.03;
  fish(cods, x, y, z, -HALF + Math.sin(s * 0.5) * 0.12, 0.42, { beat: 4.2, roll: Math.sin(s * 0.8) * 0.06 });
  for (let i = 0; i < 5; i++) { const a = 0.6 + (i / 5) * TAU, X = 0.35, Z = 0.25; put(bits, [X - Math.sin(a) * 0.05, floorOf(X, Z) + 0.012, Z - Math.cos(a) * 0.05], [a, 0, 0], [0.016, 0.016, 0.12], [0.6, 0.44, 0.34], { wiggle: 0.5, phase: s + i, speed: 0, plain: 1 }); } // somebody who has even less to do
  const ex = x + 0.25 - s * 0.03, ez = z + 0.95;
  sea([ex, floorOf(ex, ez) + 0.34, ez], Math.sin(s * 0.3) * 0.05 - 0.05, -0.06, 0, 0.62, bits, cods);
};
