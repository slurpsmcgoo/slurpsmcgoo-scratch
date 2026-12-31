import './plain.mjs';
import assert from 'node:assert/strict';
import { fromWire } from '../wire.js';
import { after, before, test } from 'node:test';
import { Guest, VERSION } from '../online.js';
import { RANKED, cleanRules, played } from '../rules.js';
import { LEVELS, backIn, createGame, step } from '../sim.js';
import { MAPS } from '../maps.js';
import { LAUDE, THEMES, cleanSkin } from '../skin.js';
import { FEATS, wonBy } from '../feats.js';
import { Host } from '../online.js';
import { openAccounts } from '../server/accounts.js';
import { serve } from '../server/main.js';
import { START, openRanked, pair } from '../server/ranked.js';

const HOME = 'https://game.example', idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, what, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(20)) if (f()) return; assert.fail(`never: ${what}`); };
let app;
before(async () => { app = await serve({ port: 0, origins: [HOME], most: 6 }); });
const open = [];
after(() => { open.forEach((f) => f()); app.close(); });
const ask = async (path) => (await fetch(`http://127.0.0.1:${app.port}${path}`, { headers: { origin: HOME } })).json();
const dial = (query) => new Promise((resolve, reject) => {
  const ws = new WebSocket(`ws://127.0.0.1:${app.port}/play${query}`, { headers: { origin: HOME } }), hears = [], ends = []; ws.binaryType = 'arraybuffer';
  let code;
  ws.onmessage = ({ data }) => { const m = typeof data === 'string' ? JSON.parse(data) : fromWire(data); if (code) return hears.forEach((f) => f(m)); if (m.k !== 'room') return reject(new Error(m.why)); code = m.code; resolve({ code, send: (v) => ws.readyState === 1 && ws.send(JSON.stringify(v)), onMessage: (f) => hears.push(f), onClose: (f) => ends.push(f), close: () => ws.close() }); };
  ws.onclose = () => { reject(new Error('closed')); ends.forEach((f) => f()); };
  ws.onerror = () => {};
});
/** Stand in line. */
async function seek(me, more = {}) {
  const link = await dial('?line=1'), s = { link, news: [] };
  open.push(() => link.close());
  link.onMessage((m) => { s.news.push(m); if (m.k === 'found') s.found = m; if (m.k === 'no') s.no = m.why; });
  link.send({ k: 'seek', v: VERSION, token: me?.token, kind: 'duel', touch: false, ...more });
  return s;
}
/** Take a seat in a match and keep playing. */
async function sit(code, me, ready = true) {
  const link = await dial(`?code=${code}`), p = { link, said: [] };
  p.guest = new Guest(link, me.me.name, { joined() {}, go() { p.on = true; }, who() {}, gone: (why) => { p.gone = why; }, ranked: () => { p.casual = true; }, contest: (m) => { p.said.push(m); if (m.k === 'meet' && ready && !m.ready.includes(p.guest.seat)) link.send({ k: 'ready' }); } }, { token: me.token, level: 7 });
  const timer = setInterval(() => { if (p.guest.playing) p.guest.step(idle, 1 / 60); }, 1000 / 60);
  p.stop = () => { clearInterval(timer); link.close(); };
  open.push(p.stop);
  p.heard = (k) => p.said.find((m) => m.k === k);
  return p;
}

