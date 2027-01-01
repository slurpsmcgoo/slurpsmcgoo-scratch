import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STAY, TOUGH, copterAt, room, sway, volley } from '../copter.js';
import { MAPS } from '../maps.js';
import { Guest, Host } from '../online.js';
import { cleanRules } from '../rules.js';
import { MAX_HP, SLUGS, call, copterNow, LEVELS, copterOf, createGame as make, gunning, hidden, step, wound } from '../sim.js';
/** With both everywhere, unless a test says otherwise: by themselves they are only on big arenas. */
const createGame = (o = {}) => make({ ...o, rules: { copter: 1, salvo: 1, ...o.rules } });

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const quiet = (g) => { for (const e of g.ents) if (e.bot) Object.assign(e, { think: 9, aim: null, field: null }); };
const codded = (g, id) => Object.assign(g.ents[id], { slump: (g.ents[id].slump ?? 0) + 1, dead: 0.01 });

test('whoever keeps being codded gets a copter, and nobody else', () => {
  const g = createGame({ rules: { cods: 2 } }), given = [];
  const go = () => { quiet(g); step(g, idle, DT); given.push(...g.events.splice(0).filter((e) => e.type === 'copter')); };
  for (let i = 0; i < 3; i++) { codded(g, 0); go(); }
  assert.equal(given.length, 0);
  codded(g, 0); go();
  assert.deepEqual([given[0].what, given[0].id, g.ents[0].copter, g.ents[0].slump], ['give', 0, true, 0]);
  for (let i = 0; i < 9; i++) { codded(g, 0); go(); }
  assert.equal(given.length, 1, 'one at a time');
  for (const [map, rules] of [['flats', { copter: 0 }], ['market', {}], ['flats', { mode: 'party' }]]) {
    const h = createGame({ map, rules: { cods: 2, ...rules } });
    for (let i = 0; i < 9; i++) { codded(h, 0); quiet(h); step(h, idle, DT); }
    assert.ok(!h.ents[0].copter, `${map} ${JSON.stringify(rules)}`);
  }
});
test('it comes, fires at enemies only, spares whoever is under cover, and goes home', () => {
  const run = (setup) => {
    const g = createGame({ seed: 5, map: 'flats', rules: { cods: 3, mode: 'teams', goal: 50, respawn: 1 } }), hurt = {};
    g.ents.forEach((e, i) => { e.team = +(i === 1); e.copter = i === 0; });
    setup(g);
    let shots = 0, gone = 0, first = 0;
    for (let t = 0; t < STAY + 2; t += DT) {
      quiet(g);
      g.ents.forEach((e) => { e.shield = 0; });
      step(g, { ...idle, call: t === 0 }, DT);
      setup(g);
      for (const e of g.events.splice(0)) { if (e.type === 'cannon') { shots++; first ||= t; } if (e.type === 'cod') hurt[e.id] = (hurt[e.id] ?? 0) + 1; if (e.what === 'gone') gone = t; }
    }
    return { shots, gone, first, hurt, g };
  };
  const still = run((g) => { Object.assign(g.ents[1], { x: -12, z: 0, y: 0 }); Object.assign(g.ents[2], { x: -9, z: 0, y: 0 }); });
  assert.ok(still.shots > 40 && still.shots < 160 && still.first > 1.5, `${still.shots}`);
  assert.ok(still.hurt[1] >= 1 && !still.hurt[0] && !still.hurt[2], JSON.stringify(still.hurt));
  assert.ok(Math.abs(still.gone - STAY) < 0.1 && !still.g.copters[0] && !still.g.ents[0].copter);
  const under = run((g) => { g.map.boxes = [{ of: 0, x: -12, z: 0, w: 9, d: 9, h: 3, under: 2.6 }]; g.map.cells = null; Object.assign(g.ents[1], { x: -12, z: 0, y: 0 }); });
  assert.ok(!under.hurt[1], 'a roof keeps you safe');
});
test('it can be shot down, but not by its own side, and others may fly at the same time', () => {
  const g = createGame({ rules: { cods: 3, mode: 'teams' } }), [a, b, c] = g.ents;
  Object.assign(a, { team: 0, copter: true }); Object.assign(b, { team: 1, copter: true }); Object.assign(c, { team: 0 });
  assert.equal(call(g, a), 'call');
  assert.equal(call(g, a), 'call', 'its gun, and not another one');
  call(g, a);
  g.t += 6;
  const shoot = (by) => { const at = copterNow(g); g.shots.push({ id: 1e6 + g.t, ago: 0, by, x: at.x, y: at.y - 0.5, z: at.z, vx: 0, vy: 30, vz: 0, life: 1, spin: 0 }); g.ents.forEach((e) => { e.shield = 9; }); quiet(g); step(g, idle, DT); };
  for (let i = 0; i < TOUGH; i++) shoot(2);
  assert.equal(g.copters[0].hp, TOUGH);
  g.events.length = 0;
  for (let i = 0; i < TOUGH; i++) shoot(1);
  assert.equal(g.copters.length, 0);
  assert.ok(g.events.some((e) => e.what === 'down' && e.by === 1 && e.id === 0));
});
test('it clears everything on every arena, all the way round', () => {
  for (const m of MAPS.filter((q) => !q.inside)) for (let t = 2.6; t < STAY - 2.6; t += 0.1) {
    const p = copterAt(m, t, 1);
    assert.ok(Math.hypot(p.x, p.z) < m.size && !m.boxes.some((b) => !b.rock && b.h > p.y - 1.7 && Math.abs(b.x - p.x) < b.w + 2 && Math.abs(b.z - p.z) < b.d + 2), `${m.name} at ${t.toFixed(1)}: ${room(m).up}`);
  }
});
test('online, a guest gets one, calls it, and sees it where the host has it', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => ({ msg: [] }));
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].msg.push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} }), seen = [];
  const pass = (s, input = idle) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); if (host.playing) host.step(idle, DT); if (guest.playing) { seen.push(...guest.step({ ...input, call: input.call && !i }, DT)); } } };
  pass(0.4);
  host.start('easy', false, 'harbour', cleanRules({ copter: 1 }));
  pass(1);
  host.g.ents[1].slump = 4; host.g.ents[1].dead = 0.01;
  pass(1);
  assert.equal(guest.g.ents[1].copter, true);
  pass(0.5, { ...idle, call: true });
  pass(4);
  assert.equal(host.g.copters[0].by, 1);
  assert.equal(guest.g.ents[1].copter, false);
  const p = copterNow(guest.g), q = copterAt(host.g.map, guest.g.t - host.g.copters[0].from, host.g.copters[0].turn);
  assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.3);
  pass(3);
  assert.ok(seen.some((e) => e.type === 'cannon'), 'and its shots, though they are ours');
});

