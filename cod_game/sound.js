// Wet, silly noises, made on the spot, and a recorded announcer.
import { makeBand } from './techno.js';
import { DAYUM, GUNS, SHOTGUN, SLAP, VOICE } from './voice.js';

let ctx, out, hiss;
let muted = false;
let bloody = false;
let stale = false; // the page was hidden, after which iPhones may play nothing though all looks well
let dancing = false; // in a party the song is the sound of the guns, and of nearly everything else
let pitched = 1;
/** Everything recorded, as if by mice. */
export const squeaky = (on) => { pitched = on ? 1.75 : 1; };
const gunfire = (f) => (...how) => { if (!dancing) f(...how); };
export const gory = (on) => { bloody = on; };
/** Start the sound, or start it again. Browsers only allow this during a tap or click. */
export function unlock() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // even with the silent switch on
    if (ctx && (stale || tries > 1 || ctx.state === 'closed')) { // resuming isn't enough: start afresh
      ctx.close().catch(() => {});
      ctx = null;
      tune = null;
    }
    if (!ctx) {
      stale = false;
      tries = 0;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain();
      out.gain.value = full();
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') { tries++; ctx.resume().catch(() => {}); }
    if (!clips) {
      clips = {};
      for (const [n, b] of Object.entries({ ...VOICE, ...SHOTGUN, ...GUNS, slap: SLAP, dayum: DAYUM })) ctx.decodeAudioData(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer, (a) => { clips[n] = a; }, () => {});
    }
  } catch { ctx = null; }
}
let tries = 0; // taps spent asking a stopped sound to carry on
let clips = null; // the announcer's lines and the slap, decoded
/** On every tap: mend the sound if the phone has stopped it. */
export function wake() { if (ctx && (stale || ctx.state !== 'running')) unlock(); }
export function hidden() { stale = true; music(null); }

// ---------- menu music ----------
// kicks: how hard the drum is hit at each quaver, 0 to 9, worked out from the recording beforehand; the first is `from` seconds in and
// they are `step` apart. The title jumps to them. loop: from the end of the last phrase back to a like one in the middle, past the intro.
const SONGS = {
  dive: { file: './dive.mp3', gain: 0.52, loop: [0.0465 + 384 * 0.178513, 0.0465 + 896 * 0.178513], from: 0.0465, step: 0.178513, kicks: '30003000300030103000300030003000300030003000300030003000300030108232200090000041600000009090000092110000900000317000000090901020800000009000002090000000909000009101000090000000909000909090002081001000900000318100000090811000800000009000000090000020809110119000000080001010800000008080100090000000900010002010201010100010900000309090003061000030909000108000005080900030811010907070007161000030707000306000003070900010700000408080003060515150605010009000004070000030600000008090100080111031710110205011109061600171701000209020002061000000909010009011003090011000909000909090102090000000202000103100000020100000901000002010000030300030303000009000000030900020901000009090000090111000100000007080808090900000911000407080002040000030907000106000005080800030710000915260016080000050909000304110005080810020800000409090002080809090909001109310000290001051530000029090101091110002900000208111009171710110820000000000000000' },
  old: { file: './menu.mp3', gain: 0.9, loop: [0, 21] }, // eight phrases. The file is a little longer, so nothing is cut short
};
let song = null; // { name, data }: the recording. data is null while it loads, and it is let go when the music stops, since it is big once unpacked
let tune = null; // it playing: { source, gain, at, name }
/** Call as often as you like: starts the song of that name, keeps it going, changes to it, or fades away with none. */
export function music(name) {
  if (!ctx) return;
  if (tune && tune.name !== name) {
    tune.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    tune.source.stop(ctx.currentTime + 0.7);
    tune = null;
  }
  if (!name) { song = null; return; }
  if (tune) return;
  if (song?.name !== name) {
    const mine = song = { name, data: null };
    fetch(SONGS[name].file).then((r) => { if (!r.ok) throw r; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((a) => { mine.data = a; }).catch(() => { /* no music, then */ });
  }
  if (!song.data || ctx.state !== 'running') return; // it is fetched before it may be played, so that the first tap is enough
  const source = ctx.createBufferSource(), gain = ctx.createGain(), { loop: [from, till], gain: loud } = SONGS[name];
  Object.assign(source, { buffer: song.data, loop: true, loopStart: from, loopEnd: Math.min(till, song.data.duration) });
  gain.gain.value = loud * songLevel * songLevel;
  source.connect(gain).connect(out);
  source.start();
  tune = { source, gain, at: ctx.currentTime, name };
}
/** How hard the menu song is hitting right now, 0 to 1: up with each kick and gone again in a moment. */
export function thump() {
  if (!tune || !ctx || ctx.state !== 'running') return 0;
  return thumpAt(tune.name, ctx.currentTime - tune.at - (ctx.outputLatency || 0)); // as it is heard, not as it is sent
}
/** The same for so many seconds after the song was started. */
export function thumpAt(name, t) {
  const { kicks, from, step, loop: [back, till] } = SONGS[name];
  if (!kicks || t < from) return 0;
  if (t >= till) t = back + ((t - back) % (till - back));
  const n = Math.floor((t - from) / step), of = (i) => (+kicks[i] || 0) / 9 * Math.exp(-(t - from - i * step) * 11);
  return Math.max(of(n), of(n - 1), of(n - 2));
}
let level = 1, songLevel = 1; // from 0 to 1. Squared, since that is nearer to how loud it seems
const full = () => (muted ? 0 : 0.6 * level * level);
export function mute(m) { muted = m; if (ctx) out.gain.value = full(); }
/** How loud everything is, and how loud the menu song is besides. */
export function volume(all, menu) {
  [level, songLevel] = [all, menu];
  if (ctx) out.gain.value = full();
  if (tune) tune.gain.gain.value = SONGS[tune.name].gain * songLevel * songLevel;
}
export const isMuted = () => muted;
function tone(from, to, len, vol, type = 'sine', wait = 0) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len);
}
function wet(freq, len, vol) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss;
  f.type = 'bandpass';
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + len);
}
/** A long low roll: noise with everything but the bottom taken off, sinking as it goes. */
function roll(from, to, len, vol, wait = 0) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss; s.loop = true;
  f.type = 'lowpass'; f.Q.value = 0.8;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(g).connect(out);
  s.start(t); s.stop(t + len);
}
/** The bottom of an explosion: a drop you feel, a note above it that small speakers can manage, and the roll. */
function boom(vol, deep = 1, wait = 0) { tone(84 / deep, 24, 0.9 * deep, 0.75 * vol, 'sine', wait); tone(150 / deep, 44, 0.4 * deep, 0.3 * vol, 'triangle', wait); roll(420 / deep, 45, 1.25 * deep, 1.1 * vol, wait); }
/** near is 0..1: how close the noise is. */
let last = 0;
/** The cod gun. Never the same one twice running. */
export const shot = gunfire((near) => clip(`gun${(last = (last + 1 + (Math.random() < 0.5)) % 3) + 1}`, 1.05 * near, 0.95 + Math.random() * 0.1));
/** Air coming up through something thick: small round pops, each one rising. */
export const bubble = gunfire((near, n = 5, low = 1) => { for (let i = 0; i < n; i++) { const f = (130 + Math.random() * 330) * low; tone(f, f * (2 + Math.random() * 1.2), 0.035 + Math.random() * 0.05, 0.34 * near * (0.5 + Math.random() * 0.5), 'sine', Math.random() * n * 0.075); } });
/** A zombie's throat: two rough notes that don't agree, chopped into a rattle and squeezed through a mouth
 *  that opens and shuts, with bubbles in it. kind: 0 ordinary, 1 a runner's shriek, 2 a brute. side: -1 left to 1 right. */
