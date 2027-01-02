// The Roe-d: zombies, up a mountain. One wave in each of six areas; when it is beaten somebody sets a charge at the rocks across the road, and when that goes off the next lot are
// coming. You can go back as far as the area before, and no further: the rocks come down again behind. This has what is unlocked where, and how it goes.
// roed.js has the arena. Pure, and run by the host; `g.road` is all that others are told, and the rocks go among the blasts (`gate` in dig.js).
import { cleanLoadout } from './arsenal.js';
import { groundAt } from './maps.js';
import { PASSES, areaAt, clearOfRocks } from './roed.js';
import { clearings, explode, gate, kit, restock, spawn } from './sim.js';

/** In the order they come. wave: how bad it is there, as waves of zombies go (zombies.js), and more: times as many. guns: what there is to choose from there, on top of what there was before, by ARMS. */
export const AREAS = [
  { name: 'Flatfish Flats', says: 'Flat as a plaice. Enjoy it', wave: 2, more: 1.8, guns: [20, 21, 22, 23, 24, 0, 7, 9, 10] },
  { name: 'The Rolling Roe', says: 'Hills. Something is always behind the next one', wave: 5, more: 1.7, guns: [1, 2, 17, 25] },
  { name: 'Pollock Wood', says: 'You can’t see the cod for the trees', wave: 8, more: 1.5, guns: [3, 8, 13, 11] },
  { name: 'Upper Codwell', says: 'Nice village. Shame about the neighbours', wave: 11, more: 1.4, guns: [5, 16, 18, 12] },
  { name: 'The Frozen Section', says: 'Keeps the dead fresh', wave: 14, more: 1.3, guns: [4, 6, 14] },
  { name: 'Codmanjaro', says: 'The top. Codthulhu got here first', wave: 17, more: 1.1, guns: [15, 19, 26, 27] },
];
export const SUMMIT = AREAS.length - 1;
export const FUSE = 6, SET = 3, BY = 5.5; // seconds a charge ticks, how long it takes to set one, and how near one has to be
export const BOXED = 5; // and how near a tackle box
const FIRST = 15, BREAK = 5; // seconds before the first wave, and from the bang to the next one

// ---------- what there is to choose from ----------
/** How far everybody has got with what they may carry: an area's guns are there once the one before it is clear. */
export const stageOf = (g) => (g.road ? Math.min(SUMMIT, g.road.at + +ready(g)) : SUMMIT);
/** The area a gun is unlocked in. */
export const unlockedIn = (gun) => Math.max(0, AREAS.findIndex((a) => a.guns.includes(gun)));
/** What somebody can really have of what they want. In place of a gun that isn't unlocked, the nearest thing to it. */
const NEAREST = { 1: [23, 0], 2: [20, 0], 3: [20, 2], 4: [3, 2, 20], 5: [20], 6: [5, 20], 8: [7], 13: [1, 0], 14: [16, 21], 15: [14, 16, 21], 16: [2, 21], 17: [22], 18: [17, 22], 19: [18, 17, 22], 26: [7], 27: [7], 11: [9], 12: [25, 10], 25: [10] };
export function allowed(stage, lo) {
  const [a, b, c, d, ...rest] = cleanLoadout(lo), fit = (gun) => (unlockedIn(gun) <= stage ? gun : (NEAREST[gun] ?? []).find((k) => unlockedIn(k) <= stage) ?? null), main = fit(a) ?? 0, side = fit(c) ?? 10;
  return cleanLoadout([main, main === a ? b : 0, side, side === c ? d : 0, ...rest]);
}
/** What a bot takes: one of the newest. */
export const forBot = (stage, e, lo) => { const long = AREAS[stage].guns.filter((k) => ![9, 10, 11, 12, 24, 25].includes(k)); return allowed(stage, [long[(e.id * 3 + stage) % long.length], 0, ...cleanLoadout(lo).slice(2)]); };
/** Where the tackle boxes are: one at the start, and one before each of the rocks. */
export const BOXES = [[-106, 99.5], ...PASSES.map(([x, z, , way], i) => { const back = way === 'x' ? [i === 2 ? 1 : -1, 0] : [0, 1], [sx, sz] = [back[1], back[0]]; return [x + back[0] * 11 + sx * 4.2, z + back[1] * 11 + sz * 4.2]; })];
/** Is there time, and a box beside them, to change what they carry? */
export const atBox = (g, e) => !!g.road && !e.dead && g.wave.rest > 0 && !g.winner && BOXES.some(([x, z]) => Math.hypot(e.x - x, e.z - z) < BOXED);

