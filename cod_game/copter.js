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
/** Is it over the arena, and not still arriving or leaving? */
export const busy = (age) => age > COMING * 0.8 && age < STAY - GOING * 0.8;
