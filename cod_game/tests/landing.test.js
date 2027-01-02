// C-Day: the beach, the three lines, landing craft, shells, what everybody carries, and the vehicles and emplacements only it has.
import './plain.mjs'; // first: these play particular matches
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ABOARD, CLASSES, FIRST, inbound, coming, craft, fleet, stray } from '../landing.js';
import { BEACH, MAPS, groundAt, mapById, placeFor } from '../maps.js';
import { Guest, Host } from '../online.js';
import { cleanRules, kitted, played, settled } from '../rules.js';
import { once, crossOver, pickClass, sees, WAR, WEAPONS, act, clearings, createGame, flood, inClip, placeAt, refill, step, wound } from '../sim.js';
import { MODELS, boardable, board, leave, modelOf, streets, usable } from '../tank.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0 }, rules = (more = {}) => cleanRules({ mode: 'landing', cods: 64, hard: 1, tour: 0, ...more });
const match = (more, over = {}) => createGame({ map: 'codmandy', bots: 63, seats: 64, seed: 5, rules: rules(more), ...over });
/** The same with nobody in it but me, and nothing falling out of the sky. */
const empty = (more) => { const g = match(more, { bots: 0, seats: 1 }); g.shells = 1e6; return g; };
const run = (g, s, input = idle) => { const news = []; for (let i = 0; i < s * 60 && !g.winner; i++) { step(g, input, DT); news.push(...g.events.splice(0)); } return news; };

test('the beach is not one of the arenas to pick, and everywhere that matters on it can be reached', () => {
  assert.ok(!MAPS.includes(BEACH) && mapById('codmandy') === BEACH && placeFor('landing', 'flats') === 'codmandy');
  const way = flood(BEACH, ...BEACH.posts[0]), ok = (x, z) => way[placeAt(BEACH, x, z)] >= 0;
  for (const p of [...BEACH.posts, ...BEACH.spawns, ...BEACH.front.lines.flatMap((l) => l.stands)]) assert.ok(ok(...p), `${p}`);
  for (const l of BEACH.front.lines) for (const [a, b, c, d] of [l.attack, l.defend].filter(Boolean)) {
    const all = clearings(BEACH).filter(([x, z]) => x >= a && x <= c && z >= b && z <= d);
    assert.ok(all.length > 60 && all.every(([x, z]) => ok(x, z)), `room to come back: ${all.length}`);
  }
  for (const x of BEACH.front.craft.lanes) for (const w of [-3.6, 3.6]) assert.ok(ok(x + w, BEACH.front.craft.to + 1), `off the ramp at ${x}`);
  const net = streets(BEACH), near = (x, z) => net.nodes.map(([a, b], k) => [Math.hypot(a - x, b - z), k]).filter(([, k]) => net.links[k].length).sort((p, q) => p[0] - q[0])[0][1];
  const seen = new Set([near(-34, -60)]);
  for (const k of seen) for (const [o] of net.links[k]) seen.add(o);
  for (const p of BEACH.posts) assert.ok(seen.has(near(...p)), `a tank can get near ${p}`);
});

test('more attack than defend, and they start at sea, each in a seat of their own, until the ramp drops', () => {
  const g = match(), [red, blue] = [0, 1].map((t) => g.ents.filter((e) => e.team === t));
  assert.ok(red.length === 40 && blue.length === 24, `${red.length} ${blue.length}`);
  assert.ok(red.every((e) => e.boat > 0) && blue.every((e) => !e.boat && e.z > 20));
  assert.equal(new Set(red.map((e) => e.boat)).size, 40);
  run(g, FIRST - 10);
  assert.ok(red.every((e) => e.boat && !e.dead && e.z < -80), 'on their way, and safe');
  assert.ok(fleet(g).length >= 7);
  run(g, 10.5);
  assert.ok(red.every((e) => !e.boat), 'out');
  const c = craft(g, 0, 0, FIRST + 0.2);
  assert.ok(c.ramp === 1 && Math.abs(c.z - BEACH.front.craft.to) < 0.1 && !craft(g, 0, 0, FIRST + 25));
  assert.ok(ABOARD * BEACH.front.craft.lanes.length >= 40, 'one wave holds them all');
});

