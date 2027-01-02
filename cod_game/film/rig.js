// The director's kit, loaded into the copy of the game that is being filmed (see README.md). `F` is what the files in shots/ use.
// Only ever run from the working copy that make.py sets up, which is why it imports the game's files from its own folder.
import * as S from './sim.js';
import * as M from './maps.js';
import * as R from './rules.js';
import * as L from './lists.js';
import * as A from './arsenal.js';
import * as SK from './skin.js';
import * as Y from './silly.js';
import * as H from './harm.js';
import * as LD from './landing.js';
import * as T from './tank.js';
import * as REAL from './real.js';
import * as P from './props.js';
import * as V from './vehicles.js';
import * as FALL from './fall.js';
import * as D from './dig.js';
import * as MADE from './made.js';
import * as GL from './gl.js';
const F = (window.F = { S, M, R, L, A, SK, Y, H, LD, T, REAL, P, V, FALL, D, MADE, GL, K: __film, C: __cod });
let s = 1;
F.srand = (n) => {
  s = n;
};
Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
Object.defineProperty(F, 'g', { get: () => __cod.game() });
F.ease = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
F.mix = (a, b, t) => a + (b - a) * t;
F.mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
F.look = (eye, at, roll = 0, fov) => {
  const d = at.map((v, i) => v - eye[i]);
  return { eye, yaw: Math.atan2(-d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), roll, ...(fov ? { fov } : {}) };
};
F.at = (g, x, z, up = 0) => [x, M.groundAt(g.map, x, z) + up, z];
F.run = (g, secs, each) => {
  const inp = { yaw: 0, pitch: 0, x: 0, z: 0 };
  for (let t = 0; t < secs; t += 1 / 60) {
    S.step(g, inp, 1 / 60);
    each?.(g, g.events);
    g.events.length = 0;
  }
};
F.start = ({ map, rules = {}, level = 'hard', seed = 5, bots, skip = 0, ghost = true, each, prep }) => {
  F.srand(seed);
  const r = R.cleanRules({ tour: 0, ...rules });
  const g = S.createGame({ level, seed, map, rules: r, bots: bots ?? r.cods, ghost });
  g.t = Math.max(g.t, g.head || 0);
  prep?.(g);
  F.run(g, skip, each);
  __film.enter(g, 0, ghost);
  return g;
};
F.skins = (g, n = 3) => {
  let k = n;
  const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (const e of g.ents) {
    const q = SK.randomSkin(rnd);
    q.gear = 2 + Math.floor(rnd() * 31);
    if (rnd() < 0.5) q.face = Math.floor(rnd() * 7);
    e.skin = q;
  }
};
// ---------- staged shots ----------
F.lane = (g, need = 12, wide = 3.5, tries = 2500, near, sky = false) => { // sky: with nothing overhead
  let best = [-1];
  const z0 = g.map.size * 0.85;
  for (let k = 0; k < tries; k++) {
    const x = near ? near[0] + (((k * 7.13) % 2) - 1) * near[2] : (((k * 7.13) % 2) - 1) * z0,
      z = near ? near[1] + (((k * 3.77) % 2) - 1) * near[2] : (((k * 3.77) % 2) - 1) * z0,
      y = M.groundAt(g.map, x, z);
    if (g.map.boxes.some((b) => Math.abs(b.x - x) < b.w + 0.9 && Math.abs(b.z - z) < b.d + 0.9 && b.h > y + 0.4 && (b.under ?? -9) < y + 2)) continue;
    for (let q = 0; q < 8; q++) {
      if (sky && [-0.25, 0, 0.5, 1].some((k) => g.map.boxes.some((b) => b.h > y + 2 && Math.abs(b.x - x + Math.sin(q * 0.785) * need * k) < b.w + wide && Math.abs(b.z - z + Math.cos(q * 0.785) * need * k) < b.d + wide))) continue;
      const a = q * 0.785,
        f = Math.min(
          ...[0.45, 1.4].flatMap((h) =>
            [-wide, -wide / 2, 0, wide / 2, wide].map((s) => S.rayWorld(g.map, x + Math.cos(a) * s, y + h, z - Math.sin(a) * s, -Math.sin(a), 0, -Math.cos(a), need + 8)),
          ),
        );
      const ex = x - Math.sin(a) * need,
        ez = z - Math.cos(a) * need,
        flat = Math.abs(M.groundAt(g.map, ex, ez) - y) + Math.abs(M.groundAt(g.map, x - (Math.sin(a) * need) / 2, z - (Math.cos(a) * need) / 2) - y);
      const sc = Math.max(Math.abs(ex), Math.abs(ez)) < z0 ? f - flat * 3 : -1;
      if (sc > best[0]) best = [sc, x, z, a];
    }
  }
  return best;
};
F.stage = (o) => {
  const g = F.start({ ...o, ghost: !!o.ghost });
  const [f, x, z, a] = o.lane ?? F.lane(g, o.need, o.wide, 2500, o.near, o.sky);
  F.O = { x, z, a };
  window.info = JSON.stringify([f, x, z, a].map((v) => +v.toFixed(2)));
  g.ents.forEach((e, i) => {
    e.shield = 0;
    e.armor = 0;
    if (i) {
      e.bot = false;
      e.remote = true;
      e.x = e.px = -g.map.size * 0.97;
      e.z = e.pz = -g.map.size * 0.97;
      e.dead = 99;
      e.out = 99;
      e.off = true;
    }
  });
  g.picks.length = 0;
  return g;
};
F.p = (fwd, side, up = 0, flat = false) => {
  const { x, z, a } = F.O,
    X = x - Math.sin(a) * fwd + Math.cos(a) * side,
    Z = z - Math.cos(a) * fwd - Math.sin(a) * side;
  return [X, flat ? up : M.groundAt(F.g.map, X, Z) + up, Z];
};
F.put = (i, fwd, side, face, more = {}) => {
  const e = F.g.ents[i], real = window.REAL && e.set; // REAL: whoever is hit is hit, and stays down
  if (real && !e.fin && e.dead > 0) { e.fin = true; e.dead = e.out = 60; window.BUMP = true; (window.FELL ??= []).push(+(F.g.t - window.FROM).toFixed(2)); window.say = JSON.stringify(FELL); } // and say when, for sound.py
  if (window.REAL) window.FROM ??= F.g.t;
  if (e.fin) return e;
  e.set = true;
  const [x, y, z] = F.p(fwd, side, 0);
  Object.assign(e, {
    off: false,
    dead: 0,
    out: 9,
    lost: 0,
    hp: real ? e.hp : 5,
    x,
    y: y + (more.lift0 ?? 0),
    z,
    px: x,
    py: y + (more.lift0 ?? 0),
    pz: z,
    yaw: F.O.a + face,
    pitch: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    low: 0,
    grounded: true,
    hurt: real ? e.hurt : 0,
    shield: 0,
    armor: 0,
    remote: i > 0,
    ...more,
  });
  return e;
};
F.me = (fwd, side, face, pitch = 0) => {
  const e = F.put(0, fwd, side, face);
  e.remote = false;
  C.input.yaw = F.O.a + face;
  C.input.pitch = pitch;
  return e;
};
const C = F.C;
F.hit = (i, along, up, by = 0, more = {}) => {
  const e = F.g.ents[i],
    k = e.big || 1,
    fx = -Math.sin(e.yaw),
    fz = -Math.cos(e.yaw);
  F.g.events.push({ type: 'splat', id: i, by, shot: 5, hurt: true, x: e.x + fx * along * k, y: e.y + 0.8 * k + up * k, z: e.z + fz * along * k, ...more });
};
F.kill = (i, how, by = 0, more = {}, along = 0, up = 0, splat = {}) => {
  const g = F.g,
    e = g.ents[i],
    b = g.ents[by];
  if (e.fin) return;
  F.hit(i, along, up, by, splat);
  e.shield = 0;
  e.armor = 0;
  e.hp = 0.1;
  e.fin = true;
  S.wound(g, e, by, 99, Math.atan2(e.x - b.x, e.z - b.z), how, more);
  e.out = e.dead = 60;
  window.BUMP = true;
};
F.once = (k, f) => {
  window.DONE ??= {};
  if (!DONE[k]) {
    DONE[k] = 1;
    f();
  }
};
F.cam = (from, to, roll, fov) => F.look(F.p(...from), F.p(...to), roll, fov);

