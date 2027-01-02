// The first page, and the film before the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), page = read('index.html');
test('the first page has a way in, a way to the film, and the film a way out', () => {
  for (const id of ['gate', 'dive', 'deeper', 'film', 'film-skip', 'film-again']) assert.equal(page.split(`id="${id}"`).length, 2, id);
  assert.match(page, /<video playsinline preload="none">/, 'on a phone it stays in the page, and is not fetched by everybody');
});
test('the film is there, small enough for a phone, can start before all of it has come, and is published', () => {
  const at = new URL('../intro.mp4', import.meta.url); assert.ok(existsSync(at));
  const size = statSync(at).size; assert.ok(size > 2e6 && size < 16e6, `${size}`);
  const data = readFileSync(at); assert.ok(data.indexOf('moov') > 0 && data.indexOf('moov') < data.indexOf('mdat'), 'what is in it comes first');
  const workflow = new URL('../../.github/workflows/kubb-pages.yml', import.meta.url); if (existsSync(workflow)) assert.equal(readFileSync(workflow, 'utf8').split('intro.mp4').length, 4);
});
test('the film ends the same way however it ends, and only once', async () => {
  const on = {}, el = (more = {}) => ({ hidden: true, on: {}, classList: { add() {}, remove() {} }, addEventListener(e, f) { this.on[e] = f; }, focus() {}, ...more }), was = [globalThis.addEventListener, globalThis.document];
  globalThis.addEventListener = (e, f) => { on[e] = f; }; globalThis.document = { hidden: false, addEventListener() {} };
  const { createIntro } = await import('../intro.js'); let src = null, over = 0, works = true;
  const video = { ...el(), getAttribute: () => src, set src(v) { src = v; }, removeAttribute() { src = null; }, load() {}, pause() {}, play: () => (works ? Promise.resolve() : Promise.reject(new Error('no'))) }, film = el(), skip = el();
  const it = createIntro({ film, video, skip }, { muted: () => false, volume: () => 1, over: () => over++ });
  for (const how of [() => skip.on.click(), () => video.on.ended(), () => video.on.error(), () => on.keydown({ code: 'Escape', preventDefault() {}, stopImmediatePropagation() {} })]) { const n = over; it.play(); assert.ok(it.on && !film.hidden && src); how(); how(); assert.ok(!it.on && film.hidden && !src); assert.equal(over, n + 1); }
  works = false; const n = over; it.play(); await new Promise((r) => setTimeout(r, 5)); assert.equal(over, n + 1, 'a browser that will not play it goes straight to the game');
  [globalThis.addEventListener, globalThis.document] = was;
});
