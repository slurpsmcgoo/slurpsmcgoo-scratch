// Cod party: the songs, as scores. The band (techno.js) plays one and the weapons (sim.js) fire from
// it, so the two can't drift apart. Each weapon is one instrument. Pure.
// Notes that come often belong to weak weapons, and rare ones to strong weapons.
/** In the order of WEAPONS. */
export const BAND = [
  { name: 'Hi-hats', short: 'Hats' }, { name: 'Siren', short: 'Siren' }, { name: 'Chord stabs', short: 'Stabs' }, { name: 'Kick drum', short: 'Kick' },
  { name: 'Claps', short: 'Claps' }, { name: 'Synth pad', short: 'Pad' }, { name: 'Bassline', short: 'Bass' },
];
const [HATS, SIREN, STABS, KICK, CLAPS, PAD, BASS] = [0, 1, 2, 3, 4, 5, 6];
/** In the song, but nobody's weapon. */
export const BACKING = [STABS];
const HOP = 0.6; // metres

/** bpm: beats a minute. lead: sixteenths a railcod hums before its note. open: bars of introduction, while the DJ
 *  explains. pulse: beats to a hop and to a pulse of the lights; keep pulses under three a second. root: the
 *  lowest note, in hertz. plan: how many bars, and who plays. score(w, s, bar, part, quiet): what an instrument
 *  does on sixteenth s of a bar: nothing, or { note, loud, first }. */
function song({ id, name, kit, bpm, lead, open, pulse, root, plan, chords, score, ghosts = () => 0 }) {
  const STEP = 60 / bpm / 4, BAR = 16 * STEP, INTRO = open * BAR, bars = plan.reduce((n, [b]) => n + b, 0);
  const last = bars - plan.at(-1)[0]; // a tie: play the last part again until somebody leads
  const barOf = (step) => { const b = Math.floor(step / 16); return b < bars ? b : last + ((b - last) % (bars - last)); };
  const partOf = (bar) => { for (const [i, [n]] of plan.entries()) { if (bar < n) return i; bar -= n; } return plan.length - 1; };
  const at = (step) => plan[partOf(barOf(Math.max(0, step)))][1];
  const phase = (t) => { const b = (t - INTRO) / STEP / 4 / pulse; return b - Math.floor(b); };
  const self = {
    id, name, kit, bpm, lead, pulse, root, plan, bars, STEP, BAR, INTRO, open,
    LENGTH: bars * BAR, // seconds
    /** Which sixteenth it is at a time in the match. Below 0 during the introduction. */
    stepAt: (t) => Math.floor((t - INTRO) / STEP + 1e-6),
    /** Which weapons play at a step. */
    playing: (step) => at(step).filter((w) => !BACKING.includes(w)),
    /** Is it a part without a kick drum? */
    quiet: (step) => step >= 0 && !at(step).includes(KICK),
    chordAt: (step) => chords[Math.floor(barOf(Math.max(0, step)) / 2) % chords.length],
    /** What an instrument does on a sixteenth: null for nothing, or { note, loud, first }. */
    noteAt(w, step) {
      if (step < 0) return null;
      const bar = barOf(step), part = partOf(bar);
      return plan[part][1].includes(w) ? score(w, step % 16, bar, part, self.quiet(step)) || null : null;
    },
    /** Soft strokes on the snare between the others, only to be heard: how loud. */
    ghostAt: (step) => (step >= 0 && self.noteAt(KICK, step - (step % 16)) ? ghosts(step % 16, barOf(step)) : 0),
    /** When the last note of an instrument was, at or before t. For showing late news of a shot on its beat. */
    noteBefore(w, t) {
      const step = self.stepAt(t);
      for (let s = step; s > step - 6 && s >= 0; s--) if (self.noteAt(w, s)) return INTRO + s * STEP;
      return t;
    },
    /** Does weapon w start to fire at this step? A railcod has to start humming before its note. */
    cue: (w, step) => step >= 0 && !!self.noteAt(w, w === SIREN ? step + lead : step),
    /** How far off the ground everybody is: landing on the beat. */
    hopAt: (t) => { const f = phase(t); return 4 * HOP * f * (1 - f); },
    /** 1 on each pulse, fading until the next. For lights and dancing. */
    beatAt: (t) => (1 - phase(t)) ** 2,
    pulseAt: (t) => Math.floor((t - INTRO) / STEP / 4 / pulse),
  };
  return self;
}