test('both places have to be taken to move on. What has been taken stays taken, and after three lines the attack has won', () => {
  const g = empty(), me = g.ents[0], hold = (i, s) => { const p = g.sectors[i], news = []; for (let k = 0; k < s * 60 && !g.winner; k++) { Object.assign(me, { boat: 0, dead: 0, hp: 5, x: p.x, y: p.y, z: p.z, vx: 0, vz: 0 }); step(g, idle, DT); news.push(...g.events.splice(0)); } return news; };
  me.team = 0;
  hold(2, 85);
  assert.equal(g.sectors[2].own, 1, 'the next line can’t be taken yet');
  hold(0, 81);
  assert.ok(g.sectors[0].own === 0 && g.line === 0);
  me.team = 1; hold(0, 81); me.team = 0;
  assert.equal(g.sectors[0].own, 0, 'nobody gets it back');
  const had = g.teams[0], news = hold(1, 81);
  assert.ok(g.line === 1 && g.teams[0] > had && news.some((e) => e.type === 'line' && e.what === 'on'));
  assert.ok(g.tanks.some((t) => t.side === 0 && usable(t) && t.z > -30), 'their tanks are waiting further up');
  for (const i of [2, 3]) hold(i, 81);
  assert.equal(g.line, 2);
  for (const i of [4, 5]) hold(i, 81);
  assert.ok(g.winner && g.won === 0);
});

test('each attacker who dies costs a ticket, defenders cost nothing, and with none left or no time the landing has failed', () => {
  const g = match(), [red, blue] = [0, 1].map((t) => g.ents.find((e) => e.team === t)), had = g.teams[0];
  red.shield = blue.shield = 0;
  wound(g, blue, red.id, 9, 0); assert.equal(g.teams[0], had);
  wound(g, red, blue.id, 9, 0); assert.equal(g.teams[0], had - 1);
  g.teams[0] = 0; run(g, 0.1);
  assert.equal(g.won, 1);
  const late = match({ time: 3 }); late.t = 179.99; run(late, 0.1);
  assert.equal(late.won, 1);
});

test('shells fall where the fighting is, never three a second, and are nobody’s doing', () => {
  const g = match();
  for (let i = 0; i < 300; i++) { const s = stray(g, i), [a, b, c, d] = BEACH.front.lines[0].shelled; assert.ok(s.x >= a && s.x <= c && s.z >= b && s.z <= d && stray(g, i + 1).t - s.t > 0.4, `${i}`); }
  const h = empty(), me = h.ents[0], s = stray(h, 3);
  me.team = 0; h.shells = 3; h.t = s.t - 0.5;
  assert.ok(coming(h, 1).some((q) => q.n === 3));
  let news = [];
  for (let i = 0; i < 60; i++) { if (!me.dead) Object.assign(me, { boat: 0, shield: 0, x: s.x, y: groundAt(h.map, s.x, s.z), z: s.z }); step(h, idle, DT); news.push(...h.events.splice(0)); }
  assert.ok(news.some((e) => e.type === 'boom' && e.huge) && news.some((e) => e.type === 'cod' && e.id === 0 && e.by === 0 && e.how === 'salvo') && me.score === 0);
});

test('each side has its own guns, and you choose what to come back as', () => {
  const g = match(), me = g.ents[0];
  for (const team of [0, 1]) CLASSES.forEach((k, i) => {
    Object.assign(me, { team, kind: i, dead: 0.01, boat: 0 }); step(g, idle, DT);
    const has = WEAPONS.map((w, n) => n).filter((n) => n && me[WEAPONS[n].special] > 0);
    assert.deepEqual(has.sort(), (team ? k.other : k.guns).map(([w]) => w).sort());
    assert.ok(me.w === (team ? k.other : k.guns)[0][0] && me.nades === k.nades && me.gun === false);
  });
  assert.ok(played(rules({ arms: 1, guns: 'pickups', copter: 1 })).guns === 'all' && !played(rules()).copter);
  for (const w of Object.keys(WAR)) assert.ok(!((cleanRules().arms >> w) & 1), 'they are in no other match unless somebody puts them there');
});

