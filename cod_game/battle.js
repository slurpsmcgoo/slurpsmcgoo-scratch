// The war overhead. Guns outside the walls (stacks of cod, with two long cod for barrels)
// fire tracers at a passing formation of very large cod, and their shells burst into
// clouds of smaller ones. Now and then one is brought down. It is only scenery: it never
// touches the match, and it isn't the same on every device.
import { put } from './gl.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const GUNS = [0.45, 2.05, 3.5, 5.1].map((a, i) => ({ a, x: 0, z: 0, yaw: a, pitch: 1, wait: i * 0.8, burst: 0, kick: 0, side: 1 }));

export function createBattle() {
  const planes = [], tracers = [], puffs = [], trails = [];
  let next = 1;
  let noises = [];
  const boom = (x, y, z, size, hot) => puffs.push({ x, y, z, size, hot, age: 0, spin: Math.random() * TAU, bits: Array.from({ length: hot ? 9 : 6 }, () => [rnd(-1, 1), rnd(-0.8, 0.8), rnd(-1, 1), rnd(0, TAU), rnd(0.6, 1.2)]) });

  return {
    /** Returns the noises made: { type, far }. */
    update(dt, size) {
      for (const g of GUNS) { g.x = Math.cos(g.a) * (size * 1.25 + 9); g.z = Math.sin(g.a) * (size * 1.25 + 9); }
      noises = [];
      if ((next -= dt) <= 0 && planes.length < 4) { // a new formation crosses over
        next = rnd(13, 20);
        const a = rnd(0, TAU), off = rnd(-1, 1) > 0 ? rnd(16, 42) : rnd(-42, -16), h = rnd(23, 33);
        for (let i = 0; i < 3; i++) {
          const back = 110 + (i ? 13 : 0), side = off + [0, 11, -11][i];
          planes.push({ x: -Math.cos(a) * back - Math.sin(a) * side, y: h + (i ? -1.5 : 0), z: -Math.sin(a) * back + Math.cos(a) * side, dx: Math.cos(a) * 13, dz: Math.sin(a) * 13, vy: 0, hit: false, roll: 0, life: 19, smoke: 0 });
        }
      }
      for (const p of planes) {
        p.x += p.dx * dt;
        p.z += p.dz * dt;
        p.life -= dt;
        if (p.hit) {
          p.vy -= 7 * dt;
          p.y += p.vy * dt;
          p.roll += dt * 2.4;
          if ((p.smoke -= dt) < 0) { p.smoke = 0.09; trails.push({ x: p.x, y: p.y, z: p.z, age: 0, spin: Math.random() * TAU }); }
          if (p.y < 1 && Math.hypot(p.x, p.z) > size * 1.41 + 3) { boom(p.x, 4, p.z, 9, true); noises.push({ type: 'crash', far: Math.hypot(p.x, p.z) }); p.life = 0; }
          if (p.y < 14 && Math.hypot(p.x, p.z) < size * 1.41 + 5) { p.dx *= 1 + dt * 2; p.dz *= 1 + dt * 2; p.y = 14; p.vy = 0; } // never lands on the players
        }
      }
      for (const g of GUNS) {
        const mark = planes.filter((p) => !p.hit && Math.hypot(p.x, p.z) < 85).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0];
        g.kick = Math.max(0, g.kick - dt * 7);
        g.wait -= dt;
        const t = mark ? Math.hypot(mark.x - g.x, mark.y, mark.z - g.z) / 75 : 0;
        const dx = mark ? mark.x + mark.dx * t - g.x : -g.x, dz = mark ? mark.z + mark.dz * t - g.z : -g.z, dy = mark ? mark.y - 9 : 30;
        const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
        g.yaw += Math.atan2(Math.sin(yaw - g.yaw), Math.cos(yaw - g.yaw)) * Math.min(1, dt * 2.5);
        g.pitch += (pitch - g.pitch) * Math.min(1, dt * 2.5);
        if (!mark || g.wait > 0) continue;
        if (g.burst <= 0) g.burst = 7;
        g.burst--;
        g.wait = g.burst ? 0.13 : rnd(0.9, 2.2);
        g.kick = 1;
        g.side = -g.side;
        const c = Math.cos(g.pitch), jx = rnd(-0.045, 0.045), jy = rnd(-0.045, 0.045);
        const d = [-Math.sin(g.yaw + jx) * c, Math.sin(g.pitch + jy), -Math.cos(g.yaw + jx) * c];
        tracers.push({ x: g.x + d[0] * 11 + Math.cos(g.yaw) * g.side * 1.2, y: 9 + d[1] * 11, z: g.z + d[2] * 11 - Math.sin(g.yaw) * g.side * 1.2, d, yaw: g.yaw + jx, pitch: g.pitch + jy, life: t + rnd(-0.16, 0.16) });
        noises.push({ type: 'gun', far: Math.hypot(g.x, g.z) });
      }
      for (const t of tracers) {
        t.x += t.d[0] * 75 * dt; t.y += t.d[1] * 75 * dt; t.z += t.d[2] * 75 * dt;
        t.life -= dt;
        if (t.life > 0) continue;
        boom(t.x, t.y, t.z, rnd(2.6, 4.2), false);
        if (Math.random() < 0.3) noises.push({ type: 'flak', far: Math.hypot(t.x, t.y, t.z) });
        const p = planes.find((q) => !q.hit && Math.hypot(q.x - t.x, q.y - t.y, q.z - t.z) < 6);
        if (p && Math.random() < 0.09) { p.hit = true; boom(p.x, p.y, p.z, 5, true); noises.push({ type: 'crash', far: 70 }); }
      }
      for (const l of [puffs, trails]) for (const p of l) p.age += dt;
      const keep = (l, f) => { let n = 0; for (const v of l) if (f(v)) l[n++] = v; l.length = n; };
      keep(planes, (p) => p.life > 0);
      keep(tracers, (t) => t.life > 0);
      keep(puffs, (p) => p.age < (p.hot ? 2.4 : 1.9));
      keep(trails, (p) => p.age < 1.6);
      return noises;
    },

    /** Append every cod in the battle to a list. */
    draw(list, grit, time) {
      const iron = grit ? [0.32, 0.34, 0.33] : [0.42, 0.56, 0.5];
      const smoke = grit ? [0.09, 0.085, 0.08] : [0.42, 0.38, 0.5];
      for (const g of GUNS) {
        for (let k = 0; k < 5; k++) put(list, [g.x + Math.cos(k * 1.26) * 2.3, 3.4, g.z + Math.sin(k * 1.26) * 2.3], [-k * 1.26, 1.3, 0], [2, 2.4, 8], iron); // legs
        put(list, [g.x, 7.6, g.z], [g.yaw, 0, 0], [4, 3.4, 6.6], iron);
        const c = Math.cos(g.pitch), out = 5.4 - g.kick * 1.3;
        for (const s of [1, -1]) put(list, [g.x - Math.sin(g.yaw) * c * out + Math.cos(g.yaw) * s * 1.2, 9 + Math.sin(g.pitch) * out, g.z - Math.cos(g.yaw) * c * out - Math.sin(g.yaw) * s * 1.2], [g.yaw, g.pitch, 0], [1.1, 1.3, 11.5], iron, { flash: g.kick > 0.6 && g.side === s ? 0.5 : 0 });
      }
      for (const p of planes) {
        const yaw = Math.atan2(-p.dx, -p.dz), tip = p.hit ? Math.max(-0.9, p.vy * 0.05) : 0;
        const c = grit ? [0.3, 0.3, 0.32] : [0.52, 0.5, 0.62];
        put(list, [p.x, p.y, p.z], [yaw, tip, p.roll], [2.4, 3, 11], c, { wiggle: p.hit ? 0.4 : 0.06, phase: p.x, speed: 3, wounds: grit && p.hit ? 0.8 : 0 });
        for (const s of [1, -1]) put(list, [p.x + Math.cos(yaw) * s * 3.6, p.y + (p.hit ? Math.sin(p.roll) * s * 2 : 0), p.z - Math.sin(yaw) * s * 3.6], [yaw + s * 1.25, 0, 0], [1.2, 0.9, 6.5], c); // wings
      }
      for (const t of tracers) put(list, [t.x, t.y, t.z], [t.yaw, t.pitch, time * 9], [0.5, 0.6, 3.4], grit ? [1, 0.55, 0.2] : [1, 0.85, 0.3], { flash: grit ? 1.3 : 0.3 });
      for (const p of puffs) {
        const grow = p.size * (0.5 + Math.min(1, p.age * 6) * 0.7 + p.age * 0.25), fade = Math.max(0, 1 - p.age / (p.hot ? 2.4 : 1.9));
        const fire = p.age < (p.hot ? 0.35 : 0.1);
        for (const [x, y, z, a, s] of p.bits) put(list, [p.x + x * grow, p.y + y * grow, p.z + z * grow], [a, y, a * 2], [s * grow * 0.7 * fade, s * grow * 0.75 * fade, s * grow * 1.3 * fade], fire ? [1, 0.6, 0.2] : smoke, { flash: fire ? (grit ? 1.4 : 0.5) : 0, plain: 1 });
      }
      for (const t of trails) { const k = 1.4 + t.age * 1.8, f = 1 - t.age / 1.6; put(list, [t.x, t.y, t.z], [t.spin, t.spin, 0], [k * f, k * f, k * 1.6 * f], smoke, { plain: 1 }); }
    },
  };
}
