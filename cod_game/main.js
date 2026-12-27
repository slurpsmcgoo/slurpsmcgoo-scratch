// Loop, controls, menus and what goes where on screen.
import { codIcon } from './cod.js';
import { createRenderer, put, viewProjection } from './gl.js';
import { joinRoom, openRoom, tidyCode } from './net.js';
import { Guest, Host, cleanName } from './online.js';
import { ARENA, EYE, GOAL, MAG, MAX_HP, createGame, heading, step, target } from './sim.js';
import * as sound from './sound.js';
import { buildArena, writeTitle } from './world.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gfx = createRenderer(canvas);
const DT = 1 / 60;
const TAU = Math.PI * 2;
const touch = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTS = [[0.95, 0.68, 0.28], [0.93, 0.32, 0.3], [0.62, 0.4, 0.88], [0.98, 0.5, 0.72], [0.3, 0.72, 0.42], [0.98, 0.56, 0.2], [0.34, 0.5, 0.95]];
const css = ([r, g, b]) => `rgb(${[r, g, b].map((v) => Math.round(v * 255)).join()})`;
const LEVELS = [['easy', 'Tiddler', 'Easy bots'], ['medium', 'Catch of the day', 'Medium bots'], ['hard', 'Deep water', 'Hard bots']];

let mode = 'menu'; // menu | lobby | play | paused | over
let net = null; // the Host or Guest of an online match
let room = null; // the host's open room: { code, close }
let seat = 0; // which cod is ours
let g = null; // the match on screen; bots play one behind the menu
const self = () => g.ents[seat];
const label = (e) => (e.id === seat && mode !== 'menu' ? 'You' : e.name);
const safe = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // names come from other players
const input = { x: 0, z: 0, yaw: 0, pitch: 0, fire: false, jump: false };
let auto = touch;
let clock = 0; // seconds since load
let left = 0; // unsimulated time
let kick = 0; // gun recoil
let bob = 0;
let fallen = 0; // how far the view has tipped after being codded
let bits = []; // little cod flying about
let lines = [];
let quality = Math.min(1.75, devicePixelRatio || 1);

const floor = gfx?.rough(false), solid = gfx?.rough(), crowd = gfx?.fine(true), aloft = gfx?.fine(true), hand = gfx?.fine(true), title = gfx?.fine(true);
if (gfx) {
  const a = [], b = [];
  buildArena(a, b);
  floor.set(a);
  solid.set(b);
}

