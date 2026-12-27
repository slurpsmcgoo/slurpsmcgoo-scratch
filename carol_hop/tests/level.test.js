import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLevel, hopHeight, makeBot, newPlayer, step } from '../core.js';
import { SONGS, leadLine, levelBeats, levelFor, parseTrack, scorePart } from '../songs.js';
import { makeTempo } from '../tempo.js';

const TAP_MEMORY = 0.2; // 61 ms at the fastest tempo; the game allows at least 90

test('tempo: beats and seconds convert both ways, and speed only climbs', () => {
  const t = makeTempo(100, 196, 176);
  for (let b = -2; b <= 176; b += 0.5) {
    assert.ok(Math.abs(t.beatAt(t.timeAt(b)) - b) < 1e-9);
    if (b > 0) assert.ok(t.timeAt(b + 1) - t.timeAt(b) < t.timeAt(b) - t.timeAt(b - 1));
    const h = 1e-4; // the slope of timeAt must match the stated tempo
    if (b > 0 && b < 176) assert.ok(Math.abs((t.timeAt(b + h) - t.timeAt(b - h)) / (2 * h) - 60 / t.bpmAt(b)) < 1e-6);
  }
  assert.equal(makeTempo(120).timeAt(4), 2);
});

/** Play a level, tapping `offset(beat)` beats away from each obstacle's beat. */
function play(song, offset, pads = false) {
  const level = levelFor(song);
  const bells = pads ? [...levelBeats(song)].flatMap((c, b) => (c === 'b' ? [b] : [])) : [];
  const taps = [...level.lights.map((l) => l.beat), ...bells].sort((a, b) => a - b).map((b) => b + offset(b));
  const p = newPlayer();
  let next = 0;
  while (!p.dead && !p.won) {
    // Like the game: a tap is remembered for TAP_MEMORY beats and used once.
    while (next < taps.length && p.beat > taps[next] + TAP_MEMORY) next++;
    const jumps = p.jumps;
    step(p, level, p.beat >= taps[next]);
    if (p.jumps > jumps) next++;
  }
  return p;
}

/** Tap on the given beats of a small made-up level. */
function mini(beats, taps) {
  const level = buildLevel(beats);
  const p = newPlayer();
  while (!p.dead && !p.won) step(p, level, taps.some((t) => p.beat >= t && p.beat < t + 0.1));
  return p;
}
test('beams and high arrows: safe on the ground, deadly to jump into', () => {
  assert.ok(mini('..u...', []).won);
  assert.ok(mini('..u...', [2]).dead);
  assert.ok(mini('..h.o...', [4]).won);
  assert.ok(mini('..h.o...', [2, 4]).dead);
});
test('low arrows: must be jumped', () => {
  assert.ok(mini('..a.o...', [2, 4]).won);
  assert.ok(mini('..a.o...', [4]).dead);
});
test('gravity: hop length and height both scale as 1/g, and every hop lands on the beat', () => {
  for (const hop of [0.5, 1, 2]) {
    const level = buildLevel('........', { wells: [{ at: 0, len: 8, hop }] });
    const p = newPlayer();
    let top = 0;
    let landed = 0;
    while (!p.won) {
      const was = p.grounded;
      step(p, level, p.beat >= 2 && p.jumps === 0);
      top = Math.max(top, p.y);
      if (p.grounded && !was) landed = p.beat;
    }
    assert.ok(Math.abs(top - hopHeight(hop)) < 0.05, `height ${top} for hop ${hop}`);
    assert.ok(Math.abs(landed - 2 - hop) < 0.02, `landed at ${landed} for hop ${hop}`);
  }
});
test('Dies Irae: wells, loudness and level agree, and nobody is aloft across a border', () => {
  const song = SONGS.find((s) => s.id === 'verdi');
  const level = levelFor(song);
  for (const t of [song.wells, song.loud]) { const l = parseTrack(t).at(-1); assert.equal(l.at + l.len, level.length); }
  for (const l of level.lights) {
    const w = level.wells.findLast((k) => k.at <= l.beat);
    assert.ok(l.beat + l.hop <= w.at + w.len, `hop at ${l.beat} crosses a border`);
  }
});
test('Dies Irae: every checkpoint can be finished from, and its run-up is safe', () => {
  const song = SONGS.find((s) => s.id === 'verdi');
  const level = levelFor(song);
  for (const c of song.checkpoints) {
    const p = newPlayer(c - 2, c);
    const taps = level.lights.map((l) => l.beat).filter((b) => b >= c);
    while (!p.dead && !p.won) step(p, level, taps.some((t) => p.beat >= t && p.beat < t + 0.1));
    assert.ok(p.won, `from ${c} died at ${p.beat}`);
  }
});
test('comets: height follows the melody', () => {
  const at = (high, taps) => {
    const level = buildLevel('..c...', { isHigh: () => high });
    const p = newPlayer();
    while (!p.dead && !p.won) step(p, level, taps.some((t) => p.beat >= t && p.beat < t + 0.1));
    return p.won;
  };
  assert.deepEqual([at(false, [2]), at(false, []), at(true, []), at(true, [2])], [true, false, true, false]);
});
test('archer: landing on him wins, meeting his front loses', () => {
  for (const o of [-0.15, 0, 0.15]) {
    const p = mini('....o...', [4 + o]);
    assert.ok(p.won && p.down[0] !== undefined, `offset ${o}`);
  }
  assert.ok(mini('....o...', []).dead);
});

for (const song of SONGS) {
  const beats = levelBeats(song).length;
  const end = (t) => { const l = parseTrack(t).at(-1); return l.at + l.len; };
  const onsets = () => new Set((song.score ? [...scorePart(song, 0), ...scorePart(song, 1)] : leadLine(song)).map((n) => n.at));

  test(`${song.title}: tune, chords and level are the same length`, () => {
    if (song.score) return assert.equal(song.score.length * 4, beats);
    assert.equal(end(song.tune), beats);
    assert.equal(end(song.chords), beats);
  });
  test(`${song.title}: every tap falls on a note`, () => {
    const notes = onsets();
    for (const l of levelFor(song).lights) assert.ok(notes.has(l.beat), `no note on beat ${l.beat}`);
  });
  test(`${song.title}: tapping on bells as well still wins`, () => {
    for (const o of [-0.1, 0, 0.1]) { const p = play(song, () => o, true); assert.ok(p.won, `offset ${o} died at ${p.beat}`); }
  });
  test(`${song.title}: the bot plays it perfectly`, () => {
    const level = levelFor(song);
    const bot = makeBot(level);
    const p = newPlayer(-2);
    let used = 0;
    while (!p.dead && !p.won) {
      step(p, level, bot(p));
      if (p.jumps > used) {
        const off = Math.abs(p.beat - level.lights[used++].beat);
        assert.ok(off < 0.02, `${off} beats off at ${p.beat}`);
      }
    }
    assert.ok(p.won, `died at ${p.beat}`);
    assert.equal(used, level.lights.length);
  });
  test(`${song.title}: tapping on the beat wins`, () => assert.ok(play(song, () => 0).won));
  test(`${song.title}: tapping consistently early or late still wins`, () => {
    for (const o of [-0.1, -0.05, 0.05, 0.1]) {
      const p = play(song, () => o);
      assert.ok(p.won, `offset ${o} died at beat ${p.beat.toFixed(2)}`);
    }
  });
  test(`${song.title}: never tapping, or always holding, loses`, () => {
    assert.ok(play(song, () => 1e9).dead);
    const p = newPlayer();
    const level = levelFor(song);
    while (!p.dead && !p.won) step(p, level, true);
    assert.ok(p.dead);
  });
}
