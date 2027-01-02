const g = F.start({ map: 'harbour', rules: { mode: 'zombies', cods: 4 }, skip: 6, seed: 5, ghost: true });
let T0 = 0;
const Z = await import('/zombies.js');
g.wave.rest = 0.1;
F.run(g, 12);
const zs = g.ents.filter((e) => e.zombie && !e.off && !e.dead);
const ln = F.lane(g, 16, 4);
F.O = { x: ln[1], z: ln[2], a: ln[3] };
window.info = JSON.stringify([zs.length, ln[0]]);
const kinds = [Z.BOSS, Z.CRAB, Z.SPITTER, Z.PUFFER, 0, 0, Z.EEL, 0];
window.EACH = (s) => {
  T0 = s;
  zs.slice(0, 8).forEach((e, i) => {
    const b = i === 0;
    F.put(e.id, (b ? 11 : 6.5 + (i % 3) * 1.6) - s * (b ? 1.3 : 1.9), b ? 0 : (i - 4) * 1.5, Math.PI + Math.sin(i) * 0.2, {
      big: b ? 2.4 : 1.1,
      score: kinds[i],
      hp: 50,
    });
    e.zombie = true;
  });
};
window.CAM = () => F.cam([-0.5 - T0 * 0.6, 0.3, 1.5], [9, 0, 2.4], 0.05 * Math.sin(T0 * 2), 1.2);
