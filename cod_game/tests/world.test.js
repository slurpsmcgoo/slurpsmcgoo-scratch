import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serve } from '../server/main.js';
import { openAccounts } from '../server/accounts.js';
import { openUsage } from '../server/usage.js';
import { codOf } from '../stats.js';

test('cod cooked: today, ever, and who cooked the most', async () => {
  const app = await serve({ port: 0, origins: ['http://x'] }), at = `http://localhost:${app.port}`;
  const get = async (token) => (await fetch(`${at}/api/world`, { headers: token ? { authorization: `Bearer ${token}` } : {} })).json();
  const say = async (m) => (await fetch(`${at}/api/usage`, { method: 'POST', headers: { origin: 'http://x', 'content-type': 'application/json' }, body: JSON.stringify(m) })).status;
  try {
    const a = await app.accounts.signUp('Cookie', 'only for this test'), b = await app.accounts.signUp('Codling', 'only for this test');
    app.accounts.record(a.me.id, { facts: { 'kills.people': 3, 'kills.bots': 4, 'with.shot': 7 }, points: 1 });
    app.accounts.record(b.me.id, { facts: { 'kills.zombies': 20 }, points: 1 });
    app.accounts.cooked(27);
    const w = await get(a.token);
    assert.deepEqual([w.today, w.ever, w.of, w.me], [27, 27, 2, { place: 2, cod: 7 }]);
    assert.deepEqual(w.top.map((r) => [r.name, r.cod]), [['Codling', 20], ['Cookie', 7]]);
    assert.equal(await say({ k: 'cod', n: 5 }), 200);
    assert.equal(await say({ k: 'cod', n: 100, before: true }), 200);
    for (const n of [0, -1, 2001, 1.5, '9', null]) assert.equal(await say({ k: 'cod', n }), 400);
    const later = await get();
    assert.deepEqual([later.today, later.ever, later.me], [32, 132, undefined]);
  } finally { app.close(); }
});
test('what accounts had before there was a count is where it begins, once', () => {
  const accounts = openAccounts(':memory:'), usage = openUsage(accounts.db);
  usage.begin(50);
  usage.begin(50);
  assert.deepEqual(usage.cooked(), { today: 0, ever: 50 });
  assert.equal(codOf({ 'kills.people': 1, 'kills.bots': 2, 'kills.zombies': 3, deaths: 9 }), 6);
  accounts.close();
});
