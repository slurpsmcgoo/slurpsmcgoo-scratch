// The look round before a match: a handful of views, one after another, for TOUR seconds, while everybody waits at their start.
// Worked out on each device from the match as it stands. Pure.
import { groundAt } from './maps.js';
import { battle, homeward, letter } from './sectors.js';
import { TOUR, allies, rayWorld, sitesOf, topAt } from './sim.js';
import { usable } from './tank.js';

export const NAMES = { rocket: 'Rockets', rail: 'Railcod', snipe: 'Sniper rifle', mini: 'Minigun', shell: 'Shotgun', zap: 'Microwave', smg: 'Silenced SMG', plate: 'Plates', saw: 'Chainsaw', armor: 'Shield', gun: 'Cod gun', copter: 'Cod copter', salvo: 'Artillery', musket: 'Codsket', garand: 'Cod Garand', tommy: 'Tommy cod', karbine: 'Codabiner', mp: 'MP cod', ammo: 'Ammunition' };
const DRIFT = 0.32; // how far round a camera swings while we look, in radians
const MOST = 6; // more than that goes by too quickly to take in
/** Somewhere to look at a place from: round it, from the first side that nothing is in the way of. */
function view(g, x, z, far, high, from = 0, up = 1.2) {
  const y = up ? groundAt(g.map, x, z) + up : topAt(g.map, x, z) + 1; // 0: from over whatever stands there
  let best = null;
  search: for (const lift of [1, 1.7, 2.8]) for (let i = 0; i < 16; i++) { // from higher up, if it is hemmed in all round
    const a = from + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8, d = [Math.sin(a) * far, high * lift, Math.cos(a) * far], len = Math.hypot(...d);
    if (Math.abs(x + d[0]) > g.map.size + 20 || Math.abs(z + d[2]) > g.map.size + 20) continue;
    const free = Math.min(...[-0.5, -0.37, -0.25, -0.12, 0, 0.12, 0.25, 0.37, 0.5].map((v) => v * DRIFT).map((q) => { const w = [Math.sin(a + q) * far, d[1], Math.cos(a + q) * far].map((v) => v / len); return rayWorld(g.map, x, y, z, ...w, len + 1.5); })) - 1; // all the way round its swing
    const roomy = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].every((w) => rayWorld(g.map, x + d[0], y + d[1], z + d[2], ...w, 4) > 3.5); // not with something up against it
    if (!best || free / len > best.free / best.len + 0.02) best = { a, free, len, high: high * lift };
    if (free >= len - 0.5 && roomy) { best = { a, free, len, high: high * lift }; break search; }
  }
  if (!best) return { at: [x, y, z], a: from, far, high }; // out past the edge, as landing craft start: nothing is in the way there
  if (up && best.free < best.len * 0.5) return view(g, x, z, far, high, from, 0); // under a tree or a roof: over the top of it, then
  const k = Math.max(0.15, Math.min(1, best.free / best.len));
  return { at: [x, y, z], a: best.a, far: far * k, high: best.high * k };
}
const centre = (list) => { const n = list.length || 1, x = list.reduce((s, e) => s + e.x, 0) / n, z = list.reduce((s, e) => s + e.z, 0) / n; return { x, z, r: Math.max(0, ...list.map((e) => Math.hypot(e.x - x, e.z - z))) }; };
/** Where to see a side from, which may start spread over several streets: the biggest group of them that can be seen. */
function crowd(g, list, from, most) {
  const mates = (e) => list.filter((o) => Math.hypot(o.x - e.x, o.z - e.z) < 13), by = [...list].sort((a, b) => mates(b).length - mates(a).length);
  let best = null;
  for (const e of by.slice(0, 10)) {
    const { r } = centre(mates(e)), far = Math.max(7, Math.min(most, r * 1.2 + 4)), v = view(g, e.x, e.z, far, Math.max(3.5, Math.min(8, r * 0.6 + 2)), from);
    if (!best || v.far > best.far + 1) best = v;
    if (v.far > far * 0.95) return v;
  }
  return best;
}
/** What to show, in order: { at, a, far, high, say, small, tags: [[x, y, z, text, its class]] }. me: who is looking. */
export function tourOf(g, me, title, kind) {
  const { size } = g.map, out = [], near = (list, p = me) => [...list].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  const here = g.ents.filter((e) => !e.off && !e.dead && !(e.zombie)), ours = here.filter((e) => e === me || (g.teams ? e.team === me.team : g.wave)), theirs = here.filter((e) => !allies(g, e, me) && e !== me);
  const tag = (s, text, up = 2.2) => [s.x, s.y + up, s.z, text], named = (e) => [e.x, e.y + 1.7, e.z, e === me ? 'You' : e.name, `name team${g.teams ? e.team : ''}`], home = g.teams ? homeward(g, me.team) : [0, 1], back = Math.atan2(home[0], home[1]);
  const wide = Math.min(70, size * 1.15);
  out.push({ ...view(g, 0, 0, wide, wide * 0.62, back, 0), say: title, small: kind });
  if (g.sectors.length) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: battle(g) ? 'The middle' : 'Sectors', small: battle(g) ? 'Take it, and hold it' : 'Hold more of them than the others', tags: g.sectors.map((s, i) => [s.x, s.y + 4, s.z, letter(i)]) });
  if (g.flags.length) { const f = g.flags.find((q) => q.team !== me.team); out.push({ ...view(g, f.x, f.z, 9, 5, back + Math.PI), say: 'Their cod', small: 'Bring it home', tags: [tag(f, 'Their cod', 2.6)] }); }
  if (g.stash) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'Dead drop', small: 'A canister lands somewhere. Open it, then race to the next' });
  if (g.food) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'Food Chain', small: 'Cod somebody, and eat what is left. Big is strong, and slow' });
  if (g.king) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'Juggernaut', small: 'The first to cod somebody is it. The others bring it down together' });
  if (g.crowd) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'Spot the Cod', small: 'Eight are playing, and the rest swim about. Cod the wrong one and everybody knows' });
  if (g.murk) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'Murk', small: 'Nobody sees far. Feel for the rings others make' });
  if (g.shoal) out.push({ ...view(g, 0, 0, wide * 0.7, wide * 0.75, back, 0), say: 'School Run', small: 'Whoever you cod swims behind you. Bank them in the ring, or cut somebody else’s' });
  if (g.rally) out.push({ ...view(g, 0, 0, wide * 0.9, wide * 0.9, back, 0), say: 'The course', small: 'It crosses itself. Points at every gate, for every cod and for every spin-out' });
  if (g.haul) out.push({ ...view(g, 0, 0, wide * 0.8, wide * 0.8, back, 0), say: 'The Haul', small: 'Load crates, drive them to your depots, and wreck whoever has one' });
  if (g.bomb) { const s = sitesOf(g.map, 1 - g.bomb.attack), [a, b] = s; out.push({ ...view(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(16, Math.hypot(a[0] - b[0], a[1] - b[1])), 16, back, 0), say: 'Sites A and B', small: me.team === g.bomb.attack ? 'Plant the bomb at one of them' : 'Keep the bomb away from them', tags: s.map(([x, z], i) => [x, groundAt(g.map, x, z) + 2, z, 'AB'[i]]) }); }
  const tanks = g.tanks.filter(usable);
  if (tanks.length) { const [t] = near(tanks); out.push({ ...view(g, t.x, t.z, 11, 5.5, t.hull + 0.7), say: g.ops ? 'Three guns' : tanks.length > 1 ? `${tanks.length} ${g.map.cars ? 'vehicles' : 'tanks'}` : 'A tank', small: g.ops ? (me.team ? 'Keep the Six away from them' : 'Get beside one to set a charge') : 'This one is nearest', tags: tanks.map((q) => tag(q, g.ops ? 'Gun' : 'Tank', g.ops ? 2.4 : 3.6)) }); }
  const [copter, salvo] = ['copter', 'salvo'].map((k) => g.picks.find((s) => s.kind === k));
  if (copter || salvo) { const both = [copter, salvo].filter(Boolean), s = copter ?? salvo; out.push({ ...view(g, s.x, s.z, 13, 9, back), say: copter ? 'Cod copter' : 'Artillery', small: g.wave && copter ? 'Lands here after every third wave' : copter && salvo ? 'Lands here now and then. Artillery off to the side' : 'Turns up here now and then', tags: both.map((q) => tag(q, NAMES[q.kind])) }); }
  const guns = near(g.picks.filter((s) => !(s.wait > 0) && ['rocket', 'rail', 'snipe', 'mini', 'shell', 'zap'].includes(s.kind)));
  const inView = guns.slice(0, 12).sort((a, b) => (b.kind === 'rocket') - (a.kind === 'rocket')).map((s) => [s, view(g, s.x, s.z, 8, 4.5, back)]).find(([, v]) => v.far > 6); // not one with a roof over it
  if (inView) { const [s, from] = inView; out.push({ ...from, say: NAMES[s.kind], small: 'One of the nearest to you', tags: near(g.picks, s).filter((q) => !(q.wait > 0) && Math.hypot(q.x - s.x, q.z - s.z) < 30).slice(0, 5).map((q) => tag(q, NAMES[q.kind], 1.8)), spare: true }); }
  if (theirs.length) {
    out.push({ ...crowd(g, g.teams ? theirs.filter((e) => e.team === theirs[0].team) : near(theirs).slice(0, 1), back, 18), say: g.teams ? 'The other side' : `${theirs.length} others`, small: g.teams ? `${theirs.length} cod` : 'Every one for itself', tags: theirs.map((e) => named(e)) });
  }
  out.push({ ...crowd(g, ours, me.yaw, 16), say: ours.length > 1 ? 'Your side' : 'You', small: 'Get ready', tags: ours.map((e) => named(e)) });
  while (out.length > MOST) out.splice(out.findIndex((s) => s.spare) >= 0 ? out.findIndex((s) => s.spare) : 1, 1);
  return out;
}
/** Where the camera is `t` seconds in: { eye, yaw, pitch, i }. still: without drifting. */
export function tourAt(list, t, still = false) {
  const each = TOUR / list.length, i = Math.max(0, Math.min(list.length - 1, Math.floor(t / each))), s = list[i], u = still ? 0.5 : t / each - i, a = s.a + (u - 0.5) * DRIFT, far = s.far * (1.06 - u * 0.12);
  return { i, eye: [s.at[0] + Math.sin(a) * far, s.at[1] + s.high, s.at[2] + Math.cos(a) * far], yaw: a, pitch: -Math.atan2(s.high, far) };
}
