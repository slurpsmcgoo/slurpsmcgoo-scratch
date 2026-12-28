// Accounts, sign-ins and rankings, in one SQLite file. No email address is asked for, so
// the way back in after a forgotten password is a recovery code shown once at sign-up.
// Passwords and codes are kept only as salted scrypt hashes, and sign-ins as SHA-256.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { START, settle } from '../rank.js';

const DAY = 86400e3;
const STAY = 180 * DAY; // how long a sign-in lasts without being used
const COST = { N: 16384, r: 8, p: 1 };
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';

let working = 0;
const slow = (secret, salt) => new Promise((resolve, reject) => {
  if (working >= 8) return reject(new Refusal(503, 'The server is busy. Try again in a moment.'));
  working++;
  scrypt(secret.normalize('NFKC'), salt, 32, COST, (err, key) => { working--; if (err) reject(err); else resolve(key); });
});
const lock = async (secret) => { const salt = randomBytes(16); return `${salt.toString('hex')}:${(await slow(secret, salt)).toString('hex')}`; };
const opens = async (secret, stored) => { const [salt, key] = stored.split(':').map((h) => Buffer.from(h, 'hex')); return timingSafeEqual(await slow(secret, salt), key); };
const quick = (token) => createHash('sha256').update(token).digest('hex');
const NOBODY = `${'00'.repeat(16)}:${'00'.repeat(32)}`;

/** An answer to give the person, rather than a fault. */
export class Refusal extends Error { constructor(status, text) { super(text); this.status = status; } }

