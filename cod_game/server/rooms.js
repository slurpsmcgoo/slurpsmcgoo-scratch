// Matches run on the server. A room is the same Host that a player's device would run,
// but with nobody playing on it: everyone is a guest, and one of them is in charge.
import { randomInt } from 'node:crypto';
import { MAPS, mapById } from '../maps.js';
import { Host, SEATS, cleanName } from '../online.js';
import { BREATHER, LISTS, upNext } from '../lists.js';
import { RANKED, played, standard } from '../rules.js';
import { LEVELS, conclude } from '../sim.js';
import { fought } from '../fights.js';
import { codOf, count, newTally, reckon, triedIn } from '../stats.js';
import { isMade, openMade } from '../made.js';
import { arenaFor } from './ranked.js';

const DT = 1 / 60;
const IDLE = { x: 0, z: 0, yaw: 0, pitch: 0 };
const NEVER_USED = 10e3; // how long a room nobody has sat down in is kept
const EMPTY_FOR = 120e3; // an empty room is kept this long, so people can come back
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
const CHATTY = ['wear', 'swap', 'plan', 'open', 'start', 'map', 'bots'];
const FASTEST = 40; // metres a second: more than any slide or rocket gives

export class Room extends Host {
  constructor(code, accounts, setups = null, records = null, mades = null) {
    super({ name: '', bots: true, level: 'medium', headless: true, tour: true });
    Object.assign(this, { code, accounts, setups, records, mades, brought: null, setup: null, left: 0, empty: Date.now(), used: false, open: true, tallies: new Map(), fights: new Map(), noted: 0 });
  }
  /** For the list of matches: nothing that isn't on everyone's screen in there. */
  about() {
    const { rules, map } = this.playing && !this.g.winner ? this : { rules: this.next?.rules ?? this.rules, map: this.next?.map ?? this.map };
    return { code: this.code, host: this.guests.get(this.boss)?.name ?? '', mode: rules.mode, map, ...(isMade(map) ? { made: mapById(map).name } : {}), ...(this.kind ? { ranked: this.kind } : {}), ...(this.list ? { list: this.list } : {}), ...(this.bots ? { level: this.level } : {}), ...(played(rules).hard ? { hard: rules.hard } : {}), ...(!this.list && !this.kind && !standard(rules) ? { own: true } : {}), people: this.guests.size, most: this.list ? LISTS[this.list].most : SEATS, playing: this.playing && !this.g.winner, ...(this.playing && !this.g.winner && this.setup?.shared && !this.setup.made ? { setup: this.setup.name } : {}) };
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
    const { doc } = this.g.map;
    if (doc) try { this.setup = this.mades?.played(doc, this.guests.size, this.guests.get(this.boss)?.id) ?? null; } catch (err) { console.error('made', err); }
    if (this.setup) this.tell({ k: 'setup', ...this.setup });
  }
  /** The halo is for the owner's account alone, and the goggles for the first ones. */
  fitting(skin, who) { return this.accounts.dressed(super.fitting(skin, who), who?.id); }
  everyone(seat) { return { ...super.everyone(seat), open: this.open }; }
  hear(seat, m) {
    if (CHATTY.includes(m.k)) { // these go out to everyone, so nobody may send them by the hundred
      const p = this.guests.get(seat), now = Date.now();
      p.say = Math.min(20, (p.say ?? 20) + ((now - (p.said ?? now)) / 1000) * 5);
      p.said = now;
      if (p.say < 1) return;
      p.say--;
    }
    if (m.k === 'bots') { if (seat === this.boss) this.setBots(m.n); return; }
    if (m.k === 'open' && seat === this.boss) { this.open = !!m.open; this.pals = m.pals === true; /* not on the list, but friends may come */ return this.tell(this.everyone()); }
    if (seat === this.boss && (!this.playing || this.g.winner)) {
      const map = MAPS.some((q) => q.id === m.map) || (this.brought && this.brought.id === m.map) ? m.map : 'flats';
      if (m.k === 'start') return this.begin(m.setup, typeof m.level === 'string' && Object.hasOwn(LEVELS, m.level) ? m.level : 'medium', !!m.bots, map, m.rules);
      if (m.k === 'plan') return this.plan(m.rules, map);
      if (m.k === 'map') { // an arena somebody made: built here, so that it is what everybody plays on. It takes a moment, so not many at once
        const p = this.guests.get(seat);
        if ((p.say -= 9) < 0) return;
        try { this.brought = openMade(m.doc) ?? this.brought; } catch (err) { console.error('map', err); }
        return;
      }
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
      const done = reckon(t, seconds, ended, won, triedIn(g, !!this.kind));
      if (ended && won && this.kind === 'school' && e.sums?.asked >= 6 && e.sums.right === e.sums.asked) done.facts['best.perfect'] = 1; // the scholar's cap
      this.accounts.cooked?.(codOf(done.facts));
      const total = this.accounts.record(t.id, done);
      if (ended && total !== null) t.link.send({ k: 'earned', points: done.points, total });
    } catch (err) { console.error('stats', err); } // the match goes on
  }
  step(input, dt) {
    const was = this.g.winner, ev = super.step(input, dt);
    for (const e of ev) if (e.type === 'wave' && e.what === 'start' && !this.g.road && standard(this.g.rules) && !this.g.map.doc) this.reached(e.n);
    if (!was) count(this.tallies, ev, this.g.ents, this.g.teams, standard(this.g.rules) && !this.g.map.doc);
    if (!was) fought(this.fights, ev, this.g);
    if (this.fights.size && ((!was && this.g.winner) || ++this.noted > 3600)) this.note();
    if (!was && this.g.winner) for (const seat of [...this.tallies.keys()]) this.bank(seat, true);
    return ev;
  }
  /** A wave has begun: is it the furthest anyone has been here? */
  reached(n) {
    const people = [...this.guests.values()], ids = people.map((p) => p.id).filter(Boolean);
    try { this.records?.reach(this.g.map.id, ['easy', 'medium'].includes(this.level) ? this.level : 'hard', n, ids, people.length - ids.length); } catch (err) { console.error('record', err); }
  }
  /** Add up which weapons won, once a minute and at the end. */
  note() {
    this.noted = 0;
    try { this.accounts.fought?.(this.g.map.id, this.fights); } catch (err) { console.error('fights', err); }
    this.fights.clear();
  }
  close() { this.note(); for (const seat of [...this.tallies.keys()]) this.bank(seat, false); super.close(); }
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

const AWAKE = 60; // messages sent while swimming, in a whole match, below which somebody isn't there: two or three seconds of it
const LONELY = 10e3; // how long one that runs itself is kept with nobody in it
/** One of the matches that run by themselves (`lists.js`): anyone may join at any time, nobody is in charge, and one follows another. */
export class ListRoom extends Room {
  constructor(code, accounts, records, list, level = 'medium') {
    super(code, accounts, null, records);
    Object.assign(this, { list, level, over: 0 });
    this.next = upNext(list);
  }
  get room() { return LISTS[this.list].most - this.guests.size; }
  admit(m, link) { return this.room > 0 ? super.admit(m, link) : null; }
  everyone(seat) { const all = super.everyone(seat); this.boss = -1; return { ...all, boss: -1 }; }
  hear(seat, m) {
    const p = this.guests.get(seat);
    if (m.k === 'at' && Math.abs(m.vx) + Math.abs(m.vz) > 2) p.swum = (p.swum ?? 0) + 1;
    if (m.k === 'quiz' || (this.list === 'party' && m.k === 'fire')) p.swum = (p.swum ?? 0) + AWAKE / 4; // or answers, or plays along
    super.hear(seat, m);
  }
  /** These never end, so a phone that is left on would keep one going all night: whoever sat still for the whole of the last match has to go. */
  rouse() {
    for (const p of [...this.guests.values()]) {
      if (p.since && !(p.swum >= AWAKE)) { p.link.send({ k: 'no', why: 'idle' }); p.link.close(); }
      Object.assign(p, { since: true, swum: 0 });
    }
  }
  /** Returns false once it isn't needed. */
  tend(now = Date.now()) {
    if (!this.guests.size) return now - this.empty < LONELY;
    if (this.playing && !this.g.winner) return true;
    if (this.playing) {
      if (!this.over) { this.over = now; const { rules, map } = upNext(this.list, this); this.plan(rules, map); }
      if (now - this.over < BREATHER * 1000) return true;
    }
    this.over = 0;
    this.rouse();
    if (!this.guests.size) return true;
    this.start(this.level, true, this.next.map, this.next.rules);
    return true;
  }
}

const GATHER = 12e3; // how long to wait for everyone who was called
const READY = 30e3; // how long everybody has to say they are ready
const AFTER = 30e3; // and how long people may look at the result
/** A ranked match. Only those it was made for get in, it starts by itself, and leaving early is losing. */
export class RankedRoom extends Room {
  constructor(code, accounts, ranked, kind, who) {
    super(code, accounts);
    Object.assign(this, { ranked, kind, called: new Map(who.map((p) => [p.id, p])), quit: [], made: Date.now(), over: 0, open: false, bots: false, tour: false, met: 0, eager: new Set(), said: '' });
  }
  admit(m, link) {
    const me = this.accounts.whose(m.token);
    if (!me || !this.called.has(me.id) || this.playing || [...this.guests.values()].some((p) => p.id === me.id)) return null;
    return { link, name: me.name, id: me.id, level: Number.isInteger(m.level) ? Math.max(1, Math.min(999, m.level)) : 1 }; // the level is only shown
  }
  hear(seat, m) {
    if (m.k === 'ready') { if (this.met && !this.playing) this.eager.add(seat); return; }
    if (!['swap', 'plan', 'open', 'start', 'map', 'bots'].includes(m.k)) super.hear(seat, m);
  }
  /** Everyone sees who else is here, and says when they are ready. Then it starts. Leaving before that costs nothing. Returns false once the room has done its work. */
  tend(now = Date.now()) {
    if (this.playing) {
      if (this.g.winner) this.over ||= now;
      return !this.over || (now - this.over < AFTER && this.guests.size > 0);
    }
    if (this.met) return this.muster(now);
    const here = this.guests.size, late = now - this.made > GATHER;
    if (here === this.called.size || (late && here >= Math.max(2, RANKED[this.kind].least))) { Object.assign(this, { met: now, arena: arenaFor(this.kind) }); this.muster(now); }
    else if (late) { this.tell({ k: 'off' }); return false; } // somebody didn't come: the rest look again
    return true;
  }
  /** Wait until all who are here are ready. Those who aren't in time have to go. */
  muster(now) {
    const seats = [...this.guests.keys()], set = (list) => list.filter((s) => this.eager.has(s));
    for (const s of this.eager) if (!this.guests.has(s)) this.eager.delete(s);
    if (seats.length < 2) { this.tell({ k: 'off' }); return false; }
    if (set(seats).length === seats.length) { this.go(); return true; }
    if (now - this.met > READY) {
      for (const s of seats) if (!this.eager.has(s)) { const { link } = this.guests.get(s); link.send({ k: 'off', why: 'slow' }); link.close(); }
      if (set(seats).length >= 2) { if (this.guests.size === set(seats).length) this.go(); return now - this.met < READY + 5e3 || this.playing; }
      this.tell({ k: 'off' });
      return false;
    }
    const said = `${seats} ${set(seats)}`;
    if (said !== this.said) { this.said = said; this.tell({ k: 'meet', kind: this.kind, map: this.arena, left: Math.ceil((READY - now + this.met) / 1000), ready: set(seats), who: this.cards() }); }
    return true;
  }
  /** What to show of each: how they play, their rating and their level. */
  cards() { return [...this.guests].map(([seat, p]) => { const { touch } = this.called.get(p.id), r = this.ranked.of(p.id, this.kind, touch); return { seat, touch, rating: Math.round(r.rating), games: r.games, level: p.level }; }); }
  go() {
    const { rules } = RANKED[this.kind];
    this.start('hard', false, this.arena, rules);
    for (const seat of this.guests.keys()) this.g.ents[seat].shield = 3;
    this.tell({ k: 'versus', kind: this.kind, who: this.cards() });
  }
  vacate(seat) {
    const id = this.tallies?.get(seat)?.id, e = this.g?.ents[seat], left = this.playing && this.g.t > 0 && !this.g.winner && id && !this.guests.has(seat);
    if (left) this.quit.push({ id, touch: this.called.get(id).touch, score: e.score, quit: true });
    super.vacate(seat);
    if (!left || this.guests.size > 1) return;
    const last = this.guests.keys().next().value;
    if (last !== undefined) { conclude(this.g, this.g.ents[last]); this.bank(last, true); this.step(IDLE, DT); } // the win goes with their stats as well
  }
  settle() {
    if (this.settled) return;
    this.settled = true;
    const people = [...this.guests].map(([seat, p]) => ({ id: p.id, touch: this.called.get(p.id).touch, score: this.g.ents[seat].score, quit: false }));
    try {
      const done = this.ranked.rate(this.kind, [...people, ...this.quit]);
      for (const p of this.guests.values()) if (done[p.id]) p.link.send({ k: 'rated', kind: this.kind, ...done[p.id] });
    } catch (err) { console.error('ranked', err); }
  }
}

const FULL = 0.6; // past this share of the time spent on matches, none of those that run themselves are added: people get bots on their own device

export function openRooms(accounts, { most = 30, setups = null, records = null, ranked = null, mades = null } = {}) {
  const rooms = new Map();
  let last = performance.now();
  let worst = [0, 0], minute = 0, busy = 0, load = 0; // for /health: the longest gap between steps, and how hard it is working
  const timer = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000;
    last = now;
    worst[1] = Math.max(worst[1], dt * 1000);
    if ((minute += dt) > 30) { load = busy / minute; worst = [worst[1], 0]; minute = busy = 0; }
    for (const [code, room] of rooms) {
      if (room.tend && !room.tend()) { room.close(); rooms.delete(code); continue; }
      if (room.guests.size) Object.assign(room, { empty: Date.now(), used: true });
      else if (Date.now() - room.empty > (room.used ? EMPTY_FOR : NEVER_USED)) { rooms.delete(code); continue; }
      if (!room.playing || !room.guests.size) continue;
      try { room.run(dt); } catch (err) { console.error('room', code, err); room.close(); rooms.delete(code); } // one bad match mustn't end the rest
    }
    busy += (performance.now() - now) / 1000;
  }, 1000 / 60);
  const newCode = () => { let code; do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code)); return code; };
  return {
    /** A ranked match for these people. Returns its code. */
    match(kind, who) { if (rooms.size >= most) return null; const code = newCode(); rooms.set(code, new RankedRoom(code, accounts, ranked, kind, who)); return code; },
    get: (code) => rooms.get(code),
    /** The longest wait between steps lately, in ms (17 is perfect), and the share of the time spent on matches. */
    get strain() { return { gap: Math.round(Math.max(...worst)), load: Math.round(load * 100) / 100 }; },
    get size() { return rooms.size; },
    get people() { return [...rooms.values()].reduce((n, r) => n + r.guests.size, 0); },
    /** Matches anyone may join, fullest first. */
    listed() { return [...rooms.values()].filter((r) => r.open && r.guests.size).map((r) => r.about()).sort((a, b) => b.people - a.people); },
    /** What an account is doing, if it is in a match. The code only if anyone may join. */
    where(id) {
      for (const r of rooms.values()) if ([...r.guests.values()].some((p) => p.id === id)) { const { code, ...rest } = r.about(); return { doing: rest.playing ? 'playing' : 'lobby', ...rest, ...(r.open || r.pals ? { code } : {}) }; }
      return null;
    },
    /** A match that runs by itself: the one of this kind with the most people that has room, or a new one. 'any': of any kind,
     *  or one that somebody hosts and lists, if it is going on with the usual rules; and if there is nobody anywhere, a quick fight.
     *  level: only with bots that good. Without one, as pages from before that was asked, any will do.
     *  Null if there is none and the server has enough to do. */
    play(list, level = null) {
      const all = [...rooms.values()].sort((a, b) => b.guests.size - a.guests.size), runs = all.filter((r) => r.list && r.room > 0 && (!level || r.level === level) && (list === 'any' ? r.guests.size : r.list === list));
      const hosted = list === 'any' && all.find((r) => !r.list && !r.kind && r.open && r.guests.size && r.guests.size < SEATS && r.playing && (!level || r.level === level) && !r.g.winner && !r.g.map.doc && standard(r.rules));
      if (runs[0] || hosted) return runs[0] ?? hosted;
      if (list === 'any') return this.play('quick', level);
      if (rooms.size >= most || load > FULL) return null;
      const code = newCode(), room = new ListRoom(code, accounts, records, list, level ?? 'medium');
      rooms.set(code, room);
      return room;
    },
    /** by: who is asking, only to stop one person taking every match there is. Never stored. */
    create(by = '', each = Infinity) {
      if (rooms.size >= most || [...rooms.values()].filter((r) => r.by === by).length >= each) return null;
      const code = newCode();
      const room = new Room(code, accounts, setups, records, mades);
      room.by = by;
      rooms.set(code, room);
      return room;
    },
    close() { clearInterval(timer); for (const r of rooms.values()) r.close(); rooms.clear(); },
  };
}
