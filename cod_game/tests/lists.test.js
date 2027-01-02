import './plain.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { BREATHER, LISTS, ROOM, SHELVES, fullest, isList, roomy, upNext } from '../lists.js';
import { hasMap, placeFor } from '../maps.js';
import { Guest, VERSION } from '../online.js';
import { cleanRules } from '../rules.js';
import { createGame } from '../sim.js';
import { serve } from '../server/main.js';
import { fromWire } from '../wire.js';
import { ListRoom, openRooms } from '../server/rooms.js';

const HOME = 'https://game.example', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, what, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(20)) if (f()) return; assert.fail(`never: ${what}`); };

test('every list: real arenas and rules that fit them, never the same arena twice running, and each kind of match in turn', () => {
  let n = 0;
  const random = () => (n = (n * 7 + 0.37) % 1);
  for (const [key, { name, says, most, of }] of Object.entries(LISTS)) {
    assert.ok(name && says && most >= 2 && most <= 64);
    const seen = new Set();
    let last = null;
    for (let i = 0; i < 40; i++) {
      const next = upNext(key, last, random), many = of.some(([, maps]) => maps.length > 1);
      assert.ok(hasMap(next.map), next.map);
      assert.equal(placeFor(next.rules.mode, next.map), next.map, `${key}: ${next.map} suits it`);
      assert.deepEqual(next.rules, cleanRules(next.rules));
      if (many && last) assert.notEqual(next.map, last.map);
      if (last && of.length > 1) assert.ok(next.rules.mode !== last.rules.mode || next.rules.song !== last.rules.song || next.rules.elite !== last.rules.elite || next.rules.rabble !== last.rules.rabble, `something else: ${key}`);
      seen.add(`${next.rules.mode}${next.rules.song}${next.rules.elite},${next.rules.rabble}`);
      last = next;
    }
    assert.equal(seen.size, of.length);
    for (const [rules, maps] of of) for (const map of maps) if (key === 'big') assert.ok(createGame({ map, rules: cleanRules(rules) }).tanks.length >= 2, `${map} has tanks`);
  }
  assert.ok(isList('big') && !isList('constructor') && !isList('any') && !isList(null));
});

