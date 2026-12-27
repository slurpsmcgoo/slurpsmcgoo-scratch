import { buildLevel } from './core.js';
import { VERDI_BARS } from './verdi.js';

// Tunes and levels. All the compositions are in the public domain, and the
// audio is synthesised live (audio.js), so no recording is used either.
//
// tune:   "NOTE beats" pairs. R is a rest.
// chords: "NAME beats" pairs.
// level:  one character per beat, spaces ignored:
//   .  nothing            s  spike            d  double spike
//   1  step up to a height-1 roof     2  step up to a height-2 roof
//   0  roof ends, you land on this beat  g  gap in the roof
//   b  bell pad (bounces you automatically)
//   u  hanging beam: don't jump       h  high arrow: don't jump
//   w  shockwave from the bass drum: jump it (heavy gravity only)
//   c  comet: its height follows the melody. A low note means jump it, a high
//      note means stay down
//   a  low arrow: jump it             o  the archer: jump and land on his head
//   Arrows (a, h) belong to the next o. Archers need open ground.
// Every s, d, 1, 2, g, a and o is cleared by tapping exactly on its own beat, and that
// beat must start a melody note (tested), so the taps play the tune.

const repeat = (text, n) => Array(n).fill(text).join(' ');

const JINGLE_VERSE = `
  G4 1 E5 1 D5 1 C5 1  G4 3 G4 .5 G4 .5  G4 1 E5 1 D5 1 C5 1  A4 4
  A4 1 F5 1 E5 1 D5 1  B4 4  G5 1 G5 1 F5 1 D5 1  E5 4
  G4 1 E5 1 D5 1 C5 1  G4 4  G4 1 E5 1 D5 1 C5 1  A4 3 A4 1
  A4 1 F5 1 E5 1 D5 1  G5 1 G5 1 G5 1 G5 1  A5 1 G5 1 F5 1 D5 1  C5 2 G5 2`;
const JINGLE_CHORUS = `
  E5 1 E5 1 E5 2  E5 1 E5 1 E5 2  E5 1 G5 1 C5 1.5 D5 .5  E5 4
  F5 1 F5 1 F5 1.5 F5 .5  F5 1 E5 1 E5 1 E5 .5 E5 .5  E5 1 D5 1 D5 1 E5 1  D5 2 G5 2
  E5 1 E5 1 E5 2  E5 1 E5 1 E5 2  E5 1 G5 1 C5 1.5 D5 .5  E5 4
  F5 1 F5 1 F5 1.5 F5 .5  F5 1 E5 1 E5 1 E5 .5 E5 .5  G5 1 G5 1 F5 1 D5 1  C5 4`;

const DECK = `
  G5 1.5 F5 .5 E5 1 D5 1  C5 1 D5 1 E5 1 C5 1
  D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5  C5 1 B4 1 C5 2
  G5 1.5 F5 .5 E5 1 D5 1  C5 1 D5 1 E5 1 C5 1
  D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5  C5 1 B4 1 C5 2
  D5 1.5 E5 .5 F5 1 D5 1  E5 1.5 F5 .5 G5 1 D5 1
  E5 .5 F#5 .5 G5 1 A5 .5 B5 .5 C6 1  B5 1 A5 1 G5 2
  G5 1.5 F5 .5 E5 1 D5 1  C5 1 D5 1 E5 1 C5 1
  A5 .5 A5 .5 A5 .5 A5 .5 G5 1.5 F5 .5  E5 1 D5 1 C5 2`;
const DECK_CHORDS = `
  C 8 G 2 C 2 G 2 C 2  C 8 G 2 C 2 G 2 C 2
  G 4 C 2 G 2 C 2 D 2 G 1 D 1 G 2  C 8 F 2 C 2 G 2 C 2`;

const REST = `
  E4 1  E4 1 B4 1 B4 1 A4 1  G4 1 F#4 1 E4 1 D4 1  E4 1 F#4 1 G4 1 A4 1  B4 3
  E4 1  E4 1 B4 1 B4 1 A4 1  G4 1 F#4 1 E4 1 D4 1  E4 1 F#4 1 G4 1 A4 1  B4 3
  B4 1  C5 1 A4 1 B4 1 C5 1  D5 1 E5 1 B4 1 A4 1  G4 1 E4 1 F#4 1 G4 1  A4 2 G4 1 A4 1
  B4 2 C5 1 B4 1  B4 1 A4 1 G4 1 F#4 1  E4 2 G4 .5 F#4 .5 E4 1  A4 2 G4 1 A4 1
  B4 1 C5 1 D5 1 E5 1  B4 1 A4 1 G4 1 F#4 1  E4 3`;