test('the guns of 1944: how fast, how many before they are empty, and what a hit does in Hard Cod', () => {
  for (const [w, q] of Object.entries(WAR).map(([k, v]) => [+k, v])) {
    const g = empty(), me = g.ents[0];
    Object.assign(me, { boat: 0, x: 0, z: 55, y: 10, w, [q.how]: q.clip * 3, cool: 0, shield: 0 });
    let shots = 0, t = 0;
    const news = [];
    while (t < 20 && !news.some((e) => e.type === 'reload')) { step(g, { ...idle, yaw: 0, w, fire: !once(me) || me.cool < 0.05 }, DT); t += DT; for (const e of g.events.splice(0)) { news.push(e); if (e.type === 'shot') { shots++; assert.ok(e.shot[q.how]); } } }
    assert.equal(shots, q.clip, q.how);
    assert.ok(Math.abs(t - (q.clip - 1) * q.every) < q.clip * DT + 0.05, `${q.how}: ${t}`);
    assert.ok(me.cool > 2 && inClip(me) === q.clip);
    run(g, q.load + 0.1, { ...idle, w });
    run(g, 0.02, { ...idle, w }); run(g, 0.02, { ...idle, w, fire: true });
    run(g, q.every + 0.05, { ...idle, w });
    assert.ok(refill(g, me) && me[q.how] === q.clip, 'loading early throws away what was left in it');
    const hits = Math.ceil(5 / (q.hurt(20) * 2.5));
    assert.equal(hits, { garand: 2, tommy: 4, karbine: 1, mp: 3 }[q.how], q.how);
  }
});

test('emplacements stay put, half-tracks are quick, and bots only take what is their own side’s', () => {
  const g = empty(), me = g.ents[0], get = (k) => g.tanks.find((t) => t.kind === k && usable(t)), to = (t) => Object.assign(me, { boat: 0, x: t.x + 0.6, y: t.y, z: t.z + 1.5, dead: 0, shield: 0 });
  me.team = 1;
  const nest = get('nest'), at = [nest.x, nest.z];
  to(nest); assert.equal(boardable(g, me), nest);
  board(g, me, nest);
  run(g, 0.5);
  const shots = run(g, 1, { ...idle, z: 1, fire: true }).filter((e) => e.type === 'shot').length;
  assert.ok(me.ride && shots > 17 && shots < 22, `${shots} a second`);
  assert.ok(nest.x === at[0] && nest.z === at[1] && Math.hypot(me.x - nest.x, me.z - nest.z) < 1.2 && Math.abs(me.y - nest.y) < 0.1, 'behind it, on the ground');
  leave(g, me); assert.ok(!me.ride && nest.gun === -1);
  const gun = get('gun'); to(gun); board(g, me, gun);
  const fired = run(g, 1, { ...idle, z: 1, fire: true });
  assert.ok(fired.some((e) => e.type === 'shot' && e.shot.tank) && Math.hypot(gun.x - gun.home[0], gun.z - gun.home[1]) < 1e-6);
  leave(g, me);
  const track = g.tanks.find((t) => t.kind === 'track' && t.side === 0); Object.assign(track, { wait: 0, first: false, x: 0, z: 56, y: 10, hull: 0 }); to(track); board(g, me, track);
  assert.equal(me.tank, track.i + 1);
  assert.ok(!run(g, 0.5, { ...idle, fire: true }).some((e) => e.type === 'shot'), 'whoever drives it has no gun');
  assert.ok(MODELS.track.fast > MODELS.tank.fast && modelOf({}) === MODELS.tank);
  leave(g, me);
  me.bot = true; assert.equal(track.side, 0); to(track); assert.equal(boardable(g, me), null); me.bot = false; assert.equal(boardable(g, me), track);
});