function throat(near, kind, side, len, from, to) {
  if (!ctx || ctx.state !== 'running' || near < 0.02) return;
  const t = ctx.currentTime, end = t + len, mouth = ctx.createBiquadFilter(), nose = ctx.createBiquadFilter(), rattle = ctx.createGain(), all = ctx.createGain(), chop = ctx.createOscillator(), deep = ctx.createGain();
  mouth.type = nose.type = 'bandpass';
  mouth.Q.value = 3; nose.Q.value = 6;
  const open = [420, 900, 230][kind];
  mouth.frequency.setValueAtTime(open * 0.6, t);
  mouth.frequency.linearRampToValueAtTime(open * (1.5 + Math.random()), t + len * 0.45);
  mouth.frequency.linearRampToValueAtTime(open * 0.5, end);
  nose.frequency.setValueAtTime(open * 2.7, t);
  nose.frequency.linearRampToValueAtTime(open * 1.8, end);
  rattle.gain.value = 0.55;
  deep.gain.value = 0.45;
  chop.type = 'square';
  chop.frequency.setValueAtTime(17 + Math.random() * 8, t);
  chop.frequency.linearRampToValueAtTime(10 + Math.random() * 6, end);
  chop.connect(deep).connect(rattle.gain);
  all.gain.setValueAtTime(0.0008, t);
  all.gain.exponentialRampToValueAtTime([1.5, 1.1, 2.6][kind] * near, t + len * 0.2);
  all.gain.exponentialRampToValueAtTime(0.0008, end);
  const voices = [1, 1.06, 0.503].map((k) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(from * k, t); o.frequency.exponentialRampToValueAtTime(to * k, end); o.connect(mouth); o.connect(nose); return o; });
  const breath = ctx.createBufferSource(), thin = ctx.createGain();
  breath.buffer = hiss; breath.loop = true;
  thin.gain.value = 0.35;
  breath.connect(thin).connect(mouth);
  mouth.connect(rattle); nose.connect(rattle);
  rattle.connect(all);
  const pan = ctx.createStereoPanner?.();
  if (pan) { pan.pan.value = Math.max(-0.9, Math.min(0.9, side * 0.9)); all.connect(pan).connect(out); } else all.connect(out);
  for (const o of [...voices, breath, chop]) { o.start(t); o.stop(end); }
}
export const gurgle = (near, kind = 0, side = 0) => {
  const f = [62, 150, 38][kind] * (0.85 + Math.random() * 0.35), up = Math.random() < 0.4 ? 1.25 : 0.7;
  throat(near, kind, side, [0.9, 0.6, 1.5][kind] * (0.8 + Math.random() * 0.6), f, f * up);
  bubble(near * [0.8, 0.4, 1.1][kind], [7, 3, 11][kind], [1, 1.6, 0.55][kind]);
};
/** A puffer filling up, and the big one drawing breath. */
export const swell = gunfire((near) => { for (let i = 0; i < 9; i++) tone(180 + i * 55, 230 + i * 75, 0.09, 0.22 * near, 'triangle', i * 0.075); bubble(near, 8, 1.3); });
export const roar = gunfire((near) => { throat(near * 1.5, 2, 0, 1.5, 52, 30); throat(near, 0, 0, 1.3, 88, 46); bubble(near, 14, 0.4); tone(44, 26, 1.3, 0.5 * near, 'sawtooth'); });
export const trophy = () => { for (const [i, f] of [392, 494, 587, 784, 988, 1175].entries()) { tone(f, f, 0.42, 0.16, 'triangle', i * 0.09); tone(f * 2, f * 2, 0.3, 0.05, 'sine', i * 0.09); } };
/** And one for the last time. */
export const croak = gunfire((near, kind = 0) => { const f = [90, 210, 55][kind]; throat(near * 0.9, kind, 0, 0.55, f * 1.4, f * 0.45); bubble(near, 8, kind === 2 ? 0.5 : 0.8); wet(260, 0.2, 0.9 * near); });
export const bite = gunfire((near) => { bubble(near, 4, 0.8); wet(900, 0.07, 1.1 * near); wet(300, 0.12, 0.9 * near); tone(210, 90, 0.1, 0.4 * near, 'square'); });
/** A wave coming, and a wave beaten. */
export const horn = (won) => { for (const [i, f] of (won ? [392, 523, 659] : [110, 104, 98]).entries()) tone(f, f * (won ? 1 : 0.94), won ? 0.25 : 0.7, 0.24, won ? 'triangle' : 'sawtooth', i * (won ? 0.12 : 0.28)); };
/** The Whispercod: a puff, and a click. Nobody far away hears it. */
export const smg = gunfire((near) => { wet(2600, 0.045, 0.34 * near); tone(520, 180, 0.035, 0.1 * near, 'triangle'); });
/** With a silencer on: a gun is what is left of it. The cod gun spits and its slide clacks, the shotgun coughs, and the long one still cracks, since the bullet does that, but there is no boom behind it. */
export const quiet = gunfire((kind, near) => {
  if (kind === 0) { wet(950, 0.07, 0.85 * near); wet(3400, 0.018, 0.4 * near); tone(230, 85, 0.05, 0.24 * near, 'triangle'); setTimeout(() => { wet(2300, 0.022, 0.4 * near); tone(1250, 800, 0.02, 0.07 * near, 'square'); }, 48); }
  if (kind === 3) { roll(900, 90, 0.26, 1.3 * near); wet(430, 0.13, 1.1 * near); tone(120, 46, 0.15, 0.5 * near); wet(1900, 0.03, 0.3 * near); }
  if (kind === 8) { wet(5600, 0.03, 0.85 * near); roll(1300, 120, 0.22, 0.9 * near); tone(98, 44, 0.16, 0.42 * near); setTimeout(() => wet(1500, 0.16, 0.12 * near), 150); }
});
/** The modern guns, by family. hush: with a silencer. */
export const modern = gunfire((kind, near, hush) => {
  if (hush) {
    if (kind === 'smg') return smg(near * 1.25);
    if (kind === 'rifle') { wet(4300, 0.022, 0.5 * near); wet(720, 0.07, 0.8 * near); tone(170, 62, 0.07, 0.26 * near, 'triangle'); setTimeout(() => wet(2700, 0.015, 0.2 * near), 34); return; } // faster than sound, so there is a crack left
    if (kind === 'lmg') { wet(3600, 0.026, 0.55 * near); wet(560, 0.09, 0.95 * near); tone(140, 50, 0.08, 0.32 * near, 'triangle'); return; }
    if (kind === 'cannon') { quiet(8, near * 1.15); tone(150, 48, 0.12, 0.4 * near, 'triangle'); return; }
    return quiet({ pistol: 0, shotgun: 3, dmr: 8, sniper: 8 }[kind], near);
  }
  if (kind === 'musket') return musket(near);
  if (['garand', 'tommy', 'karbine', 'mp'].includes(kind)) return war(kind, near);
  const any = 0.96 + Math.random() * 0.08;
  if (kind === 'smg') { clip('gun2', 0.6 * near, 1.18 * any); wet(1700, 0.04, 0.3 * near); }
  if (kind === 'rifle') { clip('gun1', 0.72 * near, 0.86 * any); wet(2700, 0.05, 0.45 * near); tone(150, 46, 0.12, 0.4 * near); }
  if (kind === 'lmg') { clip('gun1', 0.66 * near, 0.72 * any); clip('gun2', 0.3 * near, 0.8 * any); tone(120, 38, 0.13, 0.45 * near); }
  if (kind === 'sniper') { clip('gun1', 0.9 * near, 0.5 * any); clip('boom', 0.35 * near, 1.7); wet(4400, 0.05, 0.9 * near); tone(120, 30, 0.35, 0.6 * near); roll(500, 50, 1.3, 0.55 * near, 0.1); }
  if (kind === 'fifty') { clip('boom', 0.8 * near, 1.05); clip('gun1', 0.9 * near, 0.4); boom(0.7 * near, 0.8); wet(5200, 0.05, 0.9 * near); roll(700, 45, 1.9, 0.7 * near, 0.12); }
  if (kind === 'dmr') { clip('gun1', 0.85 * near, 0.62 * any); wet(3600, 0.05, 0.7 * near); tone(130, 36, 0.24, 0.5 * near); roll(420, 60, 0.7, 0.4 * near, 0.09); }
  if (kind === 'shotgun') { clip('one', 1.1 * near, 0.86 * any); tone(110, 34, 0.26, 0.5 * near); }
  if (kind === 'cannon') { clip('gun3', 1 * near, 0.62 * any); clip('gun1', 0.95 * near, 0.58 * any); clip('boom', 0.34 * near, 1.5); wet(3900, 0.06, 1.1 * near); tone(150, 34, 0.3, 0.75 * near, 'triangle'); roll(520, 55, 0.9, 0.5 * near, 0.08); }
  if (kind === 'pistol') { clip('gun3', 0.8 * near, 0.95 * any); tone(200, 66, 0.07, 0.25 * near, 'triangle'); }
});
/** Smoke pouring out, or something that burns by itself. */
export const fizz = gunfire((near, burns) => { for (const [t, v] of [[0, 1], [350, 0.7], [800, 0.5], [1400, 0.3]]) setTimeout(() => { wet(burns ? 5200 : 2600, 0.7, 0.6 * v * near); if (burns) wet(1500, 0.4, 0.35 * v * near); }, t); });
/** The guns of 1944: a rifle that rings when it is empty, two that chatter, and one with a bolt. */
export const war = gunfire((how, near) => {
  if (how === 'garand') { clip('gun1', 0.85 * near, 0.72); wet(1500, 0.09, 0.5 * near); }
  if (how === 'karbine') { clip('gun1', 0.8 * near, 0.6); clip('boom', 0.22 * near, 2); wet(3600, 0.05, 0.7 * near); setTimeout(() => wet(600, 0.2, 0.2 * near), 240); }
  if (how === 'tommy') clip('gun2', 0.62 * near, 0.95 + Math.random() * 0.08);
  if (how === 'mp') { clip('gun3', 0.55 * near, 1.12 + Math.random() * 0.08); wet(1100, 0.04, 0.25 * near); }
  if (how === 'slow') { clip('gun2', 0.72 * near, 0.82 + Math.random() * 0.05); tone(120, 52, 0.07, 0.3 * near, 'triangle'); } // the .30: you can count them
  if (how === 'nest') { clip('gun2', 0.5 * near, 1.5 + Math.random() * 0.1); wet(1900, 0.03, 0.4 * near); } // so fast that it tears
});
/** The codbow: the string, and what it sends on its way. */
export const bow = gunfire((near) => { tone(190, 84, 0.16, 0.7 * near, 'triangle'); tone(96, 60, 0.22, 0.4 * near, 'sine'); wet(2600, 0.05, 0.6 * near); wet(900, 0.16, 0.35 * near); });
/** A ship's guns, a long way off: hardly a crack, and then a roll. */
export const naval = gunfire((near) => { boom(near, 1.6); wet(120, 0.9, 0.7 * near); roll(180, 40, 2, 0.8 * near, 0.3); });
export const ping = gunfire((near) => { for (const [f, v, len] of [[2950, 0.22, 0.55], [4430, 0.12, 0.4], [6210, 0.06, 0.25]]) tone(f, f * 0.995, len, v * near, 'sine'); });
/** The Long cod: a crack, the boom behind it, and the hills giving it back. */
export const snipe = gunfire((near) => { clip('gun1', 0.75 * near, 0.55); clip('boom', 0.3 * near, 1.9); wet(4200, 0.05, 0.9 * near); tone(160, 38, 0.32, 0.35 * near, 'triangle'); for (const [t, v] of [[260, 0.3], [470, 0.16], [720, 0.08]]) setTimeout(() => { wet(500, 0.22, v * near); wet(1300, 0.09, v * 0.6 * near); }, t); });
/** Its bolt: up, back, forward, down. */
export const bolt = (near) => { for (const [t, f] of [[0, 2600], [110, 1700], [300, 2100], [390, 3000]]) setTimeout(() => { wet(f, 0.035, 0.7 * near); tone(f * 0.5, f * 0.35, 0.03, 0.16 * near, 'square'); }, t); };
export const head = gunfire(() => { tone(1760, 1760, 0.3, 0.2, 'sine'); tone(2637, 2637, 0.22, 0.12, 'sine', 0.04); });
/** The Codsaw. A two-stroke fires once every turn, so its note is its speed: 48 a second ticking over, 215 flat out
 *  (13,000 turns a minute), and about 150 when it is biting something. It runs for as long as this keeps being called.
 *  id: whose. work: 0 ticking over, 1 flat out, 2 cutting. */
