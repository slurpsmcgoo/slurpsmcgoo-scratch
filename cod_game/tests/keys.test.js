// The keys, and changing them (keys.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, bindKey, cleanKeys, free, held, keyName, meant, nameOn, namesOn, walking } from '../keys.js';

test('nothing changed: every key is what it was, and no two things are on one', () => {
  const all = KEYS.flatMap(([, , codes]) => codes); assert.equal(new Set(all).size, all.length);
  for (const c of [...all, 'Digit3', 'ArrowUp', 'KeyP']) assert.equal(meant({}, c), c);
  assert.equal(walking({}), 'WASD'); assert.equal(namesOn({}, 'toss'), 'G or Q'); assert.equal(keyName('Mouse3'), 'Mouse back');
});
test('a key that is changed does the new thing, and not the old one', () => {
  const over = bindKey({}, 'toss', 'KeyP');
  assert.equal(meant(over, 'KeyP'), 'KeyG'); assert.equal(meant(over, 'KeyG'), ''); assert.equal(meant(over, 'KeyQ'), '');
  assert.equal(nameOn(over, 'toss'), 'P');
});
test('two things never end up on one key, and nothing is left without one', () => {
  let over = bindKey({}, 'use', 'KeyR'); // reload had it
  assert.equal(nameOn(over, 'use'), 'R'); assert.equal(nameOn(over, 'reload'), 'E');
  let seed = 7; const pick = (n) => (seed = (seed * 16807) % 2147483647) % n, codes = ['KeyP', 'KeyR', 'KeyW', 'Space', 'Mouse1', 'KeyQ', 'KeyC', 'ShiftLeft', 'KeyF', 'Tab', 'KeyK'];
  for (let i = 0; i < 3000; i++) {
    over = bindKey(over, KEYS[pick(KEYS.length)][0], codes[pick(codes.length)]);
    const on = KEYS.flatMap(([id]) => { const h = held(over, id); assert.ok(h.length, id); return h; }); assert.equal(new Set(on).size, on.length);
    assert.deepEqual(cleanKeys(JSON.parse(JSON.stringify(over))), over);
  }
});
test('the arrows: another set for swimming', () => { const over = ['ahead', 'left', 'back', 'right'].reduce((o, id, i) => bindKey(o, id, ['KeyI', 'KeyJ', 'KeyK', 'KeyL'][i]), {}); assert.equal(walking(over), 'IJKL'); assert.ok(nameOn(over, 'loadout') === 'D'); });
test('what is kept is not trusted', () => {
  for (const bad of [null, 'x', 7, [], { toss: 'Escape' }, { toss: 5 }, { toss: '<b>' }, { nope: 'KeyP' }]) assert.deepEqual(cleanKeys(bad), {});
  assert.deepEqual(cleanKeys({ toss: 'KeyP', slap: 'KeyP' }), { slap: 'KeyP' });
  for (const c of ['Escape', 'Digit1', 'F5', 'F12', 'MetaLeft', 'ArrowUp', 'Mouse0', 'Mouse2']) assert.ok(!free(c), c);
});
