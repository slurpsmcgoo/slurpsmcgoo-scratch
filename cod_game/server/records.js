// The furthest anyone has got with zombies, for each arena and difficulty. Only matches on this
// server with the normal rules count. Accounts are kept by id, so a deleted one drops off the list;
// guests are only a number.
import { MAPS } from '../maps.js';

const LEVELS = ['easy', 'medium', 'hard'];
export function openRecords(db, now = Date.now) {
  db.exec('CREATE TABLE IF NOT EXISTS waves (map TEXT NOT NULL, level TEXT NOT NULL, wave INTEGER NOT NULL, who TEXT NOT NULL, guests INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (map, level)) WITHOUT ROWID');
  const put = db.prepare('INSERT INTO waves VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (map, level) DO UPDATE SET wave = excluded.wave, who = excluded.who, guests = excluded.guests, at = excluded.at WHERE excluded.wave > wave');
  const all = db.prepare('SELECT * FROM waves'), named = db.prepare('SELECT name FROM people WHERE id = ?');
  return {
    /** Wave n has begun. ids: the accounts there, guests: how many without one. Returns whether nobody had got that far. */
    reach(map, level, n, ids, guests) {
      if (!LEVELS.includes(level) || !MAPS.some((m) => m.id === map) || !(ids.length + guests)) return false;
      return put.run(map, level, n, JSON.stringify(ids), guests, now()).changes > 0;
    },
    list: () => all.all().filter((r) => MAPS.some((m) => m.id === r.map)).map((r) => {
      const ids = JSON.parse(r.who), names = ids.map((id) => named.get(id)?.name).filter(Boolean);
      return { map: r.map, level: r.level, wave: r.wave, names, guests: r.guests + ids.length - names.length };
    }),
  };
}
