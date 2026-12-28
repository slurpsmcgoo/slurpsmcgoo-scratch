// Zombies: everyone together against waves of cod that won't stay dead. How many come, how tough
// they are, and what they look like. Pure; sim.js moves them.
export const FIRST = 8; // seats before this one are only for defenders
export const HELPERS = 4; // bots make up the numbers to this many defenders
export const BREAK = 9; // seconds between waves
export const RISE = 1.1; // seconds they take to climb out of the ground
/** What there is: size, health, speed and bite, each next to an ordinary one's; and seconds between bites. */
export const KINDS = [
  { name: 'Zombie cod', big: 1, tough: 1, pace: 1, bite: 1, reach: 1.5 },
  { name: 'Runner', big: 0.82, tough: 0.55, pace: 1.9, bite: 1, reach: 1.4 },
  { name: 'Brute', big: 1.7, tough: 5, pace: 0.75, bite: 2, reach: 2.3 },
];
const look = (body, belly, marks, fins, eyes, pattern, build) => ({ body, belly, marks, fins, eyes, pattern, build, gear: 0 });
export const LOOKS = [
  [look('#6f8f57', '#b9bd9a', '#4a5f3c', '#55683f', '#ff4a30', 5, 0), look('#7d8a6a', '#c4bfa6', '#5b4a52', '#5d6650', '#ffd23c', 2, 3)],
  [look('#9a8f5a', '#cfc79a', '#7a3f35', '#75683a', '#ff4a30', 2, 1), look('#8aa06a', '#cfd3ae', '#7a3f35', '#6a7a4a', '#ff4a30', 0, 1)],
  [look('#4f6a5c', '#93a08c', '#2f3f3a', '#3a4d45', '#ff2a1a', 5, 2), look('#6a5570', '#a596a6', '#3d3045', '#4b3b52', '#ff2a1a', 5, 2)],
];
/** Wave n, for so many defenders. grade: 0 easy, 1 medium, 2 hard. */
export function waveOf(n, folk, grade = 1) {
  return {
    total: Math.round((4 + 2.6 * n) * (0.6 + 0.4 * folk) * [0.8, 1, 1.2][grade]),
    most: Math.min(20, 5 + 2 * n + folk), // at once
    every: Math.max(0.35, 1.7 - 0.1 * n) / (0.7 + 0.3 * folk), // seconds from one to the next
    hp: Math.min(9, 1.6 + 0.45 * n) * [0.8, 1, 1.15][grade],
    pace: Math.min(0.62, 0.3 + 0.026 * n + [-0.04, 0, 0.05][grade]), // of a defender's
    runners: n < 3 ? 0 : Math.min(0.35, 0.08 * (n - 2)),
    brutes: n < 5 ? 0 : Math.min(0.14, 0.025 * (n - 3)),
  };
}
