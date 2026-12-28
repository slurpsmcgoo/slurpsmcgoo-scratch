// Counting how much the game is played, without knowing who plays it. The device itself works
// out whether this is its first visit today, this week or this month, and says only that. So the
// server can keep daily totals of different people with nothing that tells one from another.
const ZONE = 'America/Chicago'; // days begin at the owner's midnight
export const dayOf = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
const at = (day) => Date.parse(`${day}T12:00:00Z`);
export const shift = (day, n) => new Date(at(day) + n * 86400e3).toISOString().slice(0, 10);
export const between = (a, b) => Math.round((at(b) - at(a)) / 86400e3);
/** The Monday of that week, and the first of that month: where their totals are kept. */
export const weekOf = (day) => shift(day, -((new Date(at(day)).getUTCDay() + 6) % 7));
export const monthOf = (day) => `${day.slice(0, 7)}-01`;

const good = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
/** Opening the game. saved: what this device remembers. Returns what to say, and what to remember. */
export function visit(saved, day) {
  const { from, last, back } = good(saved?.from) && good(saved?.last) ? saved : {};
  const first = last !== day, age = from ? between(from, day) : 0;
  return {
    say: { k: 'open', first, week: !last || weekOf(last) !== weekOf(day), month: !last || monthOf(last) !== monthOf(day), fresh: !from, ...(first && from && !back && age > 0 ? { back: age } : {}) },
    save: { ...saved, from: from ?? day, last: day, back: !!back || age > 0 },
  };
}
