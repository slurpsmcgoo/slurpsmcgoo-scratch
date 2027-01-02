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
const F = (window.F = { S, M, R, L, A, SK, Y, H, LD, T, K: __film, C: __cod });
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
F.lane = (g, need = 12, wide = 3.5, tries = 2500, near) => {
  let best = [-1];
  const z0 = g.map.size * 0.85;
  for (let k = 0; k < tries; k++) {
    const x = near ? near[0] + (((k * 7.13) % 2) - 1) * near[2] : (((k * 7.13) % 2) - 1) * z0,
      z = near ? near[1] + (((k * 3.77) % 2) - 1) * near[2] : (((k * 3.77) % 2) - 1) * z0,
      y = M.groundAt(g.map, x, z);
    if (g.map.boxes.some((b) => Math.abs(b.x - x) < b.w + 0.9 && Math.abs(b.z - z) < b.d + 0.9 && b.h > y + 0.4 && (b.under ?? -9) < y + 2)) continue;
    for (let q = 0; q < 8; q++) {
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
  const [f, x, z, a] = o.lane ?? F.lane(g, o.need, o.wide, 2500, o.near);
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
  const e = F.g.ents[i];
  if (e.fin) return e;
  const [x, y, z] = F.p(fwd, side, 0);
  Object.assign(e, {
    off: false,
    dead: 0,
    out: 9,
    lost: 0,
    hp: 5,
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
    hurt: 0,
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
