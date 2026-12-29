// Daily totals of how much the game is played: a number under a day and a name, and nothing about
// who. Pages can claim what they like, so only known names and sensible amounts are counted.
import { MAPS } from '../maps.js';
import { OPTIONS } from '../rules.js';
import { dayOf, monthOf, shift, weekOf } from '../usage.js';

const BEFORE = '0000-00-00'; // for what was codded before anyone kept a daily count
const WHAT = ['solo', 'online', 'watch', 'range'];
const maps = new Set(MAPS.map((m) => m.id)), modes = new Set(OPTIONS.find((o) => o.id === 'mode').choices.map(([c]) => c));

export function openUsage(db, now = Date.now) {
  db.exec('CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, name TEXT NOT NULL, value INTEGER NOT NULL, PRIMARY KEY (day, name)) WITHOUT ROWID');
  const plus = db.prepare('INSERT INTO usage VALUES (?, ?, ?) ON CONFLICT (day, name) DO UPDATE SET value = value + excluded.value');
  const most = db.prepare('INSERT INTO usage VALUES (?, ?, ?) ON CONFLICT (day, name) DO UPDATE SET value = max(value, excluded.value)');
  const since = db.prepare('SELECT day, name, value FROM usage WHERE day >= ? ORDER BY day');
  const add = (name, n = 1, day = dayOf(now())) => plus.run(day, name, n);
  const sum = db.prepare("SELECT coalesce(sum(value), 0) AS n FROM usage WHERE name = 'cooked'"), today = db.prepare("SELECT value AS n FROM usage WHERE name = 'cooked' AND day = ?");
  return {
    add,
    /** Cod codded: today, and ever. known: how many the accounts had already, to begin with. */
    cooked: () => ({ today: today.get(dayOf(now()))?.n ?? 0, ever: sum.get().n }),
    begin(known) { if (known > 0 && !sum.get().n) add('cooked', known, BEFORE); },
    peak: (name, n) => { if (n > 0) most.run(dayOf(now()), name, n); },
    /** What a page says. Returns whether it made sense. */
    hear(m) {
      const day = dayOf(now());
      if (m.k === 'open') {
        add('opens');
        if (m.first === true) { add('people'); add(m.touch === true ? 'on.phone' : 'on.computer'); }
        if (m.week === true) add('people.week', 1, weekOf(day));
        if (m.month === true) add('people.month', 1, monthOf(day));
        if (m.fresh === true) add('new');
        // Back for the first time: counted on the day they first came.
        if (Number.isInteger(m.back) && m.back > 0 && m.back <= 30) { add('back30', 1, shift(day, -m.back)); if (m.back <= 7) add('back7', 1, shift(day, -m.back)); }
      } else if (m.k === 'cod' && Number.isInteger(m.n) && m.n > 0 && m.n <= (m.before === true ? 20000 : 2000)) add('cooked', m.n, m.before === true ? BEFORE : day); // codded in matches the server didn't see
      else if (m.k === 'play' && WHAT.includes(m.what)) {
        add(`play.${m.what}`);
        if (m.first === true) add('players');
        if (maps.has(m.map)) add(`map.${m.map}`);
        if (modes.has(m.mode)) add(`mode.${m.mode}`);
      } else if (m.k === 'time' && WHAT.includes(m.what) && Number.isFinite(m.seconds) && m.seconds > 0 && m.seconds <= 900) add(`time.${m.what}`, Math.round(m.seconds));
      else return false;
      return true;
    },
    /** The last so many days, and what this week and month have so far. */
    report(days) {
      const today = dayOf(now()), from = shift(today, 1 - days), by = {};
      for (const { day, name, value } of since.all([weekOf(from), monthOf(today), weekOf(today)].sort()[0])) (by[day] ??= {})[name] = value;
      return { today, from, days: by };
    },
  };
}
