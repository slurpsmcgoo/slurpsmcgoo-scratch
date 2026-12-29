// Totals of which weapon won, against which, how far apart, on which arena, for each version of the game,
// so that a change to a weapon can be seen in what follows it. Nothing about who fought.
import { readKey } from '../fights.js';
import { MAPS } from '../maps.js';
import { VERSION } from '../online.js';

const maps = new Set(MAPS.map((m) => m.id));
export function openFights(db) {
  db.exec('CREATE TABLE IF NOT EXISTS fights (version INTEGER NOT NULL, kind TEXT NOT NULL, map TEXT NOT NULL, won INTEGER NOT NULL, held INTEGER NOT NULL, band INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (version, kind, map, won, held, band)) WITHOUT ROWID');
  const plus = db.prepare('INSERT INTO fights VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET n = n + excluded.n');
  const versions = db.prepare('SELECT version, sum(n) AS n FROM fights GROUP BY version ORDER BY version DESC');
  const rows = db.prepare('SELECT kind, map, won, held, band, n FROM fights WHERE version = ?');
  const add = (map, counts) => { for (const [key, n] of counts) { const k = readKey(key); if (k && maps.has(map)) plus.run(VERSION, k[0], map, ...k.slice(1), n); } };
  return {
    add,
    /** What a page says about a match against bots. It is never believed about people. */
    hear(m) {
      if (m.v !== VERSION || !maps.has(m.map) || !Array.isArray(m.list) || !m.list.length || m.list.length > 80) return false;
      if (!m.list.every((q) => Array.isArray(q) && q.length === 2 && readKey(q[0]) && readKey(q[0])[0] !== 'p' && Number.isInteger(q[1]) && q[1] > 0 && q[1] <= 100)) return false;
      add(m.map, m.list);
      return true;
    },
    report(version) { const all = versions.all(), v = all.some((q) => q.version === version) ? version : all[0]?.version ?? VERSION; return { version: v, versions: all, rows: rows.all(v) }; },
  };
}
