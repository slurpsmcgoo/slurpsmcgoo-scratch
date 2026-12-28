// Matches run on the server. A room is the same Host that a player's device would run,
// but with nobody playing on it: everyone is a guest, and one of them is in charge.
import { randomInt } from 'node:crypto';
import { MAPS } from '../maps.js';
import { Host, SEATS, cleanName } from '../online.js';
import { standard } from '../rules.js';
import { LEVELS } from '../sim.js';
import { count, newTally, reckon } from '../stats.js';

const DT = 1 / 60;
const IDLE = { x: 0, z: 0, yaw: 0, pitch: 0 };
const NEVER_USED = 10e3; // how long a room nobody has sat down in is kept
const EMPTY_FOR = 120e3; // an empty room is kept this long, so people can come back
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
const CHATTY = ['wear', 'swap', 'plan', 'open', 'start'];
const FASTEST = 40; // metres a second: more than any slide or rocket gives

export class Room extends Host {
  constructor(code, accounts, setups = null, records = null) {
    super({ name: '', bots: true, level: 'medium', headless: true });
    Object.assign(this, { code, accounts, setups, records, setup: null, left: 0, empty: Date.now(), used: false, open: true, tallies: new Map() });
  }
  /** For the list of matches: nothing that isn't on everyone's screen in there. */
  about() {
    const { rules, map } = this.playing && !this.g.winner ? this : { rules: this.next?.rules ?? this.rules, map: this.next?.map ?? this.map };
    return { code: this.code, host: this.guests.get(this.boss)?.name ?? '', mode: rules.mode, map, people: this.guests.size, most: SEATS, playing: this.playing && !this.g.winner, ...(this.playing && !this.g.winner && this.setup?.shared ? { setup: this.setup.name } : {}) };
  }
  admit(m, link) {
    const me = this.accounts.whose(m.token);
    if (me && [...this.guests.values()].some((p) => p.id === me.id)) return { link, name: `${me.name} 2`.slice(0, 12), id: null }; // a second device of theirs
    if (me) return { link, name: me.name, id: me.id };
    const name = cleanName(m.name);
    return { link, name: this.accounts.taken(name) ? `guest ${name}`.slice(0, 12) : name, id: null };
  }
  /** Start, and if these are settings somebody saved, say so: people can rate them afterwards. */
  begin(setup, ...how) {
    this.start(...how);
    try { this.setup = this.setups?.played(setup, this.map, this.rules, this.guests.size, this.guests.get(this.boss)?.id) ?? null; } catch (err) { this.setup = null; console.error('setup', err); }
    if (this.setup) this.tell({ k: 'setup', ...this.setup });
  }
  everyone() { return { ...super.everyone(), open: this.open }; }
  hear(seat, m) {
    if (CHATTY.includes(m.k)) { // these go out to everyone, so nobody may send them by the hundred
      const p = this.guests.get(seat), now = Date.now();
      p.say = Math.min(20, (p.say ?? 20) + ((now - (p.said ?? now)) / 1000) * 5);
      p.said = now;
      if (p.say < 1) return;
      p.say--;
    }
    if (m.k === 'open' && seat === this.boss) { this.open = !!m.open; return this.tell(this.everyone()); }
    if (seat === this.boss && (!this.playing || this.g.winner)) {
      if (m.k === 'start') return this.begin(m.setup, LEVELS[m.level] ? m.level : 'medium', !!m.bots, MAPS.some((q) => q.id === m.map) ? m.map : 'flats', m.rules);
      if (m.k === 'plan') return this.plan(m.rules, MAPS.some((q) => q.id === m.map) ? m.map : 'flats');
    }
    if (typeof m.x === 'number') { // nobody can be somewhere they couldn't have reached
      const p = this.guests.get(seat), e = this.g.ents[seat], now = Date.now();
      if (p.life !== e.life) Object.assign(p, { life: e.life, x: e.x, z: e.z, at: now - 500 }); // measured from where it appeared
      if (Math.hypot(m.x - p.x, m.z - p.z) > 5 + (FASTEST * (now - p.at)) / 1000) return;
      Object.assign(p, { x: m.x, z: m.z, at: now });
    }
    super.hear(seat, m);
  }
  /** Someone sits down, or a new match begins: start counting for them, if they have an account. */
  sit(seat, p) {
    super.sit(seat, p);
    if (p.id) this.tallies.set(seat, { ...newTally(), id: p.id, link: p.link, from: this.g.t });
  }
  /** They have left. What they did until then still counts. */
  vacate(seat) {
    this.bank(seat, false);
    super.vacate(seat);
  }
  bank(seat, ended) {
    const t = this.tallies?.get(seat);
    if (!t) return;
    this.tallies.delete(seat);
    const { g } = this, seconds = g.t - t.from;
    if (!this.playing || seconds < 5 || (g.winner && !ended)) return; // or came in when it was over
    const e = g.ents[seat], won = !!g.winner && (g.won === null ? g.winner === e : g.won === e.team);
    try {
      const done = reckon(t, seconds, ended, won), total = this.accounts.record(t.id, done);
      if (ended && total !== null) t.link.send({ k: 'earned', points: done.points, total });
    } catch (err) { console.error('stats', err); } // the match goes on
  }
  step(input, dt) {
    const was = this.g.winner, ev = super.step(input, dt);
    for (const e of ev) if (e.type === 'wave' && e.what === 'start' && standard(this.g.rules)) this.reached(e.n);
    if (!was) count(this.tallies, ev, this.g.ents, this.g.teams, standard(this.g.rules));
    if (!was && this.g.winner) for (const seat of [...this.tallies.keys()]) this.bank(seat, true);
    return ev;
  }
  /** A wave has begun: is it the furthest anyone has been here? */
  reached(n) {
    const people = [...this.guests.values()], ids = people.map((p) => p.id).filter(Boolean);
    try { this.records?.reach(this.g.map.id, this.level, n, ids, people.length - ids.length); } catch (err) { console.error('record', err); }
  }
  close() { for (const seat of [...this.tallies.keys()]) this.bank(seat, false); super.close(); }
  settle() {
    const people = [...this.guests].map(([seat, p]) => { const e = this.g.ents[seat]; return { id: p.id, name: p.name, score: e.score, lost: e.lost, team: e.team }; });
    const { board, change } = this.accounts.rate(people, this.g.won);
    if (Object.keys(change).length) this.tell({ k: 'ranks', board, change });
  }
  run(seconds) {
    this.left = Math.min(0.25, this.left + seconds);
    while (this.left >= DT) { this.left -= DT; this.step(IDLE, DT); }
  }
}

