import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REWARDS, nextReward } from '../levels.js';
import { serve } from '../server/main.js';
import { Room } from '../server/rooms.js';
import { BURSTS, FREE, GEAR, HALO, FINISHES, PATTERNS, rewardName, THEMES, TROPHIES, mayUse, nextTrophy, cleanSkin, packSkin, randomSkin } from '../skin.js';

test('skins from strangers are cleaned', () => {
  for (const bad of [null, 'red', 7, [], {}, { body: 'red' }, { body: '#12345' }]) assert.equal(cleanSkin(bad), null);
  const s = cleanSkin({ body: '#ABCDEF', belly: '"><img>', pattern: 1e9, build: -1, extra: 'x' });
  assert.equal(s.body, '#abcdef');
  assert.match(s.belly, /^#[0-9a-f]{6}$/);
  assert.deepEqual([s.pattern, s.build, s.extra], [0, 0, undefined]);
  for (const [, t] of THEMES) assert.deepEqual(cleanSkin(t), t);
  for (let i = 0; i < 200; i++) { const r = randomSkin(); assert.deepEqual(cleanSkin(r), r); }
});
test('a packed skin survives being a 32-bit float', () => {
  assert.equal(packSkin(null), null);
  for (const eyes of ['#ffffff', '#000000', '#12fe88']) for (let pattern = 0; pattern < PATTERNS.length; pattern++) {
    const p = packSkin({ body: '#ffffff', belly: '#fffffe', marks: '#000000', fins: '#123457', eyes, pattern, build: 0 });
    for (const v of p) assert.equal(Math.fround(v), v);
    assert.equal((p[3] - 2) % 64, pattern);
    assert.ok(p[3] > 1.5);
  }
  assert.equal(packSkin(THEMES[1][1], [1, 0, 0])[2], 0xff0000, 'team fins');
});

test('a trophy for every ten waves up to a hundred, which nobody has until then', () => {
  assert.deepEqual(TROPHIES.map(([w]) => w), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  for (const [w, , t] of TROPHIES) {
    assert.deepEqual(cleanSkin(t), t);
    assert.ok(!mayUse(w - 1, t) && mayUse(w, t));
  }
  assert.equal(new Set(TROPHIES.map(([, , t]) => t.pattern)).size, 10);
  for (const [, t] of THEMES) assert.ok(mayUse(0, t));
  for (let i = 0; i < 200; i++) assert.ok(mayUse(0, randomSkin()));
  assert.deepEqual([nextTrophy(0)[0], nextTrophy(10)[0], nextTrophy(99)[0], nextTrophy(100)], [10, 20, 100, undefined]);
  assert.ok(PATTERNS.length === FREE + 10 + 3 && GEAR.length === 11);
});

test('levels bring looks, one at a time, that nobody has before then', () => {
  const lists = { gun: FINISHES, burst: BURSTS, gear: GEAR, pattern: PATTERNS }, seen = new Set(), base = THEMES[0][1];
  let last = 1;
  for (const [level, part, i] of REWARDS) {
    assert.ok(level > last && lists[part][i], `${level} ${part} ${i}`);
    last = level;
    const s = cleanSkin({ ...base, [part]: i });
    assert.equal(s[part], i);
    assert.ok(!mayUse(100, s, level - 1) && mayUse(0, s, level));
    assert.ok(rewardName([level, part, i]).length > 3);
    seen.add(`${part}${i}`);
  }
  assert.equal(seen.size, REWARDS.length);
  for (const part of ['gun', 'burst']) for (let i = 1; i < lists[part].length; i++) assert.ok(seen.has(`${part}${i}`), `${part} ${i} can be had`);
  assert.deepEqual([cleanSkin({ ...base, gun: 99, burst: 'x' }).gun, cleanSkin({ ...base, gun: 0 }).gun], [undefined, undefined]);
  assert.deepEqual([nextReward(1)[0], nextReward(50)], [2, undefined]);

});
test('the halo is the owner’s alone: nobody can win it, and the server takes it off anyone else', async () => {
  assert.equal(GEAR[HALO], 'Halo');
  assert.ok(!mayUse(100, { gear: HALO }, 100) && !REWARDS.some(([, part, i]) => part === 'gear' && i === HALO) && !TROPHIES.some(([, , t]) => t.gear === HALO));
  const crowned = { ...THEMES[2][1], gear: HALO }, app = await serve({ port: 0, origins: ['https://game.example'], owner: 'boss' });
  const save = async (token) => (await (await fetch(`http://127.0.0.1:${app.port}/api/skin`, { method: 'POST', headers: { origin: 'https://game.example', authorization: `Bearer ${token}` }, body: JSON.stringify({ skin: crowned }) })).json()).skin.gear;
  try {
    const boss = await app.accounts.signUp('Boss', 'password one'), other = await app.accounts.signUp('Other', 'password two');
    assert.deepEqual([await save(boss.token), await save(other.token)], [HALO, 0]);
    const room = new Room('XXXXX', app.accounts), on = (who) => room.fitting(crowned, who).gear;
    assert.deepEqual([on({ id: boss.me.id }), on({ id: other.me.id }), on({ id: null }), on(undefined)], [HALO, 0, 0, 0]);
    assert.equal(room.fitting({ ...crowned, gear: 7 }, null).gear, 7);
  } finally { app.close(); }
});