const engines = new Map();
export function engine(id, near, work) {
  if (!ctx || ctx.state !== 'running' || dancing) return;
  const t = ctx.currentTime;
  let m = engines.get(id);
  if (!m && near < 0.01) return;
  if (!m) {
    m = { rev: 40, all: ctx.createGain(), fire: ctx.createOscillator(), twin: ctx.createOscillator(), hoarse: ctx.createBufferSource(), puffs: ctx.createGain(), chain: ctx.createGain() };
    const n = 40, pulse = ctx.createPeriodicWave(new Float32Array(n), Float32Array.from({ length: n }, (_, i) => (i ? 1 / i ** 0.55 : 0))); // one sharp crack a turn, not a smooth note
    m.fire.setPeriodicWave(pulse); m.twin.setPeriodicWave(pulse);
    m.hoarse.buffer = hiss; m.hoarse.loop = true;
    m.puffs.gain.value = 0; // the exhaust's breath comes in puffs, one for each crack
    const depth = ctx.createGain(), crush = ctx.createWaveShaper(), body = ctx.createBiquadFilter(), pipe = ctx.createBiquadFilter(), whine = ctx.createBiquadFilter(), low = ctx.createBiquadFilter(), top = ctx.createBiquadFilter(), quiet = ctx.createGain();
    depth.gain.value = 1.6; quiet.gain.value = 0.3;
    crush.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.6));
    Object.assign(body, { type: 'peaking' }); body.frequency.value = 760; body.Q.value = 1.4; body.gain.value = 9;
    Object.assign(pipe, { type: 'peaking' }); pipe.frequency.value = 2100; pipe.Q.value = 1.8; pipe.gain.value = 11;
    Object.assign(low, { type: 'highpass' }); low.frequency.value = 170;
    Object.assign(top, { type: 'lowpass' }); top.frequency.value = 6500;
    Object.assign(whine, { type: 'bandpass' }); whine.frequency.value = 4300; whine.Q.value = 5;
    m.chain.gain.value = 0; m.all.gain.value = 0.0001;
    m.fire.connect(quiet); m.twin.connect(quiet); quiet.connect(crush);
    m.fire.connect(depth).connect(m.puffs.gain);
    m.hoarse.connect(m.puffs).connect(crush);
    crush.connect(low).connect(body).connect(pipe).connect(top).connect(m.all);
    m.hoarse.connect(whine).connect(m.chain).connect(m.all);
    m.all.connect(out);
    for (const o of [m.fire, m.twin, m.hoarse]) o.start(t);
    engines.set(id, m);
  }
  const lumpy = work ? 1 + (Math.random() - 0.5) * (work > 1 ? 0.09 : 0.025) : 0.9 + Math.random() * 0.22, goal = [48, 215, 150][work] * lumpy;
  m.fire.frequency.setTargetAtTime(goal, t, work ? 0.055 : 0.13); // quick to rev, slower to drop
  m.twin.frequency.setTargetAtTime(goal * 1.012, t, work ? 0.06 : 0.14);
  m.chain.gain.setTargetAtTime([0, 0.5, 0.25][work], t, 0.08);
  m.all.gain.setTargetAtTime([0.15, 0.36, 0.42][work] * near, t, 0.05);
  m.last = t;
}
/** Switch off whichever have not been heard from. */
export function enginesOff() {
  if (!engines.size) return;
  for (const [id, m] of engines) if (!ctx || m.fire.context !== ctx || ctx.currentTime - m.last > 0.2 || dancing) {
    engines.delete(id);
    try { m.all.gain.setTargetAtTime(0.0001, m.fire.context.currentTime, 0.05); for (const o of [m.fire, m.twin, m.hoarse]) o.stop(m.fire.context.currentTime + 0.35); } catch { /* that sound has closed */ }
  }
}
/** Its teeth in somebody. */
export const saw = gunfire((near, hit) => { if (hit) { wet(420, 0.12, 0.9 * near); wet(1500, 0.06, 0.4 * near); } });
/** The cod copter, for as long as this keeps being called. near: how loud. inside: are we in it? firing: is its gun going?
 *  Its gun is one long tearing note, not separate shots: a hundred a second is faster than ears can count. Under it is the
 *  thump of each round, and when it stops the noise rolls away over the arena. */