export function openRooms(accounts, { most = 30, setups = null, records = null } = {}) {
  const rooms = new Map();
  let last = performance.now();
  let worst = [0, 0], minute = 0, busy = 0, load = 0; // for /health: the longest gap between steps, and how hard it is working
  const timer = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000;
    last = now;
    worst[1] = Math.max(worst[1], dt * 1000);
    if ((minute += dt) > 30) { load = busy / minute; worst = [worst[1], 0]; minute = busy = 0; }
    for (const [code, room] of rooms) {
      if (room.guests.size) Object.assign(room, { empty: Date.now(), used: true });
      else if (Date.now() - room.empty > (room.used ? EMPTY_FOR : NEVER_USED)) { rooms.delete(code); continue; }
      if (!room.playing || !room.guests.size) continue;
      try { room.run(dt); } catch (err) { console.error('room', code, err); room.close(); rooms.delete(code); } // one bad match mustn't end the rest
    }
    busy += (performance.now() - now) / 1000;
  }, 1000 / 60);
  return {
    get: (code) => rooms.get(code),
    /** The longest wait between steps lately, in ms (17 is perfect), and the share of the time spent on matches. */
    get strain() { return { gap: Math.round(Math.max(...worst)), load: Math.round(load * 100) / 100 }; },
    get size() { return rooms.size; },
    get people() { return [...rooms.values()].reduce((n, r) => n + r.guests.size, 0); },
    /** Matches anyone may join, fullest first. */
    listed() { return [...rooms.values()].filter((r) => r.open && r.guests.size).map((r) => r.about()).sort((a, b) => b.people - a.people); },
    /** What an account is doing, if it is in a match. The code only if anyone may join. */
    where(id) {
      for (const r of rooms.values()) if ([...r.guests.values()].some((p) => p.id === id)) { const { code, ...rest } = r.about(); return { doing: rest.playing ? 'playing' : 'lobby', ...rest, ...(r.open ? { code } : {}) }; }
      return null;
    },
    /** by: who is asking, only to stop one person taking every match there is. Never stored. */
    create(by = '', each = Infinity) {
      if (rooms.size >= most || [...rooms.values()].filter((r) => r.by === by).length >= each) return null;
      let code;
      do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
      const room = new Room(code, accounts, setups, records);
      room.by = by;
      rooms.set(code, room);
      return room;
    },
    close() { clearInterval(timer); for (const r of rooms.values()) r.close(); rooms.clear(); },
  };
}
