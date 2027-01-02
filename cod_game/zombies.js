// Zombies: everyone together against waves of cod that won't stay dead. How many come, how tough
// they are, and what they look like. Pure; sim.js moves them.
export const FIRST = 8; // seats before this one are only for defenders
export const HELPERS = 4; // bots make up the numbers to this many defenders
/** Is it one of the modes with waves of them? */
export const undead = (rules) => ['zombies', 'road'].includes(rules?.mode);
export const BREAK = 9; // seconds between waves
export const RISE = 1.1; // seconds they take to climb out of the ground
/** What there is: size, health, speed and bite, each next to an ordinary one's; how near it has to be; the wave it first
 *  comes with, how many of them there are by the time it is common, and what to say about it. Lists only grow at the end:
 *  a zombie's `score` is its place here. */
export const KINDS = [
  { name: 'Zombie cod', big: 1, tough: 1, pace: 1, bite: 1, reach: 1.5 },
  { name: 'Runner', big: 0.82, tough: 0.55, pace: 1.9, bite: 1, reach: 1.4, from: 3, share: 0.24, says: 'Runners. You can’t outswim them' },
  { name: 'Brute', big: 1.7, tough: 5, pace: 0.75, bite: 2, reach: 2.3, from: 5, share: 0.12, says: 'Brutes. They take a lot of cod' },
  { name: 'Puffer', big: 1.1, tough: 0.9, pace: 1.1, bite: 0, reach: 2, from: 8, share: 0.13, says: 'Puffers. They go bang: shoot them among their friends' },
  { name: 'Spitter', big: 1, tough: 0.9, pace: 0.95, bite: 1, reach: 1.4, from: 6, share: 0.12, says: 'Spitters. They keep their distance' },
  { name: 'Eel', big: 0.8, tough: 0.7, pace: 1.65, bite: 1, reach: 1.5, low: 0.9, from: 10, share: 0.14, says: 'Eels. Low, quick, and never in a straight line' },
  { name: 'Crab', big: 1.25, tough: 1.7, pace: 0.85, bite: 1.5, reach: 1.8, shell: true, from: 13, share: 0.11, says: 'Crabs. Hard from the front: get round them, or blow them up' },
  { name: 'Jelly', big: 1.05, tough: 0.8, pace: 0.95, bite: 1, reach: 1.9, lift: 1.1, from: 16, share: 0.11, says: 'Jellies. They come over the walls' },
  { name: 'Codthulhu', big: 3, tough: 45, pace: 0.8, bite: 2, reach: 3.4 }, // one, every tenth wave
];
export const [PUFFER, SPITTER, EEL, CRAB, JELLY, BOSS] = [3, 4, 5, 6, 7, 8];
const look = (body, belly, marks, fins, eyes, pattern, build) => ({ body, belly, marks, fins, eyes, pattern, build, gear: 0 });
export const LOOKS = [
  [look('#6f8f57', '#b9bd9a', '#4a5f3c', '#55683f', '#ff4a30', 5, 0), look('#7d8a6a', '#c4bfa6', '#5b4a52', '#5d6650', '#ffd23c', 2, 3)],
  [look('#9a8f5a', '#cfc79a', '#7a3f35', '#75683a', '#ff4a30', 2, 1), look('#8aa06a', '#cfd3ae', '#7a3f35', '#6a7a4a', '#ff4a30', 0, 1)],
  [look('#4f6a5c', '#93a08c', '#2f3f3a', '#3a4d45', '#ff2a1a', 5, 2), look('#6a5570', '#a596a6', '#3d3045', '#4b3b52', '#ff2a1a', 5, 2)],
  [look('#c9a83a', '#f0e6a8', '#8a3a24', '#b0562a', '#ff2a1a', 5, 2), look('#c97a4a', '#f2d2b0', '#7a2a30', '#a83a30', '#ffe14d', 5, 2)],
  [look('#4f8a3a', '#c8f27a', '#24451f', '#8fd43a', '#e8ff4a', 2, 1), look('#3f7a5a', '#b8f0a0', '#1f4030', '#7ad46a', '#e8ff4a', 7, 1)],
  [look('#2c2a3a', '#6a5a7a', '#8a6adf', '#4a3a6a', '#ff5ad0', 3, 1), look('#2a3a3a', '#5a7a74', '#3adfb0', '#2a5a54', '#ffe14d', 3, 1)],
  [look('#8a3a30', '#d9a08a', '#5a1f1c', '#a8483a', '#ffd23c', 7, 4), look('#5a4a6a', '#b0a0b8', '#362a45', '#6f5a82', '#ff4a30', 7, 4)],
  [look('#8a6adf', '#e0c8ff', '#ff8ae0', '#b08aff', '#ffffff', 11, 2), look('#4a9adf', '#c8f0ff', '#8affea', '#6ac0ff', '#ffffff', 11, 2)],
  [look('#2f4a44', '#6f8a6a', '#16241f', '#24524a', '#ff2a10', 7, 0), look('#2f4a44', '#6f8a6a', '#16241f', '#24524a', '#ff2a10', 7, 0)],
];
/** When each weapon first lies about, and can be won. The cod gun is there from the start. */
export const TIERS = { smg: 2, saw: 3, plate: 4, shell: 5, zap: 7, freeze: 11, musket: 6, snipe: 8, bow: 9, mini: 10, rocket: 12, rail: 15 };
/** How likely each kind is in wave n. Whatever is left over is ordinary ones. */
export function mixOf(n) {
  const some = KINDS.map((k) => (k.from && n >= k.from ? k.share * Math.min(1, (n - k.from + 2) / 6) * (1 + Math.max(0, n - 20) * 0.01) : 0)), all = some.reduce((a, b) => a + b), k = Math.min(1, 0.9 / (all || 1));
  return some.map((v, i) => (i ? v * k : 1 - Math.min(0.9, all)));
}
/** Wave n, each worse than the last for ever, for so many defenders. grade: 0 easy, 1 medium, 2 hard. */
export function waveOf(n, folk, grade = 1) {
  const late = Math.max(0, n - 10); // from here on there is no end to it, but a very good crew could still see wave 100
  return {
    total: Math.round((4 + 2.4 * Math.min(n, 12) + 0.6 * Math.max(0, n - 12)) * (0.6 + 0.4 * folk) * [0.8, 1, 1.2][grade]),
    most: Math.min(24, 5 + 2 * n + folk), // at once
    every: Math.max(0.35, 1.7 - 0.1 * n) / (0.7 + 0.3 * folk) * 0.97 ** late, // seconds from one to the next
    hp: (1.6 + 0.45 * Math.min(n, 10) + 0.22 * late) * [0.8, 1, 1.15][grade],
    bite: 1 + 0.02 * late,
    pace: Math.min(0.56, 0.3 + 0.026 * n) + 0.3 * (1 - 0.97 ** late) + [-0.04, 0, 0.05][grade], // of a defender's
    kinds: mixOf(n), // how likely each kind is
  };
}
