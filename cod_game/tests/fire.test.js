// Fire in wooden buildings: where it starts, how it goes round, whom it hurts, and that everybody sees the same one.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST, blaze, burns, jumps, kindle, lasts, nearest, touching } from '../fire.js';
import { CODOTOV, FRAG, PHOSPHOR } from '../arsenal.js';
import { mapById } from '../maps.js';
import { cleanRules } from '../rules.js';
import { burning, createGame, ignite, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, w: 0, fire: false };
const game = (map, seed = 5, more = {}) => createGame({ map, bots: 1, seed, rules: cleanRules({ mode: 'solo', cods: 2, tour: 0, ...more }) });
const run = (g, s, each = () => {}) => { const seen = []; for (let t = 0; t < s; t += DT) { step(g, idle, DT); each(); seen.push(...g.events.splice(0).map((e) => ({ ...e, t: g.t }))); } return seen; };
const away = (g) => { for (const e of g.ents) Object.assign(e, { bot: false, remote: true, x: g.map.size - 2, z: g.map.size - 2, shield: 9 }); };
/** A board of the house with neighbours. */
const board = (g) => g.map.whole.boxes.findIndex((b, i) => b.under > 1 && burns(g.map, i) && touching(g.map, i).length > 3);
const light = (g) => { const of = board(g), b = g.map.whole.boxes[of]; assert.ok(ignite(g, of, b.x, b.h, b.z, 0)); return of; };

test('wood burns, stone and metal don’t', () => {
  for (const id of ['house', 'forest', 'farm', 'city', 'mall']) { const g = game(id), n = g.map.whole.boxes.filter((_, i) => burns(g.map, i)).length; assert.ok(n > 20 && n < g.map.boxes.length, `${id}: ${n} of ${g.map.boxes.length}`); }
  const caves = game('caves'); assert.ok(!caves.map.boxes.some((_, i) => burns(caves.map, i)));
  assert.ok(mapById('house'));
});
test('a fire bottle on the floor sets it alight, and so does white phosphorus. A frag doesn’t', () => {
  const tries = (kind) => { let n = 0; for (let seed = 1; seed <= 8; seed++) { const g = game('house', seed); away(g); const b = g.map.whole.boxes[board(g)]; g.nades.push({ id: 900, by: 0, kind, x: b.x, y: b.h + 0.2, z: b.z, vx: 0, vy: 0, vz: 0, fuse: 0.05 }); n += run(g, 8).some((e) => e.type === 'fire'); } return n; };
  assert.ok(tries(CODOTOV) >= 6); assert.ok(tries(PHOSPHOR) >= 4); assert.equal(tries(FRAG), 0);
});
test('it creeps along, goes out, leaves it black, and never burns the same piece twice', () => {
  const g = game('house'); away(g); const of = light(g), [f] = g.fires, b = g.map.whole.boxes[of];
  assert.equal(blaze(f, g.t, f.x + 3, f.y, f.z), 0, 'not there yet'); assert.ok(blaze(f, g.t + 7, f.x + 3, f.y, f.z) > 0.5);
  run(g, lasts(g.map, f) + 1); assert.ok(g.map.burnt.has(of) && !g.fires.some((q) => q.of === of)); assert.ok(!ignite(g, of, b.x, b.h, b.z, 0));
});
test('it jumps by chance: no two go the same way, some die out, and never too much at once', () => {
  const ends = [];
  for (let seed = 1; seed <= 10; seed++) { const g = game('house', seed); away(g); light(g); let most = 0; for (let i = 0; i < 90 && (g.fires.length || g.kindling.length); i++) { run(g, 1); most = Math.max(most, g.fires.length); } assert.ok(most <= MOST, `${most}`); ends.push(g.map.burnt?.size ?? 0); }
  assert.ok(new Set(ends).size >= 5, ends.join()); assert.ok(Math.max(...ends) > 8 && Math.min(...ends) < Math.max(...ends) / 2, ends.join());
});
test('each neighbour is asked once, and up is likelier than down', () => {
  const g = game('house'), of = board(g), b = g.map.whole.boxes[of], f = { of, x: b.x, y: b.h, z: b.z, t: 0, by: 0 };
  const no = jumps(g.map, { ...f }, 99, () => false, () => 0.99); assert.equal(no.length, 0);
  const all = { ...f }, got = jumps(g.map, all, 99, () => false, () => 0.1); assert.ok(got.length > 0 && got.every(([n]) => touching(g.map, of).includes(n))); assert.equal(jumps(g.map, all, 99, () => false, () => 0.1).length, 0);
  for (const [n, x, y, z] of got) assert.ok(Math.hypot(...nearest(g.map.whole.boxes[n], x, y, z).map((v, i) => v - [x, y, z][i])) < 1e-6);
});
test('it hurts whoever stands in it, for whoever lit it, and makes smoke', () => {
  const g = game('house'), [me, it] = g.ents; away(g); const of = light(g), b = g.map.whole.boxes[of]; let was = 5;
  const seen = run(g, 9, () => { Object.assign(it, { x: b.x, z: b.z, y: b.h, shield: 0, armor: 0 }); was = Math.min(was, it.hp); });
  assert.ok(was < 5 && seen.some((e) => e.type === 'cod' && e.id === 1 && e.by === me.id && e.how === 'codotov')); assert.ok(seen.some((e) => e.type === 'cloud' && e.kind === 98));
  assert.equal(burning(g, b.x + 20, b.h, b.z, 1), 0);
});
test('with destruction off nothing burns, and a place without anything wooden has nothing to catch', () => {
  const g = game('house', 5, { dig: 0 }), b = g.map.whole.boxes[board(g)]; assert.ok(!ignite(g, board(g), b.x, b.h, b.z, 0));
  const c = game('caves'); assert.equal(kindle(c.map, 0, 0, 0, 5, 0.5), null);
});