test('the line: like with like at first, anyone in the end', () => {
  const p = (id, rating, secs, more = {}) => ({ id, kinds: ['duel'], touch: false, rating: { duel: rating, dm: rating }, since: 1e6 - secs * 1000, ...more });
  const ids = (line) => pair(line, 1e6)?.who.map((q) => q.id).sort().join('');
  assert.equal(pair([], 1e6), null);
  assert.equal(pair([p('a', 1000, 5)], 1e6), null);
  assert.equal(ids([p('a', 1000, 1), p('b', 1100, 1)]), 'ab');
  assert.equal(ids([p('a', 1000, 1), p('b', 1600, 1)]), undefined, 'far apart');
  assert.equal(ids([p('a', 1000, 60), p('b', 1600, 1)]), 'ab', 'but not for ever');
  assert.equal(ids([p('a', 1000, 1), p('b', 1000, 1, { touch: true })]), undefined, 'a phone and a mouse');
  assert.equal(ids([p('a', 1000, 9), p('b', 1000, 1, { touch: true })]), 'ab');
  assert.equal(ids([p('a', 1000, 2), p('b', 1120, 2), p('c', 1010, 2)]), 'ac', 'the closest');
  assert.equal(ids([p('a', 1000, 99), p('b', 1000, 99, { kinds: ['dm'] })]), undefined);
  const dm = (n, secs) => Array.from({ length: n }, (_, i) => p(`${i}`, 1000, secs, { kinds: ['dm'] }));
  assert.deepEqual([dm(3, 5), dm(3, 13), dm(4, 0), dm(11, 1), dm(2, 20), dm(2, 50)].map((l) => pair(l, 1e6)?.who.length ?? 0), [0, 3, 4, 8, 0, 2]);
});
test('ratings: winning gains, quitting loses, phones and mice apart, and the same two not for ever', async () => {
  let now = 1e12;
  const a = openAccounts(':memory:'), r = openRanked(a.db, () => now), ids = [];
  for (const n of ['Anna', 'Bert', 'Cora']) ids.push(a.whose((await a.signUp(n, 'a password')).token).id);
  const [x, y, z] = ids, play = (sx, sy, more = {}) => r.rate('duel', [{ id: x, touch: false, score: sx }, { id: y, touch: false, score: sy, ...more }]);
  const first = play(10, 3);
  assert.ok(first[x].change === 24 && first[y].change === -24);
  assert.ok(play(2, 9, { quit: true })[x].change > 0, 'ahead, but it left');
  assert.deepEqual([r.of(x, 'duel', false).games, r.of(x, 'duel', true).games, r.of(x, 'dm', false).rating], [2, 0, START]);
  for (let i = 0; i < 2; i++) play(10, 0);
  const gains = Array.from({ length: 5 }, () => play(10, 0)[x].change);
  assert.equal(gains.at(-1), 0, gains.join());
  now += 864e5;
  assert.ok(play(10, 0)[x].change > 0, 'tomorrow is another day');
  const three = r.rate('dm', [{ id: x, touch: true, score: 15 }, { id: y, touch: true, score: 8 }, { id: z, touch: false, score: 9 }]);
  assert.ok(three[x].change > three[z].change && three[z].change > three[y].change);
  const list = r.list();
  assert.deepEqual([list.dm.phone.map((p) => p.name), list.dm.mouse.map((p) => p.name)], [['Anna', 'Bert'], ['Cora']]);
  assert.deepEqual(r.rate('duel', [{ id: x, touch: false, score: 1 }, { id: 'gone', touch: false, score: 0 }]), {});
});
test('a duel from the line to the ratings, and leaving is losing', async () => {
  const [one, two, three] = await Promise.all(['Codone', 'Codtwo', 'Codtri'].map((n) => app.accounts.signUp(n, 'a password')));
  assert.equal((await (async () => { const s = await seek(null); await until(() => s.no, 'refused'); return s; })()).no, 'signin');
  const [a, b] = [await seek(one), await seek(two)];
  await until(() => a.found && b.found, 'a match');
  assert.equal(a.found.code, b.found.code);
  assert.equal(a.found.kind, 'duel');
  const nosy = await sit(a.found.code, three);
  await until(() => nosy.gone, 'kept out');
  const [p, q] = [await sit(a.found.code, one), await sit(a.found.code, two)];
  await until(() => p.on && q.on && p.heard('versus'), 'it starts by itself');
  assert.equal(p.heard('versus').who.length, 2);
  const room = app.rooms.get(a.found.code);
  assert.deepEqual(room.g.rules, played(cleanRules(RANKED.duel.rules)));
  assert.ok(room.g.ents.filter((e) => !e.off).length === 2 && !room.g.ents.some((e) => e.bot && !e.off));
  assert.ok(!(await ask('/api/rooms')).rooms.some((m) => m.code === a.found.code), 'not in the list');
  p.guest.link.send({ k: 'start', level: 'easy', bots: true, map: 'city', rules: { goal: 5 } });
  await wait(1200);
  assert.equal(room.g.rules.goal, 10);
  room.g.ents[q.guest.seat].score = 8;
  q.stop();
  await until(() => p.heard('rated'), 'a rating');
  assert.ok(p.heard('rated').change > 0 && room.g.winner.id === p.guest.seat);
  const { duel } = await ask('/api/ranked');
  assert.deepEqual(duel.mouse.map((r) => [r.name, r.wins, r.games]), [['Codone', 1, 1], ['Codtwo', 0, 1]]);
  assert.ok(!p.casual, 'the casual board stays out of it');
  const back = await sit(a.found.code, two).catch(() => ({ gone: 'x' }));
  await until(() => back.gone, 'no way back in');
  p.stop(); nosy.stop();
});
test('nothing starts until everyone is ready, and they see each other meanwhile', async () => {
  const [one, two] = await Promise.all(['Eager', 'Slow'].map((n) => app.accounts.signUp(n, 'a password')));
  const [a, b] = [await seek(one), await seek(two)];
  await until(() => a.found && b.found, 'a match');
  const [p, q] = [await sit(a.found.code, one), await sit(a.found.code, two, false)], room = app.rooms.get(a.found.code), last = (s) => s.said.filter((m) => m.k === 'meet').at(-1);
  await until(() => last(q)?.ready.length === 1, 'one is ready');
  assert.deepEqual([last(q).ready, last(q).who.map((w) => [w.level, w.rating, w.games]), last(q).map === room.arena, last(q).left > 20], [[p.guest.seat], [[7, 1000, 0], [7, 1000, 0]], true, true]);
  await wait(300);
  assert.ok(!room.playing && !p.on);
  q.link.send({ k: 'ready' });
  await until(() => p.on && q.on, 'and then it starts');
  assert.equal(room.g.map.id, last(p).map);
  p.stop(); q.stop();
});
test('whoever isn’t ready in time goes, at no cost, and the other looks again', async () => {
  const [one, two] = await Promise.all(['Prompt', 'Asleep'].map((n) => app.accounts.signUp(n, 'a password')));
  const [a, b] = [await seek(one), await seek(two)];
  await until(() => a.found && b.found, 'a match');
  const [p, q] = [await sit(a.found.code, one), await sit(a.found.code, two, false)], room = app.rooms.get(a.found.code);
  await until(() => room.eager.size === 1, 'one is ready');
  room.met -= 31e3;
  await until(() => p.heard('off') && q.heard('off'), 'called off');
  assert.deepEqual([p.heard('off').why, q.heard('off').why, room.playing], [undefined, 'slow', false]);
  assert.ok(!(await ask('/api/ranked')).duel.mouse.some((r) => ['Prompt', 'Asleep'].includes(r.name)), 'nobody is rated for it');
  p.stop(); q.stop();
});
test('if the other never comes, the match is off', async () => {
  const [one, two] = await Promise.all(['Early', 'Never'].map((n) => app.accounts.signUp(n, 'a password')));
  const [a, b] = [await seek(one, { kind: 'any' }), await seek(two, { kind: 'any' })];
  await until(() => a.found, 'a match');
  const p = await sit(a.found.code, one);
  await until(() => p.guest.seat >= 0, 'a seat');
  app.rooms.get(a.found.code).made -= 20e3;
  await until(() => p.heard('off'), 'called off');
  assert.ok(!app.rooms.get(a.found.code) || app.rooms.get(a.found.code).g.t === 0);
  p.stop(); b.link.close();
});
test('ranked rules are ones the game knows, on arenas that treat both sides alike', () => {
  for (const { rules, maps, least, most } of Object.values(RANKED)) {
    for (const [k, v] of Object.entries(rules)) assert.equal(cleanRules(rules)[k], v, k);
    assert.ok(maps.every((id) => MAPS.some((m) => m.id === id && m.size <= 34)) && least >= 2 && most <= 8);
    const g = createGame({ map: maps[0], rules });
    assert.ok(!g.picks.some((p) => ['copter', 'salvo'].includes(p.kind)) && !g.map.kegs.length);
  }
});
test('every level of bot beats the one below', () => {
  const names = Object.keys(LEVELS);
  assert.deepEqual(names, ['easy', 'medium', 'hard', 'expert', 'master']);
  for (let i = 1; i < names.length; i++) {
    let up = 0, down = 0;
    for (let n = 0; n < 12; n++) {
      const g = createGame({ seed: n * 77 + 5, map: RANKED.duel.maps[n % 6], bots: 1, rules: RANKED.duel.rules }), [a, b] = n % 2 ? g.ents : [...g.ents].reverse();
      g.ents[0].bot = true; a.level = LEVELS[names[i]]; b.level = LEVELS[names[i - 1]];
      while (!g.winner && g.t < 400) { step(g, idle, 1 / 60); g.events.length = 0; }
      up += a.score; down += b.score;
    }
    assert.ok(up > down * 1.1, `${names[i]}: ${up} to ${down}`);
  }
});
test('ranked: one of each weapon at a time, moving round, no sniper, and two plates', () => {
  for (const { rules, maps } of [RANKED.duel, RANKED.dm]) for (const map of maps) {
    const g = createGame({ map, bots: 1, rules: { ...rules, hands: 0 }, seed: 3 }), me = g.ents[0], idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
    g.ents[1].dead = 1e6;
    const kinds = [...new Set(g.picks.map((p) => p.kind))].filter((k) => k !== 'armor');
    assert.deepEqual(kinds.toSorted(), ['plate', 'rail', 'rocket', 'shell', 'smg']);
    for (const kind of kinds) {
      const all = g.picks.filter((p) => p.kind === kind), up = () => all.filter((p) => !p.wait);
      assert.equal(up().length, 1, `${map} ${kind}`);
      const [first] = up();
      Object.assign(me, { x: first.x, z: first.z, y: first.y, vx: 0, vz: 0, hp: 5, dead: 0 });
      g.events.length = 0;
      step(g, idle, 1 / 60);
      assert.equal(g.events.find((e) => e.type === 'pick' && e.kind === kind)?.had, undefined);
      assert.equal(up().length, 0);
      const next = all.filter((p) => p.wait < 99);
      assert.ok(next.length === 1 && next[0] !== first && next[0].wait >= 29, `${map} ${kind}: ${next[0]?.wait}`);
    }
    assert.equal(me.plates, 2);
    assert.ok(backIn(g, 'plate') === 60 && backIn(g, 'rail') === 60 && backIn(g, 'shell') === 30);
  }
});
test('finding a weapon you have already says so', () => {
  const g = createGame({ map: 'flats', bots: 1, seed: 3 }), me = g.ents[0], pad = g.picks.find((p) => p.kind === 'shell');
  me.shells = 2;
  Object.assign(me, { x: pad.x, z: pad.z, y: pad.y });
  step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60);
  assert.equal(g.events.find((e) => e.type === 'pick').had, true);
});

