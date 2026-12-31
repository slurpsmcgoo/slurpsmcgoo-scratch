import test from 'node:test';
import assert from 'node:assert/strict';
import { FEEL, NET, SIGHT, START, createReal, epitaph, feel, floorOf, foodNear, live, netsNear, swallows, taste } from '../real.js';

const DT = 1 / 30, on = { x: 0, z: 1, yaw: 0, pitch: 0, burst: false };
const other = (r, more) => { const f = { id: 99, x: r.x, y: r.y, z: r.z - 5, yaw: 0, pitch: 0, v: 0.4, base: 0.4, len: 40, up: r.y - floorOf(r.x, r.z - 5), beat: 0, mood: '', until: 0, hungry: false, tired: 0, ...more }; r.fish = [f]; r.next = 1e9; return f; };
test('the sea has no end, and the floor is the same whenever you come back', () => {
  const r = createReal(5);
  Object.assign(r, { x: 1e6, z: -2e6, y: 0 }); r.next = 1e9;
  for (let i = 0; i < 300; i++) live(r, on, DT);
  assert.ok(r.z < -2e6 - 4 && r.y >= floorOf(r.x, r.z) + 0.12 && Number.isFinite(r.y));
  assert.equal(floorOf(123.4, -987.6), floorOf(123.4, -987.6));
  r.eaten.clear();
  assert.deepEqual(foodNear(r, 30), foodNear(r, 30));
  assert.ok(Math.abs(floorOf(7.999, 3) - floorOf(8.001, 3)) < 0.02);
});
test('it is mostly empty: something to eat every half a minute or so, and somebody about for less than a third of the time', () => {
  let about = 0, all = 0, ate = 0;
  for (let s = 1; s <= 8; s++) {
    const r = createReal(s * 91);
    for (let i = 0; i < 30 * 400; i++) {
      const c = foodNear(r, 5.5).filter((f) => f.kind !== 'bait').sort((p, q) => Math.hypot(p.x - r.x, p.z - r.z) - Math.hypot(q.x - r.x, q.z - r.z))[0];
      const yaw = c ? Math.atan2(-(c.x - r.x), -(c.z - r.z)) : r.yaw, pitch = c ? Math.atan2(c.y - r.y, Math.hypot(c.x - r.x, c.z - r.z)) : (floorOf(r.x, r.z) + 0.4 - r.y) * 0.5;
      for (const f of r.fish) f.hungry = false;
      for (const e of live(r, { ...on, yaw, pitch }, DT)) if (e.type === 'eat') ate++;
      all++; if (r.fish.some((f) => Math.hypot(f.x - r.x, f.z - r.z) < SIGHT)) about++;
    }
  }
  const every = (8 * 400) / ate;
  assert.ok(every > 20 && every < 90, `${every} seconds`);
  assert.ok(about / all > 0.04 && about / all < 0.33, `${about / all}`);
});
test('a third of your length goes down in one, and so do you', () => {
  assert.ok(swallows(90, 30) && !swallows(89, 30));
  const r = createReal(3), f = other(r, { len: 9, z: r.z - 0.3, small: true });
  assert.ok(live(r, on, DT).some((e) => e.type === 'eat' && e.what === 'fish') && !r.fish.includes(f) && r.len > START);
  other(r, { len: 100, z: r.z - 0.4, mood: 'hunt', until: 99, hungry: true });
  assert.ok(live(r, { ...on, z: 0 }, DT).some((e) => e.type === 'gone' && e.how === 'cod'));
  assert.deepEqual(live(r, on, DT), [], 'that was all');
  assert.match(epitaph(r).join(' '), /Eaten by a cod of 100 cm\. You lived for less than a minute.*one small fish/);
});
test('the big ones hunt what they notice, lose somebody quick, and miss somebody who keeps still', () => {
  const chase = (burst, z) => { const r = createReal(4), f = other(r, { len: 110, z: -6, yaw: Math.PI, v: 0.6, base: 0.6, hungry: true }); for (let i = 0; i < 30 * 9 && !r.over; i++) live(r, { ...on, z, yaw: Math.PI, burst }, DT); return r.over?.how ?? (f.mood || 'away'); };
  assert.equal(chase(true, 1), 'away');
  const r = createReal(4), f = other(r, { len: 110, x: 4, z: 0, yaw: 0, hungry: true });
  for (let i = 0; i < 60; i++) live(r, { ...on, z: 0 }, DT);
  assert.equal(f.mood, '');
});
test('the whisker knows which side dinner is on, and the line along the sides who is about, out of sight as well', () => {
  const r = createReal(6);
  let f = null;
  for (let d = 10; !f; d += 10) f = foodNear(r, d).find((q) => q.kind !== 'bait');
  Object.assign(r, { x: f.x - 1, y: f.y + 0.2, z: f.z - 0.01, yaw: 0 }); // it is on our right
  const t = taste(r);
  assert.ok(t.power > 0.6 && t.side > 1.3 && t.side < 1.8, JSON.stringify(t));
  other(r, { len: 120, x: r.x, z: r.z + SIGHT + 1 });
  const [q] = feel(r);
  assert.ok(q.power > 0.05 && Math.abs(q.side) > 3, 'behind us');
  r.fish[0].z = r.z + FEEL + 1;
  assert.deepEqual(feel(r), []);
});
test('one that has eaten lets you be, until you swim right up to it', () => {
  const r = createReal(4), f = other(r, { len: 110, z: -5, yaw: -Math.PI / 2, v: 0, base: 0, hungry: false });
  for (let i = 0; i < 30; i++) live(r, on, DT);
  assert.equal(f.mood, '');
  for (let i = 0; i < 30 * 12 && !r.over; i++) live(r, { ...on, yaw: Math.atan2(-(f.x - r.x), -(f.z - r.z)) }, DT);
  assert.equal(r.over?.how, 'cod');
});
test('Cod Life Trivia: a bottle ahead, four shrimp, and what you eat is your answer', () => {
  const to = (r, p) => { for (let i = 0; i < 30 * 60 && !r.over; i++) { const said = live(r, { ...on, yaw: Math.atan2(-(p.x - r.x), -(p.z - r.z)), pitch: Math.atan2(p.y - r.y, Math.hypot(p.x - r.x, p.z - r.z)) }, DT).filter((e) => ['ask', 'answer', 'left'].includes(e.type)); if (said.length) return said[0]; } return null; };
  for (const right of [true, false]) {
    let n = 40;
    const r = createReal(12, () => n++);
    r.next = 1e9; r.y += 1; // over whatever there is to eat on the way
    for (let i = 0; i < 30 * 40 && !r.quiz; i++) live(r, { ...on, z: 0 }, DT);
    assert.ok(r.quiz && !r.quiz.open && Math.hypot(r.quiz.x - r.x, r.quiz.z - r.z) > 8);
    const asked = to(r, r.quiz);
    assert.deepEqual([asked.type, asked.q, asked.order.toSorted()], ['ask', 40, [0, 1, 2, 3]]);
    const { at, order } = r.quiz, side = at.map((p) => { const a = Math.atan2(-(p.x - r.x), -(p.z - r.z)) - r.yaw; return -Math.atan2(Math.sin(a), Math.cos(a)); });
    assert.ok(side.every((v, i) => !i || v > side[i - 1]), 'A on the left, D on the right');
    const was = r.len, answer = to(r, at[right ? order.indexOf(0) : order.indexOf(2)]);
    assert.deepEqual([answer.type, answer.right, answer.was], ['answer', right, order.indexOf(0)]);
    assert.ok(right ? r.len > was + 0.7 && !r.fish.length : r.len < was + 0.5 && r.fish.some((f) => f.hungry && swallows(f.len, r.len)));
    assert.match(epitaph(r).at(-1), right ? /one question, and knew your cod/ : /one question, all of them wrong/);
  }
  const r = createReal(12, () => 7);
  for (let i = 0; i < 30 * 40 && !r.quiz; i++) live(r, { ...on, z: 0 }, DT);
  Object.assign(r, { x: r.x + 40 }); live(r, { ...on, z: 0 }, DT); live(r, { ...on, z: 0 }, DT);
  assert.ok(r.quiz.q === 7 && Math.hypot(r.quiz.x - r.x, r.quiz.z - r.z) < 14, 'the same question is ahead again');
  assert.equal(createReal(1).ask, null);
});
test('a lost net holds whoever swims into it, unless they turn back and dart', () => {
  const caught = () => { const r = createReal(21); r.next = 1e9; let q; for (let d = 60; !q; d += 60) [q] = netsNear(r, d); Object.assign(r, { x: q.x - q.az * 1.2, z: q.z + q.ax * 1.2 }); r.y = floorOf(r.x, r.z) + 0.5; const yaw = Math.atan2(-(q.x - r.x), -(q.z - r.z)); let said = []; for (let i = 0; i < 150 && !r.net; i++) said = live(r, { ...on, yaw }, DT); assert.ok(r.net && said.some((e) => e.type === 'net')); return { r, yaw }; };
  const a = caught(), at = [a.r.x, a.r.z];
  for (let i = 0; i < 60; i++) live(a.r, { ...on, yaw: a.yaw, burst: true }, DT);
  assert.deepEqual([a.r.x, a.r.z], at, 'pushing on is no use');
  let free = false;
  a.r.wind = 1; a.r.puffed = false;
  for (let i = 0; i < 90 && !free; i++) free = live(a.r, { ...on, yaw: a.yaw + Math.PI, burst: true }, DT).some((e) => e.type === 'free');
  assert.ok(free && !a.r.net && !a.r.over);
  const b = caught();
  for (let i = 0; i < 30 * (NET.held + 1); i++) live(b.r, { ...on, z: 0 }, DT);
  assert.equal(b.r.over.how, 'net');
  assert.match(epitaph(b.r)[0], /Nobody came/);
  assert.ok(!netsNear(createReal(21), 20).length, 'never where a life begins');
});
test('plastic is rare, does nobody any good, and is sometimes the end', () => {
  let ends = 0, swallowed = 0, all = 0, bad = 0;
  for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const f = foodNear({ x: i * 8 + 4, z: j * 8 + 4, y: 0, t: 0, seed: 3, eaten: new Map() }, 4).at(0); if (f) { all++; if (f.kind === 'plastic') bad++; } }
  assert.ok(bad / all > 0.01 && bad / all < 0.06, `${bad} of ${all}`);
  for (let s = 0; s < 40; s++) {
    const r = createReal(s * 13 + 1); r.next = 1e9;
    let f; for (let d = 100; !f; d += 100) f = foodNear(r, d).find((q) => q.kind === 'plastic');
    Object.assign(r, { x: f.x, y: f.y, z: f.z });
    live(r, { ...on, z: 0 }, DT);
    assert.ok(r.had.plastic === 1 && r.len === START);
    if (r.over?.how === 'plastic') ends++; else swallowed++;
  }
  assert.ok(ends > 5 && swallowed > 15, `${ends} ${swallowed}`);
});
