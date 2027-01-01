// The map in the corner, and the bigger one you pick your way back from. Your own home is always at the bottom.
import { groundAt } from './maps.js';
import { homeward, letter, ringOf } from './sectors.js';

export const TEAM = ['#ea4a42', '#4a7df2', '#e8b71c', '#35a853'], PALE = ['#ff938c', '#8fb1ff', '#ffe07a', '#8fe3a4'];
const NOBODY = '#e9e4d4';
const grounds = new WeakMap(); // arena → its picture from above
/** The arena from above: ground, rock, and whatever stands on it, paler the higher it is. */
function ground(whole) {
  if (!grounds.has(whole)) {
    const c = document.createElement('canvas'), n = (c.width = c.height = 400), k = n / (whole.size * 2), p = c.getContext('2d');
    const at = (v) => (v + whole.size) * k, css = (rgb, by) => `rgb(${rgb.map((v) => Math.round(Math.max(0, Math.min(1, v * by)) * 255)).join()})`;
    for (let j = 0; j < 80; j++) for (let i = 0; i < 80; i++) { const x = ((i + 0.5) / 40 - 1) * whole.size, z = ((j + 0.5) / 40 - 1) * whole.size; p.fillStyle = css(whole.paint?.(x, z) ?? whole.floor, 0.55 + Math.min(0.35, groundAt(whole, x, z) * 0.05)); p.fillRect(i * 5, j * 5, 5.5, 5.5); }
    for (const b of [...whole.boxes].sort((a, q) => a.h - q.h)) if (!b.roof) { p.fillStyle = b.rock ? '#0b1a26' : b.leaf ? '#3f7a3a' : `rgba(225,220,205,${Math.min(0.95, 0.35 + b.h * 0.045)})`; p.fillRect(at(b.x - b.w), at(b.z - b.d), Math.max(1.6, b.w * 2 * k), Math.max(1.6, b.d * 2 * k)); }
    grounds.set(whole, c);
  }
  return grounds.get(whole);
}
/** How far it is turned for a team, in quarters, so that its home is at the bottom. */
const quarters = (g, team) => { const [x, z] = homeward(g, team); return Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : z > 0 ? 0 : 2; };
/** Where a place is on it, from 0 to 1 across and down. */
export const onPlan = (g, team, x, z) => [[x, z], [-z, x], [-x, -z], [z, -x]][quarters(g, team)].map((v) => 0.5 + (v / g.map.size) * 0.5);
/** And back: the place in the arena at u, v. */
export const offPlan = (g, team, u, v) => { const [a, b] = [u, v].map((n) => (n - 0.5) * 2 * g.map.size), [x, z] = [[a, b], [b, -a], [-a, -b], [-b, a]][quarters(g, team)]; return { x, z }; };
/** Draw it. me: who for. want: the place picked to come back to, on the big one. strike: where the big guns are pointed, if they are, and foes: others to show then. */
export function drawPlan(c, g, me, { big = false, want, team = me.team, watching = false, strike = null, foes = [] } = {}) {
  const n = c.width, p = c.getContext('2d'), { map } = g, turn = (quarters(g, team) * Math.PI) / 2, at = (x, z) => onPlan(g, team, x, z).map((v) => v * n), unit = n / (big ? 300 : 110);
  p.setTransform(1, 0, 0, 1, 0, 0);
  p.clearRect(0, 0, n, n);
  p.save();
  p.translate(n / 2, n / 2); p.rotate(turn); p.translate(-n / 2, -n / 2);
  p.drawImage(ground(map.whole ?? map), 0, 0, n, n);
  p.restore();
  const dot = (x, y, r, fill, edge = '#04121c', line = 1.5) => { p.beginPath(); p.arc(x, y, r, 0, 7); p.fillStyle = fill; p.fill(); if (edge) { p.lineWidth = line * unit; p.strokeStyle = edge; p.stroke(); } };
  for (const e of g.ents) if (!e.off && !e.dead && e !== me && (watching || e.team === me.team)) dot(...at(e.x, e.z), (big ? 3.2 : 2.1) * unit, TEAM[e.team] ?? NOBODY, '#fff', 0.7);
  for (const t of g.tanks ?? []) if (t.hp > 0 && !(t.wait > 0) && (t.by < 0 || watching || t.by === me.id || g.ents[t.by].team === me.team)) { // a small square, for one that is free or ours
    const [x, y] = at(t.x, t.z), r = (big ? 5 : 3.4) * unit;
    p.fillStyle = t.by < 0 ? '#c9d67a' : g.teams ? TEAM[g.ents[t.by].team] : NOBODY; p.strokeStyle = '#04121c'; p.lineWidth = 1.4 * unit;
    p.fillRect(x - r, y - r, r * 2, r * 2); p.strokeRect(x - r, y - r, r * 2, r * 2);
  }
  (g.sectors ?? []).forEach((s, i) => {
    const [x, y] = at(s.x, s.z), r = (big ? 13 : 7.5) * unit;
    if (want === i) dot(x, y, r + 5 * unit, '#0000', '#ffe28a', 4);
    dot(x, y, r, TEAM[s.own] ?? '#5b6672', '#fff', big ? 2 : 1.2);
    if (s.lean < 1 && s.lean > 0) { p.beginPath(); p.arc(x, y, r + 1.4 * unit, -Math.PI / 2, -Math.PI / 2 + s.lean * Math.PI * 2); p.lineWidth = 3 * unit; p.strokeStyle = PALE[s.lead] ?? '#fff'; p.stroke(); }
    p.fillStyle = '#fff';
    p.font = `800 ${(big ? 16 : 10) * unit}px 'Baloo 2',system-ui,sans-serif`;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillText(letter(i), x, y + unit);
  });
  if (g.stash?.n && g.stash.due < Infinity) { const [x, y] = at(g.stash.x, g.stash.z), r = 6.5 * unit; dot(x, y, r, g.stash.work && g.stash.by >= 0 ? TEAM[g.stash.by] : '#e8a21c', '#fff', 1.4); p.fillStyle = '#fff'; p.font = `800 ${9 * unit}px 'Baloo 2',system-ui,sans-serif`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText('!', x, y + unit); }
  if (g.shoal?.until > 0) dot(...at(g.shoal.x, g.shoal.z), 6 * unit, '#e8a21c', '#fff', 1.6);
  if (g.rally) {
    p.beginPath(); map.course.at.forEach(([a, b], i) => { if (i % 4 === 0) { const q = at(a, b); if (i) p.lineTo(...q); else p.moveTo(...q); } }); p.closePath(); p.strokeStyle = '#fff'; p.lineWidth = 2.4 * unit; p.stroke();
    g.tanks.forEach((t, i) => dot(...at(t.x, t.z), (i === me.team ? 6 : 4.6) * unit, TEAM[i], '#fff', i === me.team ? 2 : 1));
  }
  if (g.haul) {
    for (const t of [0, 1]) for (const [a, b] of map.haul.depots) { const [x, y] = at(...(t ? [-a, -b] : [a, b])), r = (big ? 9 : 5.5) * unit; p.strokeStyle = TEAM[t]; p.lineWidth = 3 * unit; p.strokeRect(x - r, y - r, r * 2, r * 2); }
    for (const s of g.haul.loads) { const [x, y] = at(s.x, s.z), t = g.tanks[s.on], who = t && [t.by, t.gun, ...(t.crew ?? [])].find((i) => i >= 0); dot(x, y, (s.worth > 1 ? 7 : 5.5) * unit, who !== undefined ? TEAM[g.ents[who].team] : g.t < s.due ? '#8a7a52' : '#e8a21c', '#fff', 1.6); }
  }
  if (map.six && g.ops && !me.team) { const [x, y] = at(...map.six.out), r = 7 * unit; dot(x, y, r, g.ops.phase ? '#35a853' : '#5b6672', '#fff', 1.4); p.fillStyle = '#fff'; p.font = `800 ${9 * unit}px 'Baloo 2',system-ui,sans-serif`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText('H', x, y + unit); }
  for (const [x, z] of foes) dot(...at(x, z), 3.6 * unit, '#ff5a3d', '#2a0b06', 1);
  if (strike) {
    const [x, y] = at(strike.x, strike.z), r = (strike.r / map.size) * 0.5 * n;
    p.beginPath(); p.arc(x, y, Math.max(6 * unit, r), 0, 7); p.fillStyle = '#ff3a2455'; p.fill(); p.lineWidth = 2.5 * unit; p.strokeStyle = '#ff5a3d'; p.stroke();
    p.beginPath(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { p.moveTo(x + i * 3 * unit, y + j * 3 * unit); p.lineTo(x + i * 15 * unit, y + j * 15 * unit); } p.lineWidth = 2 * unit; p.strokeStyle = '#fff'; p.stroke();
  }
  if (big && want !== undefined) {
    const [x, y] = [n * 0.9, n * 0.93];
    if (want === -1) dot(x, y, 18 * unit, '#0000', '#ffe28a', 4);
    dot(x, y, 13 * unit, TEAM[me.team], '#fff', 2);
    p.fillStyle = '#fff';
    p.font = `800 ${10 * unit}px 'Baloo 2',system-ui,sans-serif`;
    p.fillText('Home', x, y + unit);
  } else if (!me.dead && !watching) { // an arrow, the way you look
    const [x, y] = at(me.x, me.z), a = me.yaw - turn;
    p.translate(x, y);
    p.rotate(-a);
    p.beginPath();
    p.moveTo(0, -7 * unit); p.lineTo(4.4 * unit, 5 * unit); p.lineTo(0, 2.6 * unit); p.lineTo(-4.4 * unit, 5 * unit); p.closePath();
    p.fillStyle = '#ffe28a'; p.fill(); p.lineWidth = 1.2 * unit; p.strokeStyle = '#23180a'; p.stroke();
  }
}
/** Which place was tapped on the big one: a sector, -1 for home, or null. */
export function tapped(g, team, u, v) {
  if (Math.hypot(u - 0.9, v - 0.93) < 0.08) return -1;
  let best = null, least = 0.085;
  g.sectors.forEach((s, i) => { const [a, b] = onPlan(g, team, s.x, s.z), d = Math.hypot(a - u, b - v); if (d < least) [least, best] = [d, i]; });
  return best;
}
