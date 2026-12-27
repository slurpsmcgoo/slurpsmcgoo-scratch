// Loop, input, menus and drawing.
import * as audio from './audio.js';
import { ARCHER_H, BLOCKS_PER_BEAT as V, STEP, archerX, arrowX, hopHeight, makeBot, newPlayer, step } from './core.js';
import { drawGate, drawGloom, drawJourney, palette } from './scenery.js';
import { SONGS, leadLine, levelFor, parseTrack } from './songs.js';
import { SPACE_COLORS, drawArc, drawBeacon, drawComet, drawPortal, drawRocket, drawRubble, drawShock, drawSpace, drawWells, loudness, wellLook } from './space.js';
import { drawArcher, drawArrow, drawBeam, drawTraveller } from './sprites.js';
import { makeTempo } from './tempo.js';

const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const g = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEAD = 2; // count-in beats
const RETRY_MS = 650;
const TAU = Math.PI * 2;

const best = (() => {
  try { return JSON.parse(localStorage.getItem('carol-hop-best-2')) || {}; } catch { return {}; }
})();
const saveBest = () => { try { localStorage.setItem('carol-hop-best-2', JSON.stringify(best)); } catch { /* private mode */ } };

let mode = 'menu'; // menu | play | dead | paused | won | cal
let song = SONGS[0];
let level = levelFor(song);
let notes = []; // the melody, for the space level's constellation
let loud = [];
let tempo = makeTempo(song.bpm);
let p = newPlayer(-LEAD);
let clock = -LEAD; // beats, smoothed copy of the audio clock
let hold = false; // finger is down
let tapped = false; // a tap not yet used, so very quick taps always count
let tries = 1;
let watching = false; // the menu's bot switch
let bot = null; // the bot's hold(p) while it plays
let from = 0; // beat of the last checkpoint reached
let began = 0; // beat this try started from
let died = 0;
let spin = 0;
let camY = 0;
let bits = []; // particles
let note = null; // timing feedback { text, x, y, life }
let lit = new Set(); // lights tapped on time
let last = 0;

// ---------- flow ----------
function begin(s) {
  song = s;
  level = levelFor(s);
  notes = s.scene === 'space' ? leadLine(s) : [];
  loud = s.loud ? parseTrack(s.loud) : [];
  tempo = makeTempo(s.bpm, s.endBpm, level.length);
  tries = 1;
  from = 0;
  bits = [];
  audio.unlock();
  paintSky();
  run();
}
function run() {
  began = from;
  bot = watching ? makeBot(level) : null;
  p = newPlayer(from - LEAD, from);
  clock = from - LEAD;
  spin = 0;
  note = null;
  lit = new Set();
  hold = tapped = false;
  mode = 'play';
  audio.startSong(song, LEAD, undefined, from);
  $('tag').hidden = !bot;
  $('menu').hidden = true;
  $('hud').hidden = false;
}
const percent = () => Math.max(0, Math.min(100, Math.floor((p.beat / level.length) * 100)));
function record() {
  if (bot) return; // the bot's scores aren't yours
  best[song.id] = Math.max(best[song.id] || 0, percent());
  saveBest();
}
function showMenu(head, say, canResume = false) {
  $('head').textContent = head;
  $('say').textContent = say;
  $('resume').hidden = !canResume;
  $('tag').hidden = true;
  $('songs').innerHTML = SONGS.map((s, i) => `<button class="go" data-i="${i}"><b>${s.title}</b><i>${s.credit}</i><span>${s.grade}<br>${best[s.id] || 0}%</span></button>`).join('');
  $('menu').hidden = false;
  $('hud').hidden = true;
}
function pause() {
  if (mode === 'cal') { taps = []; endCalibration(); }
  if (mode !== 'play' && mode !== 'dead') return;
  if (mode === 'dead') p = newPlayer(-LEAD);
  const fresh = mode === 'dead';
  mode = 'paused';
  audio.pauseAudio();
  showMenu('Paused', fresh ? 'Pick a carol to restart.' : `${song.title}, ${percent()}%`, !fresh);
}
$('songs').addEventListener('click', (e) => {
  const b = e.target.closest('.go');
  if (b) begin(SONGS[b.dataset.i]);
});
$('resume').addEventListener('click', () => {
  $('tag').hidden = !bot;
  audio.resumeAudio();
  hold = tapped = false;
  mode = 'play';
  $('menu').hidden = true;
  $('hud').hidden = false;
});
$('pause').addEventListener('click', pause);
let muted = false;
$('mute').addEventListener('click', () => {
  muted = !muted;
  audio.setMuted(muted);
  $('mute').setAttribute('aria-pressed', muted);
  $('mute').style.opacity = muted ? 0.45 : 1;
});
document.addEventListener('visibilitychange', () => document.hidden && pause());