export function openAccounts(file, now = Date.now) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL, recovery TEXT NOT NULL, made INTEGER NOT NULL,
      rating INTEGER NOT NULL DEFAULT ${START}, games INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0, kills INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS signins (token TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, used INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS traffic (month TEXT PRIMARY KEY, bytes INTEGER NOT NULL);`);
  const q = (sql) => db.prepare(sql);
  const byName = q('SELECT * FROM people WHERE name = ?'), byId = q('SELECT * FROM people WHERE id = ?');
  const addPerson = q('INSERT INTO people (id, name, password, recovery, made) VALUES (?, ?, ?, ?, ?)');
  const addSignin = q('INSERT INTO signins VALUES (?, ?, ?)'), getSignin = q('SELECT * FROM signins WHERE token = ?'), touch = q('UPDATE signins SET used = ? WHERE token = ?');
  const dropSignin = q('DELETE FROM signins WHERE token = ?'), dropAll = q('DELETE FROM signins WHERE person = ?'), sweep = q('DELETE FROM signins WHERE used < ?');
  const repass = q('UPDATE people SET password = ?, recovery = ? WHERE id = ?'), remove = q('DELETE FROM people WHERE id = ?');
  const score = q('UPDATE people SET rating = ?, games = ?, wins = ?, kills = ?, deaths = ? WHERE id = ?');
  const top = q('SELECT id, name, rating, games, wins, kills, deaths FROM people WHERE games > 0 ORDER BY rating DESC, games DESC LIMIT 100');
  const addBytes = q('INSERT INTO traffic VALUES (?, ?) ON CONFLICT (month) DO UPDATE SET bytes = bytes + excluded.bytes'), getBytes = q('SELECT bytes FROM traffic WHERE month = ?');
  sweep.run(now() - STAY);

  // Wrong passwords, by name and by address, forgotten after a quarter of an hour.
  const misses = new Map();
  const missed = (key) => { const m = misses.get(key); return m && m.until > now() ? m.n : 0; };
  const miss = (...keys) => { if (misses.size > 5000) misses.clear(); for (const k of keys) misses.set(k, { n: missed(k) + 1, until: now() + 15 * 60e3 }); };
  const patient = (name, from) => { if (missed(`n:${name.toLowerCase()}`) >= 10 || missed(`a:${from}`) >= 30) throw new Refusal(429, 'Too many tries. Wait 15 minutes, then try again.'); };

  const goodName = (v) => { if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{3,12}$/.test(v)) throw new Refusal(400, 'Names are 3 to 12 letters, numbers, - or _.'); return v; };
  const goodPassword = (v) => { if (typeof v !== 'string' || v.length < 8 || v.length > 100) throw new Refusal(400, 'Passwords need at least 8 characters.'); return v; };
  const publicly = ({ id, name, rating, games, wins, kills, deaths }) => ({ id, name, rating, games, wins, kills, deaths });
  const enter = (person) => { const token = randomBytes(32).toString('base64url'); addSignin.run(quick(token), person.id, now()); return { token, me: publicly(person) }; };
  const newCode = () => Array.from({ length: 16 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
  const tidy = (code) => String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40);
  const shownAs = (code) => code.match(/.{4}/g).join('-');

  const self = {
    async signUp(name, password) {
      goodName(name); goodPassword(password);
      if (byName.get(name)) throw new Refusal(409, 'That name is taken.');
      const code = newCode(), id = Array.from(randomBytes(12), (b) => (b % 36).toString(36)).join('');
      const [a, b] = [await lock(password), await lock(code)];
      try { addPerson.run(id, name, a, b, now()); } catch (err) { if (/UNIQUE/.test(err.message)) throw new Refusal(409, 'That name is taken.'); throw err; }
      return { ...enter(byId.get(id)), recovery: shownAs(code) };
    },
    async signIn(name, password, from = '') {
      const n = String(name ?? '').slice(0, 40);
      patient(n, from);
      const person = byName.get(n);
      const right = await opens(String(password ?? '').slice(0, 200), person?.password ?? NOBODY); // takes as long for names that don't exist
      if (!person || !right) { miss(`n:${n.toLowerCase()}`, `a:${from}`); throw new Refusal(401, 'That name and password don’t match.'); }
      return enter(person);
    },
    /** A new password with the recovery code. Signs out everywhere, and gives a new code. */
    async recover(name, code, password, from = '') {
      const n = String(name ?? '').slice(0, 40);
      patient(n, from); goodPassword(password);
      const person = byName.get(n);
      const right = await opens(tidy(code), person?.recovery ?? NOBODY);
      if (!person || !right) { miss(`n:${n.toLowerCase()}`, `a:${from}`); throw new Refusal(401, 'That name and recovery code don’t match.'); }
      const next = newCode();
      repass.run(await lock(password), await lock(next), person.id);
      dropAll.run(person.id);
      return { ...enter(byId.get(person.id)), recovery: shownAs(next) };
    },
    /** Who a sign-in belongs to, or null. */
    whose(token) {
      if (typeof token !== 'string' || token.length > 100) return null;
      const key = quick(token), s = getSignin.get(key);
      if (!s || s.used < now() - STAY) return null;
      if (s.used < now() - DAY) touch.run(now(), key);
      return publicly(byId.get(s.person));
    },
    signOut(token) { dropSignin.run(quick(String(token))); },
    async leave(token, password, from = '') {
      const me = self.whose(token);
      if (!me) throw new Refusal(401, 'You are signed out.');
      await self.signIn(me.name, password, from);
      remove.run(me.id);
      return {};
    },
    taken: (name) => !!byName.get(name),
    ranks: () => top.all().map(publicly),
    /** Rate a finished match. people: [{ id, score, lost, team, name }]. Returns the points each gained. */
    rate(people, winner) {
      people = people.filter((p) => p.id && byId.get(p.id));
      const before = Object.fromEntries(people.map((p) => [p.id, publicly(byId.get(p.id))]));
      const { board, change } = settle(before, people, winner);
      db.exec('BEGIN');
      try {
        for (const id of Object.keys(change)) { const r = board[id]; score.run(r.rating, r.games, r.wins, r.kills, r.deaths, id); }
        db.exec('COMMIT');
      } catch (err) { db.exec('ROLLBACK'); throw err; }
      return { change, board: Object.fromEntries(Object.keys(change).map((id) => [id, publicly(byId.get(id))])) };
    },
    /** Bytes sent this month, after adding some. */
    traffic(more = 0) {
      const month = new Date(now()).toISOString().slice(0, 7);
      if (more) addBytes.run(month, more);
      return getBytes.get(month)?.bytes ?? 0;
    },
    close: () => db.close(),
  };
  return self;
}
