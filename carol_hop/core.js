// Pure game rules: level layout and physics. No DOM, no audio.
// Time is measured in beats and distance in blocks, so a jump always lasts the
// same musical length whatever the tempo.

export const BLOCKS_PER_BEAT = 4.2;
export const JUMP_BEATS = 1; // tap on one beat, land on the next
export const JUMP_HEIGHT = 2.2;
export const PAD_BEATS = 2;
export const PAD_HEIGHT = 4;
export const STEP = 1 / 120; // beats
export const HALF = 0.4; // half the player's hitbox width
const SNAP = 0.35; // how far below a roof edge still counts as landing

const V_STEP = BLOCKS_PER_BEAT * STEP;
const GRAVITY = (8 * JUMP_HEIGHT) / JUMP_BEATS ** 2;
const JUMP_V = (4 * JUMP_HEIGHT) / JUMP_BEATS;
const PAD_G = (8 * PAD_HEIGHT) / PAD_BEATS ** 2;
const PAD_V = (4 * PAD_HEIGHT) / PAD_BEATS;

export function buildLevel(beats) {
  const roofs = []; // { x0, x1, h }
  const spikes = []; // { x, y } centre of base; hitbox is smaller than the art
  const pads = []; // { x }
  const lights = []; // { beat, y } where to tap
  const X = (b) => b * BLOCKS_PER_BEAT;
  let h = 0;
  let from = 0;
  const close = (x) => {
    if (h > 0) roofs.push({ x0: from, x1: x, h });
  };
  [...beats].forEach((c, b) => {
    const mid = X(b + 0.5);
    if ('sd12g'.includes(c)) lights.push({ beat: b, y: h });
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
    } else if (c !== '.') throw new Error(`Unknown level character "${c}" at beat ${b}`);
  });
  close(X(beats.length));
  return { roofs, spikes, pads, lights, length: beats.length };
}

export const newPlayer = (beat = 0) => ({ beat, y: 0, vy: 0, g: GRAVITY, grounded: true, dead: false, won: false, jumps: 0, bounced: false });

/** Advance one STEP. `hold` is whether the button is down. Mutates and returns p. */
export function step(p, level, hold) {
  if (p.dead || p.won) return p;
  p.bounced = false;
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