// ---------- sound delay ----------
const CAL_BPM = 100;
const CAL_CLICKS = 14;
let taps = [];
let delayMs = 0;
try { delayMs = Number(localStorage.getItem('carol-hop-delay')) || 0; } catch { /* private mode */ }
audio.setDelay(delayMs / 1000);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

function calibrate() {
  audio.unlock();
  audio.setDelay(0);
  audio.startClicks(CAL_BPM, CAL_CLICKS);
  taps = [];
  mode = 'cal';
  $('menu').hidden = true;
  $('cal').hidden = false;
  $('calsay').textContent = 'Close your eyes if it helps.';
}
function calTap() {
  const b = audio.heardBeat();
  if (b === null || b < 1.5) return; // the first two are for finding the tempo
  taps.push((b - Math.round(b)) * (60000 / CAL_BPM));
  $('calsay').textContent = `${taps.length} taps`;
}
function endCalibration() {
  audio.stopSong(0.2);
  mode = 'menu';
  $('cal').hidden = true;
  const mid = taps.length ? median(taps) : 0;
  const steady = taps.length >= 6 && median(taps.map((t) => Math.abs(t - mid))) < 45;
  if (steady) {
    delayMs = Math.round(mid);
    try { localStorage.setItem('carol-hop-delay', delayMs); } catch { /* private mode */ }
  }
  audio.setDelay(delayMs / 1000);
  showMenu('Carol Hop', steady ? `Matched: ${delayMs} ms. Pick a carol.` : 'Those taps were too uneven to use. Try again?');
}
$('sync').addEventListener('click', calibrate);
$('bot').addEventListener('click', () => {
  watching = !watching;
  $('bot').setAttribute('aria-checked', watching);
  $('bot').textContent = `Watch the bot play: ${watching ? 'on' : 'off'}`;
  $('say').textContent = watching ? 'Pick a level and the bot will play it.' : 'Tap at each light. No light? Stay low.';
});

// ---------- input ----------
const down = () => {
  if (mode === 'cal') calTap();
  else if (!bot) hold = tapped = true;
};
const up = () => { hold = false; };
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); down(); });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, up);
document.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // no zoom or scroll
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') pause();
  if (!['play', 'cal'].includes(mode) || !['Space', 'ArrowUp', 'KeyW'].includes(e.code)) return;
  e.preventDefault();
  if (!e.repeat) down();
});
addEventListener('keyup', up);

