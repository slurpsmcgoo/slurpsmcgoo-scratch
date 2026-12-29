import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ownMap } from '../dig.js';
import { inView, patches, viewProjection } from '../gl.js';
import { MAPS, mapById } from '../maps.js';
import { buildArena } from '../world.js';

test('scenery is only left out when it is out of view', () => {
  let shown = 0, all = 0;
  for (const id of ['flats', 'house', 'atlantis']) {
    const a = buildArena(ownMap(mapById(id))), [data, parts] = patches(a.solid);
    assert.equal(data.length, a.solid.length);
    for (let i = 0; i < 60; i++) {
      const eye = [Math.sin(i * 1.7) * 15, 1 + (i % 3) * 2, Math.cos(i * 2.9) * 15], vp = viewProjection(eye, i * 0.7, Math.sin(i) * 0.6, 0, 1.12, i % 2 ? 1.8 : 0.5, 0.08, 260);
      for (const p of parts) {
        const seen = inView(vp, p);
        all += p.n; if (seen) shown += p.n;
        if (!seen) for (let k = p.from; k < p.from + p.n; k++) for (const e of [-0.5, 0, 0.5]) { // nose, middle and tail of each cod in it
          const [x, y, z] = [0, 1, 2].map((q) => data[k * 24 + 12 + q] + data[k * 24 + 8 + q] * e), at = (r) => vp[r] * x + vp[4 + r] * y + vp[8 + r] * z + vp[12 + r], w = at(3);
          assert.ok(w <= 0 || Math.abs(at(0)) > w || Math.abs(at(1)) > w, `${id}: cod ${k} is on screen but was left out`);
        }
      }
    }
  }
  assert.ok(shown / all < 0.6, `${(shown / all).toFixed(2)} drawn`);
  console.log(`# ${Math.round((shown / all) * 100)}% of the scenery drawn on average`);
});
test('rubbed-out scenery is dropped', () => { const a = buildArena(ownMap(MAPS[0])); a.solid.fill(0, 0, 240); assert.equal(patches(a.solid)[0].length, a.solid.length - 240); });
test('the Caves: every tunnel is wide enough for bots, so nobody goes the long way round', async () => {
  const { mapById } = await import('../maps.js'), { flood, levels } = await import('../sim.js');
  const map = mapById('caves'), N = map.size * 2, { L } = levels(map), at = [[0, 0], [-11, -13], [8, -15], [-19, 1], [11, 13], [-8, 15], [19, -1]];
  for (const [a, b] of [[0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [0, 3], [0, 4], [0, 5], [4, 5], [4, 6], [6, 2], [0, 6]]) {
    const way = flood(map, ...at[b])[(Math.floor(at[a][1] + map.size) * N + Math.floor(at[a][0] + map.size)) * L], far = Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]);
    assert.ok(way > 0 && way < far * 1.5, `${a} to ${b}: ${way} m for ${far}`);
  }
});
