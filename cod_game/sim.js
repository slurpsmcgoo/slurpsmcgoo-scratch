// The rules of Cod: arena, movement, shots and bots. Pure: no DOM, drawing or audio.
// Metres and seconds. Yaw 0 looks along -z, and yaw grows to the left.

import { mapById } from './maps.js';

export const ARENA = 22; // half the side of the square floor
export const RADIUS = 0.55;
export const EYE = 1.15;
export const MAX_HP = 5;
export const MAG = 12;
export const GOAL = 15; // codded opponents to win
const SPEED = 6.4;
const JUMP = 6.6;
const GRAVITY = 17;
const SHOT_SPEED = 34;
const SHOT_LIFE = 1.7;
const RELOAD = 1.1;
const RESPAWN = 2.2;
const SHIELD = 1.3; // seconds of safety after a respawn
export const NADES = 2; // grenades per life; a golden cod refills them
export const FUSE = 1.6;
const BLAST = 4.2; // metres

export const LEVELS = {
  easy: { reaction: 1.1, error: 0.2, every: 1.15, turn: 3, lead: 0, toss: 0.02, onPlayer: 1 },
  medium: { reaction: 0.7, error: 0.12, every: 0.85, turn: 5, lead: 0.5, toss: 0.07, onPlayer: 2 },
  hard: { reaction: 0.35, error: 0.05, every: 0.6, turn: 8, lead: 0.95, toss: 0.13, onPlayer: 3 },
};
export const NAMES = ['Codrick', 'Codette', 'Codwin', 'Codelia', 'Codney', 'Codimir', 'Codrey'];

