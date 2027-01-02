// @scene
window.SCENE = () => {
  const s = S0,
    l = [];
  F.K.writeTitle(l, s * 1 + 3, Math.max(0, 1 - s * 2));
  const d = 5.6 - 0.5 * E(s / 3) + 1.6 * Math.max(0, 1 - s * 7);
  show(l, [], [0, -0.35, d], 0, 0, 0, 1.0, false, 0.05);
};
