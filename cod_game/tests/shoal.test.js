// What a slap is done with (melee.js), and School Run (shoal.js).
import './plain.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS, wonBy } from '../feats.js';
import { groundAt } from '../maps.js';
import { BLADES, EDGES, WIND, bladeOf, lookOf } from '../melee.js';
import { RANKED, cleanRules, played } from '../rules.js';
import { createGame, fire, heading, land, move, slap as swing, step, wound } from '../sim.js';
import { GAP, MOST, chop, cut, drag, schoolOf, shoalOrders, trail, worth } from '../shoal.js';
import { cleanSkin, mayUse, THEMES } from '../skin.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const still = (mode, more = {}, cods = 6, map = 'flats') => { const g = createGame({ map, bots: cods - 1, seats: cods, seed: 4, rules: cleanRules({ mode, cods, tour: 0, ...more }) }); g.map.boxes = []; g.ents.forEach((e, i) => { e.bot = false; e.remote = i > 0; e.shield = 0; at(g, e, -12 + i * 4, 14); }); return g; };
const at = (g, e, x, z, yaw = 0) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), px: x, pz: z, vx: 0, vy: 0, vz: 0, yaw, nx: undefined });
/** A swing, and what comes of it without waiting. */
const slap = (g, e) => { const did = swing(g, e); if (e.blow) land(g, e); return did; };
const run = (g, s, input = idle) => { const news = []; for (let i = 0; i < s * 60; i++) { step(g, input, DT); news.push(...g.events.splice(0)); } return news; };
/** Slap until somebody in front, d metres off, is dead: how long it took, or null. */
const fight = (n, d = 1.8, behind = false) => { const g = still('solo'), [a, b] = g.ents; a.skin = { blade: n }; at(g, a, 0, 0); let t = 0; for (; t < 5 && !b.dead; t += DT) { at(g, b, 0, -d, behind ? 0 : Math.PI); a.vx = a.vz = a.x = a.z = 0; slap(g, a); a.slapped -= DT; } return b.dead ? t : null; };

