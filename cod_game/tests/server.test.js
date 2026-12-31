import './plain.mjs';
import assert from 'node:assert/strict';
import { fromWire } from '../wire.js';
import { connect } from 'node:net';
import { after, before, test } from 'node:test';
import { Guest, VERSION } from '../online.js';
import { cutShort, touring } from '../sim.js';
import { Refusal, openAccounts } from '../server/accounts.js';
import { serve } from '../server/main.js';

const HOME = 'https://game.example';
const idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, what, ms = 5000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(20)) if (f()) return; assert.fail(`never: ${what}`); };
const no = (status) => (err) => err instanceof Refusal && err.status === status;
let app;
before(async () => { app = await serve({ port: 0, origins: [HOME], most: 4 }); });
after(() => app.close());

const ask = async (path, body, token, origin = HOME) => { const r = await fetch(`http://127.0.0.1:${app.port}${path}`, { method: body ? 'POST' : 'GET', headers: { origin, ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) }); return { status: r.status, cors: r.headers.get('access-control-allow-origin'), ...(await r.json()) }; };
function dial(query = '', origin = HOME) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${app.port}/play${query}`, { headers: { origin } }); ws.binaryType = 'arraybuffer';
    const hears = [], ends = [];
    let code;
    ws.onmessage = ({ data }) => { const m = typeof data === 'string' ? JSON.parse(data) : fromWire(data); if (code) return hears.forEach((f) => f(m)); if (m.k !== 'room') return reject(new Error(m.why)); code = m.code; resolve({ code, ws, send: (v) => ws.readyState === 1 && ws.send(JSON.stringify(v)), onMessage: (f) => hears.push(f), onClose: (f) => ends.push(f), close: () => ws.close() }); };
    ws.onclose = () => { reject(new Error('closed')); ends.forEach((f) => f()); };
    ws.onerror = () => {};
  });
}
/** A player who joins and keeps playing until stopped. */
async function player(code, me) {
  const link = await dial(code ? `?code=${code}` : '');
  const p = { link, code: link.code, events: [], input: idle };
  p.guest = new Guest(link, me.name, { joined() {}, go() {}, who() {}, gone: (why) => { p.gone = why; }, ranked: (board, change) => { p.ranks = { board, change }; } }, me);
  const timer = setInterval(() => { if (p.guest.playing) p.events.push(...p.guest.step(p.input, 1 / 60)); }, 1000 / 60);
  p.stop = () => { clearInterval(timer); link.close(); };
  await until(() => p.guest.seat >= 0 || p.gone, 'a seat');
  return p;
}

test('accounts: sign up, sign in, recover, and delete', async () => {
  const a = openAccounts(':memory:');
  const one = await a.signUp('Dismo', 'correct horse');
  assert.match(one.recovery, /^(\w{4}-){3}\w{4}$/);
  assert.equal(a.whose(one.token).name, 'Dismo');
  assert.equal(a.whose('nonsense'), null);
  await assert.rejects(a.signUp('dismo', 'another one'), no(409));
  await assert.rejects(a.signUp('x', 'long enough'), no(400));
  await assert.rejects(a.signUp('<b>hi</b>', 'long enough'), no(400));
  await assert.rejects(a.signUp('Fine', 'short'), no(400));
  await assert.rejects(a.signIn('Dismo', 'wrong'), no(401));
  await assert.rejects(a.signIn('Nobody', 'wrong'), no(401));
  const two = await a.signIn('DISMO', 'correct horse');
  assert.equal(two.me.id, one.me.id);
  await assert.rejects(a.recover('Dismo', 'WRONG-CODE', 'new password'), no(401));
  const three = await a.recover('Dismo', one.recovery.toLowerCase().replaceAll('-', ' '), 'new password');
  assert.equal(a.whose(two.token), null, 'signed out everywhere');
  await assert.rejects(a.recover('Dismo', one.recovery, 'again again'), no(401), 'a code works once');
  await assert.rejects(a.signIn('Dismo', 'correct horse'), no(401));
  await assert.rejects(a.leave(three.token, 'wrong'), no(401));
  await a.leave(three.token, 'new password');
  assert.equal(a.whose(three.token), null);
  assert.equal(a.taken('Dismo'), false);
});
test('guessing passwords is cut short, even the right one, until time passes', async () => {
  let now = 1e12;
  const a = openAccounts(':memory:', () => now);
  await a.signUp('Target', 'correct horse');
  for (let i = 0; i < 10; i++) await assert.rejects(a.signIn('Target', `guess ${i}`, '10.0.0.1'), no(401));
  await assert.rejects(a.signIn('Target', 'correct horse', '10.0.0.1'), no(429));
  await a.signIn('Target', 'correct horse', '10.0.1.1'); // but that doesn't lock out Target, who is somewhere else
  now += 16 * 60e3;
  await a.signIn('Target', 'correct horse', '10.0.0.1');
});
test('guessing from many places is cut short too, but a recovery code still works', async () => {
  const a = openAccounts(':memory:', () => 1e12);
  const { recovery } = await a.signUp('Target', 'correct horse');
  for (let i = 0; i < 60; i++) await a.signIn('Target', 'a guess', `10.0.0.${i % 12}`).catch(() => {});
  await assert.rejects(a.signIn('Target', 'correct horse', '10.0.1.1'), no(429));
  await a.recover('Target', recovery, 'battery staple', '10.0.1.1');
});
test('passwords, codes and sign-ins are never stored as they are', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const file = `${process.env.TMPDIR ?? '/tmp'}/cod-test-${process.pid}.sqlite`;
  const a = openAccounts(file);
  const { token, recovery } = await a.signUp('Secret', 'correct horse');
  const db = new DatabaseSync(file);
  const all = JSON.stringify([db.prepare('SELECT * FROM people').all(), db.prepare('SELECT * FROM signins').all()]);
  for (const s of ['correct horse', token, recovery, recovery.replaceAll('-', '')]) assert.ok(!all.includes(s));
  db.close(); a.close();
  const b = openAccounts(file);
  assert.equal(b.whose(token).name, 'Secret', 'and they survive a restart');
  b.close();
  const { rmSync } = await import('node:fs');
  for (const e of ['', '-wal', '-shm']) rmSync(file + e, { force: true });
});
test('only the game’s own pages may use it', async () => {
  assert.equal((await ask('/health')).cors, HOME);
  assert.equal((await ask('/health', null, null, 'https://elsewhere.example')).cors, null);
  await assert.rejects(dial('', 'https://elsewhere.example'), /closed/);
  assert.equal((await ask('/api/nothing')).status, 404);
  assert.equal((await ask('/api/signin', { name: ['x'], password: { a: 1 } })).status, 401);
  assert.equal((await ask('/api/signup', { name: 'Long', password: 'x'.repeat(5000) }).catch(() => ({ status: 413 }))).status, 413);
});
test('a whole match on the server: codes, who is in charge, scoring and rankings', async () => {
  const [x, y] = await Promise.all([ask('/api/signup', { name: 'Cap', password: 'password one' }), ask('/api/signup', { name: 'Gill', password: 'password two' })]);
  await assert.rejects(dial('?code=ZZZZZ'), /nobody/);
  const a = await player('', { name: 'ignored', token: x.token });
  const b = await player(a.code.toLowerCase(), { name: 'x', token: y.token });
  const c = await player(a.code, { name: 'Cap' }); // not really Cap
  assert.deepEqual([a.guest.seat, a.guest.boss, b.guest.boss], [0, 0, 0]);
  await until(() => a.guest.g.ents[2]?.name === 'guest Cap', 'an impostor is labelled');
  const room = app.rooms.get(a.code);
  b.link.send({ k: 'start', level: 'easy', bots: false, map: 'reef', rules: {} });
  await wait(150);
  assert.equal(room.playing, false, 'only the one in charge can start');
  a.link.send({ k: 'start', level: 'easy', bots: false, map: 'reef', rules: { guns: 'all', goal: 5 } });
  await until(() => [a, b, c].every((p) => p.guest.playing && p.guest.g.ents[p.guest.seat].life && !p.guest.g.ents[p.guest.seat].dead), 'everyone in');
  assert.equal(b.guest.g.map.id, 'reef');
  assert.ok(touring(room.g) && [a, b, c].every((p) => touring(p.guest.g)), 'they look round first');
  a.link.send({ k: 'skip' });
  await wait(100);
  assert.ok(touring(room.g), 'nobody skips it for the others');
  cutShort(room.g);
  await until(() => [a, b, c].every((p) => !touring(p.guest.g)), 'off they go');
  // Teleporting across the map is ignored.
  const e = room.g.ents[1], far = [-e.x, -e.z];
  b.link.send({ k: 'at', n: 1e6, life: e.life, x: far[0], y: 0, z: far[1], yaw: 0, pitch: 0, vx: 0, vz: 0, p: 0 });
  await wait(100);
  assert.ok(Math.hypot((e.nx ?? e.x) - far[0], (e.nz ?? e.z) - far[1]) > 5);
  a.input = { ...idle, z: 1 };
  const from = room.g.ents[0].x + room.g.ents[0].z;
  await wait(600);
  assert.ok(Math.abs(room.g.ents[0].x + room.g.ents[0].z - from) > 1, 'moving works');
  Object.assign(room.g.ents[1], { score: 4 });
  room.g.ents[1].score = 5;
  room.g.rules.time = 1e-4; // time is up
  await until(() => a.ranks && b.ranks, 'rankings');
  assert.ok(b.ranks.change[y.me.id] === 16 && a.ranks.change[x.me.id] === -16);
  assert.equal(Object.keys(b.ranks.change).length, 2, 'the one with no account is not ranked');
  const { ranks } = await ask('/api/ranks');
  assert.deepEqual(ranks.map((r) => [r.name, r.rating, r.wins]), [['Gill', 1016, 1], ['Cap', 984, 0]]);
  assert.ok(!('password' in ranks[0]));
  const { points, stats } = await ask('/api/stats', null, y.token);
  assert.ok(stats.seconds >= 0 || points === 0);
  assert.equal((await ask('/api/stats')).status, 401, 'your own only');
  a.stop();
  await until(() => b.guest.boss === 1, 'someone else takes charge');
  b.link.send({ k: 'start', level: 'easy', bots: true, map: 'flats', rules: {} });
  await until(() => room.g.map.id === 'flats' && room.g.ents[0].bot, 'a second match, with a bot in the empty seat');
  b.stop(); c.stop();
});
test('floods, nonsense and full houses are turned away', async () => {
  const a = await dial();
  for (const m of [null, 5, [], { k: 'hello' }, { k: 'start' }]) a.send(m);
  a.ws.send('not json');
  await wait(100);
  let shut = false;
  a.onClose(() => { shut = true; });
  for (let i = 0; i < 400; i++) a.send({ k: 'x' });
  await until(() => shut, 'a flood is cut off');
  const more = [];
  await assert.rejects((async () => { for (let i = 0; i < 6; i++) more.push(await dial()); })(), /busy/);
  more.forEach((l) => l.close());
  // Broken frames from something that isn't a browser.
  const raw = connect(app.port, '127.0.0.1');
  raw.write(`GET /play HTTP/1.1\r\nHost: x\r\nOrigin: ${HOME}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n`);
  await wait(100);
  raw.write(Buffer.from([0x81, 0xff, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0]));
  await new Promise((r) => { raw.on('close', r); raw.on('error', r); raw.resume(); });
  assert.equal((await ask('/health')).ok, true);
});
test('over the month’s traffic, no new matches start', async () => {
  const small = await serve({ port: 0, origins: [HOME], monthlyGB: 1e-9 });
  const ws = new WebSocket(`ws://127.0.0.1:${small.port}/play`, { headers: { origin: HOME } });
  await fetch(`http://127.0.0.1:${small.port}/health`);
  const again = new WebSocket(`ws://127.0.0.1:${small.port}/play`, { headers: { origin: HOME } });
  const why = await new Promise((r) => { again.onmessage = ({ data }) => r(JSON.parse(data).why); });
  assert.equal(why, 'spent');
  ws.close(); small.close();
  assert.ok(VERSION);
});