// ---------- menus ----------
const PARTS = ['board', 'resume', 'levels', 'online', 'meet', 'lobby', 'leave', 'row'];
/** Show the menu with the named parts. */
function showMenu(head, help, ...parts) {
  $('head').textContent = head;
  $('help').textContent = help;
  for (const p of PARTS) $(p).hidden = !parts.includes(p);
  $('note').textContent = '';
  $('leave').textContent = net ? 'Leave match' : 'Back';
  if (parts.includes('board')) $('board').innerHTML = g.ents.filter((e) => !e.off).sort((a, b) => b.score - a.score || a.lost - b.lost).map((e) => `<div class="${e.id === seat ? 'me' : ''}">${codIcon(css(TINTS[e.id]))}<span>${safe(label(e))}</span><span>${e.score}</span></div>`).join('');
  $('menu').hidden = false;
  $('hud').hidden = $('touch').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
}
/** Seven bots, to look at behind the menu. */
function watch() {
  g = createGame({ level: 'easy', seed: (clock * 1000) | 0 });
  Object.assign(g.ents[0], { bot: true, name: 'Codbert' });
}
const demo = () => mode === 'menu' || mode === 'lobby';
const goHome = (note = '') => {
  mode = 'menu';
  seat = 0;
  watch();
  showMenu('Everything is a cod', HELP, 'levels', 'online', 'row');
  $('note').textContent = note;
};
function play() {
  mode = 'play';
  sound.unlock();
  $('menu').hidden = true;
  $('hud').hidden = false;
  $('touch').hidden = !touch;
  input.x = input.z = 0;
  input.fire = input.jump = false;
  keys.clear();
  if (!touch) { try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* drag to look instead */ } }
}
/** Set up the view for a match that is starting. */
function enter(game, mine) {
  g = game;
  seat = mine;
  Object.assign(input, { yaw: self().yaw, pitch: 0 });
  bits = [];
  lines = [];
  fallen = left = 0;
  $('feed').textContent = '';
  shown = '';
  play();
}
const begin = (l) => enter(createGame({ level: l, seed: (Date.now() % 1e9) | 0 }), 0);
const HELP = touch ? 'Left thumb swims, right thumb aims.' : 'WASD to swim, mouse to aim and fire, space to flop. First to 15.';
$('levels').innerHTML = LEVELS.map(([id, name, sub], i) => `<button class="go" data-l="${id}">${codIcon(css(TINTS[[4, 5, 1][i]]))}<span>${name}<small>${sub}</small></span></button>`).join('');
$('levels').addEventListener('click', (e) => { const b = e.target.closest('.go'); if (b) begin(b.dataset.l); });
$('resume').addEventListener('click', play);
function pause() {
  if (mode !== 'play') return;
  mode = 'paused';
  showMenu(net ? 'The match goes on' : 'Paused', room ? `Match code ${room.code}` : HELP, 'resume', 'leave', 'row');
}
$('pause').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
const flip = (id, name, get, set) => $(id).addEventListener('click', () => {
  set(!get());
  $(id).setAttribute('aria-checked', get());
  $(id).textContent = `${name}: ${get() ? 'on' : 'off'}`;
});
flip('auto', 'Auto-fire', () => auto, (v) => { auto = v; });
let loud = true;
flip('mute', 'Sound', () => loud, (v) => { loud = v; sound.mute(!v); });
$('auto').textContent = `Auto-fire: ${auto ? 'on' : 'off'}`;
$('auto').setAttribute('aria-checked', auto);

// ---------- online ----------
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; };
$('name').value = store('cod-name') || ['Codbert', 'Codabel', 'Codwick', 'Codson', 'Codalina'][Math.floor(Math.random() * 5)];
const myName = () => { const n = cleanName($('name').value); store('cod-name', n); return n; };
const WHY = { offline: 'Couldn’t reach the matchmaking service. Check your connection and try again.', nobody: 'No match with that code. Check it with your host.', blocked: 'Found the match, but your networks wouldn’t connect. Try the same Wi-Fi, or switch between Wi-Fi and mobile data.', full: 'That match is full.', version: 'You and the host have different versions. Both refresh the page.', closed: 'The host ended the match.', lost: 'Lost the connection to the host.' };
let botLevel = 'medium';
let attempt = 0; // so an abandoned connection can't come back to life

function meet(code = '') {
  mode = 'menu';
  $('code').value = code;
  showMenu(code ? 'Join the match' : 'Play with friends', 'Up to seven cod. Everyone needs the same code.', 'meet', 'leave');
}
function leave(note = '') {
  attempt++;
  const old = net;
  room?.close();
  goHome(note);
  net = room = null;
  $('leave').textContent = 'Back';
  old?.close();
}
function lobby(board = false) {
  mode = board ? 'over' : 'lobby';
  const hosting = net instanceof Host;
  const { winner } = g;
  showMenu(board && winner ? (winner.id === seat ? 'You are the top cod!' : `${winner.name} is the top cod`) : hosting ? 'Your match' : 'You’re in', hosting ? 'Friends can join now or after you start.' : 'Waiting for the host to start.', ...(board ? ['board'] : []), 'lobby', 'leave', 'row');
  $('ticket').hidden = $('set').hidden = !hosting;
  $('mycode').textContent = room?.code ?? '';
  $('start').textContent = board ? 'Play again' : 'Start';
  $('bots').innerHTML = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['', 'No bots']].map(([v, n]) => `<button role="radio" data-b="${v}" aria-checked="${v === botLevel}">${n}</button>`).join('');
  people();
}
function people() {
  if (!net?.g) return;
  $('who').innerHTML = net.g.ents.filter((e) => !e.off && !e.bot).map((e) => `<span>${codIcon(css(TINTS[e.id]))}${safe(e.name)}${e.id === net.seat ? ' (you)' : ''}</span>`).join('');
}
const busy = (on, note = '') => { for (const b of [$('host'), $('join').querySelector('button')]) b.disabled = on; $('note').textContent = note; };

