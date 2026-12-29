// Better bots by breeding. Each kind of bot is a set of numbers (HABITS in habits.js). Every generation makes a dozen variations of the
// best so far, has them all play the same matches against today's bots and against its own ancestors, and mixes the ones that did best
// into the next. How well bots aim never changes: only what they do. Nothing here changes the game: it writes styles.js, for a person to merge.
//   npm run evolve -- --minutes 10                       try it here
//   npm run evolve -- --minutes 280 --island 2 --out out one of several that breed apart (.github/workflows/evolve.yml runs four a night)
//   npm run evolve -- pick out                           test the winners again, together, and write styles.js and out/report.md
//   ... --seed 5                                         other matches
// CORES=8 before it uses that many of a computer's cores: all of them if you don't say.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { HABITS, PLAIN, habitsOf, styled } from '../habits.js';
import { MAPS } from '../maps.js';
import { RANKED } from '../rules.js';
import { LEVELS, createGame, step } from '../sim.js';
import { STYLES } from '../styles.js';
import { suits } from './dynamic.mjs';

const DT = 1 / 60, IDLE = { x: 0, z: 0, yaw: 0, pitch: 0 }, KEYS = Object.keys(HABITS);
/** Every way of playing: how long a match lasts here, in seconds, and the rules. */
const GAMES = {
  duel: { name: 'Duel (ranked)', time: 100, rules: RANKED.duel.rules, maps: RANKED.duel.maps, cods: 2 },
  ranked: { name: 'Deathmatch (ranked)', time: 80, rules: RANKED.dm.rules, maps: RANKED.dm.maps, cods: 8 },
  solo: { name: 'Every cod for itself', time: 75, rules: { mode: 'solo' } },
  teams: { name: 'Teams', time: 75, rules: { mode: 'teams' } },
  flag: { name: 'Capture the cod', time: 170, rules: { mode: 'flag' }, worth: 8 }, // what a capture counts for, next to codding one
  bomb: { name: 'Search and destroy', time: 210, rules: { mode: 'bomb', rounds: 8 }, worth: 6 }, // and a round
  zombies: { name: 'Zombies', time: 240, rules: { mode: 'zombies' }, worth: 12, cods: 4 }, // and a wave
  party: { name: 'Cod party', time: 70, rules: { mode: 'party' }, maps: ['club'], cods: 12 },
};
const ARENAS = MAPS.filter((m) => m.id !== 'club' && !m.id.startsWith('c-')).map((m) => m.id), crowd = new Map();
/** As many as suit the arena, up to 32, and even, so that both kinds have as many. */
const cods = (game, map) => { if (GAMES[game].cods) return GAMES[game].cods; if (!crowd.has(map)) crowd.set(map, Math.min(32, Math.ceil(suits(map) / 2) * 2)); return crowd.get(map); };
const mapsOf = (game) => GAMES[game].maps ?? ARENAS;
/** One match. a and b: habits, a list of them to share out, or null for today's bots as they are. side: which half are a's. Points for each. */
function play({ game, map, level, seed }, a, b, side) {
  const G = GAMES[game], n = cods(game, map), alone = game === 'zombies';
  const points = (who) => { // zombies: everybody on the same side, so each kind has a go of its own
    const g = createGame({ map, seed, level, rules: { ...G.rules, cods: n, time: 0 }, ...(alone ? {} : { bots: n - 1 }) }), L = LEVELS[alone ? 'medium' : level], got = [0, 0];
    Object.assign(g.rules, { goal: 1e9, caps: 1e9 });
    g.ents[0].bot = true;
    const mine = (e) => (alone ? who : +((g.teams ? e.team : e.id % 2) !== side));
    for (const e of g.ents) if (!e.zombie) { const h = [a, b][mine(e)]; e.habits = (Array.isArray(h) ? h[(e.id >> 1) % h.length] : h) ?? (L.plan ? styled(e.id) : PLAIN); }
    while (g.t < G.time && !g.winner) {
      step(g, IDLE, DT);
      for (const v of g.events.splice(0)) if (v.type === 'cod' && v.by !== v.id && g.ents[v.by] && !g.ents[v.by].zombie && !(g.teams && g.ents[v.by].team === g.ents[v.id].team)) got[mine(g.ents[v.by])]++;
    }
    if (alone) return got[who] + G.worth * Math.max(0, g.wave.n - 1);
    if (G.worth) for (const t of [0, 1]) got[+(t !== side)] += G.worth * g.teams[t];
    return got;
  };
  return alone ? [points(0), points(1)] : points();
}

if (!isMainThread && workerData?.evolve) parentPort.on('message', ({ id, args }) => parentPort.postMessage({ id, got: play(...args) }));
else if (isMainThread && process.argv[1]?.endsWith('evolve.mjs')) await main();

