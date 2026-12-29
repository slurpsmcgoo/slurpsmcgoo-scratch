// How much goes on in an arena? Bots play it, and it gets a score out of 100 made of eight parts, so that a change to an arena can be
// measured before anyone plays it. What it can't say is whether people like it: see the notes at the end of this file.
//   npm run dynamic                      every arena, best first (some minutes)
//   npm run dynamic -- light sewer       only these
//   npm run dynamic -- all 7 hard 6 4    which, how many cod (0 or nothing: as many as suit its size), how good, matches for each, and minutes in each match
//   npm run dynamic -- controls          five made-up arenas with a known fault each, to check the score itself
//   ... --seed 5                         other matches, to see how much is chance
//   ... --json file                      also write everything down, with where they swam and fought, for drawing
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { MAPS, groundAt, mapById } from '../maps.js';
import { RANKED } from '../rules.js';
import { createGame, flood, levels, step } from '../sim.js';

const DT = 1 / 60, IDLE = { x: 0, z: 0, yaw: 0, pitch: 0 }, SQUARE = 2, FLOOR = 3; // metres: how finely we note where somebody is, and how high a floor is
const clamp = (v) => Math.max(0, Math.min(1, v)), mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const median = (a) => (a.length ? a.toSorted((p, q) => p - q)[a.length >> 1] : NaN);
/** The parts: what each is, and how a measurement becomes 0 to 1. The aims are judgement, not science: change them here. */
export const PARTS = [
  ['used', 'Whole arena used', '% of it they really use', (v) => clamp(v / 75)],
  ['spread', 'Fights all over', '% as spread out as could be', (v) => clamp(v / 65)],
  ['ranges', 'Near and far', '% of an even mix of distances', (v) => clamp((v - 45) / 45)],
  ['heights', 'High and low', '% of fights with one above the other', (v) => clamp(0.2 + v / 37)], // flat is a style, not a fault, so it never counts as nothing
  ['pace', 'Soon in a fight', 's from appearing to the first hit', (v) => clamp((16 - v) / 13)],
  ['chances', 'Getting away', '% of those hit first who live', (v) => clamp((v - 15) / 25)],
  ['routes', 'Another way round', '% of trips with a second way nearly as short', (v) => clamp((v - 30) / 65)],
  ['spawns', 'Safe to appear', '% who last three seconds', (v) => clamp((v - 86) / 13)],
];
/** All of them together: a geometric mean, so that one bad part can't be hidden by the rest. */
export const scoreOf = (raw) => 100 * Math.exp(mean(PARTS.map(([k, , , f]) => Math.log(Math.max(0.05, f(raw[k]))))));

/** Arenas with one thing wrong with them. If the score doesn't notice, the score is no good. */
const CONTROLS = (() => {
  const box = (x, z, w, d, h = 3.3) => ({ x, z, w, d, h }), both = (...b) => b.flatMap((q) => [q, { ...q, x: -q.x, z: -q.z }]);
  const make = (id, name, boxes, more = {}) => { const size = more.size ?? 22, s = size - 3; return { id, name, size, rim: 0, beds: [], ladders: [], jumps: [], golds: [], picks: [], kegs: [], spawns: [[-s, -s], [s, s], [-s, s], [s, -s], [0, -s], [0, s], [-s, 0], [s, 0]], bases: [[0, -s], [0, s]], floor: [1, 1, 1], wall: [1, 1, 1], crates: [[1, 1, 1]], ...more, boxes }; };
  return [
    make('c-empty', 'Control: empty box', []),
    make('c-door', 'Control: two rooms, one door', both(box(-12, 0, 10, 0.4))),
    make('c-lane', 'Control: one long lane', both(box(0, 13, 22, 9)), { spawns: [[-19, 0], [19, 0], [-14, 2], [14, -2], [-9, -2], [9, 2], [-4, 2], [4, -2]] }),
    make('c-maze', 'Control: closets', [-16.5, -5.5, 5.5, 16.5].flatMap((x) => [-16.5, -5.5, 5.5, 16.5].flatMap((z) => [box(x, z + 5.5, 4.2, 0.2), box(x + 5.5, z, 0.2, 4.2)])).filter((b) => Math.abs(b.x) < 21 && Math.abs(b.z) < 21)),
    make('c-vast', 'Control: far too big', both(box(20, 20, 6, 6), box(-20, 20, 6, 6)), { size: 62 }),
  ];
})();
for (const m of CONTROLS) if (!MAPS.some((q) => q.id === m.id)) MAPS.push(m);

