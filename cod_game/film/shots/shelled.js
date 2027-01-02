// The tallest building in Cod City, with somebody on every floor and on the roof, and artillery.
const g = F.start({ map: 'city', rules: { mode: 'teams', cods: 24 }, skip: 1, seed: 5 });
F.clear(g, Array.from({ length: 23 }, (_, i) => i + 1)); F.skins(g, 4);
const [B, f0] = F.houses(g).slice(0, 2).map((b) => [b, F.front(g, b).find((f) => f.n[1] && f.room < 30) ?? F.front(g, b)[0]])[0], roof = Math.max(...g.map.boxes.filter((b) => Math.abs(b.x - B.x) < 2 && Math.abs(b.z - B.z) < 2).map((b) => b.h)), step = roof / 6;
window.say = JSON.stringify([B.x, B.z, roof, f0]); const look = Math.atan2(-f0.n[0], -f0.n[1]);
let T0 = 0; window.RATE = () => 0.85;
const hits = [[0.35, -3, 2.6, 1], [0.95, 3.5, 4.4, 1], [1.5, -1, 1.5, 1], [2.05, 4.5, 2.4, 1], [2.55, -5, 4.2, 1], [3.0, 1, 3.4, 1], [3.45, -2, 5.6, 1], [3.9, 4, 1.4, 1]];
window.EACH = (s) => {
  T0 = s;
  for (let i = 1; i < 23; i++) { const top = i < 9, f = top ? 6 : 1 + (i % 5), e = g.ents[i]; if (e.fin) continue; F.stand(i, ...F.by(B, f0, -(top ? 1.2 + (i % 3) * 1.5 : 1.3), -f0.wide + 1.2 + ((i * 2.9) % (f0.wide * 2 - 2.4)) + Math.sin(s * 3 + i) * 0.4, f * step + (top ? 0.05 : 0.25)), look + Math.sin(s * 2 + i), { team: i % 2, w: i % 3 }); }
  for (const [at, x, f] of hits) if (s > at) F.once('h' + at, () => {
    const p = F.by(B, f0, 0.1, x, f * step); F.boom(...p, 1); F.boom(p[0] + 0.8, p[1] + 0.9, p[2], 1);
    for (let i = 1; i < 23; i++) { const e = g.ents[i]; if (!e.fin && Math.hypot(e.x - p[0], e.y - p[1], e.z - p[2]) < 3.6) F.kill(i, 'salvo', 23, {}, 0, 0, { blast: true }); }
  });
};
window.EXTRA = (list, glassy) => { for (const [at, x, f] of hits) { const left = at - T0; if (left > 0 && left < 0.5) { const u = [-0.6 * f0.n[0], -0.75, -0.6 * f0.n[1]], to = F.by(B, f0, 0, x, f * step); F.tracer(list, glassy, to.map((v, i) => v - u[i] * left * 90), u, 5, 0.3); } } };
window.CAM = () => F.look(F.by(B, f0, Math.min(15, f0.room - 1.2), -6 + T0 * 1.6, 9 + T0 * 0.5), [B.x, roof * 0.55, B.z], Math.sin(T0 * 41) * 0.006, 1.25);