// ---------- how it goes ----------
export const newRoad = () => ({ at: 0, open: 0, shut: 0, work: 0, fuse: 0, lit: 0 }); // at: the area we are fighting for. open, shut: how many of the rocks have been blown, and have come down again. fuse: when the charge goes off
export const STAND = 1e6; // seconds of rest: until the charge goes off
export const firstRest = FIRST;
/** Is the area clear, and the way on still shut? */
export const ready = (g) => !!g.road && g.wave.n > 0 && g.wave.rest > 90 && g.road.open === g.road.at && g.road.at < SUMMIT; // those who play along are told 99
const living = (g) => g.ents.filter((e) => !e.off && !e.zombie && !e.dead);
/** Where whoever sets it stands, and where to wait for the bang. */
export function spot(i, back = 4) { const [x, z, , way] = PASSES[i]; return way === 'x' ? [x + (i === 2 ? back : -back), z] : [x, z + back]; }
const news = (g, what, n, by) => g.events.push({ type: 'road', what, n, id: by });
export function runRoad(g, dt) {
  const r = g.road, up = living(g);
  if (!up.length) return;
  if (ready(g)) {
    const [x, z] = PASSES[r.at], y = groundAt(g.map, x, z);
    if (r.fuse) {
      if (g.t >= r.fuse) {
        const by = g.ents[r.lit] && !g.ents[r.lit].off ? r.lit : up[0].id;
        r.fuse = 0;
        news(g, 'blow', r.at, by);
        gate(g, r.at, true);
        for (const [i, j] of [[0, 0], [1, 1.1], [-1, -0.9]]) explode(g, { id: ++g.shotId, x: x + i * 2.4, y: y + 1 + Math.abs(i), z: z + j * 2.4, by, weak: 0.7 });
        g.home = spot(r.at, 6);
        r.open++; r.at++;
        g.wave.rest = BREAK;
      }
    } else { // whoever is beside it sets it. Bots leave that to people, if there are any
      const crew = up.filter((e) => Math.hypot(e.x - x, e.z - z) < BY && Math.abs(e.y - y) < 4 && (!e.bot || !up.some((o) => !o.bot)));
      r.work = crew.length ? r.work + (dt / SET) * (crew.length > 1 ? 1.5 : 1) : Math.max(0, r.work - dt / 10);
      if (r.work >= 1) { Object.assign(r, { work: 0, fuse: g.t + FUSE, lit: crew[0].id }); news(g, 'set', r.at, r.lit); }
    }
  }
  if (r.shut < r.at - 1 && !up.some((e) => areaAt(e.x, e.z) <= r.shut)) { gate(g, r.shut, false); news(g, 'shut', r.shut, up[0].id); r.shut++; } // nobody is back there any more
  for (const e of up) { // over the rocks, where nobody should be able to get: put back on the road
    const a = areaAt(e.x, e.z), out = a < r.shut || a > r.at;
    e.astray = out ? (e.astray ?? 0) + dt : 0;
    if (e.astray > 2) { const { hp, shield, armor } = e, kept = { ...e }; spawn(g, e); for (const k in kept) if (!['x', 'y', 'z', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'life', 'yaw', 'astray'].includes(k)) e[k] = kept[k]; Object.assign(e, { hp, shield, armor, astray: 0, field: null, goal: null }); }
  }
}
/** The area is clear: everybody can have something better. Bots take it at once; people go to the box. */
export function outfit(g) { for (const e of living(g)) { if (e.bot) Object.assign(e, kit(g, e), { cool: 0, fired: 0 }); else restock(g, e); } }
/** Ground for the dead to come up from, and for bots to look about on: only in the area that is being fought for. */
const grounds = new WeakMap();
export function groundsIn(map, a) {
  const whole = map.whole ?? map;
  if (!grounds.has(whole)) { const all = AREAS.map(() => []); for (const p of clearings(map)) if (clearOfRocks(...p)) all[areaAt(...p)].push(p); grounds.set(whole, all); }
  return grounds.get(whole)[a];
}
/** What a bot should be doing, as [x, z], or null to fight as it likes. */
export function roadOrders(g, e) {
  const r = g.road, people = living(g).filter((o) => !o.bot);
  const lot = (k) => ((e.id * 7 + k * 3) % 5) - 2;
  if (ready(g)) {
    if (r.fuse || people.length) return ((p) => [p[0] + lot(1) * 0.7, p[1] + lot(2) * 0.7])(spot(r.at, 15));
    return spot(r.at, 5);
  }
  if (g.wave.rest > 0 && r.at) return ((p) => [p[0] + lot(1) * 0.6, p[1] + lot(2) * 0.6])(spot(r.at - 1, -9));
  const near = people.sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
  return near && Math.hypot(near.x - e.x, near.z - e.z) > 26 ? [near.x, near.z] : null; // stay together
}
