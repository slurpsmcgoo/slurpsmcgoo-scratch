// Sixty-four of them, with everything they have got.
const g = F.start({ map: 'farm', rules: { ...F.L.LISTS.bighard.of[0][0], cods: 64 }, skip: 42, seed: 5 });
let T0 = 0; const n = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
const live = g.ents.filter((e) => !e.dead && !e.off); let best = null, most = -1;
for (const e of live) { const c = live.filter((o) => Math.hypot(o.x - e.x, o.z - e.z) < 26).length + g.tanks.filter((t) => Math.hypot(t.x - e.x, t.z - e.z) < 28).length * 2; if (c > most) { most = c; best = e; } }
window.say = JSON.stringify([g.map.size, live.length, g.tanks.length, most, +best.x.toFixed(), +best.z.toFixed()]);
const A = Math.atan2(best.x, best.z), O = [best.x, F.M.groundAt(g.map, best.x, best.z), best.z]; F.O = { x: O[0], z: O[2], a: A };
// whoever is too far away to be seen joins in
const far = g.ents.filter((e) => e.id && !e.tank && !e.ride && (e.dead || e.off || Math.hypot(e.x - O[0], e.z - O[2]) > 30)).slice(0, 54);
far.forEach((e, i) => { F.hold(e); const q = F.p((i % 2 ? 1 : -1) * (4 + n(i, 1) * 13), (n(i, 2) - 0.5) * 30); Object.assign(e, { dead: 0, out: 9, off: false, hp: 5, x: q[0], y: q[1], z: q[2], px: q[0], pz: q[2], py: q[1], team: i % 2, yaw: A + (i % 2 ? 0 : Math.PI), bot: true, remote: false }); });
const armour = g.tanks.slice(0, 5); armour.forEach((t, i) => { const q = F.p([-12, 13, -8, 17, 15][i], [7, -6, -9, 6, 14][i]); Object.assign(t, { x: q[0], y: q[1], z: q[2], px: q[0], pz: q[2], wait: 0, dead: 0, hull: A + (i % 2 ? Math.PI : 0) + 0.2, gun: -1 }); });
F.skins(g, 5); F.run(g, 0.4);
window.EACH = (s) => {
  T0 = s;
  for (let i = 0; i < 9; i++) if (s > 0.25 + i * 0.45) F.once('b' + i, () => { const q = F.p((n(i, 5) - 0.5) * 26, (n(i, 6) - 0.5) * 30, 0.1); F.boom(...q, 0); });
  armour.forEach((t, i) => { for (const k of [0, 1, 2]) if (s > 0.35 + i * 0.27 + k * 1.5) F.once(`t${i}${k}`, () => { const w = t.hull, q = [t.x - Math.sin(w) * 5.5, t.y + 2, t.z - Math.cos(w) * 5.5]; F.boom(...q, 0); }); });
};
window.EXTRA = (list, glassy) => {
  const E = window.EYE ?? [0, 99, 0], close = (p) => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]) < 8; // nothing in front of the lens
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, a = F.p(side * (8 + n(i, 7) * 16), (n(i, 8) - 0.5) * 44, 1.2), b = F.p(-side * 20, (n(i, 9) - 0.5) * 40, 1), d = b.map((v, j) => v - a[j]), l = Math.hypot(...d), u = d.map((v) => v / l), go = ((T0 * 1.1 + n(i, 3)) % 1) * l * 1.6; if (go < l) F.tracer(list, glassy, a.map((v, j) => v + u[j] * go), u, 3.4, 0.09); }
  for (let i = 0; i < 7; i++) { const side = i % 2 ? 1 : -1, t = T0 * 0.9 + n(i, 11) * 2 - 1, a = F.p(side * 22, (n(i, 12) - 0.5) * 40, 1.5), b = F.p(-side * 18, (n(i, 13) - 0.5) * 40, 0.5), u0 = b.map((v, j) => v - a[j]), l = Math.hypot(...u0), u = u0.map((v) => v / l), k = (t % 1.6) * 34; if (t < 0 || k > l) continue; const at = (q) => a.map((v, j) => v + u[j] * q + (j === 1 ? Math.sin((q / l) * 3.1) * 3 : 0)); if (!close(at(k))) F.K.put(list, at(k), [Math.atan2(-u[0], -u[2]), 0.1, T0 * 8], [0.5, 0.55, 1.8], [1, 0.42, 0.32], { flash: 0.15 }); for (let j = 1; j < 14 && k - j * 1.1 > 0; j++) if (!close(at(k - j * 1.1))) F.K.put(list, at(k - j * 1.1), [j, T0 + j, j], [0.25 + j * 0.06, 0.25 + j * 0.06, 0.6 + j * 0.1], [0.86, 0.84, 0.8], { plain: -1 }); }
};
window.CAM = () => { const c = F.cam([-19 + T0 * 2.2, -15 + T0 * 4, 7.5 - T0 * 0.9], [3, 1, 0.5], Math.sin(T0 * 1.1) * 0.04, 1.1); window.EYE = c.eye; return c; };
