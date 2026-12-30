// Accounts, sign-ins and rankings, in one SQLite file. The way back in after a forgotten password
// is a recovery code shown once at sign-up, or a code by email for those who have added an address.
// Passwords and codes are kept only as salted scrypt hashes, and sign-ins as SHA-256.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { START, settle } from '../rank.js';
import { FOUNDED, cleanSkin, laurelled, ungoggled, unhallowed, unlaurelled } from '../skin.js';

const DAY = 86400e3;
const STAY = 180 * DAY; // how long a sign-in lasts without being used
const MOST_FRIENDS = 100; // including those not answered yet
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

export function openAccounts(file, now = Date.now, mail = null) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, password TEXT NOT NULL, recovery TEXT NOT NULL, made INTEGER NOT NULL,
      rating INTEGER NOT NULL DEFAULT ${START}, games INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0, kills INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS signins (token TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, used INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS traffic (month TEXT PRIMARY KEY, bytes INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS friends (person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, friend TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, PRIMARY KEY (person, friend)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS stats (person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, name TEXT NOT NULL, value INTEGER NOT NULL, PRIMARY KEY (person, name)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, at INTEGER NOT NULL, points INTEGER NOT NULL, why TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS emails (person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE, address TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS owed ON ledger (person);
    CREATE INDEX IF NOT EXISTS asked ON friends (friend);`); // a friendship is a row each way; a single row is somebody asking
  if (!db.prepare('PRAGMA table_info(people)').all().some((c) => c.name === 'skin')) db.exec('ALTER TABLE people ADD COLUMN skin TEXT');
  const q = (sql) => db.prepare(sql);
  const byName = q('SELECT * FROM people WHERE name = ?'), byId = q('SELECT * FROM people WHERE id = ?');
  const addPerson = q('INSERT INTO people (id, name, password, recovery, made) VALUES (?, ?, ?, ?, ?)');
  const addSignin = q('INSERT INTO signins VALUES (?, ?, ?)'), getSignin = q('SELECT * FROM signins WHERE token = ?'), touch = q('UPDATE signins SET used = ? WHERE token = ?');
  const dropSignin = q('DELETE FROM signins WHERE token = ?'), dropAll = q('DELETE FROM signins WHERE person = ?'), sweep = q('DELETE FROM signins WHERE used < ?');
  const repass = q('UPDATE people SET password = ?, recovery = ? WHERE id = ?'), remove = q('DELETE FROM people WHERE id = ?');
  const score = q('UPDATE people SET rating = ?, games = ?, wins = ?, kills = ?, deaths = ? WHERE id = ?');
  const top = q('SELECT id, name, rating, games, wins, kills, deaths FROM people WHERE games > 0 ORDER BY rating DESC, games DESC LIMIT 100');
  const addBytes = q('INSERT INTO traffic VALUES (?, ?) ON CONFLICT (month) DO UPDATE SET bytes = bytes + excluded.bytes'), getBytes = q('SELECT bytes FROM traffic WHERE month = ?');
  const setSkin = q('UPDATE people SET skin = ? WHERE id = ?');
  const addFriend = q('INSERT OR IGNORE INTO friends VALUES (?, ?)'), dropFriend = q('DELETE FROM friends WHERE (person = ?1 AND friend = ?2) OR (person = ?2 AND friend = ?1)');
  const asks = q('SELECT p.id, p.name, p.rating FROM friends f JOIN people p ON p.id = f.friend WHERE f.person = ? ORDER BY p.name'), askers = q('SELECT p.id, p.name, p.rating FROM friends f JOIN people p ON p.id = f.person WHERE f.friend = ? ORDER BY p.name');
  const addStat = q('INSERT INTO stats VALUES (?, ?, ?) ON CONFLICT (person, name) DO UPDATE SET value = value + excluded.value'), bestStat = q('INSERT INTO stats VALUES (?, ?, ?) ON CONFLICT (person, name) DO UPDATE SET value = max(value, excluded.value)');
  const getStats = q('SELECT name, value FROM stats WHERE person = ? ORDER BY name'), addPoints = q('INSERT INTO ledger (person, at, points, why) VALUES (?, ?, ?, ?)');
  const cooks = q("SELECT p.id, p.name, sum(s.value) AS cod FROM stats s JOIN people p ON p.id = s.person WHERE s.name IN ('kills.people', 'kills.bots', 'kills.zombies') GROUP BY p.id HAVING cod > 0 ORDER BY cod DESC, p.made");
  const purse = q('SELECT coalesce(sum(points), 0) AS points, coalesce(sum(max(points, 0)), 0) AS earned FROM ledger WHERE person = ?');
  const getEmail = q('SELECT address FROM emails WHERE person = ?'), setEmail = q('INSERT INTO emails VALUES (?, ?) ON CONFLICT (person) DO UPDATE SET address = excluded.address'), dropEmail = q('DELETE FROM emails WHERE person = ?');
  const recode = q('UPDATE people SET recovery = ? WHERE id = ?');
  const getSetting = q('SELECT value FROM settings WHERE name = ?'), setSetting = q('INSERT INTO settings VALUES (?, ?)');
  sweep.run(now() - STAY);

  // Wrong passwords, by name and by address, forgotten after a quarter of an hour.
  const misses = new Map();
  const missed = (key) => { const m = misses.get(key); return m && m.until > now() ? m.n : 0; };
  const miss = (name, from) => { const keys = [`n:${name}`, `a:${from}`, `b:${name} ${from}`]; if (misses.size > 5000) misses.clear(); for (const k of keys) misses.set(k, { n: missed(k) + 1, until: now() + 15 * 60e3 }); };
  // Ten for one name from one address. More for a name in all, or anybody could lock somebody else out.
  // Codes are far too long to guess, so they have no limit by name, and always get their owner back in.
  const patient = (name, from, code = false) => { if (missed(`b:${name.toLowerCase()} ${from}`) >= 10 || missed(`a:${from}`) >= 30 || (!code && missed(`n:${name.toLowerCase()}`) >= 60)) throw new Refusal(429, 'Too many tries. Wait 15 minutes, then try again.'); };

  // Codes sent by email: good once, for half an hour, and forgotten if the server restarts.
  const codes = new Map(); // what for and who → { hash, until, address }
  const sends = new Map(); // how many lately, by address and by account
  const sendCode = (key, address, subject, words, from) => {
    if (sends.size > 5000) sends.clear();
    if (codes.size > 5000) codes.clear();
    for (const [k, limit] of [[address.toLowerCase(), 3], [key, 3], [`from ${from}`, 10]]) {
      const s = sends.get(k);
      if (s && s.until > now() && s.n >= limit) return false;
      sends.set(k, s && s.until > now() ? { ...s, n: s.n + 1 } : { n: 1, until: now() + 3600e3 });
    }
    const code = Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    codes.set(key, { hash: quick(code), until: now() + 30 * 60e3, address });
    return mail(address, subject, `${words}\n\n    ${shownAs(code)}\n\nIt works once, for the next 30 minutes. If you didn't ask for this, ignore it: nothing has changed.\n\nCod, https://getcodded.com (nobody reads replies to this address)`);
  };
  const codeFits = (key, code) => { const c = codes.get(key); return !!c && c.until > now() && c.hash === quick(tidy(code)) ? c : null; };
  const needMail = () => { if (!mail) throw new Refusal(503, 'Email isn’t set up on this server yet.'); };
  /** Enough to know it by, for its owner. */
  const masked = (address) => address.replace(/^(.)[^@]*/, '$1•••');

  const goodName = (v) => { if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{3,12}$/.test(v)) throw new Refusal(400, 'Names are 3 to 12 letters, numbers, - or _.'); return v; };
  const goodPassword = (v) => { if (typeof v !== 'string' || v.length < 8 || v.length > 100) throw new Refusal(400, 'Passwords need at least 8 characters.'); return v; };
  const publicly = ({ id, name, rating, games, wins, kills, deaths }) => ({ id, name, rating, games, wins, kills, deaths });
  /** What only the person themselves is told. */
  const mine = (person) => ({ ...publicly(person), skin: cleanSkin(JSON.parse(person.skin ?? 'null')) });
  const enter = (person) => { const token = randomBytes(32).toString('base64url'); addSignin.run(quick(token), person.id, now()); return { token, me: mine(person) }; };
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
      if (!person || !right) { miss(n.toLowerCase(), from); throw new Refusal(401, 'That name and password don’t match.'); }
      return enter(person);
    },
    /** A new password with the recovery code. Signs out everywhere, and gives a new code. */
    async recover(name, code, password, from = '') {
      const n = String(name ?? '').slice(0, 40);
      patient(n, from, true); goodPassword(password);
      const person = byName.get(n);
      const right = await opens(tidy(code), person?.recovery ?? NOBODY) || (person && codeFits(`reset ${person.id}`, code));
      if (!person || !right) { miss(n.toLowerCase(), from); throw new Refusal(401, 'That name and code don’t match, or the code is too old.'); }
      const next = newCode();
      repass.run(await lock(password), await lock(next), person.id);
      dropAll.run(person.id);
      codes.delete(`reset ${person.id}`);
      return { ...enter(byId.get(person.id)), recovery: shownAs(next) };
    },
    /** Send a code to someone's email. Says nothing about whether there is such a person, or an address. */
    forgot(name, from = '') {
      needMail();
      const person = byName.get(String(name ?? '').slice(0, 40)), to = person && getEmail.get(person.id)?.address;
      if (to) sendCode(`reset ${person.id}`, to, 'Your code to get back into Cod', `Somebody asked to set a new password for ${person.name} on Cod. Here is the code:`, from);
      return {};
    },
    /** Ask to add or change an address. It counts once the code sent to it comes back. */
    async askEmail(token, address, password, from = '') {
      needMail();
      const me = self.whose(token);
      if (!me) throw new Refusal(401, 'You are signed out.');
      if (typeof address !== 'string' || address.length > 200 || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(address)) throw new Refusal(400, 'That doesn’t look like an email address.');
      patient(me.name, from);
      if (!await opens(String(password ?? '').slice(0, 200), byId.get(me.id).password)) { miss(me.name.toLowerCase(), from); throw new Refusal(401, 'That isn’t your password.'); }
      const went = sendCode(`add ${me.id}`, address, 'Confirm your email for Cod', `To use this address to get back into ${me.name} on Cod, type this code into the game:`, from);
      if (!went) throw new Refusal(429, 'Too many codes. Wait an hour, then try again.');
      if (!await went) throw new Refusal(502, 'The email couldn’t be sent. Check the address, or try later.');
      return {};
    },
    addEmail(token, code, from = '') {
      const me = self.whose(token);
      if (!me) throw new Refusal(401, 'You are signed out.');
      patient(me.name, from);
      const c = codeFits(`add ${me.id}`, code);
      if (!c) { miss(me.name.toLowerCase(), from); throw new Refusal(401, 'That code is wrong, or too old.'); }
      codes.delete(`add ${me.id}`);
      setEmail.run(me.id, c.address);
      return { email: masked(c.address) };
    },
    dropEmail(token) {
      const me = self.whose(token);
      if (!me) throw new Refusal(401, 'You are signed out.');
      dropEmail.run(me.id);
      codes.delete(`reset ${me.id}`);
      return {};
    },
    /** Only ever for the person themselves, and only part of it. */
    email: (id) => { const e = getEmail.get(id); return e ? masked(e.address) : null; },
    mails: !!mail,
    /** A new recovery code, for whoever runs the server (letin.js). Never offered to pages. */
    async letIn(name) {
      const person = byName.get(String(name));
      if (!person) return null;
      const code = newCode();
      recode.run(await lock(code), person.id);
      return { name: person.name, recovery: shownAs(code) };
    },
    /** Who a sign-in belongs to, or null. */
    whose(token) {
      if (typeof token !== 'string' || token.length > 100) return null;
      const key = quick(token), s = getSignin.get(key);
      if (!s || s.used < now() - STAY) return null;
      if (s.used < now() - DAY) touch.run(now(), key);
      return mine(byId.get(s.person));
    },
    signOut(token) { dropSignin.run(quick(String(token))); },
    async leave(token, password, from = '') {
      const me = self.whose(token);
      if (!me) throw new Refusal(401, 'You are signed out.');
      await self.signIn(me.name, password, from);
      remove.run(me.id);
      return {};
    },
    db,
    /** Is this the account of whoever runs the game? The first to be found under that name, for good: if it
     *  is deleted, nobody becomes the owner by taking the name. */
    owns(id, name) {
      if (!name || !id) return false;
      const kept = getSetting.get('owner')?.value ?? byName.get(name)?.id;
      if (kept && !getSetting.get('owner')) setSetting.run('owner', kept);
      return kept === id;
    },
    /** Did they have an account while the game was new? */
    founder: (id) => !!id && (byId.get(id)?.made ?? Infinity) <= FOUNDED,
    /** A skin without what this account may not wear. */
    dressed(skin, id) {
      let s = self.crowned?.(id) ? skin : unhallowed(skin);
      if (!self.founder(id)) s = ungoggled(s);
      return self.laude(id) ? laurelled(s) : unlaurelled(s);
    },
    /** Are they top of the Educational ladder? scholar: who is, as ranked.js has it. */
    laude: (id) => !!id && self.scholar?.()?.id === id,
    taken: (name) => !!byName.get(name),
    wear(id, skin) { const s = cleanSkin(skin); setSkin.run(s && JSON.stringify(s), id); return s; },
    /** Friends, people who have asked, and people who have been asked. Only a yes from both makes a friend. */
    friends(id) {
      const out = asks.all(id), came = askers.all(id), has = (list, p) => list.some((o) => o.id === p.id);
      return { friends: out.filter((p) => has(came, p)), asking: came.filter((p) => !has(out, p)), asked: out.filter((p) => !has(came, p)) };
    },
    /** Ask someone to be friends, or say yes to someone who has asked. */
    befriend(id, name) {
      const them = byName.get(String(name ?? '').trim().slice(0, 40));
      if (!them) throw new Refusal(404, 'Nobody has that name. It has to be the name of their account.');
      if (them.id === id) throw new Refusal(400, 'That’s you.');
      const theirs = askers.all(them.id);
      if (theirs.some((p) => p.id === id)) return; // already asked
      if (asks.all(id).length >= MOST_FRIENDS) throw new Refusal(400, 'Your friends list is full.');
      if (!askers.all(id).some((p) => p.id === them.id) && theirs.length >= MOST_FRIENDS * 2) throw new Refusal(400, 'They have too many requests just now.');
      addFriend.run(id, them.id);
    },
    unfriend(id, other) { dropFriend.run(id, String(other)); },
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
    /** Keep what someone did in a match, and what it earned. Returns the points they now have. */
    record(id, { facts, points }, why = 'match') {
      if (!byId.get(id)) return null; // the account has been deleted meanwhile
      db.exec('BEGIN');
      try {
        for (const [name, n] of Object.entries(facts)) (name.startsWith('best.') ? bestStat : addStat).run(id, name, n);
        if (points) addPoints.run(id, now(), points, why);
        db.exec('COMMIT');
      } catch (err) { db.exec('ROLLBACK'); throw err; }
      return purse.get(id).points;
    },
    /** Who has codded the most in matches here, best first: [{ id, name, cod }]. */
    cooks: () => cooks.all(),
    /** points: what they have. earned: all they ever got, whatever is spent later. */
    stats: (id) => ({ ...purse.get(id), stats: Object.fromEntries(getStats.all(id).map((s) => [s.name, s.value])) }),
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
