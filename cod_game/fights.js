// Which weapon beats which, how far apart, and where. Pure, and only ever numbers: nothing about who.
import { WEAPONS } from './sim.js';

/** Where each stretch of distance ends, in metres. The last goes on for ever. */
export const BANDS = [4, 8, 14, 22, Infinity];
export const bandOf = (d) => BANDS.findIndex((far) => d < far);
const WITH = { shot: 0, rail: 1, deep: 1, rocket: 2, lob: 2, shell: 3, both: 3, plate: 4, zap: 5, mini: 6, smg: 7, snipe: 8, saw: 9, musket: 10, codonet: 10, garand: 11, tommy: 12, karbine: 13, mp: 14, bow: 17, shatter: 18 };
/** Who fought: two people, somebody who beat a bot, or somebody who lost to one. */
export const KINDS = ['p', 'b', 'l'];
/** Do these rules say anything about the weapons? */
export const telling = (g) => ['solo', 'teams', 'flag', 'bomb', 'sectors'].includes(g.rules.mode) && !g.range && ['damage', 'speed', 'gravity'].every((k) => g.rules[k] === 1);
/** Note the fights that have just ended. into: 'kind won held band' → how many. person(e): is it one? */
export function fought(into, events, g, person = (e) => !e.bot) {
  if (!telling(g)) return into;
  for (const e of events) {
    if (e.type !== 'cod' || e.by === e.id || e.tank) continue;
    const by = g.ents[e.by], who = g.ents[e.id], won = WITH[e.how];
    if (won === undefined || !by || !who || (g.teams && by.team === who.team) || (!person(by) && !person(who))) continue;
    const kind = person(by) ? (person(who) ? 'p' : 'b') : 'l', key = `${kind} ${won} ${who.w ?? 0} ${bandOf(Math.hypot(by.x - who.x, by.y - who.y, by.z - who.z))}`;
    into.set(key, (into.get(key) ?? 0) + 1);
  }
  return into;
}
/** 'p 3 0 1' → ['p', 3, 0, 1], or null if it makes no sense. */
export function readKey(key) {
  const [kind, ...n] = String(key).split(' '), [won, held, band] = n.map(Number);
  const ok = (v, most) => Number.isInteger(v) && v >= 0 && v < most;
  return KINDS.includes(kind) && n.length === 3 && ok(won, WEAPONS.length) && ok(held, WEAPONS.length) && ok(band, BANDS.length) ? [kind, won, held, band] : null;
}
/** Fights won and lost with each weapon in each stretch: [weapon][band] = [won, lost]. bots: people against bots, from the people's side.
 *  rows: [{ kind, won, held, band, n }]. Two of the same weapon say nothing about it, so between people those are left out. */
export function tableOf(rows, bots = false) {
  const t = WEAPONS.map(() => BANDS.map(() => [0, 0]));
  for (const { kind, won, held, band, n } of rows) {
    if (!bots && kind === 'p' && won !== held) { t[won][band][0] += n; t[held][band][1] += n; }
    if (bots && kind === 'b') t[won][band][0] += n;
    if (bots && kind === 'l') t[held][band][1] += n;
  }
  return t;
}
