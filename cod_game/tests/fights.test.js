import './plain.mjs';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { bandOf, fought, readKey, tableOf } from '../fights.js';
import { VERSION } from '../online.js';
import { createGame } from '../sim.js';
import { openFights } from '../server/fights.js';
import { serve } from '../server/main.js';

const died = (id, by, how) => ({ type: 'cod', id, by, how });
const pair = (gap, bot = false) => { const g = createGame({ bots: 1 }), [a, b] = g.ents; Object.assign(a, { x: 0, z: 0, y: 0, w: 0 }); Object.assign(b, { x: gap, z: 0, y: 0, w: 0, bot }); return g; };
test('a fight is a weapon, what the other one held, and how far apart they were', () => {
  const g = pair(6), into = new Map();
  g.ents[1].w = 7;
  fought(into, [died(1, 0, 'both'), died(1, 0, 'nade'), died(0, 0, 'rocket'), { type: 'splat' }], g);
  assert.deepEqual([...into], [['p 3 7 1', 1]]);
  fought(into, [died(1, 0, 'zap'), died(0, 1, 'shot')], pair(3, true));
  assert.deepEqual([...into.keys()].slice(1), ['b 5 0 0', 'l 0 0 0']);
  g.rules.damage = 5;
  assert.equal(fought(new Map(), [died(1, 0, 'shot')], g).size, 0, 'odd rules say nothing');
  assert.deepEqual([bandOf(0), bandOf(4), bandOf(500)], [0, 1, 4]);
});
test('and they add up to how often each weapon wins', () => {
  const row = (kind, won, held, band, n) => ({ kind, won, held, band, n });
  const t = tableOf([row('p', 3, 0, 0, 6), row('p', 0, 3, 0, 2), row('p', 0, 0, 0, 9), row('b', 3, 0, 0, 50)]);
  assert.deepEqual([t[3][0], t[0][0]], [[6, 2], [2, 6]]);
  assert.deepEqual(tableOf([row('b', 3, 0, 1, 5), row('l', 0, 3, 1, 1)], true)[3][1], [5, 1]);
});
test('pages are believed about bots only, and only if it makes sense', () => {
  const f = openFights(new DatabaseSync(':memory:')), say = (more) => f.hear({ v: VERSION, map: 'flats', list: [['b 3 0 1', 2]], ...more });
  assert.ok(say());
  for (const bad of [{ v: VERSION - 1 }, { map: 'nope' }, { list: [] }, { list: [['p 3 0 1', 2]] }, { list: [['b 3 0 9', 2]] }, { list: [['b 3 0 1', 1e9]] }, { list: 'x' }, { list: [['b 99 0 1', 1]] }]) assert.equal(say(bad), false, JSON.stringify(bad));
  assert.equal(readKey('p 1 2'), null);
  f.add('flats', new Map([['p 1 0 3', 4]]));
  assert.deepEqual(f.report(NaN).rows.map((r) => ({ ...r })), [{ kind: 'b', map: 'flats', won: 3, held: 0, band: 1, n: 2 }, { kind: 'p', map: 'flats', won: 1, held: 0, band: 3, n: 4 }]);
});
test('the server counts its own matches, and only the owner can read it', async () => {
  const app = await serve({ port: 0, origins: ['https://game.example'], owner: 'boss' });
  const ask = (path, token, body) => fetch(`http://127.0.0.1:${app.port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { origin: 'https://game.example', ...(token ? { authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  try {
    const boss = await app.accounts.signUp('Boss', 'password one'), other = await app.accounts.signUp('Other', 'password two');
    assert.equal((await ask('usage', null, { k: 'fights', v: VERSION, map: 'flats', list: [['l 0 3 1', 2]] })).status, 200);
    app.accounts.fought('flats', new Map([['p 3 0 0', 1]]));
    assert.deepEqual([(await ask('fights')).status, (await ask('fights', other.token)).status], [401, 403]);
    const got = await (await ask('fights', boss.token)).json();
    assert.deepEqual([got.version, got.rows.length], [VERSION, 2]);
    assert.ok(!JSON.stringify(got).includes(boss.me.id));
  } finally { await app.close(); }
});