// ---------- update ----------
function burst(n, colors, x, y, power) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU;
    const s = power * (0.3 + Math.random());
    bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + power * 0.6, life: 1, c: colors[i % colors.length], r: 0.06 + Math.random() * 0.1 });
  }
}
/** Say how close a jump was to its light. */
function judge() {
  const l = level.lights.find((k) => Math.abs(k.beat - p.beat) < 0.45);
  if (!l) return;
  const ms = ((p.beat - l.beat) * 60000) / tempo.bpmAt(p.beat);
  const good = Math.abs(ms) < 45;
  if (good) lit.add(l.beat);
  note = { text: good ? 'Perfect' : ms < 0 ? 'Early' : 'Late', good, x: l.beat * V, y: l.y + 3, life: 1 };
}
function update(dt) {
  if (mode === 'cal' && (audio.heardBeat() ?? -9) > CAL_CLICKS - 0.4) endCalibration();
  if (note && (note.life -= dt * 1.8) <= 0) note = null;
  if (mode === 'play') {
    clock += (dt * tempo.bpmAt(clock)) / 60;
    const heard = audio.heardBeat();
    if (heard !== null) {
      const err = heard - clock;
      clock += Math.abs(err) > 0.25 ? err : err * 0.1; // follow the music without jitter
    }
    while (p.beat < clock && mode === 'play') {
      const jumps = p.jumps;
      step(p, level, bot ? bot(p) : hold || (tapped && p.grounded));
      if (p.jumps > jumps) {
        tapped = false;
        burst(5, ['#fff', '#dff1ff'], p.beat * V, p.y, 2);
        judge();
      }
      if (p.bounced) { audio.boing(); burst(14, ['#ffd76a', '#fff'], p.beat * V, 0.3, 4); }
      if (p.stomped) { audio.stomp(); burst(18, ['#7fa04f', '#ffb52e', '#5b5f66'], p.beat * V, ARCHER_H, 5); }
      const mark = song.checkpoints?.findLast((c) => c <= p.beat) ?? 0;
      if (mark > from && !p.dead) {
        from = mark;
        note = { text: 'Checkpoint', good: true, x: p.beat * V, y: 3.4, life: 1.4 };
      }
      if (p.dead) {
        mode = 'dead';
        died = performance.now();
        record();
        audio.stopSong();
        audio.crash();
        burst(26, ['#e23b4e', '#ffd76a', '#fff'], p.beat * V, p.y + 0.5, 6);
      } else if (p.won) {
        mode = 'won';
        record();
        audio.cheer();
        burst(90, ['#e23b4e', '#ffd76a', '#39c07f', '#fff'], p.beat * V + 2, p.y + 2, 9);
        setTimeout(() => mode === 'won' && (bot ? showMenu('That’s how!', `The bot cleared ${song.title}.`) : showMenu('You made it!', `${song.title} cleared in ${tries} ${tries === 1 ? 'try' : 'tries'}.`)), 1300);
      }
    }
    // A tap in mid-air is remembered only briefly, so it can't fire long after.
    if (tapped && !hold) { if ((update.wait = (update.wait || 0) + dt) > 0.09) tapped = false; } else update.wait = 0;
    spin = p.grounded ? 0 : spin + (dt * tempo.bpmAt(p.beat) / 60) * TAU; // one somersault a beat
  } else if (mode === 'dead' && performance.now() - died > RETRY_MS) {
    tries++;
    run();
  }
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 14 * dt; b.life -= dt * 1.2; }
  bits = bits.filter((b) => b.life > 0);
  // Follow only when a hop would leave the screen, so the landing spot stays in view.
  const room = (H * (H > W ? 0.7 : 0.8)) / U - 1.5;
  camY += (Math.max(0, p.y - room) - camY) * Math.min(1, dt * 6);
}

// ---------- drawing ----------
let W, H, U, dpr;
const sky = document.createElement('canvas');
const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, s: 0.03 + Math.random() * 0.07 }));

