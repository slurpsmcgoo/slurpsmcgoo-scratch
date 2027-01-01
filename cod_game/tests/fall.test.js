// Buildings coming down (fall.js, `collapse` in dig.js, and `strain` and `runFalls` in sim.js).
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { collapse, dig, floorAt, ownMap } from '../dig.js';
import { FELL, HALF, WARNING, inside, standing, storeysOf } from '../fall.js';
import { MAPS, groundAt, mapById } from '../maps.js';
import { RANKED, cleanRules } from '../rules.js';
import { blow, createGame, step } from '../sim.js';
import { buildArena } from '../world.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const match = (map, more = {}, cods = 4) => { const g = createGame({ map, bots: cods - 1, seats: cods, seed: 5, rules: cleanRules({ mode: 'solo', cods, tour: 0, ...more }) }); g.ents.forEach((e, i) => { e.bot = false; e.remote = i > 0; e.shield = 0; }); return g; };
const run = (g, s) => { const news = []; for (let i = 0; i < s * 60; i++) { step(g, idle, DT); news.push(...g.events.splice(0)); } return news; };
const tall = (map) => storeysOf(map).filter((s) => s.ground).sort((a, b) => b.above.length - a.above.length)[0];
/** Blow out the walls of a storey, one place after another, until it groans or there is nothing left to blow. */
const undermine = (g, s) => { let n = 0; for (const [of] of s.props) { const b = g.map.whole.boxes[of]; blow(g, b.x, s.low + 1.2, b.z, false, 1); n++; if (g.falls.length) break; } return n; };

test('every building is found: what holds up what, and nothing huge that would fall in one', () => {
  for (const m of MAPS) for (const s of storeysOf(ownMap(m))) {
    assert.ok(Math.max(s.w, s.d) <= 11.6 && s.total > 8 && s.under > s.low && s.slabs.length && s.props.length > 2, `${m.name} ${JSON.stringify([s.x, s.z, s.h])}`);
    assert.ok(Math.abs(standing(ownMap(m), s) - 1) < 1e-6);
  }
  const city = ownMap(mapById('city')); assert.ok(tall(city).above.length >= 4);
  assert.equal(storeysOf(ownMap(mapById('flats'))).length, 0);
});
test('with less than half of its walls it groans, and then it is down with everything on it, and there is a heap', () => {
  const g = match('codchester'), s = tall(g.map), [me, it, on, by] = g.ents;
  Object.assign(by, { x: s.x + s.w + 9, z: s.z }); by.y = groundAt(g.map, by.x, by.z);
  g.blame = me.id; Object.assign(me, { x: -999, off: false, dead: 9 });
  for (const e of [it, on]) Object.assign(e, { dead: 9, off: false });
  const n = undermine(g, s); assert.ok(n > 2 && g.falls.length === 1 && standing(g.map, s) < HALF, 'not from a hole or two');
  assert.ok(g.events.some((e) => e.type === 'groan' && e.n === s.n)); g.events.length = 0;
  Object.assign(it, { x: s.x, z: s.z, y: s.low, dead: 0, hp: 5, nx: undefined }); Object.assign(on, { x: s.x + 1, z: s.z + 1, y: s.above[0]?.h ?? s.h, dead: 0, hp: 5, nx: undefined });
  const before = g.map.boxes.length; run(g, WARNING - 0.1); assert.ok(!g.map.down, 'time to get out');
  const ground = groundAt(g.map, s.x, s.z), news = run(g, 0.3);
  assert.ok(news.some((e) => e.type === 'fall') && news.some((e) => e.type === 'cod' && e.id === it.id && e.how === 'rubble' && e.by === me.id));
  assert.ok(!on.dead && on.hp === 3, `${on.hp}`);
  assert.ok(g.map.boxes.length !== before && !g.map.boxes.some((b) => !b.rock && !b.leaf && inside(s, b) > 0.5 && b.h > s.low + 2.2), 'nothing stands over your head');
  assert.ok(groundAt(g.map, s.x, s.z) > ground + 0.4 && groundAt(g.map, s.x, s.z) < ground + 2.1, 'a heap');
  assert.ok(news.some((e) => e.type === 'cloud' && e.kind === 99));
  assert.ok(Number.isFinite(floorAt(g.map, s.x, s.z, 9)));
});
test('the same everywhere: whoever comes late has the same arena, and it can be drawn', () => {
  const a = ownMap(mapById('city')), b = ownMap(mapById('city')), s = tall(a);
  dig(a, s.x - s.w, 1.3, s.z, 1.7); collapse(a, s.n); dig(a, s.x, 1, s.z, 1);
  const g = match('city'); g.guest = true; for (const [x, y, z, p] of a.digs) blow(g, x, y, z, false, p);
  for (const [x, y, z, p] of a.digs) if (y <= FELL) collapse(b, FELL - y); else dig(b, x, y, z, p);
  const shape = (m) => JSON.stringify(m.boxes.map((q) => [q.of, q.x, q.z, q.h, q.under]));
  assert.equal(shape(a), shape(b)); assert.deepEqual([...a.dents], [...b.dents]);
  assert.equal(shape(g.map), shape(a)); assert.deepEqual(g.map.digs.map((d) => d[1]), a.digs.map((d) => d[1]));
  assert.equal(a.down.size, 1 + s.above.length); assert.equal(collapse(a, s.n), false, 'only once');
  const arena = buildArena(a); a.fallen = []; const had = arena.rubble.length; arena.mend(s.x, s.z, 20);
  assert.ok(arena.rubble.length > had && arena.rubble.every(Number.isFinite));
});
test('a storey that lands on a weak one takes it along, and a strong one holds', () => {
  for (const weak of [true, false]) {
    const g = match('city', { dig: 1 }), low = tall(g.map), up = low.above.find((s) => s.below.includes(low));
    if (weak) for (const [of] of low.props.slice(0, Math.ceil(low.props.length * 0.32))) { const b = g.map.whole.boxes[of]; dig(g.map, b.x, low.low + 1.3, b.z, 0.9); }
    const left = standing(g.map, low); assert.ok(weak ? left < 0.9 && left > HALF : left > 0.95, `${left}`);
    g.falls.push({ n: up.n, at: g.t, by: 0 }); run(g, 1.5);
    assert.equal(!!g.map.down.has(low.n), weak, `${weak} ${left}`);
  }
});
test('bots get out from under it, and it never happens where nothing breaks', () => {
  const g = match('codchester', {}, 2), s = tall(g.map), e = g.ents[1]; Object.assign(e, { bot: true, remote: false, x: s.x, z: s.z, y: s.low, shield: 0 });
  const was = inside(s, e); g.falls.push({ n: s.n, at: g.t + 9, by: 0 }); run(g, 2.5); assert.ok(inside(s, e) < was - 1.5, `${was} to ${inside(s, e)}`);
  const off = match('codchester', { dig: 0 }), t = tall(off.map); undermine(off, t); assert.ok(!off.falls.length && !off.map.digs.length);
  for (const r of Object.values(RANKED)) assert.equal(cleanRules(r.rules).dig, 0);
});
