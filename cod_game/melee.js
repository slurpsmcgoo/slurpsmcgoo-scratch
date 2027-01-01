// What a slap is done with. Each is another way to fight, not a better one: what it wins in reach or weight it loses in time. Won by slapping, worn like a hat
// (`blade` in a skin), and out of ranked matches. Pure: the numbers here, and the drawing at the end.
/** reach: metres. every: seconds between. hurt: of five. back: fatal from behind? push: how far it throws them. lunge: how far it takes you. cuts: does it cut
 *  clean, as a plate does? once: breaks on the first one it hits. at: how many slaps win it. */
export const BLADES = [
  { name: 'Wet fish', says: 'What everybody has. Two slaps, or one from behind', reach: 2.4, every: 0.55, hurt: 3, back: true, push: 0.7, lunge: 4, at: 0 },
  { name: 'Codtana', says: 'Reaches further, swings slower, cuts clean', reach: 3.2, every: 0.9, hurt: 3.5, back: true, push: 0.25, lunge: 6, cuts: true, at: 10 },
  { name: 'Codgel', says: 'Throws them back a long way. Weak, but good near an edge', reach: 2.4, every: 0.85, hurt: 2, push: 2.3, lunge: 3, at: 20 },
  { name: 'Nunchucod', says: 'Quick and light: three hits, and no harm in a miss', reach: 2.1, every: 0.27, hurt: 1.7, push: 0.2, lunge: 2.4, at: 35 },
  { name: 'Frozen fillet', says: 'One blow that nearly always does it. Then it is in pieces, until you are back', reach: 2.3, every: 1.05, hurt: 4.6, back: true, push: 1.1, lunge: 4, once: true, at: 55 },
];
const OFTEN = [0, 0, 1, 0, 2, 0, 3, 4]; // what bots bring
/** Which one e has in its fin just now. */
export const bladeOf = (g, e) => (g.rules.few || g.ops || g.song || g.crowd || e.zombie || e.broken ? 0 : e.bot ? OFTEN[e.id % OFTEN.length] : BLADES[e.skin?.blade] ? e.skin.blade : 0);

const dim = (c, k) => c.map((v) => v * k), STEEL = [0.8, 0.86, 0.92], GRIP = [0.16, 0.14, 0.2], GOLD = [0.9, 0.72, 0.3], ICE = [0.66, 0.84, 0.95];
/** Draw number n with its middle at x, y, z, turned yaw, pitch, k times as big. put: how things are drawn (gl.js). time: for what swings. */
export function drawBlade(put, list, n, [x, y, z], [yaw, pitch, roll], k = 1, time = 0, more = {}) {
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], at = (d, up = 0) => [x + f[0] * d * k, y + (f[1] * d + up) * k, z + f[2] * d * k], part = (d, size, c, extra = {}, up = 0) => put(list, at(d, up), [yaw, pitch, roll], size.map((v) => v * k), c, { ...more, ...extra });
  if (n === 1) { part(0.35, [0.07, 0.3, 1.9], STEEL, { flash: 0.12 }); part(0.5, [0.1, 0.09, 1.5], dim(STEEL, 0.7), {}, -0.07); part(-0.62, [0.34, 0.34, 0.12], GOLD, { plain: 0.9 }); part(-0.95, [0.15, 0.2, 0.62], GRIP, { plain: 0.9 }); for (const d of [-0.8, -0.95, -1.1]) part(d, [0.17, 0.22, 0.05], [0.75, 0.2, 0.2], { plain: 1 }); return; }
  if (n === 2) { part(0.35, [0.5, 0.56, 1.15], [0.52, 0.4, 0.26]); part(-0.5, [0.2, 0.24, 1], [0.44, 0.32, 0.2], { plain: 0.9 }); for (let i = 0; i < 5; i++) { const a = i * 1.26; put(list, [x + f[0] * (0.25 + (i % 2) * 0.35) * k + Math.cos(yaw) * Math.cos(a) * 0.27 * k, y + (f[1] * 0.3 + Math.sin(a) * 0.29) * k, z + f[2] * (0.25 + (i % 2) * 0.35) * k - Math.sin(yaw) * Math.cos(a) * 0.27 * k], [yaw + Math.cos(a), Math.sin(a), 0], [0.12 * k, 0.12 * k, 0.2 * k], [0.35, 0.25, 0.16], { plain: 1, ...more }); } return; }
  if (n === 3) { const w = Math.sin(time * 24) * 0.9, q = [-Math.sin(yaw + w) * 0.5, 0.15 * Math.cos(time * 24), -Math.cos(yaw + w) * 0.5], end = at(0.12); part(-0.3, [0.2, 0.26, 0.74], [0.85, 0.45, 0.3]); part(0.1, [0.05, 0.05, 0.3], STEEL, { plain: 1 }); put(list, end.map((v, i) => v + q[i] * k * (i === 1 ? 1 : 1)), [yaw + w, 0.1, roll], [0.2 * k, 0.26 * k, 0.74 * k], [0.85, 0.45, 0.3], { wiggle: 0.3, ...more }); return; }
  if (n === 4) { part(0.1, [0.5, 0.3, 1.25], ICE, { plain: -0.97, flash: 0.14 }); part(0.1, [0.34, 0.36, 0.9], dim(ICE, 1.1), { flash: 0.1 }); part(-0.68, [0.16, 0.34, 0.4], dim(ICE, 0.85)); return; }
  part(0, [0.26, 0.4, 1.3], [0.78, 0.9, 0.94], { wiggle: 1, speed: 30 });
}
