// Levels: how far your points have brought you. Pure. Each level takes a little more than the one before.
const STEP = 30;
/** Points needed to be at level n, from nothing at level 1. */
export const pointsFor = (n) => STEP * n * (n - 1);
/** What a cod of each level is called, from the first level that is. */
export const TITLES = [[1, 'Roe'], [3, 'Fry'], [5, 'Tiddler'], [8, 'Codling'], [12, 'Schooler'], [16, 'Bottom feeder'], [20, 'Shoal leader'], [25, 'Sea dog'], [30, 'Big fish'], [36, 'Deep one'], [43, 'Old salt'], [50, 'Cod of war'], [60, 'Living legend'], [75, 'Leviathan'], [100, 'Codfather']];
/** Where so many points put you: { level, title, into, span }, into and span being points since this level and to the next. */
export function levelOf(points) {
  const p = Math.max(0, Number(points) || 0), level = Math.floor((1 + Math.sqrt(1 + (4 * p) / STEP)) / 2 + 1e-9);
  return { level, title: TITLES.findLast(([n]) => n <= level)[1], into: p - pointsFor(level), span: pointsFor(level + 1) - pointsFor(level) };
}
/** Two lots of stats as one: they add up, except the bests. */
export function together(...all) {
  const sum = {};
  for (const s of all) for (const [k, v] of Object.entries(s ?? {})) if (Number.isFinite(v)) sum[k] = k.startsWith('best.') ? Math.max(sum[k] ?? 0, v) : (sum[k] ?? 0) + v;
  return sum;
}
