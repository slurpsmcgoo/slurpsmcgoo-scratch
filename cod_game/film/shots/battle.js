// Sixty-four of them, with everything they have got. They are put in two lines, some with rockets or a minigun, and from there on it is the game: every shot is one of theirs.
const g = F.start({ map: 'farm', rules: { ...F.L.LISTS.bighard.of[0][0], cods: 64 }, skip: 3, seed: 5 });
const room = (x, z) => { const y = F.M.groundAt(g.map, x, z) + 1.2; let least = 99; for (let i = 0; i < 24; i++) least = Math.min(least, F.S.rayWorld(g.map, x, y, z, Math.sin(i * 0.2618), 0, Math.cos(i * 0.2618), 60)); const h = []; for (let a = -20; a <= 20; a += 8) for (let b = -20; b <= 20; b += 8) h.push(F.M.groundAt(g.map, x + a, z + b)); const inWay = g.map.boxes.filter((b) => (b.bark || b.h > 3) && ((c) => c[0] > -28 && c[0] < 26 && Math.abs(c[1]) < 24)(((dx, dz) => [-Math.sin(0.6) * dx - Math.cos(0.6) * dz, Math.cos(0.6) * dx - Math.sin(0.6) * dz])(b.x - x, b.z - z))).length; return Math.min(least, 12) - inWay * 3 - (Math.max(...h) - Math.min(...h)) * 2.5; };
let best = [0, 0, -99]; const half = g.map.size - 34;
for (let x = -half; x <= half; x += 5) for (let z = -half; z <= half; z += 5) { const r = room(x, z); if (r > best[2]) best = [x, z, r]; }
F.O = { x: best[0], z: best[1], a: 0.6 };
const n = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
const arm = (e) => { if ([0, 3].includes((e.id >> 1) % 4)) Object.assign(e, { w: 2, rockets: 3 }); else if ((e.id >> 1) % 4 === 1) Object.assign(e, { w: 6, belt: 99, spin: 1 }); };
F.skins(g, 5);
g.ents.forEach((e, i) => {
  const t = i % 2, row = (i >> 1) % 4, q = F.p((t ? 1 : -1) * (8 + row * 3 + n(i, 1) * 2), ((i >> 3) - 3.5) * 4.4 + (n(i, 2) - 0.5) * 4);
  Object.assign(e, { off: false, dead: 0, out: 9, hp: 5, shield: 0, armor: 0, ride: 0, tank: 0, team: t, x: q[0], y: q[1], z: q[2], px: q[0], py: q[1], pz: q[2], vx: 0, vz: 0, yaw: F.O.a + (t ? 0 : Math.PI), bot: i > 0, remote: i === 0 }); arm(e);
});
for (const t of g.tanks) Object.assign(t, { by: -1, gun: -1 });
F.run(g, 0.55, () => g.ents.forEach((e) => { if (!e.dead) arm(e); }));
let T0 = 0;
window.EACH = (s) => { T0 = s; g.ents.forEach((e) => { if (!e.dead) arm(e); }); window.say = JSON.stringify([best.map(Math.round), g.ents.filter((e) => !e.dead && !e.off).length, g.shots.length, g.ents.filter((e) => e.w === 6).length]); };
window.CAM = () => F.cam([-25 + T0 * 9, -17 + T0 * 5, 11.5 - T0 * 1.8], [1 + T0 * 4, 1 + T0, 0], -0.07, 1.1);