const LINE = [null, 0, 0, 12, null, 0, 0, 3, null, 0, 0, 12, null, 0, 7, 10]; // semitones above the lowest note
const TURN = [null, 0, 0, 12, null, 3, 3, 15, null, 5, 5, 17, null, 7, 10, 12];
const techno = song({
  id: 'techno', name: 'Net Gain (techno)', kit: 'techno', bpm: 128, lead: 7, open: 6, pulse: 1, root: 55,
  plan: [
    [4, [HATS, KICK]],
    [8, [HATS, KICK, BASS]],
    [8, [HATS, KICK, BASS, CLAPS, STABS]],
    [8, [PAD, HATS, STABS, SIREN]], // the floor drops out
    [16, [HATS, KICK, BASS, CLAPS, STABS, SIREN]],
    [8, [PAD, BASS, HATS, CLAPS]],
    [16, [HATS, KICK, BASS, CLAPS, STABS, SIREN, PAD]],
  ],
  chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, 0, 3], [-2, 2, 5, 9]], // A minor, F, C and G, all round the same A
  score(w, s, bar, part, quiet) {
    if (w === HATS) return s % 4 === 2 ? { loud: 1 } : s % 4 === 3 && part > 0 && !quiet && { loud: 0.45 };
    if (w === KICK) return s % 4 === 0 && { loud: 1 };
    if (w === CLAPS) return (s === 4 || s === 12 || (bar % 8 === 7 && s === 15)) && { loud: 1 };
    if (w === BASS) { const note = (bar % 4 === 3 ? TURN : LINE)[s]; return note !== null && { note, loud: s % 4 === 3 ? 1 : 0.8 }; }
    if (w === STABS) return s === (bar % 2 ? 6 : 3) && { loud: 1 };
    if (w === SIREN) return bar % 2 === 0 && s === 0 && { loud: 1 };
    return bar % 2 === 0 && { loud: 1, first: s === 0 }; // the pad, held for a bar: a microwave runs all through it
  },
});

// Drum and bass: the drums rush, and the bass takes its time. Everybody hops at half speed.
const ROLL = [{ 0: 0, 3: 0, 6: 12, 8: 0, 11: 3, 14: -2 }, { 0: 0, 3: 0, 6: 10, 8: 7, 11: 3, 14: 0 }, { 0: 0, 3: 0, 6: 12, 8: 0, 11: 3, 14: 5 }, { 0: -4, 3: -4, 6: 8, 8: -2, 11: -2, 14: 10 }];
const breaks = song({
  id: 'breaks', name: 'Drum and Bait (drum and bass)', kit: 'breaks', bpm: 174, lead: 9, open: 8, pulse: 2, root: 43.65,
  plan: [
    [8, [HATS, KICK, CLAPS]],
    [16, [HATS, KICK, CLAPS, BASS, STABS]],
    [8, [HATS, KICK, CLAPS, BASS, STABS, SIREN]],
    [12, [PAD, HATS, STABS, SIREN]],
    [24, [HATS, KICK, CLAPS, BASS, STABS, SIREN]],
    [8, [PAD, HATS, BASS]],
    [16, [HATS, KICK, CLAPS, BASS, STABS, SIREN, PAD]],
  ],
  chords: [[0, 3, 7, 14], [-4, 0, 3, 10], [-7, -4, 0, 7], [-2, 2, 5, 12]], // F minor and its neighbours
  score(w, s, bar, part, quiet) {
    if (w === HATS) return s % 2 === 0 ? { loud: s % 4 === 2 ? 1 : 0.5 } : !quiet && part > 0 && s % 8 === 7 && { loud: 0.4 };
    if (w === KICK) return (s === 0 || s === 10 || (bar % 2 === 1 && s === 7)) && { loud: 1 };
    if (w === CLAPS) return (s === 4 || s === 12) && { loud: 1 }; // the snare
    if (w === BASS) { const note = ROLL[bar % 4][s]; return note !== undefined && { note, loud: s === 6 || s === 14 ? 0.8 : 1 }; }
    if (w === STABS) return (s === (bar % 2 ? 10 : 2) || (bar % 4 === 3 && s === 13)) && { loud: 1 };
    if (w === SIREN) return bar % 2 === 0 && s === 0 && { loud: 1 };
    return bar % 2 === 0 && { loud: 1, first: s === 0 };
  },
  ghosts: (s, bar) => (s === 7 || s === 9 ? 0.22 : s === 15 ? (bar % 4 === 3 ? 0.6 : 0.28) : bar % 8 === 7 && s === 14 ? 0.45 : 0),
});

export const SONGS = [techno, breaks];
export const songOf = (id) => SONGS.find((s) => s.id === id) ?? techno;