test('friends: only a yes from both sides, and only friends see what you are doing', async () => {
  const usual = app;
  app = await serve({ port: 0, origins: [HOME] }); // a quiet one of its own
  const [a, b, c] = (await Promise.all(['Fin', 'Gil', 'Ray'].map((name) => ask('/api/signup', { name, password: 'password one' }))));
  assert.equal((await ask('/api/friends')).status, 401);
  assert.equal((await ask('/api/befriend', { name: 'Nobody1' }, a.token)).status, 404);
  assert.equal((await ask('/api/befriend', { name: 'fin' }, a.token)).status, 400);
  const p = await player('', { name: 'Gil', token: b.token, skin: { body: '#112233' } });
  let mine = await ask('/api/befriend', { name: 'gil' }, a.token);
  assert.deepEqual([mine.friends.length, mine.asked.length], [0, 1]);
  assert.equal(JSON.stringify(mine).includes(p.code), false, 'not told anything yet');
  assert.equal((await ask('/api/friends', null, b.token)).asking[0].name, 'Fin');
  await ask('/api/befriend', { name: 'Fin' }, b.token);
  mine = await ask('/api/friends', null, a.token);
  assert.deepEqual([mine.friends[0].name, mine.friends[0].doing, mine.friends[0].code], ['Gil', 'lobby', p.code]);
  assert.deepEqual((await ask('/api/friends', null, c.token)).friends, []);
  assert.equal(p.guest.g.ents[0].skin.body, '#112233');

  // the list of matches, and leaving it
  assert.deepEqual((await ask('/api/rooms')).rooms.map((r) => [r.code, r.host, r.people]), [[p.code, 'Gil', 1]]);
  p.link.send({ k: 'open', open: false });
  await until(() => p.guest.open === false, 'closed');
  assert.deepEqual((await ask('/api/rooms')).rooms, []);
  mine = await ask('/api/friends', null, a.token);
  assert.deepEqual([mine.friends[0].doing, mine.friends[0].code], ['lobby', undefined]);
  p.stop();
  await until(() => !app.rooms.where(b.me.id), 'gone');
  assert.equal((await ask('/api/friends', null, a.token)).friends[0].doing, 'here');
  assert.deepEqual((await ask('/api/unfriend', { id: b.me.id }, a.token)).friends, []);
  assert.deepEqual((await ask('/api/friends', null, b.token)).friends, []);
  app.close();
  app = usual;
});
test('a skin is kept with the account, and old databases gain the column', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const dir = mkdtempSync('/tmp/cod-'), file = `${dir}/old.sqlite`;
  const old = new DatabaseSync(file);
  old.exec("CREATE TABLE people (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL, recovery TEXT NOT NULL, made INTEGER NOT NULL, rating INTEGER NOT NULL DEFAULT 1000, games INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0, kills INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0)");
  old.close();
  const a = openAccounts(file), one = await a.signUp('Dismo', 'correct horse');
  assert.equal(one.me.skin, null);
  a.wear(one.me.id, { body: '#445566', pattern: 2 });
  assert.equal(a.whose(one.token).skin.pattern, 2);
  assert.equal(a.wear(one.me.id, 'junk'), null);
  a.close();
  openAccounts(file).close(); // and again, now that it is there
  rmSync(dir, { recursive: true });
});
