// Silly stuff: switches for a match, in any mode, as many at once as anybody likes. Pure. They travel as one number, a bit each, in this
// order, so new ones go at the end. looks: only how it looks or sounds, so that what you do still counts for records.
export const SILLY = [
  { id: 'eyes', name: 'Big eyes', looks: 1 }, { id: 'flat', name: 'Flat as paper', looks: 1 }, { id: 'long', name: 'Long cod', looks: 1 }, { id: 'belly', name: 'Belly up', looks: 1 },
  { id: 'guns', name: 'Huge guns', looks: 1 }, { id: 'hats', name: 'A hat for everybody', looks: 1 }, { id: 'confetti', name: 'Confetti', looks: 1 }, { id: 'squeak', name: 'Squeaky sounds', looks: 1 }, { id: 'film', name: 'Old film', looks: 1 },
  { id: 'tiny', name: 'Tiny cod' }, { id: 'giant', name: 'Giant cod' }, { id: 'feast', name: 'Grow with every kill' }, { id: 'ice', name: 'Ice everywhere' }, { id: 'hop', name: 'Can’t stop hopping' },
  { id: 'bang', name: 'Cod go off with a bang' }, { id: 'shove', name: 'Hits send you flying' }, { id: 'leech', name: 'Hits heal whoever lands them' },
];
const BIT = Object.fromEntries(SILLY.map((s, i) => [s.id, 1 << i])), LOOKS = SILLY.reduce((t, s, i) => t | (s.looks ? 1 << i : 0), 0);
/** Is this one on? */
export const silly = (rules, id) => (rules.silly & BIT[id]) !== 0;
/** Several as one number. */
export const sillies = (...ids) => ids.reduce((t, id) => t | BIT[id], 0);
/** Does any of it change how it plays? */
export const gamey = (n) => (n & ~LOOKS) !== 0;
/** n of them by chance, and never two that cancel out. At least one can be felt, and one seen. */
export function someSilly(n = 3, random = Math.random) {
  const pick = (all) => all.splice(Math.min(all.length - 1, Math.floor(random() * all.length)), 1)[0], seen = SILLY.filter((s) => s.looks), felt = SILLY.filter((s) => !s.looks), got = [pick(seen), pick(felt)];
  const rest = [...seen, ...felt].filter((s) => !(['tiny', 'giant'].includes(s.id) && got.some((q) => ['tiny', 'giant'].includes(q.id))) && !(['flat', 'long'].includes(s.id) && got.some((q) => ['flat', 'long'].includes(q.id))));
  while (got.length < n && rest.length) { const s = pick(rest); if (!(s.id === 'tiny' && got.some((q) => q.id === 'giant')) && !(s.id === 'giant' && got.some((q) => q.id === 'tiny'))) got.push(s); }
  return sillies(...got.slice(0, n).map((s) => s.id));
}
const SIZED = sillies('tiny', 'giant', 'feast');
export const sized = (rules) => (rules.silly & SIZED) !== 0 && !['food', 'king'].includes(rules.mode); // in those, size is the game
/** How big somebody is, with so many kills in this life. */
export const girth = (rules, streak = 0) => Math.min(2.6, (silly(rules, 'tiny') ? (silly(rules, 'giant') ? 1 : 0.5) : silly(rules, 'giant') ? 1.7 : 1) * (silly(rules, 'feast') ? 1 + 0.18 * Math.min(8, streak) : 1));