/** A tank's engine and its tracks, for as long as this keeps being called. pace: 0 standing, 1 at full speed. */
const motors = new Map();
export function tracks(id, near, pace, wheels = null) { // wheels: { skid: 0 to 1 } for something on tyres: an engine that revs, no iron, and gravel flying
  if (!ctx || ctx.state !== 'running' || dancing) return;
  let m = motors.get(id);
  const t = ctx.currentTime;
  if (!m) {
    if (near < 0.01) return;
    const all = ctx.createGain(), low = ctx.createBiquadFilter(), low2 = ctx.createBiquadFilter(), rattle = ctx.createGain(), beat = ctx.createGain(), a = ctx.createOscillator(), b = ctx.createOscillator(), clack = ctx.createOscillator(), noise = ctx.createBufferSource();
    all.gain.value = 0.0001;
    all.connect(out);
    low.type = 'lowpass'; low.frequency.value = 260;
    low.connect(all);
    a.type = b.type = 'sawtooth';
    for (const o of [a, b]) o.connect(low);
    noise.buffer = hiss; noise.loop = true;
    low2.type = 'bandpass'; low2.frequency.value = 900; low2.Q.value = 0.8;
    clack.type = 'square'; beat.gain.value = 0.12; rattle.gain.value = 0;
    clack.connect(beat).connect(rattle.gain);
    noise.connect(low2).connect(rattle).connect(all);
    m = { all, low, rattle, beat, a, b, clack, noise, ctx };
    for (const o of [a, b, clack, noise]) o.start(t);
    motors.set(id, m);
  }
  m.last = t;
  m.all.gain.setTargetAtTime(near * 0.34 + 0.0001, t, 0.08);
  m.a.frequency.setTargetAtTime(34 + pace * 30, t, 0.15);
  m.b.frequency.setTargetAtTime(51.6 + pace * 45, t, 0.15);
  m.low.frequency.setTargetAtTime(220 + pace * 260, t, 0.15);
  m.clack.frequency.setTargetAtTime(2 + pace * 13, t, 0.1);
  m.beat.gain.setTargetAtTime(pace * 0.16, t, 0.1);
  if (wheels) {
    const rev = 0.25 + ((pace * 3.2) % 1) * 0.55 + pace * 0.35; // three gears
    m.a.frequency.setTargetAtTime(48 + rev * 92, t, 0.05); m.b.frequency.setTargetAtTime(72.4 + rev * 139, t, 0.05); m.low.frequency.setTargetAtTime(420 + rev * 900, t, 0.06);
    m.beat.gain.setTargetAtTime(0, t, 0.05); m.rattle.gain.setTargetAtTime(Math.min(1, pace * 0.12 + wheels.skid * 0.9), t, 0.06);
    return;
  }
  if (pace < 0.04) m.next = t;
  for (m.next = Math.max(m.next ?? t, t - 0.05); pace >= 0.04 && m.next < t + 0.05; m.next += (0.75 + Math.random() * 0.5) / (2.5 + pace * 7.5)) clank(m.all, m.next, m.link = ((m.link ?? 0) + 1) % 4, 0.5 + pace * 0.5);
}
/** One link of its track going down on the wheels: a knock, and iron ringing. Two sides, so they come in pairs, one lower. */
const RING = [[310, 742], [262, 655], [346, 811], [274, 690]];
function clank(to, at, link, vol) {
  const g = ctx.createGain(), knock = ctx.createBufferSource(), body = ctx.createBiquadFilter(), hit = ctx.createGain(), off = 0.96 + Math.random() * 0.08;
  g.gain.value = vol * (link % 2 ? 1.5 : 2.1);
  g.connect(to);
  Object.assign(knock, { buffer: hiss });
  body.type = 'bandpass'; body.frequency.value = 520 + link * 60; body.Q.value = 1.1;
  hit.gain.setValueAtTime(2.6, at); hit.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
  knock.connect(body).connect(hit).connect(g);
  knock.start(at, Math.random() * 0.4); knock.stop(at + 0.07);
  RING[link].forEach((f, i) => {
    const o = ctx.createOscillator(), v = ctx.createGain(), len = i ? 0.1 : 0.17;
    o.type = 'triangle'; o.frequency.value = f * off;
    v.gain.setValueAtTime(i ? 0.42 : 0.8, at); v.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(v).connect(g);
    o.start(at); o.stop(at + len);
  });
}
export function tracksOff() {
  for (const [id, m] of motors) if (!ctx || m.ctx !== ctx || ctx.currentTime - m.last > 0.2 || dancing) {
    motors.delete(id);
    try { m.all.gain.setTargetAtTime(0.0001, m.ctx.currentTime, 0.06); for (const o of [m.a, m.b, m.clack, m.noise]) o.stop(m.ctx.currentTime + 0.4); } catch { /* that sound has closed */ }
  }
}
/** Noise with only what is below a pitch let through, that pitch falling as it fades: a blast, not a hiss. */
function rumble(from, to, len, vol, wait = 0, swell = 0.004) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  Object.assign(s, { buffer: hiss, loop: true });
  f.type = 'lowpass';
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0008, t);
  g.gain.exponentialRampToValueAtTime(vol, t + swell);
  g.gain.setTargetAtTime(0.0008, t + swell + len * 0.12, len * 0.24);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.4);
  s.stop(t + len * 1.3);
}
/** Its gun: the slap of the air, a thump that drops through the floor, and it rolling away. The thump has a rougher one an octave
 *  and a half up, because a phone can't play the bottom of it. A dart is the same with a harder edge and less of a tail. */