const random = (g) => {
  g.seed = (g.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(g.seed ^ (g.seed >>> 15), 1 | g.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const heading = (yaw, pitch = 0) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** How far along a ray (0..max) the first box or the floor is. */
export function rayWorld(map, ox, oy, oz, dx, dy, dz, max) {
  let best = max;
  if (dy < 0) best = Math.min(best, -oy / dy);
  for (const b of map.boxes) {
    let near = 0;
    let far = best;
    for (const [o, d, lo, hi] of [[ox, dx, b.x - b.w, b.x + b.w], [oy, dy, 0, b.h], [oz, dz, b.z - b.d, b.z + b.d]]) {
      if (Math.abs(d) < 1e-9) {
        if (o < lo || o > hi) far = -1;
      } else {
        const a = (lo - o) / d;
        const c = (hi - o) / d;
        near = Math.max(near, Math.min(a, c));
        far = Math.min(far, Math.max(a, c));
      }
    }
    if (near <= far) best = near;
  }
  return Math.max(0, best);
}
/** Can a see b? */
export function sees(map, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return rayWorld(map, a.x, a.y + EYE, a.z, dx / len, dy / len, dz / len, len) >= len - 0.01;
}

// Where every cod was over the last half second, so shots from far away players
// can be judged against what those players saw.
const PAST = 0.5;
function remember(g) {
  g.past.push({ t: g.t, at: g.ents.map((e) => ({ x: e.x, y: e.y, z: e.z, yaw: e.yaw })) });
  while (g.past[0].t < g.t - PAST) g.past.shift();
}
/** A cod as it was `ago` seconds back. */
function seenAs(g, e, ago) {
  if (!ago) return e;
  const p = g.past.findLast((q) => q.t <= g.t - ago) ?? g.past[0];
  return p ? p.at[e.id] : e;
}

/** Squared distance from a point to a cod, treated as a line along its body. */
function bodyDistance(e, x, y, z) {
  const [fx, , fz] = heading(e.yaw);
  const rx = x - e.x, rz = z - e.z;
  const s = Math.max(-0.55, Math.min(0.55, rx * fx + rz * fz));
  return (rx - fx * s) ** 2 + (y - e.y - 0.8) ** 2 + (rz - fz * s) ** 2;
}

/** open: leave seats empty rather than filling them with bots. */
export function createGame({ level = 'medium', bots = 6, seed = 1, open = false, map = 'flats' } = {}) {
  const place = mapById(map);
  const g = { t: 0, seed, shotId: 0, past: [], nades: [], map: place, level: LEVELS[level], ents: [], shots: [], events: [], winner: null, golds: place.golds.map(([x, z]) => ({ x, z, wait: 0 })) };
  for (let i = 0; i <= bots; i++) {
    g.ents.push({ id: i, name: i ? NAMES[i - 1] : 'You', bot: i > 0, remote: false, off: false, life: 0, score: 0, lost: 0 });
    if (open && i) empty(g.ents[i]);
    else spawn(g, g.ents[i]);
  }
  g.events.length = 0;
  return g;
}

/** Take a cod out of the game until someone sits down. */
export function empty(e) {
  Object.assign(e, { off: true, bot: false, remote: false, hp: 0, dead: 1, shield: 0, hurt: 0, cool: 0, reload: 0, mag: MAG, x: 0, y: -50, z: 0, px: 0, py: -50, pz: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, aim: null, score: 0, lost: 0 });
}

export function spawn(g, e) {
  let best = g.map.spawns[0];
  let far = -1;
  for (const s of g.map.spawns) {
    let d = 99;
    for (const o of g.ents) if (o !== e && o.hp > 0) d = Math.min(d, Math.hypot(o.x - s[0], o.z - s[1]));
    d += random(g) * 6;
    if (d > far) [far, best] = [d, s];
  }
  Object.assign(e, { x: best[0], y: 0, z: best[1], px: best[0], py: 0, pz: best[1], vy: 0, vx: 0, vz: 0, hp: MAX_HP, mag: MAG, nades: NADES, tossed: 0, cool: 0.4, reload: 0, dead: 0, shield: SHIELD, hurt: 0, pitch: 0, yaw: Math.atan2(best[0], best[1]), aim: null, seen: 0, think: 0, side: 1, field: null, goal: null });
  e.off = false;
  e.life++;
  g.events.push({ type: 'spawn', id: e.id, x: e.x, z: e.z, yaw: e.yaw, life: e.life });
}

/** What the player's crosshair is near, within `cone` radians: for aim help. */
export function target(g, e, cone) {
  let best = null;
  for (const o of g.ents) {
    if (o === e || o.dead || o.shield > 0) continue;
    const dx = o.x - e.x, dy = o.y + 0.8 - e.y - EYE, dz = o.z - e.z;
    const dist = Math.hypot(dx, dy, dz);
    const yaw = turnTo(e.yaw, Math.atan2(-dx, -dz));
    const pitch = Math.asin(dy / dist) - e.pitch;
    const off = Math.hypot(yaw, pitch);
    if (off < cone + 0.5 / dist && (!best || off < best.off) && sees(g.map, e, o)) best = { id: o.id, yaw, pitch, off, dist, size: Math.atan(0.5 / dist) };
  }
  return best;
}

/** ago: how far in the past the shooter saw everyone else. */
export function fire(g, e, dir, ago = 0) {
  if (e.cool > 0 || e.reload > 0) return;
  e.cool = e.bot ? g.level.every * (0.8 + random(g) * 0.5) : 0.15;
  e.shield = 0;
  e.mag--;
  if (e.mag <= 0) {
    e.reload = RELOAD;
    g.events.push({ type: 'reload', id: e.id });
  }
  // Leaves the gun's mouth, aimed so that it meets the middle of the view.
  const [fx, , fz] = heading(e.yaw);
  const mx = e.x + fx * 0.7 - fz * 0.28, my = e.y + EYE - 0.24, mz = e.z + fz * 0.7 + fx * 0.28;
  let reach = rayWorld(g.map, e.x, e.y + EYE, e.z, ...dir, 45);
  for (const o of g.ents) {
    if (o === e || o.dead) continue;
    const q = seenAs(g, o, ago);
    const along = (q.x - e.x) * dir[0] + (q.y + 0.8 - e.y - EYE) * dir[1] + (q.z - e.z) * dir[2];
    if (along > 1 && along < reach && bodyDistance(q, e.x + dir[0] * along, e.y + EYE + dir[1] * along, e.z + dir[2] * along) < 0.5) reach = along;
  }
  reach = Math.max(reach, 2);
  const d = [e.x + dir[0] * reach - mx, e.y + EYE + dir[1] * reach - my, e.z + dir[2] * reach - mz];
  const len = Math.hypot(...d);
  const s = { id: ++g.shotId, ago, by: e.id, x: mx, y: my, z: mz, vx: (d[0] / len) * SHOT_SPEED, vy: (d[1] / len) * SHOT_SPEED, vz: (d[2] / len) * SHOT_SPEED, life: SHOT_LIFE, spin: random(g) * 6 };
  g.shots.push(s);
  g.events.push({ type: 'shot', id: e.id, shot: { ...s } });
}

function hit(g, e, s) {
  g.events.push({ type: 'splat', x: s.x, y: s.y, z: s.z, id: e.id, by: s.by, shot: s.id, hurt: !(e.shield > 0) });
  wound(g, e, s.by, 1, Math.atan2(s.vx, s.vz));
}
function wound(g, e, by, amount, from) {
  if (e.shield > 0) return;
  e.hp = Math.max(0, e.hp - amount);
  e.hurt = 0.18;
  e.hitFrom = from; // yaw that faces the shooter
  if (e.bot && !e.aim && by !== e.id) e.aim = { id: by, wait: g.level.reaction };
  if (e.hp > 0) return;
  e.dead = RESPAWN;
  e.lost++;
  const who = g.ents[by];
  e.killer = who === e ? 'You' : who.name;
  g.events.push({ type: 'cod', id: e.id, by });
  if (who === e) return; // no points for that
  who.score++;
  if (who.score >= GOAL && !g.winner) {
    g.winner = who;
    g.events.push({ type: 'win', id: by });
  }
}

// ---------- grenades: a very round cod on a short fuse ----------
export function toss(g, e, dir, power = 11.5) {
  if (!(e.nades > 0) || e.tossed > 0) return null;
  e.nades--;
  e.tossed = 0.7;
  e.shield = 0;
  const n = { id: ++g.shotId, by: e.id, x: e.x + dir[0] * 0.8, y: e.y + EYE, z: e.z + dir[2] * 0.8, vx: dir[0] * power + e.vx * 0.4, vy: dir[1] * power + 3.6, vz: dir[2] * power + e.vz * 0.4, fuse: FUSE };
  g.nades.push(n);
  g.events.push({ type: 'toss', id: e.id, nade: { ...n } });
  return n;
}
/** Bounce every grenade about, and call onBoom for those whose time is up. */
export function flyNades(g, dt, onBoom) {
  const R = 0.2;
  const inside = (x, y, z) => g.map.boxes.some((b) => y < b.h + R && Math.abs(x - b.x) < b.w + R && Math.abs(z - b.z) < b.d + R);
  for (const n of g.nades) {
    n.vy -= GRAVITY * dt;
    const x = n.x + n.vx * dt;
    if (Math.abs(x) > ARENA - R || inside(x, n.y, n.z)) n.vx *= -0.45; else n.x = x;
    const z = n.z + n.vz * dt;
    if (Math.abs(z) > ARENA - R || inside(n.x, n.y, z)) n.vz *= -0.45; else n.z = z;
    const y = n.y + n.vy * dt;
    if (y < R || inside(n.x, y, n.z)) {
      n.vy *= Math.abs(n.vy) > 1.5 ? -0.42 : 0;
      n.vx *= 0.8;
      n.vz *= 0.8;
    } else n.y = y;
    n.fuse -= dt;
  }
  const done = g.nades.filter((n) => n.fuse <= 0);
  g.nades = g.nades.filter((n) => n.fuse > 0);
  done.forEach(onBoom);
}
/** How hard a blast at n hits a cod: 0 to MAX_HP. Boxes give cover. */
export function blastOn(map, n, e) {
  const dx = e.x - n.x, dy = e.y + 0.8 - n.y - 0.25, dz = e.z - n.z;
  const d = Math.hypot(dx, dy, dz);
  if (d > BLAST || (d > 0.8 && rayWorld(map, n.x, n.y + 0.25, n.z, dx / d, dy / d, dz / d, d) < d - 0.4)) return 0;
  return d < 1.5 ? MAX_HP : d < 2.7 ? 3 : 1;
}
/** Throw a cod away from a blast. */
export function shove(n, e) {
  const dx = e.x - n.x, dz = e.z - n.z, d = Math.hypot(dx, dz) || 1;
  e.vx += (dx / d) * 9;
  e.vz += (dz / d) * 9;
  e.vy = Math.max(e.vy, 4.5);
}
function explode(g, n) {
  g.events.push({ type: 'boom', id: n.by, x: n.x, y: n.y, z: n.z, nade: n.id });
  for (const e of g.ents) {
    if (e.dead || e.off) continue;
    const amount = blastOn(g.map, n, e);
    if (!amount) continue;
    g.events.push({ type: 'splat', x: e.x, y: e.y + 0.8, z: e.z, id: e.id, by: n.by, shot: n.id, hurt: !(e.shield > 0), blast: true });
    if (!e.remote) shove(n, e);
    wound(g, e, n.by, amount, Math.atan2(e.x - n.x, e.z - n.z));
  }
}

/** Walk, slide along boxes, jump and land. mx, mz is the wanted velocity 0..1. */
export function move(map, e, mx, mz, jump, dt) {
  const len = Math.hypot(mx, mz);
  const k = (len > 1 ? 1 / len : 1) * SPEED;
  const grip = 1 - Math.exp(-12 * dt);
  e.vx += (mx * k - e.vx) * grip;
  e.vz += (mz * k - e.vz) * grip;
  e.x += e.vx * dt;
  e.z += e.vz * dt;
  const lim = ARENA - RADIUS;
  e.x = Math.max(-lim, Math.min(lim, e.x));
  e.z = Math.max(-lim, Math.min(lim, e.z));
  let floor = 0;
  for (const b of map.boxes) {
    const cx = Math.max(b.x - b.w, Math.min(b.x + b.w, e.x)), cz = Math.max(b.z - b.d, Math.min(b.z + b.d, e.z));
    const dx = e.x - cx, dz = e.z - cz;
    const d = Math.hypot(dx, dz);
    if (d >= RADIUS) continue;
    if (e.y >= b.h - 0.12) { floor = Math.max(floor, b.h); continue; }
    if (d > 1e-6) {
      e.x = cx + (dx / d) * RADIUS;
      e.z = cz + (dz / d) * RADIUS;
    } else { // centre is inside: leave by the nearest side
      const sides = [[b.x - b.w - RADIUS, e.z], [b.x + b.w + RADIUS, e.z], [e.x, b.z - b.d - RADIUS], [e.x, b.z + b.d + RADIUS]];
      sides.sort((p, q) => Math.hypot(p[0] - e.x, p[1] - e.z) - Math.hypot(q[0] - e.x, q[1] - e.z));
      [e.x, e.z] = sides[0];
    }
  }
  const ground = e.y <= floor + 0.02;
  if (ground && jump) e.vy = JUMP;
  e.vy -= GRAVITY * dt;
  e.y += e.vy * dt;
  if (e.y <= floor) {
    e.y = floor;
    e.vy = 0;
  }
}

// ---------- bots ----------
const N = ARENA * 2;
const cell = (v) => Math.max(0, Math.min(N - 1, Math.floor(v + ARENA)));
const grids = new Map();
/** Which one-metre cells of an arena are blocked: 1 where a cod can't stand. */
export function openWater(map) {
  if (!grids.has(map)) grids.set(map, Uint8Array.from({ length: N * N }, (_, c) => {
    const x = (c % N) + 0.5 - ARENA, z = ((c / N) | 0) + 0.5 - ARENA;
    return +map.boxes.some((b) => Math.abs(x - b.x) < b.w + RADIUS + 0.05 && Math.abs(z - b.z) < b.d + RADIUS + 0.05);
  }));
  return grids.get(map);
}
/** Steps to the goal from every open cell. */
export function flood(map, x, z) {
  const solid = openWater(map);
  const field = new Int16Array(N * N).fill(-1);
  const queue = [cell(z) * N + cell(x)];
  field[queue[0]] = 0;
  for (let n = 0; n < queue.length; n++) {
    const c = queue[n], i = c % N, j = (c / N) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj, k = b * N + a;
      if (a >= 0 && b >= 0 && a < N && b < N && field[k] < 0 && !solid[k]) { field[k] = field[c] + 1; queue.push(k); }
    }
  }
  return field;
}
function downhill(map, field, x, z) {
  const solid = openWater(map);
  const i = cell(x), j = cell(z);
  let best = field[j * N + i] < 0 ? 9999 : field[j * N + i];
  let to = null;
  for (let dj = -1; dj <= 1; dj++)
    for (let di = -1; di <= 1; di++) {
      const a = i + di, b = j + dj;
      if ((!di && !dj) || a < 0 || b < 0 || a >= N || b >= N) continue;
      const v = field[b * N + a];
      if (v < 0 || v >= best || (di && dj && (solid[j * N + a] || solid[b * N + i]))) continue;
      best = v;
      to = [a + 0.5 - ARENA - x, b + 0.5 - ARENA - z];
    }
  return to;
}

function runBot(g, e, dt) {
  const L = g.level;
  e.think -= dt;
  if (e.think <= 0) {
    e.think = 0.35 + random(g) * 0.3;
    // Nearest opponent in sight, but only a few bots may gang up on one player.
    const crowd = (id) => g.ents.filter((o) => o !== e && o.bot && o.aim?.id === id && !o.dead).length;
    let best = null;
    let near = 30;
    for (const o of g.ents) {
      if (o === e || o.dead || (!o.bot && crowd(o.id) >= L.onPlayer)) continue;
      const d = Math.hypot(o.x - e.x, o.z - e.z) - (e.aim?.id === o.id ? 4 : 0);
      if (d < near && sees(g.map, e, o)) [near, best] = [d, o];
    }
    if (best && e.aim?.id !== best.id) e.aim = { id: best.id, wait: L.reaction * (0.7 + random(g) * 0.6) };
    if (!best) e.aim = null;
    if (random(g) < 0.35) e.side = -e.side;
    const gold = e.hp <= 2 && g.golds.filter((s) => !s.wait).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0];
    if (gold) e.goal = [gold.x, gold.z];
    else if (!e.goal || Math.hypot(e.goal[0] - e.x, e.goal[1] - e.z) < 2 || random(g) < 0.04) {
      let i;
      do i = Math.floor(random(g) * N * N); while (openWater(g.map)[i]);
      e.goal = [(i % N) + 0.5 - ARENA, ((i / N) | 0) + 0.5 - ARENA];
    }
    e.field = flood(g.map, ...e.goal);
  }
  const foe = e.aim && g.ents[e.aim.id];
  let mx = 0;
  let mz = 0;
  let want = e.yaw;
  if (foe && !foe.dead && !(e.hp <= 2 && g.golds.some((s) => !s.wait))) {
    const dx = foe.x - e.x, dz = foe.z - e.z;
    const d = Math.hypot(dx, dz) || 1;
    const push = d > 12 ? 0.8 : d < 6 ? -0.8 : 0;
    mx = (dx / d) * push - (dz / d) * e.side * 0.75;
    mz = (dz / d) * push + (dx / d) * e.side * 0.75;
  } else if (e.field) {
    const to = downhill(g.map, e.field, e.x, e.z);
    if (to) {
      const d = Math.hypot(...to) || 1;
      mx = to[0] / d;
      mz = to[1] / d;
      want = Math.atan2(-mx, -mz);
    }
  }
  if (foe && !foe.dead) {
    e.aim.wait -= dt;
    const d = Math.hypot(foe.x - e.x, foe.z - e.z);
    const lead = (d / SHOT_SPEED) * L.lead;
    const tx = foe.x + foe.vx * lead - e.x, tz = foe.z + foe.vz * lead - e.z;
    want = Math.atan2(-tx, -tz);
    e.pitch = Math.atan2(foe.y + 0.8 - e.y - EYE, d);
    const off = turnTo(e.yaw, want);
    if (e.aim.wait <= 0 && Math.abs(off) < 0.12 && sees(g.map, e, foe)) {
      if (e.nades && d > 6 && d < 15 && random(g) < L.toss * dt) toss(g, e, heading(want, 0.1), d * 0.95);
      const wobble = () => (random(g) + random(g) - 1) * L.error;
      fire(g, e, heading(want + wobble(), e.pitch + wobble() * 0.7));
    }
  }
  const off = turnTo(e.yaw, want);
  e.yaw += Math.max(-L.turn * dt, Math.min(L.turn * dt, off));
  move(g.map, e, mx * 0.8, mz * 0.8, !!foe && random(g) < 0.004, dt);
}

/** Keep the timers of one cod. */
export function tick(e, dt) {
  [e.px, e.py, e.pz] = [e.x, e.y, e.z];
  e.cool = Math.max(0, e.cool - dt);
  e.tossed = Math.max(0, e.tossed - dt);
  e.shield = Math.max(0, e.shield - dt);
  e.hurt = Math.max(0, e.hurt - dt);
  if (e.reload > 0 && (e.reload -= dt) <= 0) { e.reload = 0; e.mag = MAG; }
}

/** Advance the match. Remote cod are moved by online.js instead. input: { x: right, z: forward, yaw, pitch, fire, toss, jump } */
export function step(g, input, dt) {
  g.t += dt;
  for (const e of g.ents) {
    if (e.off) continue;
    tick(e, dt);
    if (e.dead) {
      e.dead -= dt;
      if (e.dead <= 0) spawn(g, e);
      continue;
    }
    if (g.winner) continue;
    if (e.bot) runBot(g, e, dt);
    else if (!e.remote) {
      e.yaw = input.yaw;
      e.pitch = input.pitch;
      const [fx, , fz] = heading(e.yaw);
      move(g.map, e, fx * input.z - fz * input.x, fz * input.z + fx * input.x, input.jump, dt);
      if (input.fire) fire(g, e, heading(e.yaw, e.pitch));
      if (input.toss) toss(g, e, heading(e.yaw, e.pitch));
    }
    for (const s of g.golds)
      if (!s.wait && e.hp < MAX_HP && Math.hypot(s.x - e.x, s.z - e.z) < 1.2 && e.y < 1) {
        s.wait = 14;
        e.hp = MAX_HP;
        e.nades = NADES;
        g.events.push({ type: 'gold', id: e.id });
      }
  }
  // Cod don't share the same water: nudge overlapping ones apart.
  for (const a of g.ents) for (const b of g.ents) {
    if (a.id >= b.id || a.dead || b.dead || Math.abs(a.y - b.y) > 1.2) continue;
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d > 0.001 && d < 1.1) { const k = (1.1 - d) / d / 2; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
  }
  for (const s of g.golds) s.wait = Math.max(0, s.wait - dt);
  remember(g);
  flyShots(g, dt, (e, s) => hit(g, e, s));
  flyNades(g, dt, (n) => explode(g, n));
  return g;
}

/** Move every shot, and call onHit(cod, shot) for each that lands on someone. */
export function flyShots(g, dt, onHit) {
  for (const s of g.shots) {
    s.life -= dt;
    const far = SHOT_SPEED * dt;
    const free = rayWorld(g.map, s.x, s.y, s.z, s.vx / SHOT_SPEED, s.vy / SHOT_SPEED, s.vz / SHOT_SPEED, far);
    const k = free / SHOT_SPEED;
    // Test the middle and end of the move, so fast cod can't pass through.
    for (const f of [0.5, 1]) {
      const x = s.x + s.vx * k * f, y = s.y + s.vy * k * f, z = s.z + s.vz * k * f;
      const e = g.ents.find((o) => o.id !== s.by && !o.dead && bodyDistance(seenAs(g, o, s.ago), x, y, z) < 0.62 ** 2);
      if (e) { Object.assign(s, { x, y, z, life: 0 }); onHit(e, s); break; }
    }
    if (s.life <= 0) continue;
    s.x += s.vx * k;
    s.y += s.vy * k;
    s.z += s.vz * k;
    if (free < far || Math.abs(s.x) > ARENA || Math.abs(s.z) > ARENA) {
      s.life = 0;
      g.events.push({ type: 'splat', x: s.x, y: s.y, z: s.z, id: -1, by: s.by, shot: s.id });
    }
  }
  g.shots = g.shots.filter((s) => s.life > 0);
}
