// Wet, silly noises, made on the spot, and a recorded announcer.
import { makeBand } from './techno.js';
import { DAYUM, GUNS, SHOTGUN, SLAP, VOICE } from './voice.js';

let ctx, out, hiss;
let muted = false;
let bloody = false;
let stale = false; // the page was hidden, after which iPhones may play nothing though all looks well
let dancing = false; // in a party the song is the sound of the guns, and of nearly everything else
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
      out.gain.value = muted ? 0 : 0.6;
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
export function hidden() { stale = true; music(false); }

// ---------- menu music ----------
const LOOP = 21; // seconds: eight phrases. The file is a little longer, so nothing is cut short.
let song = null; // the recording, once it has loaded
let tune = null; // it playing: { source, gain }
/** Call as often as you like: starts, keeps going or fades away. */
export function music(on) {
  if (!ctx || ctx.state !== 'running') return;
  if (!on) {
    if (!tune) return;
    tune.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    tune.source.stop(ctx.currentTime + 0.7);
    tune = null;
    return;
  }
  if (tune) return;
  if (!song) {
    song = 'coming';
    fetch('./menu.mp3').then((r) => { if (!r.ok) throw r; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((a) => { song = a; }).catch(() => { song = 'missing'; });
  }
  if (typeof song === 'string') return;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  Object.assign(source, { buffer: song, loop: true, loopStart: 0, loopEnd: Math.min(LOOP, song.duration) });
  gain.gain.value = 0.9;
  source.connect(gain).connect(out);
  source.start();
  tune = { source, gain };
}
export function mute(m) { muted = m; if (ctx) out.gain.value = m ? 0 : 0.6; }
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
/** near is 0..1: how close the noise is. */
let last = 0;
/** The cod gun. Never the same one twice running. */
export const shot = gunfire((near) => clip(`gun${(last = (last + 1 + (Math.random() < 0.5)) % 3) + 1}`, 1.05 * near, 0.95 + Math.random() * 0.1));
/** A zombie: a moan that slides, and a bite. */
export const moan = gunfire((near) => { const f = 70 + Math.random() * 70; tone(f * 1.3, f * 0.8, 0.8 + Math.random() * 0.5, 0.3 * near, 'sawtooth'); tone(f * 2.02, f * 1.1, 0.7, 0.12 * near, 'triangle', 0.05); });
export const bite = gunfire((near) => { wet(900, 0.07, 1.1 * near); wet(300, 0.12, 0.9 * near); tone(210, 90, 0.1, 0.4 * near, 'square'); });
/** A wave coming, and a wave beaten. */
export const horn = (won) => { for (const [i, f] of (won ? [392, 523, 659] : [110, 104, 98]).entries()) tone(f, f * (won ? 1 : 0.94), won ? 0.25 : 0.7, 0.24, won ? 'triangle' : 'sawtooth', i * (won ? 0.12 : 0.28)); };
/** The Whispercod: a puff, and a click. Nobody far away hears it. */
export const smg = gunfire((near) => { wet(2600, 0.045, 0.34 * near); tone(520, 180, 0.035, 0.1 * near, 'triangle'); });
/** The cod copter: its blades, a beat at a time, its gun, and its end. */
export const blades = gunfire((near) => { wet(170, 0.07, 1.5 * near); tone(62, 40, 0.07, 0.5 * near, 'triangle'); });
export const cannon = gunfire((near) => clip('gun2', 1.1 * near, 0.62 + Math.random() * 0.06));
/** The minigun: the same guns, tighter and higher, since they run together. */
export const mini = gunfire((near) => clip(`gun${(last = (last + 1) % 3) + 1}`, 0.62 * near, 1.35 + Math.random() * 0.15));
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
export const gold = () => { for (const [i, f] of [659, 880, 1319].entries()) tone(f, f, 0.18, 0.18, 'sine', i * 0.07); };
/** A grenade going off. */
export const blast = gunfire((near, big) => clip('boom', 1.4 * near, big ? 0.62 : 0.94 + Math.random() * 0.12)); // slower is deeper, and longer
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
  g.gain.value = n === 'dayum' ? 1.3 : 1.5;
  s.connect(g).connect(out);
  s.start(ctx.currentTime + (n === 'dayum' ? 0 : 0.18));
}
/** Hot ground: the hiss of fish in a pan. */
export const sizzle = gunfire((near) => { wet(4200, 0.9, 0.5 * near); wet(2600, 0.5, 0.3 * near); });
export const charge = gunfire((near, deep) => { if (deep) { tone(55, 900, 2.2, 0.32 * near, 'sawtooth'); tone(82, 1350, 2.2, 0.2 * near, 'square'); tone(40, 120, 2.2, 0.4 * near); return; } tone(140, 1500, 0.75, 0.28 * near, 'sawtooth'); tone(70, 750, 0.75, 0.3 * near); });
export const rail = gunfire((near, deep) => clip(deep ? 'through' : 'snap', 1.18 * near));
/** A body arriving at a wall. */
export const spike = gunfire((near) => { setTimeout(() => { wet(500, 0.12, 1.2 * near); tone(160, 60, 0.18, 0.7 * near, 'square'); }, 110); });
export const rocket = gunfire((near) => clip('launch', 1.25 * near, 0.95 + Math.random() * 0.1));
/** Part of a building coming down. */
export const crumble = gunfire((near) => { for (let i = 0; i < 9; i++) setTimeout(() => wet(120 + Math.random() * 700, 0.1 + Math.random() * 0.22, 1.5 * near * (1 - i * 0.07)), i * 60 + Math.random() * 50); tone(70, 28, 0.7, 0.6 * near); });
/** A plate: thrown, bouncing, broken, and through somebody. */
export const plate = gunfire((near) => clip('throw', 1.1 * near, 0.95 + Math.random() * 0.1));
export const clink = gunfire((near, last) => clip(last ? 'smash' : 'ting', (last ? 1 : 0.75) * near, 0.9 + Math.random() * 0.2));
export const slice = gunfire((near) => clip('slice', 1.05 * near));
/** A microwave running, a tenth of a second at a time, and done. */
export const hum = gunfire((near, heat) => { for (const [f, v] of [[120, 0.34], [240, 0.2], [361, 0.1], [2450, 0.02]]) tone(f * (1 + heat * 0.25), f * (1 + heat * 0.25), 0.2, v * near, f > 1000 ? 'sine' : 'sawtooth'); });
export const ding = gunfire((near) => { clip('pop', 1.12 * near); setTimeout(() => clip('ding', 0.7 * near), 260); });
/** The bomb, counting down. */
export const beep = (near, high) => tone(high ? 1320 : 990, high ? 1320 : 990, 0.07, 0.3 * near, 'square');
/** Play one of the recorded noises. */
function clip(n, vol, rate = 1) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004 || !clips?.[n]) return;
  const s = ctx.createBufferSource(), v = ctx.createGain();
  s.buffer = clips[n];
  s.playbackRate.value = rate;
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
  s.playbackRate.value = 0.94 + Math.random() * 0.12; // no two quite alike
  v.gain.value = near;
  s.connect(v).connect(out);
  s.start();
}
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
