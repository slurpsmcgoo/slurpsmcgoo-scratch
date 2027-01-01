// Levels: how far your points have brought you. Pure. Each level takes a little more than the one before.
const STEP = 30;
/** Points needed to be at level n, from nothing at level 1. */
export const pointsFor = (n) => STEP * n * (n - 1);
/** What a cod of each level is called, from the first level that is. */
export const TITLES = [[1, 'Roe'], [3, 'Fry'], [5, 'Tiddler'], [8, 'Codling'], [12, 'Schooler'], [16, 'Bottom feeder'], [20, 'Shoal leader'], [25, 'Sea dog'], [30, 'Big fish'], [36, 'Deep one'], [43, 'Old salt'], [50, 'Cod of war'], [60, 'Living legend'], [75, 'Leviathan'], [100, 'Codfather'], [125, 'Kraken tamer'], [150, 'The one that got away']];
/** Where so many points put you: { level, title, into, span }, into and span being points since this level and to the next. */
export function levelOf(points) {
  const p = Math.max(0, Number(points) || 0), level = Math.floor((1 + Math.sqrt(1 + (4 * p) / STEP)) / 2 + 1e-9);
  return { level, title: titleAt(level), into: p - pointsFor(level), span: pointsFor(level + 1) - pointsFor(level) };
}
export const titleAt = (level) => TITLES.findLast(([n]) => n <= level)?.[1] ?? TITLES[0][1];
/** What each level brings: [level, which part of a skin, which one]. Looks only, and never a better weapon. The names are in skin.js.
 *  The first ones come every match or two; later ones take a while. */
export const REWARDS = [[2, 'gun', 1], [3, 'burst', 1], [4, 'gear', 6], [5, 'gun', 2], [6, 'pattern', 22], [7, 'burst', 2], [8, 'gear', 7], [9, 'gun', 3], [10, 'pattern', 23], [11, 'burst', 3], [12, 'gun', 4], [13, 'gear', 8], [14, 'gun', 5], [15, 'burst', 4],
  [16, 'gun', 11], [17, 'pattern', 24], [18, 'burst', 8], [19, 'gun', 6], [20, 'gun', 12], [21, 'burst', 5], [22, 'pattern', 25], [23, 'gun', 13], [24, 'gear', 10], [25, 'burst', 9], [26, 'gun', 14], [27, 'gun', 7], [28, 'burst', 10], [30, 'burst', 6], [32, 'pattern', 26], [34, 'gun', 8], [36, 'gun', 15], [38, 'burst', 7], [40, 'burst', 11], [43, 'gun', 9], [46, 'pattern', 27], [50, 'gun', 10],
  [55, 'gun', 16], [60, 'burst', 12], [65, 'gun', 17], [70, 'burst', 13], [75, 'gun', 18], [80, 'gun', 19], [90, 'burst', 14], [100, 'gun', 20]];
/** The next one, or undefined with nothing left. */
export const nextReward = (level) => REWARDS.find(([n]) => n > level);
/** Two lots of stats as one: they add up, except the bests. */
export function together(...all) {
  const sum = {};
  for (const s of all) for (const [k, v] of Object.entries(s ?? {})) if (Number.isFinite(v)) sum[k] = k.startsWith('best.') ? Math.max(sum[k] ?? 0, v) : (sum[k] ?? 0) + v;
  return sum;
}
