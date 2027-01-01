// What a slap is done with. Each is another way to fight, not a better one: what it wins in reach or weight it loses in time. Won by slapping, worn like a hat
// (`blade` in a skin). In ranked matches it only looks and sounds different. Two swung at each other at once meet, and stop each other (`slap` in sim.js). Pure: the numbers here, and the drawing at the end.
/** reach: metres. every: seconds between. hurt: of five. back: fatal from behind? push: how far it throws them. lunge: how far it takes you. cuts: does it cut
 *  clean, as a plate does? guard: how long its own swing stops another's, if longer than WIND. once: breaks on the first one it hits. at: how many slaps win it. */
export const BLADES = [
  { name: 'Wet fish', says: 'What everybody has. Two slaps, or one from behind', reach: 2.4, every: 0.55, hurt: 3, back: true, push: 0.7, lunge: 4, at: 0 },
  { name: 'Codtana', says: 'Reaches further, swings slower, cuts clean', reach: 3.2, every: 0.9, hurt: 3.5, back: true, push: 0.25, lunge: 6, cuts: true, at: 10 },
  { name: 'Codgel', says: 'Throws them back a long way. Weak, but good near an edge', reach: 2.4, every: 0.85, hurt: 2, push: 2.3, lunge: 3, at: 20 },
  { name: 'Nunchucod', says: 'Quick and light: three hits, and no harm in a miss', reach: 2.1, every: 0.27, hurt: 1.7, push: 0.2, lunge: 2.4, at: 35 },
  { name: 'Frozen fillet', says: 'One blow that nearly always does it. Then it is in pieces, until you are back', reach: 2.3, every: 1.05, hurt: 4.6, back: true, push: 1.1, lunge: 4, once: true, at: 55 },
  { name: 'Codkri', says: 'Short, bent and quick. Two cuts, if you can get that close', reach: 2, every: 0.42, hurt: 2.6, back: true, push: 0.15, lunge: 5.5, cuts: true, at: 75 },
  { name: 'Codsaber', says: 'A blade of hot light. The best there is at blocking, bullets too while you swing it. Slow to come round again', reach: 2.8, every: 0.95, hurt: 3, push: 0.3, lunge: 4, cuts: true, guard: 0.28, at: 100 },
];
// What a blade can be dressed in: a skin like a cod's, and how much it glows. Looks only. at: how many slaps win it. Lists only grow at the end.
const dye = (name, at, body, belly, marks, fins, pattern, glow = 0) => ({ name, at, glow, skin: { body, belly, marks, fins, eyes: '#ffffff', pattern, build: 0, gear: 0 } });
export const EDGES = [{ name: 'As it came', at: 0 },
  dye('Kelp', 3, '#3f6b3a', '#9dbb6a', '#24401f', '#2f5229', 3), dye('Damascod', 8, '#8b97a6', '#dfe7ef', '#3d4653', '#697585', 10), dye('Coral', 15, '#ff7d6b', '#ffe0d6', '#ffffff', '#ff5a48', 5), dye('Jade', 25, '#1f9d6d', '#b8f2d4', '#0c5c3e', '#157a54', 7),
  dye('Tiger', 40, '#f08a24', '#ffe2b0', '#1d130c', '#b8621a', 2), dye('Midnight', 60, '#141a33', '#26305c', '#6f86ff', '#0d1124', 24, 0.06), dye('Bone', 80, '#e8e0cc', '#fffaf0', '#4a4034', '#b9ae97', 13), dye('Toxic', 110, '#1e2a16', '#33451f', '#8dff3a', '#5ad42a', 14, 0.12),
  dye('Molten', 150, '#2a100a', '#5a1a0c', '#ff8a1f', '#ff4a10', 18, 0.14), dye('Gold', 220, '#f2b92a', '#ffe9a0', '#c48a10', '#ffcf3a', 7, 0.14), dye('Deep space', 350, '#1a0f4a', '#3a1f8a', '#ff7ad9', '#7adfff', 21, 0.16),
  dye('Bullseye', 500, '#f4f4f0', '#ffffff', '#e2322d', '#e2322d', 25), dye('Phantom', 700, '#9fd8ff', '#e8f8ff', '#5a7aff', '#7ab8ff', 19, 0.14), dye('Dragon', 1000, '#5a0f1a', '#a8201c', '#ffc23c', '#d4581a', 20, 0.16)];
/** From the start of a swing until it lands on somebody who can see it coming. If they swing at you within that time, the two blades meet and nobody is hurt. */
export const WIND = 0.12;
const OFTEN = [0, 0, 1, 5, 2, 0, 3, 4, 6, 0]; // what bots bring
/** Which one e is seen and heard to have, which is its own everywhere but where it would give somebody away. */
export const lookOf = (g, e) => (g.song || g.crowd || e.zombie || e.broken ? 0 : e.bot ? OFTEN[e.id % OFTEN.length] : BLADES[e.skin?.blade] ? e.skin.blade : 0);
/** Which one it fights like. In ranked matches and with the Six they are all a wet fish, whatever they look like. */
export const bladeOf = (g, e) => (g.rules.few || g.ops ? 0 : lookOf(g, e));

