// What goes in the Codern Warfare's guns, the old guns, and what can be thrown, set down or stuck on (arsenal.js and sim.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { LASTS, WIDTH, cloudLook, SIDEARM, holds, ARMS, CHARGE, CODOTOV, FLASH, FRAG, NADES, OWN, PRIMARY, TELLER, byCode, cleanLoadout, cleanParts, fits, fitted, gunWith, hurtAt, isGun, parts, stock } from '../arsenal.js';
import { DEEDS } from '../verbs.js';
import { floorAt } from '../dig.js';
import { groundAt } from '../maps.js';
import { cleanRules } from '../rules.js';
import { MAX_HP, charges, createGame, detonate, fire, heading, punch, spreadOf, step, toss } from '../sim.js';
import { board } from '../tank.js';
import { SHAPES } from '../props.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 };
const at = (g, e, x, z, yaw = 0) => Object.assign(e, { x, z, y: groundAt(g.map, x, z), px: x, pz: z, vx: 0, vy: 0, vz: 0, yaw, nx: undefined });
const box = (lo, more = {}, cods = 3, map = 'flats') => { const g = createGame({ map, bots: cods - 1, seats: cods, seed: 5, rules: cleanRules({ mode: 'solo', cods, tour: 0, kits: 2, ...more }) }); if (map === 'flats') g.map.boxes = []; g.ents.forEach((e, i) => { e.bot = false; e.remote = i > 0; e.shield = 0; at(g, e, i * 6, 10); }); const me = g.ents[0]; me.lo = cleanLoadout(lo); Object.assign(me, stock(me.lo), { w: 15 }); return g; };
const run = (g, s, input = idle) => { const news = []; for (let i = 0; i < s * 60; i++) { step(g, { ...idle, w: g.ents[0].w, ...input }, DT); news.push(...g.events.splice(0)); } return news; };