test('each blade is another way to fight, and none of them is simply better', () => {
  const times = BLADES.map((_, n) => fight(n));
  assert.ok(times.every((t) => t !== null), times.join());
  assert.ok(Math.max(...times.slice(0, 4).filter((_, i) => i !== 2)) < 1.1);
  for (const [n, b] of BLADES.entries()) for (const [m, c] of BLADES.entries()) if (n !== m) assert.ok(!(b.reach >= c.reach && b.every <= c.every && b.hurt >= c.hurt && (b.push >= c.push) && !b.once), `${b.name} beats ${c.name} at everything`);
  assert.ok(fight(1, 2.9) !== null && fight(0, 2.9) === null, 'a codtana reaches where a fish does not');
  assert.ok(fight(0, 1.8, true) < 0.1 && fight(3, 1.8, true) > 0.2, 'from behind');
});
test('a codgel throws them, and a frozen fillet is in pieces after one blow', () => {
  const g = still('solo'), [a, b] = g.ents;
  const thrown = (n) => { a.skin = { blade: n }; a.slapped = 0; b.remote = false; b.hp = 5; at(g, a, 0, 0); at(g, b, 0, -1.5, Math.PI); slap(g, a); return Math.hypot(b.vx, b.vz); };
  assert.ok(thrown(2) > thrown(0) * 2.5);
  thrown(2); assert.ok(b.vy < 5, 'a long way, but not into the ceiling');
  b.remote = true; a.skin = { blade: 2 }; a.slapped = 0; at(g, a, 0, 0); at(g, b, 0, -1.5, Math.PI); g.events.length = 0; slap(g, a);
  assert.ok(g.events.some((e) => e.type === 'knock' && e.id === b.id && e.n > 2), 'somebody elsewhere is told');
  a.skin = { blade: 4 }; a.slapped = 0; Object.assign(b, { hp: 5, dead: 0, shield: 0 }); at(g, a, 0, 0); at(g, b, 0, -1.5, Math.PI);
  slap(g, a);
  assert.ok(a.broken && b.hp < 1 && bladeOf(g, a) === 0);
  a.hp = 0.1; wound(g, a, b.id, 9, 0); run(g, 3);
  assert.ok(!a.dead && !a.broken && bladeOf(g, a) === 4, 'whole again');
});
test('they are won by slapping, kept in the skin, and are only looks in ranked matches', () => {
  for (const [i, b] of BLADES.entries()) if (i) { assert.ok(FEATS.some((f) => f.prize.join() === `blade,${i}`)); assert.ok(!wonBy({ 'with.slap': b.at - 1 }).has(`blade:${i}`) && wonBy({ 'with.slap': b.at }).has(`blade:${i}`)); assert.ok(!mayUse(99, { blade: i }, 99) && mayUse(0, { blade: i }, 1, new Set([`blade:${i}`]))); }
  assert.equal(cleanSkin({ ...THEMES[0][1], blade: 2 }).blade, 2);
  assert.equal(cleanSkin({ ...THEMES[0][1], blade: 99 }).blade, undefined);
  const g = createGame({ map: 'arena', bots: 1, rules: cleanRules({ ...RANKED.duel.rules }) });
  g.ents[0].skin = { blade: 1 };
  assert.deepEqual([bladeOf(g, g.ents[0]), lookOf(g, g.ents[0])], [0, 1]);
  g.ents[0].skin = { blade: 4 }; g.ents[0].shield = 0;
  const [a, b] = g.ents; g.map.boxes = []; Object.assign(b, { bot: false, remote: true, shield: 0 }); at(g, a, 0, 0); at(g, b, 0, -1.5, Math.PI); g.events.length = 0;
  slap(g, a);
  assert.ok(b.hp === 2 && !a.broken && a.slapped === BLADES[0].every && g.events.find((e) => e.type === 'slap').blade === 4, 'looks like ice, hits like a fish');
  for (const [i, c] of EDGES.entries()) if (i) assert.ok(wonBy({ 'with.slap': c.at }).has(`edge:${i}`) && cleanSkin({ ...THEMES[0][1], edge: i }).edge === i);
  assert.equal(cleanSkin({ ...THEMES[0][1], edge: 99 }).edge, undefined);
});
const pair = (n = 0, m = 0, more = {}) => { const g = still('solo', { arms: 0, ...more }), [a, b] = g.ents; a.skin = { blade: n }; b.skin = { blade: m }; at(g, a, 0, 0); at(g, b, 0, -1.8, Math.PI); g.events.length = 0; return [g, a, b]; };
test('two blades swung at once meet, and nobody is hurt', () => {
  for (const late of [0, WIND * 0.6]) for (const [n, m] of [[0, 0], [1, 3], [5, 2]]) {
    const [g, a, b] = pair(n, m);
    swing(g, a); const news = run(g, late || 0); swing(g, b); news.push(...g.events.splice(0), ...run(g, 0.3));
    assert.ok(a.hp === 5 && b.hp === 5, `${n} on ${m}, ${late} s apart`);
    assert.equal(news.filter((e) => e.type === 'parry').length, 1);
  }
  const [g, a, b] = pair();
  swing(g, a); assert.equal(b.hp, 5, 'not there yet'); run(g, WIND + 0.05); assert.equal(b.hp, 2);
  swing(g, b); run(g, 0.3); assert.equal(a.hp, 2, 'too late to stop it, but not to answer');
  const [h, c, d] = pair(); d.yaw = 0; swing(h, d); swing(h, c); assert.ok(d.dead, 'no blocking what is behind you');
  const [k, e, f] = pair(0, 6); swing(k, f); f.slapped = 9; f.blow = null; run(k, 0.2); swing(k, e); run(k, 0.3); assert.equal(f.hp, 5, 'a codsaber blocks for longer');
});
test('a chain is stopped by a blade or by another chain, for a moment, and only from the front', () => {
  const both = (m, yaw = Math.PI, t = 0.5) => { const [g, a, b] = pair(0, 0, { arms: 512, guns: 'all' }), news = []; a.w = 9; b.w = m; b.yaw = yaw;
    for (let i = 0; i < t * 60; i++) { at(g, a, 0, 0); at(g, b, 0, -1.6, yaw); a.ammo = 1; if (a.cool <= 0) fire(g, a, heading(0, 0)); if (m === 9 && b.cool <= 0) fire(g, b, heading(yaw, 0)); if (m !== 9 && i === 25) { b.hp = 5; swing(g, b); } step(g, { ...idle, w: 9 }, DT); news.push(...g.events.splice(0)); } return [a, b, news]; };
  const [a, b, news] = both(9); assert.ok(a.hp >= 4 && b.hp >= 4 && news.some((e) => e.type === 'parry' && e.saw), `${a.hp} ${b.hp}`);
  const [, c] = both(9, 0, 0.9); assert.ok(c.dead || c.hp < 2, 'not from behind');
  const [, d, more] = both(0, Math.PI, 0.7); assert.ok(d.hp === 5 && more.some((e) => e.type === 'parry'), `${d.hp} ${more.map((e) => e.type)}`);
  const [, e] = both(0, Math.PI, 1.2); assert.ok(e.hp < 5, 'once is not for ever');
});
test('a codsaber turns bullets away while it is swung, and not otherwise', () => {
  const [g, a, b] = pair(6, 0); g.ents[0].slapped = 0;
  wound(g, a, b.id, 1, Math.PI, 'shot'); assert.equal(a.hp, 4);
  swing(g, a); wound(g, a, b.id, 1, 0, 'shot'); wound(g, a, b.id, 1, Math.PI, 'snipe');
  assert.equal(a.hp, 3, 'only what it can, and only from the front');
});
test('School Run: whoever you cod swims behind you, along the way you came', () => {
  const g = still('shoal'), [a, b, c] = g.ents;
  assert.ok(!g.teams && played(cleanRules({ mode: 'shoal' })).goal === 100 && a.plates === 2);
  run(g, 0.1);
  wound(g, b, a.id, 9, 0); wound(g, c, a.id, 9, 0);
  assert.deepEqual(schoolOf(g, a), [b.id, c.id]);
  assert.equal(a.score, 0, 'nothing for it yet');
  at(g, a, 0, 10); a.path = [];
  const way = []; for (let i = 0; i < 120; i++) { at(g, a, Math.sin(i / 14) * 2, 10 - i * 0.07); way.push([a.x, a.z]); run(g, DT); }
  const fish = trail(g, a);
  assert.equal(fish.length, 2);
  for (const [x, , z] of fish) assert.ok(Math.min(...way.map(([p, q]) => Math.hypot(p - x, q - z))) < 0.3, 'on the same way');
  assert.ok(Math.abs(Math.hypot(fish[0][0] - fish[1][0], fish[0][2] - fish[1][2]) - GAP) < 0.25);
  assert.ok(drag(g, a) < 1 && drag(g, b) === 1);
});
/** a with n behind it in a line to the south. */
const towing = (n) => { const g = still('shoal'), [a] = g.ents; run(g, 0.1); at(g, a, 0, 0); a.path = Array.from({ length: 60 }, (_, i) => [0, groundAt(g.map, 0, 18 - i * 0.3), 18 - i * 0.3]); g.shoal.schools[0] = Array.from({ length: n }, (_, i) => 1 + (i % 5)); Object.assign(g.shoal, { x: -18, z: -18, until: g.t + 99 }); return g; };
test('a plate cuts a school where it goes through, and what is behind the cut comes loose', () => {
  const g = towing(6), [a, b] = g.ents, [, , z] = trail(g, a)[3];
  for (const e of g.ents.slice(1)) at(g, e, 15, -15);
  g.shots.push({ id: 900, plate: true, ago: 0, by: b.id, x: -4, y: a.y + 0.8, z, vx: 27, vy: 1, vz: 0, left: 2, life: 2 });
  const news = run(g, 0.4);
  const n = schoolOf(g, a).length;
  assert.ok(n >= 2 && n <= 3, `${n}`);
  assert.equal(g.shoal.loose.length, 6 - n);
  assert.ok(news.some((e) => e.type === 'shoal' && e.what === 'cut' && e.who === a.id && e.id === b.id && e.n === 6 - n));
});
test('a bullet shakes off only the last, and your own never cut yours', () => {
  const g = towing(5), [a, b] = g.ents, [, , z] = trail(g, a)[1];
  for (const e of g.ents.slice(1)) at(g, e, 15, -15);
  const shot = (by) => { const s = { id: 950 + by, ago: 0, by, x: -5, y: a.y + 0.8, z, vx: 380, vy: 0, vz: 0, life: 1, spin: 0 }; g.shots.push(s); g.events.push({ type: 'shot', id: by, shot: { ...s } }); run(g, 0.05); };
  shot(a.id); assert.equal(schoolOf(g, a).length, 5);
  shot(b.id); assert.equal(schoolOf(g, a).length, 4);
});
test('a slap cuts one too, and it can be picked up by anybody, after a moment', () => {
  const g = towing(5), [a, b] = g.ents, [, , z] = trail(g, a)[2];
  for (const e of g.ents.slice(2)) at(g, e, 15, -15);
  at(g, b, 1.6, z, Math.PI / 2);
  assert.ok(chop(g, b, 2.4) >= 2);
  const loose = g.shoal.loose.length, kept = schoolOf(g, a).length;
  assert.equal(loose + kept, 5);
  run(g, 0.2); assert.equal(schoolOf(g, b).length, 0);
  const f = g.shoal.loose[0]; at(g, b, f.x, f.z); run(g, 1);
  assert.ok(schoolOf(g, b).length >= 1);
  assert.equal(cut(g, b, 99, a.id), 0);
});
test('longer is worth more, the ring moves on, and first to the goal wins', () => {
  assert.deepEqual([1, 2, 3, 10].map(worth), [1, 3, 6, 55]);
  const g = towing(4), [a] = g.ents, was = [g.shoal.x, g.shoal.z];
  at(g, a, ...was);
  const news = run(g, 3);
  assert.ok(a.score === 10 && !schoolOf(g, a).length && news.some((e) => e.what === 'bank' && e.points === 10));
  assert.ok(Math.hypot(g.shoal.x - was[0], g.shoal.z - was[1]) > 5, 'it has moved');
  a.score = 95; g.shoal.schools[0] = [1, 2, 3]; at(g, a, g.shoal.x, g.shoal.z); run(g, 0.1);
  assert.equal(g.winner, a);
});
test('a long one slows you, and bots take theirs home', () => {
  const g = towing(MOST), [a, b] = g.ents, fast = (e) => { at(g, e, 0, 0); for (let i = 0; i < 40; i++) move(g, e, 0, -1, false, DT); return Math.hypot(e.vx, e.vz); };
  assert.ok(fast(a) < fast(b) * 0.85);
  assert.deepEqual(shoalOrders(g, a).slice(0, 2), [g.shoal.x, g.shoal.z]);
  const h = createGame({ map: 'quarry', level: 'medium', bots: 5, seats: 6, seed: 2, rules: cleanRules({ mode: 'shoal', cods: 6, goal: 50, tour: 0 }) });
  h.ents[0].bot = true;
  let most = 0; const seen = {};
  for (let i = 0; i < 60 * 400 && !h.winner; i++) { step(h, idle, DT); for (const e of h.events.splice(0)) if (e.type === 'shoal') seen[e.what] = (seen[e.what] ?? 0) + 1; most = Math.max(most, ...Object.values(h.shoal.schools).map((q) => q.length)); }
  assert.ok(h.winner && most >= 4 && seen.cut > 5 && seen.bank > 5, JSON.stringify([seen, most]));
});