export const tankGun = gunfire((near, dart) => {
  const deep = dart ? 1.25 : 1;
  rumble(dart ? 2600 : 1500, 160, 0.13, 1.5 * near); // the slap
  tone(150 * deep, 32, 0.8, 0.7 * near, 'sine');
  tone(420 * deep, 105, 0.6, 0.85 * near, 'triangle');
  rumble(620 * deep, 190, dart ? 0.6 : 0.95, 3 * near);
  rumble(340, 130, dart ? 0.9 : 1.6, 1.7 * near, 0.16, 0.12);
  clip('boom', 0.6 * near, dart ? 0.62 : 0.5);
});
let ship = null;
export function gunship(near, inside, firing) {
  if (!ctx || ctx.state !== 'running' || dancing) return;
  const t = ctx.currentTime;
  if (!ship) {
    if (near < 0.01) return;
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const pass = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const wave = (type, f, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); return o; };
    const noise = (to) => { const b = ctx.createBufferSource(); b.buffer = hiss; b.loop = true; b.connect(to); return b; };
    const all = gain(0.0001, out), far = pass('lowpass', 1500, 0.4, all);
    // the gun: noise let through in bursts by a sharp wave at the rate of fire, driven hard
    const gun = gain(0, far), crush = ctx.createWaveShaper(), bursts = gain(0, crush), n = 24;
    crush.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3.2));
    crush.connect(pass('peaking', 640, 0.8, gun));
    const rate = ctx.createOscillator(), growl = gain(0.8, crush), depth = gain(1.5, bursts.gain);
    rate.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(n), Float32Array.from({ length: n }, (_, i) => (i ? 1 / i ** 0.7 : 0))));
    rate.frequency.value = 100;
    rate.connect(depth); rate.connect(growl);
    const sub = wave('sine', 50, gain(0.28, gun)), roll = gain(0, all), tail = noise(pass('lowpass', 420, 0.6, roll));
    // the blades: twelve beats a second of low air, and from inside, the engine over our heads
    const blades = gain(0, pass('lowpass', 260, 0.8, all)), beat = wave('sawtooth', 11.8, gain(0.9, blades.gain)), engine = gain(0, all);
    const parts = [rate, sub, tail, beat, noise(bursts), noise(blades), noise(pass('bandpass', 1150, 1.2, gain(0.35, engine))), wave('sawtooth', 236, pass('lowpass', 900, 0.7, gain(0.1, engine))), wave('sine', 1870, gain(0.035, engine))];
    for (const p of parts) p.start(t);
    ship = { all, far, gun, roll, rate, blades, engine, parts, ctx };
  }
  const { all, far, gun, roll, rate, blades, engine } = ship;
  all.gain.setTargetAtTime(Math.max(0.0001, near), t, 0.08);
  far.frequency.setTargetAtTime(inside ? 5200 : 700 + 3000 * near, t, 0.1);
  gun.gain.setTargetAtTime(firing ? 0.8 : 0, t, firing ? 0.008 : 0.03);
  roll.gain.setTargetAtTime(firing ? 0.35 : 0, t, firing ? 0.15 : 0.55);
  rate.frequency.setTargetAtTime((firing ? 100 : 60) * (0.98 + Math.random() * 0.04), t, 0.03);
  blades.gain.setTargetAtTime(inside ? 1.3 : 1.4, t, 0.1);
  engine.gain.setTargetAtTime(inside ? 0.8 : 0, t, 0.15);
  ship.last = t;
}
/** Switch it off once nobody has called for it. */
export function gunshipOff() {
  if (!ship || (ctx && ship.ctx === ctx && ctx.currentTime - ship.last < 0.25 && !dancing)) return;
  const was = ship, t = was.ctx.currentTime;
  ship = null;
  try { was.all.gain.setTargetAtTime(0.0001, t, 0.12); for (const p of was.parts) p.stop(t + 0.8); } catch { /* that sound has closed */ }
}
/** One of its shots going off: a crack, a thump and grit. In somebody (body) it is duller and heavier, and wet. */
export const pop = gunfire((near, body) => {
  if (near < 0.02) return;
  const v = 0.85 + Math.random() * 0.3;
  if (body) { clip('boom', 0.5 * near * v, 1.5 + Math.random() * 0.25); tone(105 * v, 34, 0.15, 0.75 * near, 'sine'); wet(210, 0.13, 1.5 * near * v); wet(1100, 0.035, 0.9 * near); return; }
  clip('boom', 0.34 * near * v, 1.9 + Math.random() * 0.5); tone(88 * v, 36, 0.09, 0.4 * near, 'sine'); wet(2600, 0.03, 0.5 * near); wet(420 * v, 0.1, 0.8 * near);
});
/** The minigun: the same guns, tighter and higher, since they run together. */
export const mini = gunfire((near) => clip(`gun${(last = (last + 1) % 3) + 1}`, 0.62 * near, 1.35 + Math.random() * 0.15));
/** Putting a weapon together: see NOISES in main.js. */
export const fuss = gunfire((what) => {
  if (what === 'click') { wet(2900, 0.025, 0.5); tone(1500, 1100, 0.02, 0.1, 'square'); }
  if (what === 'clunk') { wet(900, 0.05, 0.9); tone(240, 90, 0.07, 0.35, 'triangle'); }
  if (what === 'twist') for (let i = 0; i < 4; i++) setTimeout(() => { wet(3400 - i * 180, 0.018, 0.4); tone(900 + i * 60, 760, 0.02, 0.07, 'square'); }, i * 32);
  if (what === 'slurp') { wet(700, 0.12, 0.7); tone(300, 720, 0.12, 0.14); }
  if (what === 'whip') { wet(1800, 0.16, 0.5); tone(420, 900, 0.18, 0.08, 'triangle'); }
  if (what === 'whirr') tone(90, 210, 0.16, 0.12, 'sawtooth');
  if (what === 'cord') { wet(1500, 0.13, 0.7); tone(130, 60, 0.16, 0.22, 'sawtooth'); }
  if (what === 'bolt') bolt(0.9);
  if (what === 'ding') ding(0.5);
});
/** And its barrels going round. */
export const whirr = gunfire((speed) => tone(70 + speed * 190, 80 + speed * 200, 0.06, 0.05, 'sawtooth'));
export const splat = gunfire((near) => {
  if (bloody) { wet(240, 0.24, 1.3 * near); wet(900, 0.1, 0.7 * near); tone(120, 45, 0.16, 0.4 * near, 'sawtooth'); return; } wet(420, 0.13, 0.6 * near); tone(190, 80, 0.1, 0.25 * near); });