let app;
before(async () => { app = await serve({ port: 0, origins: [HOME], most: 6 }); });
after(() => app.close());
/** Somebody on a real connection. */
function join(query, name) {
  const ws = new WebSocket(`ws://127.0.0.1:${app.port}/play?${query}`, { headers: { origin: HOME } }), hears = [], ends = [], got = { news: [], went: 0 };
  ws.binaryType = 'arraybuffer';
  ws.onmessage = ({ data }) => { const m = typeof data === 'string' ? JSON.parse(data) : fromWire(data); if (m.k === 'room') { got.code = m.code; return; } if (m.k === 'no') got.no = m.why; got.news.push(m.k); hears.forEach((f) => f(m)); };
  ws.onclose = () => ends.forEach((f) => f());
  got.close = () => ws.close();
  got.send = (m) => ws.send(JSON.stringify(m));
  const open = new Promise((r) => { ws.onopen = r; ws.onerror = r; });
  const link = { send: (m) => open.then(() => ws.readyState === 1 && ws.send(JSON.stringify(m))), onMessage: (f) => hears.push(f), onClose: (f) => ends.push(f), close: () => ws.close() };
  got.guest = new Guest(link, name, { joined: (playing) => { got.joined = playing; }, go() { got.went++; }, who() {}, gone() {}, ranked() {}, plan: (rules, map) => { got.plan = { rules, map }; } });
  return got;
}
test('one tap: the first gets a new match with bots, and the next is put in with them', async () => {
  const a = join('list=quick', 'Ann');
  await until(() => a.went, 'it starts by itself');
  const room = app.rooms.get(a.code);
  assert.ok(room instanceof ListRoom && room.playing && room.g.ents.filter((e) => !e.off).length === room.rules.cods && room.g.ents.filter((e) => e.bot && !e.off).length === room.rules.cods - 1);
  assert.equal(a.guest.list, 'quick');
  const b = join('list=any', 'Bob');
  await until(() => b.joined !== undefined, 'the second is in');
  assert.ok(b.code === a.code && b.joined === true, 'in the same one, which is going on');
  assert.equal(room.g.ents.filter((e) => e.bot && !e.off).length, room.rules.cods - 2, 'in place of a bot');
  assert.ok(room.boss === -1 && a.guest.boss === -1 && b.guest.boss === -1, 'nobody is in charge');
  const { map } = room;
  a.send({ k: 'start', level: 'easy', bots: false, map: 'flats', rules: {} });
  a.send({ k: 'open', open: false });
  await wait(150);
  assert.ok(room.map === map && room.open && room.bots, 'whatever they say');
  assert.deepEqual(app.rooms.listed().map((r) => [r.list, r.people, r.most, r.host]), [['quick', 2, 10, '']]);
  const c = join('list=zombies', 'Cat');
  await until(() => c.went, 'another kind is another match');
  assert.notEqual(c.code, a.code);
  for (const p of [a, b, c]) p.close();
  await until(() => app.rooms.people === 0, 'all gone');
});
test('one match follows another, and whoever comes in between waits for it', async () => {
  const a = join('list=squads', 'Ann');
  await until(() => a.went, 'started');
  const room = app.rooms.get(a.code), first = [room.map, room.rules.mode];
  a.plan = null;
  const swim = (name) => { const [seat] = [...room.guests].find(([, p]) => p.name === name); for (let i = 0; i < 80; i++) room.hear(seat, { k: 'at', vx: 6, vz: 0 }); };
  swim('Ann');
  room.g.won = 0; room.g.winner = room.g.ents[0];
  await until(() => a.plan, 'they hear what is next');
  assert.ok(a.plan.map !== first[0] && a.plan.rules.mode !== first[1] && !room.live);
  const b = join('list=squads', 'Bob');
  await until(() => b.joined !== undefined, 'in');
  assert.ok(b.joined === false && b.code === a.code && b.plan.map === a.plan.map, 'to wait');
  room.over -= BREATHER * 1000;
  await until(() => a.went === 2 && b.went === 1, 'the next');
  assert.ok(room.map === a.plan.map && room.rules.mode === a.plan.rules.mode && b.guest.map === room.map && room.live);
  swim('Bob'); // he swims about, and Ann has put her phone down
  assert.equal(room.guests.size, 2);
  room.g.winner = room.g.ents[0];
  await until(() => room.over, 'over again');
  room.over -= BREATHER * 1000;
  await until(() => a.no && b.went === 2, 'only those who are there go on');
  assert.ok(a.no === 'idle' && !b.no);
  a.close(); b.close();
});
test('matches with bots of different levels are kept apart, and the level stays from one to the next', () => {
  const rooms = openRooms({ whose: () => null, taken: () => false, dressed: (s) => s }, { most: 9 }), sit = (r) => r.guests.set(0, { name: 'x', link: { send() {}, close() {} }, swum: 1e9 });
  try {
    const easy = rooms.play('zombies', 'easy'), hard = rooms.play('zombies', 'hard');
    assert.ok(easy !== hard && easy.level === 'easy' && hard.about().level === 'hard');
    assert.equal(rooms.play('zombies', 'easy'), easy);
    sit(hard);
    assert.equal(rooms.play('zombies'), hard, 'a page that doesn\u2019t say goes where the people are');
    assert.equal(rooms.play('any', 'hard'), hard);
    const quick = rooms.play('any', 'expert');
    assert.ok(quick.list === 'quick' && quick.level === 'expert');
    hard.tend();
    assert.ok(hard.playing && hard.level === 'hard');
  } finally { rooms.close(); }
});
test('no more than fit, nonsense is refused, and a full server says so', async () => {
  const rooms = openRooms({ whose: () => null, taken: () => false, dressed: (s) => s }, { most: 2 });
  try {
    const one = rooms.play('zombies');
    assert.equal(rooms.play('zombies'), one, 'two at once share it, before either has said hello');
    for (let i = 0; i < LISTS.zombies.most; i++) one.guests.set(i, { name: 'x', link: { send() {} } });
    assert.ok(one.room === 0 && one.admit({ name: 'y' }, {}) === null);
    const two = rooms.play('zombies');
    assert.ok(two && two !== one);
    assert.equal(rooms.play('big'), null, 'no room for another');
    assert.equal(rooms.play('any'), null);
    one.guests.clear();
    one.empty = Date.now() - 60e3;
    assert.equal(one.tend(), false, 'and an empty one goes');
  } finally { rooms.close(); }
  const h = join('list=zombies&level=expert', 'Kim'), odd = join('list=zombies&level=constructor', 'Lou');
  await until(() => h.code && odd.code, 'both in');
  assert.ok(h.code !== odd.code && app.rooms.get(h.code).level === 'expert' && app.rooms.get(odd.code).level === 'medium');
  h.close(); odd.close();
  const x = join('list=constructor', 'Eve');
  await until(() => x.no, 'an answer');
  assert.equal(x.no, 'nobody');
  x.close();
});
test('the first page shows the fullest three there is room in, matches with rules of their own among them', async () => {
  const m = (code, people, most, more) => ({ code, people, most, playing: true, ...more });
  assert.deepEqual(fullest([m('A', 1, 10), m('B', 12, 12), m('C', 5, 64), m('D', 3, 8, { ranked: 'dm' }), m('E', 2, 64, { own: true }), m('F', 2, 12, { playing: false }), m('G', 0, 9), null, { people: 9, most: 10 }]).map((r) => r.code), ['C', 'E', 'F']);
  assert.deepEqual([fullest(undefined), fullest('x'), fullest([])], [[], [], []]);
  const room = app.rooms.create('someone');
  room.guests.set(0, { name: 'Ann', link: { send() {}, close() {} } });
  Object.assign(room, { boss: 0, rules: cleanRules({ mode: 'teams', hard: 1, heavy: 1 }) });
  const { hard, own, host } = room.about();
  assert.deepEqual([hard, own, host], [1, true, 'Ann']);
  room.rules = cleanRules({});
  assert.ok(!('hard' in room.about()) && !('own' in room.about()));
  room.guests.clear();
});
test('the first page: every kind of match is on one shelf, and only one', () => {
  const all = SHELVES.flatMap((s) => s.of), choices = ['landing', 'bulge', 'drop']; // those are asked about on the page of the assault
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual([...all].sort(), ['assault', ...Object.keys(LISTS).filter((k) => !choices.includes(k) && (!/^(gilled|small|lights)-/.test(k) || k === 'lights-zombies'))].sort());
  for (const s of SHELVES) assert.ok(s.says.length < 37 && s.of.length <= 7);
});
test('every rule on every list is one that exists, or it would quietly be the usual one', () => {
  for (const [k, l] of Object.entries(LISTS)) for (const [r] of l.of) { const full = cleanRules(r); for (const [q, v] of Object.entries(r)) assert.deepEqual(full[q], v, `${k}: ${q}`); }
});
test('every list has its colours, its own or those of the page it is on, or the home page could not show it as what was played last', () => {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8').split('\n'), looks = main.find((l) => l.startsWith('const LOOKS = ')), families = [...main.find((l) => l.startsWith('const family = ')).matchAll(/'(\w+)'/g)].map((m) => m[1]).filter((f) => LISTS[f]);
  const has = (k) => looks.includes(` ${k}: [`);
  for (const k of Object.keys(LISTS)) assert.ok(has(k) || families.some((f) => k.startsWith(f) && has(f)), k);
  for (const k of SHELVES.flatMap((s) => s.of).filter((q) => LISTS[q])) assert.ok(has(k) || families.some((f) => k.startsWith(f) && has(f)), k);
});
test('fewer cod in a deathmatch where there is less room, and as many as ever where there is plenty', () => {
  for (const id of Object.keys(ROOM)) assert.ok(hasMap(id) && ROOM[id].solo >= 5 && ROOM[id].teams % 2 === 0, id);
  const at = (mode, map, cods) => roomy(cleanRules({ mode, cods }), map).cods;
  assert.deepEqual([at('solo', 'caves', 10), at('teams', 'arena', 12), at('teams', 'harbour', 16), at('teams', 'city', 32), at('solo', 'caves', 3), at('flag', 'caves', 12)], [5, 6, 10, 32, 3, 12]);
  for (const k of ['quick', 'melee', 'tackle', 'hard', 'squads', 'silly']) { let last = null; for (let i = 0; i < 30; i++) { last = upNext(k, last); const most = ROOM[last.map]?.[last.rules.mode]; assert.ok(!most || last.rules.cods <= most, `${k} ${last.map}`); } }
});
