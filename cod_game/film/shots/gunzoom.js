// @scene
// A perfectly ordinary rifle. Closer.
const { modernGun } = F.P, wrap = null;
window.SCENE = () => {
  const l = [], k = E((S0 - 0.25) / 0.75);
  modernGun(l, 3, [0, 0, 0], -Math.PI / 2 + 0.12 - k * 0.25, 0.05, 1, [0, 1, 0], { lit: true, wrap });
  show(l, [], [mx(0.1, 0.36, k), mx(0.05, 0.05, k), mx(1.75, 0.62, k)], 0, 0, 0.1 * k, 0.9, false, 0.1);
};
