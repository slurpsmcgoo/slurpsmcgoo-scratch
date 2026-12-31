import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dig, ownMap } from '../dig.js';
import { patches } from '../gl.js';
import { crack, level, setLevel } from '../looks.js';
import { MAPS, mapById } from '../maps.js';
import { buildArena } from '../world.js';

const FLOATS = 24, live = (list) => { let n = 0; for (let i = 0; i < list.length; i += FLOATS) if (list[i + 8] || list[i + 9] || list[i + 10]) n++; return n; };
test('every arena can be drawn every way, before and after it is blown about', () => {
  let most = 0;
  for (const m of [...MAPS, ...['codmandy', 'codennes', 'morue', 'codworth'].map(mapById)]) for (const look of [0, 1, 2, 3]) {
    const map = ownMap(m), a = buildArena(map, look), whole = map.boxes.filter((b) => !b.rock);
    most = Math.max(most, a.solid.length / FLOATS);
    for (let i = 0; i < 6 && whole.length; i++) {
      const b = whole[(i * 37) % whole.length], before = live(a.solid) + live(a.roof);
      dig(map, b.x, (b.under ?? b.base ?? 0) + 0.5, b.z, 1);
      const changed = a.mend(b.x, b.z, 2.5);
      assert.ok(live(a.solid) + live(a.roof) <= before);
      for (const k of ['floor', 'solid', 'roof']) for (const [from, to] of changed[k]) assert.ok(from % FLOATS === 0 && to <= a[k].length && from < to, `${m.id} ${look} ${k}`);
    }
    for (const k of ['floor', 'solid', 'roof', 'rubble']) assert.ok(a[k].length % FLOATS === 0 && a[k].every(Number.isFinite), `${m.id}, ${look}: ${k}`);
  }
  console.log(`# at most ${most} cod in an arena`);
});
test('what is left of a wall is what is left of it for the game too', () => {
  const map = ownMap(mapById('morue')), a = buildArena(map, 3), b = map.boxes.find((v) => v.pane), at = [b.x, b.under - 0.8, b.z];
  assert.ok(a.panes.length > 100 && a.panes.every((p) => !p.broken), 'windows start whole');
  dig(map, ...at, 1.2);
  const changed = a.mend(b.x, b.z, 3);
  assert.ok(changed.glass.length >= 4 && changed.glass.every((p) => Math.hypot(p.at[0] - at[0], p.at[2] - at[2]) < 6.7), 'and break near a blast, but not far from one');
  assert.ok(a.panes.some((p) => !p.broken));
  const w = map.walls.find((v) => v && v.left < v.up.length / 2);
  assert.ok(w && a.rubble.length > 0);
});
test('a shot breaks the pane it goes through and no other', () => {
  const panes = [{ at: [0, 1, 0], w: 0.8, h: 0.9, along: true }, { at: [2, 1, 0], w: 0.8, h: 0.9, along: true }, { at: [0, 1, 5], w: 0.8, h: 0.9, along: false }];
  assert.deepEqual(crack(panes, [0.1, 1, -3], [0.1, 1, 3]), [panes[0]]);
  assert.equal(crack(panes, [0.1, 1, -3], [0.1, 1, 3]).length, 0, 'only once');
  assert.equal(crack(panes, [2, 3, -3], [2, 3, 3]).length, 0, 'over the top');
  assert.equal(crack(panes, [-1, 1, 5.1], [1, 1, 5.1]).length, 1);
});
test('the way it is drawn is one of the four, whatever was stored', () => { for (const [v, is] of [[2, 2], [9, 0], [NaN, 0], [-1, 0], [1.5, 0]]) { setLevel(v); assert.equal(level(), is); } setLevel(0); });
test('the numbers of the scenery say where each cod went', () => {
  const a = buildArena(ownMap(MAPS[0]), 2), [data, , order] = patches(a.solid);
  for (let i = 0; i < order.length; i += 97) assert.equal(data[order[i] * FLOATS + 12], Math.fround(a.solid[i * FLOATS + 12]));
});