const REST_CHORDS = `
  Em 9 C 4 B 4  Em 8 C 4 B 4
  Am 4 G 4 Em 4 D 4  G 4 B 4 Em 4 Am 4  G 4 B 4 Em 3`;

// The A phrase climbs from the key note; B is the same shape a fifth higher.
const KING_A = `
  B3 .5 C#4 .5 D4 .5 E4 .5 F#4 .5 D4 .5 F#4 1  F4 .5 C#4 .5 F4 1 E4 .5 C4 .5 E4 1
  B3 .5 C#4 .5 D4 .5 E4 .5 F#4 .5 D4 .5 F#4 .5 B4 .5  A4 .5 F#4 .5 D4 .5 F#4 .5 A4 2`;
const KING_B = `
  F#4 .5 G#4 .5 A#4 .5 B4 .5 C#5 .5 A#4 .5 C#5 1  D5 .5 A#4 .5 D5 1 C#5 .5 A#4 .5 C#5 1
  F#4 .5 G#4 .5 A#4 .5 B4 .5 C#5 .5 A#4 .5 C#5 1  D5 .5 A#4 .5 D5 1 C#5 2`;
const octaveUp = (tune) => tune.replace(/([A-G]#?)(\d)/g, (_, n, o) => n + (Number(o) + 1));
const KING_RUN = 'B4 .5 C#5 .5 D5 .5 E5 .5 F#5 .5 D5 .5 F#5 1';
const KING_A_CHORDS = 'Bm 4 C# 2 C 2 Bm 4 D 4';
const KING_B_CHORDS = 'F# 4 Gm 2 F# 2 F# 4 Gm 2 F# 2';

export const SONGS = [
  {
    id: 'jingle',
    title: 'Jingle Bells',
    credit: 'James Lord Pierpont, 1857',
    grade: 'Easy',
    bpm: 144,
    tune: JINGLE_VERSE + JINGLE_CHORUS,
    chords: 'C 12 F 8 G 8 C 16 F 8 G 8 C 4  C 16 F 4 C 4 D 4 G 4 C 16 F 4 C 4 G 4 C 4',
    level: `
      .... .... s.s. s...  s.s. b... s.s. s.u.
      s.s. s.u. 1.s. s...  s.s. s.s. s.0. s.s.
      s.s. s.s. s.s. b...  1.s. s.s. s.0. s.s.
      s.s. s.s. 1.2. s.u.  s.0. s.s. s.s. ....`,
    skies: ['#101a4a,#3b4fa0', '#2a1147,#a0467f'],
  },
  {
    id: 'deck',
    title: 'Deck the Halls',
    credit: 'Traditional Welsh, 1700s',
    grade: 'Medium',
    bpm: 152,
    tune: repeat(DECK, 2),
    chords: repeat(DECK_CHORDS, 2),
    level: `
      .... .... s.s. sss.  s.s. s.s. s.s. sss.
      1.s. s.s. s.0. sss.  s.su d.s. b... sss.
      s.su d.d. s.su sss.  1.s. g.s. s.0. sss.
      1.2. s.s. g.0. sss.  d.s. d.d. b... ....`,
    skies: ['#06302f,#2b8a6b', '#3a0f1d,#b04a3f'],
  },
  {
    id: 'rest',
    title: 'God Rest Ye Merry',
    credit: 'Traditional English, 1700s',
    grade: 'Hard',
    bpm: 164,
    tune: repeat(REST, 2),
    chords: repeat(REST_CHORDS, 2),
    level: `.
      .... .... s.s. s..s  s.ss s.s. 1.s. s..s
      2.s. g.s. s.0. s.ss  b.ss s.d. s.ss b.ss
      d.d. ssss ...s
      s.ss dus. 1.ss s..s  2.s. g.g. s.0. s..s
      d.ss sud. ssss b.ss  b.ss d.d. s.ss b.ss
      d.ss ssss ...`,
    skies: ['#0b0b24,#4a3f86', '#1f0826,#7d2f6b'],
  },
  {
    id: 'king',
    title: 'In the Hall of the Mountain King',
    credit: 'Edvard Grieg, 1875',
    grade: 'Extra hard',
    bpm: 100,
    endBpm: 196, // speeds up evenly all the way through
    journey: true, // scenery.js draws this one
    tune: [KING_A, KING_A, KING_B, KING_B, ...[KING_A, KING_A, KING_B, KING_B, KING_A, KING_A].map(octaveUp), KING_RUN, KING_RUN, 'B5 2 B5 2 B5 4'].join(' '),
    chords: [KING_A_CHORDS, KING_A_CHORDS, KING_B_CHORDS, KING_B_CHORDS, KING_A_CHORDS, KING_A_CHORDS, KING_B_CHORDS, KING_B_CHORDS, KING_A_CHORDS, KING_A_CHORDS, 'Bm 16'].join(' '),
    level: `
      .... .... s.s. s...  s.s. s.u. s.s. sss.
      1.s. s.s. 2.s. s.s.  g.s. s.g. s.0. sss.
      s.ss u.s. a.a. o.s.  s.d. suss s.u. d.s.
      1.2. g.s. s.g. s.0.  b.s. a.aa h.a. o.s.
      d.ss u.d. ssss sss.  s.a. aaha aah. o.d.
      ssus d.d. s... ....`,
    skies: ['#58b4ea,#fdf0b8', '#0a0406,#9a200a'],
  },
  {
    id: 'verdi',
    title: 'Dies Irae',
    credit: 'Giuseppe Verdi, Requiem, 1874',
    grade: 'Extra hard',
    bpm: 160, // Verdi's marking: 80 half notes a minute
    scene: 'space', // space.js draws this one
    // Bars 1 to 61, then the opening again (as Verdi brings it back) and a last chord.
    score: [...VERDI_BARS, ...VERDI_BARS.slice(10, 20), VERDI_BARS[0]],
    checkpoints: [40, 80, 120, 152, 176, 212, 244],
    // Hop length in beats, then how many beats it lasts. 2 is half gravity, .5 is double.
    // Hammered chords are heavy, held notes are light.
    wells: '.5 8 1 8 2 16 1 8  .5 8 1 8 2 16 1 40  2 8 1 24 2 8 .5 16 1 8  2 20 1 32 2 16  .5 8 1 8 2 16 1 12',
    loud: '10 8 8 8 9 16 8 8  10 8 8 8 9 16 8 8  7 32 5 8 8 24 10 8 7 16 8 8  9 36 4 16 2 16  10 8 8 8 9 16 10 12', // out of 10
    level: `
      ..s. s.s.  s.s. s.ss  s.s. ...c ..s. s.s.  s.ss s.s.
      swsw swsw  s.s. s.ss  s.s. u..c ..s. s.s.  s.ss ss..
      .s.s .s.s ssss s..s  .s.s .d.s ssss s...
      s.s. u.s.  s.ss ..c.  s.ss ..c.  s.ss ..c.  s.s. .s..
      s... ss.. ss.s ss..  s.s. ssss
      s.s.  c.s. s.u. c.s. s...  s.ss s.c. s.ss s...
      s... s.u. s... s.c.  s.s. u.s. s.s. s...
      swsw swsw  s.ss ssss  s.s. u..c ..s. s.s.  s.ss ssss
      s...`,
    skies: ['#05060f,#1b1640', '#05060f,#5e1026'],
  },
];

/** "NAME beats NAME beats" → [{ name, at, len }] */
export function parseTrack(text) {
  const words = text.trim().split(/\s+/);
  const out = [];
  let at = 0;
  for (let i = 0; i < words.length; i += 2) {
    const len = Number(words[i + 1]);
    if (!(len > 0)) throw new Error(`Bad length after ${words[i]} at beat ${at}`);
    out.push({ name: words[i], at, len });
    at += len;
  }
  return out;
}

export const levelBeats = (song) => song.level.replace(/\s/g, '');

const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (note) => {
  const [, l, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note);
  return 12 * (Number(octave) + 1) + SEMITONE[l] + (sharp ? 1 : 0);
};

/** One packed line of a score bar → [{ at, len, midi }], see verdi.js. */
const unpack = (text, bar) =>
  text.split(' ').filter(Boolean).flatMap((token) => {
    const [start, len, keys] = token.split(':');
    return keys.split('+').map((k) => ({ at: bar * 4 + Number(start), len: Number(len), midi: Number(k) }));
  });
/** All the notes of a scored song: part 0 orchestra, 1 choir, 2 leading line. */
export const scorePart = (song, part) => song.score.flatMap((bar, i) => unpack(bar[part], i));
/** The tune as [{ at, len, midi }], whichever way the song is written. */
export const leadLine = (song) =>
  song.score ? scorePart(song, 2) : parseTrack(song.tune).filter((n) => n.name !== 'R').map((n) => ({ at: n.at, len: n.len, midi: midi(n.name) }));

/** The playable level of a song, with everything the music decides filled in. */
export function levelFor(song) {
  const line = leadLine(song);
  const wells = song.wells ? parseTrack(song.wells).map((w) => ({ at: w.at, len: w.len, hop: Number(w.name) })) : [];
  // D5 divides the leading line's high side from its low side.
  const isHigh = (beat) => line.findLast((n) => n.at <= beat).midi >= 74;
  return buildLevel(levelBeats(song), { wells, isHigh });
}
