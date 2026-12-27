// Pure game rules: level layout and physics. No DOM, no audio.
// Time is measured in beats and distance in blocks, so a jump always lasts the
// same musical length whatever the tempo.

export const BLOCKS_PER_BEAT = 4.2;
export const JUMP_BEATS = 1; // tap on one beat, land on the next
export const JUMP_HEIGHT = 2.2;
export const PAD_BEATS = 2;
export const PAD_HEIGHT = 4;
export const STEP = 1 / 120; // beats
export const TAPS = 'sd12gaow'; // level characters you tap for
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

// Gravity wells. The rocket's thrust, and so its launch speed v, never changes.
// Time aloft is 2v/g and height is v²/2g, so both scale as 1/g: halving gravity
// doubles the hop in length and height. Allowing only gravities that make a hop
// 1/2, 1 or 2 beats long keeps every landing on the beat.
export const hopHeight = (hop) => JUMP_HEIGHT * hop;
/** Hop length in beats for a jump tapped on `beat`. A well begins half a beat
 *  before its first beat, so an early tap still gets the new gravity. */
export const hopAt = (level, beat) => level.wells.findLast((w) => w.at - 0.5 <= beat)?.hop ?? 1;
const COMET_SPEED = 3; // blocks per beat, towards the player

/** Where an archer stands. He backs away while shooting, then makes a stand
 *  where a jump tapped on beat `tap` comes down on his head. */
export const archerX = (a, beat) => X(Math.min(a.tap + 0.88, Math.max(a.from, beat) + LEAD));
/** An arrow leaves the bow on its beat and reaches the player half a beat later. */
export const arrowX = (a, beat) => {
  if (a.meet) return X(a.meet) + COMET_SPEED * (a.meet - beat);
  const start = X(a.beat + LEAD) - 0.5;
  return start - (start - X(a.beat + 0.5)) * 2 * (beat - a.beat);
};

/** wells: [{ at, len, hop }]. isHigh(beat): does the melody sing high there? */
export function buildLevel(beats, { wells = [], isHigh = () => false } = {}) {
  const roofs = []; // { x0, x1, h }
  const spikes = []; // { x, y, w, t, size, hop } centre of base, hitbox half-width and top, scale of the art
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
    const hop = hopAt({ wells }, b);
    const spike = (x, y, small) => spikes.push(small ? { x, y, w: -0.05, t: 0.22, size: 0.5, hop } : { x, y, w: 0.22, t: 0.65, size: 1, hop });
    if (hop !== 1 && !'.sucdw'.includes(c)) throw new Error(`"${c}" needs normal gravity, beat ${b}`);
    if (TAPS.includes(c) || (c === 'c' && !isHigh(b))) lights.push({ beat: b, y: h, hop });
    if (c === 's' && hop === 2) for (let i = -3; i <= 3; i++) spike(X(b + 1) + i * 0.8, h);
    else if (c === 's') spike(X(b + hop / 2), h, hop < 1);
    else if (c === 'w') {
      if (hop >= 1) throw new Error(`Shockwaves need heavy gravity, beat ${b}`);
      spike(X(b + hop / 2), h, true);
      spikes.at(-1).shock = true;
    }
    else if (c === 'd') {
      if (hop !== 1) throw new Error(`"d" needs normal gravity, beat ${b}`);
      spike(mid - 0.38, h);
      spike(mid + 0.38, h);
    } else if (c === 'c') {
      if (hop < 1) throw new Error(`Comets need light or normal gravity, beat ${b}`);
      const high = isHigh(b);
      arrows.push({ beat: b, meet: b + hop / 2, y: high ? hopHeight(hop) + 0.15 : 0.4, high });
    }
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
      for (let i = -1; i <= 1; i++) spike(X(b + 1) + i * 0.76, 0);
    } else if (c === 'u') {
      beams.push({ x0: X(b + 0.2), x1: X(b + 0.85), y: h + 1.5, top: wells.length ? h + 3.1 : Infinity });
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
  return { wells, roofs, spikes, pads, beams, arrows, archers, lights, length: beats.length };
}

/** Nothing can kill the player before beat `safe`, so checkpoints get a run-up. */
export const newPlayer = (beat = 0, safe = 0) => ({ safe, beat, y: 0, vy: 0, g: GRAVITY, grounded: true, dead: false, won: false, jumps: 0, bounced: false, stomped: false, down: {} });

/** A perfect player: returns hold(p), to be asked before every step. */
export function makeBot(level) {
  let next = 0;
  let jumps = 0;
  return (p) => {
    if (p.jumps > jumps) next++; // that tap was used
    jumps = p.jumps;
    return !!level.lights[next] && p.beat >= level.lights[next].beat - STEP / 2;
  };
}

/** Advance one STEP. `hold` is whether the button is down. Mutates and returns p. */
export function step(p, level, hold) {
  if (p.dead || p.won) return p;
  p.bounced = p.stomped = false;
  if (p.grounded && hold) {
    p.vy = JUMP_V;
    p.g = GRAVITY / hopAt(level, p.beat); // fixed at take-off, so crossing a border mid-hop is safe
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
  else if (p.y <= floor + 1e-6 && p.vy <= 0) { // the margin absorbs rounding, so runs of hops never drift late
    p.y = floor;
    p.vy = 0;
    p.grounded = true;
  } else if (p.grounded && p.y > floor) {
    p.grounded = false; // walked off an edge
    p.g = GRAVITY;
  }
  for (const s of level.spikes) if (Math.abs(s.x - x) < HALF + s.w && p.y < s.y + s.t && p.y > s.y - 0.9) p.dead = true;
  for (const b of level.beams) if (x + HALF > b.x0 && x - HALF < b.x1 && p.y + TALL > b.y && p.y < b.top) p.dead = true;
  for (const a of level.arrows) if (p.beat >= (a.meet ?? a.beat + 0.5) - 0.5 && p.beat < (a.meet ?? a.beat + 0.5) + 0.5 && Math.abs(arrowX(a, p.beat) - x) < HALF + 0.3 && p.y < a.y + 0.12 && p.y + TALL > a.y - 0.12) p.dead = true;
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
  if (p.beat < p.safe) p.dead = false;
  if (!p.dead && p.beat >= level.length) p.won = true;
  return p;
}
