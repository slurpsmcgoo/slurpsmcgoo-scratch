// In the craft, and out of it. Only those who were aboard come out.
const g = F.start({ map: 'codmandy', rules: F.L.LISTS.landing.of[0][0], skip: 35.27, seed: 5 });
window.LN = 3;
window.CRW = g.ents.filter((e) => e.boat && Math.floor((e.boat - 1) / 6) % 8 === 3 && Math.floor((e.boat - 1) / 48) === 0).map((e) => e.id);
window.SEAT = CRW.map((id) => (g.ents[id].boat - 1) % 6);
window.EACH = () => {
  const t = g.t - (g.head || 0);
  if (t > 40.0) CRW.forEach((id, i) => { // two by two, those in front first
    const e = g.ents[id], s0 = SEAT[i], row = s0 >> 1, side = s0 % 2 ? 1 : -1, c = window.C0 ??= { ...F.LD.craft(g, 0, LN) };
    e.bot = false; e.remote = true;
    const go = Math.max(0, t - 40.32 - row * 0.2 - (s0 % 2) * 0.07), run = go * 5.6 * Math.min(1, 0.55 + go), x = c.x + side * 0.62 + side * Math.max(0, run - 4) * 0.16, z = c.z + 1.5 - row * 1.45 + run;
    e.boat = 0; if (!e.fin) F.stand(id, x, Math.max(z < c.z + 3.2 ? c.y + 0.2 : -9, F.M.groundAt(g.map, x, z)) + Math.abs(Math.sin(go * 9 + s0)) * 0.16, z, Math.PI + Math.sin(go * 7 + s0) * 0.12, { team: 0 });
    const falls = [0.72, 1.5, 2.5, 9, 3.3, 9][s0];
    if (t > 40 + falls) F.once('k' + i, () => { F.hit(id, 0.3, 0.1, 40); F.hit(id, -0.2, 0, 40); F.kill(id, 'mg', 40, {}, 0.4, 0.1); });
  });
  const k = t - 40;
  F.O = { x: g.map.front.craft.lanes[3] - 3.6, z: -66, a: Math.PI };
  for (const [i, at, f, s] of [[0, 1.0, 9, -5], [1, 1.9, 14, 4.5], [2, 2.7, 18, -4], [3, 3.5, 22, 4]]) if (k > at) F.once('b' + i, () => F.boom(...F.p(f, s, 0.1), 0));
};
const n = (i, q) => { const v = Math.sin(i * 12.99 + q * 78.2) * 43758.5; return v - Math.floor(v); };
window.EXTRA = (list, glassy) => { // what comes the other way
  const k = F.g.t - (F.g.head || 0) - 40; if (k < 0.05) return;
  for (let i = 0; i < 16; i++) { const a = F.p(52, (i % 2 ? 1 : -1) * 13 + n(i, 1) * 3, 7), b = F.p(-4 + k * 4, (n(i, 2) - 0.5) * 7, 0.4 + n(i, 3) * 2), d = b.map((v, j) => v - a[j]), l = Math.hypot(...d), u = d.map((v) => v / l), go = ((k * 1.3 + n(i, 4)) % 1) * 90; if (go < l) F.tracer(list, glassy, a.map((v, j) => v + u[j] * go), u, 4, 0.08); }
};
window.CAM = () => {
  const c = F.LD.craft(F.g, 0, LN),
    t = F.g.t - (F.g.head || 0);
  if (t < 40.0) {
    const sh = Math.sin(t * 41) * 0.006 + Math.sin(t * 23) * 0.008;
    return F.look([c.x + 0.1, c.y + 2.75, c.z - 2.3], [c.x + Math.sin(t * 0.9) * 0.15, c.y + 1.5 + sh, c.z + 4.5], Math.sin(t * 1.3) * 0.03, 1.15);
  }
  const k = t - 40, p = Math.max(0, k - 1.15), on = F.ease((k - 0.9) / 1.3); // and out behind the last of them
  window.X0 ??= c.x; window.Z0 ??= c.z - 2.3; window.Y0 ??= c.y + 2.75;
  const x = X0 + 1.9 * F.ease((k - 2.2) / 1.6), z = Z0 + p * 4.2 * Math.min(1, 0.4 + p), y = F.mix(Y0, F.M.groundAt(F.g.map, x, z) + 1.75, on) + Math.abs(Math.sin(k * 9)) * 0.1 * on;
  return F.look([x + Math.sin(k * 2) * 0.1 * on, y, z], [x + Math.sin(k * 1.6) * 0.5 * on, F.mix(c.y + 1.5, y - 0.35, on) + Math.sin(k * 17) * 0.05 * on, z + 7], Math.sin(k * 9) * 0.03 * on, 1.2);
};