test('online, a guest rides ashore on the host’s clock, hears of the lines and is told what stands where', () => {
  const air = [], host = new Host({ name: 'Host', bots: true, seed: 3, map: 'codmandy', rules: rules() });
  const end = (to) => { const h = []; return { send: (m) => air.push([to, JSON.parse(JSON.stringify(m))]), onMessage: (f) => h.push(f), onClose() {}, close() {}, h }; };
  const ends = [end(1), end(0)], pass = () => { for (const [i, m] of air.splice(0)) for (const f of ends[i].h) f(m); };
  host.accept(ends[0]);
  const guest = new Guest(ends[1], 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
  pass(); pass(); host.start('medium', true, 'codmandy', rules()); pass();
  const both = (s) => { const all = []; for (let i = 0; i < s * 60; i++) { host.step(idle, DT); pass(); all.push(...(guest.step({ ...idle, yaw: 3 }, DT) ?? [])); pass(); } return all; };
  both(4);
  const mine = guest.g.ents[guest.seat], theirs = host.g.ents[guest.seat];
  assert.equal(mine.team, theirs.team);
  if (!mine.team) assert.ok(mine.boat && mine.boat === theirs.boat && Math.hypot(mine.x - theirs.x, mine.z - theirs.z) < 1.5, `${mine.z} ${theirs.z}`);
  assert.ok(guest.g.sown === host.g.sown && guest.g.line === 0);
  host.g.sectors[0].own = host.g.sectors[1].own = 0;
  const news = both(1.5);
  assert.ok(news.some((e) => e.type === 'line' && e.what === 'on') && guest.g.line === 1 && guest.g.sectors[0].own === 0);
  guest.link.send({ k: 'kit', s: 2 }); pass(); assert.equal(theirs.kind, 2);
  for (const s of [9, -1, 'x', null, 1.5]) guest.link.send({ k: 'kit', s });
  pass(); assert.equal(theirs.kind, 2, 'there is no such class');
  both(4);
  for (const t of host.g.tanks.filter((q) => usable(q) && q.by < 0)) assert.ok(Math.hypot(t.x - guest.g.tanks[t.i].x, t.z - guest.g.tanks[t.i].z) < 1.5, t.kind);
});

test('a whole match of bots ends, with some of everything in it', () => {
  const g = match({}, { bots: 64, seed: 2 }); g.ents[0].bot = true;
  const how = new Set(), news = [];
  for (let i = 0; i < 60 * 60 * 14 && !g.winner; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) { if (e.type === 'cod') how.add(e.how); if (e.type === 'sector' && e.what === 'take') news.push(e.s); } }
  assert.ok(g.winner, `line ${g.line}, ${g.teams[0]} left`);
  assert.ok(news.length >= 1);
  for (const k of ['garand', 'tommy', 'karbine', 'mp', 'mg', 'salvo', 'tank']) assert.ok(how.has(k), k);
});

