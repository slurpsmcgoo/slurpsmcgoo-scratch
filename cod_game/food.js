// Food Chain, and Juggernaut. In the first, whoever is codded is dinner: eat it and you grow. Big cod can take more and slap harder, but are slow, easy to hit and
// too wide for the narrow ways; small ones are quick. Whatever somebody has eaten comes out again when they are codded, so the biggest is worth the most.
// In the second one cod is the juggernaut, as big as it gets, and everybody else is on the same side until it is dead. Pure rules; main.js draws them.
import { floorAt } from './dig.js';

export const FULL = 10, KING = 8; // as big as it gets, and how big the juggernaut is
const GONE = 30, HUNGER = 15, REACH = 1.25, MOST = 70; // seconds a piece lies there, and until you are one smaller again
export const newFood = () => ({ bits: [], ids: 0 });
export const newKing = () => ({ id: -1, since: 0 });
/** How big e is drawn and hit: 1 to 2.1. */
export const sizeOf = (mass) => 1 + Math.min(FULL, mass || 0) * 0.11;
const growing = (g, e) => (g.food || g.king) && !e.zombie;
/** How much less things hurt it, how fast it is, and how hard it slaps. */
export const hide = (g, e) => (isKing(g, e) ? 1 + 0.75 * (g.ents.filter((o) => !o.off).length - 1) : growing(g, e) ? 1 + (e.mass || 0) * 0.2 : 1); // the juggernaut by how many there are against it
export const pace = (g, e) => (growing(g, e) ? 1.08 - (e.mass || 0) * 0.033 : 1);
export const heft = (g, e) => (growing(g, e) ? 1 + (e.mass || 0) * 0.07 : 1);
export const isKing = (g, e) => !!g.king && g.king.id === e.id;
/** Is everybody but one on the same side just now? */
export const together = (g, a, b) => !!g.king && g.king.id >= 0 && a !== b && !isKing(g, a) && !isKing(g, b);
export const grow = (e, mass) => { e.mass = Math.max(0, Math.min(FULL, mass)); e.big = sizeOf(e.mass); };
const say = (g, type, what, id, more = {}) => g.events.push({ type, what, id, ...more });
/** Somebody has been codded: what is left of them. */
export function fell(g, e, who) {
  if (g.king) {
    const was = isKing(g, e), by = isKing(g, who);
    if (was) { g.king.id = -1; grow(e, 0); }
    if (who === e) return; // vacant: the next to cod somebody has it
    if (by) { who.hp = Math.min(5, who.hp + 1); who.score++; return; }
    if (was) who.score += 2;
    if (g.king.id < 0) { Object.assign(g.king, { id: who.id, since: g.t }); who.hp = 5; grow(who, KING); say(g, 'king', 'new', who.id, { who: e.id }); }
    return;
  }
  const n = 2 + Math.round((e.mass || 0) * 0.8), s = g.food;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + e.id, r = n > 1 ? 0.5 + (i % 3) * 0.55 : 0, x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r; s.bits.push({ id: ++s.ids, of: e.id, x, z, y: floorAt(g.map, x, z, e.y + 0.5), t: g.t }); }
  while (s.bits.length > MOST) s.bits.shift();
  grow(e, 0);
}
export function runFood(g, dt, win) {
  for (const e of g.ents) if (!e.off && !e.zombie) e.big = sizeOf(e.mass);
  if (g.guest || g.winner) return;
  if (g.king) { const k = g.ents[g.king.id]; if (k && (k.off || k.dead)) { g.king.id = -1; grow(k, 0); } if (k && !k.off && k.score >= g.rules.goal) win(k); for (const e of g.ents) if (!e.off && e.score >= g.rules.goal) return win(e); return; }
  const s = g.food;
  s.bits = s.bits.filter((b) => g.t - b.t < GONE);
  for (const e of g.ents) {
    if (e.off || e.dead) continue;
    if (e.mass > 0 && (e.hunger = (e.hunger ?? HUNGER) - dt * (e.mass > 6 ? 1.6 : 1)) <= 0) { e.hunger = HUNGER; grow(e, e.mass - 1); }
    for (const b of [...s.bits]) if (g.t - b.t > 0.35 && Math.hypot(b.x - e.x, b.z - e.z) < REACH * (0.7 + 0.3 * e.big) && Math.abs(b.y - e.y) < 1.8) {
      s.bits.splice(s.bits.indexOf(b), 1);
      grow(e, (e.mass || 0) + 1);
      e.hunger = HUNGER; e.hp = Math.min(5, e.hp + 0.5); e.score++;
      say(g, 'food', 'eat', e.id, { mass: e.mass });
      if (e.score >= g.rules.goal) return win(e);
    }
  }
}
/** A bot goes for dinner that is near. */
export function foodOrders(g, e) {
  if (!g.food) return null;
  const b = g.food.bits.map((q) => [Math.hypot(q.x - e.x, q.z - e.z), q]).sort((a, c) => a[0] - c[0])[0];
  return b && b[0] < 24 ? [b[1].x, b[1].z, b[1].y] : null;
}
