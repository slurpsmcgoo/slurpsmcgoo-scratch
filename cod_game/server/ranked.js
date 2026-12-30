// Ranked matches: who plays whom, and what it does to their rating. People wait in a line while they
// practise on their own device; when there is a match for them they are told its code. Phones and mice
// have ladders of their own, because phones are helped to aim, but they do play each other when
// nobody else is there.
import { randomInt } from 'node:crypto';
import { RANKED } from '../rules.js';

export const START = 1000;
const EARNED = 3; // matches before anybody can be called the best
const NEW = 10; // matches until a rating moves at half the speed
const TOGETHER = 4; // matches a day between the same two that count in full

/** Pick the next match from a line of { id, kinds: ['duel', 'dm'], touch, rating: { duel, dm }, since }, or null.
 *  The longer somebody has waited, the less it matters who they get. */
export function pair(line, now) {
  const waited = (p) => (now - p.since) / 1000, all = [...line].sort((a, b) => a.since - b.since);
  const school = all.filter((p) => p.kinds.includes('school')); // two will do after a while, but more is better
  if (school.length >= 4 || (school.length >= RANKED.school.least && waited(school[0]) > 15)) return { kind: 'school', who: school.slice(0, RANKED.school.most) };
  const dm = all.filter((p) => p.kinds.includes('dm'));
  if (dm.length >= 4 || (dm.length >= RANKED.dm.least && waited(dm[0]) > 12)) return { kind: 'dm', who: dm.slice(0, RANKED.dm.most) };
  let best = null;
  const duel = all.filter((p) => p.kinds.includes('duel'));
  for (let i = 0; i < duel.length; i++) for (let j = i + 1; j < duel.length; j++) {
    const [a, b] = [duel[i], duel[j]], w = Math.max(waited(a), waited(b)), gap = Math.abs(a.rating.duel - b.rating.duel);
    if (gap > 150 + w * 12 || (a.touch !== b.touch && w < 8)) continue;
    const cost = gap + (a.touch !== b.touch ? 200 : 0) - w * 5;
    if (!best || cost < best.cost) best = { cost, kind: 'duel', who: [a, b] };
  }
  if (best) return { kind: best.kind, who: best.who };
  if (dm.length === 2 && waited(dm[0]) > 45) return { kind: 'dm', who: dm }; // better than nothing
  return null;
}

export function openRanked(db, now = Date.now) {
  db.exec('CREATE TABLE IF NOT EXISTS ranked (id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE, kind TEXT NOT NULL, touch INTEGER NOT NULL, rating REAL NOT NULL, games INTEGER NOT NULL, wins INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (id, kind, touch)) WITHOUT ROWID');
  const get = db.prepare('SELECT rating, games, wins FROM ranked WHERE id = ? AND kind = ? AND touch = ?');
  const put = db.prepare('INSERT INTO ranked VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET rating = excluded.rating, games = excluded.games, wins = excluded.wins, at = excluded.at');
  const top = db.prepare('SELECT p.id, p.name, r.rating, r.games, r.wins FROM ranked r JOIN people p ON p.id = r.id WHERE r.kind = ? AND r.touch = ? ORDER BY r.rating DESC, r.games DESC LIMIT 50');
  const best = db.prepare('SELECT p.id, p.name, r.rating FROM ranked r JOIN people p ON p.id = r.id WHERE r.kind = ? AND r.games >= ? AND r.rating > ? ORDER BY r.rating DESC, r.games DESC, r.at LIMIT 1');
  const exists = db.prepare('SELECT 1 FROM people WHERE id = ?');
  const met = new Map(); // how often two have met today, so that friends can't hand each other points all day
  const of = (id, kind, touch) => get.get(id, kind, +touch) ?? { rating: START, games: 0, wins: 0 };
  return {
    of,
    /** The best in the world at one kind, with a phone or a mouse: { id, name }, or null. Not before EARNED matches, nor without having gained by them. */
    first: (kind) => { const r = best.get(kind, EARNED, START); return r ? { id: r.id, name: r.name } : null; },
    list: () => Object.fromEntries(Object.keys(RANKED).map((kind) => [kind, { phone: top.all(kind, 1).map(tidy), mouse: top.all(kind, 0).map(tidy) }])),
    /** A match is over. people: [{ id, touch, score, quit }], best score first or not. Anyone who quit is behind all who
     *  stayed. Returns { id: { rating, change } }. */
    rate(kind, people) {
      people = people.filter((p, i) => exists.get(p.id) && people.findIndex((q) => q.id === p.id) === i);
      const out = {};
      if (people.length < 2) return out;
      const day = Math.floor(now() / 864e5), was = new Map(people.map((p) => [p.id, of(p.id, kind, p.touch)]));
      if (met.size > 5000) met.clear();
      const standing = (p) => (p.quit ? -1 : p.score), top = Math.max(...people.map(standing));
      const weight = new Map();
      people.forEach((p, i) => people.slice(i + 1).forEach((q) => { const key = `${day} ${[p.id, q.id].sort().join(' ')}`, n = (met.get(key) ?? 0) + 1; met.set(key, n); weight.set(key, n <= TOGETHER ? 1 : Math.max(0, 1 - (n - TOGETHER) * 0.25)); }));
      db.exec('BEGIN');
      try {
        for (const p of people) {
          const me = was.get(p.id), swing = me.games < NEW ? 48 : 24;
          let sum = 0;
          for (const q of people) {
            if (q === p) continue;
            const [a, b] = [standing(p), standing(q)], got = a === b ? 0.5 : +(a > b);
            sum += (got - 1 / (1 + 10 ** ((was.get(q.id).rating - me.rating) / 400))) * weight.get(`${day} ${[p.id, q.id].sort().join(' ')}`);
          }
          const rating = Math.max(100, me.rating + (swing * sum) / (people.length - 1));
          put.run(p.id, kind, +p.touch, rating, me.games + 1, me.wins + (standing(p) === top && !p.quit ? 1 : 0), now());
          out[p.id] = { rating: Math.round(rating), change: Math.round(rating) - Math.round(me.rating), games: me.games + 1 };
        }
        db.exec('COMMIT');
      } catch (err) { db.exec('ROLLBACK'); throw err; }
      return out;
    },
  };
}
const tidy = (r) => ({ ...r, rating: Math.round(r.rating) });

