import './plain.mjs';
// The server is open to anyone. Nothing they send may stop it, or take it from everybody else.
import assert from 'node:assert/strict';
import { connect } from 'node:net';
import { test } from 'node:test';
import { VERSION } from '../online.js';
import { household, serve } from '../server/main.js';
import { openRooms } from '../server/rooms.js';
import { openAccounts } from '../server/accounts.js';

const ORIGIN = 'http://game.test', wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const raw = (port, text) => new Promise((done) => {
  let got = '';
  const s = connect(port, '127.0.0.1', () => s.write(text));
  s.on('data', (d) => { got += d; }).on('error', () => {}).on('close', () => done(got));
  setTimeout(() => s.destroy(), 250);
});
const SHAKE = `Host: x\r\nOrigin: ${ORIGIN}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n`;

test('nonsense addresses don’t stop the server', async () => {
  const app = await serve({ port: 0, origins: [ORIGIN] });
  try {
    for (const path of ['//', '///', '/\\\\', 'http://', '//?code=%', '/play?code=%E0%A4%A', '/play?code=%00', '*', '/%']) {
      await raw(app.port, `GET ${path} HTTP/1.1\r\n${SHAKE}`);
      await raw(app.port, `GET ${path} HTTP/1.1\r\nHost: x\r\n\r\n`);
    }
    await raw(app.port, `GET /api/usage?days=% HTTP/1.1\r\nHost: x\r\n\r\n`);
    assert.equal((await (await fetch(`http://127.0.0.1:${app.port}/health`)).json()).ok, true);
  } finally { app.close(); }
});
test('nonsense messages don’t stop a match', () => {
  let seed = 7;
  const R = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), pick = (a) => a[Math.floor(R() * a.length)];
  const accounts = openAccounts(':memory:'), rooms = openRooms(accounts);
  const keys = 'k v n x y z yaw pitch p w seat at id t life deep vx vz level map rules bots open name skin token m n doc'.split(' ');
  const vals = [null, 0, -1, 1, 1.5, 1e308, '', 'x', '__proto__', 'constructor', true, [], [null], {}, { x: null }, [1, 2, 3], VERSION];
  const kinds = 'hello at fire charge rail slap toss wear swap plan open start ping grab call salvo load skip map want'.split(' ');
  try {
    const room = rooms.create(), links = [0, 1, 2].map(() => { const hears = []; const l = { send() {}, close() {}, onMessage: (f) => hears.push(f), onClose() {}, say: (m) => hears.forEach((f) => f(m)) }; room.accept(l); return l; });
    for (const m of [null, 0, 'x', [], {}, { k: null }, { k: 'hello' }]) links[0].say(m);
    for (const l of links) l.say({ k: 'hello', v: VERSION, name: { a: 1 }, skin: { paint: 3 }, token: [1] });
    links[0].say({ k: 'start', level: '__proto__', map: 'constructor', rules: 'x', bots: true });
    assert.ok(room.playing);
    assert.equal(room.level, 'medium', 'a name every object has is not a level');
    for (let i = 0; i < 6000; i++) {
      const m = { k: pick(kinds), life: room.g.ents[1].life };
      for (let j = 0; j < 5; j++) m[pick(keys)] = pick(vals);
      pick(links).say(m);
      if (i % 40 === 0) room.run(0.05);
    }
    assert.ok(room.g.ents.every((e) => [e.x, e.y, e.z, e.yaw, e.pitch, e.vx, e.vz].every(Number.isFinite) && Number.isInteger(e.w ?? 0)));
  } finally { rooms.close(); accounts.close(); }
});
test('nobody can make the server shout at everyone, or take every match', () => {
  const accounts = openAccounts(':memory:'), rooms = openRooms(accounts);
  try {
    const room = rooms.create('a', 2), heard = [];
    const hears = [], quiet = { send: (m) => heard.push(m), close() {}, onMessage: (f) => hears.push(f), onClose() {} };
    room.accept(quiet);
    hears[0]({ k: 'hello', v: VERSION, name: 'Loud' });
    heard.length = 0;
    for (let i = 0; i < 500; i++) hears[0]({ k: 'wear', skin: null });
    assert.ok(heard.length > 5 && heard.length < 25, `${heard.length}`);
    assert.ok(rooms.create('a', 2));
    assert.equal(rooms.create('a', 2), null);
    assert.ok(rooms.create('b', 2));
  } finally { rooms.close(); accounts.close(); }
});
test('one address can’t hold every connection, and gets them back', async () => {
  const app = await serve({ port: 0, origins: [ORIGIN] }), open = [];
  const dial = () => new Promise((done) => { const s = connect(app.port, '127.0.0.1', () => s.write(`GET /play HTTP/1.1\r\n${SHAKE}`)); s.on('error', () => {}).once('data', (d) => done(String(d).slice(9, 12))); open.push(s); });
  try {
    const got = [];
    for (let i = 0; i < 45; i++) got.push(await dial());
    assert.equal(got.filter((s) => s === '101').length, 40);
    assert.ok(app.rooms.size <= 5, 'and only a few matches');
    for (const s of open) s.destroy();
    await wait(100);
    assert.equal((await (await fetch(`http://127.0.0.1:${app.port}/health`)).json()).ok, true);
  } finally { app.close(); }
});
test('addresses are counted by household', () => {
  assert.equal(household('203.0.113.9'), '203.0.113.9');
  assert.equal(household('2001:db8:1:2:aaaa::1'), household('2001:0db8:1:2:bbbb:1:2:3'));
  assert.notEqual(household('2001:db8:1:2::1'), household('2001:db8:1:3::1'));
  assert.equal(household('::1'), '0:0:0:0');
});