/** A body coming apart. */
export const gore = gunfire((near) => {
  wet(3000, 0.05, 1.2 * near); tone(420, 60, 0.12, 0.5 * near, 'square'); // the crack
  for (let i = 0; i < 8; i++) setTimeout(() => { wet(140 + Math.random() * 620, 0.12 + Math.random() * 0.2, 1.1 * near); if (i % 3 === 0) tone(150 + Math.random() * 60, 50, 0.1, 0.3 * near); }, i * 48 + Math.random() * 30);
  for (let i = 0; i < 5; i++) setTimeout(() => wet(300 + Math.random() * 500, 0.09, 0.5 * near), 480 + i * 110 + Math.random() * 80); // and the pieces landing
  tone(85, 28, 0.45, 0.7 * near, 'sawtooth');
});
export const land = gunfire(() => tone(900, 1300, 0.06, 0.16, 'square'));
export const hurt = () => { tone(300, 110, 0.2, 0.4, 'sawtooth'); wet(300, 0.15, 0.5); };
export const codded = () => { for (const [i, f] of [523, 659, 784].entries()) tone(f, f * 1.02, 0.14, 0.2, 'triangle', i * 0.06); };
/** A jump pad. */
export const spring = (near) => { if (near > 0.02) { tone(150, 640, 0.34, 0.3 * near, 'triangle'); tone(300, 1100, 0.22, 0.12 * near, 'sine', 0.05); wet(900, 0.2, 0.2 * near); } };
export const gold = () => { for (const [i, f] of [659, 880, 1319].entries()) tone(f, f, 0.18, 0.18, 'sine', i * 0.07); };
/** A grenade going off. */
export const blast = gunfire((near, big) => { clip('boom', 1.05 * near, big ? 0.5 : 0.74 + Math.random() * 0.1); boom(near, big === 2 ? 1.9 : big ? 1.35 : 1); }); // slower is deeper, and longer
/** A frag: a crack and a thump in the chest, and no roll after it. close: 0 to 1, and right beside you it leaves your ears ringing. */
export const frag = gunfire((near, close) => { clip('boom', 0.8 * near, 1.4 + Math.random() * 0.1); wet(3600, 0.045, 1.7 * near); wet(900, 0.09, 1.1 * near); tone(125, 26, 0.24, 0.95 * near, 'sine'); if (close > 0.8) tone(3900, 3860, 0.9, 0.02 * close); });
/** The big guns, beyond the horizon: a thud you feel, and it rolling about the hills. */
export const farGun = gunfire(() => { boom(0.62, 1.5); roll(170, 40, 2.2, 0.5, 0.35); roll(110, 38, 1.8, 0.28, 0.95); }); // and the hills giving it back, twice
/** A shell on its way: seconds until it lands. */
export const whistle = gunfire((near, left) => { tone(1500 + Math.random() * 260, 420, Math.max(0.1, left), 0.075 * near, 'sine'); tone(2250, 640, Math.max(0.1, left), 0.03 * near, 'triangle'); });
export const throwing = () => { wet(1400, 0.12, 0.35); tone(300, 520, 0.12, 0.14, 'triangle'); };
/** The battle in the distance: always quieter than the match. */
let busy = 0;
export function distant(type, far) {
  if (!ctx || ctx.currentTime < busy) return;
  busy = ctx.currentTime + 0.05;
  const v = Math.min(1, 26 / far) * 0.6;
  if (type === 'gun') { wet(300, 0.1, 0.22 * v); tone(105, 52, 0.1, 0.12 * v, 'triangle'); }
  if (type === 'flak') wet(150, 0.35, 0.3 * v);
  if (type === 'crash') { wet(90, 1.4, 0.9 * v); tone(70, 24, 1.1, 0.4 * v); }
}
export const reload = () => { tone(180, 420, 0.12, 0.2, 'triangle', 0.35); wet(700, 0.08, 0.25); };
export const over = (won) => { for (const [i, f] of (won ? [523, 659, 784, 1047] : [392, 349, 311, 262]).entries()) tone(f, f, 0.3, 0.22, 'triangle', i * 0.15); };
/** The announcer: a fanfare, then the streak's name or a flag's news. The newest one wins. */
let talking = null;
export function announce(n) {
  if (n !== 'dayum' && !dancing) for (const [i, f] of [196, 262, 330, 392].entries()) { tone(f, f, 0.32, 0.14, 'square', i * 0.07); tone(f / 2, f / 2, 0.36, 0.16, 'triangle', i * 0.07); }
  if (n >= 7 && !dancing) tone(65, 40, 1, 0.6, 'sawtooth', 0.1);
  if (!ctx || ctx.state !== 'running' || !clips?.[n]) return;
  try { talking?.stop(); } catch { /* already finished */ }
  const s = talking = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = clips[n];
  s.playbackRate.value = pitched;
  g.gain.value = n === 'dayum' ? 1.3 : 1.5;
  s.connect(g).connect(out);
  s.start(ctx.currentTime + (n === 'dayum' ? 0 : 0.18));
}
/** Something going off in the sea: a thump from below, and a lot of water coming down again. */
export const splash = gunfire((near) => { tone(90, 38, 0.35, 0.7 * near); wet(500, 0.5, 1.4 * near); setTimeout(() => { wet(1800, 0.9, 0.9 * near); wet(3600, 1.2, 0.45 * near); }, 260); });
/** Hot ground: the hiss of fish in a pan. */
export const sizzle = gunfire((near) => { wet(4200, 0.9, 0.5 * near); wet(2600, 0.5, 0.3 * near); });
export const charge = gunfire((near, deep) => { if (deep) { tone(55, 900, 2, 0.32 * near, 'sawtooth'); tone(82, 1350, 2, 0.2 * near, 'square'); tone(40, 120, 2, 0.4 * near); return; } tone(140, 1500, 0.75, 0.28 * near, 'sawtooth'); tone(70, 750, 0.75, 0.3 * near); });
export const rail = gunfire((near, deep) => clip(deep ? 'through' : 'snap', 1.18 * near));
/** A body arriving at a wall. */
export const spike = gunfire((near) => { setTimeout(() => { wet(500, 0.12, 1.2 * near); tone(160, 60, 0.18, 0.7 * near, 'square'); }, 110); });
export const rocket = gunfire((near) => clip('launch', 1.25 * near, 0.95 + Math.random() * 0.1));
/** Part of a building coming down. */
export const crumble = gunfire((near) => { for (let i = 0; i < 9; i++) setTimeout(() => wet(120 + Math.random() * 700, 0.1 + Math.random() * 0.22, 1.5 * near * (1 - i * 0.07)), i * 60 + Math.random() * 50); tone(70, 28, 0.7, 0.6 * near); });
/** A plate: thrown, bouncing, broken, and through somebody. */
export const plate = gunfire((near) => clip('throw', 1.1 * near, 0.95 + Math.random() * 0.1));
let gale = null; // the wind, while there is any
/** Wind over open ground, rising and falling. how: 0 for none. */
export function wind(how) {
  if (!ctx || ctx.state !== 'running') return;
  if (gale && gale.ctx !== ctx) gale = null; // the sound was started afresh
  if (!how) { if (gale) { gale.vol.gain.setTargetAtTime(0, ctx.currentTime, 0.2); gale.s.stop(ctx.currentTime + 1); gale = null; } return; }
  if (!gale) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), vol = ctx.createGain();
    Object.assign(s, { buffer: hiss, loop: true }); s.playbackRate.value = 0.6;
    f.type = 'bandpass'; f.Q.value = 1.1; vol.gain.value = 0;
    s.connect(f).connect(vol).connect(out); s.start();
    gale = { ctx, s, f, vol };
  }
  const t = ctx.currentTime, gust = 0.55 + 0.45 * Math.sin(t * 0.5) * Math.sin(t * 0.23 + 1);
  gale.f.frequency.setTargetAtTime(260 + 420 * gust, t, 0.3);
  gale.vol.gain.setTargetAtTime(0.13 * how * (0.35 + gust), t, 0.3);
}
/** A window: a hard crack, the pane giving way, and bits raining down. All of it noise, each bit its own, so that no note can be heard in it. */
export const pane = gunfire((near) => {
  const bit = (freq, sharp, len, vol, wait) => {
    if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
    const t = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    Object.assign(s, { buffer: hiss, loop: true });
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = sharp;
    g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.4); s.stop(t + len);
  };
  bit(2600, 0.5, 0.05, 0.9 * near, 0); // the crack
  bit(700, 0.6, 0.07, 0.4 * near, 0); // the frame
  bit(6200, 0.4, 0.22, 0.34 * near, 0.012); // it goes
  for (let i = 0; i < 20; i++) { const w = 0.03 + Math.random() ** 1.6 * 0.6; bit(3200 + Math.random() * 6500, 1 + Math.random() * 1.5, 0.012 + Math.random() * 0.03, near * 0.6 * (1 - w * 1.1), w); } // and lands
});
export const clink = gunfire((near, last) => clip(last ? 'smash' : 'ting', (last ? 1 : 0.75) * near, 0.9 + Math.random() * 0.2));
export const slice = gunfire((near) => clip('slice', 1.05 * near));
/** A microwave running, a tenth of a second at a time, and done. */
export const hum = gunfire((near, heat) => { for (const [f, v] of [[120, 0.34], [240, 0.2], [361, 0.1], [2450, 0.02]]) tone(f * (1 + heat * 0.25), f * (1 + heat * 0.25), 0.2, v * near, f > 1000 ? 'sine' : 'sawtooth'); });
/** The Flash Freezer: all breath and no note, higher the colder it gets. */
export const frost = gunfire((near, cold) => { wet(5200 + cold * 2200, 0.16, 0.5 * near); wet(1900, 0.14, 0.22 * near); tone(1500 + cold * 1100, 1450 + cold * 1100, 0.14, 0.02 * near, 'sine'); });
/** Solid, all at once: a creak and a crack. */
export const freeze = gunfire((near) => { tone(900, 2600, 0.13, 0.16 * near, 'triangle'); setTimeout(() => { wet(6800, 0.05, 1.1 * near); tone(3100, 2500, 0.09, 0.12 * near, 'sine'); }, 90); });
/** And to pieces. */
export const shatter = gunfire((near) => { wet(5600, 0.07, 1.6 * near); wet(2600, 0.2, 0.8 * near); [3520, 4180, 2790, 4950, 3320, 2210].forEach((f, i) => setTimeout(() => tone(f, f * 0.97, 0.16, 0.1 * near, 'sine'), 30 + i * 42)); });
/** Wood on fire. */
export const crackle = gunfire((near) => { wet(1400 + Math.random() * 2600, 0.018 + Math.random() * 0.03, (0.25 + Math.random() * 0.5) * near); if (Math.random() < 0.3) wet(240, 0.3, 0.22 * near); });
export const ding = gunfire((near) => { clip('pop', 1.12 * near); setTimeout(() => clip('ding', 0.7 * near), 260); });
/** The bomb, counting down. */
export const beep = (near, high) => tone(high ? 1320 : 990, high ? 1320 : 990, 0.07, 0.3 * near, 'square');
/** Play one of the recorded noises. */
function clip(n, vol, rate = 1) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004 || !clips?.[n]) return;
  const s = ctx.createBufferSource(), v = ctx.createGain();
  s.buffer = clips[n];
  s.playbackRate.value = rate * pitched;
  v.gain.value = vol;
  s.connect(v).connect(out);
  s.start();
}
/** A shotgun: one barrel, or both. */
export const scatter = gunfire((near, both) => clip(both ? 'two' : 'one', (both ? 1.28 : 1.22) * near, 0.95 + Math.random() * 0.1));
/** Broken open, two in, and shut. */
export const reopen = gunfire(() => clip('reload', 0.8));
export function slap(near) {
  if (!ctx || ctx.state !== 'running' || near < 0.004) return;
  if (!clips?.slap) { wet(2100, 0.07, 1.6 * near); wet(500, 0.16, 1.1 * near); return; } // not decoded yet
  const s = ctx.createBufferSource(), v = ctx.createGain();
  s.buffer = clips.slap;
  s.playbackRate.value = (0.94 + Math.random() * 0.12) * pitched; // no two quite alike
  v.gain.value = near;
  s.connect(v).connect(out);
  s.start();
}
/** A flashbang: a hard crack, and if it got you, the ring in your ears. secs: for how long. */
export const flashbang = gunfire((near, secs) => { clip('gun1', 1.1 * near, 1.25); clip('boom', 0.5 * near, 2.1); wet(6000, 0.08, 1.3 * near); if (secs > 0.3) { tone(4180, 4130, 0.5 + secs, 0.05); tone(2960, 2940, 0.4 + secs * 0.8, 0.025); } });
/** A building that is about to go: beams creaking, and something cracking. */
export const groan = gunfire((near) => { for (const [t, f, l] of [[0, 118, 0.5], [380, 92, 0.45], [760, 74, 0.5]]) setTimeout(() => { tone(f, f * 0.72, l, 0.3 * near, 'sawtooth'); tone(f * 2.02, f * 1.5, l, 0.1 * near, 'sawtooth'); }, t); for (const t of [200, 520, 690, 940, 1080]) setTimeout(() => wet(2400 - t, 0.04, 1.1 * near), t); });
/** And when it goes: the crack, floor after floor landing, and stones rolling for a while. floors: how many. */
export const collapse = gunfire((near, floors) => { wet(1900, 0.09, 1.6 * near); clip('boom', 0.7 * near, 0.8); for (let i = 0; i <= floors; i++) setTimeout(() => { boom(1.1 * near, 1.3); wet(260, 0.5, 1.6 * near); wet(900, 0.3, 0.9 * near); }, 260 + i * 230); roll(520, 34, 2.8, 1.1 * near, 0.25); for (let i = 0; i < 9; i++) setTimeout(() => wet(500 + Math.random() * 1300, 0.07, 0.5 * near * (1 - i / 10)), 900 + i * 190 + Math.random() * 90); });
/** The detonator. */
export const press = gunfire((near) => { tone(1900, 1500, 0.03, 0.2 * near, 'square'); setTimeout(() => tone(900, 700, 0.04, 0.2 * near, 'square'), 60); });
/** Each blade through the air, by its number in BLADES. A wet fish is a slap already. */
export const swish = gunfire((n, near) => {
  if (!n) return slap(near);
  if (n === 1) { wet(5200, 0.1, 0.9 * near); tone(3200, 2700, 0.16, 0.06 * near); }
  if (n === 2) { wet(420, 0.2, 1.1 * near); tone(130, 70, 0.14, 0.2 * near, 'triangle'); }
  if (n === 3) for (const t of [0, 70, 140]) setTimeout(() => wet(1700 + t * 8, 0.045, 0.8 * near), t);
  if (n === 4) { wet(2600, 0.13, 0.8 * near); tone(2100, 2100, 0.1, 0.05 * near); }
  if (n === 5) { wet(6400, 0.06, 1 * near); setTimeout(() => wet(3800, 0.05, 0.6 * near), 40); }
  if (n === 6) for (const [f, v, kind] of [[92, 0.3, 'sawtooth'], [139, 0.16, 'sawtooth'], [185, 0.2, 'triangle']]) { tone(f, f * 2.1, 0.17, v * near, kind); tone(f * 2.1, f, 0.26, v * 0.8 * near, kind, 0.14); }
});
/** And into somebody. */
export const thwack = gunfire((n, near) => {
  if (!n) return;
  if (n === 1 || n === 5) { wet(3400, 0.05, 1.1 * near); wet(700, 0.12, 0.9 * near); tone(2400, 1900, 0.18, 0.07 * near); return; }
  if (n === 2) { tone(160, 48, 0.16, 0.7 * near, 'triangle'); wet(300, 0.14, 1.2 * near); return; }
  if (n === 3) { tone(900, 420, 0.05, 0.25 * near, 'square'); wet(1300, 0.06, 0.9 * near); return; }
  if (n === 4) { clink(near, true); wet(500, 0.12, 0.9 * near); return; }
  tone(240, 70, 0.22, 0.3 * near, 'sawtooth'); wet(5600, 0.22, 0.9 * near);
});
/** Blade on blade. saw: a chain in it. */
export const parry = gunfire((near, saw, light) => {
  if (light) { tone(190, 90, 0.3, 0.32 * near, 'sawtooth'); wet(6200, 0.2, 1.1 * near); tone(1500, 500, 0.12, 0.12 * near, 'square'); return; }
  for (const [f, v, len] of [[1870, 0.2, 0.45], [2790, 0.15, 0.36], [4130, 0.1, 0.25]]) tone(f, f * 0.99, len, v * near);
  wet(5200, 0.05, 1.3 * near);
  if (saw) for (const t of [0, 45, 90, 135]) setTimeout(() => { wet(4300 + t * 9, 0.05, 0.9 * near); tone(620, 480, 0.05, 0.14 * near, 'sawtooth'); }, t);
});
/** A codsaber, just being held. Called over and over. */
export const saber = gunfire((near) => { tone(94, 94, 0.5, 0.05 * near, 'sawtooth'); tone(141, 140, 0.5, 0.025 * near, 'sawtooth'); });
export const slide = gunfire(() => { wet(800, 0.4, 0.55); wet(350, 0.45, 0.4); });
/** A cod shield taking a hit. */
export const guard = gunfire((near) => { tone(1250, 520, 0.16, 0.35 * near, 'triangle'); wet(1800, 0.08, 0.6 * near); });
export const pick = () => { for (const [i, f] of [392, 523, 784].entries()) tone(f, f * 1.03, 0.13, 0.2, 'triangle', i * 0.05); };
export const change = gunfire(() => { tone(420, 640, 0.07, 0.14, 'triangle'); });

