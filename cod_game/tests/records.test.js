import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openAccounts } from '../server/accounts.js';
import { openRecords } from '../server/records.js';
import { openRooms } from '../server/rooms.js';

const DT = 1 / 60;
const seatIn = (room, token, name) => { const link = { hears: [], ends: [], send() {}, onMessage(f) { this.hears.push(f); }, onClose(f) { this.ends.push(f); }, close() { this.ends.forEach((f) => f()); } }; room.accept(link); return link; };

test('records: the furthest wave for each arena and difficulty, and who was there', async () => {
  let now = 5;
  const a = openAccounts(':memory:'), r = openRecords(a.db, () => now++), one = await a.signUp('Codgod', 'password one'), two = await a.signUp('Dismo', 'password two');
  const id = (t) => a.whose(t.token).id;
  assert.ok(r.reach('flats', 'medium', 4, [id(one)], 0));
  assert.ok(!r.reach('flats', 'medium', 4, [id(two)], 0), 'first there keeps it');
  assert.ok(r.reach('flats', 'medium', 5, [id(one), id(two)], 1));
  assert.ok(r.reach('flats', 'hard', 2, [], 1));
  for (const bad of [['nowhere', 'medium', 9, [], 1], ['flats', 'silly', 9, [], 1], ['flats', 'medium', 9, [], 0]]) assert.ok(!r.reach(...bad));
  const get = (level) => r.list().find((x) => x.map === 'flats' && x.level === level);
  assert.deepEqual(get('medium'), { map: 'flats', level: 'medium', wave: 5, names: ['Codgod', 'Dismo'], guests: 1 });
  assert.equal(get('hard').wave, 2);
  await a.leave(two.token, 'password two', 'x');
  assert.deepEqual([get('medium').names, get('medium').guests], [['Codgod'], 2], 'a deleted account loses its name');
});
test('a match on the server sets one, unless its rules were changed', () => {
  const a = openAccounts(':memory:'), records = openRecords(a.db), rooms = openRooms(a, { records });
  try {
    for (const [rules, want] of [[{ mode: 'zombies', ammo: 'endless' }, 0], [{ mode: 'zombies', tour: 0 }, 1]]) {
      const room = rooms.create();
      const link = seatIn(room);
      link.hears.forEach((f) => f({ k: 'join', name: 'Bob', v: room.constructor.VERSION }));
      if (!room.guests.size) room.guests.set(0, { name: 'Bob', link, n: -1 });
      room.begin(null, 'medium', true, 'flats', rules);
      for (let t = 0; t < 8; t += DT) room.step({ x: 0, z: 0, yaw: 0, pitch: 0 }, DT);
      assert.equal(records.list()[0]?.wave ?? 0, want);
      if (want) assert.deepEqual([records.list()[0].level, records.list()[0].guests], ['medium', 1]);
    }
  } finally { rooms.close(); }
});
