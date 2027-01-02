const g = F.start({ map: 'club', rules: { mode: 'party', cods: 12, song: 'techno' }, skip: 14, seed: 5 });
let T0 = 0;
window.EACH = (s) => {
  T0 = s;
};
window.CAM = () => F.look([5.4 - T0 * 2, 3.3, 5.6], [0, 3.1, 0], 0.06 * Math.sin(T0 * 2), 1.15);