/** The line itself. ready(kind, who) makes a match and returns its code, or null if there is no room for one. */
export function openLine({ accounts, ranked, ready, now = Date.now, version }) {
  const line = new Map(); // id → { id, kinds, touch, rating, since, link }
  let told = 0;
  const leave = (p) => { if (line.get(p.id) === p) line.delete(p.id); };
  return {
    get size() { return line.size; },
    /** Somebody has connected to wait. */
    join(link) {
      let mine = null;
      link.onClose(() => mine && leave(mine));
      link.onMessage((m) => {
        if (m?.k !== 'seek' || mine) return;
        const me = accounts.whose(m.token), no = (why) => { link.send({ k: 'no', why }); setTimeout(() => link.close(), 300); };
        if (m.v !== version) return no('version');
        if (!me) return no('signin');
        const kinds = Object.keys(RANKED).filter((k) => (m.kind === 'any' ? k !== 'school' : m.kind === k)) /* nobody is sent to school who didn't ask */, touch = m.touch === true;
        if (!kinds.length) return no('nobody');
        line.get(me.id)?.link.close(); // waiting on another device: this one instead
        mine = { id: me.id, name: me.name, kinds, touch, rating: Object.fromEntries(Object.keys(RANKED).map((k) => [k, ranked.of(me.id, k, touch).rating])), since: now(), link };
        line.set(me.id, mine);
        link.send({ k: 'waiting', n: line.size, rating: Object.fromEntries(Object.entries(mine.rating).map(([k, v]) => [k, Math.round(v)])) });
      });
    },
    /** Now and then: make what matches there are. */
    tend() {
      for (let next; (next = pair([...line.values()], now()));) {
        for (const p of next.who) leave(p);
        const code = ready(next.kind, next.who);
        for (const p of next.who) { p.link.send(code ? { k: 'found', code, kind: next.kind } : { k: 'no', why: 'busy' }); setTimeout(() => p.link.close(), 1000); }
      }
      if (now() - told > 4000) { told = now(); for (const p of line.values()) p.link.send({ k: 'waiting', n: line.size }); }
    },
  };
}
/** An arena for a ranked match. */
const recent = {}; // the last few of each kind
/** Which arena: any but the last four. */
export const arenaFor = (kind) => {
  const { maps } = RANKED[kind], last = (recent[kind] ??= []), left = maps.filter((id) => !last.includes(id)), id = left[randomInt(left.length)];
  last.push(id);
  if (last.length > 4) last.shift();
  return id;
};
