// Cod party: the song, as a score. The band (techno.js) plays it and the weapons (sim.js) fire from
// it, so the two can't drift apart. Each weapon is one instrument. Pure.
// Notes that come often belong to weak weapons, and rare ones to strong weapons.
export const BPM = 128;
export const STEP = 60 / BPM / 4; // a sixteenth, in seconds
export const BAR = 16 * STEP;
export const INTRO = 6 * BAR; // the DJ explains, and nobody can fire
export const LEAD = 7; // sixteenths a railcod hums before its note
/** In the order of WEAPONS. */
export const BAND = [
  { name: 'Hi-hats', short: 'Hats' }, { name: 'Siren', short: 'Siren' }, { name: 'Chord stabs', short: 'Stabs' }, { name: 'Kick drum', short: 'Kick' },
  { name: 'Claps', short: 'Claps' }, { name: 'Synth pad', short: 'Pad' }, { name: 'Bassline', short: 'Bass' },
];
const [HATS, SIREN, STABS, KICK, CLAPS, PAD, BASS] = [0, 1, 2, 3, 4, 5, 6];
/** The song: how many bars, and who plays. */
export const PLAN = [
  [4, [HATS, KICK]],
  [8, [HATS, KICK, BASS]],
  [8, [HATS, KICK, BASS, CLAPS, STABS]],
  [8, [PAD, HATS, STABS, SIREN]], // the floor drops out
  [16, [HATS, KICK, BASS, CLAPS, STABS, SIREN]],
  [8, [PAD, BASS, HATS, CLAPS]],
  [16, [HATS, KICK, BASS, CLAPS, STABS, SIREN, PAD]],
];
export const BARS = PLAN.reduce((n, [b]) => n + b, 0);
export const LENGTH = BARS * BAR; // seconds
const LAST = BARS - PLAN.at(-1)[0]; // a tie: play the last part again until somebody leads
/** Which sixteenth it is at a time in the match. Below 0 during the intro. */
export const stepAt = (t) => Math.floor((t - INTRO) / STEP + 1e-6);
const barOf = (step) => { const b = Math.floor(step / 16); return b < BARS ? b : LAST + ((b - LAST) % (BARS - LAST)); };
const partOf = (bar) => { for (const [i, [n]] of PLAN.entries()) { if (bar < n) return i; bar -= n; } return PLAN.length - 1; };
/** In the song, but nobody's weapon. */
export const BACKING = [STABS];
/** Which weapons play at a step. */
export const playing = (step) => PLAN[partOf(barOf(Math.max(0, step)))][1].filter((w) => !BACKING.includes(w));
/** Is it a part without a kick drum? */
export const quiet = (step) => step >= 0 && !playing(step).includes(KICK);

// Semitones above the bass's low A.
const LINE = [null, 0, 0, 12, null, 0, 0, 3, null, 0, 0, 12, null, 0, 7, 10];
const TURN = [null, 0, 0, 12, null, 3, 3, 15, null, 5, 5, 17, null, 7, 10, 12];
const CHORDS = [[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, 0, 3], [-2, 2, 5, 9]]; // A minor, F, C and G, all round the same A
export const chordAt = (step) => CHORDS[(Math.floor(barOf(Math.max(0, step)) / 2)) % 4];

/** What an instrument does on a sixteenth: null for nothing, or { note, loud, first }. */
export function noteAt(w, step) {
  if (step < 0) return null;
  const bar = barOf(step), s = step % 16, part = partOf(bar);
  if (!PLAN[part][1].includes(w)) return null;
  if (w === HATS) return s % 4 === 2 ? { loud: 1 } : s % 4 === 3 && part > 0 && !quiet(step) ? { loud: 0.45 } : null;
  if (w === KICK) return s % 4 === 0 ? { loud: 1 } : null;
  if (w === CLAPS) return s === 4 || s === 12 || (bar % 8 === 7 && s === 15) ? { loud: 1 } : null;
  if (w === BASS) { const note = (bar % 4 === 3 ? TURN : LINE)[s]; return note === null ? null : { note, loud: s % 4 === 3 ? 1 : 0.8 }; }
  if (w === STABS) return s === (bar % 2 ? 6 : 3) ? { loud: 1 } : null;
  if (w === SIREN) return bar % 2 === 0 && s === 0 ? { loud: 1 } : null;
  if (w === PAD) return bar % 2 === 0 ? { loud: 1, first: s === 0 } : null; // held for a bar: a microwave runs all through it
  return null;
}
/** When the last note of an instrument was, at or before t. For showing late news of a shot on its beat. */
export function noteBefore(w, t) {
  const step = stepAt(t);
  for (let s = step; s > step - 6 && s >= 0; s--) if (noteAt(w, s)) return INTRO + s * STEP;
  return t;
}
const HOP = 0.6; // metres
/** How far off the ground everybody is: one hop to a beat, landing on it. */
export const hopAt = (t) => { const b = (t - INTRO) / STEP / 4, f = b - Math.floor(b); return 4 * HOP * f * (1 - f); };
/** 1 on each beat, fading until the next. For lights and dancing. */
export const beatAt = (t) => { const b = (t - INTRO) / STEP / 4, f = b - Math.floor(b); return (1 - f) ** 2; };