test('the Whispercod is quick, weak, short of reach, and doesn’t give you away', () => {
  const go = (w, gap) => {
    const g = createGame({ bots: 1, rules: { guns: 'all', armor: 0 } }), [me, foe] = g.ents;
    Object.assign(me, { x: -12, z: 18, y: 0 });
    let shots = 0;
    for (let t = 0; t < 3; t += DT) {
      Object.assign(foe, { x: -12, z: 18 - gap, y: 0, shield: 0, think: 9, aim: foe.aim, field: null, vx: 0, vz: 0 });
      foe.bot = false; foe.remote = true;
      step(g, { ...idle, w, fire: true }, DT);
      shots += g.events.filter((e) => e.type === 'shot').length;
      const cod = g.events.find((e) => e.type === 'cod');
      if (cod) return { t, shots, how: cod.how, left: me.slugs };
      g.events.length = 0;
    }
    return { t: null, shots, left: me.slugs, hp: foe.hp };
  };
  const close = go(7, 6), gun = go(0, 6);
  assert.equal(close.how, 'smg');
  assert.ok(close.shots >= MAX_HP * 2 && close.left <= SLUGS - 10, 'half as much a shot');
  assert.ok(close.t < gun.t * 1.35, `${close.t} against ${gun.t}`);
  assert.equal(go(7, 24).hp, MAX_HP, 'too far');
  const g = createGame({ map: 'forest', bots: 0, rules: { guns: 'all' } }), [x, z] = g.map.beds[0];
  assert.ok(hidden(g, { ...g.ents[0], x, z, y: g.map.height(x, z), w: 7, cool: 0.05 }));
  assert.ok(!hidden(g, { ...g.ents[0], x, z, y: g.map.height(x, z), w: 0, cool: 0.05 }));
});
/** A copter over the city or wherever, with us at its gun, looking at a spot. */
const manned = (rules = {}, map = 'flats') => {
  const g = createGame({ seed: 5, map, bots: 0, rules }), [e] = g.ents;
  e.copter = true;
  const act = (input, s, each = () => {}) => { const out = []; for (let i = 0; i < s * 60; i++) { each(); step(g, { ...idle, yaw: act.yaw ?? 0, pitch: act.pitch ?? 0, ...input, call: !!input.call && !i }, DT); out.push(...g.events.splice(0)); } return out; };
  const at = (x, y, z) => { const c = copterNow(g), d = [x - c.x, y - c.y + 1.6, z - c.z]; act.yaw = Math.atan2(-d[0], -d[2]); act.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); };
  act({ call: true }, 4);
  return { g, e, act, at };
};
test('you can take its gun and give it back, standing still meanwhile', () => {
  const { g, e, act } = manned();
  const shots = (out) => out.filter((o) => o.type === 'cannon').length;
  assert.ok(!gunning(g, e));
  act({ call: true }, 0.1);
  assert.ok(gunning(g, e));
  const was = [e.x, e.z];
  assert.equal(shots(act({ z: 1, jump: true }, 1)), 0, 'not until you fire');
  const out = act({ z: 1, fire: true }, 2);
  assert.ok(shots(out) >= 38 && shots(out) <= 42, `${shots(out)}`);
  assert.ok(!out.some((o) => o.type === 'shot') && Math.hypot(e.x - was[0], e.z - was[1]) < 0.6);
  act({ call: true }, 0.1);
  assert.ok(!gunning(g, e) && g.copters[0]);
  act({ z: 1 }, 0.5);
  assert.ok(Math.hypot(e.x - was[0], e.z - was[1]) > 1, 'and off you go');
  act({ call: true }, 0.1);
  Object.assign(e, { hp: 0, dead: 1 });
  act({}, 0.1);
  assert.ok(g.copters[0] && !g.copters[0].man, 'it carries on by itself when you are codded');
});
test('a few shots knock a hole in a wall, unless arenas can’t be broken', () => {
  for (const [dig, broken] of [[1, true], [0, false]]) {
    const { g, act, at } = manned({ dig }, 'city'), b = g.map.boxes.find((q) => !q.rock && q.h > 10 && q.under > 8);
    act({ call: true }, 0.1);
    const c = copterNow(g), near = g.map.boxes.filter((q) => !q.rock && q.h > 6 && Math.hypot(q.x, q.z) < 25).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z))[0] ?? b;
    const out = act({ fire: true }, 2, () => at(near.x, near.h - 0.3, near.z));
    assert.equal(g.map.digs.length > 0, broken);
    assert.equal(out.some((o) => o.type === 'chip'), broken);
    if (broken) assert.ok(out.filter((o) => o.type === 'cannon').length >= 5 * g.map.digs.length);
  }
});
test('a hundred shots a second, told five at a time, the same five for everyone', () => {
  const { act } = manned();
  act({ call: true }, 0.1);
  const told = act({ fire: true }, 2).filter((e) => e.type === 'cannon');
  assert.ok(told.length * volley(told[0].shot).length >= 190 && told.length <= 42, `${told.length}`);
  assert.deepEqual(volley(told[0].shot), volley(JSON.parse(JSON.stringify(told[0].shot))));
  const five = volley(told[0].shot);
  assert.deepEqual(five.map((s) => s.id - five[0].id), [0, 1, 2, 3, 4]);
  assert.ok(five.at(-1).wait < 0.05 && told[1].shot.id === five[0].id + 5, 'before the next five');
  for (const s of five) assert.ok(Math.abs(Math.hypot(s.vx, s.vy, s.vz) - 115) < 8);
});
test('it rocks: a little, and slowly', () => {
  let most = 0, fast = 0;
  for (let t = 0; t < STAY; t += DT) { const [a, b] = sway(t), [c, d] = sway(t + DT); most = Math.max(most, Math.hypot(a, b)); fast = Math.max(fast, Math.hypot(c - a, d - b) / DT); }
  assert.ok(most > 0.02 && most < 0.06 && fast < 0.35, `${most} ${fast}`);
});
test('its shots burst: whoever is right beside one is stung, but not through a wall, nor its own side', () => {
  const near = (x, setup = () => {}) => {
    const g = createGame({ seed: 5, map: 'flats', rules: { cods: 2, mode: 'teams', dig: 0 } }), foe = g.ents[1];
    g.map.boxes = []; g.map.cells = null; g.map.kegs = [];
    Object.assign(foe, { team: 1, bot: false, remote: true, x, z: 0, y: 0, shield: 0 });
    g.ents[0].team = 0;
    setup(g, foe);
    g.shots.push({ id: 1, ago: 0, by: 0, copter: true, x: 0, y: 5, z: 0, vx: 0, vy: -115, vz: 0, life: 1, spin: 0 });
    for (let i = 0; i < 6; i++) step(g, idle, DT);
    assert.ok(g.events.some((e) => e.type === 'splat' && e.pop));
    return MAX_HP - foe.hp;
  };
  assert.ok(near(1.4) > 0 && near(1.4) < 0.3);
  assert.equal(near(3), 0);
  assert.equal(near(1.4, (g, foe) => { foe.team = 0; }), 0);
  assert.equal(near(1.5, (g) => { g.map.boxes = [{ of: 0, x: 0.7, z: 0, w: 0.15, d: 3, h: 3 }]; g.map.cells = null; }), 0);
});
test('in zombies it fires at them, and one lands after every third wave for whoever gets to it first', () => {
  const g = createGame({ seed: 2, map: 'flats', level: 'medium', rules: { mode: 'zombies' } }), [me] = g.ents;
  me.copter = true;
  let codded = 0;
  for (let t = 0; t < 45; t += DT) {
    for (const e of g.ents) if (!e.zombie) { e.shield = 1; if (e.bot) e.think = 9; }
    step(g, { ...idle, call: g.wave.n === 1 && g.wave.alive > 2 && !g.copters[0] && me.copter }, DT);
    codded += g.events.splice(0).filter((e) => e.type === 'cod' && e.how === 'copter' && g.ents[e.id].zombie && e.by === 0).length;
  }
  assert.ok(codded >= 2, `${codded}`);
  Object.assign(g.wave, { n: 3, left: 0, rest: 0 });
  for (const e of g.ents) { if (e.zombie) Object.assign(e, { hp: 0, dead: 0.5 }); else e.copter = false; }
  const pick = g.picks.find((p) => p.kind === 'copter');
  assert.equal(pick.wait, Infinity, 'not before');
  step(g, idle, DT);
  assert.ok(g.events.splice(0).some((e) => e.type === 'copter' && e.what === 'lies') && !pick.wait && g.ents.every((e) => !e.copter), 'it lies there, and nobody is given one');
  for (const e of g.ents) if (e.id && !e.zombie) Object.assign(e, { bot: false, remote: true, x: 20, z: 20 });
  Object.assign(me, { x: pick.x, z: pick.z, y: pick.y, dead: 0 });
  step(g, idle, DT);
  assert.ok(me.copter && pick.wait === Infinity, 'one each time');
});
test('online, a guest can aim it, and everyone gets the same holes', () => {
  let now = 0;
  const air = [], ends = [0, 1].map(() => ({ msg: [] }));
  const [a, b] = ends.map((_, i) => ({ send: (m) => air.push({ at: now + 0.07, go: () => ends[1 - i].msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }), onMessage: (f) => ends[i].msg.push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  let aim = {};
  const pass = (s, input = {}, each = () => {}) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air[0]?.at <= now) air.shift().go(); each(); if (host.playing) host.step(idle, DT); if (guest.playing) guest.step({ ...idle, ...aim, ...input, call: !!input.call && !i }, DT); } };
  pass(0.4);
  host.start('easy', false, 'city', cleanRules({}));
  pass(1);
  host.g.ents[1].copter = guest.g.ents[1].copter = true;
  pass(4, { call: true });
  pass(0.6, { call: true });
  assert.ok(gunning(host.g, host.g.ents[1]) && gunning(guest.g, guest.g.ents[1]));
  const wall = host.g.map.boxes.filter((q) => !q.rock && q.h > 6 && Math.hypot(q.x, q.z) < 25);
  pass(4, { fire: true }, () => {
    const c = copterNow(guest.g), q = wall.sort((m, n) => Math.hypot(m.x - c.x, m.z - c.z) - Math.hypot(n.x - c.x, n.z - c.z))[0], d = [q.x - c.x, q.h - 0.3 - c.y + 1.6, q.z - c.z];
    aim = { yaw: Math.atan2(-d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])) };
  });
  pass(1);
  assert.ok(host.g.map.digs.length > 0);
  assert.deepEqual(guest.g.map.digs, host.g.map.digs);
  pass(0.6, { call: true });
  assert.ok(!gunning(host.g, host.g.ents[1]));
});

