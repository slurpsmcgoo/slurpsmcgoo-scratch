const g = F.start({ map: 'codmandy', rules: F.L.LISTS.landing.of[0][0], skip: 36.309999999999995, seed: 5 });
window.LN = 3;
window.CRW = g.ents.filter((e) => e.boat && Math.floor((e.boat - 1) / 6) % 8 === 3 && Math.floor((e.boat - 1) / 48) === 0).map((e) => e.id);
window.RUNS = null;
window.EACH = () => {
  const t = g.t - (g.head || 0);
  CRW.forEach((id, i) => {
    const e = g.ents[id];
    if (t > 40.02 + [0.1, 0.28, 0.75, 1.15, 9, 9][i])
      F.once('k' + i, () => {
        if (!e.dead && !e.boat) {
          F.hit(id, 0.3, 0.1, 40);
          F.hit(id, -0.2, 0, 40);
          F.kill(id, 'mg', 40, {}, 0.4, 0.1);
        }
      });
  });
  if (t > 39.3) {
    window.RUNS ??= g.ents
      .filter((e) => !e.team && !CRW.includes(e.id) && e.id)
      .slice(0, 14)
      .map((e) => {
        e.bot = false;
        e.remote = true;
        e.boat = 0;
        e.ride = 0;
        e.tank = 0;
        e.aboard = 0;
        return e.id;
      });
    F.O = { x: g.map.front.craft.lanes[3] - 3.6, z: -66, a: Math.PI };
    const k = t - 40;
    RUNS.forEach((id, i) => {
      const r = [1.5, -1.6, 2.6, -2.8, 0.6, -3.9, 3.8, -0.8, 2.1, -4.9, 5, 0.2, -2.2, 3.2][i];
      F.put(id, 1 + (i % 7) * 1.7 + Math.max(0, k) * 4.7, r + Math.sin(t * 3 + i) * 0.25, Math.sin(t * 5 + i) * 0.15, { team: 0 });
      if (k > 0.6 + i * 0.19)
        F.once('r' + i, () => {
          F.hit(id, 0.2, 0, 40);
          F.kill(id, i % 4 === 3 ? 'nade' : 'mg', 40, {}, 0.2, 0.1);
        });
    });
    for (const [i, at, f, s] of [
      [0, 0.85, 13, -5],
      [1, 1.45, 17, 4.5],
      [2, 2.1, 22, -3],
      [3, 2.6, 25, 4],
    ])
      if (k > at)
        F.once('b' + i, () => {
          const q = F.p(f, s, 0.1);
          g.events.push({ type: 'boom', id: 40, x: q[0], y: q[1], z: q[2], nade: 900 + i, rocket: true });
          window.BUMP = true;
        });
  }
};
window.CAM = () => {
  const c = F.LD.craft(F.g, 0, LN),
    t = F.g.t - (F.g.head || 0);
  if (t < 40.0) {
    const sh = Math.sin(t * 41) * 0.006 + Math.sin(t * 23) * 0.008;
    return F.look([c.x + 0.1, c.y + 2.75, c.z - 2.3], [c.x + Math.sin(t * 0.9) * 0.15, c.y + 1.5 + sh, c.z + 4.5], Math.sin(t * 1.3) * 0.03, 1.15);
  }
  const k = t - 40;
  window.X0 ??= c.x;
  const p = Math.max(0, k - 0.6),
    z = -70.3 + p * 4.4 + F.ease(k / 0.9) * 1.2,
    y = Math.max(0.9, F.M.groundAt(F.g.map, X0, z) + 1.3) + 1.25 * (1 - F.ease((k - 0.2) / 0.9)) + Math.abs(Math.sin(k * 9)) * 0.12 * F.ease(k);
  return F.look([X0 + Math.sin(k * 2) * 0.3, y, z], [X0 + Math.sin(k * 1.6) * 1.2, y - 0.15 + Math.sin(k * 17) * 0.06, z + 8], Math.sin(k * 9) * 0.035, 1.2);
};
