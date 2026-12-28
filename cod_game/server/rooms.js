// Matches run on the server. A room is the same Host that a player's device would run,
// but with nobody playing on it: everyone is a guest, and one of them is in charge.
import { randomInt } from 'node:crypto';
import { MAPS } from '../maps.js';
import { Host, cleanName } from '../online.js';
import { LEVELS } from '../sim.js';

const DT = 1 / 60;
const IDLE = { x: 0, z: 0, yaw: 0, pitch: 0 };
const EMPTY_FOR = 120e3; // an empty room is kept this long, so people can come back
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
const FASTEST = 40; // metres a second: more than any slide or rocket gives

export class Room extends Host {
  constructor(code, accounts) {
    super({ name: '', bots: true, level: 'medium', headless: true });
    Object.assign(this, { code, accounts, left: 0, empty: Date.now() });
  }
  admit(m, link) {
    const me = this.accounts.whose(m.token);
    if (me && [...this.guests.values()].some((p) => p.id === me.id)) return { link, name: `${me.name} 2`.slice(0, 12), id: null }; // a second device of theirs
    if (me) return { link, name: me.name, id: me.id };
    const name = cleanName(m.name);
    return { link, name: this.accounts.taken(name) ? `guest ${name}`.slice(0, 12) : name, id: null };
  }
  hear(seat, m) {
    if (seat === this.boss && (!this.playing || this.g.winner)) {
      if (m.k === 'start') return this.start(LEVELS[m.level] ? m.level : 'medium', !!m.bots, MAPS.some((q) => q.id === m.map) ? m.map : 'flats', m.rules);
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

export function openRooms(accounts, { most = 30 } = {}) {
  const rooms = new Map();
  let last = performance.now();
  const timer = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000;
    last = now;
    for (const [code, room] of rooms) {
      if (room.guests.size) room.empty = Date.now();
      else if (Date.now() - room.empty > EMPTY_FOR) { rooms.delete(code); continue; }
      if (!room.playing || !room.guests.size) continue;
      try { room.run(dt); } catch (err) { console.error('room', code, err); room.close(); rooms.delete(code); } // one bad match mustn't end the rest
    }
  }, 1000 / 60);
  return {
    get: (code) => rooms.get(code),
    get size() { return rooms.size; },
    get people() { return [...rooms.values()].reduce((n, r) => n + r.guests.size, 0); },
    create() {
      if (rooms.size >= most) return null;
      let code;
      do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
      const room = new Room(code, accounts);
      rooms.set(code, room);
      return room;
    },
    close() { clearInterval(timer); for (const r of rooms.values()) r.close(); rooms.clear(); },
  };
}
