// Pure game rules: level layout and physics. No DOM, no audio.
// Time is measured in beats and distance in blocks, so a jump always lasts the
// same musical length whatever the tempo.

export const BLOCKS_PER_BEAT = 4.2;
export const JUMP_BEATS = 1; // tap on one beat, land on the next
export const JUMP_HEIGHT = 2.2;
export const PAD_BEATS = 2;
export const PAD_HEIGHT = 4;
export const STEP = 1 / 120; // beats
export const TAPS = 'sd12gao'; // level characters you tap for
export const TALL = 0.85; // the player's height
export const ARCHER_H = 0.9;
const LEAD = 1.6; // beats the archer keeps ahead of the player
export const HALF = 0.4; // half the player's hitbox width
const SNAP = 0.35; // how far below a roof edge still counts as landing

const V_STEP = BLOCKS_PER_BEAT * STEP;
const GRAVITY = (8 * JUMP_HEIGHT) / JUMP_BEATS ** 2;
const JUMP_V = (4 * JUMP_HEIGHT) / JUMP_BEATS;
const PAD_G = (8 * PAD_HEIGHT) / PAD_BEATS ** 2;
const PAD_V = (4 * PAD_HEIGHT) / PAD_BEATS;

const X = (b) => b * BLOCKS_PER_BEAT;

/** Where an archer stands. He backs away while shooting, then makes a stand
 *  where a jump tapped on beat `tap` comes down on his head. */
export const archerX = (a, beat) => X(Math.min(a.tap + 0.88, Math.max(a.from, beat) + LEAD));
/** An arrow leaves the bow on its beat and reaches the player half a beat later. */
export const arrowX = (a, beat) => {
  const start = X(a.beat + LEAD) - 0.5;
  return start - (start - X(a.beat + 0.5)) * 2 * (beat - a.beat);
};

export function buildLevel(beats) {
  const roofs = []; // { x0, x1, h }
  const spikes = []; // { x, y } centre of base; hitbox is smaller than the art
  const pads = []; // { x }
  const beams = []; // { x0, x1, y } y is the lowest point
  const arrows = []; // { beat, y, high }
  const archers = []; // { from, tap }
  let shots = null; // beat of the current archer's first arrow
  const lights = []; // { beat, y } where to tap
  let h = 0;
  let from = 0;
  const close = (x) => {
    if (h > 0) roofs.push({ x0: from, x1: x, h });
  };
  [...beats].forEach((c, b) => {
    const mid = X(b + 0.5);
    if (TAPS.includes(c)) lights.push({ beat: b, y: h });
    if (c === 's') spikes.push({ x: mid, y: h });
    else if (c === 'd') spikes.push({ x: mid - 0.38, y: h }, { x: mid + 0.38, y: h });
    else if (c === '1' || c === '2') {
      close(mid);
      h = Number(c);
      from = mid;
    } else if (c === '0') {
      close(X(b - Math.sqrt((2 * h) / GRAVITY)) - HALF); // so the fall ends on the beat
      h = 0;
    } else if (c === 'g') {
      close(X(b + 0.2));
      from = X(b + 0.75);
    } else if (c === 'b') {
      pads.push({ x: X(b) });
      for (let i = -1; i <= 1; i++) spikes.push({ x: X(b + 1) + i * 0.76, y: 0 });
    } else if (c === 'u') {
      beams.push({ x0: X(b + 0.15), x1: X(b + 0.85), y: h + 1.5 });
    } else if (c === 'a' || c === 'h') {
      if (h) throw new Error(`Archers need open ground, beat ${b}`);
      shots ??= b;
      arrows.push({ beat: b, y: c === 'a' ? 0.4 : 2.35, high: c === 'h' });
    } else if (c === 'o') {
      archers.push({ from: (shots ?? b) - 1, tap: b });
      shots = null;
    } else if (c !== '.') throw new Error(`Unknown level character "${c}" at beat ${b}`);
  });
  close(X(beats.length));
  if (shots !== null) throw new Error('Arrows with no archer (o) after them');
  return { roofs, spikes, pads, beams, arrows, archers, lights, length: beats.length };
}

export const newPlayer = (beat = 0) => ({ beat, y: 0, vy: 0, g: GRAVITY, grounded: true, dead: false, won: false, jumps: 0, bounced: false, stomped: false, down: {} });

/** Advance one STEP. `hold` is whether the button is down. Mutates and returns p. */
export function step(p, level, hold) {
  if (p.dead || p.won) return p;
  p.bounced = p.stomped = false;
  if (p.grounded && hold) {
    p.vy = JUMP_V;
    p.g = GRAVITY;
    p.grounded = false;
    p.jumps++;
  }
  p.beat += STEP;
  const x = p.beat * BLOCKS_PER_BEAT;
  if (!p.grounded) {
    p.y += p.vy * STEP - 0.5 * p.g * STEP * STEP;
    p.vy -= p.g * STEP;
  }
  let floor = 0;
  for (const r of level.roofs) if (x + HALF > r.x0 && x - HALF < r.x1 && r.h > floor) floor = r.h;
  if (p.y < floor - SNAP) p.dead = true; // ran into a wall
  else if (p.y <= floor && p.vy <= 0) {
    p.y = floor;
    p.vy = 0;
    p.grounded = true;
  } else if (p.grounded && p.y > floor) {
    p.grounded = false; // walked off an edge
    p.g = GRAVITY;
  }
  for (const s of level.spikes) if (Math.abs(s.x - x) < HALF + 0.22 && p.y < s.y + 0.65 && p.y > s.y - 0.9) p.dead = true;
  for (const b of level.beams) if (x + HALF > b.x0 && x - HALF < b.x1 && p.y + TALL > b.y) p.dead = true;
  for (const a of level.arrows) if (p.beat >= a.beat && p.beat < a.beat + 1 && Math.abs(arrowX(a, p.beat) - x) < HALF + 0.3 && p.y < a.y + 0.12 && p.y + TALL > a.y - 0.12) p.dead = true;
  level.archers.forEach((a, i) => {
    if (p.dead || p.down[i] !== undefined || p.y > ARCHER_H || Math.abs(archerX(a, p.beat) - x) >= HALF + 0.38) return;
    if (p.vy >= 0 || p.y < ARCHER_H - 0.45) { p.dead = true; return; } // met him from the front
    p.down[i] = p.beat;
    p.stomped = true;
    p.y = ARCHER_H;
    p.g = GRAVITY;
    const left = a.tap + 2 - p.beat; // spring off so the landing is on the beat
    p.vy = (0.5 * GRAVITY * left * left - ARCHER_H) / left;
  });
  for (const d of level.pads)
    // Low jumpers count too, so tapping on a bell's beat is never punished.
    if (!p.dead && p.y < 1.3 && x >= d.x && x - V_STEP < d.x) {
      p.y = 0;
      p.vy = PAD_V;
      p.g = PAD_G;
      p.grounded = false;
      p.bounced = true;
    }
  if (!p.dead && p.beat >= level.length) p.won = true;
  return p;
}
