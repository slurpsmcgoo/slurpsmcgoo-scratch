const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 16 }, skip: 1, seed: 5 });
const ss = (await import('/fall.js'))
  .storeysOf(g.map)
  .filter((s) => s.ground)
  .sort((a, b) => b.above.length - a.above.length);
const s = ss[window.SI || 0];
g.blame = 1;
window.B = s;
for (const [of] of s.props) {
  const b = g.map.whole.boxes[of];
  F.S.blow(g, b.x, s.low + 1.2, b.z, false, 1);
  if (g.falls.length) break;
}
let T0 = 0;
window.EACH = (t) => {
  T0 = t;
};
window.CAM = () => {
  const a = 0.62 + T0 * 0.07,
    r = s.w + 15;
  return F.look([s.x + Math.sin(a) * r, 2.0 + T0 * 0.6, s.z + Math.cos(a) * r], [s.x, 6.5 - T0 * 0.8, s.z], 0, 1.15);
};
