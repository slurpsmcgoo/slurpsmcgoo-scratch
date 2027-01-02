import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FEATS, featFor, wonBy } from '../feats.js';
import { BLADES, EDGES } from '../melee.js';
import { REWARDS, nextReward } from '../levels.js';
import { MAPS } from '../maps.js';
import { reckon, triedIn } from '../stats.js';
import { dress } from '../gear.js';
import { serve } from '../server/main.js';
import { Room } from '../server/rooms.js';
import { allCod, fishInTheSea, BADGES, BURSTS, INKS, SPOTS, TATTOOS, camouflage, extras, packSkin, FREE, GEAR, HALO, FINISHES, PATTERNS, rewardName, FACES, FOUNDED, GOGGLES, THEMES, TROPHIES, mayUse, nextTrophy, cleanSkin, randomSkin } from '../skin.js';
import { createGame, drab, spots, suited } from '../sim.js';
import { cleanRules } from '../rules.js';

test('skins from strangers are cleaned', () => {
  for (const bad of [null, 'red', 7, [], {}, { body: 'red' }, { body: '#12345' }]) assert.equal(cleanSkin(bad), null);
  const s = cleanSkin({ body: '#ABCDEF', belly: '"><img>', pattern: 1e9, build: -1, extra: 'x' });
  assert.equal(s.body, '#abcdef');
  assert.match(s.belly, /^#[0-9a-f]{6}$/);
  assert.deepEqual([s.pattern, s.build, s.extra], [0, 0, undefined]);
  for (const [, t] of THEMES) assert.deepEqual(cleanSkin(t), t);
  for (let i = 0; i < 200; i++) { const r = randomSkin(); assert.deepEqual(cleanSkin(r), r); }
});
test('a packed skin survives being a 32-bit float', () => {
  assert.equal(packSkin(null), null);
  for (const eyes of ['#ffffff', '#000000', '#12fe88']) for (let pattern = 0; pattern < PATTERNS.length; pattern++) {
    const p = packSkin({ body: '#ffffff', belly: '#fffffe', marks: '#000000', fins: '#123457', eyes, pattern, build: 0 });
    for (const v of p) assert.equal(Math.fround(v), v);
    assert.equal((p[3] - 2) % 64, pattern);
    assert.ok(p[3] > 1.5);
  }
  assert.equal(packSkin(THEMES[1][1], [1, 0, 0])[2], 0xff0000, 'team fins');
});

test('a trophy for every ten waves up to a hundred, which nobody has until then', () => {
  assert.deepEqual(TROPHIES.map(([w]) => w), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  for (const [w, , t] of TROPHIES) {
    assert.deepEqual(cleanSkin(t), t);
    assert.ok(!mayUse(w - 1, t) && mayUse(w, t));
  }
  assert.equal(new Set(TROPHIES.map(([, , t]) => t.pattern)).size, 10);
  for (const [, t] of THEMES) assert.ok(mayUse(0, t));
  for (let i = 0; i < 200; i++) assert.ok(mayUse(0, randomSkin()));
  assert.deepEqual([nextTrophy(0)[0], nextTrophy(10)[0], nextTrophy(99)[0], nextTrophy(100)], [10, 20, 100, undefined]);
  assert.ok(PATTERNS.length === FREE + 10 + 6 && GEAR.length === 33);
});

test('levels bring looks, one at a time, that nobody has before then', () => {
  const lists = { gun: FINISHES, burst: BURSTS, gear: GEAR, pattern: PATTERNS }, seen = new Set(), base = THEMES[0][1];
  let last = 1;
  for (const [level, part, i] of REWARDS) {
    assert.ok(level > last && lists[part][i], `${level} ${part} ${i}`);
    last = level;
    const s = cleanSkin({ ...base, [part]: i });
    assert.equal(s[part], i);
    assert.ok(!mayUse(100, s, level - 1) && mayUse(0, s, level));
    assert.ok(rewardName([level, part, i]).length > 3);
    seen.add(`${part}${i}`);
  }
  assert.equal(seen.size, REWARDS.length);
  for (const part of ['gun', 'burst']) for (let i = 1; i < lists[part].length; i++) assert.ok(seen.has(`${part}${i}`), `${part} ${i} can be had`);
  assert.deepEqual([cleanSkin({ ...base, gun: 99, burst: 'x' }).gun, cleanSkin({ ...base, gun: 0 }).gun], [undefined, undefined]);
  assert.deepEqual([nextReward(1)[0], nextReward(50)[0], nextReward(100)], [2, 55, undefined]);

});
test('the halo is the owner’s alone: nobody can win it, and the server takes it off anyone else', async () => {
  assert.equal(GEAR[HALO], 'Halo');
  assert.ok(!mayUse(100, { gear: HALO }, 100) && !REWARDS.some(([, part, i]) => part === 'gear' && i === HALO) && !TROPHIES.some(([, , t]) => t.gear === HALO));
  const crowned = { ...THEMES[2][1], gear: HALO }, app = await serve({ port: 0, origins: ['https://game.example'], owner: 'boss' });
  const save = async (token) => (await (await fetch(`http://127.0.0.1:${app.port}/api/skin`, { method: 'POST', headers: { origin: 'https://game.example', authorization: `Bearer ${token}` }, body: JSON.stringify({ skin: crowned }) })).json()).skin.gear;
  try {
    const boss = await app.accounts.signUp('Boss', 'password one'), other = await app.accounts.signUp('Other', 'password two');
    assert.deepEqual([await save(boss.token), await save(other.token)], [HALO, 0]);
    const room = new Room('XXXXX', app.accounts), on = (who) => room.fitting(crowned, who).gear;
    assert.deepEqual([on({ id: boss.me.id }), on({ id: other.me.id }), on({ id: null }), on(undefined)], [HALO, 0, 0, 0]);
    assert.equal(room.fitting({ ...crowned, gear: 7 }, null).gear, 7);
  } finally { app.close(); }
});

test('hats for trying things: each has one way to win it, that can be done, and nothing else brings it', () => {
  const all = Object.fromEntries([...MAPS.map((m) => [`on.${m.id}`, 1]), ...['solo', 'teams', 'flag', 'sectors', 'bomb', 'party', 'zombies', 'ranked'].map((m) => [`in.${m}`, 3]), ...'shot rail rocket shell plate zap mini smg snipe saw nade slap copter garand tommy'.split(' ').map((w) => [`with.${w}`, 60]), ['with.slap', 1000], ['wins', 25], ['captures', 10], ['deaths', 100], ['finished', 50], ['waves', 20], ['seconds', 18000], ['coddayums', 10], ['kills.bots', 500], ['plants', 6], ['defuses', 4], ['in.ranked', 10], ['made.own', 1], ['best.perfect', 1], ['best.shared', 1], ['sectors', 10], ['best.streak', 10]]);
  assert.equal(wonBy(all).size, FEATS.length);
  assert.equal(wonBy({}).size, 0);
  assert.equal(wonBy(null).size, 0);
  assert.equal(new Set(FEATS.map((f) => f.prize.join())).size, FEATS.length);
  for (const f of FEATS) {
    const [part, i] = f.prize;
    assert.ok({ gear: GEAR, face: FACES, blade: BLADES, edge: EDGES }[part][i] && f.how.length > 8 && featFor(part, i) === f);
    assert.ok(!mayUse(100, { [part]: i }, 100) && mayUse(0, { [part]: i }, 1, new Set([f.prize.join(':')])));
    assert.ok(f.at({})[0] === 0 && f.at(all)[0] === f.at(all)[1] && !f.left?.(all).length);
  }
  assert.ok(!FEATS.some((f) => f.prize.join() === `face,${GOGGLES}`), 'nobody can win the goggles');
  for (let i = 0; i < GEAR.length; i++) for (const face of FACES.keys()) { const list = []; dress(list, i, [0, 0, 0], [0, 0, 0], [1, 1, 1], { face, bend: [0.4, 5, 0, 1] }); assert.ok(list.every(Number.isFinite) && list.length / 24 < 130, `${GEAR[i]}: ${list.length / 24}`); }
});
test('a minute in a match counts as having tried it', () => {
  const at = triedIn({ map: { id: 'city' }, rules: { mode: 'flag' } }, true);
  assert.deepEqual(at, ['on.city', 'in.flag', 'in.ranked']);
  assert.equal(triedIn({ map: { id: 'mabc', doc: {} }, rules: { mode: 'solo' } })[0], 'on.made');
  assert.equal(reckon({ facts: {} }, 61, false, false, at).facts['on.city'], 1);
  assert.equal(reckon({ facts: {} }, 30, true, false, at).facts['on.city'], undefined);
});
test('the ski goggles are for accounts that were there at the start, and nobody else, whatever their page says', async () => {
  const goggled = { ...THEMES[2][1], face: GOGGLES }, app = await serve({ port: 0, origins: ['https://game.example'], owner: 'boss' });
  const ask = async (path, token, body) => (await fetch(`http://127.0.0.1:${app.port}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { origin: 'https://game.example', authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) })).json();
  try {
    const old = await app.accounts.signUp('Early', 'password one'), late = await app.accounts.signUp('Late', 'password one'), made = app.accounts.db.prepare('UPDATE people SET made = ? WHERE id = ?');
    made.run(FOUNDED, old.me.id); made.run(FOUNDED + 1, late.me.id);
    assert.deepEqual([(await ask('skin', old.token, { skin: goggled })).skin.face, (await ask('skin', late.token, { skin: goggled })).skin.face], [GOGGLES, undefined]);
    assert.deepEqual([(await ask('stats', old.token)).founder, (await ask('stats', late.token)).founder], [true, undefined]);
    const room = new Room('XXXXX', app.accounts), on = (who, s = goggled) => room.fitting(s, who).face;
    assert.deepEqual([on({ id: old.me.id }), on({ id: late.me.id }), on({ id: null }), on(undefined), on(null, { ...goggled, face: 2 })], [GOGGLES, undefined, undefined, undefined, 2]);
    await app.accounts.leave(old.token, 'password one');
    const again = await app.accounts.signUp('Early', 'password one');
    assert.equal(on({ id: again.me.id }), undefined, 'the name alone brings nothing');
  } finally { app.close(); }
});
test('tattoos: kept through a change of colours, cleaned when they come from strangers, and packed beside the skin', () => {
  const s = cleanSkin({ ...THEMES[2][1], tattoo: 4, ink: 2, spot: 1 });
  assert.deepEqual([s.tattoo, s.ink, s.spot, extras(s).tattoo], [4, 2, 1, 4]);
  for (const bad of [-1, 99, 1.5, 'x', null]) assert.ok(!('tattoo' in cleanSkin({ ...s, tattoo: bad })) && !('ink' in cleanSkin({ ...s, tattoo: bad })));
  assert.ok(!('ink' in cleanSkin({ ...s, ink: 99 })));
  assert.equal(packSkin(s).ink, 4 + 32 * 2 + 256);
  assert.equal(packSkin(THEMES[2][1]).ink, 0);
  assert.ok(TATTOOS.length === 25 && TATTOOS.length + BADGES <= 32 && INKS.length === 8 && SPOTS.length === 4, 'what gl.js has room for');
  for (const badge of [0, 1, 7]) { const [, , , v] = packSkin({ ...s, eyes: '#ffffff', pattern: 24 }, undefined, badge); assert.ok(Math.fround(v) === v && Math.floor((v - 2) / 2097152) === badge && (v - 2) % 64 === 24); }
});
test('dressed for the arena in Hard Codern Warfare: its colours, a badge a side, and rags for whoever has a sniper rifle', () => {
  const seen = new Set();
  for (const m of MAPS) for (const n of [0, 1, 5]) { const s = camouflage(m, n, { tattoo: 3, ink: 1, spot: 0, build: 2, gear: 5 }); assert.deepEqual(cleanSkin(s), { ...cleanSkin(s), pattern: 22, gear: 0, tattoo: 3, build: 2 }); seen.add(s.body); }
  assert.ok(seen.size > 40);
  const make = (rules, map = 'city') => createGame({ map, bots: 3, seed: 2, rules: cleanRules({ mode: 'teams', kits: 2, cods: 4, ...rules }) }), g = make({ hard: 1 }), [me, it] = g.ents;
  it.lo = [17, 0, 9, 0, 0, 1, 0, 0]; me.lo = [2, 0, 9, 0, 0, 1, 0, 0];
  assert.ok(drab(g) && suited(g, it) && !suited(g, me));
  Object.assign(it, { vx: 0, vz: 0, loud: -9 });
  assert.ok(!spots(g, me, it, 30) && spots(g, me, it, 10) && spots(g, me, me, 30));
  it.vx = 6; assert.ok(spots(g, me, it, 30));
  const h = make({}); h.ents[1].lo = [17, 0, 9, 0, 0, 1, 0, 0];
  assert.ok(!drab(h) && !suited(h, h.ents[1]) && suited(make({}, 'corn'), h.ents[0]));
});
test('how many fish there are in the sea: every choice there is, multiplied', () => {
  const all = (2n ** 24n) ** 5n * BigInt(PATTERNS.length * 5 * GEAR.length * FACES.length) * BigInt(FINISHES.length * BURSTS.length * BLADES.length * EDGES.length) * BigInt(24 * 8 * 4 + 1);
  assert.equal(allCod(), all); assert.match(fishInTheSea(), /^\d(\.\d)?×10[⁰¹²³⁴⁵⁶⁷⁸⁹]{2}$/); assert.ok(all > 10n ** 47n);
});
