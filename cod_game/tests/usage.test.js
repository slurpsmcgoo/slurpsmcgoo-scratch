import './plain.mjs';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { openAccounts } from '../server/accounts.js';
import { serve } from '../server/main.js';
import { openUsage } from '../server/usage.js';
import { dayOf, monthOf, shift, visit, weekOf } from '../usage.js';

test('days are the owner’s, and weeks and months begin where they should', () => {
  assert.equal(dayOf(Date.parse('2026-12-29T05:30:00Z')), '2026-12-28', 'still Monday night in Chicago');
  assert.equal(dayOf(Date.parse('2026-07-01T05:30:00Z')), '2026-07-01', 'summer time');
  assert.deepEqual([weekOf('2026-12-28'), weekOf('2027-01-03'), monthOf('2027-01-03'), shift('2027-01-01', -1)], ['2026-12-28', '2026-12-28', '2027-01-01', '2026-12-31']);
});
test('a device is counted once a day, week and month, and once for coming back', () => {
  const db = new DatabaseSync(':memory:');
  let now = Date.parse('2026-12-30T18:00:00Z'), saved = {};
  const u = openUsage(db, () => now);
  const come = () => { const { say, save } = visit(saved, dayOf(now)); saved = JSON.parse(JSON.stringify(save)); assert.ok(u.hear({ ...say, touch: true })); };
  come(); come(); // Wednesday, twice
  now += 86400e3; come(); // Thursday
  now += 86400e3; come(); // Friday, the first of January
  now += 3 * 86400e3; come(); // Monday
  const { days } = u.report(30), sum = (k) => Object.values(days).reduce((n, d) => n + (d[k] ?? 0), 0);
  assert.deepEqual([sum('opens'), sum('people'), sum('people.week'), sum('people.month'), sum('new'), sum('back7'), sum('back30')], [5, 4, 2, 2, 1, 1, 1]);
  assert.equal(days['2026-12-30'].back7, 1, 'on the day they first came');
  assert.equal(days['2027-01-01']['people.month'], 1);
  assert.equal(visit({ from: 'junk', last: 5 }, '2027-01-01').say.fresh, true);
});
test('only sense is counted', () => {
  const u = openUsage(new DatabaseSync(':memory:'));
  for (const bad of [{}, { k: 'play', what: 'x' }, { k: 'time', what: 'solo', seconds: 1e9 }, { k: 'time', what: 'solo', seconds: -5 }, { k: 'time', what: 'solo', seconds: '9' }]) assert.equal(u.hear(bad), false);
  u.hear({ k: 'play', what: 'solo', map: '<b>', mode: 'nope', first: 'yes' });
  u.hear({ k: 'open', back: -400, first: 1 });
  u.peak('peak', 3); u.peak('peak', 2);
  assert.deepEqual({ ...u.report(7).days[dayOf(Date.now())] }, { opens: 1, peak: 3, 'play.solo': 1 });
});
test('only the owner can see it, and nobody can become the owner by taking the name', async () => {
  const app = await serve({ port: 0, origins: ['https://game.example'], owner: 'boss' });
  const ask = (path, body, token, origin = 'https://game.example') => fetch(`http://127.0.0.1:${app.port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { origin, ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) });
  try {
    const boss = await app.accounts.signUp('Boss', 'password one'), other = await app.accounts.signUp('Other', 'password two');
    assert.equal((await ask('usage', { k: 'play', what: 'solo', map: 'flats', mode: 'solo', first: true })).status, 200);
    assert.equal((await ask('usage', { k: 'play', what: 'solo' }, null, 'https://elsewhere.example')).status, 400);
    assert.equal((await ask('usage?days=7')).status, 401);
    assert.equal((await ask('usage?days=7', null, other.token)).status, 403);
    const got = await (await ask('usage?days=7', null, boss.token)).json();
    assert.equal(got.days[got.today]['map.flats'], 1);
    assert.ok(!JSON.stringify(got).includes(boss.me.id));
    assert.equal((await (await ask('stats', null, boss.token)).json()).owner, true);
    assert.equal((await (await ask('stats', null, other.token)).json()).owner, undefined);
    await app.accounts.leave(boss.token, 'password one');
    const thief = await app.accounts.signUp('Boss', 'password 333');
    assert.equal((await ask('usage?days=7', null, thief.token)).status, 403);
  } finally { app.close(); }
});
test('with no owner named, nobody sees it', async () => {
  const a = openAccounts(':memory:'), { me } = await a.signUp('Anyone', 'password one');
  assert.equal(a.owns(me.id, ''), false);
  a.close();
});