/** How many cod suit an arena: seven on 1,400 square metres you can get to, floors included. Twice the room doesn't call for twice as
 *  many, since you see and swim further across it. */
export function suits(id) {
  const map = mapById(id);
  if (/^c-/.test(id)) return 7; // the made-up ones: one's fault is that it is too big
  const N = map.size * 2, { L } = levels(map), reach = flood(map, ...map.spawns[0]);
  let room = 0;
  for (let i = 0; i < N * N * L; i++) if (reach[i] >= 0) room++;
  return Math.max(4, Math.min(32, Math.round(7 * (room / 1400) ** 0.65)));
}
/** Of many short trips, how many have a second way that is at most a third longer once the middle of the best one is shut? No bots needed. */
function routesOf(id) {
  const map = mapById(id), N = map.size * 2, { L, h } = levels(map), home = flood(map, ...map.spawns[0]), open = [];
  for (let c = 0; c < N * N; c++) if (home[c * L] >= 0) open.push(c);
  let n = 0, two = 0, s = 7;
  const next = () => ((s = (s * 48271) % 2147483647) / 2147483647), at = (c) => [(c % N) + 0.5 - map.size, ((c / N) | 0) + 0.5 - map.size];
  for (let i = 0; i < 260 && n < 120; i++) {
    const a = open[(next() * open.length) | 0], b = open[(next() * open.length) | 0], to = flood(map, ...at(b)), far = to[a * L];
    if (far < 14 || far > N) continue;
    let q = a * L, way = [q]; // walk it, square by square
    while (to[q] > 0 && way.length < 999) {
      const c = (q / L) | 0;
      let best = q;
      for (const d of [1, -1, N, -N]) for (let l = 0; l < L; l++) { const o = (c + d) * L + l; if (Math.abs(((c + d) % N) - (c % N)) < 2 && to[o] >= 0 && to[o] < to[best] && !(h[o] - h[q] > 0.9)) best = o; }
      if (best === q) break;
      way.push(q = best);
    }
    if (to[q] !== 0) continue;
    n++;
    const [mx, mz] = at((way[way.length >> 1] / L) | 0), shut = h.slice(); // shut the middle of it, and look again
    for (let c = 0; c < N * N; c++) { const [x, z] = at(c); if (Math.hypot(x - mx, z - mz) < 2.6) for (let l = 0; l < L; l++) h[c * L + l] = NaN; }
    const lv = levels(map), was = lv.shut.slice();
    for (let c = 0; c < N * N; c++) lv.shut[c] = +Number.isNaN(h[c * L]);
    const round = flood(map, ...at(b))[a * L];
    h.set(shut); lv.shut.set(was);
    if (round >= 0 && round <= far * 1.34 + 2) two++;
  }
  return n ? (100 * two) / n : 0;
}
/** One match, and what happened in it. */
function watch(id, cods, level, seed, minutes) {
  const g = createGame({ map: id, bots: cods - 1, seed, level, rules: { ...RANKED.dm.rules, cods, time: 0 } }), ents = g.ents, stay = new Map(), fights = [], live = new Map(), born = ents.map(() => 0), hit = ents.map(() => false), waits = [];
  g.rules.goal = 1e9;
  ents[0].bot = true;
  let deaths = 0, early = 0, lost = 0, next = 0;
  while (g.t < minutes * 60) {
    step(g, IDLE, DT);
    for (const e of g.events) {
      if (e.type === 'spawn') { born[e.id] = g.t; hit[e.id] = false; }
      if (e.type === 'splat' && e.hurt && e.id >= 0 && e.by !== e.id && ents[e.by]) {
        for (const s of [e.id, e.by]) if (!hit[s]) { hit[s] = true; waits.push(g.t - born[s]); }
        const a = ents[e.by], b = ents[e.id], key = [e.by, e.id].sort().join();
        let f = live.get(key);
        if (!f || g.t - f.last > 4) { f = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, d: Math.hypot(a.x - b.x, a.z - b.z), up: Math.abs(a.y - b.y), first: e.id, last: g.t, died: false, t: g.t }; live.set(key, f); fights.push(f); }
        f.last = g.t;
      }
      if (e.type === 'cod') {
        deaths++;
        if (g.t - born[e.id] < 3) early++;
        for (const [key, f] of live) if (key.split(',').includes(String(e.id))) { if (f.first === e.id) f.died = true; live.delete(key); }
      }
    }
    g.events.length = 0;
    if (g.t >= next) { next += 0.25; for (const e of ents) if (!e.dead) { const k = `${Math.floor(e.x / SQUARE)},${Math.floor(e.z / SQUARE)},${Math.floor((e.y + 0.5) / FLOOR)}`; stay.set(k, (stay.get(k) ?? 0) + 1); } }
  }
  return { stay, fights, waits, deaths, early, lost };
}
/** Chance that two of these are in the same place. The usual unbiased sum, so that few of them don't look more spread out than they are. */
const together = (counts) => { const n = counts.reduce((s, v) => s + v, 0); return n > 1 ? counts.reduce((s, v) => s + v * (v - 1), 0) / (n * (n - 1)) : 1; };
const BANDS = [5, 10, 17, Infinity];
/** What a pile of matches says. */
function sum(id, matches, routes) {
  const map = mapById(id), N = map.size * 2, { L, h } = levels(map), home = flood(map, ...map.spawns[0]), squares = new Set(), ground = [];
  for (let c = 0; c < N * N; c++) for (let l = 0; l < L; l++) if (home[c * L + l] >= 0) { const x = (c % N) + 0.5 - map.size, z = ((c / N) | 0) + 0.5 - map.size; squares.add(`${Math.floor(x / SQUARE)},${Math.floor(z / SQUARE)},${Math.floor((h[c * L + l] + 0.5) / FLOOR)}`); if (!l) ground.push([x, z]); }
  const stay = new Map(), fights = matches.flatMap((m) => m.fights), all = (k) => matches.reduce((n, m) => n + m[k], 0);
  for (const m of matches) for (const [k, v] of m.stay) stay.set(k, (stay.get(k) ?? 0) + v);
  const near = (list) => { let n = 0, c = 0; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { n++; c += Math.hypot(list[i][0] - list[j][0], list[i][1] - list[j][1]) < 6; } return n ? c / n : 1; };
  const some = ground.filter((_, i) => i % Math.ceil(ground.length / 700) === 0), bands = BANDS.map((far, i) => fights.filter((f) => f.d < far && f.d >= (BANDS[i - 1] ?? 0)).length / (fights.length || 1));
  return {
    used: (100 / together([...stay.values()])) / squares.size,
    spread: 100 * Math.min(1, near(some) / Math.max(1e-9, near(fights.map((f) => [f.x, f.z])))),
    ranges: (100 * -bands.reduce((s, p) => s + (p ? p * Math.log(p) : 0), 0)) / Math.log(BANDS.length),
    heights: (100 * fights.filter((f) => f.up > 1.2).length) / (fights.length || 1),
    pace: median(matches.flatMap((m) => m.waits)) || 99,
    chances: (100 * fights.filter((f) => !f.died).length) / (fights.length || 1),
    routes,
    spawns: 100 - (100 * all('early')) / (all('deaths') || 1),
    fights: fights.length,
    kills: all('deaths'),
  };
}
const MIX = ['medium', 'hard', 'master']; // an arena that only suits one kind of player isn't a good one
/** Everything about one arena. give or take: how much the score would move with other matches, from leaving out one at a time. */
export function judge(id, { cods = suits(id), level = 'mix', matches = 6, minutes = 4, seed = 101 } = {}) {
  const routes = routesOf(id), played = Array.from({ length: matches }, (_, i) => watch(id, cods, level === 'mix' ? MIX[i % 3] : level, seed + i * 977, minutes)), raw = sum(id, played, routes), score = scoreOf(raw);
  const without = matches > 2 ? played.map((_, i) => scoreOf(sum(id, played.filter((__, j) => j !== i), routes))) : [], m = mean(without);
  const stay = {}, map = mapById(id);
  for (const p of played) for (const [k, v] of p.stay) { const q = k.split(',').slice(0, 2).join(); stay[q] = (stay[q] ?? 0) + v; }
  return { id, name: map.name, size: map.size, cods, score, noise: Math.sqrt(((matches - 1) / matches) * without.reduce((s, v) => s + (v - m) ** 2, 0)), raw, parts: Object.fromEntries(PARTS.map(([k, , , f]) => [k, f(raw[k])])), stay, fights: played.flatMap((p) => p.fights.map((f) => [f.x, f.z, f.d].map((v) => Math.round(v * 10) / 10))), square: SQUARE, boxes: map.boxes.filter((b) => !b.leaf).map((b) => [b.x, b.z, b.w, b.d, b.h - (map.height ? groundAt(map, b.x, b.z) : 0), b.under ?? -1, b.rock ? 1 : 0].map((v) => Math.round(v * 10) / 10)) };
}