test('now and then one lies in the middle, for whoever gets there', () => {
  for (const m of MAPS) { const p = createGame({ map: m.id }).picks.find((q) => q.kind === 'copter'); assert.equal(!!p, !m.inside, m.name); if (p) assert.ok(Math.hypot(p.x, p.z) < m.size * 0.45 && p.wait > 20, `${m.name}: ${p.x},${p.z}`); }
  assert.ok(!createGame({ rules: { copter: 0 } }).picks.some((q) => q.kind === 'copter'));
  const g = createGame({ bots: 0 }), [e] = g.ents, p = g.picks.find((q) => q.kind === 'copter'), seen = [];
  const go = (s) => { for (let t = 0; t < s; t += DT) { step(g, idle, DT); seen.push(...g.events.splice(0)); } };
  Object.assign(e, { x: p.x, z: p.z, y: p.y });
  go(p.wait - 1);
  assert.ok(!e.copter);
  go(1.2);
  assert.ok(e.copter && seen.some((q) => q.what === 'lies') && seen.some((q) => q.type === 'pick' && q.kind === 'copter'));
  assert.ok(p.wait > 60, 'the next is a long way off');
});
test('as many as there are people with one, spread round the arena, each its own caller’s', () => {
  const g = createGame({ rules: { cods: 7 }, seed: 3 }), at = () => g.copters.map((c) => copterNow(g, c));
  for (const e of g.ents.slice(0, 5)) { Object.assign(e, { copter: true, shield: 9, bot: e.id > 0 }); g.t += 0.7; assert.equal(call(g, e), 'call'); }
  assert.deepEqual(g.copters.map((c) => c.by), [0, 1, 2, 3, 4]);
  g.t += 6;
  for (const [i, p] of at().entries()) for (const q of at().slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > 6, 'none on top of another');
  call(g, g.ents[2]);
  assert.ok(gunning(g, g.ents[2]) && !gunning(g, g.ents[1]) && copterOf(g, g.ents[2]).man && !copterOf(g, g.ents[1]).man);
  const p = at()[3];
  for (let i = 0; i < TOUGH; i++) { g.shots.push({ id: 5e5 + i, ago: 0, by: 6, x: copterNow(g, copterOf(g, g.ents[3])).x, y: p.y - 0.5, z: copterNow(g, copterOf(g, g.ents[3])).z, vx: 0, vy: 30, vz: 0, life: 1, spin: 0 }); g.ents.forEach((e) => { e.shield = 9; }); quiet(g); step(g, idle, DT); if (!copterOf(g, g.ents[3])) break; }
  assert.deepEqual(g.copters.map((c) => c.by), [0, 1, 2, 4], 'only the one that was hit');
});
test('by itself, the better the bots are the better it aims, and the longer it fires', () => {
  const kills = (level) => {
    let n = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const g = createGame({ level, map: 'reef', bots: 9, seed, rules: { mode: 'teams', cods: 10, goal: 500, tour: 0 } }), [me] = g.ents;
      Object.assign(me, { bot: true, copter: true, shield: 0 });
      call(g, me);
      while (copterOf(g, me)) { step(g, idle, DT); n += g.events.splice(0).filter((e) => e.type === 'cod' && e.how === 'copter').length; }
    }
    return n;
  }, [easy, hard, master] = ['easy', 'hard', 'master'].map(kills);
  assert.ok(easy < hard && hard < master && master > easy * 2, `${easy} ${hard} ${master}`);
  assert.equal(LEVELS.master.cannon[3], 2, 'without a rest');
});
test('being codded by a copter doesn’t earn you one, or good ones would call up more and more', () => {
  const g = createGame({ rules: { cods: 3 } });
  for (const [how, want] of [['shot', 1], ['copter', 1], ['rocket', 2]]) { Object.assign(g.ents[1], { dead: 0, hp: MAX_HP, shield: 0, armor: 0 }); wound(g, g.ents[1], 0, 99, 0, how); assert.equal(g.ents[1].slump, want, how); }
});