test('the loadouts of 1944 can be had in other modes, and mean nothing where the weapons are fixed', () => {
  for (const [mode, on] of [['solo', 1], ['teams', 1], ['flag', 1], ['sectors', 1], ['bomb', 1], ['party', 0], ['dinner', 0], ['school', 0], ['zombies', 0]]) {
    const r = cleanRules({ mode, kits: 1 });
    assert.ok(kitted(r) === !!on && played(r).kits === on && settled(r, 'kits') === (!on && mode !== 'zombies'), mode); // where there may be the other kind (six.test.js)
    if (!on) assert.deepEqual(played(r), played(cleanRules({ mode })), mode);
  }
  assert.ok(!kitted(cleanRules({ kits: 1, hard: 2 })) && played(cleanRules({ kits: 1, hard: 2 })).arms === 1024, 'nor at Codterloo');
  for (const mode of ['solo', 'teams', 'flag', 'sectors', 'bomb']) for (const hard of [0, 1]) {
    const g = createGame({ map: 'harbour', bots: 11, seed: 6, rules: cleanRules({ mode, hard, kits: 1, cods: 12, tour: 0, goal: 15 }) }), how = new Set();
    g.ents[0].bot = true;
    const has = (e) => WEAPONS.map((_, n) => n).filter((n) => n && e[WEAPONS[n].special] > 0);
    assert.ok(g.ents.every((e) => has(e).length && e.gun === false && !has(e).includes(9)), mode);
    assert.ok(g.ents.some((e) => e.garand || e.tommy) && g.ents.some((e) => e.karbine || e.mp), 'both sides’ guns are there');
    for (let i = 0; i < 60 * 45 && !g.winner; i++) { step(g, idle, DT); for (const e of g.events.splice(0)) if (e.type === 'cod') how.add(e.how); }
    assert.ok(how.size >= 2 && [...how].every((h) => ['garand', 'tommy', 'karbine', 'mp', 'rocket', 'lob', 'snipe', 'nade', 'slap', 'keg', 'copter', 'salvo'].includes(h)), `${mode}: ${[...how]}`);
  }
});
test('a class counts from the next life, or at once before the match begins', () => {
  const g = createGame({ map: 'harbour', bots: 3, tour: true, seed: 6, rules: cleanRules({ mode: 'bomb', kits: 1, cods: 4 }) }), me = g.ents[0];
  assert.ok(me.garand || me.karbine);
  assert.ok(pickClass(g, me, 3) && me.rounds > 0 && !me.garand && !me.karbine && me.w === 8);
  g.t = g.head + 1;
  assert.ok(pickClass(g, me, 1) && me.rounds > 0 && !me.tommy && !me.mp, 'not in the middle of one');
  assert.ok(!pickClass(g, me, 4) && !pickClass(createGame({ map: 'flats' }), me, 1));
});
test('the fallen drop ammunition, which fills up whatever somebody carries, in whole clips', () => {
  const g = empty(), me = g.ents[0], put = () => { g.drops = [{ id: 9, kind: 'ammo', n: 1, x: me.x, y: me.y, z: me.z, t: g.t }]; step(g, idle, DT); const got = !g.drops.length; g.drops = []; return got; };
  Object.assign(me, { team: 0, kind: 0, boat: 0, x: 0, z: 55, y: 10, garand: 13, nades: 0 });
  assert.ok(put() && me.garand === 45 && me.nades === 1 && inClip(me) === 5, 'what is in the gun stays as it was');
  assert.ok(put() && me.garand === 69 && me.nades === 2, `${me.garand}`);
  assert.ok(!put(), 'they have no use for more');
  Object.assign(me, { garand: 0 });
  assert.ok(put() && me.garand === 32, 'and with none left at all');
  const h = match(), foe = h.ents.find((e) => e.team === 1);
  foe.shield = 0; wound(h, foe, h.ents.find((e) => !e.team).id, 9, 0);
  assert.ok(h.drops.length === 1 && h.drops[0].kind === 'ammo');
  const p = createGame({ map: 'flats', bots: 1 }); p.ents[1].shield = 0; wound(p, p.ents[1], 0, 9, 0);
  assert.equal(p.drops.length, 0, 'only where there are classes');
});
test('you can choose to attack or defend: a bot changes places with you, and it is too late once you are in the fight', () => {
  const g = match(), me = g.ents[0], count = () => [0, 1].map((t) => g.ents.filter((e) => e.team === t).length), had = count();
  assert.equal(me.team, 0);
  assert.equal(crossOver(g, me, 1).length, 2);
  assert.ok(me.team === 1 && !me.boat && me.z > 20 && me.karbine && `${count()}` === `${had}`);
  crossOver(g, me, 0);
  assert.ok(me.team === 0 && me.boat && me.garand);
  run(g, FIRST + 8);
  if (!me.dead) { me.came = 0; assert.equal(crossOver(g, me, 1), null); }
  me.dead = 3;
  assert.ok(crossOver(g, me, 1) && me.team === 1 && me.dead && `${count()}` === `${had}`);
  assert.equal(crossOver(g, me, 2), null);
});
test('whoever joins is in a landing craft, before it begins and in the middle of it, and nobody is left in the water', () => {
  for (const wait of [2, 9.9, 60]) {
    const host = new Host({ name: 'Host', bots: true, seed: 3, tour: true, map: 'codmandy', rules: rules({ tour: 1 }) }), air = [], end = (to) => { const h = []; return { send: (m) => air.push([to, JSON.parse(JSON.stringify(m))]), onMessage: (f) => h.push(f), onClose() {}, close() {}, h }; };
    const ends = [end(1), end(0)], pass = () => { for (const [i, m] of air.splice(0)) for (const f of ends[i].h) f(m); };
    host.start('medium', true, 'codmandy', rules({ tour: 1 }));
    for (let i = 0; i < wait * 60; i++) host.step(idle, DT);
    host.accept(ends[0]);
    const guest = new Guest(ends[1], 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
    let aboard = 0, landed = null;
    for (let i = 0; i < 60 * 30 && !landed; i++) { host.step(idle, DT); pass(); if (!guest.g) continue; guest.step({ ...idle, yaw: 3 }, DT); pass(); const me = guest.g.ents[guest.seat]; if (me.team || me.dead) continue; if (me.boat) { aboard++; assert.ok(me.z < -66); } else if (aboard) landed = me; }
    const me = guest.g.ents[guest.seat];
    if (!me.team) assert.ok(aboard > 60 && landed && landed.z > -72 && landed.z < -60, `after ${wait}: ${aboard} ${landed?.z}`);
  }
});
test('the guns on the bluffs can see the beach, tank traps leave the tanks a way through, and nobody who holds the bluffs runs down to the sand', () => {
  const g = match();
  for (const t of g.tanks.filter((q) => q.kind === 'nest' && usable(q))) {
    let n = 0, all = 0;
    for (let x = -54; x <= 54; x += 4) for (let z = -66; z <= -24; z += 4) if (Math.abs(x - t.x) < 45) { all++; n += sees(g.map, { x: t.x, y: t.y, z: t.z + 1.05 }, { x, y: groundAt(BEACH, x, z), z }); }
    assert.ok(n / all > 0.5, `${t.x}: ${n / all}`);
  }
  assert.ok(BEACH.boxes.filter((b) => b.trap).length > 30);
  let low = 0, seen = 0;
  for (let i = 0; i < 60 * 95 && !g.line; i++) { step(g, idle, DT); g.events.length = 0; if (i % 60 === 0) for (const e of g.ents) if (e.team && !e.dead) { seen++; low += e.z < 0; } }
  assert.ok(low / seen < 0.02, `${low} of ${seen}`);
});
test('the look round before C-Day works from either side, with the craft still far out at sea', async () => {
  const { tourOf } = await import('../tour.js');
  const g = match({ cods: 32, tour: 1 });
  for (const team of [0, 1]) {
    const me = g.ents.find((e) => !e.off && e.team === team), list = tourOf(g, me, 'Codmandy Beach', 'C-Day');
    assert.ok(list.length > 1);
    for (const s of list) assert.ok([...s.at, s.a, s.far, s.high].every(Number.isFinite), s.say);
  }
});

test('until the beach has fallen, the attackers’ vehicles come in craft of their own', async () => {
  const { barges, lands } = await import('../landing.js');
  const g = match({ cods: 32 }), theirs = g.tanks.filter((t) => t.side === 0 && ['tank', 'track'].includes(t.kind));
  assert.ok(theirs.length === 4 && theirs.every((t) => !usable(t)), 'none on the sand to begin with');
  assert.ok(barges(g).length === 4 && barges(g).every((b) => b.tank >= 0 && b.z < -150));
  run(g, FIRST + 1);
  assert.ok(theirs.every((t) => !usable(t)));
  run(g, 3);
  for (const t of theirs) assert.equal(usable(t), t.kind === 'tank', t.kind);
  assert.ok(barges(g).some((b) => b.tank === -1 && b.ramp > 0.9), 'and its craft is still there, empty');
  run(g, lands(theirs.find((t) => t.kind === 'track')) - g.t + 0.2);
  assert.ok(theirs.filter((t) => t.kind === 'track').every(usable));
  const [t] = theirs; Object.assign(t, { hp: 0, wait: 40, by: -1, gun: -1 }); g.line = 0;
  run(g, 20); assert.ok(!barges(g).some((b) => b.tank === t.i)); run(g, 8); assert.ok(barges(g).some((b) => b.tank === t.i), 'one that was lost is on its way again');
});
test('in Hard Cod a machine gun’s belt runs out and has to be changed, and an anti-tank gun is slow to load', async () => {
  const { BELTS, beltLeft } = await import('../sim.js'), { loadOf } = await import('../tank.js');
  for (const hard of [1, 0]) {
    const g = empty({ hard }), me = g.ents[0], nest = g.tanks.find((t) => t.kind === 'nest' && usable(t)), shots = (s) => run(g, s, { ...idle, fire: true }).filter((e) => e.type === 'shot').length;
    Object.assign(me, { team: 1, boat: 0, x: nest.x, y: nest.y, z: nest.z + 1.2 }); board(g, me, nest);
    const [most, wait] = BELTS.nest, first = shots(most / 20 + 1);
    if (!hard) { assert.ok(first > most); continue; }
    assert.equal(first, most); assert.equal(beltLeft(g, nest), 0);
    assert.equal(shots(wait - 1.5), 0); assert.ok(shots(1.5) > 5);
    run(g, wait + 0.5); assert.equal(beltLeft(g, nest), most, 'left alone, it is full again');
    assert.ok(loadOf(g, { kind: 'gun' }) > 7 && loadOf(g, { kind: 'tank' }) < 3);
  }
});
test('the ships break the bunkers and hurt whoever is out there, but not the guns nor those who have just come', () => {
  const g = match({ cods: 32 }), guns = g.tanks.filter((t) => ['nest', 'gun'].includes(t.kind) && t.hp > 0), before = g.map.digs.length, all = g.ents.filter((e) => e.team === 1 && !e.off);
  const news = run(g, FIRST - 9.6);
  assert.ok(g.map.digs.length > before + 15 && g.map.walls.filter(Boolean).length > 6);
  assert.ok(guns.every((t) => t.hp === modelOf(t).tough && Math.abs(t.y - groundAt(BEACH, t.x, t.z)) < 0.2), 'and they still stand');
  assert.equal(news.filter((e) => e.type === 'cod' && all.some((o) => o.id === e.id)).length, 0);
  const h = empty(), me = h.ents[0]; let hurt = 0;
  me.team = 1; me.boat = 0;
  for (let i = 0; i < 60 * 30; i++) { if (me.dead) { hurt = 1; break; } const next = inbound(h)[0]; if (next) Object.assign(me, { x: next.x, z: next.z + 0.8, y: next.y, shield: 0 }); step(h, idle, DT); hurt ||= +(me.hp < 6); }
  assert.ok(hurt, 'further forward it is another matter');
});
test('what goes off in the sea leaves no hole in it', async () => {
  const { dig } = await import('../dig.js');
  const g = empty(), at = (z) => g.map.height(3, z), sea = at(-90), sand = at(-64);
  dig(g.map, 3, 0.3, -90, 1.5); dig(g.map, 3, sand + 0.2, -64, 1.5);
  assert.ok(at(-90) === sea && at(-64) < sand - 0.3);
});

test('every assault has a way to everywhere that matters, roads for its vehicles, and words for both sides', async () => {
  const { ASSAULTS } = await import('../maps.js'), { hides } = await import('../storm.js'), { LISTS } = await import('../lists.js');
  for (const map of ASSAULTS) {
    const { lines, kit, words } = map.front, way = flood(map, ...map.posts[0]), ok = (x, z) => way[placeAt(map, x, z)] >= 0;
    assert.ok(!MAPS.includes(map) && mapById(map.id) === map && placeFor('landing', map.id) === map.id);
    assert.ok(Object.values(LISTS).some((l) => l.of[0][1][0] === map.id), 'it can be picked');
    for (const p of [...map.posts, ...map.spawns, ...lines.flatMap((l) => l.stands)]) assert.ok(ok(...p), `${map.id}: ${p}`);
    for (const l of lines) for (const [a, b, c, d] of [...(Array.isArray(l.attack?.[0]) ? l.attack : [l.attack]), l.defend].filter(Boolean)) { const all = clearings(map).filter(([x, z]) => x >= a && x <= c && z >= b && z <= d); assert.ok(all.length > 60 && all.every((p) => ok(...p)), `${map.id}: room to come back`); }
    assert.ok(hides(map).length > 20 && words.say.length === 2 && words.on.every((w) => w.length === lines.length));
    const net = streets(map), at = (x, z) => net.nodes.findIndex(([a, b]) => Math.abs(a - x) < 1 && Math.abs(b - z) < 1), seen = new Set(), go = [at(34, 0)];
    while (go.length) { const n = go.pop(); if (!seen.has(n)) { seen.add(n); go.push(...net.links[n].map(([o]) => o)); } }
    for (const [, , ...homes] of kit.filter(([k]) => MODELS[k].fast)) for (const h of homes.filter(Boolean)) assert.ok([...seen].some((n) => Math.hypot(net.nodes[n][0] - h[0], net.nodes[n][1] - h[1]) < 13), `${map.id}: ${h}`);
  }
});
test('the Bilge: over land, with the guns changed round, and nobody moves until the shelling is over', () => {
  const g = createGame({ map: 'codennes', bots: 31, seats: 32, seed: 4, rules: rules({ cods: 32 }) }), bots = (t) => g.ents.filter((e) => e.bot && !e.off && e.team === t);
  assert.ok(g.ents.every((e) => !e.boat) && bots(0).every((e) => e.z < -78));
  assert.ok(bots(0).some((e) => inClip({ ...e, w: 14 }) > 0 || inClip({ ...e, w: 13 }) > 0) && bots(1).some((e) => inClip({ ...e, w: 11 }) > 0), 'the attackers have what defends the beach');
  const from = bots(0).map((e) => e.z); run(g, 12);
  assert.ok(bots(0).every((e, i) => Math.abs(e.z - from[i]) < 3));
  run(g, 30); assert.ok(bots(0).some((e) => !e.dead && e.z > -60));
  assert.ok(g.map.digs.length > 6);
});

test('the Night Drop: down by parachute, slowly and where you steer, and the guns fire if the clock runs out', async () => {
  const { upNext } = await import('../lists.js'), next = upNext('drop');
  assert.ok(next.map === 'morue' && next.rules.dark === 1 && next.rules.time > 0, 'at night, and against the clock');
  const drop = (more, over) => createGame({ map: 'morue', bots: 31, seats: 32, seed: 4, rules: rules({ cods: 32, dark: 1, time: 10, ...more }), ...over });
  const g = drop({}, { bots: 0, seats: 1 }), me = g.ents[0], high = () => me.y - groundAt(g.map, me.x, me.z);
  assert.ok(!me.team && me.chute === 1 && high() > 30 && !me.grounded);
  const [x, y] = [me.x, me.y];
  run(g, 2, { ...idle, x: 1, yaw: Math.PI });
  assert.ok(y - me.y > 9 && y - me.y < 13 && Math.abs(me.x - x) > 5);
  run(g, 12); assert.ok(me.grounded && !me.chute && me.hp === 5, 'and nobody is hurt by it');
  const all = drop(); assert.ok(all.ents.every((e) => e.off || !!e.chute === !e.team));
  assert.equal(run(all, 20).filter((e) => e.type === 'boom' && e.huge).length, 0, 'nobody shells the place');
  all.t = 10 * 60 - 0.5; run(all, 1); assert.ok(all.winner && all.won === 1);
});
test('online, a guest comes down by parachute too, and the host sees it land', () => {
  const air = [], host = new Host({ name: 'Host', bots: true, seed: 3, map: 'morue', rules: rules({ dark: 1 }) });
  const end = (to) => { const h = []; return { send: (m) => air.push([to, JSON.parse(JSON.stringify(m))]), onMessage: (f) => h.push(f), onClose() {}, close() {}, h }; };
  const ends = [end(1), end(0)], pass = () => { for (const [i, m] of air.splice(0)) for (const f of ends[i].h) f(m); };
  host.accept(ends[0]);
  const guest = new Guest(ends[1], 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {}, plan() {} });
  pass(); pass(); host.start('medium', true, 'morue', rules({ dark: 1 })); pass();
  const both = (s) => { for (let i = 0; i < s * 60; i++) { host.step(idle, DT); pass(); guest.step(idle, DT); pass(); } };
  both(1);
  const me = guest.g.ents[guest.seat], there = host.g.ents[guest.seat];
  if (me.team) { guest.link.send({ k: 'side', s: 0 }); pass(); both(0.5); }
  assert.ok(!me.team && me.chute === 1 && me.y > 20 && Math.abs(there.y - me.y) < 4, `${me.y} ${there.y}`);
  both(14);
  assert.ok(me.dead || (!me.chute && me.grounded && !there.chute));
});
test('bots can walk to every gun that the defenders have, in every assault', async () => {
  const { ASSAULTS, groundAt: low } = await import('../maps.js'), { flood, placeAt } = await import('../sim.js'), { ownMap } = await import('../dig.js');
  for (const one of ASSAULTS) {
    const map = ownMap(one);
    for (const [kind, side, ...homes] of map.front.kit) homes.forEach((h, l) => {
      if (!h || side !== 1) return;
      const [x0, z0, x1, z1] = [map.front.lines[l].defend].flat(2), way = flood(map, h[0], h[1], low(map, h[0], h[1]));
      let from = 0;
      for (let i = 0; i < 40; i++) { const x = x0 + (x1 - x0) * ((i * 0.37) % 1), z = z0 + (z1 - z0) * ((i * 0.61) % 1); if (way[placeAt(map, x, z, low(map, x, z))] > 0) from++; }
      assert.ok(from > 15, `${one.id}: ${kind} at ${h[0]}, ${h[1]} can be reached from ${from} places in 40`);
    });
  }
});
test('whoever is aboard is told when the ramp drops, and it does', async () => {
  const { ashore } = await import('../landing.js');
  const g = createGame({ map: 'codmandy', rules: { mode: 'landing', cods: 32, tour: 0 } }), e = g.ents.find((q) => q.boat), left = ashore(g, e.boat), from = g.t;
  assert.ok(left > 5);
  while (e.boat) { step(g, { x: 0, z: 0, yaw: 0, pitch: 0 }, 1 / 60); assert.ok(g.t - from < left + 1); }
  assert.ok(Math.abs(g.t - from - left) < 0.1);
});
