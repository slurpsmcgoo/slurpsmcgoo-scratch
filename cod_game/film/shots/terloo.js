// Thirty-two against thirty-two, two rows a side. The front rows fire and go in with the codonet; the second rows fire past them; then they meet.
// On an open field, made with the map maker, since everywhere else has something standing in the way.
const wood = []; for (let i = 0; i < 11; i++) wood.push(['tree', -27 + i * 5.4, -29 - (i * 7) % 4, 0, 0, i % 3], ['hedge', -25 + i * 5, -24, 0, 0, 4, 1]);
const field = F.MADE.openMade({ ...F.MADE.blank(36, 0), name: 'Codterloo', twin: false, things: [...wood, ['house', 22, -31, 0, 0, 0, 2, 0], ['spawn', -30.5, 30.5, 0], ['spawn', 30.5, 30.5, 0]] });
const g = F.stage({ map: field.id, rules: { ...F.L.LISTS.terloo.of[0][0], mode: 'teams', cods: 64 }, lane: [1, -22 / 2, 0, -Math.PI / 2] });
let T0 = 0; const n = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
const GAP = 22, CHARGE = 0.95, SECOND = 1.75, MEET = CHARGE + GAP / 2 / 6.2;
const volley = (i, when, far) => { if (T0 > when) F.once('v' + i, () => { const e = g.ents[i], a = F.p(far, (i % 16) * 1.08 - 8.1 + n(i, 3), 0.9); g.events.push({ type: 'snipe', id: i, ball: 1, x: e.x, y: e.y + 1, z: e.z, tx: a[0], ty: a[1], tz: a[2] }); window.BUMP = true; }); };
window.EACH = (s) => {
  T0 = s;
  for (let i = 0; i < 64; i++) {
    const side = i >> 5, row = (i >> 4) & 1, k = i % 16, way = side ? -1 : 1, e = g.ents[i]; if (e.fin) continue;
    const go = row ? 0 : Math.max(0, s - CHARGE - n(i, 1) * 0.25), run = Math.min(GAP / 2 - 0.9 + n(i, 2) * 1.2, go * 6.2), from = side ? GAP : 0;
    F.put(i, from + way * (run - row * 2.3), k * 1.08 - 8.1 + (row ? 0.5 : 0) + Math.sin(go * 3 + i) * 0.15 * Math.min(1, go), (side ? Math.PI : 0) + Math.sin(s * 9 + i) * 0.1 * Math.min(1, go * 2), { w: 10, team: side, flint: 9, lift0: run > 0 ? Math.abs(Math.sin(go * 10 + i)) * 0.14 : 0 });
    e.remote = true;
    volley(i, row ? SECOND + (k * 5 % 16) * 0.022 : 0.3 + (k * 7 % 16) * 0.02 + side * 0.03, side ? 0 : GAP);
  }
  const fall = (i, when, how) => { if (s > when) F.once('k' + i, () => { if (!g.ents[i].fin) F.kill(i, how, i < 32 ? 40 : 8, {}, 0.1, 0.1); }); };
  [2, 7, 11, 14].forEach((k, j) => { fall(k, 0.5 + j * 0.05, 'musket'); fall(32 + ((k * 3) % 16), 0.47 + j * 0.06, 'musket'); });
  [18, 25, 29].forEach((k, j) => { fall(k, 0.55 + j * 0.05, 'musket'); fall(48 + (k % 16), 0.5 + j * 0.05, 'musket'); });
  [4, 9, 13].forEach((k, j) => { fall(k, 1.95 + j * 0.05, 'musket'); fall(32 + k + 1, 1.92 + j * 0.06, 'musket'); });
  for (let k = 0; k < 16; k++) { const loser = (k % 2 ? 32 : 0) + k; fall(loser, MEET + 0.12 + n(k, 5) * 1.1, 'codonet'); if (s > MEET + n(k, 6) * 0.9) F.once('s' + k, () => { for (const i of [k, 32 + k]) if (!g.ents[i].fin) g.events.push({ type: 'slap', id: i }); }); }
};
window.CAM = () => { const k = F.ease((T0 - 1.0) / 2.0); return F.cam([F.mix(11, 8.2, k) + Math.sin(T0) * 0.2, F.mix(16.5, 10.0, k), F.mix(5.2, 1.5, k)], [11, F.mix(1, 1.5, k), F.mix(0.4, 0.9, k)], 0.02 + Math.sin(T0 * 23) * 0.004 * k, F.mix(1.15, 1.2, k)); };