/** A ledge to jump off: [x, z, a, top, ground], the edge of something `low` to `high` metres tall with `need` clear metres in front of it. */
F.ledge = (g, low = 2.5, high = 6, need = 14) => {
  let best = null, most = -1;
  for (const b of g.map.boxes) {
    if (b.leaf || b.bark || b.glass || b.under !== undefined || b.h < low || b.h > high || Math.min(b.w, b.d) < 1.2) continue;
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2, dx = -Math.sin(a), dz = -Math.cos(a), x = b.x + dx * b.w, z = b.z + dz * b.d, far = Math.min(...[-2.5, 0, 2.5].flatMap((s) => [0.7, 1.6].map((h) => S.rayWorld(g.map, x + dx * 0.3 + Math.cos(a) * s, M.groundAt(g.map, x + dx, z + dz) + h, z + dz * 0.3 - Math.sin(a) * s, dx, 0, dz, need + 6))));
      const ex = x + dx * need, ez = z + dz * need; if (Math.max(Math.abs(ex), Math.abs(ez)) > g.map.size) continue;
      if (far > most) { most = far; best = [x, z, a, b.h, M.groundAt(g.map, x + dx * 3, z + dz * 3), far]; }
    }
  }
  return best;
};
/** Send e to where it isn't in the way, or let the match have it back. */
F.hold = (e) => { e.bot = false; e.remote = true; e.shield = 0; e.armor = 0; };
/** Somebody at a place in the world, not in the shot's own directions. */
F.stand = (i, x, y, z, yaw, more = {}) => {
  const was = F.O; F.O = { x, z, a: 0 };
  const e = F.put(i, 0, 0, yaw, { lift0: y - M.groundAt(F.g.map, x, z), ...more });
  F.O = was; return e;
};
/** A long glowing cod on its way: a tracer, `long` metres of it, at `p` going the way of `d`. */
F.tracer = (list, glassy, p, d, long = 4, w = 0.09, hue = [1.3, 0.75, 0.25]) => {
  const l = Math.hypot(...d), turn = [Math.atan2(-d[0], -d[2]), Math.asin(d[1] / l), 0];
  __film.put(list, p, turn, [w, w * 1.1, long], hue, { plain: 1, flash: 0.35 });
  __film.put(glassy, p, turn, [w * 2.6, w * 2.8, long * 1.15], [1, 0.45, 0.1], { plain: -1, flash: 0.5 });
};
/** Something goes off at x, y, z, and takes a bite out of whatever is there. */
F.boom = (x, y, z, bite = 1, more = {}) => {
  F.g.events.push({ type: 'boom', id: 40, x, y, z, nade: 900 + (F.n = (F.n ?? 0) + 1), rocket: true, ...more });
  if (bite) { F.g.blame = 1; S.blow(F.g, x, y, z, bite > 1, bite); }
  window.BUMP = true;
};
/** Everybody but those in `keep` out of it. */
F.clear = (g, keep = []) => g.ents.forEach((e, i) => { if (keep.includes(i)) return F.hold(e); Object.assign(e, { bot: false, remote: true, dead: 99, out: 99, off: true, x: -g.map.size * 0.97, z: -g.map.size * 0.97 }); });
/** The tall houses of Cod City, tallest first. */
F.houses = (g) => FALL.storeysOf(g.map).filter((s) => s.ground).sort((a, b) => b.above.length - a.above.length);
/** A side of house `b` one can film: [nx, nz, half its width, how far it is from the middle], with the most room in front, `up` metres above the street. */
F.front = (g, b, up = 9) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, z]) => ({ n: [x, z], t: [z, -x], wide: x ? b.d : b.w, deep: x ? b.w : b.d, room: Math.min(g.map.size - 1 - Math.abs(x ? b.x + x * b.w : b.z + z * b.d) * (Math.sign(x ? b.x : b.z) === (x || z) ? 1 : -1), ...[-3, 0, 3].map((q) => S.rayWorld(g.map, b.x + x * ((x ? b.w : b.d) + 1.5) + z * q, up, b.z + z * ((x ? b.w : b.d) + 1.5) - x * q, x, 0, z, 60))) })).sort((p, q) => q.room - p.room);
/** Somewhere along that side with `half` metres of unbroken wall to either side, `low` to `high`: how far along, or null. */
F.solid = (g, b, f, half = 1.2, low = 0.6, high = 2) => {
  for (let k = 0; k < f.wide - half; k += 0.25) for (const s of [1, -1]) {
    const q = k * s, far = [-1, 0, 1].flatMap((i) => [low, (low + high) / 2, high].map((h) => S.rayWorld(g.map, b.x + f.n[0] * (f.deep + 1.2) + f.t[0] * (q + i * half), h, b.z + f.n[1] * (f.deep + 1.2) + f.t[1] * (q + i * half), -f.n[0], 0, -f.n[1], 6)));
    if (Math.max(...far) < 1.6 && Math.min(...far) > 0.7) return q;
  }
  return null;
};
/** A place by that side: `out` metres in front of it, `q` along it, `y` up. */
F.by = (b, f, out, q, y) => [b.x + f.n[0] * (f.deep + out) + f.t[0] * q, y, b.z + f.n[1] * (f.deep + out) + f.t[1] * q];
