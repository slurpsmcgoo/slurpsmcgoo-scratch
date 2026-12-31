// The words for who did what to whom have to be English, whoever it was.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { DEEDS, did } from '../verbs.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('whoever it happened to goes in the middle of "mowed down", not after it', () => {
  assert.equal(`Codrick ${did('mg', 'you')}`, 'Codrick mowed you down');
  assert.deepEqual(['tommy', 'karbine', 'saw', 'musket', 'codonet', 'spit'].map((how) => did(how, 'you')), ['gunned you down', 'picked you off', 'sawed you up', 'shot you down', 'ran you through', 'spat on you']);
  assert.equal(did('constructor', 'you'), 'codded you');
  assert.equal(did('shot', '$& $1'), 'codded $& $1', 'a name is only ever a name');
  for (const [how, words] of Object.entries(DEEDS)) {
    assert.equal(words.split('@').length, 2, `${how}: "${words}" has to say once, with @, where the name goes`);
    assert.ok(!/\b(up|down|off|out|away|apart|over|through|open) @/.test(words), `${how}: "${words}" would come out as "${did(how, 'you')}"`);
  }
});
test('every way of being codded has words of its own, and nothing gets round them', () => {
  const used = new Set();
  for (const f of ['sim.js', 'tank.js', 'copter.js', 'zombies.js']) for (const m of read(f).matchAll(/wound\((?:[^()]|\([^()]*\))*?, '([a-z]+)'/g)) used.add(m[1]);
  for (const m of read('sim.js').matchAll(/how: '([a-z]+)'/g)) used.add(m[1]);
  assert.ok(used.size > 8, [...used].join());
  for (const how of used) assert.ok(Object.hasOwn(DEEDS, how), `${how} has no words in verbs.js`);
  for (const f of readdirSync(new URL('..', import.meta.url)).filter((n) => n.endsWith('.js') && n !== 'verbs.js')) assert.ok(!/DEEDS|VERBS/.test(read(f)), `${f} should use did(how, whom)`);
});
