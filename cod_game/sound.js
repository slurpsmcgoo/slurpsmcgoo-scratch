// Wet, silly noises, made on the spot.
let ctx, out, hiss;
let muted = false;
let grim = false;
export const gritty = (on) => { grim = on; };
export function unlock() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain();
      out.gain.value = muted ? 0 : 0.6;
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ctx.resume().catch(() => {});
  } catch { ctx = null; }
}
export function mute(m) { muted = m; if (ctx) out.gain.value = m ? 0 : 0.6; }
function tone(from, to, len, vol, type = 'sine', wait = 0) {
  if (!ctx || vol < 0.004) return;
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
  if (!ctx || vol < 0.004) return;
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
export const shot = (near) => {
  if (grim) { wet(1700, 0.05, 1.1 * near); wet(260, 0.32, 1.3 * near); tone(150, 38, 0.2, 0.7 * near); return; } tone(240, 620, 0.09, 0.32 * near, 'triangle'); wet(900, 0.07, 0.4 * near); };
export const splat = (near) => {
  if (grim) { wet(240, 0.24, 1.3 * near); wet(900, 0.1, 0.7 * near); tone(120, 45, 0.16, 0.4 * near, 'sawtooth'); return; } wet(420, 0.13, 0.6 * near); tone(190, 80, 0.1, 0.25 * near); };
/** A body coming apart. */
export const gore = (near) => { for (let i = 0; i < 5; i++) setTimeout(() => wet(160 + Math.random() * 500, 0.22, 1.1 * near), i * 55); tone(85, 28, 0.45, 0.8 * near, 'sawtooth'); };
export const land = () => (grim ? tone(1500, 700, 0.04, 0.12, 'square') : tone(900, 1300, 0.06, 0.16, 'square'));
export const hurt = () => { tone(300, 110, 0.2, 0.4, 'sawtooth'); wet(300, 0.15, 0.5); };
export const codded = () => {
  if (grim) { tone(98, 49, 0.7, 0.45, 'sawtooth'); return; } for (const [i, f] of [523, 659, 784].entries()) tone(f, f * 1.02, 0.14, 0.2, 'triangle', i * 0.06); };
export const gold = () => { for (const [i, f] of [659, 880, 1319].entries()) tone(f, f, 0.18, 0.18, 'sine', i * 0.07); };
/** A grenade going off. */
export const blast = (near) => { wet(grim ? 130 : 260, 0.7, 2.2 * near); wet(1200, 0.12, 0.9 * near); tone(110, 26, 0.6, 1.1 * near, grim ? 'sawtooth' : 'triangle'); if (!grim) tone(700, 180, 0.35, 0.2 * near, 'square', 0.05); };
export const throwing = () => { wet(1400, 0.12, 0.35); tone(300, 520, 0.12, 0.14, 'triangle'); };
/** The battle in the distance: always quieter than the match. */
let busy = 0;
export function distant(type, far) {
  if (!ctx || ctx.currentTime < busy) return;
  busy = ctx.currentTime + 0.05;
  const v = Math.min(1, 26 / far) * (grim ? 1 : 0.6);
  if (type === 'gun') { wet(300, 0.1, 0.22 * v); tone(105, 52, 0.1, 0.12 * v, 'triangle'); }
  if (type === 'flak') wet(150, 0.35, 0.3 * v);
  if (type === 'crash') { wet(90, 1.4, 0.9 * v); tone(70, 24, 1.1, 0.4 * v); }
}
export const reload = () => { tone(180, 420, 0.12, 0.2, 'triangle', 0.35); wet(700, 0.08, 0.25); };
export const over = (won) => { for (const [i, f] of (won ? [523, 659, 784, 1047] : [392, 349, 311, 262]).entries()) tone(f, f, 0.3, 0.22, 'triangle', i * 0.15); };
