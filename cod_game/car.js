// How a codvee drives in a rally: two axles, each with tyres that grip less the more they slide, and weight that moves to the front when it brakes and to the
// back when it pulls away. So it turns in on the brakes, steps out on the throttle, and can be held sideways with the wheel turned the other way. Pure: the
// driver's device runs it, as with any vehicle. x ahead, y to the left and turning left are positive here.
import { floorAt } from './dig.js';
import { groundAt } from './maps.js';

/** What it runs on. grip: how hard tyres can push, against its weight. bite: how soon they do: on loose ground a tyre has to slide further for it.
 *  drag: what the ground takes, in metres a second each second. */
export const SURFACES = { tarmac: { grip: 1.28, bite: 9.5, drag: 0.25 }, gravel: { grip: 0.96, bite: 5.6, drag: 0.5 }, mud: { grip: 0.72, bite: 4, drag: 1.5 }, grass: { grip: 0.66, bite: 4.2, drag: 2.6 } };
const WEIGHT = 11.5; // gravity, for the tyres and in the air. A little more than ours: the corners are tighter than real ones
const FRONT = 1.32, REAR = 1.4, TALL = 0.5, SPIN = 2.1; // its axles from the middle, how high its weight is, and how hard it is to turn (radius of gyration squared)
const PUSH = 9.6, POWER = 142, TOP = 27, BRAKE = 14.5, DRAG = 0.0052; // most it can pull away with, and what the engine has at speed
const LOCK = 0.62, QUICK = 5.5, K = { self: 0.7, rear: 0.72, hold: 0.76, catch: 2.2 }; // how far the wheels turn, and how fast. K: how much of a slide the wheel follows by itself, the share of the power at the back, how much of its grip that costs there, and how willingly a big slide comes back. Found by trying all of them against how far it should slide (car.test.js)
export const NITRO = 6.5, BURN = 0.42, SLIDES = 0.16; // what the boost adds, how much of a full one it uses a second, and how much a second sideways is worth
const shape = (slip, bite) => Math.sin(1.45 * Math.atan(bite * slip)); // up to a peak, and then less: that is what lets go
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** At rest. */
export const parked = () => ({ v: 0, u: 0, spin: 0, steer: 0, vy: 0, air: 0, pull: 0, slip: 0, burn: false });
/** One step. c: { steer: 1 left to -1 right, gas: 1 to -1, hand: the handbrake, nitro }. what: its surface, from SURFACES. more: how much better its engine is just now. lost: nobody has it in hand. */
export function drift(t, c, what, dt, { more = 1, lost = false, slope = [0, 0] } = {}) {
  const n = 4, h = dt / n, { grip, bite, drag } = what;
  for (let i = 0; i < n; i++) {
    const v = t.v, u = t.u, fast = Math.hypot(v, u), slide = fast > 2 ? Math.atan2(u, Math.abs(v)) : 0;
    // The wheel. Less lock at speed, and it follows a slide by itself a little, as a wheel does when you let it.
    const most = Math.min(LOCK, 0.16 + 3.6 / Math.max(1, fast)), want = lost ? 0 : clamp(c.steer * most + (v > 3 ? slide * K.self : 0), -0.85, 0.85);
    t.steer += clamp(want - t.steer, -QUICK * h, QUICK * h);
    if (t.air > 0) { t.v -= DRAG * v * fast * h; continue; } // nothing to push against
    const gas = lost ? 0 : c.gas, boost = !lost && c.nitro && gas > 0 && t.boost > 0;
    t.burn = boost;
    let pull = 0, stop = 0;
    if (gas > 0 && v > -0.5) pull = Math.min(PUSH, POWER / Math.max(1, v)) * gas * more * (v < TOP * more ? 1 : 0) + (boost ? NITRO : 0);
    else if (gas < 0 && v > 0.8) stop = BRAKE * -gas; else if (gas < 0) pull = v > -6 ? 5 * gas : 0; else if (gas > 0) stop = -BRAKE * gas;
    const shift = (TALL / (FRONT + REAR)) * t.pull, loadF = clamp(WEIGHT * (REAR / (FRONT + REAR)) - shift, 1.5, WEIGHT), loadR = clamp(WEIGHT * (FRONT / (FRONT + REAR)) + shift, 1.5, WEIGHT);
    const goes = Math.max(Math.abs(v), 1.5), way = v < 0 ? -1 : 1, aF = Math.atan2(u + t.spin * FRONT, goes) - t.steer * way, aR = Math.atan2(u - t.spin * REAR, goes);
    let xF = pull * (1 - K.rear) - Math.sign(v) * stop * 0.6, xR = pull * K.rear - Math.sign(v) * stop * 0.4;
    const mF = grip * loadF, mR = grip * loadR, hand = !lost && c.hand && fast > 1;
    xF = clamp(xF, -mF, mF); xR = hand ? -Math.sign(v) * mR * 0.55 : clamp(xR, -mR, mR);
    // What a tyre has left to hold it sideways once it has pulled or braked.
    const yF = -mF * shape(aF, bite) * Math.sqrt(Math.max(0.08, 1 - (xF / mF) ** 2 * 0.8)), yR = -mR * shape(aR, bite) * (hand ? 0.38 : Math.sqrt(Math.max(0.12, 1 - (xR / mR) ** 2 * K.hold))) * (lost ? 0.45 : 1);
    const cs = Math.cos(t.steer), sn = Math.sin(t.steer);
    const ax = xF * cs - yF * sn * way + xR - (fast > 0.3 ? (drag * v) / fast : 0) - DRAG * v * fast - WEIGHT * slope[0], ay = yF * cs + xF * sn + yR - WEIGHT * slope[1] * 0.6;
    t.pull += (clamp(ax, -12, 12) - t.pull) * Math.min(1, h * 9); // it takes a moment to lean
    t.v += (ax + t.spin * u) * h;
    t.u += (ay - t.spin * v) * h;
    t.spin += ((yF * cs * FRONT - yR * REAR) / SPIN - t.spin * 0.55 + (Math.abs(slide) > 0.45 ? (slide - Math.sign(slide) * 0.45) * K.catch * Math.min(1, fast / 10) : 0)) * h; // and far enough round, it comes back more willingly than a real one would
    if (fast < 3) { const k = Math.min(1, h * (3 - fast) * 5); t.u -= t.u * k; t.spin += ((t.v * Math.tan(t.steer)) / (FRONT + REAR) - t.spin) * k; } // at walking pace tyres don't slide
    if (!gas && fast < 0.4) t.v *= 1 - Math.min(1, h * 6);
    t.hull += t.spin * h;
  }
  t.slip = Math.hypot(t.v, t.u) > 4 ? Math.atan2(t.u, Math.abs(t.v)) : 0;
  const sideways = Math.abs(t.slip) > 0.2 && Math.abs(t.slip) < 1.3 && t.air <= 0 && Math.hypot(t.v, t.u) > 8;
  t.boost = clamp((t.boost ?? 0) + (t.burn ? -BURN : sideways && !lost ? SLIDES * Math.min(1.6, Math.abs(t.slip) * 2.2) : 0) * dt, 0, 1);
  t.hull = Math.atan2(Math.sin(t.hull), Math.cos(t.hull));
}
/** Over the ground, or off it: a hump throws it if it is going fast enough. */
export function ground(map, t, dt) {
  const s = Math.sin(t.hull), c = Math.cos(t.hull), at = (r, a) => floorAt(map, t.x + c * r - s * a, t.z - s * r - c * a, t.y + 0.8), f = at(0, 1.35), b = at(0, -1.35), floor = Math.max((f + b) / 2, groundAt(map, t.x, t.z));
  const rise = (floor - t.y) / dt;
  t.vy -= WEIGHT * dt;
  if (rise >= t.vy - 0.4 || t.y <= floor + 0.02) { if (t.air > 0.25) t.thud = Math.min(1, -Math.min(0, t.vy) / 9); t.y = floor; t.vy = clamp(rise, -9, 9); t.air = 0; } else { t.y += t.vy * dt; t.air += dt; if (t.y < floor) { t.thud = Math.min(1, -Math.min(0, t.vy) / 9); t.y = floor; t.vy = 0; t.air = 0; } }
  return [(f - b) / 2.7, (at(-0.9, 0) - at(0.9, 0)) / 1.8];
}
/** Somewhere on it, as the world has it: its speed along x and z. */
export const moving = (t) => { const s = Math.sin(t.hull), c = Math.cos(t.hull); return [-s * (t.v ?? 0) - c * (t.u ?? 0), -c * (t.v ?? 0) + s * (t.u ?? 0)]; };