$('online').addEventListener('click', () => meet());
$('leave').addEventListener('click', () => leave());
$('host').addEventListener('click', async () => {
  sound.unlock();
  const mine = ++attempt;
  busy(true, 'Getting a code…');
  try {
    const host = new Host({ name: myName(), changed: (text) => { people(); if (mode === 'play') tell(text); else $('note').textContent = text; shown = ''; } });
    const opened = await openRoom((link) => host.accept(link));
    if (mine !== attempt) return opened.close();
    [net, room] = [host, opened];
    lobby();
  } catch { if (mine === attempt) busy(false, WHY.offline); return; }
  busy(false);
});
$('join').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = tidyCode($('code').value);
  if (code.length < 5) { $('note').textContent = 'The code has five letters or numbers.'; return; }
  $('code').blur();
  sound.unlock();
  const mine = ++attempt;
  busy(true, 'Looking for the match…');
  try {
    const link = await joinRoom(code);
    if (mine !== attempt) return link.close();
    const guest = new Guest(link, myName(), {
      joined: (playing) => { net = guest; busy(false); if (playing) enter(guest.g, guest.seat); else lobby(); },
      go: () => enter(guest.g, guest.seat),
      who: () => { people(); shown = ''; },
      gone: (why) => { if (mine === attempt) { busy(false); leave(WHY[why]); } },
    });
  } catch (err) { if (mine === attempt) busy(false, WHY[err.message] ?? WHY.blocked); }
});
$('bots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { botLevel = b.dataset.b; for (const o of $('bots').children) o.setAttribute('aria-checked', o === b); } });
$('start').addEventListener('click', () => { net.start(botLevel || 'medium', !!botLevel); enter(net.g, 0); });
$('share').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}#${room.code}`;
  try {
    if (navigator.share && touch) await navigator.share({ title: 'Cod', text: `Play Cod with me. Code: ${room.code}`, url });
    else { await navigator.clipboard.writeText(url); $('note').textContent = 'Link copied.'; }
  } catch (err) { if (err.name !== 'AbortError') $('note').textContent = url; }
});
addEventListener('pagehide', () => { if (net) { net.close(); room?.close(); } });

// ---------- controls ----------
const keys = new Set();
const look = (dx, dy, k) => {
  input.yaw -= dx * k;
  input.pitch = Math.max(-1.3, Math.min(1.3, input.pitch - dy * k));
};
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') pause();
  if (mode !== 'play') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); input.fire = false; });