// ---------- cod party ----------
let band = null, ahead = 0, upto = 0; // ahead: our clock minus the match's
/** Keep the band playing at time t of the match, w being the weapon we hold. null stops it. Call every frame. */
export function dance(t, w, song) {
  dancing = t !== null;
  if (t === null || !ctx || ctx.state !== 'running') { band?.stop(); band = null; return; }
  const lag = Math.min(0.3, ctx.outputLatency || 0), now = ctx.currentTime, want = now - t - lag; // wireless earphones are late, so play early
  if (!band || band.ctx !== ctx || band.song !== song) { band?.stop(); band = makeBand(ctx, out, song); ahead = want; upto = song.stepAt(t); }
  if (Math.abs(want - ahead) > 0.09) { ahead = want; upto = Math.max(upto, song.stepAt(t + lag)); if (upto > song.stepAt(t + lag) + 4) upto = song.stepAt(t + lag); } else ahead += (want - ahead) * 0.03;
  band.focus(w);
  for (let when; (when = ahead + song.INTRO + (upto + 1) * song.STEP) < now + 0.2; upto++) if (when > now - 0.03) band.play(upto + 1, Math.max(now, when));
}

// ---------- fifes and drums ----------
// The first line of La Marseillaise (1792), for the look round before Codterloo. [note, beats], and null for a rest.
const LINE = [[67, 0.25], [67, 0.75], [67, 0.25], [72, 1], [72, 1], [74, 1], [74, 1], [79, 1.5], [76, 0.5], [null, 1], [72, 0.75], [76, 0.25], [72, 1], [69, 1], [77, 2], [74, 0.75], [71, 0.25], [72, 2.6]];
const BEAT = 0.5;
let corps = null;
/** A drum and a fife that play into `all`. Notes are numbered as on a keyboard, and times are the sound clock's. */
function players(all) {
  const drum = (t, v, len = 0.09) => { // a snare: skin, and the wires under it
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), h = ctx.createGain();
    s.buffer = hiss; f.type = 'highpass'; f.frequency.value = 1500;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(f).connect(g).connect(all); s.start(t); s.stop(t + len);
    o.type = 'triangle'; o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.06);
    h.gain.setValueAtTime(v * 0.9, t); h.gain.exponentialRampToValueAtTime(0.0008, t + 0.08);
    o.connect(h).connect(all); o.start(t); o.stop(t + 0.09);
  };
  const fife = (note, t, len, off, vol) => {
    const f = 440 * 2 ** ((note + 12 - 69) / 12) * off, g = ctx.createGain(), wob = ctx.createOscillator(), depth = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.025); g.gain.setValueAtTime(vol, t + Math.max(0.03, len - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + len);
    wob.frequency.value = 5.6; depth.gain.value = f * 0.006; wob.connect(depth); wob.start(t); wob.stop(t + len);
    for (const [type, k, v] of [['sine', 1, 1], ['triangle', 1, 0.35], ['sine', 2, 0.22]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * k * 0.985, t); o.frequency.linearRampToValueAtTime(f * k, t + 0.03); depth.connect(o.frequency); a.gain.value = v; o.connect(a).connect(g); o.start(t); o.stop(t + len); }
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); // breath
    s.buffer = hiss; s.loop = true; b.type = 'bandpass'; b.frequency.value = f * 1.5; b.Q.value = 2; a.gain.value = 0.16; s.connect(b).connect(a).connect(g); s.start(t); s.stop(t + len);
    g.connect(all);
  };
  return { drum, fife };
}
// Calls of our own for a charge, one after another so that it isn't the same every time. [note, beats]
const CALLS = [
  [[67, 0.5], [67, 0.5], [72, 1], [67, 0.5], [72, 0.5], [76, 1], [72, 0.5], [76, 0.5], [79, 1], [76, 0.5], [79, 0.5], [84, 3]],
  [[79, 0.5], [76, 0.5], [72, 0.5], [76, 0.5], [79, 1], [79, 1], [81, 0.5], [79, 0.5], [77, 0.5], [76, 0.5], [74, 1], [79, 1], [84, 2.5]],
  [[72, 0.5], [74, 0.5], [76, 1], [76, 0.5], [77, 0.5], [79, 1], [79, 0.5], [81, 0.5], [83, 1], [79, 0.5], [83, 0.5], [84, 3]],
];
let called = null;
/** A rank stepping off: a short roll, then fifes over a quick march. About four seconds, and under the shooting. */
export function advance(n) {
  halt();
  if (!ctx || ctx.state !== 'running') return;
  const all = ctx.createGain(), beat = 0.36, t0 = ctx.currentTime + 0.05, call = CALLS[n % CALLS.length], { drum, fife } = players(all);
  all.gain.value = 0.6;
  all.connect(out);
  called = { all, ctx };
  for (let i = 0; i < 10; i++) drum(t0 + (i / 10) * beat, 0.05 + 0.014 * i, 0.05);
  let at = 1;
  for (const [note, beats] of call) { for (const [off, v] of [[1, 0.13], [1.006, 0.08]]) fife(note, t0 + at * beat, beats * beat * 0.92, off, v); at += beats; }
  for (let b = 1; b < at - 0.5; b += 0.5) drum(t0 + b * beat, b % 1 ? 0.1 : 0.22);
  drum(t0 + at * beat, 0.32, 0.16);
}
/** No more of it: the match is over, or we have left. */
export function halt() {
  if (called) try { called.all.gain.setTargetAtTime(0.0001, called.ctx.currentTime, 0.08); } catch { /* it has closed */ }
  called = null;
}
/** on: they should be playing now. Said over and over; they start once, and stop when it isn't so any more. */
export function fifes(on) {
  if (!on || (corps && corps.ctx !== ctx)) { if (corps) { try { corps.all.gain.setTargetAtTime(0.0001, corps.ctx.currentTime, 0.08); } catch { /* it has closed */ } corps = null; } if (!on) return; }
  if (corps || !ctx || ctx.state !== 'running') return;
  const all = ctx.createGain(), t0 = ctx.currentTime + 0.15;
  all.gain.value = 0.9;
  all.connect(out);
  corps = { all, ctx };
  const { drum, fife } = players(all);
  let at = 2.75; // a roll first
  for (let i = 0; i < 34; i++) drum(t0 + (i / 34) * 2.6 * BEAT, 0.05 + 0.12 * (i / 34), 0.05);
  for (const [note, beats] of LINE) { if (note !== null) for (const [off, v] of [[1, 0.13], [1.006, 0.08]]) fife(note, t0 + at * BEAT, beats * BEAT * 0.94, off, v); at += beats; }
  for (let b = 4; b < 19; b++) for (const [d, v] of b % 2 ? [[0, 0.2], [0.5, 0.1], [0.75, 0.1]] : [[0, 0.26], [0.25, 0.08], [0.5, 0.14], [0.75, 0.08]]) drum(t0 + (b + d) * BEAT, v);
  for (let i = 0; i < 14; i++) drum(t0 + (19 + i / 14) * BEAT, 0.12, 0.05);
  drum(t0 + 20 * BEAT, 0.4, 0.2);
}
/** A Codsket going off: the flint, a fizz in the pan, and then a dull pop and a puff rather than a bang. */
export const musket = gunfire((near) => { wet(3800, 0.03, 0.8 * near); wet(5400, 0.08, 0.4 * near); setTimeout(() => { wet(820, 0.12, 2.9 * near); wet(330, 0.22, 2.8 * near); tone(185, 72, 0.12, 0.5 * near, 'triangle'); wet(1500, 0.34, 0.6 * near); }, 55); });
// ---------- the real sea: nothing here is higher than a cod can hear, about 470 Hz ----------
let depths = null;
/** The noise of a great deal of water. */
export function deep(on) {
  if (!on || !ctx || ctx.state !== 'running') { if (depths && !on) { const { s, v } = depths; depths = null; v.gain.setTargetAtTime(0, ctx.currentTime, 0.4); s.stop(ctx.currentTime + 2); } return; }
  if (depths) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
  s.buffer = hiss; s.loop = true; s.playbackRate.value = 0.5;
  f.type = 'lowpass'; f.frequency.value = 150;
  v.gain.setValueAtTime(0, ctx.currentTime);
  v.gain.setTargetAtTime(0.5, ctx.currentTime, 2.5);
  s.connect(f).connect(v).connect(out);
  s.start();
  depths = { s, v };
}
/** Somebody's tail, felt more than heard: a push of water, lower the longer they are (in centimetres). */
export function tail(near, len, side = 0) {
  if (!ctx || ctx.state !== 'running' || near < 0.03) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(), pan = ctx.createStereoPanner?.(), f = Math.max(38, 190 - len * 1.1), long = 0.12 + len / 420;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.7, t + long);
  v.gain.setValueAtTime(0.0008, t);
  v.gain.exponentialRampToValueAtTime(0.75 * near, t + long * 0.35);
  v.gain.exponentialRampToValueAtTime(0.0008, t + long);
  o.connect(v);
  if (pan) { pan.pan.value = Math.max(-0.95, Math.min(0.95, side)); v.connect(pan).connect(out); } else v.connect(out);
  o.start(t);
  o.stop(t + long + 0.02);
}
/** A cod eats by opening its mouth all at once. */
export const munch = () => { wet(330, 0.14, 1.3); tone(210, 90, 0.12, 0.35, 'sine'); wet(240, 0.09, 0.7); };

