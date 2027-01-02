// Off a ledge, firing all the way down, into the middle of a fight.
const g = F.start({ map: 'dunes', ghost: false, rules: { mode: 'solo', cods: 14, gold: 0, armor: 0 }, skip: 7, seed: 11 });
const at = [0, -1.5, 0, 5.4, 2.5]; window.say = JSON.stringify(at.map((v) => +v.toFixed(1)));
const [x, z, a, top, low] = at; F.O = { x, z, a }; window.NOGUN = false;
F.skins(g, 5); g.picks.length = 0;
const foes = g.ents.slice(1, 4), me = g.ents[0]; foes.forEach(F.hold);
const others = g.ents.slice(4); others.forEach((e, i) => { const p = F.p(9 + (i % 4) * 3, -9 + i * 2); Object.assign(e, { x: p[0], y: p[1], z: p[2], dead: 0, out: 9 }); });
window.EACH = (s) => {
  const t = Math.max(0, s - 0.5), y = Math.max(F.M.groundAt(g.map, ...[0, 2].map((i) => F.p(Math.min(-3.4 + s * 6.3, 6.2 + Math.max(0, s - 1.5) * 2.5), 0, 0, true)[i])), top + 5.2 * t - 7.5 * t * t) , ahead = -3.4 + s * 6.3, down = t > 0.9;
  const target = !foes[0].fin ? foes[0] : !foes[1].fin ? foes[1] : foes[2], p = F.p(Math.min(ahead, 6.2 + Math.max(0, s - 1.5) * 2.5), 0, 0, true);
  F.put(1, 11 - s * 1.2, -0.8 + Math.sin(s * 3) * 0.5, Math.PI + 0.5); F.put(2, 13.5 - s * 1.5, 4.2 - s, Math.PI - 0.6); F.put(3, 15, -4 + s, Math.PI + 0.3);
  const dx = target.x - p[0], dz = target.z - p[2], yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(target.y + 0.75 - y - 1.35, Math.hypot(dx, dz));
  window.YY = window.YY === undefined ? a : YY + Math.atan2(Math.sin(yaw - YY), Math.cos(yaw - YY)) * 0.3; window.PP = window.PP === undefined ? -0.1 : PP + (pitch - PP) * 0.3;
  Object.assign(me, { x: p[0], px: p[0], z: p[2], pz: p[2], y, py: y, vx: 0, vy: 0, vz: 0, grounded: down || t === 0, hp: 5, dead: 0, shield: 0, w: 0, mag: 20, yaw: YY, pitch: PP });
  Object.assign(F.C.input, { yaw: YY, pitch: PP, fire: s > 0.55 && s < 4, w: 0 });
  for (const [i, when] of [[1, 1.15], [2, 2.25], [3, 3.5]]) { const e = g.ents[i]; for (const d of [0.34, 0.18]) if (s > when - d) F.once(`h${i}${d}`, () => F.hit(i, d, 0.05)); if (s > when) F.once(`k${i}`, () => F.kill(i, 'shot', 0, {}, 0.3, 0.1)); }
};
