// Match settings people have saved under a name, and what others think of them.
// Everything about them comes from pages, so it is cleaned on the way in and again on the way out.
import { randomBytes } from 'node:crypto';
import { cleanTitle } from '../made.js';
import { MAPS } from '../maps.js';
import { briefRules, keptRules, toKeep } from '../rules.js';
import { Refusal } from './accounts.js';

const MOST = 20; // each person may keep this many
const SHOWN = 80, FRESH = 20; // the best, and the newest, so that new ones get a chance
/** Good and popular, not just lucky: one happy vote counts for less than forty out of forty-five. */
export const merit = (up, down) => (up + 2) / (up + down + 4);

export function openSetups(db, now = Date.now) {
  db.exec(`CREATE TABLE IF NOT EXISTS setups (id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, name TEXT NOT NULL COLLATE NOCASE, map TEXT NOT NULL, rules TEXT NOT NULL,
      shared INTEGER NOT NULL, made INTEGER NOT NULL, plays INTEGER NOT NULL DEFAULT 0, up INTEGER NOT NULL DEFAULT 0, down INTEGER NOT NULL DEFAULT 0, UNIQUE (person, name));
    CREATE TABLE IF NOT EXISTS votes (setup TEXT NOT NULL REFERENCES setups(id) ON DELETE CASCADE, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, vote INTEGER NOT NULL, PRIMARY KEY (setup, person)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS voted ON votes (person);`);
  const q = (sql) => db.prepare(sql), rows = 'SELECT s.*, p.name AS owner FROM setups s JOIN people p ON p.id = s.person';
  const best = q(`${rows} WHERE s.shared = 1 ORDER BY (s.up + 2.0) / (s.up + s.down + 4) DESC, s.plays DESC, s.made DESC LIMIT ${SHOWN}`), newest = q(`${rows} WHERE s.shared = 1 ORDER BY s.made DESC LIMIT ${FRESH}`);
  const own = q(`${rows} WHERE s.person = ? ORDER BY s.made DESC`), one = q(`${rows} WHERE s.id = ?`), named = q('SELECT * FROM setups WHERE person = ? AND name = ?'), like = q(`${rows} WHERE s.shared = 1 AND s.map = ? AND s.rules = ? AND s.id <> ?`);
  const add = q('INSERT INTO setups (id, person, name, map, rules, shared, made) VALUES (?, ?, ?, ?, ?, ?, ?)'), change = q('UPDATE setups SET name = ?, map = ?, rules = ?, shared = ?, made = ?, plays = 0 WHERE id = ?'), share = q('UPDATE setups SET name = ?, shared = ? WHERE id = ?');
  const drop = q('DELETE FROM setups WHERE id = ?'), play = q('UPDATE setups SET plays = plays + 1 WHERE id = ?');
  const setVote = q('INSERT INTO votes VALUES (?, ?, ?) ON CONFLICT (setup, person) DO UPDATE SET vote = excluded.vote'), noVote = q('DELETE FROM votes WHERE setup = ? AND person = ?'), noVotes = q('DELETE FROM votes WHERE setup = ?'), mine = q('SELECT setup, vote FROM votes WHERE person = ?');
  const tally = q('UPDATE setups SET up = (SELECT count(*) FROM votes WHERE setup = ?1 AND vote = 1), down = (SELECT count(*) FROM votes WHERE setup = ?1 AND vote = -1) WHERE id = ?1');
  // Votes go with a deleted account, so the sums are done again now and then.
  db.exec('UPDATE setups SET up = (SELECT count(*) FROM votes WHERE setup = setups.id AND vote = 1), down = (SELECT count(*) FROM votes WHERE setup = setups.id AND vote = -1)');
  const read = (text) => { try { return keptRules(JSON.parse(text)); } catch { return keptRules(null); } };
  const written = (rules) => JSON.stringify(toKeep(keptRules(rules)));

  // There may be more rules and weapons than when these were saved: write them the way they would be now, so that they can be compared.
  for (const s of q('SELECT id, rules FROM setups').all()) { const now = JSON.stringify(toKeep(read(s.rules))); if (now !== s.rules) q('UPDATE setups SET rules = ? WHERE id = ?').run(now, s.id); }

  const self = {
    /** What anyone may pick from, and everything of one's own. */
    list(me) {
      const votes = new Map(me ? mine.all(me).map((v) => [v.setup, v.vote]) : []), seen = new Map();
      for (const s of [...best.all(), ...newest.all(), ...(me ? own.all(me) : [])]) seen.set(s.id, s);
      return [...seen.values()].filter((s) => MAPS.some((m) => m.id === s.map)).map((s) => ({ id: s.id, name: s.name, by: s.owner, map: s.map, rules: briefRules(read(s.rules)), up: s.up, down: s.down, plays: s.plays, made: s.made, ...(s.person === me ? { mine: true, shared: !!s.shared } : {}), ...(votes.has(s.id) ? { vote: votes.get(s.id) } : {}) }));
    },
    save(me, { name, map, rules, shared }) {
      const title = cleanTitle(name);
      if (title.length < 3) throw new Refusal(400, 'Give it a name of 3 to 24 letters.');
      if (typeof map === 'string' && /^m[0-9a-z]{9,}$/.test(map)) throw new Refusal(400, 'Settings can only be saved with one of the game’s own arenas.');
      if (!MAPS.some((m) => m.id === map) || !rules || typeof rules !== 'object') throw new Refusal(400, 'Those settings didn’t make sense.');
      const text = written(rules), old = named.get(me, title), open = +(shared !== false);
      const same = open && like.get(map, text, old?.id ?? '');
      if (same) throw new Refusal(409, `Those exact settings are already shared, as “${same.name}” by ${same.owner}.`);
      if (!old && own.all(me).length >= MOST) throw new Refusal(400, `You can keep ${MOST}. Remove one first.`);
      const id = old?.id ?? randomBytes(9).toString('base64url');
      if (!old) add.run(id, me, title, map, text, open, now());
      else if (old.map === map && old.rules === text) share.run(title, open, id);
      else { change.run(title, map, text, open, now(), id); noVotes.run(id); tally.run(id); } // different settings: what people thought of the old ones no longer counts
      return { id };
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
    /** A match starts with one of these. Returns its name if that is true: a page could claim anything. */
    played(id, map, rules, people, me) {
      if (typeof id !== 'string' || id.length > 20) return null;
      const s = one.get(id);
      if (!s || (!s.shared && s.person !== me) || s.map !== map || s.rules !== written(rules)) return null;
      if (people > 1 && s.shared) play.run(id);
      return { id, name: s.name, by: s.owner, shared: !!s.shared };
    },
  };
  return self;
}
