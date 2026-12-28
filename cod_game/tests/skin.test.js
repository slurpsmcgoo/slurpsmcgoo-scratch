import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATTERNS, THEMES, cleanSkin, packSkin, randomSkin } from '../skin.js';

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
