// @scene
const SK = F.SK;
let k = 5;
const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
const all = [];
for (let j = -26; j <= 26; j++)
  for (let i = -46; i <= 46; i++) {
    const r = Math.hypot(i * 1.6, j);
    const s = SK.randomSkin(rnd);
    if (r < 16) {
      s.gear = rnd() < 0.6 ? 2 + Math.floor(rnd() * 31) : 0;
    } else {
      s.gear = 0;
      s.face = 0;
    }
    all.push([s, i * 2.35 + (j & 1 ? 1.1 : 0), j * 1.5]);
  }
all.sort((a, b) => Math.hypot(a[1], a[2]) - Math.hypot(b[1], b[2]));
window.SCENE = () => {
  const s = S0,
    u = E(s / 2.7),
    d = 2.6 * Math.pow(21, u),
    l = [];
  for (const [c, x, y] of all) {
    if (Math.abs(x) > d * 1.15 + 3 || Math.abs(y) > d * 0.66 + 2) continue;
    cod(l, c, [x, y + Math.sin(s * 3 + x) * 0.08, 0], [1.57 + Math.sin(s * 1.5 + x * 0.3) * 0.35, 0, 0], 0.95, { phase: x });
  }
  show(l, [], [0, 0, d], 0, 0, Math.sin(u * 3) * 0.05, 1.0, false, 0.05);
};
