// Live-synthesised band: music-box lead, bass, chords, sleigh bells and drum.
import { levelBeats, midi, parseTrack } from './songs.js';
import { loudness } from './space.js';
import { makeTempo } from './tempo.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const LOOKAHEAD = 0.25; // seconds of music queued ahead

let ctx, master, noise, bus, timer;
let events = [];
let next = 0;
let zero = 0; // audio time of beat 0
let tempo = makeTempo(120);
let muted = false;
let delay = 0; // extra seconds between scheduling a sound and the player hearing it
export const setDelay = (seconds) => { delay = seconds; };

/** Must be called from a tap: phones only allow sound after one. */
export function unlock() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // play even with the iPhone silent switch on
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const squash = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(squash).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
  } catch {
    ctx = null; // no audio: the game still runs, silently
  }
}

function ping(out, freq, at, len, vol, type = 'sine') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len + 0.02);
}
/** A few voices singing "ah". */
function sing(out, freq, at, len, vol) {
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 1300;
  f.Q.value = 2;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.03);
  g.gain.setValueAtTime(vol, at + Math.max(0.04, len - 0.06));
  g.gain.linearRampToValueAtTime(0.0001, at + len + 0.05);
  for (const cents of [-9, 0, 8]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = freq;
    o.detune.value = cents;
    o.connect(f);
    o.start(at);
    o.stop(at + len + 0.08);
  }
  f.connect(g).connect(out);
}
function hiss(out, at, len, vol, freq) {
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  f.type = 'highpass';
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(f).connect(g).connect(out);
  s.start(at);
  s.stop(at + len);
}
function kick(out, at, vol) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(140, at);
  o.frequency.exponentialRampToValueAtTime(45, at + 0.11);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.2);
}

function arrange(song) {
  const ev = [];
  const total = levelBeats(song).length;
  const beatLen = (b) => 60 / tempo.bpmAt(b);
  const add = (beat, play) => ev.push({ beat, play });
  if (song.scene === 'space') return arrangeChant(song, total, beatLen, add, ev);
  for (const n of parseTrack(song.tune)) {
    if (n.name === 'R') continue;
    const f = hz(midi(n.name) + 12);
    if (song.journey) {
      // Tiptoe plucks at first; louder, with a brassy edge, as it speeds up.
      const k = n.at / total;
      add(n.at, (t) => {
        const len = Math.max(0.16, n.len * beatLen(n.at) * (0.6 + 0.4 * k));
        ping(bus, f, t, len, 0.2 + 0.08 * k, 'triangle');
        ping(bus, f / 2, t, len, 0.16 + 0.08 * k, 'triangle');
        if (k > 0.35) ping(bus, f / 2, t, len, 0.09 * k, 'sawtooth');
      });
      continue;
    }
    add(n.at, (t) => {
      const len = Math.max(0.45, n.len * beatLen(n.at) * 1.3);
      ping(bus, f, t, len, 0.24);
      ping(bus, f / 2, t, len * 0.8, 0.13, 'triangle');
      ping(bus, f * 2.76, t, 0.13, 0.05);
    });
  }
  // The bow is part of the band: a twang on the beat of every shot.
  [...levelBeats(song)].forEach((c, b) => {
    if (c !== 'a' && c !== 'h') return;
    add(b, (t) => {
      ping(bus, c === 'a' ? 196 : 294, t, 0.12, 0.2, 'sawtooth');
      hiss(bus, t, 0.22, 0.2, 2200);
    });
  });
  const chords = parseTrack(song.chords);
  for (let b = 0; b < total; b++) {
    const c = chords.findLast((k) => k.at <= b);
    const root = midi(`${c.name.replace('m', '')}2`);
    const tones = [0, c.name.endsWith('m') ? 3 : 4, 7, 12];
    if (song.journey) {
      const k = b / total;
      const len = beatLen(b);
      add(b, (t) => {
        ping(bus, hz(root + (b % 2 ? 7 : 0)), t, len * 0.8, 0.22 + 0.06 * k, 'triangle');
        ping(bus, hz(root + 12), t, len * 0.5, 0.07 + 0.06 * k, 'triangle');
        kick(bus, t, (b % 2 ? 0.1 : 0.2) + 0.4 * k);
        if (k > 0.7 && b % 4 === 0) hiss(bus, t, 0.5, 0.12 * k, 3000);
      });
      add(b + 0.5, (t) => {
        for (const s of tones) ping(bus, hz(root + 24 + s), t, len * 0.4, 0.025 + 0.035 * k, 'triangle');
        if (k > 0.35) hiss(bus, t, 0.05, 0.08 * k, 6000);
      });
      continue;
    }
    add(b, (t) => {
      kick(bus, t, b % 2 ? 0.3 : 0.55);
      ping(bus, hz(root + (b % 2 ? 7 : 0)), t, beatLen(b) * 0.9, 0.24, 'triangle');
      hiss(bus, t, 0.05, 0.09, 7000);
    });
    add(b + 0.5, (t) => {
      hiss(bus, t, 0.09, 0.05, 8500);
      for (const s of tones) ping(bus, hz(root + 24 + s), t, 0.2, 0.035, 'triangle');
    });
  }
  return ev.sort((a, b) => a.beat - b.beat);
}

