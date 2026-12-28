// What happens to a cod that loses, when gore is switched on. Only drawing: it never touches
// the match, and every device makes its own. Every scrap of it is a cod: slabs of one, thin
// ones for bones, strings of small ones for guts, and red ones for blood.
import { groundAt, slopeAt } from './maps.js';
import { put } from './gl.js';
import { lie } from './world.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const BLOOD = [0.72, 0.02, 0.03], DARK = [0.5, 0.01, 0.02], MEAT = [0.86, 0.24, 0.24], GUT = [0.93, 0.5, 0.52], BONE = [0.98, 0.94, 0.83], WHITE = [1, 1, 0.97];
const MOST = { drops: 520, chunks: 110, stains: 800, ropes: 9 };
// Parts of the body: the kind gl.js knows, and where along the cod its middle is.
const HEAD = [4, -0.35], CHEST = [5, -0.13], BELLY = [6, 0.06], TAIL = [7, 0.32], HEADLESS = [8, 0.1], LUMP = [9, 0];

const FRONT = [11, -0.23], WAIST = [12, -0.03], BACK = [13, 0.15];
const ENDS = { 4: [FRONT], 5: [FRONT, WAIST], 6: [WAIST, BACK], 7: [BACK], 8: [FRONT] };

export function createGore() {
  let drops = [], chunks = [], ropes = [], stains = [];
  let changed = true, now = 0;
  const later = []; // pools to start, once we know the arena
  const trim = (list, n) => { if (list.length > n) list.splice(0, list.length - n); };

  /** Blood in the air. way: a direction it mostly goes, and how strongly. */
  function drip(n, x, y, z, power, way = [0, 0, 0], size = 0.12) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), u = Math.random() ** 0.6 * power, k = rnd(0.3, 1.25);
      drops.push({ x, y, z, vx: Math.cos(a) * u + way[0] * k, vy: rnd(-0.1, 0.9) * power * 0.8 + way[1] * k, vz: Math.sin(a) * u + way[2] * k, size: size * rnd(0.35, 1.5), life: 3 });
    }
    trim(drops, MOST.drops);
  }
  /** Something solid flying off. */
  function chunk(part, tint, size, at, v, more) {
    const c = { kind: part[0], mid: part[1], tint, size, x: at[0], y: at[1], z: at[2], vx: v[0], vy: v[1], vz: v[2], rot: [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)], turn: [rnd(-9, 9), rnd(-12, 12), rnd(-7, 7)], life: rnd(9, 14), spurt: 0, wet: 0, phase: rnd(0, 50), hits: 0, ...more };
    chunks.push(c);
    trim(chunks, MOST.chunks);
    return c;
  }
  /** Guts: a string of cod, nose to tail, that hangs and drags. a and b are chunks it is still stuck to. */
  function rope(at, v, n, a, b) {
    ropes.push({ a, b, free: rnd(0.5, 1.6), life: rnd(8, 12), thick: rnd(0.8, 1.2), nodes: Array.from({ length: n }, () => ({ x: at[0] + rnd(-0.1, 0.1), y: at[1] + rnd(-0.1, 0.1), z: at[2] + rnd(-0.1, 0.1), vx: v[0] + rnd(-2, 2), vy: v[1] + rnd(0, 2), vz: v[2] + rnd(-2, 2) })) });
    trim(ropes, MOST.ropes);
  }
  const scraps = (n, at, power, way, make) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), u = rnd(0.2, 1) * power; make([at[0] + rnd(-0.2, 0.2), at[1] + rnd(-0.2, 0.3), at[2] + rnd(-0.2, 0.2)], [Math.cos(a) * u + way[0] * rnd(0.2, 1), rnd(0.25, 1) * power * 0.85 + way[1], Math.sin(a) * u + way[2] * rnd(0.2, 1)]); } };
  const meat = (tint, lo, hi) => (at, v) => chunk(LUMP, tint, rnd(lo, hi), at, v, { shape: [rnd(0.4, 0.75), rnd(0.35, 0.7)] });
  const bone = (at, v) => chunk([0, 0], BONE, rnd(0.2, 0.42), at, v, { shape: [0.09, 0.11], plain: 1 });
  const eye = (at, v) => chunk([0, 0], WHITE, 0.17, at, v, { shape: [0.85, 0.95], eye: true });

  function stain(map, x, z, size, more) {
    if (Math.abs(x) > map.size || Math.abs(z) > map.size) return;
    stains.push({ x, z, size, a: rnd(0, TAU), lift: 0.04 + (stains.length % 50) * 0.001, tint: Math.random() < 0.4 ? DARK : BLOOD, t: now, ...more });
    trim(stains, MOST.stains);
    changed = true;
  }
  /** The side of whatever wall a moving point has just gone into: [axis, direction, where], or null. */
  function wall(map, p, dt) {
    const lim = map.size;
    if (Math.abs(p.x) > lim) return ['x', -Math.sign(p.x), Math.sign(p.x) * lim];
    if (Math.abs(p.z) > lim) return ['z', -Math.sign(p.z), Math.sign(p.z) * lim];
    for (const b of map.boxes) {
      if (p.y > b.h || Math.abs(p.x - b.x) > b.w || Math.abs(p.z - b.z) > b.d) continue;
      if (Math.abs(p.x - p.vx * dt - b.x) >= b.w) { const s = Math.sign(p.x - p.vx * dt - b.x); return ['x', s, b.x + s * b.w]; }
      if (Math.abs(p.z - p.vz * dt - b.z) >= b.d) { const s = Math.sign(p.z - p.vz * dt - b.z); return ['z', s, b.z + s * b.d]; }
      return ['y', 1, b.h];
    }
    return null;
  }
  /** Blood on a wall, which runs down it. */
  function paint(map, p, [axis, side, where], size) {
    const [x, z] = axis === 'x' ? [where + side * 0.07, p.z] : [p.x, where + side * 0.07];
    stains.push({ x, z, y: p.y, size, up: axis, a: rnd(0, TAU), lift: 0, tint: Math.random() < 0.4 ? DARK : BLOOD, t: now, run: Math.random() < 0.55 ? rnd(0.3, 1.5) : 0, floor: Math.max(0, p.y - groundAt(map, p.x, p.z)) });
    trim(stains, MOST.stains);
    changed = true;
  }

  return {
    clear() { drops = []; chunks = []; ropes = []; stains = []; changed = true; },
    /** Ground that has just been blown away takes its stains with it. */
    clean(x, z, r) { const n = stains.length; stains = stains.filter((s) => Math.hypot(s.x - x, s.z - z) > r); changed ||= stains.length !== n; },

    /** A wound: blood goes on the way the shot was going, with a few scraps of fish. */
    hit(x, y, z, dx, dz, tint, amount = 1) {
      const n = Math.min(4, Math.ceil(amount));
      drip(14 + n * 7, x, y, z, 2.6, [dx * 6, 1, dz * 6]);
      drip(5, x, y, z, 1.6, [-dx * 3, 0.8, -dz * 3], 0.08); // and a little back towards the shooter
      scraps(1 + n, [x, y, z], 2.6, [dx * 4, 0.5, dz * 4], meat(tint, 0.1, 0.24));
    },
    /** The end. how: what did it. dx, dz: which way it threw them. */
    kill(e, how, dx, dz, tint) {
      const at = [e.x, e.y + 0.8, e.z], [fx, fz] = [-Math.sin(e.yaw), -Math.cos(e.yaw)];
      const drift = [e.vx * 0.4, 0, e.vz * 0.4];
      const go = (along, out, up, k = 1) => [fx * along + dx * out * k + drift[0] + rnd(-1.2, 1.2), up + rnd(0, 1.6), fz * along + dz * out * k + drift[2] + rnd(-1.2, 1.2)];
      const spot = (along) => [at[0] + fx * along, at[1], at[2] + fz * along];
      const facing = { rot: [e.yaw, 0, 0] };
      if (how === 'rocket' || how === 'nade') { // nothing much left in one piece
        drip(150, ...at, 9, [dx * 4, 2.5, dz * 4], 0.15);
        const head = chunk(HEAD, tint, 2.1, spot(0.6), go(2, 6, 8), { spurt: 1.2 });
        chunk(TAIL, tint, 2.1, spot(-0.6), go(-3, 6, 7), { spurt: 0.8 });
        chunk(BELLY, tint, 1.7, at, go(0, 7, 6), { spurt: 0.6 });
        scraps(20, at, 9, [dx * 6, 2, dz * 6], meat(tint, 0.24, 0.62));
        scraps(11, at, 8, [dx * 4, 1, dz * 4], bone);
        scraps(2, spot(0.7), 6, [dx * 3, 2, dz * 3], eye);
        chunk([0, 0], BONE, 0.9, at, go(0, 5, 7), { ribs: true });
        rope(at, go(0, 5, 5), 11, head);
        rope(at, go(0, 3, 6), 8);
        stain2(e, 2.6);
      } else if (how === 'slap') { // the head comes clean off
        chunk(HEAD, tint, 2.1, spot(0.7), go(1, 10, 6), { ...facing, spurt: 1 });
        const body = chunk(HEADLESS, tint, 2.1, at, go(0, 1.5, 2.4), { ...facing, turn: [rnd(-1, 1), rnd(2, 4), rnd(-1, 1)], spurt: 3.2, jet: true });
        drip(70, ...spot(0.5), 4, [dx * 4, 4, dz * 4], 0.13);
        scraps(5, spot(0.5), 4, [dx * 4, 1, dz * 4], meat(tint, 0.12, 0.28));
        scraps(1, spot(0.8), 5, [dx * 4, 2, dz * 4], eye);
        rope(spot(0.45), go(0, 5, 4), 6, body);
        stain2(e, 2.4);
      } else if (how === 'rail') { // a hole right through; the rest is on the wall
        drip(90, ...at, 2.4, [dx * 17, 1.5, dz * 17], 0.14);
        scraps(9, at, 3, [dx * 14, 1, dz * 14], meat(tint, 0.14, 0.36));
        scraps(4, at, 3, [dx * 12, 1, dz * 12], bone);
        stain2(e, 1.2);
      } else { // shot to pieces: four slabs, and what was holding them together
        drip(95, ...at, 6, [dx * 4, 1.6, dz * 4], 0.14);
        const head = chunk(HEAD, tint, 2.1, spot(0.7), go(3.2, 3, 4.6), { ...facing, spurt: 1.6 });
        const chest = chunk(CHEST, tint, 2.1, spot(0.25), go(1.2, 3.4, 5.4), { ...facing, spurt: 0.8 });
        const belly = chunk(BELLY, tint, 2.1, spot(-0.15), go(-1.2, 3.4, 4.2), { ...facing, spurt: 0.8 });
        const tail = chunk(TAIL, tint, 2.1, spot(-0.7), go(-3.4, 3, 4.6), { ...facing, spurt: 1.2 });
        rope(at, go(0, 2, 3), 10, chest, belly);
        rope(at, go(0, 2, 3), 7, Math.random() < 0.5 ? head : tail);
        scraps(9, at, 5, [dx * 3, 1, dz * 3], meat(tint, 0.15, 0.38));
        scraps(6, at, 5.5, [dx * 3, 1, dz * 3], bone);
        if (Math.random() < 0.6) chunk([0, 0], BONE, 0.8, at, go(0, 2.5, 5), { ribs: true });
        scraps(1, spot(0.8), 4, [dx * 2, 2, dz * 2], eye);
        stain2(e, 2.2);
      }
      function stain2(who, size) { later.push({ x: who.x, z: who.z, size }); }
    },
    /** Somebody has just been spiked to a wall at `at`: most of what was in them carries on into it. */
    smear(map, at, dir) {
      const axis = Math.abs(dir[0]) > Math.abs(dir[2]) ? 'x' : 'z', i = axis === 'x' ? 0 : 2, side = -Math.sign(dir[i]) || 1;
      for (let k = 0; k < 26; k++) { 
        const a = rnd(0, TAU), u = Math.random() ** 0.7 * 1.7, size = rnd(0.2, 1.1) * (1.2 - u * 0.4);
        const p = { x: at[0] + (axis === 'x' ? 0 : Math.cos(a) * u), y: Math.max(0.1, at[1] + Math.sin(a) * u * 0.8), z: at[2] + (axis === 'z' ? 0 : Math.cos(a) * u) };
        const [bx, bz] = axis === 'x' ? [p.x - side * 0.2, p.z] : [p.x, p.z - side * 0.2]; // is there any wall there?
        if (Math.max(Math.abs(bx), Math.abs(bz)) > map.size ? p.y < 3 + map.rim : map.boxes.some((b) => p.y + size * 0.4 < b.h && Math.abs(bx - b.x) < b.w && Math.abs(bz - b.z) < b.d)) paint(map, p, [axis, side, at[i]], size);
      }
      drip(30, at[0] - dir[0] * 0.4, at[1], at[2] - dir[2] * 0.4, 3, [-dir[0] * 3, 1, -dir[2] * 3]);
    },
    /** The badly hurt and the spiked leave a trail. */
    leak(x, y, z, n = 1) { drip(n, x, y, z, 0.3, [0, -0.6, 0], 0.1); },

    step(dt, map) {
      now += dt;
      for (const s of later.splice(0)) for (let i = 0; i < 4; i++) stain(map, s.x + rnd(-0.5, 0.5), s.z + rnd(-0.5, 0.5), s.size * rnd(0.5, 1), { grow: rnd(0.8, 2.2) }); // a pool, spreading
      for (const d of drops) {
        d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.life -= dt;
        const w = wall(map, d, dt);
        if (w && w[0] !== 'y') { paint(map, d, w, 0.18 + d.size * rnd(1, 3.6)); d.life = 0; continue; }
        if (w) { d.life = 0; continue; } // on top of a box: out of sight, mostly
        if (d.y < groundAt(map, d.x, d.z) + 0.05) { stain(map, d.x, d.z, 0.15 + d.size * rnd(1.4, 4.4), { long: Math.min(2.4, 1 + Math.hypot(d.vx, d.vz) * 0.14), a: Math.atan2(-d.vx, -d.vz) }); d.life = 0; }
      }
      drops = drops.filter((d) => d.life > 0);

      for (const c of chunks) {
        c.life -= dt;
        if (c.spurt > 0) { // the cut end pumps
          c.spurt -= dt;
          c.wet -= dt;
          if (c.wet < 0) {
            c.wet = 0.035;
            const beat = c.jet ? Math.max(0, Math.sin(now * 13)) : 0.6; // in time with a heart that hasn't noticed
            const [yaw, pitch] = c.rot, k = 4.5 * beat;
            if (beat > 0.2) drip(c.jet ? 4 : 2, c.x, c.y, c.z, 0.5, c.jet ? [-Math.sin(yaw) * Math.cos(pitch) * k, Math.abs(Math.sin(pitch)) * k + 2.5 * beat, -Math.cos(yaw) * Math.cos(pitch) * k] : [c.vx * 0.4, 0.4, c.vz * 0.4], 0.1);
          }
        }
        if (c.still) continue;
        c.vy -= 13 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
        for (let i = 0; i < 3; i++) c.rot[i] += c.turn[i] * dt;
        const w = wall(map, c, dt);
        if (w && w[0] !== 'y') { // slaps against the wall, and slides down it
          if (Math.hypot(c.vx, c.vz) > 3) for (let i = 0; i < 3; i++) paint(map, { x: c.x + rnd(-0.3, 0.3), y: c.y + rnd(-0.3, 0.3), z: c.z + rnd(-0.3, 0.3) }, w, Math.max(0.35, c.size * rnd(0.3, 0.7)));
          if (w[0] === 'x') { c.x = w[2] + w[1] * 0.08; c.vx *= -0.18; c.vz *= 0.5; } else { c.z = w[2] + w[1] * 0.08; c.vz *= -0.18; c.vx *= 0.5; }
          c.turn = c.turn.map((t) => t * 0.4);
        }
        const bed = w?.[0] === 'y' ? w[2] : groundAt(map, c.x, c.z), low = bed + Math.min(0.28, c.size * 0.12);
        if (c.y > low) continue;
        c.y = low;
        const fast = Math.hypot(c.vx, c.vz);
        if (!c.plain && c.hits < 4 && (c.vy < -1.5 || fast > 2)) stain(map, c.x, c.z, Math.max(0.3, c.size * rnd(0.5, 0.9)), { long: 1 + fast * 0.2, a: Math.atan2(-c.vx, -c.vz) });
        c.hits++;
        c.vy *= -0.32; c.vx *= 0.62; c.vz *= 0.62;
        c.turn = c.turn.map((t) => t * 0.5);
        if (c.hits > 5 || (Math.abs(c.vy) < 0.7 && fast < 0.8)) { c.still = true; c.rot = [c.rot[0], 0, (Math.random() < 0.5 ? 1 : -1) * rnd(1.25, 1.65)]; if (!c.plain && c.size > 1) stain(map, c.x, c.z, c.size * 0.65, { grow: 2.5 }); }
      }
      chunks = chunks.filter((c) => c.life > 0);

      for (const r of ropes) {
        r.life -= dt;
        r.free -= dt;
        const LINK = 0.17;
        for (const n of r.nodes) {
          n.vy -= 13 * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt;
          const w = wall(map, n, dt);
          if (w && w[0] !== 'y') { n[w[0]] = w[2] + w[1] * 0.05; n[`v${w[0]}`] = 0; }
          const bed = (w?.[0] === 'y' ? w[2] : groundAt(map, n.x, n.z)) + 0.06;
          if (n.y < bed) { if (n.vy < -3 && Math.random() < 0.5) stain(map, n.x, n.z, 0.35); n.y = bed; n.vy = 0; n.vx *= 0.8; n.vz *= 0.8; }
        }
        for (let k = 0; k < 3; k++) {
          if (r.a && r.free > 0) Object.assign(r.nodes[0], { x: r.a.x, y: r.a.y, z: r.a.z });
          if (r.b && r.free > 0) Object.assign(r.nodes.at(-1), { x: r.b.x, y: r.b.y, z: r.b.z });
          for (let i = 1; i < r.nodes.length; i++) {
            const a = r.nodes[i - 1], b = r.nodes[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6;
            if (d <= LINK) continue;
            const s = (d - LINK) / d / 2, pull = 9 * s;
            a.x += dx * s; a.y += dy * s; a.z += dz * s; b.x -= dx * s; b.y -= dy * s; b.z -= dz * s;
            a.vx += dx * pull; a.vy += dy * pull; a.vz += dz * pull; b.vx -= dx * pull; b.vy -= dy * pull; b.vz -= dz * pull;
          }
        }
      }
      ropes = ropes.filter((r) => r.life > 0);
      if (stains.some((s) => (s.grow && now - s.t < s.grow) || (s.run && now - s.t < 3))) changed = true;
    },

    /** Append the pieces: solid gets an ink outline, loose doesn't. */
    draw(solid, loose) {
      for (const d of drops) { const v = Math.hypot(d.vx, d.vy, d.vz); put(loose, [d.x, d.y, d.z], [Math.atan2(-d.vx, -d.vz), Math.asin(Math.max(-1, Math.min(1, d.vy / (v || 1)))), 0], [d.size * 0.55, d.size * 0.6, d.size * (1 + Math.min(1.8, v * 0.16))], BLOOD, { plain: 1 }); }
      for (const c of chunks) {
        const k = c.size * Math.min(1, c.life * 2), [w, h] = c.shape ?? [0.343, 0.452], at = [c.x, c.y, c.z];
        if (c.ribs) { // a backbone with ribs down both sides
          put(solid, at, c.rot, [k * 0.13, k * 0.13, k], BONE, { plain: 1 });
          const [cy, sy, cp, sp] = [Math.cos(c.rot[0]), Math.sin(c.rot[0]), Math.cos(c.rot[1]), Math.sin(c.rot[1])];
          for (let i = 0; i < 6; i++) { const t = (i / 5 - 0.5) * 0.7 * k; for (const s of [1, -1]) put(solid, [c.x + sy * cp * t + cy * s * 0.13 * k, c.y - sp * t - 0.05 * k, c.z + cy * cp * t - sy * s * 0.13 * k], [c.rot[0] + s * 1.35, c.rot[1] * 0.3 - 0.5, 0], [k * 0.05, k * 0.07, k * (0.42 - Math.abs(i - 2) * 0.05)], i % 3 ? BONE : MEAT, { plain: 1 }); }
          continue;
        }
        for (const [kind, z] of ENDS[c.kind] ?? []) { // solid meat across each cut
          const [yaw, pitch] = c.rot, along = k * (z - c.mid);
          put(loose, [c.x + Math.sin(yaw) * Math.cos(pitch) * along, c.y - Math.sin(pitch) * along, c.z + Math.cos(yaw) * Math.cos(pitch) * along], c.rot, [k * w * 1.25, k * h * 1.25, 0.004], c.tint, { cut: kind, phase: c.phase });
        }
        put(solid, at, c.rot, [k * w, k * h, k], c.tint, { cut: c.kind, mid: c.mid, phase: c.phase, wounds: c.kind && c.kind < 9 ? 0.55 : 0, plain: c.plain ?? 0 });
      }
      for (const r of ropes) for (let i = 1; i < r.nodes.length; i++) {
        const a = r.nodes[i - 1], b = r.nodes[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 0.01, t = 0.105 * r.thick * Math.min(1, r.life) * (1 + 0.25 * Math.sin(i * 2.1));
        put(solid, [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], [Math.atan2(-dx, -dz), Math.asin(Math.max(-1, Math.min(1, dy / d))), i * 1.3], [t, t, Math.max(0.12, d) * 1.75], i % 4 === 0 ? MEAT : GUT, { plain: 1 });
      }
    },
    /** Stains as a list, or null if nothing has changed since last time. */
    floor(map) {
      if (!changed) return null;
      changed = false;
      const out = [];
      for (const s of stains) {
        const t = now - s.t;
        if (s.up) { // on a wall: flat against it, with a run going down
          const thin = s.up === 'x' ? 0 : Math.PI / 2;
          put(out, [s.x, s.y, s.z], [thin, s.a, 0], [0.05, s.size * 0.8, s.size], s.tint, { plain: 1 });
          if (s.run) { const l = Math.min(s.run, s.floor) * Math.min(1, t / 2.6); if (l > 0.1) put(out, [s.x, s.y - l / 2, s.z], [thin, Math.PI / 2, 0], [0.045, Math.min(0.16, s.size * 0.32), l * 1.1], s.tint, { plain: 1 }); }
          continue;
        }
        const k = s.grow ? s.size * Math.sqrt(Math.min(1, 0.05 + t / s.grow)) : s.size;
        put(out, [s.x, groundAt(map, s.x, s.z) + s.lift, s.z], lie(...slopeAt(map, s.x, s.z), s.a), [k * 0.8, 0.035, k * (s.long ?? 1)], s.tint, { plain: 1 });
      }
      return out;
    },
    get count() { return { drops: drops.length, chunks: chunks.length, ropes: ropes.length, stains: stains.length }; },
  };
}