if (!isMainThread) { const { id, how } = workerData; if (how) parentPort.postMessage(judge(id, how)); } else if (process.argv[1]?.endsWith('dynamic.mjs')) {
  const args = process.argv.slice(2), j = args.indexOf('--json'), file = j >= 0 ? args.splice(j, 2)[1] : null, k = args.indexOf('--seed'), seed = k >= 0 ? Number(args.splice(k, 2)[1]) : 101, num = args.filter((a) => /^\d/.test(a)).map(Number), level = args.find((a) => ['easy', 'medium', 'hard', 'expert', 'master'].includes(a)) ?? 'mix';
  const how = { cods: num[0] || undefined, level, matches: num[1] ?? 6, minutes: num[2] ?? 4, seed }, named = args.filter((a) => MAPS.some((m) => m.id === a));
  const ids = named.length ? named : args.includes('controls') ? CONTROLS.map((m) => m.id) : MAPS.filter((m) => !m.id.startsWith('c-') && m.id !== 'club').map((m) => m.id), queue = [...ids], out = [];
  const one = () => new Promise((done, no) => { const id = queue.shift(); if (!id) return done(); const w = new Worker(new URL(import.meta.url), { workerData: { id, how } }); w.once('message', (r) => { out.push(r); process.stderr.write('.'); }); w.once('error', no); w.once('exit', () => done(one())); });
  await Promise.all(Array.from({ length: Math.min(ids.length, availableParallelism()) }, one));
  out.sort((a, b) => b.score - a.score);
  console.log(`\n${how.cods ? `${how.cods} bots` : 'As many bots as suit each arena'}, ${level === 'mix' ? 'a third each medium, hard and master' : level}, ${how.matches} matches of ${how.minutes} minutes each. Each part is out of 100, with what was measured under it.\n`);
  console.log(`${''.padEnd(24)}${'Score'.padStart(9)}${PARTS.map(([k]) => k.padStart(9)).join('')}`);
  for (const r of out) console.log(`${`${r.name} (${r.id}), ${r.cods}`.slice(0, 31).padEnd(32)}${`${Math.round(r.score)}±${Math.round(r.noise)}`.padEnd(6)}${PARTS.map(([k]) => String(Math.round(r.parts[k] * 100)).padStart(k === 'used' ? 4 : 9)).join('')}\n${''.padEnd(37)}${PARTS.map(([k]) => (k === 'pace' ? r.raw[k].toFixed(1) : Math.round(r.raw[k])).toString().padStart(k === 'used' ? 5 : 9)).join('')}`);
  console.log(`\n${PARTS.map(([k, name, what]) => `${k.padEnd(9)}${name}: ${what}`).join('\n')}`);
  if (file) writeFileSync(file, JSON.stringify(out));
}

// Notes
// - How far to trust it: the five faulty arenas score 49 to 55 (7 cod) and the real ones 60 to 89, with as many bots as suit each, of
//   mixed skill, in 6 matches of 4 minutes. With other matches the scores move by 1 point as a rule and 7 at most, and the order hardly
//   changes (rank correlation 0.93). Take 5 points or more as a real difference.
// - `suits` is a rule of thumb. On eight arenas, half as many bots scored the same or up to 9 higher, and 1.7 times as many scored 7 to 23
//   lower: a crowd leaves nobody time to get away, or a safe place to appear. So the score can't tell you how many an arena is for, and
//   any comparison has to keep the number the same.
// - What sets our arenas apart most is second ways round, then height, then safe places to appear. Pace hardly does.
// - Bots are not people. They don't camp, learn an arena or get bored, and nobody has yet checked this score against what people like.
//   When enough people play, compare it with how often each arena is chosen and played to the end.
