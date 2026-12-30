// Arenas people have made, and what others think of them. The arenas are plain documents (made.js in the game), which
// are cleaned and built here before they are kept, so nothing is ever handed out that a page couldn't play on.
import { randomBytes } from 'node:crypto';
import { buildMade, cleanMade, idOf } from '../made.js';
import { Refusal } from './accounts.js';

const MOST = 30; // each person may keep this many
const SHOWN = 80, FRESH = 30; // the best, and the newest, so that new ones get a chance

export function openMades(db, now = Date.now) {
  db.exec(`CREATE TABLE IF NOT EXISTS made (id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, name TEXT NOT NULL, hash TEXT NOT NULL, size INTEGER NOT NULL, doc TEXT NOT NULL,
      shared INTEGER NOT NULL, at INTEGER NOT NULL, plays INTEGER NOT NULL DEFAULT 0, up INTEGER NOT NULL DEFAULT 0, down INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS madeby ON made (person);
    CREATE INDEX IF NOT EXISTS madehash ON made (hash);
    CREATE TABLE IF NOT EXISTS madevotes (made TEXT NOT NULL REFERENCES made(id) ON DELETE CASCADE, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, vote INTEGER NOT NULL, PRIMARY KEY (made, person)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS madevoted ON madevotes (person);`);
  const q = (sql) => db.prepare(sql), brief = 'SELECT s.id, s.person, s.name, s.size, s.shared, s.at, s.plays, s.up, s.down, p.name AS owner FROM made s JOIN people p ON p.id = s.person';
  const best = q(`${brief} WHERE s.shared = 1 ORDER BY (s.up + 2.0) / (s.up + s.down + 4) DESC, s.plays DESC, s.at DESC LIMIT ${SHOWN}`), newest = q(`${brief} WHERE s.shared = 1 ORDER BY s.at DESC LIMIT ${FRESH}`);
  const own = q(`${brief} WHERE s.person = ? ORDER BY s.at DESC`), one = q('SELECT s.*, p.name AS owner FROM made s JOIN people p ON p.id = s.person WHERE s.id = ?'), like = q('SELECT s.id, s.person, s.name, s.shared, p.name AS owner FROM made s JOIN people p ON p.id = s.person WHERE s.hash = ? ORDER BY s.shared DESC, s.at');
  const add = q('INSERT INTO made (id, person, name, hash, size, doc, shared, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'), change = q('UPDATE made SET name = ?, hash = ?, size = ?, doc = ?, shared = ?, at = ? WHERE id = ?');
  const drop = q('DELETE FROM made WHERE id = ?'), play = q('UPDATE made SET plays = plays + 1 WHERE id = ?');
  const setVote = q('INSERT INTO madevotes VALUES (?, ?, ?) ON CONFLICT (made, person) DO UPDATE SET vote = excluded.vote'), noVote = q('DELETE FROM madevotes WHERE made = ? AND person = ?'), mine = q('SELECT made, vote FROM madevotes WHERE person = ?');
  const tally = q('UPDATE made SET up = (SELECT count(*) FROM madevotes WHERE made = ?1 AND vote = 1), down = (SELECT count(*) FROM madevotes WHERE made = ?1 AND vote = -1) WHERE id = ?1');
  // Votes go with a deleted account, so the sums are done again now and then.
  db.exec('UPDATE made SET up = (SELECT count(*) FROM madevotes WHERE made = made.id AND vote = 1), down = (SELECT count(*) FROM madevotes WHERE made = made.id AND vote = -1)');
  /** Two arenas are the same if all but their names are. */
  const hashOf = (doc) => idOf({ ...doc, name: '' });
  return {
    /** What anyone may pick from, and everything of one's own. Not the arenas themselves, which are far bigger. */
    list(me) {
      const votes = new Map(me ? mine.all(me).map((v) => [v.made, v.vote]) : []), seen = new Map();
      for (const s of [...best.all(), ...newest.all(), ...(me ? own.all(me) : [])]) seen.set(s.id, s);
      return [...seen.values()].map((s) => ({ id: s.id, name: s.name, by: s.owner, size: s.size, up: s.up, down: s.down, plays: s.plays, made: s.at, ...(s.person === me ? { mine: true, shared: !!s.shared } : {}), ...(votes.has(s.id) ? { vote: votes.get(s.id) } : {}) }));
    },
    /** Has this person shared any? */
    has: (person) => own.all(person).some((s) => s.shared),
    /** One, to play on or start from. */
    get(id, me) {
      const s = one.get(String(id));
      if (!s || (!s.shared && s.person !== me)) throw new Refusal(404, 'That arena has been removed.');
      return { id: s.id, name: s.name, by: s.owner, up: s.up, down: s.down, plays: s.plays, made: s.at, ...(s.person === me ? { mine: true, shared: !!s.shared } : {}), doc: JSON.parse(s.doc) };
    },
    save(me, { id, doc: raw, shared }) {
      const doc = cleanMade(raw), open = +(shared !== false);
      if (!doc) throw new Refusal(400, 'That arena didn’t make sense.');
      if (doc.name.length < 3) throw new Refusal(400, 'Give it a name of 3 to 24 letters.');
      const old = id === undefined || id === null ? null : one.get(String(id)), hash = hashOf(doc);
      if (old && old.person !== me) throw new Refusal(403, 'That isn’t yours.');
      const same = open && like.all(hash).find((s) => s.shared && s.id !== old?.id);
      if (same) throw new Refusal(409, `That exact arena is already shared, as “${same.name}” by ${same.owner}.`);
      if (!old && own.all(me).length >= MOST) throw new Refusal(400, `You can keep ${MOST}. Remove one first.`);
      if (hash !== old?.hash) { const bad = buildMade(doc).problems.find((p) => p.bad); if (bad) throw new Refusal(400, bad.text); }
      const key = old?.id ?? randomBytes(9).toString('base64url');
      if (old) change.run(doc.name, hash, doc.size, JSON.stringify(doc), open, now(), key); else add.run(key, me, doc.name, hash, doc.size, JSON.stringify(doc), open, now());
      return { id: key };
    },
    /** vote: 1, -1, or 0 to take it back. */
    rate(me, id, vote) {
      const s = one.get(String(id));
      if (!s || !s.shared) throw new Refusal(404, 'That has been removed.');
      if (s.person === me) throw new Refusal(400, 'You can’t rate your own.');
      if (![1, 0, -1].includes(vote)) throw new Refusal(400, 'That didn’t make sense.');
      if (vote) setVote.run(s.id, me, vote); else noVote.run(s.id, me);
      tally.run(s.id);
      const { up, down } = one.get(s.id);
      return { up, down, vote };
    },
    remove(me, id, owner) {
      const s = one.get(String(id));
      if (s && s.person !== me && !owner) throw new Refusal(403, 'That isn’t yours.');
      if (s) drop.run(s.id);
      return {};
    },
    /** A match starts on this arena. If somebody has shared it here, say whose it is, so that people can rate it afterwards. */
    played(doc, people, me) {
      const s = like.all(hashOf(doc)).find((q) => q.shared || q.person === me);
      if (!s) return null;
      if (people > 1 && s.shared) play.run(s.id);
      return { id: s.id, name: s.name, by: s.owner, shared: !!s.shared, made: true };
    },
  };
}