/** Workers that play whatever they are given. */
function team() {
  const idle = [], waiting = [], jobs = new Map();
  let next = 0;
  const go = () => { while (idle.length && waiting.length) idle.pop().postMessage(waiting.shift()); };
  const all = Array.from({ length: Number(process.env.CORES) || availableParallelism() }, () => {
    const w = new Worker(new URL(import.meta.url), { workerData: { evolve: true } });
    w.on('message', ({ id, got }) => { jobs.get(id)(got); jobs.delete(id); idle.push(w); go(); });
    w.on('error', (e) => { console.error(e); process.exit(1); });
    idle.push(w);
    return w;
  });
  return { play: (...args) => new Promise((done) => { jobs.set(++next, done); waiting.push({ id: next, args }); go(); }), stop: () => Promise.all(all.map((w) => w.terminate())) };
}
async function main() {
  const args = process.argv.slice(2), take = (k, v) => { const i = args.indexOf(`--${k}`); return i < 0 ? v : args.splice(i, 2)[1]; };
  const minutes = Number(take('minutes', 10)), island = Number(take('island', 1)), out = take('out', 'evolved'), base = Number(take('seed', 1)) % 1e6;
  let s = (base * 7919 + island * 104729 + 13) | 0;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28319 * rnd()), pick = (a) => a[Math.floor(rnd() * a.length)];
  const level = () => { const u = rnd(); return u < 0.55 ? 'medium' : u < 0.8 ? 'hard' : u < 0.9 ? 'expert' : 'master'; };
  const cost = (game, map) => (cods(game, map) / 7) ** 2; // big arenas take far longer, so they come up less often
  const draw = (game) => { const maps = mapsOf(game), w = maps.map((m) => cost(game, m) ** -0.6); let u = rnd() * w.reduce((p, q) => p + q, 0); return { game, map: maps.find((_, i) => (u -= w[i]) <= 0) ?? maps[0], level: level(), seed: Math.floor(rnd() * 1e9) }; };
  const crew = team();
  /** Two kinds over a list of matches, both ways round: each match's points by game. */
  const meet = async (list, a, b) => (await Promise.all(list.flatMap((m) => (m.game === 'zombies' ? [0] : [0, 1]).map(async (side) => ({ ...m, got: await crew.play(m, a, b, side) })))));
  /** The share of points a kind took: the mean over the games, each counting the same. */
  const shareOf = (rows) => { const by = {}; for (const { game, got } of rows) { const t = (by[game] ??= [1, 1]); t[0] += got[0]; t[1] += got[1]; } const all = Object.values(by).map(([p, q]) => p / (p + q)); return all.reduce((p, q) => p + q, 0) / all.length; };
  /** The same, and how much chance is in it: drawn again and again from the same matches. */
  const judge = (rows) => {
    const pairs = Object.values(Object.groupBy(rows, (r) => `${r.game}${r.map}${r.seed}`)), of = (list) => { const g = Object.groupBy(list, (p) => p[0].game); return Object.values(g); };
    const games = of(pairs), again = Array.from({ length: 300 }, () => shareOf(games.flatMap((l) => l.map(() => pick(l)).flat()))), mean = again.reduce((p, q) => p + q, 0) / again.length;
    return { share: shareOf(rows), give: Math.sqrt(again.reduce((p, q) => p + (q - mean) ** 2, 0) / again.length) };
  };
  const byGame = (rows) => Object.fromEntries(Object.entries(Object.groupBy(rows, (r) => r.game)).map(([g, l]) => [g, judge(l)]));
  /** Every game on every one of its arenas, with matches nobody has bred on. big: the long list. */
  const exam = (salt) => Object.keys(GAMES).flatMap((game) => { const maps = mapsOf(game), times = Math.max(1, Math.round(30 / maps.length)); return maps.flatMap((map) => Array.from({ length: times }, (_, i) => ({ game, map, level: ['medium', 'hard', 'medium', 'master'][(i + map.length) % 4], seed: 2e9 % 1e9 + salt * 7001 + i * 131 + map.length }))); });
  mkdirSync(out, { recursive: true });
  const toGenes = (h) => KEYS.map((k) => (h[k] - HABITS[k][1]) / (HABITS[k][2] - HABITS[k][1])), toHabits = (v) => habitsOf(Object.fromEntries(KEYS.map((k, i) => [k, HABITS[k][1] + Math.max(0, Math.min(1, v[i])) * (HABITS[k][2] - HABITS[k][1])])));
  const pc = (v) => `${(v * 100).toFixed(1)}%`, told = ({ share, give }) => `${pc(share)} ±${(give * 200).toFixed(1)}`; // ± is two standard errors

  if (args[0] === 'pick') {
    const dir = args[1] ?? out, files = readdirSync(dir, { recursive: true }).filter((f) => /style-\d+\.json$/.test(f)), found = files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
    const good = found.filter((f) => f.exam.share - 2 * f.exam.give > 0.505 && Object.values(f.games).every((g) => g.share + 2 * g.give > 0.47)).sort((a, b) => b.exam.share - a.exam.share), chosen = [];
    const far = (a, b) => Math.sqrt(toGenes(habitsOf(a)).reduce((sum, v, i) => sum + (v - toGenes(habitsOf(b))[i]) ** 2, 0) / KEYS.length);
    for (const f of good) if (chosen.length < 3 && chosen.every((c) => far(c.habits, f.habits) > 0.08)) chosen.push(f);
    const lines = ['Four lines of bots bred apart overnight, each against today’s bots and its own ancestors. These are results of matches none of them was bred on: every game type, on every arena, with as many cod as suit it (up to 32). 50% is as good as today’s bots. ± covers 19 cases in 20.', '', '| Line | Points taken from today’s bots | Verdict |', '|---|---|---|', ...found.sort((a, b) => a.island - b.island).map((f) => `| ${f.island} | ${told(f.exam)} | ${chosen.includes(f) ? 'kept' : good.includes(f) ? 'good, but too like another' : 'not clearly better'} |`), ''];
    let better = false;
    if (chosen.length) {
      const was = STYLES.find((q) => q.name === 'Plain') ?? { name: 'Plain', habits: {} }, names = new Set(['Plain']);
      const styles = [...chosen.map((f) => ({ name: nameOf(f.habits, names), habits: f.habits })), was], mix = styles.map((q) => habitsOf(q.habits));
      // Together, as they will be in the game: seats take turns, as styled does.
      const rows = (await Promise.all([1, 2].map((r) => meet(exam(500 + base + r), mix, null)))).flat(), all = judge(rows), games = byGame(rows);
      better = all.share - 2 * all.give > 0.5 && Object.values(games).every((g) => g.share + 2 * g.give > 0.47);
      lines.push(`**Together, as they would be in the game: ${told(all)}**${better ? '' : ', which isn’t clearly better, so nothing changes'}`, '', '| Game | Points taken |', '|---|---|', ...Object.entries(games).map(([g, r]) => `| ${GAMES[g].name} | ${told(r)} |`), '');
      for (const q of styles.slice(0, -1)) lines.push(`### ${q.name}`, '', ...changes(q.habits).slice(0, 8).map((t) => `- ${t}`), '');
      lines.push('One bot in ' + styles.length + ' stays as bots are now. Aim, reactions and speed are the same for all.', '', 'Bred by playing bots, not people: watch a match or two before merging. The numbers are in `cod_game/styles.js`.');
      if (better) writeFileSync(new URL('../styles.js', import.meta.url), `// The kinds of bot there are, each as what it does differently from HABITS in habits.js. Written by \`npm run evolve\`, merged by people.\nexport const STYLES = [\n${styles.map((q) => `  { name: '${q.name}', habits: { ${Object.entries(q.habits).filter(([k, v]) => Math.abs(v - HABITS[k][0]) > 0.02 * (HABITS[k][2] - HABITS[k][1])).map(([k, v]) => `${k}: ${v}`).join(', ')} } },`.replace('{  }', '{}')).join('\n')}\n];\n`);
    } else lines.push('Nothing was clearly better, so nothing changes.');
    writeFileSync(join(out, 'report.md'), `${lines.join('\n')}\n`);
    console.log(lines.join('\n'));
    writeFileSync(join(out, 'better'), better ? 'yes' : 'no');
    return crew.stop();
  }

  // Breeding: `mid` is the best guess, `wide` how far each number is tried either side of it. Each generation is six variations and
  // their mirror images, ranked by how they did. mid moves towards the better ones, and wide grows or shrinks with what paid.
  const start = performance.now(), left = () => minutes * 60 - (performance.now() - start) / 1000, D = KEYS.length, POP = 12, last = Math.min(minutes * 60 * 0.3, 2700);
  let mid = toGenes(habitsOf(pick(STYLES).habits)).map((v) => Math.max(0.02, Math.min(0.98, v + normal() * 0.1))); // each line starts somewhere else
  const wide = KEYS.map(() => 0.13), past = [], tail = [], log = [];
  const weights = Array.from({ length: POP }, (_, i) => Math.max(0, Math.log(POP / 2 + 1) - Math.log(i + 1))), sum = weights.reduce((p, q) => p + q, 0), pay = weights.map((v) => v / sum - 1 / POP), rate = (3 + Math.log(D)) / (5 * Math.sqrt(D)) / 2;
  for (let gen = 1; left() > last; gen++) {
    const list = Object.keys(GAMES).flatMap((g) => Array.from({ length: ['zombies', 'party'].includes(g) ? 1 : 2 }, () => draw(g))), foe = past.length > 2 && rnd() < 0.35 ? pick(past) : null;
    const z = []; for (let i = 0; i < POP / 2; i++) { const v = KEYS.map(normal); z.push(v, v.map((q) => -q)); }
    const kids = await Promise.all(z.map(async (v) => { const rows = await meet(list, toHabits(mid.map((m, i) => m + wide[i] * v[i])), foe); return { v, share: shareOf(rows) }; }));
    kids.sort((a, b) => b.share - a.share);
    for (let i = 0; i < D; i++) {
      const by = kids.reduce((p, k, r) => p + pay[r] * k.v[i], 0), spread = kids.reduce((p, k, r) => p + pay[r] * (k.v[i] ** 2 - 1), 0);
      mid[i] = Math.max(0, Math.min(1, mid[i] + wide[i] * by));
      wide[i] = Math.max(0.05, Math.min(0.3, wide[i] * Math.exp(rate * spread)));
    }
    if (gen % 6 === 0) past.push(toHabits(mid));
    tail.push([...mid]);
    log.push({ gen, best: kids[0].share, middle: (kids[5].share + kids[6].share) / 2, against: foe ? 'ancestor' : 'today' });
    console.log(`line ${island}, generation ${gen}: best ${pc(kids[0].share)}, middle ${pc(log.at(-1).middle)} against ${foe ? 'an ancestor' : 'today’s bots'}, ${(left() / 60).toFixed(0)} min left`);
  }
  // The mean of the last third is steadier than wherever it happened to stop.
  const end = tail.slice(-Math.max(1, Math.ceil(tail.length / 3))), habits = Object.fromEntries(Object.entries(toHabits(KEYS.map((_, i) => end.reduce((p, v) => p + v[i], 0) / end.length))).map(([k, v]) => [k, Number(v.toPrecision(3))]));
  const rows = [];
  for (let round = 0; round < 40; round++) { // fresh matches until the time is up
    const before = performance.now();
    rows.push(...await meet(minutes < 60 ? exam(1000 * island + round + base).filter((_, i) => i % 9 === round % 9) : exam(1000 * island + round + base), habitsOf(habits), null));
    if (left() < ((performance.now() - before) / 1000) * 1.2) break;
  }
  const result = { island, generations: tail.length, matches: rows.length, exam: judge(rows), games: byGame(rows), habits, log };
  writeFileSync(join(out, `style-${island}.json`), JSON.stringify(result, null, 1));
  console.log(`\nline ${island}: ${tail.length} generations, then ${rows.length} fresh matches: ${told(result.exam)} against today’s bots\n${Object.entries(result.games).map(([g, r]) => `  ${GAMES[g].name}: ${told(r)}`).join('\n')}\n${changes(habits).slice(0, 10).map((t) => `  ${t}`).join('\n')}`);
  return crew.stop();
}
/** What is different about some habits, in words, the biggest difference first. */
function changes(habits) {
  return Object.entries(habitsOf(habits)).map(([k, v]) => { const [was, lo, hi, says] = HABITS[k]; return [(v - was) / (hi - lo), `${says}: ${Number(v.toPrecision(2))} (was ${was})`]; }).filter(([d]) => Math.abs(d) > 0.05).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).map(([, t]) => t);
}
/** A name for a kind of bot, from what stands out most about it. */
function nameOf(habits, taken) {
  const words = { window: ['Lookout', 'Streetwise'], peek: ['Lookout', 'Streetwise'], flank: ['Sneaky', 'Blunt'], sly: ['Sneaky', 'Blunt'], round: ['Brawler', 'Prowler'], hurt: ['Careful', 'Stubborn'], hunt: ['Hunter', 'Forgetful'], far: ['Patient', 'Eager'], close: ['Shy', 'Close'], push: ['Eager', 'Patient'], give: ['Shy', 'Stubborn'], weave: ['Slippery', 'Steady'], flip: ['Steady', 'Twitchy'], flips: ['Steady', 'Twitchy'], hop: ['Hopper', 'Grounded'], fetch: ['Greedy', 'Thrifty'], gang: ['Pack', 'Loner'], weak: ['Vulture', 'Fair'], guard: ['Keeper', 'Raider'], chase: ['Keeper', 'Raider'], duck: ['Careful', 'Stubborn'], dash: ['Careful', 'Stubborn'], ideal: ['Patient', 'Close'] };
  const by = Object.entries(habitsOf(habits)).filter(([k]) => words[k]).map(([k, v]) => [(v - HABITS[k][0]) / (HABITS[k][2] - HABITS[k][1]), k]).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  const name = by.map(([d, k]) => words[k][d > 0 ? 0 : 1]).find((w) => !taken.has(w)) ?? `Kind ${taken.size}`;
  taken.add(name);
  return name;
}
