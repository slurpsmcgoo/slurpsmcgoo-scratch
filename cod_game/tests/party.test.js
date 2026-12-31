import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BACKING, BAND, SONGS } from '../party.js';
import { Guest, Host } from '../online.js';
import { cleanRules, describeRules, played } from '../rules.js';
import { MAX_HP, WEAPONS, createGame, rail, step } from '../sim.js';

const DT = 1 / 60, idle = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
const FIRES = ['shot', 'scatter', 'rail', 'zap'];
/** A pretend internet, 60 to 100 ms each way. */
function online() {
  let now = 0, seed = 5;
  const air = [], random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ends = [0, 1].map(() => ({ msg: [], due: 0 }));
  const [a, b] = ends.map((_, i) => ({ send(m) { const them = ends[1 - i], at = (them.due = Math.max(them.due, now + 0.06 + random() * 0.04)); air.push({ at, go: () => them.msg.forEach((f) => f(JSON.parse(JSON.stringify(m)))) }); }, onMessage: (f) => ends[i].msg.push(f), onClose() {}, close() {} }));
  const host = new Host({ name: 'Host', bots: false, seed: 3 });
  host.accept(a);
  const guest = new Guest(b, 'Guest', { joined() {}, go() {}, who() {}, gone() {}, ranked() {} });
  const pass = (s, each) => { for (let i = 0; i < s * 60; i++) { now += DT; while (air.length && air[0].at <= now) air.shift().go(); each(); } };
  return { host, guest, pass, b };
}
for (const song of SONGS) {
  const { id, INTRO, LENGTH, STEP, noteAt, noteBefore, playing, hopAt, stepAt, cue } = song;
  const start = (more = {}) => createGame({ rules: { mode: 'party', song: id, cods: 2, ...more }, bots: 1 });
  /** The time from t to the nearest note of a weapon. */
  const off = (w, t) => { let best = 9; for (let s = stepAt(t) - 2; s < stepAt(t) + 3; s++) if (noteAt(w, s)) best = Math.min(best, Math.abs(INTRO + s * STEP - t)); return best; };

  test(`${song.name}: ` + 'every weapon is an instrument, and the ones that play often are the weak ones', () => {
    assert.ok(BAND.length <= WEAPONS.length); // the Whispercod came later, and stays at home
    const steps = song.bars * 16, n = BAND.map((_, w) => Array.from({ length: steps }, (_, s) => +!!noteAt(w, s)).reduce((a, b) => a + b));
    assert.ok(n.every((v) => v > 0));
    assert.ok(Math.min(n[0], n[6]) > n[3] && n[3] > n[4] && n[4] > n[1], n.join());
    for (const [, who] of song.plan) assert.ok(who.includes(0) && who.length > 1, 'there is always something to play');
    assert.equal(noteAt(3, -4), null, 'nothing before the song');
  });
  test(`${song.name}: ` + 'weapons fire by themselves, on their notes and never otherwise', () => {
    for (let w = 0; w < BAND.length; w++) {
      if (BACKING.includes(w)) continue;
      const g = start();
      Object.assign(g.ents[1], { off: true });
      let fired = 0, notes = 0;
      while (g.t < INTRO + LENGTH - 0.5) {
        const was = stepAt(g.t);
        step(g, { ...idle, w, fire: true, slap: true, toss: true }, DT);
        if (stepAt(g.t) !== was && noteAt(w, stepAt(g.t))) notes++;
        for (const e of g.events.splice(0)) {
          assert.ok(!['slap', 'toss', 'reload', 'break', 'empty'].includes(e.type), `${WEAPONS[w].name}: ${e.type}`);
          if (FIRES.includes(e.type)) { fired++; assert.ok(off(w, g.t) < 0.02, `${WEAPONS[w].name} at ${g.t.toFixed(2)} is off by ${off(w, g.t).toFixed(3)}`); }
        }
      }
      assert.ok(Math.abs(fired - notes) <= 1 && fired > 5, `${WEAPONS[w].name}: ${fired} shots for ${notes} notes`);
    }
  });
  test(`${song.name}: ` + 'nobody moves or fires while the DJ explains, and the match ends with the song', () => {
    const g = start({ cods: 7 }), [{ x, z }] = g.ents;
    while (g.t < INTRO - 0.1) { step(g, { ...idle, z: 1, fire: true }, DT); assert.ok(!g.events.splice(0).some((e) => [...FIRES, 'charge'].includes(e.type))); }
    assert.ok(Math.hypot(g.ents[0].x - x, g.ents[0].z - z) < 1.2);
    g.ents[1].score = 3;
    g.t = INTRO + LENGTH - 0.05;
    for (let i = 0; i < 6; i++) step(g, idle, DT);
    assert.equal(g.winner, g.ents[1]);
  });
  test(`${song.name}: ` + 'a tie goes on, and the band with it', () => {
    const g = start();
    g.t = INTRO + LENGTH;
    Object.assign(g.ents[1], { off: false, bot: true, aim: null, shield: 99 });
    g.ents[0].shield = 99;
    step(g, idle, DT);
    assert.equal(g.winner, null);
    assert.ok(Array.from({ length: 32 }, (_, i) => noteAt(3, stepAt(g.t) + i)).some(Boolean));
  });
  test(`${song.name}: ` + 'you can’t hurt yourself, and other rules can’t spoil it', () => {
    const g = createGame({ map: 'reef', rules: { mode: 'party', song: id, cods: 32, arms: 1, nades: 5, time: 3, goal: 5 } });
    assert.deepEqual([g.map.id, g.ents.filter((e) => !e.off).length, g.rules.arms, g.rules.nades, g.teams], ['club', 12, 123, 0, null]);
    assert.deepEqual(describeRules(cleanRules({ mode: 'party', arms: 1, goal: 5, gravity: 0.3 })), ['Mode: cod party (experimental)', 'Gravity: moon']);
    assert.deepEqual([g.map.kegs.length, g.ents[0].rockets], [0, 0]);
    for (const e of g.ents) if (e.id) e.off = true;
    g.ents[0].shield = 0;
    while (g.t < INTRO + LENGTH - 1) { step(g, { ...idle, yaw: g.t, pitch: -1, w: 4 }, DT); assert.ok(!g.events.splice(0).some((e) => e.type === 'boom')); } // plates that come back
    assert.equal(g.ents[0].hp, MAX_HP);
  });

  test(`${song.name}: ` + 'online, everyone fires and sees others fire on the beat, and extra shots don’t count', () => {
    const { host, guest, pass, b } = online();
    pass(0.5, () => {});
    host.start('easy', false, 'flats', cleanRules({ mode: 'party', song: id, cods: 2 }));
    let mine = 0, theirs = 0, late = 0, there = 0;
    pass(INTRO + 9 * 16 * STEP + 1, () => {
      const at = host.step({ ...idle, w: 3 }, DT);
      there += at.filter((e) => e.type === 'shot' && e.id === 1).length;
      if (!guest.playing) return;
      if (guest.g.t > INTRO + 2) b.send({ k: 'fire', w: 0, n: 1, life: guest.g.ents[1].life, x: guest.g.ents[1].x, y: 0, z: guest.g.ents[1].z, yaw: 0, pitch: 0, t: guest.t }); // a cheat, holding the trigger down
      for (const e of guest.step({ ...idle, w: 0 }, DT)) {
        if (e.type === 'shot' && e.id === 1) { mine++; assert.ok(off(0, guest.g.t) < 0.05); }
        if (e.type === 'scatter' && e.id === 0) { theirs++; late = Math.max(late, off(3, guest.g.t)); }
      }
    });
    assert.ok(mine > 25 && theirs > 15, `${mine}, ${theirs}`);
    assert.ok(late < 0.09, `others are ${late.toFixed(3)} s off the beat`);
    const notes = Array.from({ length: stepAt(host.g.t) + 1 }, (_, s) => +cue(0, s)).reduce((x, y) => x + y);
    assert.ok(there <= notes + 1 && there >= notes * 0.85, `${there} shots for ${notes} notes`);
  });
  test(`${song.name}: ` + 'late news of a shot is put on the note it was for', () => {
    const t = INTRO + 16 * STEP;
    assert.ok(Math.abs(noteBefore(3, t + 0.15) - t) < 1e-9);
  });
  test(`${song.name}: ` + 'everybody hops, landing on the beat, and a shot has to follow them up', () => {
    assert.ok(hopAt(INTRO) < 1e-9 && hopAt(INTRO + 8 * STEP) < 1e-6 && Math.max(hopAt(INTRO + 2 * STEP), hopAt(INTRO + 4 * STEP)) > 0.55);
    const at = (beats, up) => {
      const g = start();
      Object.assign(g.ents[1], { bot: true, think: 9, aim: null, field: null, x: 0, z: 12, y: 0, shield: 0 });
      g.t = INTRO + beats * 4 * STEP * song.pulse - DT;
      step(g, { ...idle, w: 0 }, DT);
      Object.assign(g.ents[0], { x: 10, z: 5, y: 0 });
      Object.assign(g.ents[1], { x: 10, z: 0, y: 0, yaw: 1.57 });
      g.past = [];
      g.events.length = 0;
      rail(g, g.ents[0], [0, Math.sin(up), -Math.cos(up)]);
      return g.events.some((e) => e.type === 'cod');
    };
    const low = Math.atan2(0.45 - 1.15, 5), high = Math.atan2(1.6 - 1.15, 5);
    assert.deepEqual([at(8, low), at(8, high), at(8.5, low), at(8.5, high)], [true, false, false, true]);
  });
  test(`${song.name}: ` + 'no weapon is left without its instrument for long', () => {
    for (let s = 0; s < song.bars * 16; s += 16) assert.ok(playing(s).length > 1 && !playing(s).includes(2));
  });
}
test('the lights stay well under three pulses a second', () => {
  for (const q of SONGS) assert.ok(q.bpm / 60 / q.pulse < 2.5);
});

test('every weapon you can hold in a party has an instrument', () => {
  const { arms } = played(cleanRules({ mode: 'party' }));
  WEAPONS.forEach((w, i) => assert.ok(BAND[i] || !((arms >> i) & 1), w.name));
});
