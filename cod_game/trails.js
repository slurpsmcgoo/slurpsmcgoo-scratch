// What is left in the air for a while: the smoke that stands over a wreck, and which way a round goes when it glances off something.
// Both are only to look at. Every screen makes its own, nobody is hidden or hurt by them, and nothing of it is sent to anybody.
export const BURNS = 32; // how many seconds something goes on smoking
export const CLIMB = 8; // and how many a puff takes to the top
export const TOP = 18; // metres
export const PLUMES = 4; // no more at once than this

const mixed = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
/** The cod in a plume that started at p.t, as they are at `now`: where, which way, how big, how dark and how far up (0 to 1). It climbs from nothing, and when the fire is out the last of it
 *  goes up and away. Narrow at the bottom, so that there is always room to see past. */
export function puffs(p, now, many) {
  const all = [];
  for (let i = 0; i < many; i++) {
    const up = ((now - p.t) / CLIMB + (i + mixed(i, 1)) / many) % 1, born = now - up * CLIMB;
    if (born < p.t || born > p.t + BURNS) continue;
    const a = mixed(i, 2) * 6.283 + now * 0.25, out = Math.sqrt(mixed(i, 3)) * (0.3 + up * 3.4) * p.k, big = (0.42 + up * 1.25) * p.k, grey = 0.07 + up * 0.2 + mixed(i, 4) * 0.07;
    all.push({ at: [p.x + Math.cos(a) * out + up * up * 4.5 * p.k, p.y + up * TOP * p.k, p.z + Math.sin(a) * out], turn: [a + now * 0.4, mixed(i, 5) * 2 - 1, mixed(i, 6) * 3], size: [big * 0.85, big * 0.95, big * 1.7], grey, up, i });
  }
  return all;
}

/** Half of the rounds that hit something hard fly off any way there is room to go, and the other half stay in it. d: the way it came. free(way): how far it is clear that way.
 *  Gives the way and how far it goes, or null. */
export function glance(random, d, free) {
  if (random() < 0.5) return null;
  for (let n = 0; n < 6; n++) {
    const q = [random() * 2 - 1, random() * 1.3 - 0.3, random() * 2 - 1].map((v, i) => v + d[i] * 0.35), l = Math.hypot(...q) || 1, way = q.map((v) => v / l), clear = free(way);
    if (clear > 2) return { way, far: Math.min(clear, 5 + random() * 9) };
  }
  return null;
}