test('every way to fit out a gun fits in a number, and back, and nothing else gets in', () => {
  assert.equal(ARMS.length, SHAPES.length); assert.equal(ARMS.length, OWN.length);
  for (const [i] of ARMS.entries()) for (let m = 0; m < 128; m++) {
    const ok = cleanParts(i, m) === m, code = i * 128 + m;
    assert.equal(isGun(code), ok);
    if (ok) { assert.ok(byCode(code).i === i && byCode(code).m === m); parts(m).forEach((n, k) => assert.ok(fits(i)[k].includes(n))); }
  }
  assert.ok(!isGun(-1) && !isGun(ARMS.length * 128) && !isGun(0.5) && cleanParts(2, 128) === 0);
  assert.deepEqual(cleanLoadout([24, fitted(1, 2, 2, 3), 9, fitted(1, 1, 1, 2), 9, 8]).slice(0, 6), [24, fitted(1, 2, 2, 3), 9, fitted(1, 1, 1, 2), 9, 8], 'anything goes on a Codsket, too');
  for (const i of [20, 21, 22, 23, 24]) assert.deepEqual(fits(i), fits(2), `${ARMS[i].name} takes what any rifle does`);
  assert.ok(SIDEARM.includes(25) && !holds(25) && cleanLoadout([2, 0, 25, fitted(1, 1, 2, 3), 0, 3])[3] === fitted(0, 1, 2, 3), 'the Codvolver, without a silencer');
  assert.equal(cleanLoadout([2, 3, 9, 1, 0, 3])[1], 3, 'one kept since before there was ammunition to pick');
  for (const i of [20, 21, 22, 23, 24]) assert.ok(PRIMARY.includes(i));
});
test('each kind of ammunition is a trade', () => {
  const [plain, ap, hollow, glow] = [0, 1, 2, 3].map((n) => gunWith(2, fitted(0, 0, 0, n)));
  const shot = (gun) => ({ arm: gun.code });
  assert.ok(punch(shot(ap)) > punch(shot(plain)) * 2 && hurtAt(ap, 10) < hurtAt(plain, 10));
  assert.ok(punch(shot(hollow)) === 0 && hurtAt(hollow, 10) > hurtAt(plain, 10) * 1.15 && hurtAt(hollow, 80) < hurtAt(plain, 80));
  assert.ok(glow.hip < plain.hip * 0.7 && glow.aim === plain.aim && hurtAt(glow, 10) === hurtAt(plain, 10));
  assert.equal(punch(shot(gunWith(9, 0))), 0, 'no pistol goes through a wall');
  assert.ok(punch(shot(gunWith(9, fitted(0, 0, 0, 1)))) > 0, 'but with these');
  assert.ok(Math.abs(punch(shot(gunWith(2, fitted(1, 0, 0, 1)))) / punch(shot(ap)) - 0.5) < 1e-9, 'half as often with a silencer');
  const g = box([2, fitted(0, 0, 0, 3), 9, 0, 0, 3]), plainly = box([2, 0, 9, 0, 0, 3]);
  assert.ok(spreadOf(g.ents[0]) < spreadOf(plainly.ents[0]));
});
test('a slug is one big one: fewer up close, further off', () => {
  const shoot = (m, d) => { const g = box([7, m, 9, 0, 0, 3]), [a, b] = g.ents; at(g, b, 0, 10 - d, Math.PI); a.deep = true; a.cool = 0; fire(g, a, heading(0, -0.004)); const news = [...g.events.splice(0), ...run(g, 0.5)]; return [b.dead ? MAX_HP : MAX_HP - b.hp, news]; };
  const [near, news] = shoot(0, 4), [far] = shoot(0, 32), [egg, one] = shoot(32, 32);
  assert.ok(near > 4 && news.some((e) => e.type === 'scatter'));
  assert.ok(egg > far * 2 && egg < MAX_HP, `${egg} and ${far}`);
  assert.ok(one.some((e) => e.type === 'shot') && !one.some((e) => e.type === 'scatter'));
});
test('the old guns: a Codsket has one ball, and a codonet for the meantime', () => {
  const g = box([24, 0, 9, 0, 0, 3]), [a, b] = g.ents;
  at(g, b, 0, 0, Math.PI);
  a.cool = 0; assert.equal(fire(g, a, heading(0, 0)), 'fire'); run(g, 0.3);
  assert.ok(b.dead && a.cool > 8);
  Object.assign(b, { dead: 0, hp: MAX_HP, off: false, shield: 0 }); at(g, a, 0, 10); at(g, b, 0, 8, Math.PI);
  const news = run(g, 0.3, { slap: true });
  assert.ok(b.dead && news.some((e) => e.type === 'cod' && e.how === 'codonet'));
});
test('a flashbang blinds whoever looks at it, and a bot in the light forgets who it was after', () => {
  const g = box([2, 0, 9, 0, FLASH, 3]), [a, b, c] = g.ents;
  at(g, a, 0, 10, Math.PI); at(g, b, 0, -4, Math.PI); at(g, c, 3, -4, 0);
  toss(g, a, heading(0, 0.15), 11);
  const news = run(g, 1.6, { yaw: Math.PI }), flash = news.find((e) => e.type === 'flash');
  assert.ok(flash && b.dazed > 1.5 && c.dazed < b.dazed * 0.7 && c.dazed > 0, `${b.dazed} ${c.dazed}`);
  assert.ok(b.hp === MAX_HP && !news.some((e) => e.type === 'boom'));
  run(g, 4); assert.ok(!(b.dazed > 0));
  const h = box([2, 0, 9, 0, 0, 3]), bot = h.ents[1]; Object.assign(bot, { bot: true, remote: false, dazed: 2, aim: { id: 0, wait: 0 } }); run(h, 0.2); assert.equal(bot.aim, null);
});
test('a charge sticks to a wall, a cod or something to drive, and goes off when it is told', () => {
  const g = box([2, 0, 9, 0, CHARGE, 3]), [a, b] = g.ents;
  at(g, b, 0, 5, Math.PI);
  toss(g, a, heading(0, 0.05)); let news = run(g, 0.6);
  assert.ok(news.some((e) => e.type === 'stuck' && e.on === b.id) && charges(g, a).length === 1);
  at(g, b, 7, 2, 1); run(g, 0.1); const [m] = charges(g, a);
  assert.ok(Math.hypot(m.x - b.x, m.z - b.z) < 1, 'goes along'); run(g, 5); assert.ok(!b.dead, 'and waits');
  const before = b.hp; news = run(g, DT, { blast: true }); news.push(...run(g, 0.5));
  assert.ok(before === MAX_HP && b.dead && news.some((e) => e.type === 'press') && news.some((e) => e.type === 'cod' && e.how === 'charge' && e.by === a.id));
  assert.equal(detonate(g, a), null, 'nothing left');
  const h = box([2, 0, 9, 0, CHARGE, 3]), me = h.ents[0]; h.map.boxes = [{ x: 0, z: 4, w: 3, d: 0.4, h: 4 }]; h.map.grid = undefined;
  toss(h, me, heading(0, 0.2)); run(h, 1);
  const [on] = charges(h, me); assert.ok(on && on.on === -1, 'stuck to something');
  for (let i = 0; i < 2; i++) { me.tossed = 0; toss(h, me, heading(1.5, 0)); run(h, 1); } assert.equal(charges(h, me).length, 3);
  assert.equal(me.nades, 0);
});
test('a Codotov breaks where it lands and burns the floor, and whoever stays in it', () => {
  const g = box([2, 0, 9, 0, CODOTOV, 3]), [a, b] = g.ents;
  at(g, b, 0, 0, 0); toss(g, a, heading(0, 0.1));
  const news = run(g, 1); assert.ok(news.some((e) => e.type === 'cloud' && e.kind === CODOTOV) && !news.some((e) => e.type === 'boom'));
  const [c] = g.clouds; assert.ok(Math.abs(c.y - floorAt(g.map, c.x, c.z, c.y)) < 0.5);
  const burnt = []; for (let i = 0; i < 180; i++) { if (!b.dead) at(g, b, c.x, c.z); burnt.push(...run(g, DT)); }
  assert.ok(burnt.some((e) => e.type === 'cod' && e.id === b.id && e.how === 'codotov'));
  run(g, 6); assert.equal(g.clouds.length, 0);
});
test('an anti-vehicle mine lets cod by, and nothing with an engine', () => {
  const g = box([2, 0, 9, 0, TELLER, 3], { mode: 'teams', cods: 8 }, 8, 'city'), a = g.ents.find((e) => !e.team), b = g.ents.find((e) => e.team === 1), t = g.tanks[0];
  const other = g.ents.find((e) => e !== b && e.team === 1);
  assert.ok(t && NADES[TELLER].mine);
  for (const q of g.tanks) if (q !== t) q.hp = 0;
  const m = { id: 900, by: a.id, kind: TELLER, x: t.x, y: t.y, z: t.z, yaw: 0, t: -9, hop: 0 };
  t.by = -1; g.mines.push(m); Object.assign(other, { x: t.x + 4, z: t.z, y: t.y, dead: 0 }); m.x = t.x + 4; run(g, 0.3);
  assert.ok(g.mines.includes(m), 'a cod on it, and an empty one near');
  at(g, b, t.x, t.z); Object.assign(b, { y: t.y, dead: 0, off: false }); board(g, b, t); assert.equal(t.by, b.id); m.x = t.x; m.z = t.z; const was = t.hp;
  const news = run(g, 0.3);
  assert.ok(news.some((e) => e.type === 'boom' && e.kind === TELLER) && t.hp < was - 10, `${was} to ${t.hp} ${news.map((e) => e.type)} ${[t.x - m.x, t.z - m.z, t.by, t.tank]}`);
});
test('every way to be codded has a word for it', () => { for (const how of ['teller', 'charge', 'codotov']) assert.ok(DEEDS[how].includes('@')); assert.equal(NADES[FRAG].name, 'Frag roe'); });
test('with the last of one kind of grenade gone, the other is in hand, until the next life', () => {
  const g = box([2, 0, 9, 0, 0, 3]), [me] = g.ents, full = stock(me.lo);
  assert.ok(me.nades === full.nades && me.nades2 === full.nades2);
  const told = [];
  for (let i = 0; i < full.nades; i++) { me.tossed = 0; assert.ok(!me.second); told.push(...run(g, 0.05, { toss: true }).filter((q) => q.type === 'toss').map((q) => q.nade.kind)); }
  assert.ok(me.nades === 0 && me.second === 1);
  me.tossed = 0; told.push(...run(g, 0.05, { toss: true }).filter((q) => q.type === 'toss').map((q) => q.nade.kind));
  assert.deepEqual(told, [...Array(full.nades).fill(0), 3]);
  while (me.nades2 > 0) { me.tossed = 0; run(g, 0.05, { toss: true }); }
  assert.equal(me.second, 1, 'nothing to change to');
});
test('a ball from a Codsket is always the end, from any distance, and slower than any other rifle’s', () => {
  const ball = gunWith(24, 0);
  for (const d of [1, 30, 75, 250]) for (const ammo of [0, 1, 2, 3]) assert.ok(hurtAt(gunWith(24, fitted(1, 2, 0, ammo)), d) >= MAX_HP, `${d} m, ammunition ${ammo}`);
  for (const a of ARMS) if (['rifle', 'dmr', 'sniper'].includes(a.kind) && a.name !== ball.name) assert.ok(a.speed > ball.speed, a.name);
});
test('a cloud keeps its width to the end, and only fades', () => {
  const c = { kind: 3, t: 10 }, end = 10 + LASTS[3];
  assert.deepEqual(cloudLook(c, end - 5), [WIDTH[3], 1]);
  const [wide, left] = cloudLook(c, end - 1);
  assert.ok(wide === WIDTH[3] && left > 0.3 && left < 0.4);
  assert.deepEqual(cloudLook(c, end + 0.1), [0, 0]);
});
