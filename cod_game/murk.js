// Murk, and Spot the Cod. In the first the water is so thick that nobody sees past a few metres. What a cod has instead is the line along its side, which feels
// others move: rings in the water where somebody swims, shoots or slaps, through walls too, and now and then from everybody, so that nobody can sit it out.
// In the second the water is clear, but the eight who play are hidden among others just like them, who are only swimming about. Pure rules; main.js draws them.
export const SIGHT = 12, PULSE = 7, FELT = 34, HUNTERS = 8, OUTED = 6; // how far one sees, seconds between the rings everybody gives, how far off they are felt, how many play, and for how long somebody who got the wrong one is pointed at
/** Does this moment bring a ring from everybody? Each at their own. was: the time a step ago. */
export const pulses = (e, was, now) => Math.floor((was + e.id * 0.83) / PULSE) !== Math.floor((now + e.id * 0.83) / PULSE);
/** Is it too far off to be seen? A flash can be. */
export const lostIn = (g, d, o) => !!g.murk && d > SIGHT && !(g.t - (o.loud ?? -99) < 0.4 && d < FELT);
/** One of those who are only swimming about. */
export const extra = (g, e) => !!g.crowd && e.bot && e.id >= g.crowd.n;
export const outed = (g, e) => !!g.crowd && g.t < (e.outed ?? -1);
/** A hunter bot doesn't know them by looking either: what it has to go on, for one thought. luck: 0 to 1. */
export function suspects(g, e, o, d, luck) {
  if (!g.crowd || extra(g, e)) return !g.crowd;
  if (outed(g, o) || e.aim?.id === o.id) return true;
  if (g.t - (o.loud ?? -99) < 1.5) return d < 30 && luck < 0.6; // that one fired
  return extra(g, o) ? luck < 0.0015 : d < 14 && luck < Math.min(0.2, 0.4 / g.crowd.n); // the way they move, now and then
}
/** Somebody has been codded: the wrong one costs a point, and everybody is told who did it. */
export function fell(g, e, who) {
  if (who === e || !extra(g, e)) return;
  who.score = Math.max(0, who.score - 1);
  who.outed = g.t + OUTED;
}