let locked = false;
document.addEventListener('pointerlockchange', () => {
  if (locked && !document.pointerLockElement) pause(); // Escape releases the mouse
  locked = !!document.pointerLockElement;
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

const fingers = new Map(); // pointer id → { role, x, y, ox, oy }
const home = () => { $('stick').style.cssText = ''; $('knob').style.transform = ''; };
function press(e, role) {
  if (mode !== 'play') return;
  e.preventDefault();
  if (e.pointerType === 'mouse') { input.fire = true; if (!document.pointerLockElement) { fingers.set(e.pointerId, { role: 'look', x: e.clientX, y: e.clientY }); try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* keep dragging */ } } return; }
  fingers.set(e.pointerId, { role, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY });
  if (role === 'move') $('stick').style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto`;
  if (role === 'fire') input.fire = true;
  if (role === 'jump') input.jump = true;
}
canvas.addEventListener('pointerdown', (e) => press(e, e.clientX < innerWidth * 0.45 && ![...fingers.values()].some((f) => f.role === 'move') ? 'move' : 'look'));
$('fire').addEventListener('pointerdown', (e) => press(e, 'fire'));
$('jump').addEventListener('pointerdown', (e) => press(e, 'jump'));
addEventListener('pointermove', (e) => {
  if (mode !== 'play') return;
  if (document.pointerLockElement) return look(e.movementX, e.movementY, 0.0023);
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (f.role === 'move') {
    const dx = e.clientX - f.ox, dy = e.clientY - f.oy;
    const d = Math.hypot(dx, dy), k = Math.min(1, d / 46);
    input.x = d ? (dx / d) * k : 0;
    input.z = d ? (-dy / d) * k : 0;
    $('knob').style.transform = `translate(${input.x * 40}px,${-input.z * 40}px) rotate(${d > 6 ? Math.atan2(dy, dx) + Math.PI : 0}rad)`;
  } else look(e.clientX - f.x, e.clientY - f.y, e.pointerType === 'mouse' ? 0.004 : 0.0062);
  f.x = e.clientX;
  f.y = e.clientY;
});
const release = (e) => {
  if (e.pointerType === 'mouse') input.fire = false;
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (f?.role === 'move') { input.x = input.z = 0; home(); }
  if (f?.role === 'fire') input.fire = false;
  if (f?.role === 'jump') input.jump = false;
};
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, release);
document.addEventListener('touchstart', (e) => mode === 'play' && e.target.closest('#view,.key') && e.preventDefault(), { passive: false });

// ---------- heads-up display, also cod ----------
$('knob').innerHTML = codIcon('#ffd76a');
$('fire').innerHTML = codIcon('#ff7a70');
$('jump').innerHTML = codIcon('#7ad0ff');
$('cross').innerHTML = [0, 90, 180, 270].map((a) => `<i style="--a:${a}deg">${codIcon('#fff')}</i>`).join('');
$('hp').innerHTML = `<i>${codIcon('#ff7a70')}</i>`.repeat(MAX_HP);
$('mag').innerHTML = `<i>${codIcon('#ffd76a')}</i>`.repeat(MAG);
let shown = '';
function hud(me) {
  const rest = g.ents.filter((e) => e !== me && !e.off).reduce((a, b) => (b.score > (a?.score ?? -1) ? b : a), null);
  const say = g.winner ? '' : net?.quiet > 1.5 ? 'Waiting for the host…' : me.dead ? (me.killer ? `${me.killer} codded you` : '') : me.reload ? 'Reloading cod' : me.shield > 0 && g.t > 2 ? 'Slippery! No one can hit you yet' : '';
  const now = [me.hp, me.mag, me.score, rest?.score, rest?.name, say].join();
  if (now === shown) return;
  shown = now;
  [...$('hp').children].forEach((c, i) => c.classList.toggle('gone', i >= me.hp || !!me.dead));
  [...$('mag').children].forEach((c, i) => c.classList.toggle('gone', me.reload > 0 || i >= me.mag));
  $('hp').setAttribute('aria-label', `Health ${me.hp} of ${MAX_HP}`);
  $('mag').setAttribute('aria-label', `${me.mag} cod loaded`);
  $('score').innerHTML = `<span>You ${me.score}</span>${rest ? `<span>${safe(rest.name)} ${rest.score}</span>` : ''}<small>first to ${GOAL}</small>`;
  $('say').textContent = say;
}
function feed(by, who) {
  lines.push({ html: `${safe(label(by))}${codIcon(css(TINTS[by.id]))}${safe(label(who))}`, until: clock + 4 });
  lines = lines.slice(-4);
  drawFeed();
}
function tell(text) { lines.push({ html: safe(text), until: clock + 4 }); drawFeed(); }
const drawFeed = () => { $('feed').innerHTML = lines.map((l) => `<div>${l.html}</div>`).join(''); };

// ---------- happenings ----------
function burst(x, y, z, n, power, tint) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, u = Math.random();
    bits.push({ x, y, z, vx: Math.cos(a) * power * (0.4 + u), vy: power * (0.5 + Math.random()), vz: Math.sin(a) * power * (0.4 + u), spin: Math.random() * TAU, life: 0.55 + Math.random() * 0.4, tint, size: 0.2 + Math.random() * 0.16 });
  }
  if (bits.length > 160) bits = bits.slice(-160);
}
function react(events, playing) {
  const me = self();
  const near = (x, z) => (playing ? Math.max(0, 1 - Math.hypot(x - me.x, z - me.z) / 26) ** 1.5 : 0);
  for (const e of events) {
    const who = g.ents[e.id], by = g.ents[e.by];
    if (e.type === 'shot') {
      if (e.id === seat) kick = 1;
      sound.shot(e.id === seat ? 0.8 * +playing : near(who.x, who.z) * 0.5);
    } else if (e.type === 'splat') {
      burst(e.x, e.y, e.z, who ? 5 : 3, 2.4, TINTS[e.by]);
      sound.splat(near(e.x, e.z) * 0.7);
      if (playing && e.by === seat && who) { sound.land(); $('cross').style.setProperty('--gap', '32px'); setTimeout(() => $('cross').style.setProperty('--gap', '20px'), 90); }
      if (playing && e.id === seat && e.hurt) { sound.hurt(); $('sting').style.opacity = 0.75; setTimeout(() => { $('sting').style.opacity = 0; }, 90); }
    } else if (e.type === 'cod') {
      burst(who.x, who.y + 0.8, who.z, 16, 4.6, TINTS[e.id]);
      if (playing) { feed(by, who); if (e.by === seat) sound.codded(); }
    } else if (e.type === 'spawn' && e.id === seat && !demo()) Object.assign(input, { yaw: who.yaw, pitch: 0 });
    else if (e.type === 'gold' && e.id === seat && playing) sound.gold();
    else if (e.type === 'reload' && e.id === seat && playing) sound.reload();
    else if (e.type === 'win' && playing) {
      sound.over(e.id === seat);
      mode = 'over';
      setTimeout(() => {
        if (mode !== 'over') return;
        if (net) lobby(true);
        else showMenu(e.id === seat ? 'You are the top cod!' : `${who.name} is the top cod`, 'Go again?', 'board', 'levels', 'online', 'row');
      }, 1200);
    }
  }
  if (lines.length && lines[0].until < clock) { lines = lines.filter((l) => l.until >= clock); drawFeed(); }
}

function update(dt) {
  clock += dt;
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 13 * dt; b.spin += dt * 9; b.life -= dt; if (b.y < 0.1) { b.y = 0.1; b.vy *= -0.4; b.vx *= 0.7; b.vz *= 0.7; } }
  bits = bits.filter((b) => b.life > 0);
  kick = Math.max(0, kick - dt * 8);
  const live = !!net?.playing && mode !== 'menu' && mode !== 'lobby'; // an online match never stops
  if (mode === 'paused' && !live) return;
  if (net?.quiet > 20) return net.end('lost');
  if (live) g = net.g;
  const me = self();
  const playing = mode === 'play';
  let asked = playing ? input : { x: 0, z: 0, yaw: input.yaw, pitch: input.pitch, fire: false, jump: false };
  if (playing) {
    if (!touch || keys.size) {
      const k = (...c) => +c.some((x) => keys.has(x));
      input.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
      input.z = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown');
      input.jump = !!k('Space');
    }
    const t = me.dead ? null : target(g, me, 0.16);
    const on = !!t && t.off < t.size * 1.15;
    $('cross').classList.toggle('hot', on);
    if (t && touch) { // a gentle current towards whatever you are nearly aiming at
      const pull = Math.min(1, dt * 3.2);
      input.yaw += t.yaw * pull;
      input.pitch += t.pitch * pull;
    }
    asked = { ...input, fire: input.fire || (auto && on) };
    bob += Math.hypot(me.vx, me.vz) * dt;
  }
  left = Math.min(0.1, left + dt);
  while (left >= DT) {
    const events = live ? net.step(asked, DT) : step(g, asked, DT).events.splice(0);
    left -= DT;
    react(events, mode === 'play' || (live && mode === 'paused'));
    asked = { ...asked, yaw: input.yaw, pitch: input.pitch };
  }
  if (demo() && g.winner) watch();
  fallen += ((me.dead && !demo() ? 1 : 0) - fallen) * Math.min(1, dt * 7);
}

// ---------- drawing ----------
function draw() {
  const w = Math.round(innerWidth * quality), h = Math.round(innerHeight * quality);
  const aspect = w / h;
  const f = left / DT;
  const mix = (a, b) => a + (b - a) * f;
  const me = self();
  const menu = demo();
  const fov = aspect > 1 ? 1.12 : 2 * Math.atan(Math.tan(0.56) / aspect);
  let eye, yaw, pitch, roll = 0;
  if (menu) {
    const a = calm ? 0.6 : clock * 0.08;
    eye = [Math.sin(a) * 30, 15, Math.cos(a) * 30];
    yaw = a;
    pitch = aspect > 1 ? -0.42 : -0.3;
  } else {
    eye = [mix(me.px, me.x), mix(me.py, me.y) + EYE - fallen * 0.75 + (calm ? 0 : Math.sin(bob * 1.7) * 0.035), mix(me.pz, me.z)];
    yaw = input.yaw;
    pitch = input.pitch;
    roll = fallen * 1.2;
  }
  gfx.begin(w, h, pitch, fov);

  const list = [], sky = [];
  for (const e of g.ents) {
    if (e.off || (e.id === seat && !menu)) continue;
    const c = TINTS[e.id];
    const x = mix(e.px, e.x), z = mix(e.pz, e.z), y = mix(e.py, e.y) + 0.8 + Math.sin(clock * 3 + e.id) * 0.05;
    if (e.dead) { // belly up, and away
      const t = Math.min(1, (2.2 - e.dead) / 1.1);
      if (t < 1) put(list, [x, y - 0.2 + t * 2.4, z], [e.yaw + t * 2, 0, Math.PI * Math.min(1, t * 3)], [0.72 * (1 - t * t), 0.95 * (1 - t * t), 2.1 * (1 - t * t)], c, { phase: e.id });
      continue;
    }
    const pop = 1 - Math.max(0, e.shield - 1.05) * 3;
    put(list, [x, y, z], [e.yaw, e.pitch * 0.5, e.shield > 0 ? Math.sin(clock * 9) * 0.25 : 0], [0.72 * pop, 0.95 * pop, 2.1 * pop], c, { wiggle: 0.35, phase: e.id * 2, speed: 9, flash: e.hurt > 0 ? 0.5 : 0 });
    const [fx, , fz] = heading(e.yaw);
    put(list, [x + fx * 0.75 - fz * 0.42, y - 0.12, z + fz * 0.75 + fx * 0.42], [e.yaw, e.pitch, 0], [0.18, 0.24, 0.8], [0.96, 0.8, 0.42]);
  }
  for (const s of g.shots) {
    const flat = Math.hypot(s.vx, s.vz);
    put(list, [s.x - s.vx * DT * (1 - f), s.y - s.vy * DT * (1 - f), s.z - s.vz * DT * (1 - f)], [Math.atan2(-s.vx, -s.vz), Math.atan2(s.vy, flat), s.spin + clock * 14], [0.2, 0.26, 0.62], TINTS[s.by], { wiggle: 0.8, phase: s.spin, speed: 40 });
  }
  for (const b of bits) { const k = Math.min(1, b.life * 3) * b.size; put(list, [b.x, b.y, b.z], [b.spin, b.spin * 0.7, 0], [k * 0.34, k * 0.46, k], b.tint); }
  for (const s of g.golds) if (!s.wait) put(list, [s.x, 0.95 + Math.sin(clock * 2.4 + s.x) * 0.14, s.z], [clock * 1.8, 0, 0], [0.42, 0.56, 1.25], [1, 0.82, 0.18], { wiggle: 0.4, flash: 0.12 + 0.12 * Math.sin(clock * 6) });
  crowd.set(list);

  // Up above: a cod for a sun, cod for clouds, and a passing school.
  put(sky, [-62, 58, -95], [-0.8, 0.1, 0], [15, 20, 40], [1, 0.8, 0.22], { flash: 0.25 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + clock * 0.006; put(sky, [Math.cos(a) * (75 + (i % 3) * 18), 32 + (i * 7) % 19, Math.sin(a) * (75 + (i % 3) * 18)], [-a, 0, 0], [9 + (i % 4), 7, 24 + (i % 3) * 7], [1, 1, 1], { wiggle: 0.06, phase: i, speed: 0.8, flash: 0.45 }); }
  for (let i = 0; i < 16; i++) { const a = clock * 0.22 - i * 0.09 + (i % 3) * 0.05; put(sky, [Math.cos(a) * 28, 15 + Math.sin(i * 2.1 + clock) * 1.6, Math.sin(a) * 28], [Math.PI - a, 0, 0], [0.7, 0.9, 2.1], [0.5, 0.68, 0.74], { wiggle: 0.5, phase: i, speed: 6 }); }
  aloft.set(sky);

  const vp = viewProjection(eye, yaw, pitch, roll, fov, aspect, 0.08, 260);
  gfx.draw(vp, eye, clock, { plain: [aloft], fog: 0 });
  gfx.draw(vp, eye, clock, { plain: [floor], inked: [solid, crowd] });

  if (menu) {
    const t = [];
    writeTitle(t, clock);
    title.set(t);
    const half = Math.tan(0.5);
    const far = Math.max(4.4 / (half * aspect), aspect > 1 ? 5.4 : 0) * 1.08;
    const up = half * far * 0.5;
    const from = [0, -up, far];
    gfx.draw(viewProjection(from, 0, 0, 0, 1, aspect, 0.5, 80), from, clock, { inked: [title], onTop: true, fog: 0, ink: 0.005 });
  } else if (!me.dead) {
    // The gun: a cod, mouth forward. While reloading it gulps down a smaller one.
    const gun = [];
    const load = me.reload > 0 ? 1 - me.reload / 1.1 : 1;
    const dip = me.reload > 0 ? Math.sin(load * Math.PI) : 0;
    const sway = calm ? 0 : Math.sin(bob * 0.85) * 0.012;
    const gx = (aspect > 1 ? 0.3 : 0.17) + sway, gy = -0.25 - dip * 0.05 + Math.abs(sway) * 0.6;
    put(gun, [gx, gy, -0.72 + kick * 0.11], [0.09, 0.05 + kick * 0.16 + dip * 0.5, -0.12], [0.2, 0.265, 0.84], [0.96, 0.78, 0.38], { wiggle: 0.12 + kick * 0.9, speed: kick ? 40 : 5 });
    if (dip && load < 0.75) { const d = load / 0.75; put(gun, [gx - 0.03, gy + 0.62 - d * 0.42, -1.12 + d * 0.06], [0, -1.3, 0], [0.09, 0.12, 0.34], TINTS[0], { wiggle: 1, speed: 26 }); }
    hand.set(gun);
    const o = [0, 0, 0];
    gfx.draw(viewProjection(o, 0, 0, 0, 1, aspect, 0.05, 10), o, clock, { inked: [hand], onTop: true, fog: 0, ink: 0.006 });
  }
}

let last = 0;
let slow = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  draw();
  if (mode === 'play') hud(self());
  // Drop resolution a notch if the phone can't keep up.
  slow = dt > 0.024 && dt < 0.09 ? slow + 1 : Math.max(0, slow - 0.5);
  if (slow > 45 && quality > 0.8) { quality *= 0.82; slow = 0; }
  requestAnimationFrame(frame);
}
if (gfx) {
  goHome();
  const invited = tidyCode(location.hash.slice(1));
  if (invited.length === 5) meet(invited);
  requestAnimationFrame(frame);
} else {
  $('levels').hidden = $('row').hidden = true;
  $('head').textContent = 'This browser can’t show 3D';
  $('help').textContent = 'Cod needs WebGL 2. Try a newer browser.';
}
window.__cod = { game: () => g, net: () => net, seat: () => seat, input, mode: () => mode, quality: () => quality, ARENA }; // for automated checks