/** A comet slides down with the melody, reaching its line on its own beat. */
function dive(comet) {
  if (p.beat >= comet.beat) return 0;
  const i = notes.findLastIndex((n) => n.at <= p.beat);
  if (i < 0 || !notes[i + 1]) return 0;
  const f = (p.beat - notes[i].at) / (notes[i + 1].at - notes[i].at);
  const now = notes[i].midi + (notes[i + 1].midi - notes[i].midi) * f;
  const goal = notes.findLast((n) => n.at <= comet.beat).midi;
  return Math.max(0, Math.min(4, (now - goal) * 0.4));
}
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  U = Math.min(W / 9.5, H / 7.6, 74); // pixels per block
  paintSky();
}
function paintSky() {
  sky.width = W * dpr;
  sky.height = H * dpr;
  const c = sky.getContext('2d');
  c.scale(dpr, dpr);
  const [a, b] = song.skies[0].split(',');
  const grad = c.createLinearGradient(0, 0, 0, H * 0.8);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#fff';
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.25 + rnd() * 0.6; c.beginPath(); c.arc(rnd() * W, rnd() * H * 0.6, 0.5 + rnd() * 1.1, 0, TAU); c.fill(); }
  const mx = W * 0.76, my = H * (H > W ? 0.15 : 0.24), mr = Math.min(W, H) * 0.11;
  c.globalAlpha = 0.12;
  c.beginPath(); c.arc(mx, my, mr * 1.5, 0, TAU); c.fill();
  c.globalAlpha = 1;
  c.fillStyle = '#fff3cf';
  c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
}
function hills(x, ground, speed, height, color, trees) {
  const off = x * U * speed;
  const gap = trees ? U * 1.5 : 0;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, H);
  const top = (sx) => ground - height * U * (0.55 + 0.3 * Math.sin((sx + off) / (U * 3.1)) + 0.15 * Math.sin((sx + off) / (U * 1.3)));
  for (let sx = 0; sx <= W + 12; sx += 12) g.lineTo(sx, top(sx));
  g.lineTo(W + 12, H);
  g.fill();
  if (!trees) return;
  for (let i = Math.floor(off / gap) - 1; i * gap - off < W + U; i++) {
    const sx = i * gap - off + ((i * 37) % 11) * U * 0.06;
    const s = U * (0.7 + (((i * 53) % 7) + 7) % 7 * 0.11);
    const y = top(sx) + 5;
    g.beginPath();
    for (const [w, a, b] of [[0.62, 0, 0.9], [0.48, 0.5, 1.35], [0.32, 1, 1.75]]) { g.moveTo(sx - s * w, y - s * a); g.lineTo(sx, y - s * b); g.lineTo(sx + s * w, y - s * a); }
    g.fill();
  }
}
let capColor = '#f4faff';
let drift = 0;
let drawn = 0;
function snowCap(x, y, w, h) {
  g.fillStyle = capColor;
  g.beginPath();
  g.roundRect(x - 2, y, w + 4, h, h / 2);
  g.fill();
}
function draw(now) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const x = p.beat * V;
  const t = Math.max(0, Math.min(1, p.beat / level.length));
  const space = song.scene === 'space';
  const themed = song.journey || space;
  const C = space ? SPACE_COLORS : palette(song, t);
  if (!themed) g.drawImage(sky, 0, 0, W, H);
  // Second colour fades in and out with each half of the song.
  const mix = calm || themed ? 0 : 0.5 - 0.5 * Math.cos((Math.max(0, p.beat) / 64) * Math.PI);
  if (mix > 0.01) { g.globalAlpha = mix * 0.55; g.fillStyle = song.skies[1].split(',')[1]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  const ground = H * (H > W ? 0.7 : 0.8) + camY * U;
  const left = W * (H > W ? 0.2 : 0.24);
  const SX = (wx) => left + (wx - x) * U;
  const SY = (wy) => ground - wy * U;
  const pulse = mode === 'play' && !calm ? Math.max(0, 1 - (((p.beat % 1) + 1) % 1) * 3) : 0;
  if (space) drawSpace(g, { W, H, U, x, beat: p.beat, left, ground, loud: loudness(loud, p.beat), pulse, level, notes, V });
  else if (song.journey) drawJourney(g, { W, H, U, x, ground, t, pulse, total: level.length * V, colors: C });
  else {
    hills(x, ground, 0.08, 3.4, '#ffffff1f', false);
    hills(x, ground, 0.22, 1.5, '#0b2b3a66', true);
  }

  // Snow falls; on the journey, drifting pollen turns into rising embers.
  const dt = Math.min(0.05, (now - drawn) / 1000);
  drawn = now;
  if (!calm && !space) drift += dt * (song.journey ? 0.4 - 3.4 * t : 1);
  g.fillStyle = song.journey ? (t < 0.35 ? '#fff3b0' : t < 0.6 ? '#c9b8b0' : '#ff8a3c') : '#fff';
  for (const f of flakes) {
    const fx = (((f.x * W - (calm ? 0 : x * U * f.s * 3)) % W) + W) % W;
    const fy = (((f.y + drift * f.s) % 1) + 1) % 1 * H;
    g.globalAlpha = 0.65;
    g.beginPath(); g.arc(fx, fy, f.r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;

  if (space) drawWells(g, { W, H, U, SX, ground, level, V, x, left });
  else {
    // Ground, with a mark on every beat.
    g.fillStyle = C.ground;
    g.fillRect(0, ground, W, H - ground + 400);
    for (let b = Math.ceil((x - left / U) / V); SX(b * V) < W; b++) {
      g.fillStyle = b % 4 ? C.beat : C.bar;
      g.fillRect(SX(b * V) - 2, ground, 4, H);
    }
    capColor = C.cap;
    snowCap(-10, ground - 2, W + 20, U * 0.22 + pulse * 3);
  }

  const seen = (wx, pad = 1) => SX(wx) > -pad * U && SX(wx) < W + pad * U;
  for (const r of level.roofs) {
    if (SX(r.x1) < -U || SX(r.x0) > W + U) continue;
    const a = SX(r.x0), w = (r.x1 - r.x0) * U, y = SY(r.h);
    g.fillStyle = C.mortar;
    g.fillRect(a, y, w, ground - y);
    g.save();
    g.beginPath(); g.rect(a, y, w, ground - y); g.clip();
    g.fillStyle = C.brick;
    for (let row = 0; row * U * 0.33 < ground - y; row++)
      for (let k = Math.floor((-a - U) / (U * 0.8)); a + k * U * 0.8 < Math.min(W, a + w); k++) if (k >= -1) g.fillRect(a + (k + (row % 2) / 2) * U * 0.8 + 2, ground - (row + 1) * U * 0.33 + 2, U * 0.8 - 4, U * 0.33 - 4);
    g.restore();
    snowCap(a, y - 1, w, U * 0.2);
  }
  for (const s of level.spikes) {
    if (!seen(s.x)) continue;
    if (s.shock) { drawShock(g, SX(s.x), SY(s.y), U, pulse); continue; }
    const a = SX(s.x), y = SY(s.y) + 2, w = U * 0.36 * s.size, h = U * 0.92 * s.size;
    g.fillStyle = space ? wellLook(s.hop).spike : C.spike;
    g.strokeStyle = C.edge;
    g.lineWidth = Math.max(2, U * 0.06);
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(a - w, y); g.lineTo(a, y - h); g.lineTo(a + w, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.shade;
    g.beginPath(); g.moveTo(a, y - h * 0.85); g.lineTo(a + w * 0.8, y); g.lineTo(a, y); g.fill();
  }
  for (const d of level.pads) {
    if (!seen(d.x)) continue;
    const a = SX(d.x), y = SY(0), s = U * (0.5 + pulse * 0.05);
    g.fillStyle = '#ffd76a';
    g.strokeStyle = '#8a5a00';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(a - s * 0.9, y); g.quadraticCurveTo(a - s * 0.5, y - s * 0.2, a - s * 0.45, y - s * 0.6); g.arc(a, y - s * 0.6, s * 0.45, Math.PI, 0); g.quadraticCurveTo(a + s * 0.5, y - s * 0.2, a + s * 0.9, y); g.closePath(); g.fill(); g.stroke();
  }
  for (const b of level.beams) if (SX(b.x1) > -U && SX(b.x0) < W + U) {
    if (space) drawRubble(g, SX(b.x0), SX(b.x1), SY(b.y), U);
    else drawBeam(g, SX(b.x0), SX(b.x1), SY(b.y), U, C);
  }
  level.archers.forEach((a, i) => {
    const ax = archerX(a, p.beat);
    if (!seen(ax, 2)) return;
    const fell = p.down[i];
    const gone = fell === undefined ? 0 : Math.min(1, (p.beat - fell) * 2.5);
    if (gone >= 1) return;
    const walking = p.beat > a.from && ax < (a.tap + 0.88) * V;
    const shot = level.arrows.find((k) => k.beat > p.beat && k.beat <= p.beat + 1 && k.beat < a.tap);
    g.globalAlpha = 1 - gone * 0.6;
    drawArcher(g, SX(ax), SY(0), U, { stride: walking ? p.beat * TAU : 0, draw: shot ? 1 - (shot.beat - p.beat) : 0, aim: shot?.high ? 1 : 0, squash: gone });
    g.globalAlpha = 1;
  });
  if (space) {
    for (const a of level.arrows) if (seen(arrowX(a, p.beat), 3)) drawComet(g, SX(arrowX(a, p.beat)), SY(a.y + dive(a)), U, a.high);
    for (const c of song.checkpoints ?? []) if (seen(c * V)) drawBeacon(g, SX(c * V), ground, U, c <= from);
    level.lights.filter((l) => l.beat > p.beat - 0.1).slice(0, 2).forEach((l, i) => seen(l.beat * V) && drawArc(g, l, SX, SY, V, hopHeight(l.hop), U, i ? 0.35 : 0.8));
  } else for (const a of level.arrows) if (p.beat >= a.beat && p.beat < a.beat + 2) {
    // A high shot climbs from the bow to its line.
    const up = a.high ? Math.min(1, (p.beat - a.beat) * 4) : 1;
    drawArrow(g, SX(arrowX(a, p.beat)), SY(0.46 + (a.y - 0.46) * up), U, 1, a.high && up < 1 ? 0.6 : 0);
  }
  // Lights: tap as the player reaches each one.
  for (const l of level.lights) {
    const wx = l.beat * V;
    if (!seen(wx)) continue;
    const a = SX(wx), y = SY(l.y), on = lit.has(l.beat);
    const near = Math.max(0, 1 - Math.abs(l.beat - p.beat) * 2.5);
    g.fillStyle = '#ffd76a';
    g.globalAlpha = 0.25 + near * 0.35 + (on ? 0.2 : 0);
    g.beginPath(); g.arc(a, y, U * (0.42 + near * 0.3), Math.PI, 0); g.fill();
    g.globalAlpha = 1;
    g.fillStyle = on ? '#fff' : '#ff9f1c';
    g.strokeStyle = '#7a3b00';
    g.lineWidth = 2;
    g.beginPath(); g.arc(a, y, U * 0.25, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  }
  // Finish: a lit tree.
  const fx = SX(level.length * V + 2.2);
  if (fx < W + 3 * U && space) drawPortal(g, fx, ground, U, now / 300);
  else if (fx < W + 3 * U && song.journey) drawGate(g, fx, ground, U, pulse);
  else if (fx < W + 3 * U) {
    g.fillStyle = '#5b3420';
    g.fillRect(fx - U * 0.2, ground - U * 0.6, U * 0.4, U * 0.6);
    g.fillStyle = '#157a4c';
    g.beginPath();
    for (const [w, a, b] of [[1.5, 0.5, 2.1], [1.2, 1.4, 3], [0.8, 2.3, 3.9]]) { g.moveTo(fx - w * U, ground - a * U); g.lineTo(fx, ground - b * U); g.lineTo(fx + w * U, ground - a * U); }
    g.fill();
    [[-0.8, 0.8], [0.1, 0.9], [0.9, 0.75], [-0.4, 1.6], [0.5, 1.7], [0, 2.5], [-0.3, 3], [0, 3.9]].forEach(([dx, dy], i) => { g.fillStyle = i === 7 ? '#ffd76a' : ['#ffd76a', '#ff6b7d', '#8fe3ff'][i % 3]; g.beginPath(); g.arc(fx + dx * U, ground - dy * U, U * (i === 7 ? 0.24 : 0.11), 0, TAU); g.fill(); });
  }

  if (mode !== 'dead' && space) drawRocket(g, left, SY(p.y), U, { vy: p.vy, burn: p.grounded ? 0 : Math.max(0, p.vy / 9), beat: p.beat });
  else if (mode !== 'dead') drawTraveller(g, left, SY(p.y), U, { spin, stride: p.beat * TAU, air: !p.grounded, festive: !song.journey });
  for (const b of bits) { g.globalAlpha = Math.max(0, b.life); g.fillStyle = b.c; g.beginPath(); g.arc(SX(b.x), SY(b.y), b.r * U, 0, TAU); g.fill(); }
  if (song.journey) drawGloom(g, W, H, t);
  if (note) {
    g.globalAlpha = Math.min(1, note.life * 2);
    g.fillStyle = note.good ? '#ffe28a' : '#fff';
    g.textAlign = 'center';
    g.font = `900 ${U * 0.42}px Nunito, system-ui, sans-serif`;
    g.fillText(note.text, SX(note.x + 0.5), SY(note.y + (1 - note.life) * 0.5));
  }
  g.globalAlpha = 1;
  if ((mode === 'play' || mode === 'dead') && p.beat < began + 4) {
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = `900 ${U * 0.5}px Nunito, system-ui, sans-serif`;
    g.fillText(bot ? 'Bot playing' : tries === 1 ? 'Tap at each light' : `Try ${tries}`, SX(began * V + 5), SY(4));
  }
  if (!$('hud').hidden) {
    $('fill').style.transform = `scaleX(${Math.max(0, Math.min(1, p.beat / level.length))})`;
    $('pct').textContent = `${percent()}%`;
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  draw(now);
  requestAnimationFrame(frame);
}
addEventListener('resize', resize);
resize();
showMenu('Carol Hop', 'Tap at each light. No light? Stay low.');
requestAnimationFrame(frame);

// For automated checks only.
window.__carolHop = { state: () => ({ mode, beat: p.beat, y: p.y, tries, heard: audio.heardBeat() }), press: down, release: up, STEP };
