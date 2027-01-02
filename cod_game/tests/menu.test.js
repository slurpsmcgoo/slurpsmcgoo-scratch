import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { thumpAt } from '../sound.js';

test('the title jumps with the kicks, and goes on doing so once the song has gone round', () => {
  const step = 0.178513, top = (t) => Math.max(...Array.from({ length: 80 }, (_, i) => thumpAt('dive', t + i * 0.01)));
  assert.ok(top(1) > 0.1 && top(1) < 0.45, 'a little during the intro');
  let hits = 0, was = 0;
  for (let t = 20; t < 40; t += 0.005) { const v = thumpAt('dive', t); assert.ok(v >= 0 && v <= 1); if (v > was + 0.5) hits++; was = v; }
  assert.ok(hits > 15 && hits < 40, `${hits} kicks in 20 seconds`);
  const from = 0.0465 + 384 * step, long = 512 * step;
  for (let t = from; t < from + 60; t += 0.37) assert.ok(Math.abs(thumpAt('dive', t) - thumpAt('dive', t + long * 3)) < 0.02 || t - from < 0.4);
  assert.equal(thumpAt('old', 5), 0);
});
test('Cod Life takes the touches, and not what is under it', async () => {
  const { readFile } = await import('node:fs/promises'), page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /[}\n]#real\{position:fixed;inset:0;pointer-events:auto;touch-action:none/); // a rule of its own: it was once stuck to the end of another, and nobody could swim
});

test('nothing half made is shown while the game loads, and all of it once it has', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), main = readFileSync(new URL('../main.js', import.meta.url), 'utf8');
  assert.ok(page.includes('<body class="loading">') && /\.loading>:not\(script\)\{visibility:hidden!important\}/.test(page));
  assert.equal(main.split("classList.remove('loading')").length, 3, 'with 3D, and without');
});
test('a match on something one holds is played sideways, and there is a page that says so', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), main = readFileSync(new URL('../main.js', import.meta.url), 'utf8');
  assert.match(page, /id="turn" role="status" hidden/);
  assert.match(main, /upright = \(\) => touch && mode === 'play' && innerHeight > innerWidth/);
  assert.ok(!/orientation:portrait\)\{\.touch/.test(page), 'nothing in play is laid out for upright');
});
test('the loading screen knows how many scripts there are, and is out of the way afterwards', () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), seen = new Set(['loading.js']);
  const go = (f) => { if (seen.has(f)) return; seen.add(f); for (const m of read(f).matchAll(/(?:^|\n)\s*(?:import|export)[^;]*?from\s*'\.\/([\w.-]+\.js)'/g)) go(m[1]); };
  go('main.js');
  assert.equal(+read('loading.js').match(/FILES = (\d+)/)[1], seen.size);
  const page = read('index.html'); assert.ok(page.indexOf('id="loading"') < page.indexOf('loading.js') && page.indexOf('src="./loading.js"') < page.indexOf('src="./main.js"'));
  assert.match(page, /#loading\{[^}]*visibility:visible!important/);
});
