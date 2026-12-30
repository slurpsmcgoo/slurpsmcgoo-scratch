// The cod copter: help for whoever is having a bad match. Where it is depends only on when it was
// called, so everyone works that out alone; the host aims, fires and keeps its health. Pure.
export const STAY = 22; // seconds over the arena, coming and going included
export const TOUGH = 16; // hits from the cod gun to bring it down
export const SLUMP = 4; // this many more times codded than codding, since the last one
const COMING = 2.6, GOING = 2.6, ROUND = 0.42; // radians a second
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const tops = new Map();
/** How high it has to fly to clear an arena, and how wide a circle suits it. */
export function room(map) {
  if (!tops.has(map.id)) {
    let top = 0;
    for (const b of map.boxes) if (!b.rock) top = Math.max(top, b.h);
    if (map.height) for (let x = -map.size; x <= map.size; x += 4) for (let z = -map.size; z <= map.size; z += 4) top = Math.max(top, map.height(x, z));
    tops.set(map.id, { up: Math.max(12, Math.min(27, top + 6)), wide: Math.min(27, map.size * 0.62) });
  }
  return tops.get(map.id);
}
/** Where it is, `age` seconds after it was called, which way it faces, and how far it leans. */
export function copterAt(map, age, turn = 0) {
  const { up, wide } = room(map), a = turn + age * ROUND, far = (1 - ease(age / COMING) + ease((age - STAY + GOING) / GOING)) * 55;
  const r = wide + far;
  return { x: Math.cos(a) * r, y: up + far * 0.25 + Math.sin(age * 1.7) * 0.4, z: Math.sin(a) * r, yaw: Math.PI - a, lean: 0.16 };
}
/** How far its rocking throws the gun off, [yaw, pitch] in radians, `age` seconds in: never quite the same twice, and slow enough to fight. */
const ROCK = 0.4;
export const sway = (age) => [0.055 * Math.sin(age * 3.1) + 0.036 * Math.sin(age * 5.3 + 1) + 0.014 * Math.sin(age * 9.7), 0.042 * Math.sin(age * 3.7 + 2) + 0.027 * Math.sin(age * 6.1) + 0.011 * Math.sin(age * 11.3)].map((v) => v * ROCK);
const VOLLEY = 5, EACH = 0.01; // a hundred a second, told to everybody five at a time
const stray = (n) => { const v = Math.sin(n * 91.17 + 4.7) * 23421.631; return v - Math.floor(v) - 0.5; };
/** The five shots that one message stands for, one after another. Everyone makes the same five from the first. */
export const volley = (s) => Array.from({ length: VOLLEY }, (_, j) => {
  const v = Math.hypot(s.vx, s.vy, s.vz), [a, b, c] = [0, 1, 2].map((k) => stray((s.id + j) * 3 + k) * 0.05 * v);
  return { ...s, id: s.id + j, ago: 0, wait: j * EACH, spin: s.spin + j, vx: s.vx + a, vy: s.vy + b, vz: s.vz + c };
});
/** Is it over the arena, and not still arriving or leaving? */
export const busy = (age) => age > COMING * 0.8 && age < STAY - GOING * 0.8;