function arrangeChant(song, total, beatLen, add, ev) {
  const loud = parseTrack(song.loud);
  const wells = parseTrack(song.wells);
  const chords = parseTrack(song.chords);
  const len = beatLen(0);
  for (const n of parseTrack(song.tune)) {
    const k = loudness(loud, n.at);
    const f = hz(midi(n.name));
    add(n.at, (t) => {
      sing(bus, f, t, n.len * len * 0.92, 0.07 + 0.07 * k);
      sing(bus, f / 2, t, n.len * len * 0.92, 0.05 + 0.05 * k);
      ping(bus, f * 2, t, 0.4, 0.05 + 0.07 * k, 'triangle'); // a clear front edge to tap to
    });
  }
  for (let b = 0; b < total; b++) {
    const k = loudness(loud, b);
    const c = chords.findLast((x) => x.at <= b);
    const root = midi(`${c.name.replace('m', '')}2`);
    const well = wells.findLast((w) => w.at <= b);
    const heavy = well.name === '.5';
    add(b, (t) => {
      if (well.at === b && b) for (const [m, v] of [[1, 0.2], [2.4, 0.1], [3.9, 0.05]]) ping(bus, 147 * m, t, 2.2, v); // a bell at each border
      ping(bus, hz(root), t, len * 0.95, 0.1 + 0.12 * k, 'triangle');
      ping(bus, hz(root + 12), t, len * 0.6, 0.05 + 0.06 * k, 'triangle');
      if (heavy || k > 0.55 || b % 2 === 0) kick(bus, t, (b % 4 ? 0.2 : 0.35) + 0.35 * k);
      else hiss(bus, t, 0.04, 0.05, 6000);
      if (k > 0.75 && b % 4 === 0) {
        hiss(bus, t, 0.6, 0.12 * k, 2500);
        for (const s of [0, c.name.endsWith('m') ? 3 : 4, 7]) ping(bus, hz(root + 12 + s), t, 0.5, 0.05, 'sawtooth');
      }
    });
    if (heavy) add(b + 0.5, (t) => kick(bus, t, 0.35));
  }
  return ev.sort((a, b) => a.beat - b.beat);
}

function pump() {
  while (next < events.length && zero + tempo.timeAt(events[next].beat) < ctx.currentTime + LOOKAHEAD) {
    const e = events[next++];
    const t = zero + tempo.timeAt(e.beat);
    if (t >= ctx.currentTime - 0.02) e.play(Math.max(t, ctx.currentTime));
  }
}

/** A plain click track, for measuring the player's sound delay. */
export function startClicks(bpm, count) {
  const events = Array.from({ length: count }, (_, beat) => ({ beat, play: (t) => ping(bus, 1568, t, 0.12, 0.4) }));
  startSong({ bpm }, 2, events);
}
export function startSong(song, leadBeats, given) {
  stopSong();
  if (!ctx) return;
  tempo = makeTempo(song.bpm, song.endBpm, song.level ? levelBeats(song).length : 1);
  events = given || arrange(song);
  next = 0;
  bus = ctx.createGain();
  bus.connect(master);
  zero = ctx.currentTime - tempo.timeAt(-leadBeats);
  for (let b = -leadBeats; b < 0; b++) events.push({ beat: b, play: (t) => ping(bus, 1568, t, 0.12, 0.12) });
  events.sort((a, b) => a.beat - b.beat);
  pump();
  timer = setInterval(pump, 40);
}
export function stopSong(fade = 0.05) {
  clearInterval(timer);
  if (!bus) return;
  const old = bus;
  bus = null;
  old.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
  setTimeout(() => old.disconnect(), fade * 1000 + 100);
}

/** The beat being heard right now, or null if the audio clock isn't running. */
export function heardBeat() {
  if (!ctx || !bus || ctx.state !== 'running') return null;
  const late = Math.min(0.3, ctx.outputLatency || ctx.baseLatency || 0);
  return tempo.beatAt(ctx.currentTime - late - delay - zero);
}
export const pauseAudio = () => ctx?.suspend();
export const resumeAudio = () => ctx?.resume();
export function setMuted(m) {
  muted = m;
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02);
}
export function crash() {
  if (!ctx) return;
  hiss(master, ctx.currentTime, 0.3, 0.35, 900);
  kick(master, ctx.currentTime, 0.7);
}
export function stomp() {
  if (!ctx) return;
  kick(master, ctx.currentTime, 0.8);
  ping(master, 110, ctx.currentTime, 0.18, 0.2, 'sawtooth');
}
export function boing() {
  if (!ctx) return;
  for (const [i, f] of [1047, 1319, 1568].entries()) ping(master, f, ctx.currentTime + i * 0.04, 0.35, 0.1);
}
export function cheer() {
  if (!ctx) return;
  for (const [i, f] of [1047, 1319, 1568, 2093, 2637].entries()) ping(master, f, ctx.currentTime + i * 0.09, 0.9, 0.14);
}