/** One stroke of a tail. fast: 0..1.3. The slower it swims, the lower and softer. side: -1 left to 1 right. */
export function stroke(near, fast, side = 0) {
  if (!ctx || ctx.state !== 'running' || near * fast < 0.01) return;
  const t = ctx.currentTime, long = 0.2 - fast * 0.05, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(), pan = ctx.createStereoPanner?.();
  s.buffer = hiss;
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime((420 + fast * 260) * (0.85 + Math.random() * 0.3), t);
  f.frequency.exponentialRampToValueAtTime(260, t + long);
  v.gain.setValueAtTime(0.0008, t);
  v.gain.exponentialRampToValueAtTime(Math.max(0.001, 0.6 * near * fast), t + 0.045);
  v.gain.exponentialRampToValueAtTime(0.0008, t + long);
  s.connect(f).connect(v);
  if (pan) { pan.pan.value = Math.max(-0.9, Math.min(0.9, side * 0.9)); v.connect(pan).connect(out); } else v.connect(out);
  s.start(t, Math.random());
  s.stop(t + long + 0.02);
}
/** A bullet going by: a crack, and the air closing behind it. */
export const whizz = gunfire((near) => { wet(4600, 0.03, 0.9 * near); tone(2600 + Math.random() * 500, 700, 0.11, 0.05 * near, 'sawtooth'); wet(1500, 0.14, 0.35 * near); });
/** Something long going through the air: a breath that rises and falls in pitch, soft at both ends. */
function air(low, high, len, vol) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
  s.buffer = hiss;
  f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(low, t); f.frequency.exponentialRampToValueAtTime(high, t + len * 0.45); f.frequency.exponentialRampToValueAtTime(low * 0.8, t + len);
  v.gain.setValueAtTime(0.0008, t); v.gain.exponentialRampToValueAtTime(vol, t + len * 0.4); v.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(v).connect(out);
  s.start(t); s.stop(t + len + 0.02);
}
/** The codonet, thrust. */
export const stab = gunfire((near) => air(230, 850, 0.42, 4.2 * near));
/** And what it goes into: in with a thud and a squelch, and out again. */
export const flesh = gunfire((near) => setTimeout(() => {
  wet(1600, 0.06, 2.2 * near); wet(bloody ? 420 : 560, 0.2, 5 * near); tone(150, 62, 0.1, 0.4 * near);
  setTimeout(() => { wet(760, 0.16, 3 * near); if (bloody) wet(340, 0.24, 3.5 * near); }, 130);
}, 120));
export const locked = () => { for (const t of [0, 0.09]) tone(1650, 1650, 0.05, 0.12, 'square', t); };