const dim = (c, k) => c.map((v) => v * k), STEEL = [0.8, 0.86, 0.92], GRIP = [0.16, 0.14, 0.2], GOLD = [0.9, 0.72, 0.3], ICE = [0.66, 0.84, 0.95];
/** Draw number n with its middle at x, y, z, turned yaw, pitch, k times as big. put: how things are drawn (gl.js). time: for what swings. */
export function drawBlade(put, list, n, [x, y, z], [yaw, pitch, roll], k = 1, time = 0, more = {}) {
  const { coat, ...rest } = more; more = rest;
  if (coat) { const plainly = put; put = (l, p, r, s, c, o = {}) => (o.grip ? plainly(l, p, r, s, c, o) : plainly(l, p, r, s, o.beam ? c : coat.hue, { ...o, skin: coat.skin, plain: 0, flash: Math.max(coat.glow, o.flash || 0) })); }
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], at = (d, up = 0) => [x + f[0] * d * k, y + (f[1] * d + up) * k, z + f[2] * d * k], part = (d, size, c, extra = {}, up = 0) => put(list, at(d, up), [yaw, pitch, roll], size.map((v) => v * k), c, { ...more, ...extra });
  if (n === 1) { part(0.35, [0.07, 0.3, 1.9], STEEL, { flash: 0.12 }); part(0.5, [0.1, 0.09, 1.5], dim(STEEL, 0.7), {}, -0.07); part(-0.62, [0.34, 0.34, 0.12], GOLD, { plain: 0.9, grip: 1 }); part(-0.95, [0.15, 0.2, 0.62], GRIP, { plain: 0.9, grip: 1 }); for (const d of [-0.8, -0.95, -1.1]) part(d, [0.17, 0.22, 0.05], [0.75, 0.2, 0.2], { plain: 1 }); return; }
  if (n === 2) { part(0.35, [0.5, 0.56, 1.15], [0.52, 0.4, 0.26]); part(-0.5, [0.2, 0.24, 1], [0.44, 0.32, 0.2], { plain: 0.9, grip: 1 }); for (let i = 0; i < 5; i++) { const a = i * 1.26; put(list, [x + f[0] * (0.25 + (i % 2) * 0.35) * k + Math.cos(yaw) * Math.cos(a) * 0.27 * k, y + (f[1] * 0.3 + Math.sin(a) * 0.29) * k, z + f[2] * (0.25 + (i % 2) * 0.35) * k - Math.sin(yaw) * Math.cos(a) * 0.27 * k], [yaw + Math.cos(a), Math.sin(a), 0], [0.12 * k, 0.12 * k, 0.2 * k], [0.35, 0.25, 0.16], { plain: 1, ...more }); } return; }
  if (n === 3) { const w = Math.sin(time * 24) * 0.9, q = [-Math.sin(yaw + w) * 0.5, 0.15 * Math.cos(time * 24), -Math.cos(yaw + w) * 0.5], end = at(0.12); part(-0.3, [0.2, 0.26, 0.74], [0.85, 0.45, 0.3]); part(0.1, [0.05, 0.05, 0.3], STEEL, { plain: 1 }); put(list, end.map((v, i) => v + q[i] * k * (i === 1 ? 1 : 1)), [yaw + w, 0.1, roll], [0.2 * k, 0.26 * k, 0.74 * k], [0.85, 0.45, 0.3], { wiggle: 0.3, ...more }); return; }
  if (n === 4) { part(0.1, [0.5, 0.3, 1.25], ICE, { plain: -0.97, flash: 0.14 }); part(0.1, [0.34, 0.36, 0.9], dim(ICE, 1.1), { flash: 0.1 }); part(-0.68, [0.16, 0.34, 0.4], dim(ICE, 0.85)); return; }
  if (n === 5) { // a grip, and a blade that bends down and forward, widest past the bend
    part(-0.55, [0.15, 0.2, 0.5], GRIP, { plain: 0.9, grip: 1 }); part(-0.3, [0.24, 0.26, 0.09], GOLD, { plain: 0.9, grip: 1 });
    part(-0.02, [0.07, 0.26, 0.62], STEEL, { flash: 0.12 }, 0.02);
    for (const [d, drop, tilt, tall, long] of [[0.32, -0.05, 0.35, 0.34, 0.6], [0.62, -0.2, 0.6, 0.3, 0.55]]) put(list, at(d, drop), [yaw, pitch - tilt, roll], [0.07, tall, long].map((v) => v * k), STEEL, { flash: 0.12, ...more });
    return;
  }
  if (n === 6) { // a fat little hilt, and a long thin cod of light with a white one inside it
    const glow = coat?.beam ?? [0.25, 0.95, 1], hot = 0.3 + 0.04 * Math.sin(time * 40);
    part(-0.66, [0.17, 0.2, 0.62], [0.62, 0.66, 0.72], { plain: 0.9, grip: 1 }); for (const d of [-0.84, -0.7, -0.56]) part(d, [0.2, 0.23, 0.05], GRIP, { plain: 1, grip: 1 });
    if (coat) put(list, at(-0.66), [yaw, pitch, roll], [0.19, 0.22, 0.34].map((v) => v * k), coat.hue, more);
    const beam = (size, c, flash) => put(list, at(0.42), [yaw, pitch, roll], size.map((v) => v * k), c, { plain: 1, flash, grip: 1, ...more });
    beam([0.06, 0.07, 1.62], [1, 1, 1], 1); beam([0.13, 0.15, 1.72], glow, hot);
    return;
  }
  part(0, [0.26, 0.4, 1.3], [0.78, 0.9, 0.94], { wiggle: 1, speed: 30 });
}
