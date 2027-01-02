import './plain.mjs';
// Arenas people make: what a document may hold, what is built from it, and how it gets to everyone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KINDS, LARGE, PICKS, STEEP, blank, buildMade, cleanMade, groundIs, idOf, isMade, openMade, packLand, packRock, pointsOf, readLand, squaresOf } from '../made.js';
import { MAPS, groundAt, mapById } from '../maps.js';
import { Guest, Host, VERSION } from '../online.js';
import { cleanRules } from '../rules.js';
import { createGame, flood, levels, sitesOf, step } from '../sim.js';
import { Refusal, openAccounts } from '../server/accounts.js';
import { serve } from '../server/main.js';
import { openMades } from '../server/made.js';
import { openRooms } from '../server/rooms.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, no = (status) => (err) => err instanceof Refusal && err.status === status;
/** Land from a function. */
const land = (size, f) => { const n = pointsOf(size), out = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out.push(f(i * 2 - size, j * 2 - size)); return packLand(out); };
const doc = (more) => cleanMade({ ...blank(), ...more });

test('documents are made right, whatever comes in, and mean the same everywhere', () => {
  for (const bad of [null, 1, 'x', [], {}, { v: 1 }, { v: 1, size: 27 }, { v: 1, size: 1e9 }, { v: 1, size: NaN }, { v: 2, size: 26 }]) assert.equal(cleanMade(bad), null);
  const m = cleanMade({ v: 1, size: 26, name: '<img src=x onerror=1> & Co', theme: 99, land: 'AA', rock: 5, extra: 1, things: [null, [], ['house'], ['__proto__', 1, 2], ['constructor', 0, 0], ['house', 1e9, -1e9, 9, 99, -5, 'x', {}], ['pick', NaN, 0], ['crate', 3.3, 4.8]] });
  assert.deepEqual(Object.keys(m), ['v', 'name', 'size', 'theme', 'twin', 'land', 'rock', 'things']);
  assert.ok(!/[<>"]/.test(m.name));
  assert.deepEqual(m.things, [['house', 26, -25, 0, 3, 0, 2, 0], ['crate', 3.5, 5, 0, 0, 1, 1, 3]]);
  assert.deepEqual([m.theme, m.land, m.rock], [0, '', '']);
  assert.deepEqual(cleanMade(m), m, 'cleaning twice changes nothing');
  assert.equal(idOf(m), idOf(JSON.parse(JSON.stringify(m))));
  assert.notEqual(idOf(m), idOf({ ...m, size: 28 }));
  const hills = land(26, (x, z) => Math.max(0, x / 3));
  assert.equal(packLand(readLand(hills, 26)), hills);
  const twin = readLand(doc({ land: hills }).land, 26);
  for (let i = 0; i < twin.length; i++) assert.equal(twin[i], twin[twin.length - 1 - i], 'the same turned half way round');
});
test('every kind of thing can be put down, at every turn and size, on flat ground and hills', () => {
  for (const [kind, k] of Object.entries(KINDS)) for (let turn = 0; turn < (k.turns ? 4 : 1); turn++) for (const end of [1, 2]) for (const hilly of [false, true]) {
    const { map, problems } = buildMade(doc({ size: 30, land: hilly ? land(30, (x, z) => 1 + 0.06 * Math.abs(x + z)) : '', things: [[kind, 12, 10, 0, turn, ...k.n.map((n) => n[end])]] }));
    const bad = problems.filter((p) => p.bad || !['pad', 'keg'].includes(kind));
    assert.deepEqual(bad, [], `${kind} ${turn}`);
    assert.ok(map.boxes.every((b) => [b.x, b.z, b.w, b.d, b.h].every(Number.isFinite) && b.w > 0 && b.d > 0 && b.h > (b.under ?? b.base ?? 0)), kind);
    assert.equal(map.spawns.length >= 8, true);
  }
});
test('bots can get upstairs, whichever way a building is turned', () => {
  for (const kind of ['house', 'tower', 'hall', 'lookout']) for (let turn = 0; turn < 4; turn++) {
    const { map, there } = buildMade(doc({ size: 30, things: [[kind, 0, 14, 0, turn]] })), { L, h } = levels(map);
    let up = 0;
    for (let q = 0; q < h.length; q++) if (q % L && there[q] === 2 && h[q] > 3.2 && h[q] < 3.4) up++;
    assert.ok(up > 12, `${kind} ${turn}: ${up}`);
  }
});
test('cliffs can’t be swum up, or jumped up, but can be gone down; bots know it', () => {
  // A plateau with a steep side to the west and a ramp to the east.
  const top = (x, z) => (Math.abs(z) > 9 ? 0 : x < -8 ? 0 : x < 2 ? 6 : Math.max(0, 6 - (x - 2) * 0.5));
  const made = openMade({ ...blank(), twin: false, land: land(26, top) }), run = (x, input, seconds) => {
    const g = createGame({ map: made.id, bots: 0 }), [e] = g.ents;
    Object.assign(e, { x, z: 0, y: groundAt(g.map, x, 0), vx: 0, vz: 0, vy: 0, shield: 0, grounded: true });
    let high = 0;
    for (let i = 0; i < seconds * 60; i++) { step(g, { ...idle, yaw: -Math.PI / 2, ...(typeof input === 'function' ? input(i) : input) }, DT); high = Math.max(high, e.y); }
    return { e, high };
  };
  const west = run(-16, { z: 1 }, 5), hop = run(-16, (i) => ({ z: 1, jump: i % 8 < 4 }), 9), east = run(20, { z: 1, yaw: Math.PI / 2 }, 6), down = run(-3, { z: 1, yaw: Math.PI / 2 }, 4);
  assert.ok(west.high < 3.2 && west.e.x < -7, `walked to ${west.e.x}, ${west.high}`);
  assert.ok(hop.high < 5 && hop.e.x < -6.5, `hopped to ${hop.e.x}, ${hop.high}`);
  assert.ok(east.high > 5, `the ramp: ${east.e.x}, ${east.e.y}`);
  assert.ok(down.e.y < 0.5 && down.e.x < -11, `down: ${down.e.x}, ${down.e.y}`);
  const to = flood(made, -2.5, 0.5), N = 52, at = (x) => to[(26 * N + Math.floor(x + 26)) * levels(made).L];
  assert.ok(at(-14.5) > 24, `round by the ramp: ${at(-14.5)}`);
  assert.ok(MAPS.every((m) => !m.steep), 'only made arenas have them');
});
test('the editor is told what is too steep, cut off, or a trap', () => {
  const ring = (x, z) => { const r = Math.hypot(x, z); return r > 6 && r < 12 ? 6 : 0; }; // a pit nobody gets out of, and its rim
  const { map, there, problems } = buildMade(doc({ land: land(26, ring), things: [['pick', 0, 0, 0, 0, 0], ['pick', 20, 0, 0, 0, 0], ['gold', 9, 0, 0]] }));
  assert.equal(groundIs(map, there, 20, 3), '');
  const seen = new Set();
  for (let r = 0; r < 14; r += 0.25) seen.add(groundIs(map, there, r + 0.01, 0.5));
  assert.ok(seen.has('cliff') && (seen.has('shut') || seen.has('trap')), [...seen].join());
  assert.ok(problems.some((p) => /item/.test(p.text)) && problems.some((p) => /golden/.test(p.text)));
  assert.equal(map.picks.length, 2, 'only the two outside');
  assert.ok(map.spawns.every(([x, z]) => Math.hypot(x, z) > 11));
});
test('rock shuts places off, and starts are moved out of it', () => {
  const n = squaresOf(26), rock = Array.from({ length: n * n }, (_, i) => +((i / n | 0) < 5 || (i % n) < 5));
  const { map, problems } = buildMade(doc({ rock: packRock(rock), things: [['spawn', -24, -24, 0]] }));
  assert.ok(map.border.length && problems.length);
  assert.ok(map.spawns.every(([x, z]) => Math.abs(x) < 17 && Math.abs(z) < 17));
  const jagged = Array.from({ length: 60 * 60 }, (_, i) => (i + (i / 60 | 0)) % 2);
  assert.ok(buildMade(cleanMade({ ...blank(60), rock: packRock(jagged) })).problems.some((p) => p.bad));
  assert.equal(openMade({ ...blank(60), rock: packRock(Array(3600).fill(1)) }), null, 'solid rock isn’t an arena');
});
test('the biggest a stranger can send is built in good time', () => {
  const things = Array.from({ length: 5000 }, (_, i) => [['house', 'tower', 'hall', 'deck'][i % 4], (i * 37) % 60, (i * 53) % 60, 0, i % 4, 2, 8, 0]), raw = { ...blank(LARGE), land: land(LARGE, (x, z) => 8 + 8 * Math.sin(x) * Math.cos(z)), things };
  openMade({ ...raw, name: 'warm' });
  const from = performance.now(), made = openMade(raw), took = performance.now() - from;
  assert.ok(took < 900, `${took.toFixed(0)} ms`);
  if (made) assert.ok(made.boxes.length <= 1300);
});
test('all game types run on one, with bots', () => {
  const things = [['house', 0, 12, 0, 1], ['crate', 8, 8, 0], ['pick', 5, 18, 0, 0, 0], ['pick', -9, 6, 0, 0, 1], ['gold', 14, 2, 0], ['keg', 3, 4, 0], ['weed', -12, 12, 0], ['base', 0, -21, 0], ['tower', 16, -14, 0, 0]];
  const made = openMade({ ...blank(), name: 'All of it', land: land(26, (x, z) => 1.5 + 1.5 * Math.sin(x * 0.2) * Math.sin(z * 0.2)), things });
  assert.ok(isMade(made.id) && !isMade('flats') && !isMade('mnothing'));
  for (const mode of ['solo', 'teams', 'flag', 'bomb', 'zombies']) {
    const g = createGame({ map: made.id, rules: { mode, cods: 10 }, bots: 9, seed: 3, level: 'hard' });
    assert.equal(g.map.id, made.id);
    let cods = 0;
    for (let i = 0; i < 60 * 40; i++) { step(g, idle, DT); cods += g.events.filter((e) => e.type === 'cod').length; g.events.length = 0; }
    assert.ok(cods > 0, `${mode}: ${cods}`);
    assert.ok(g.ents.every((e) => Math.abs(e.x) <= 26 && Math.abs(e.z) <= 26 && Number.isFinite(e.y)));
  }
  const free = levels(made).shut;
  for (const [x, z] of sitesOf(made, 0)) assert.ok(!free[Math.floor(z + 26) * 52 + Math.floor(x + 26)], 'a bomb site with room');
});

// ---------- sharing ----------
const MINE = () => ({ ...blank(), name: 'Cod Cove', things: [['house', 0, 12, 0, 1], ['pick', 5, 18, 0, 0, 1]] });
const pipe = () => { const ends = [[], []]; return [0, 1].map((i) => ({ sent: [], send(m) { this.sent.push(m); ends[1 - i].forEach((f) => f(JSON.parse(JSON.stringify(m)))); }, onMessage: (f) => ends[i].push(f), onClose() {}, close() {} })); };
test('everyone in a match gets the arena before it starts, once, and builds the same one', () => {
  const made = openMade(MINE()), host = new Host({ name: 'Host', bots: false, seed: 3 });
  const join = () => { const [a, b] = pipe(), planned = []; host.accept(a); const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan: (r, id) => planned.push(id) }); return { a, guest, planned }; };
  const early = join();
  host.plan(cleanRules({}), made.id);
  host.plan(cleanRules({ speed: 1.3 }), made.id);
  assert.deepEqual(early.planned, [made.id, made.id]);
  host.start('easy', false, made.id, cleanRules({}));
  const late = join();
  for (const { a, guest } of [early, late]) {
    assert.equal(a.sent.filter((m) => m.k === 'map').length, 1);
    assert.equal(guest.g.map.id, made.id);
    assert.deepEqual(guest.g.map.boxes.length, made.boxes.length);
  }
});
async function ready(...names) {
  let t = 1e12;
  const accounts = openAccounts(':memory:', () => t), mades = openMades(accounts.db, () => (t += 1000)), who = {};
  for (const n of names) { const { me, token } = await accounts.signUp(n, 'password one'); who[n] = { id: me.id, token }; }
  return { accounts, mades, who };
}
test('the server keeps, lists and rates them, and nobody can touch another’s', async () => {
  const { accounts, mades, who } = await ready('Ann', 'Bob'), { Ann, Bob } = who;
  const { id } = mades.save(Ann.id, { doc: MINE() });
  assert.deepEqual(mades.list().map((m) => [m.name, m.by, m.size, m.doc]), [['Cod Cove', 'Ann', 26, undefined]]);
  assert.equal(mades.get(id).doc.things.length, 2);
  assert.throws(() => mades.save(Bob.id, { doc: { ...MINE(), name: 'Mine now' } }), no(409));
  assert.throws(() => mades.save(Bob.id, { id, doc: blank() }), no(403));
  assert.throws(() => mades.remove(Bob.id, id), no(403));
  assert.throws(() => mades.rate(Ann.id, id, 1), no(400));
  for (const vote of [2, '1', null, undefined]) assert.throws(() => mades.rate(Bob.id, id, vote), no(400));
  assert.deepEqual(mades.rate(Bob.id, id, 1), { up: 1, down: 0, vote: 1 });
  for (const d of [null, 'x', { v: 1 }, { ...blank(), name: '<>' , rock: 'x'}].slice(0, 3)) assert.throws(() => mades.save(Bob.id, { doc: d }), no(400));
  assert.throws(() => mades.save(Bob.id, { doc: { ...blank(), rock: packRock(Array(26 * 26).fill(1)) } }), no(400), 'nowhere to swim');
  mades.save(Ann.id, { id, doc: { ...MINE(), name: 'Cod Bay' }, shared: false });
  assert.equal(mades.list(Bob.id).length, 0);
  assert.throws(() => mades.get(id, Bob.id), no(404));
  assert.equal(mades.get(id, Ann.id).name, 'Cod Bay');
  mades.remove(Bob.id, id, true); // the owner of the game may
  assert.equal(mades.list(Ann.id).length, 0);
  for (let i = 0; i < 30; i++) mades.save(Ann.id, { doc: { ...blank(), name: `Number ${i}` }, shared: false });
  assert.throws(() => mades.save(Ann.id, { doc: MINE() }), no(400));
  await accounts.leave(Ann.token, 'password one');
  assert.equal(accounts.db.prepare('SELECT count(*) AS n FROM made').get().n, 0);
});
test('matches on the server: only from the one in charge, only what is right, and counted when shared', async () => {
  const { accounts, mades, who } = await ready('Ann'), { id } = mades.save(who.Ann.id, { doc: MINE() }), rooms = openRooms(accounts, { mades });
  try {
    const room = rooms.create(), sit = () => { const hears = [], heard = []; const l = { heard, send: (m) => heard.push(m), close() {}, onMessage: (f) => hears.push(f), onClose() {}, say: (m) => hears.forEach((f) => f(m)) }; room.accept(l); l.say({ k: 'hello', v: VERSION, name: 'x' }); return l; };
    const [a, b] = [sit(), sit()], cove = openMade(MINE());
    b.say({ k: 'map', doc: MINE() });
    assert.equal(room.brought, null, 'not in charge');
    a.say({ k: 'start', level: 'easy', bots: true, map: cove.id, rules: {} });
    assert.equal(room.map, 'flats', 'not without sending it first');
    room.playing = false;
    for (const d of [null, 'x', { v: 1, size: 30, things: 'no' }]) { a.say({ k: 'map', doc: d }); room.guests.get(0).say = 20; }
    a.say({ k: 'map', doc: MINE() });
    a.say({ k: 'start', level: 'easy', bots: true, map: cove.id, rules: {} });
    assert.equal(room.g.map.id, cove.id);
    assert.equal(b.heard.filter((m) => m.k === 'map').at(-1).doc.name, 'Cod Cove');
    assert.deepEqual(b.heard.find((m) => m.k === 'setup'), { k: 'setup', id, name: 'Cod Cove', by: 'Ann', shared: true, made: true });
    assert.equal(mades.list()[0].plays, 1);
    assert.equal(room.about().made, 'Cod Cove');
    room.run(1);
    for (let i = 0; i < 60; i++) a.say({ k: 'map', doc: { ...blank(), name: `Flood ${i}` } });
    assert.equal(room.brought.name, 'Cod Cove', 'not during a match');
  } finally { rooms.close(); accounts.close(); }
});
test('over HTTP: signed in to save, and not too much at once', async () => {
  const ORIGIN = 'http://game.test', app = await serve({ port: 0, origins: [ORIGIN] }), ask = async (path, value, token) => { const r = await fetch(`http://127.0.0.1:${app.port}/api/${path}`, { method: value ? 'POST' : 'GET', headers: { origin: ORIGIN, 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: value ? JSON.stringify(value) : undefined }); return [r.status, await r.json()]; };
  try {
    const [, { token }] = await ask('signup', { name: 'Ann', password: 'password one' });
    assert.equal((await ask('made', { doc: MINE() }))[0], 401);
    const big = { ...MINE(), size: 60, land: land(60, (x) => Math.max(0, x / 20)), things: Array.from({ length: 100 }, (_, i) => ['crate', (i * 7) % 50, (i * 11) % 50, 0, 0]) }, [status, { id }] = await ask('made', { doc: big }, token);
    assert.equal(status, 200, 'a big one fits');
    assert.equal((await ask('made'))[1].made.length, 1);
    assert.equal((await ask(`arena?id=${id}`))[1].doc.size, 60);
    for (const bad of ['', 'nope', '%', '__proto__']) assert.equal((await ask(`arena?id=${bad}`))[0], 404);
    assert.equal((await ask('ratemade', { id, vote: 1 }, token))[0], 400);
    assert.equal((await ask('unmade', { id }, token))[0], 200);
  } finally { app.close(); }
});
test('what can lie in an arena is what the game knows', () => {
  const { map } = buildMade(doc({ things: PICKS.map((_, i) => ['pick', -20 + i * 4, 10, 0, 0, i]) })), known = new Set(MAPS.flatMap((m) => m.picks.map((p) => p[0])));
  assert.ok(map.picks.length === PICKS.length * 2 && map.picks.every(([k]) => known.has(k)));
  assert.equal(mapById('mnever').id, 'flats');
});

test('the windows of a building are in its walls, wherever it is put and however it is turned', () => {
  let seen = 0;
  for (const kind of ['tower', 'house']) for (let turn = 0; turn < 4; turn++) {
    const { map } = buildMade({ ...blank(30, 0), twin: true, things: [[kind, -14, 9, 0, turn, 1, 3, 0]] });
    for (const b of map.boxes) for (const v of b.panes ?? []) { seen++; const [at, half] = b.w > b.d ? [b.x, b.w] : [b.z, b.d]; assert.ok(Math.abs(v - at) < half, `${kind}, turned ${turn}`); }
  }
  assert.ok(seen > 50);
});
