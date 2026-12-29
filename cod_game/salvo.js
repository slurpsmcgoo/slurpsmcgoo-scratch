// The big guns: a barrage on one spot. When and where each shell comes down follows from when it was
// called and a number, so everyone can draw them falling; the host does the exploding. Pure.
export const BARRAGE = 20;
export const WIDE = 8.5; // metres from the middle that they may land
export const HUGE = 1.75; // how much further each one reaches than a grenade
export const HOLE = 2.4; // and how much bigger the hole is
const COMING = 3.6, GAP = 0.36; // seconds until the first lands, and between them: never three flashes a second
export const FALL = 1.1; // seconds a shell can be seen coming down
export const DONE = COMING + BARRAGE * GAP + 0.6;
const luck = (seed, n) => { const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Shell i of a barrage: seconds after the call that it lands, and where from the middle. The first is on the mark. */
export function shellOf(seed, i) {
  const r = i ? WIDE * Math.sqrt(luck(seed, i)) : 0, a = i * 2.4 + luck(seed, i + 50) * 1.2;
  // Two kinds of fuse. Some burst on whatever they touch first. The rest go through the roof and some way down before they burst:
  // deep is how far, from 0 at the roof to 1 at its feet, and lag how many seconds that takes. t is when it bursts.
  const deep = luck(seed, i + 150) < 0.4 ? 0 : 0.2 + 0.8 * Math.sqrt(luck(seed, i + 200));
  return { deep, lag: deep && 0.12 + deep * 0.2, t: COMING + i * GAP + luck(seed, i + 100) * 0.02, x: Math.cos(a) * r, z: Math.sin(a) * r };
}
/** When the guns go off, far away: seconds after the call. */
export const guns = [0.35, 0.6, 0.95, 1.2, 1.55, 1.8, 2.2];
/** Where a shell is, `left` seconds before it lands at x, y, z: in from high up on one side. */
export const falling = (seed, left, x, y, z) => { const a = luck(seed, 7) * 6.283; return [x + Math.cos(a) * left * 22, y + left * 46, z + Math.sin(a) * left * 22]; };
