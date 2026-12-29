// What a bot does, as numbers: when it takes cover, how it moves in a fight, how it goes round people. How well it aims, sees and
// reacts isn't here (LEVELS in sim.js): that is how hard a bot is, and this is what it is like. `npm run evolve` looks for better ones.
import { STYLES } from './styles.js';

/** name: [as bots have always done it, least, most, what it means]. */
export const HABITS = {
  window: [0.85, 0, 1, 'chance of taking a window when it has a sniper rifle'],
  peek: [0.2, 0, 0.6, 'and without one'],
  crowd: [0.3, 0.1, 0.8, 'cod about, for each metre of the arena’s size, before windows are worth it'],
  post: [34, 8, 60, 'seconds it stays at a window at most'],
  quiet: [5, 1.5, 15, 'seconds with nobody in view before it tries another'],
  shown: [1.4, 0.4, 5, 'seconds of being looked at before it steps back from the window'],
  back: [1.3, 0.4, 4, 'and for how long'],
  flank: [0.6, 0, 1, 'chance of being one that goes round people, not straight at them'],
  round: [20, 8, 40, 'metres within which it fights whoever it sees instead of going round'],
  trip: [9, 3, 20, 'seconds it keeps going round'],
  sly: [5, 1, 14, 'how long a detour is worth it to stay out of sight'],
  duck: [0.5, 0.1, 1.1, 'seconds of reloading left that are worth hiding for'],
  dash: [6, 2, 14, 'metres it will go to hide'],
  hurt: [2, 0.5, 4, 'health at which it goes for a golden cod'],
  hunt: [0, 0, 1, 'chance of going after somebody it has lost sight of, for bots that wouldn’t'],
  far: [12, 5, 26, 'metres from which it closes in on somebody'],
  close: [6, 1.5, 14, 'metres at which it backs off'],
  push: [0.8, 0.2, 1, 'how fast it closes in'],
  give: [0.8, 0, 1, 'how fast it backs off'],
  ideal: [1, 0.5, 1.7, 'for the better bots: times the distance each weapon is best at'],
  weave: [0.75, 0.2, 1, 'how much it goes from side to side in a fight'],
  flip: [0.35, 0.1, 1.2, 'seconds before it changes side, at least'],
  flips: [1.4, 0.1, 3, 'and up to how many more'],
  hop: [0.004, 0, 0.03, 'chance of a jump, each step of a fight'],
  fetch: [12, 3, 30, 'metres it goes out of its way for a weapon'],
  gang: [0, 0, 14, 'metres nearer that somebody seems when a team mate is on them already'],
  weak: [0, 0, 14, 'metres nearer that somebody badly hurt seems'],
  guard: [0.33, 0, 0.8, 'capture the cod: share of the team that stays home'],
  chase: [18, 4, 45, 'capture the cod: metres from which everybody goes after a stolen one'],
  rush: [0.65, 0.2, 1.4, 'search and destroy: how near the attackers must be, for the arena’s size, before all go to that site'],
  spread: [4, 1.5, 9, 'search and destroy: metres it keeps from the site or the bomb'],
};
export const PLAIN = Object.freeze(Object.fromEntries(Object.entries(HABITS).map(([k, [v]]) => [k, v])));
/** A full set from the numbers that differ, whatever else is in there. */
export const habitsOf = (some = {}) => Object.freeze(Object.fromEntries(Object.entries(HABITS).map(([k, [v, lo, hi]]) => [k, Number.isFinite(some[k]) ? Math.max(lo, Math.min(hi, some[k])) : v])));
const STYLED = STYLES.map((s) => habitsOf(s.habits));
/** The habits of the bot in a seat. Two seats in a row are alike, since they go to different teams. */
export const styled = (seat) => STYLED[(seat >> 1) % STYLED.length] ?? PLAIN;
