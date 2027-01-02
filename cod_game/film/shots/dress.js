// @scene
const SK = F.SK;
let k = 11;
const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
const gears = [6, 7, 10, 5, 13, 15, 16, 17, 18, 19, 21, 22, 24, 25, 26, 28, 29, 30, 31, 32];
window.looks = gears.map((g, i) => ({ ...(i < SK.THEMES.length ? SK.THEMES[i][1] : SK.randomSkin(rnd)), gear: g, face: i % 3 === 1 ? 1 + (i % 6) : 0 }));
window.info = String(SK.GEAR.length) + ' ' + SK.THEMES.length + ' ' + SK.GEAR.join();
window.SCENE = () => {
  const s = S0,
    n = Math.floor(s / 0.35714 + 1e-6),
    a = s - n * 0.35714,
    l = [],
    pop = 1 + 0.22 * Math.max(0, 1 - a * 6);
  cod(l, looks[n % looks.length], [0, -0.32, 0], [1.95 + s * 1.1, 0.05, Math.sin(s * 4) * 0.05], pop * 1.05);
  for (const q of [-1, 1])
    for (let i = 1; i < 4; i++)
      cod(
        l,
        looks[(n + i * 3 + (q > 0 ? 7 : 0)) % looks.length],
        [q * (1.6 + i * 1.35), -0.5 + Math.sin(s * 8.8 + i * q) * 0.1, -2.2 - i * 1.2],
        [Math.PI - q * 0.5 + Math.sin(s * 2 + i) * 0.2, 0, 0],
        0.9,
        { phase: i },
      );
  show(l, [], [0, 0.05, 2.9], 0, 0, 0, 1.0, false, 0.12);
};
