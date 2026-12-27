import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLevel, newPlayer, step } from '../core.js';
import { SONGS, levelBeats, parseTrack } from '../songs.js';

/** Play a level, tapping `offset(beat)` beats away from each obstacle's beat. */
function play(song, offset) {
  const beats = levelBeats(song);
  const level = buildLevel(beats);
  const taps = [...beats].flatMap((c, b) => ('sd12g'.includes(c) ? [b + offset(b)] : []));
  const p = newPlayer();
  while (!p.dead && !p.won) step(p, level, taps.some((t) => p.beat >= t && p.beat < t + 0.1));
  return p;
}

for (const song of SONGS) {
  const beats = levelBeats(song).length;
  const end = (t) => { const l = parseTrack(t).at(-1); return l.at + l.len; };

  test(`${song.title}: tune, chords and level are the same length`, () => {
    assert.equal(end(song.tune), beats);
    assert.equal(end(song.chords), beats);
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
    const level = buildLevel(levelBeats(song));
    while (!p.dead && !p.won) step(p, level, true);
    assert.ok(p.dead);
  });
}
