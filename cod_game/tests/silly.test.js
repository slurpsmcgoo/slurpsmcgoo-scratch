// The silly stuff: switches for a match that work in any mode, and for guests too.
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LISTS, upNext } from '../lists.js';
import { groundAt } from '../maps.js';
import { PRESETS, RANKED, cleanRules, describeRules, standard } from '../rules.js';
import { SILLY, gamey, girth, silly, sillies, sized, someSilly } from '../silly.js';
import { createGame, eyes, middle, move, step, wound } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const match = (...on) => { const g = createGame({ map: 'flats', bots: 3, seats: 4, seed: 5, rules: cleanRules({ mode: 'solo', cods: 4, tour: 0, kegs: 0, gold: 0, silly: sillies(...on) }) }); g.map.boxes = []; g.picks = []; g.ents.forEach((e, i) => { Object.assign(e, { bot: false, shield: 0, armor: 0, x: i * 6, z: 0, px: i * 6, pz: 0, vx: 0, vy: 0, vz: 0, y: groundAt(g.map, i * 6, 0), grounded: true }); }); return g; };

test('they are rules like any other: one number, off unless asked for, and in words', () => {
  assert.equal(cleanRules().silly, 0); assert.equal(cleanRules({ silly: 1 << SILLY.length }).silly, 0); assert.equal(cleanRules({ silly: -1 }).silly, 0);
  const r = cleanRules({ silly: sillies('eyes', 'ice') }); assert.ok(silly(r, 'eyes') && silly(r, 'ice') && !silly(r, 'flat'));
  assert.ok(describeRules(r).some((s) => /big eyes, icy floor/.test(s)));
  assert.ok(standard(cleanRules({ silly: sillies('eyes', 'film') })) && !standard(cleanRules({ silly: sillies('ice') })), 'looks don’t stop a match counting');
  for (const k of Object.values(RANKED)) assert.equal(cleanRules(k.rules).silly, 0);
  assert.equal(new Set(SILLY.map((s) => s.id)).size, SILLY.length); assert.ok(PRESETS.some(([, p]) => p.silly));
});
test('some by chance: as many as asked for, one to see and one to feel, and none that cancel out', () => {
  for (let i = 0; i < 400; i++) {
    const n = someSilly(3, Math.random), on = SILLY.filter((s) => silly({ silly: n }, s.id));
    assert.equal(on.length, 3); assert.ok(gamey(n) && on.some((s) => s.looks));
    assert.ok(!(silly({ silly: n }, 'tiny') && silly({ silly: n }, 'giant')) && !(silly({ silly: n }, 'flat') && silly({ silly: n }, 'long')));
  }
  let last = null; const seen = new Set(); for (let i = 0; i < 12; i++) { last = upNext('silly', last); seen.add(last.rules.silly); assert.ok(last.rules.silly); } assert.ok(seen.size > 3);
  assert.equal(upNext('quick').rules.silly, 0); assert.ok(LISTS.silly.some === 3);
});
test('tiny, giant and growing: how big a target, and how high the eyes', () => {
  const [a, t, b, f] = [match(), match('tiny'), match('giant'), match('feast')]; for (const g of [a, t, b, f]) step(g, idle, DT);
  assert.ok(t.ents[1].big === 0.5 && b.ents[1].big === 1.7 && eyes(t.ents[1]) < eyes(a.ents[1]) * 0.7 && eyes(b.ents[1]) === eyes(a.ents[1]));
  assert.ok(middle(t.ents[1]) < middle(a.ents[1]) && middle(a.ents[1]) < middle(b.ents[1]));
  f.ents[0].streak = 4; step(f, idle, DT); assert.ok(f.ents[0].big > 1.6 && f.ents[1].big === 1); assert.ok(girth(f.rules, 99) <= 2.6);
  assert.ok(!sized(cleanRules({ mode: 'food', silly: sillies('giant') })), 'not where size is the game');
});
test('ice, and hopping', () => {
  const far = (g) => { const e = g.ents[0]; for (let i = 0; i < 60; i++) move(g, e, 0, -1, false, DT); const z = e.z; for (let i = 0; i < 60; i++) move(g, e, 0, 0, false, DT); return z - e.z; };
  assert.ok(far(match('ice')) > far(match()) * 3, 'a long way to a stop');
  const g = match('hop'), e = g.ents[0]; let up = 0; for (let i = 0; i < 120; i++) { move(g, e, 0, -1, false, DT); up += !e.grounded; } assert.ok(up > 80);
  const s = match('hop').ents[0]; move(match('hop'), s, 0, 0, false, DT); assert.ok(s.grounded, 'but one can stand still');
});
test('hits that shove, hits that heal, and a bang at the end', () => {
  const g = match('shove', 'leech'), [a, b] = g.ents; a.hp = 2; wound(g, b, 0, 1, 0); assert.ok(b.vx > 4 && b.vy > 2 && a.hp === 2.5, `${b.vx} ${a.hp}`);
  b.remote = true; wound(g, b, 0, 1, 0); assert.ok(g.events.some((e) => e.type === 'knock' && e.id === 1 && e.n > 0));
  const h = match('bang'), [c, d, e] = h.ents; e.x = d.x + 1.2; wound(h, d, 0, 99, 0); step(h, idle, DT); assert.ok(h.events.some((q) => q.type === 'boom') && e.hp < 5 && c.hp === 5);
  for (let i = 0; i < 30; i++) step(h, idle, DT); assert.ok(h.events.filter((q) => q.type === 'boom').length < 4, 'and no end of them');
});
test('all of it at once, with bots, in three modes', () => {
  for (const mode of ['solo', 'flag', 'zombies']) {
    const g = createGame({ map: 'market', bots: 7, seats: mode === 'zombies' ? 40 : 8, seed: 4, level: 'hard', rules: cleanRules({ mode, cods: 8, tour: 0, silly: (1 << SILLY.length) - 1 }) }); g.ents[0].bot = true; let n = 0;
    for (let i = 0; i < 60 * 60; i++) { step(g, idle, DT); n += g.events.splice(0).filter((e) => e.type === 'cod').length; for (const e of g.ents) assert.ok(Number.isFinite(e.x + e.y + e.z + e.hp)); }
    assert.ok(n > 5, `${n} in ${mode}`);
  }
});