test('Cod School has a ladder of its own, and nobody is sent there without asking', async () => {
  const p = (id, secs, kinds = ['school']) => ({ id, kinds, touch: false, rating: { duel: 1000, dm: 1000, school: 1000 }, since: 1e6 - secs * 1000 });
  assert.equal(pair([p('a', 5), p('b', 5)], 1e6), null, 'wait a little for more');
  assert.deepEqual([pair([p('a', 20), p('b', 2)], 1e6).kind, pair([p('a', 1), p('b', 1), p('c', 1), p('d', 1)], 1e6).who.length], ['school', 4]);
  assert.equal(pair([p('a', 99), p('b', 99, ['duel', 'dm'])], 1e6), null);
  const [one, two] = await Promise.all(['Anyone', 'Pupil'].map((n) => app.accounts.signUp(n, 'a password')));
  const [a, b] = [await seek(one, { kind: 'any' }), await seek(two, { kind: 'school' })];
  await wait(1500);
  assert.ok(!a.found && !b.found && !a.no && !b.no);
  a.link.close(); b.link.close();
});
test('summa cod laude: the title and the gown are for the best in the world, and go to whoever passes them', async () => {
  const app = await serve({ port: 0, origins: [HOME] });
  try {
    const { accounts } = app, ranked = openRanked(accounts.db), who = [];
    for (const n of ['Prof', 'Dean', 'Fresher']) who.push((await accounts.signUp(n, 'a password')));
    const [x, y, z] = who.map((w) => w.me.id), gown = { ...THEMES[2][1], gear: LAUDE }, room = app.rooms.create(), on = (id, skin = gown) => room.fitting(skin, { id });
    const play = (a, b, touch = false) => ranked.rate('school', [{ id: a, touch, score: 9 }, { id: b, touch: false, score: 1 }]);
    const stats = async (w) => (await (await fetch(`http://127.0.0.1:${app.port}/api/stats`, { headers: { origin: HOME, authorization: `Bearer ${w.token}` } })).json()).laude;
    assert.equal(ranked.first('school'), null);
    play(x, y); play(x, y);
    assert.equal(ranked.first('school'), null, 'two matches aren’t enough');
    play(x, z);
    assert.equal(ranked.first('school').name, 'Prof');
    assert.deepEqual([on(x).gear, on(x).title, on(y).gear, on(y).title, on(null).gear], [LAUDE, 1, 0, undefined, 0]);
    assert.equal(on(x, null).title, 1, 'whatever they look like');
    assert.equal(on(y, { ...THEMES[1][1], title: 1 }).title, undefined, 'nobody gives it to themselves');
    assert.deepEqual([await stats(who[0]), await stats(who[1])], [true, undefined]);
    for (let i = 0; i < 4; i++) { play(z, y, true); play(z, x, true); }
    assert.equal(ranked.first('school').name, 'Fresher', 'with a phone or a mouse, all the same');
    assert.deepEqual([on(x).gear, on(x).title, on(z).gear, on(z).title], [0, undefined, LAUDE, 1]);
    assert.equal((await (await fetch(`http://127.0.0.1:${app.port}/api/ranked`, { headers: { origin: HOME } })).json()).laude.name, 'Fresher');
  } finally { app.close(); }
  const host = new Host({ name: 'Host', bots: false, seed: 1 });
  assert.deepEqual([host.fitting({ ...THEMES[1][1], gear: LAUDE, title: 1 }).gear, host.fitting({ ...THEMES[1][1], title: 1 }).title], [0, undefined], 'a phone that hosts can’t know');
  assert.equal(cleanSkin({ ...THEMES[1][1], title: 'x' }).title, undefined);
});
test('the scholar’s cap: win a ranked Cod School match with six or more, all right', async () => {
  const [one, two] = await Promise.all(['Clever', 'Clueless'].map((n) => app.accounts.signUp(n, 'a password')));
  const [a, b] = [await seek(one, { kind: 'school' }), await seek(two, { kind: 'school' })];
  await until(() => a.found && b.found, 'a match', 25000);
  assert.equal(a.found.kind, 'school');
  const [p, q] = [await sit(a.found.code, one), await sit(a.found.code, two)], room = app.rooms.get(a.found.code);
  await until(() => p.on && q.on, 'it starts');
  const me = room.g.ents[p.guest.seat];
  assert.ok(me.dead && room.g.rules.mode === 'school');
  p.guest.link.send({ k: 'quiz', a: [[0, 0], [31, 0], [61, 0]] });
  await until(() => !me.dead, 'in');
  assert.deepEqual(me.sums, { asked: 3, right: 3 });
  Object.assign(me, { dead: 0.5, hp: 0, grade: null, sat: 0 });
  await wait(100);
  p.guest.link.send({ k: 'quiz', a: [[1, 0], [32, 0], [62, 0]] });
  await until(() => !me.dead, 'in again');
  assert.deepEqual(me.sums, { asked: 6, right: 6 });
  me.score = 5;
  room.g.t += 70; // long enough to count
  q.stop();
  await until(() => p.heard('rated'), 'a rating');
  assert.equal(p.heard('rated').kind, 'school');
  const { stats } = app.accounts.stats(one.me.id);
  assert.equal(stats['best.perfect'], 1);
  assert.ok(wonBy(stats).has('gear:22') && FEATS.some((f) => f.prize.join() === 'gear,22'));
  assert.equal(app.accounts.stats(two.me.id).stats['best.perfect'], undefined);
  p.stop();
});
