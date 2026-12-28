// The band for Cod party: every sound made on the spot from the score in party.js.
// Works on any audio context, so a test can record it to a file.
import { BAND, BAR, STEP, chordAt, noteAt } from './party.js';

const A = 55; // the bass's low A
const pitch = (n) => A * 2 ** (n / 12);
const LEVEL = [0.62, 0.36, 0.5, 0.9, 0.85, 0.3, 0.52];

export function makeBand(ctx, out) {
  const now = () => ctx.currentTime;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const all = gain(1.15, out), press = ctx.createDynamicsCompressor();
  Object.assign(press.threshold, { value: -14 }); Object.assign(press.ratio, { value: 4 }); Object.assign(press.attack, { value: 0.004 }); Object.assign(press.release, { value: 0.14 });
  press.connect(all);
  const pump = gain(1, press); // everything but the drums makes room for the kick
  const drums = gain(1, press);
  const echo = ctx.createDelay(1), back = gain(0.38, echo), wetness = gain(0.5, pump);
  echo.delayTime.value = STEP * 3;
  echo.connect(back); echo.connect(wetness);
  const own = BAND.map((_, w) => gain(LEVEL[w], [0, 3, 4].includes(w) ? drums : pump));
  for (const w of [1, 2]) own[w].connect(echo);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  /** A gain that jumps to v at t and dies away over len. */
  const pluck = (t, v, len, to, rise = 0.002) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + rise + len); g.connect(to); return g; };
  const osc = (type, f, t, len, to, detune = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(to); o.start(t); o.stop(t + len); return o; };
  const filter = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const hiss = (t, len, to) => { const s = ctx.createBufferSource(); s.buffer = noise; s.connect(to); s.start(t, Math.random() * 0.4); s.stop(t + len); };

  function kick(t, k = 1) {
    const o = osc('sine', 165, t, 0.4, pluck(t, k, 0.34, own[3]));
    o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    hiss(t, 0.02, filter('highpass', 2500, 0.7, pluck(t, 0.35 * k, 0.012, own[3])));
    pump.gain.cancelScheduledValues(t);
    pump.gain.setValueAtTime(1 - 0.68 * k, t);
    pump.gain.linearRampToValueAtTime(1, t + 0.26);
  }
  function hat(t, loud) { const len = loud > 0.9 ? 0.11 : 0.035; hiss(t, len + 0.02, filter('highpass', loud > 0.9 ? 7200 : 9000, 0.8, pluck(t, loud, len, own[0]))); }
  function clap(t) {
    for (const [after, v, len] of [[0, 0.6, 0.012], [0.011, 0.6, 0.012], [0.023, 1, 0.16]]) hiss(t + after, len + 0.03, filter('bandpass', 1500, 1.1, pluck(t + after, v, len, own[4], 0.001)));
  }
  function bass(t, { note, loud }) {
    const f = filter('lowpass', 300, 11, pluck(t, loud, 0.13, own[6])), top = 420 + 1500 * loud * (0.55 + 0.45 * Math.sin(t * 0.42));
    f.frequency.setValueAtTime(top, t);
    f.frequency.exponentialRampToValueAtTime(170, t + 0.12);
    osc('sawtooth', pitch(note), t, 0.16, f);
    osc('sine', pitch(note % 12), t, 0.16, pluck(t, 0.5 * loud, 0.13, own[6]));
  }
  function stab(t, step) {
    const f = filter('lowpass', 2600, 3, pluck(t, 0.42, 0.24, own[2]));
    f.frequency.setValueAtTime(3400, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 0.24);
    for (const n of chordAt(step)) for (const c of [-9, 9]) osc('sawtooth', pitch(n + 36), t, 0.3, f, c);
  }
  /** The siren sweeps up while the railcods hum, and drops when they fire. */
  function siren(t) {
    const o = osc('square', 1760, t, 0.62, filter('bandpass', 1500, 1.4, pluck(t, 0.75, 0.55, own[1])));
    o.frequency.exponentialRampToValueAtTime(110, t + 0.5);
    osc('sawtooth', 220, t, 0.5, pluck(t, 0.35, 0.4, own[1])).frequency.exponentialRampToValueAtTime(55, t + 0.4);
  }
  function rise(t, len) {
    const g = ctx.createGain(), o = osc('sawtooth', 220, t, len, filter('lowpass', 2200, 2, g));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + len); g.gain.setValueAtTime(0.0001, t + len + 0.001);
    g.connect(own[1]);
    o.frequency.exponentialRampToValueAtTime(1760, t + len);
  }
  function pad(t, step, len, v = 1) {
    const g = ctx.createGain(), f = filter('lowpass', 500, 2, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3 * v, t + 0.12); g.gain.setValueAtTime(0.3 * v, t + len - 0.1); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.05);
    g.connect(own[5]);
    f.frequency.setValueAtTime(450, t);
    f.frequency.linearRampToValueAtTime(2600, t + len);
    for (const n of chordAt(step)) for (const c of [-11, 0, 11]) osc('sawtooth', pitch(n + 24), t, len + 0.06, f, c);
  }
  function sweep(t, len) { // into the first beat
    const g = ctx.createGain(), f = filter('bandpass', 400, 1.5, g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + len); g.gain.setValueAtTime(0.0001, t + len + 0.001);
    g.connect(drums);
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(7000, t + len);
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(f); s.start(t); s.stop(t + len);
  }
  return {
    ctx,
    /** Play one sixteenth of the song at time t. Below 0 is the intro. */
    play(step, t) {
      if (step < 0) {
        const s = step + 96, at = s % 16, bar = Math.floor(s / 16);
        if (at === 0 && bar % 2 === 0) pad(t, bar * 16, BAR * 2 - 0.05, 0.9);
        if (bar >= 2 && at % 4 === 2) hat(t, bar >= 4 ? 1 : 0.6);
        if (bar >= 4 && at % 4 === 0 && !(bar === 5 && at >= 8)) kick(t, 0.65);
        if (s === 64) sweep(t, BAR * 2);
        return;
      }
      if (noteAt(3, step)) kick(t);
      const h = noteAt(0, step); if (h) hat(t, h.loud);
      if (noteAt(4, step)) clap(t);
      const b = noteAt(6, step); if (b) bass(t, b);
      if (noteAt(2, step)) stab(t, step);
      if (noteAt(1, step + 7)) rise(t, STEP * 7);
      if (noteAt(1, step)) siren(t);
      if (noteAt(5, step)?.first) pad(t, step, BAR);
    },
    /** The instrument in our own hands is a little louder than the rest. */
    focus(w) { own.forEach((g, i) => g.gain.setTargetAtTime(LEVEL[i] * (i === w ? 1.45 : 0.85), now(), 0.05)); },
    stop() { all.gain.setTargetAtTime(0, now(), 0.25); setTimeout(() => all.disconnect(), 2500); },
  };
}
