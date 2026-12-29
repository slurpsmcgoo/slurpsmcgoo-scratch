// Online matches. One player's device hosts: it runs the only real match (sim.js) and
// tells everyone what happened. Guests move their own cod straight away, and see the
// others a moment in the past, so everything stays smooth. No DOM and no networking
// here: a link is anything with send(message, fast), onMessage, onClose and close().
// fast messages may be lost or arrive out of order; the others always arrive.
import { groundAt, mapById } from './maps.js';
import { openMade } from './made.js';
import { cleanBoard, isId, mergeBoards, settle } from './rank.js';
import { KINDS as BREEDS, FIRST, LOOKS } from './zombies.js';
import { cleanRules } from './rules.js';
import { cleanSkin } from './skin.js';
import { volley } from './copter.js';
import { HOLE } from './salvo.js';
import { BOUNCES, CHUNK, NAMES, WEAPONS, act, blastOn, blow, bury, call, strikeAt, chargeOf, createGame, dropFlag, dropKegs, empty, fire, gunning, flyNades, flyShots, give, heading, isPick, kindOf, kit, numberOf, offered, swapGun, push, rail, restock, shove, sitOut, slap, spawn, step, tick, toss, usable, hop, party, strike } from './sim.js';

export const VERSION = 39; // raise when the messages change
export const SEATS = 32;
const MOST_GUESTS = 7; // the host's phone sends everything to each of them
export const DELAY = 0.1; // seconds guests see other cod in the past, at the least
const MOST_DELAY = 0.3; // and at the most, when messages arrive unevenly
const SEND_EVERY = 0.05;
const MAX_REWIND = 0.5;

const num = (v, lo, hi) => (typeof v === 'number' && v >= lo && v <= hi ? v : null);
/** Weapon, charging and sliding in one small number. */
const pose = (e) => (e.w & 7) + (e.w > 7 ? 128 : 0) + (e.charge > 0 ? 8 : 0) + (e.slide > 0 ? 16 : 0) + (e.deep ? 32 : 0); // up to sixteen weapons; 64 is a trigger, see below
const holding = (p) => { const w = (p & 7) + (p & 128 ? 8 : 0); return WEAPONS[w] ? w : 0; };
/** The same thing with its numbers cut to the millimetre. */
/** The copter's shots bursting on walls and ground: a hundred a second, so each device works them out for itself. */
const burstsOnly = (e) => e.type === 'splat' && !!e.pop && e.id === -1;
const slim = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(slim) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, slim(x)])) : v);
const r2 = (v) => Math.round(v * 100) / 100;
/** Everyone's place and state, 20 bytes each, as text. It goes out twenty times a second. */
const EACH = 20, OFF = 255;
export function packAll(all) {
  const ents = all.slice(0, all.findLastIndex((e) => !e.off) + 1); // nothing about the empty seats at the end
  const v = new DataView(new ArrayBuffer(ents.length * EACH)), byte = (n) => Math.max(0, Math.min(254, Math.round(n)));
  ents.forEach((e, i) => {
    const o = i * EACH;
    if (e.off) return v.setUint8(o + 10, OFF);
    [e.x * 100, e.y * 100, e.z * 100, Math.atan2(Math.sin(e.yaw), Math.cos(e.yaw)) * 1e4, e.pitch * 1e4].forEach((n, k) => v.setInt16(o + k * 2, Math.max(-32768, Math.min(32767, Math.round(n)))));
    v.setUint8(o + 10, byte(e.hp * 40));
    v.setUint16(o + 11, e.dead ? Math.max(1, Math.min(65535, Math.round(e.dead * 100))) : 0);
    [e.shield * 50, e.armor * 40, pose(e)].forEach((n, k) => v.setUint8(o + 13 + k, byte(n)));
    v.setUint8(o + 16, byte(e.score));
    v.setUint8(o + 17, byte(e.lost));
    v.setUint16(o + 18, e.life & 65535);
  });
  return btoa(String.fromCharCode(...new Uint8Array(v.buffer)));
}
/** And back: [x, y, z, yaw, pitch, hp, dead, shield, score, lost, life, pose, armor] each, or 0. null if it isn't right. */
export function unpackAll(text) {
  if (typeof text !== 'string' || text.length > Math.ceil((SEATS * EACH) / 3) * 4) return null;
  let raw;
  try { raw = atob(text); } catch { return null; }
  if (raw.length % EACH || raw.length > SEATS * EACH) return null;
  const v = new DataView(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer);
  return Array.from({ length: SEATS }, (_, i) => {
    const o = i * EACH, n = (k) => v.getUint8(o + k);
    if (o >= raw.length || n(10) === OFF) return 0;
    return [v.getInt16(o) / 100, v.getInt16(o + 2) / 100, v.getInt16(o + 4) / 100, v.getInt16(o + 6) / 1e4, v.getInt16(o + 8) / 1e4, n(10) / 40, v.getUint16(o + 11) / 100, n(13) / 50, n(16), n(17), v.getUint16(o + 18), n(15), n(14) / 40];
  });
}
/** A shot, as a short list: a minigun sends sixteen a second to everyone. */
const KIND = ['rocket', 'big', 'plate', 'edge', 'tight', 'mini', 'smg', 'spit'];
export const packShot = ({ id, shot: s }) => ({ type: 'shot', s: [id, s.id, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.vz), r2(s.life), Math.round(s.spin * 10) / 10, KIND.reduce((n, k, i) => n + (s[k] ? 1 << i : 0), 0)] });
/** And back. Anything that isn't right fails the check for shots. */
export function unpackShot({ s }) {
  if (!Array.isArray(s) || s.length !== 11 || !s.every(Number.isFinite)) return { type: 'nonsense' };
  const [id, n, x, y, z, vx, vy, vz, life, spin, kind] = s, shot = { id: n, by: id, x, y, z, vx, vy, vz, life, spin };
  KIND.forEach((k, i) => { if ((kind >> i) & 1) shot[k] = true; });
  if (shot.plate) shot.left = BOUNCES;
  return { type: 'shot', id, shot };
}
/** Names come from strangers: keep them short and plain. */
export const cleanName = (s) => String(s ?? '').replace(/[^\p{L}\p{N} '._-]/gu, '').trim().slice(0, 12) || 'Mystery cod';

/** Which saved settings a match uses, for rating it afterwards. */
const cleanSetup = (m) => (typeof m.id === 'string' && m.id.length <= 20 && typeof m.name === 'string' ? { id: m.id, name: m.name.slice(0, 24), by: cleanName(m.by), shared: m.shared === true, ...(m.made === true ? { made: true } : {}) } : null);

export class Host {
  /** changed() is called when someone sits down or leaves. seed is for repeatable tests.
   *  headless: nobody plays on this device (the server), so seat 0 is open to guests too.
   *  id and board are for rankings; ranked(board, change) is called when they are updated. */
  constructor({ headless = false, skin = null, id, board = {}, ranked = () => {}, name, level = 'medium', bots = true, seed, map = 'flats', rules, changed = () => {} }) {
    Object.assign(this, { headless, skin: cleanSkin(skin), boss: -1, id, board, ranked, sides: headless ? {} : { 0: 0 }, name: cleanName(name), level, bots, seed, map, rules: cleanRules(rules), changed, playing: false, guests: new Map(), wait: 0, seat: 0, tick: 0 });
    this.build();
  }
  build() {
    this.g = createGame({ level: this.level, open: !this.bots, map: this.map, rules: this.rules, seats: SEATS, sides: this.sides, seed: this.seed ?? (Math.random() * 1e9) | 0 });
    Object.assign(this.g.ents[0], { name: this.name, skin: this.skin });
    if (this.headless && !this.guests.has(0)) this.vacate(0);
    for (const [seat, p] of this.guests) this.sit(seat, p);
  }
  /** Nobody sits here now: a bot takes over, or it stays empty. */
  vacate(seat) {
    const e = this.g.ents[seat];
    e.skin = null;
    if (this.g.wave && seat >= FIRST) return bury(e);
    if (!this.bots || seat >= this.g.rules.cods) return empty(e);
    Object.assign(e, { remote: false, bot: true, name: seat ? NAMES[seat - 1] : 'Codbert', score: 0, lost: 0 });
    spawn(this.g, e);
    sitOut(this.g, e);
  }
  sit(seat, p) {
    const e = this.g.ents[seat];
    if (this.sides[seat] === undefined) { // new: the smaller side, counting people only
      const all = Object.values(this.sides);
      this.sides[seat] = this.playing && !e.off ? e.team : +(all.filter((t) => t === 0).length > all.filter((t) => t === 1).length);
    }
    dropFlag(this.g, e);
    Object.assign(e, { zombie: false, big: 1, bot: false, remote: true, name: p.name, skin: p.skin, copter: false, salvo: 0, slump: 0, score: 0, lost: 0, team: this.sides[seat] });
    spawn(this.g, e);
    sitOut(this.g, e);
  }
  roster() { return this.g.ents.map((e) => [e.name, e.off ? 0 : e.bot ? 1 : 2, e.team, e.zombie ? 0 : e.skin ?? 0, ...(e.zombie ? [1] : [])]); }
  /** Someone changes sides. Only between matches. */
  swap(seat) {
    if (this.sides[seat] === undefined || (this.playing && !this.g.winner)) return;
    this.sides[seat] = 1 - this.sides[seat];
    this.g.ents[seat].team = this.sides[seat];
    this.tell(this.everyone());
    this.changed('');
  }
  /** What somebody may wear. */
  fitting(skin) { return cleanSkin(skin); }
  /** Someone has changed how they look. */
  wear(seat, skin) {
    const p = seat || this.headless ? this.guests.get(seat) : this;
    p.skin = this.fitting(skin, p);
    this.g.ents[seat].skin = p.skin;
    this.tell(this.everyone());
    this.changed('');
  }
  /** Let guests see what is being set up. */
  plan(rules, map) { this.next = { rules: cleanRules(rules), map }; this.hold(map); this.tell({ k: 'plan', ...this.next }); }
  /** An arena somebody made has to be there before it is named. Each guest is sent it once; keeping it here stops it being forgotten. */
  hold(id) {
    const map = mapById(id);
    if (!map.doc) return;
    this.held = [map, ...(this.held ?? []).filter((m) => m !== map)].slice(0, 2);
    for (const p of this.guests.values()) this.show(p, map);
  }
  show(p, map) { if (map?.doc && !p.seen?.includes(map.id)) { p.seen = [map.id, ...(p.seen ?? [])].slice(0, 2); p.link.send({ k: 'map', doc: map.doc }); } }
  tell(message, fast, except) { for (const [seat, p] of this.guests) if (seat !== except) p.link.send(message, fast); }

  /** What to call someone, and who they are for the rankings. */
  admit(m, link) { return { link, name: cleanName(m.name), id: isId(m.id) ? m.id : null }; }
  /** Everyone's names, and on a server, who is in charge: whoever has been here longest. */
  everyone() { if (this.headless) this.boss = this.guests.keys().next().value ?? -1; return { k: 'who', who: this.roster(), boss: this.boss }; }

  /** Someone has connected. They get a seat once they say hello. */
  accept(link) {
    let seat = -1;
    link.onMessage((m) => {
      if (!m || typeof m !== 'object') return;
      if (m.k === 'hello' && seat < 0) {
        const free = Array.from({ length: this.headless ? SEATS : MOST_GUESTS }, (_, i) => i + (this.headless ? 0 : 1)).find((i) => !this.guests.has(i));
        if (m.v !== VERSION || free === undefined) { link.send({ k: 'no', why: m.v !== VERSION ? 'version' : 'full' }); setTimeout(() => link.close(), 500); return; }
        const who = this.admit(m, link);
        if (!who) { link.send({ k: 'no', why: 'nobody' }); setTimeout(() => link.close(), 500); return; }
        seat = free;
        const p = { ...who, skin: this.fitting(m.skin, who) };
        this.guests.set(seat, p);
        this.sit(seat, p);
        const news = this.everyone();
        for (const m of [this.next?.map, this.map]) if (m) this.show(p, mapById(m));
        link.send({ k: 'hi', seat, boss: this.boss, code: this.code, level: this.level, map: this.map, rules: this.g.rules, playing: this.playing, t: this.g.t, who: this.roster(), next: this.next, digs: this.playing ? this.g.map.digs.flatMap(([x, y, z, power]) => [x, y, z, power / this.g.rules.dig]) : [] });
        if (!this.headless) {
          this.board = mergeBoards(this.board, cleanBoard(m.board, cleanName));
          this.ranked(this.board, null);
          this.tell({ k: 'ranks', board: this.board });
        }
        if (this.playing && !this.g.ents[seat].dead) link.send(this.placing(seat));
        this.tell(news, false, seat);
        this.changed(`${p.name} joined`);
      } else if (seat >= 0 && this.guests.get(seat)?.link === link) this.hear(seat, m);
    });
    link.onClose(() => {
      if (seat < 0 || this.guests.get(seat)?.link !== link) return;
      const { name } = this.guests.get(seat);
      this.guests.delete(seat);
      delete this.sides[seat];
      const e = this.g.ents[seat];
      dropFlag(this.g, e);
      this.vacate(seat);
      this.tell(this.everyone());
      this.changed(`${name} left`);
    });
  }
  placing(seat) { const e = this.g.ents[seat]; return { k: 'ev', t: this.g.t, ev: [{ type: 'spawn', id: seat, x: e.x, z: e.z, yaw: e.yaw, life: e.life }] }; }

  /** A guest reports where it is, or that it fired. Trust it, within reason. */
  hear(seat, m) {
    const e = this.g.ents[seat];
    if (m.k === 'ping') return this.guests.get(seat).link.send({ k: 'pong', at: num(m.at, 0, 1e9) }, true);
    if (m.k === 'wear') return this.wear(seat, m.skin);
    if (m.k === 'swap') return this.swap(seat === this.boss && Number.isInteger(m.seat) ? m.seat : seat);
    if (!this.playing || e.dead || m.life !== e.life) return;
    const { size } = this.g.map;
    const x = num(m.x, -size, size), y = num(m.y, -1, 60), z = num(m.z, -size, size), yaw = num(m.yaw, -1e4, 1e4), pitch = num(m.pitch, -1.6, 1.6);
    if (x === null || y === null || z === null || yaw === null || pitch === null) return;
    if (m.k === 'at' && m.n > (this.guests.get(seat).n ?? -1)) {
      this.guests.get(seat).n = m.n;
      Object.assign(e, { nx: x, ny: y, nz: z, yaw, pitch, vx: num(m.vx, -40, 40) ?? 0, vz: num(m.vz, -40, 40) ?? 0, w: holding(m.p), slide: m.p & 16 ? 0.15 : 0 });
      if (gunning(this.g, e)) this.g.copter.trigger = !!(m.p & 64);
    } else if (['fire', 'charge', 'rail', 'slap', 'toss', 'call', 'salvo', 'grab'].includes(m.k)) {
      const { g } = this;
      const w = Number.isInteger(m.w) && WEAPONS[m.w] ? m.w : 0;
      const dir = heading(yaw, pitch);
      const ago = Math.max(0, Math.min(MAX_REWIND, g.t - (num(m.t, 0, 1e6) ?? g.t)));
      Object.assign(e, { x, y, z, nx: x, ny: y, nz: z, yaw, pitch });
      if (party(g) && m.k !== 'rail') { // only on a note of that instrument, and once for each
        const step = num(m.t, g.t - 1.5, g.t + 0.2) === null ? -1 : g.song.stepAt(m.t);
        if (!['fire', 'charge'].includes(m.k) || step <= (e.beat ?? -1) || (m.k === 'charge') !== (w === 1) || !g.song.cue(w, step)) return;
        Object.assign(e, { w, beat: step, fired: Number.isInteger(m.n) ? m.n - 1 : e.fired });
        if (strike(g, e, dir, ago) === 'charge') e.primed = g.t;
        return;
      }
      // Messages bunch up on the way, so allow things that are a hair early.
      if (e.w === 6 && w === 6 && m.k === 'fire') { // so fast that being early can't be told from cheating: count them instead
        if (e.due > g.t) return;
        e.due = Math.max(e.due ?? 0, g.t - 0.4) + 0.055;
      }
      if (e.w === w && [7, 9].includes(w) && m.k === 'fire') { if (e.due > g.t) return; e.due = Math.max(e.due ?? 0, g.t - 0.4) + (w === 9 ? 0.115 : 0.065); }
      for (const c of ['cool', 'tossed', 'slapped']) if (e[c] < 0.12) e[c] = 0;
      if (e.reload < 0.3 && e.reload > 0) { e.reload = 0; e.mag = 12; }
      if (m.k === 'toss') toss(g, e, dir);
      if (m.k === 'slap') slap(g, e, ago);
      if (m.k === 'grab') { const lying = offered(g, e, 2.6); if (lying) swapGun(g, e, lying, w); }
      if (m.k === 'call') call(g, e);
      if (m.k === 'salvo') strikeAt(g, e, dir);
      if (m.k === 'fire' && w !== 1 && usable(g, e, w)) { Object.assign(e, { w, deep: !!m.deep, fired: Number.isInteger(m.n) ? m.n - 1 : e.fired }); fire(g, e, dir, ago); }
      if (m.k === 'charge') { e.w = 1; e.deep = !!m.deep; if (fire(g, e, dir)) e.primed = g.t; }
      if (m.k === 'rail' && e.primed !== undefined && g.t - e.primed > chargeOf(e) - 0.25) { e.primed = undefined; rail(g, e, dir, ago); } // no skipping the charge
    }
  }
  start(level = this.level, bots = this.bots, map = this.map, rules = this.rules) {
    Object.assign(this, { level, bots, map, rules: cleanRules(rules), playing: true });
    for (const p of this.guests.values()) p.n = -1;
    this.hold(map);
    this.build();
    this.g.events.length = 0;
    this.tell({ k: 'go', level, map, rules: this.rules, who: this.roster() });
    for (const seat of this.guests.keys()) this.guests.get(seat).link.send(this.placing(seat));
  }
  /** One step of the match. Returns what happened, for drawing and sound. */
  step(input, dt) {
    const { g } = this;
    for (const seat of this.guests.keys()) { // glide towards the last word from each guest
      const e = g.ents[seat];
      if (e.dead || e.nx === undefined) continue;
      const k = 1 - Math.exp(-25 * dt);
      e.x += (e.nx - e.x) * k; e.y += (e.ny - e.y) * k; e.z += (e.nz - e.z) * k;
      if (Math.hypot(e.nx - e.x, e.nz - e.z) > 3) [e.x, e.y, e.z] = [e.nx, e.ny, e.nz];
    }
    step(g, input, dt);
    const ev = g.events.splice(0);
    for (const e of ev) if (e.type === 'spawn') Object.assign(g.ents[e.id], { nx: undefined });
    const news = ev.filter((e) => !burstsOnly(e));
    if (news.length) this.tell({ k: 'ev', t: slim(g.t), ev: news.map((e) => (['boom', 'chip'].includes(e.type) ? e : e.type === 'shot' ? packShot(e) : slim(e))) }); // blasts exactly: everyone digs the same hole
    if (ev.some((e) => e.type === 'win') && !g.wave) this.settle(); // nobody is ranked for standing together
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait += g.winner && this.headless ? 1 : SEND_EVERY; // nothing much to say once it is over
      this.tell({ k: 'now', n: ++this.tick, t: g.t, e: packAll(g.ents), gold: g.golds.map((s) => +(s.wait > 0)), picks: g.picks.map((s) => Math.ceil(Math.min(99, s.wait))), ...(g.drops.length ? { drops: g.drops.map((s) => [s.id, numberOf(s.kind), s.n, r2(s.x), r2(s.y), r2(s.z)]) } : {}), kegs: g.map.kegs.map((k) => (k.hp > 0 ? (k.fuse > 0 ? 1 : 2) : 0)), cop: g.copter ? [g.copter.by, r2(g.copter.from), g.copter.turn, +g.copter.man] : 0, sal: g.salvo ? [g.salvo.by, r2(g.salvo.from), g.salvo.seed, g.salvo.x, g.salvo.y, g.salvo.z] : 0, wave: g.wave ? [g.wave.n, g.wave.left + g.wave.alive, r2(g.wave.rest)] : 0, teams: g.teams, flags: g.flags.map((f) => [f.by, +f.out, r2(f.x), r2(f.y), r2(f.z)]), bomb: g.bomb ? [g.bomb.round, g.bomb.attack, r2(g.bomb.over), g.bomb.by, r2(g.bomb.x), r2(g.bomb.y), r2(g.bomb.z), g.bomb.planted, r2(g.bomb.fuse), r2(g.bomb.left), g.bomb.who, r2(g.bomb.work), +g.bomb.idle] : 0 }, true);
    }
    return ev;
  }
  /** Rate everyone who was here at the end. */
  settle() {
    const people = [[0, this], ...this.guests].map(([seat, p]) => { const e = this.g.ents[seat]; return { id: p.id, name: p.name, score: e.score, lost: e.lost, team: e.team }; });
    const { board, change } = settle(this.board, people, this.g.won);
    if (!Object.keys(change).length) return;
    this.board = board;
    this.tell({ k: 'ranks', board, change });
    this.ranked(board, change);
  }
  close() { this.tell({ k: 'bye' }); for (const p of this.guests.values()) setTimeout(() => p.link.close(), 300); this.guests.clear(); }
}

/** Things a guest shows for itself without waiting for the host. */
const OWN = ['shot', 'reload', 'toss', 'charge', 'rail', 'slap', 'scatter', 'break', 'zap', 'snipe', 'saw'];

/** Other people's shots reach us late. In a party they are shown on the note they were for. */
const onBeat = (song, e, t) => { const w = { rail: 1, scatter: 3, zap: 5, shot: e.shot?.rocket ? 2 : e.shot?.plate ? 4 : e.shot?.mini ? 6 : 0 }[e.type]; return w === undefined ? t : song.noteBefore(w, t); };

export class Guest {
  /** on: { joined, go, who, gone(why), ranked(board, change), plan(rules, map) }. me: { id, board, skin } */
  constructor(link, name, on, me = {}) {
    Object.assign(this, { link, on, boss: -1, code: '', seat: -1, playing: false, g: null, snaps: [], queue: [], t: 0, quiet: 0, now: 0, delay: DELAY, late: 0, soonest: [Infinity, Infinity], since: 0, ping: 0, n: 0, wait: 0, asked: 0, mine: new Set(), over: false });
    link.onMessage((m) => this.hear(m));
    link.onClose(() => this.end('lost'));
    link.send({ k: 'hello', v: VERSION, name, ...me });
  }
  end(why) {
    if (this.over) return;
    this.over = true;
    this.on.gone(why);
  }
  who(list) {
    if (!Array.isArray(list) || !this.g) return;
    list.slice(0, SEATS).forEach((w, i) => {
      const e = this.g.ents[i];
      Object.assign(e, { name: cleanName(w?.[0]), bot: w?.[1] === 1, team: w?.[2] === 1 ? 1 : 0, skin: cleanSkin(w?.[3]) });
      e.zombie = !!this.g.wave && w?.[4] === 1;
      if (!w?.[1]) empty(e);
      else e.off = false;
    });
    this.on.who();
  }
  fresh(t = 0) {
    this.g = createGame({ seed: 1, map: this.map, rules: this.rules, bots: SEATS - 1 });
    this.g.events.length = 0;
    this.g.guest = true;
    Object.assign(this, { snaps: [], queue: [], t, quiet: 0, soonest: [Infinity, Infinity], since: this.now });
    Object.assign(this.g.ents[this.seat], { bot: false, dead: 1 }); // until the host places us
  }
  hear(m) {
    if (this.over || !m || typeof m !== 'object') return;
    if (m.k === 'hi' && this.seat < 0 && num(m.seat, 0, SEATS - 1) !== null) {
      this.seat = m.seat | 0;
      this.playing = !!m.playing;
      this.boss = num(m.boss, 0, SEATS - 1) ?? -1;
      this.code = typeof m.code === 'string' ? m.code.slice(0, 5) : '';
      this.map = mapById(m.map).id;
      this.rules = cleanRules(m.rules);
      this.fresh(num(m.t, 0, 1e6) ?? 0);
      if (Array.isArray(m.digs) && m.digs.length < 6500 && m.digs.every(Number.isFinite)) for (let i = 0; i + 3 < m.digs.length; i += 4) blow(this.g, m.digs[i], m.digs[i + 1], m.digs[i + 2], false, Math.max(0.1, Math.min(HOLE, m.digs[i + 3])));
      this.who(m.who);
      this.on.joined(this.playing);
      if (m.next) this.on.plan?.(cleanRules(m.next.rules), mapById(m.next.map).id);
    } else if (m.k === 'map') { const map = openMade(m.doc); if (map) this.held = [map, ...(this.held ?? []).filter((q) => q !== map)].slice(0, 2); } // it will be named next
    else if (m.k === 'no') this.end(['full', 'busy', 'spent', 'nobody'].includes(m.why) ? m.why : 'version');
    else if (m.k === 'bye') this.end('closed');
    else if (m.k === 'pong') { if (num(m.at, 0, this.now) !== null) this.ping = this.ping ? this.ping * 0.7 + (this.now - m.at) * 0.3 : this.now - m.at; }
    else if (m.k === 'ranks') this.on.ranked?.(cleanBoard(m.board, cleanName), m.change && typeof m.change === 'object' ? Object.fromEntries(Object.entries(m.change).filter(([id, n]) => isId(id) && Number.isInteger(n))) : null);
    else if (m.k === 'earned') { if (num(m.points, 0, 1e6) !== null && num(m.total, 0, 1e9) !== null) this.on.earned?.(m.points, m.total); }
    else if (['meet', 'versus', 'rated', 'off'].includes(m.k)) this.on.contest?.(m);
    else if (m.k === 'setup') this.setup = cleanSetup(m);
    else if (m.k === 'plan') this.on.plan?.(cleanRules(m.rules), mapById(m.map).id);
    else if (this.seat < 0) return;
    else if (m.k === 'go') { this.playing = true; this.setup = null; this.map = mapById(m.map).id; this.rules = cleanRules(m.rules); this.fresh(); this.who(m.who); this.on.go(); } else if (m.k === 'who') { this.boss = num(m.boss, 0, SEATS - 1) ?? -1; this.open = m.open !== false; this.who(m.who); }
    else if (m.k === 'ev' && Array.isArray(m.ev) && num(m.t, 0, 1e6) !== null) {
      for (const sent of m.ev) { const e = sent?.type === 'shot' ? unpackShot(sent) : sent; if (e && this.sound(e)) this.queue.push({ t: party(this.g) ? onBeat(this.g.song, e, m.t) : m.t, e }); }
      if (party(this.g)) this.queue.sort((a, b) => a.t - b.t);
    } else if (m.k === 'now' && num(m.t, 0, 1e6) !== null) {
      const last = this.snaps.at(-1);
      if (last && m.n <= last.n) return; // late
      const e = unpackAll(m.e);
      if (!e) return;
      this.snaps.push({ ...m, e });
      this.quiet = 0;
      // How late is this one, next to the quickest of the last few seconds? Wait long enough to cover it.
      const took = this.now - m.t;
      if (this.now - this.since > 5) Object.assign(this, { soonest: [this.soonest[1], Infinity], since: this.now });
      this.soonest = this.soonest.map((v) => Math.min(v, took));
      this.late = Math.max(this.late, took - Math.min(...this.soonest));
      if (!last || Math.abs(m.t - this.delay - this.t) > 0.6) this.t = Math.max(0, m.t - this.delay);
      if (this.snaps.length > 40) this.snaps.shift();
    }
  }
  /** Is an event from the host well formed? */
  sound(e) {
    const seat = (v) => Number.isInteger(v) && v >= 0 && v < SEATS;
    const at = (o) => ['x', 'z'].every((k) => Number.isFinite(o[k]));
    if (e.type === 'splat') return at(e) && Number.isFinite(e.y) && seat(e.by) && (e.id === -1 || seat(e.id)) && [undefined, 1, -1].includes(e.eye);
    if (e.type === 'cod') return seat(e.id) && seat(e.by) && (e.ward === undefined || Number.isFinite(e.ward)) && (!['rail', 'deep'].includes(e.how) || [e.at, e.dir].every((v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)));
    if (['rail', 'snipe'].includes(e.type)) return seat(e.id) && ['x', 'y', 'z', 'tx', 'ty', 'tz'].every((k) => Number.isFinite(e[k]));
    if (e.type === 'scatter') return seat(e.id) && ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])) && Array.isArray(e.to) && e.to.length <= 54 && e.to.length % 3 === 0 && e.to.every(Number.isFinite);
    if (e.type === 'streak') return seat(e.id) && Number.isInteger(e.n);
    if (e.type === 'ended') return seat(e.id) && seat(e.who) && Number.isInteger(e.n);
    if (e.type === 'spawn') return seat(e.id) && at(e) && Number.isFinite(e.yaw) && (e.y === undefined || Number.isFinite(e.y)) && Number.isInteger(e.life);
    if (e.type === 'wave') return seat(e.id) && ['start', 'clear', 'lost'].includes(e.what) && Number.isInteger(e.n);
    if (e.type === 'copter') return seat(e.id) && ['give', 'call', 'gone', 'down', 'lies'].includes(e.what) && (e.what !== 'down' || ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])));
    if (e.type === 'salvo') return seat(e.id) && ['give', 'call', 'lies'].includes(e.what) && (e.what !== 'call' || ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])));
    if (['shot', 'cannon'].includes(e.type)) return seat(e.id) && e.shot && seat(e.shot.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'spin', 'id'].every((k) => Number.isFinite(e.shot[k]));
    if (e.type === 'toss') return seat(e.id) && e.nade && seat(e.nade.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'fuse', 'id'].every((k) => Number.isFinite(e.nade[k]));
    if (e.type === 'zap') return seat(e.id) && (e.to === -1 || seat(e.to)) && Number.isFinite(e.heat);
    if (e.type === 'chip') return seat(e.id) && at(e) && Number.isFinite(e.y) && (e.k === undefined || (e.k > 0.1 && e.k <= 1));
    if (e.type === 'clink') return at(e) && Number.isFinite(e.y);
    if (e.type === 'boom') return seat(e.id) && at(e) && Number.isFinite(e.y) && (e.keg === undefined || Number.isInteger(e.keg));
    if (e.type === 'flag') return ['take', 'drop', 'home', 'score'].includes(e.what) && (e.team === 0 || e.team === 1) && (e.id === -1 || seat(e.id));
    if (e.type === 'bomb') return ['start', 'round', 'take', 'drop', 'plant', 'defuse', 'boom'].includes(e.what) && (e.id === -1 || seat(e.id)) && (e.team === undefined || e.team === 0 || e.team === 1) && (e.site === undefined || e.site === 0 || e.site === 1);
    if (e.type === 'pick') return seat(e.id) && isPick(e.kind) && [undefined, true].includes(e.had) && (e.n === undefined || (e.n > 0 && e.n < 1000)) && (e.lost === undefined || !!WEAPONS[e.lost]);
    return ['guard', 'gold', 'reload', 'win', 'charge', 'slap', 'break', 'rush', 'bite', 'saw', 'swell', 'slam', 'rear'].includes(e.type) && seat(e.id);
  }

  step(input, dt) {
    const { g } = this;
    const me = g.ents[this.seat];
    this.quiet += dt;
    this.now += dt;
    this.late = Math.max(0, this.late - dt * 0.012); // forget a bad patch slowly
    this.delay += Math.max(-dt * 0.02, Math.min(dt * 0.25, Math.max(DELAY, Math.min(MOST_DELAY, SEND_EVERY + 0.02 + this.late)) - this.delay));
    if (this.now > this.asked) { this.asked = this.now + 1; this.link.send({ k: 'ping', at: this.now }, true); }
    // Run just behind the host's clock, speeding or slowing a touch to stay there.
    const last = this.snaps.at(-1);
    if (last && this.quiet < 1) {
      const off = this.now - Math.min(...this.soonest) - this.delay - this.t;
      this.t += dt * (1 + Math.max(-0.15, Math.min(0.15, off * 2)));
    }
    g.t = this.t;
    for (const e of g.ents) if (!e.off) tick(e, dt);
    this.others();
    hop(g);

    if (!me.dead && !g.winner && me.life) {
      const place = () => ({ life: me.life, x: r2(me.x), y: r2(me.y), z: r2(me.z), yaw: me.yaw, pitch: me.pitch });
      // Shown at once here; the host decides what it hits.
      act(g, me, input, dt, (k) => this.link.send({ k, w: me.w, n: me.fired, deep: me.deep, ...place(), t: this.t }));
      this.wait -= dt;
      if (this.wait <= 0) {
        this.wait += SEND_EVERY * 0.66;
        this.link.send({ k: 'at', n: ++this.n, ...place(), vx: r2(me.vx), vz: r2(me.vz), p: pose(me) + (gunning(g, me) && g.copter.trigger ? 64 : 0) }, true);
      }
    }
    const ev = g.events.splice(0).filter((e) => OWN.includes(e.type) || ['empty', 'short'].includes(e.type));
    flyShots(g, dt, () => {});
    flyNades(g, dt, () => {});
    dropKegs(g, dt);
    ev.push(...g.events.splice(0).filter(burstsOnly)); // the host reports the other splats
    while (this.queue.length && this.queue[0].t <= this.t) this.happen(this.queue.shift().e, ev);
    return ev;
  }
  /** Put everyone else where they were at this.t. */
  others() {
    const { g, snaps, t } = this;
    while (snaps.length > 2 && snaps[1].t <= t) snaps.shift();
    const a = snaps[0], b = snaps[1] ?? a;
    if (!a) return;
    const f = b.t > a.t ? Math.max(0, Math.min(1.5, (t - a.t) / (b.t - a.t))) : 0; // may run on a little past the last word
    g.ents.forEach((e, i) => {
      const p = a.e[i], q = b.e[i];
      if (!p || !q || e.off) return;
      const now = t >= b.t ? q : p;
      [e.hp, , , e.score, e.lost] = now.slice(5);
      e.armor = now[12];
      if (i === this.seat) return;
      if (e.zombie) { const k = BREEDS[e.score] ? e.score : 0; Object.assign(e, { lift: BREEDS[k].lift ?? 0, low: BREEDS[k].low ?? e.low, big: BREEDS[k].big, name: BREEDS[k].name, skin: LOOKS[k][i % 2] }); }
      e.dead = now[6];
      e.shield = now[7];
      Object.assign(e, { w: holding(now[11]), charge: now[11] & 8 ? 0.3 : 0, slide: now[11] & 16 ? 0.2 : 0, deep: !!(now[11] & 32) });
      const same = p[10] === q[10] && !(p[6] > 0) && !(q[6] > 0);
      const k = same ? f : 0, from = same ? p : now;
      const mix = (n) => from[n] + (q[n] - from[n]) * k;
      const [x, y, z] = [mix(0), mix(1), mix(2)];
      if (Math.hypot(x - e.x, z - e.z) > 4) [e.px, e.py, e.pz] = [x, y, z];
      const dt = b.t - a.t;
      Object.assign(e, { x, y, z, yaw: from[3] + Math.atan2(Math.sin(q[3] - from[3]), Math.cos(q[3] - from[3])) * k, pitch: mix(4), vx: same && dt ? (q[0] - p[0]) / dt : 0, vz: same && dt ? (q[2] - p[2]) / dt : 0 });
    });
    g.golds.forEach((s, i) => { s.wait = a.gold?.[i] ? 1 : 0; });
    g.picks.forEach((s, i) => { s.wait = num(a.picks?.[i], 0, 99) ?? 0; });
    g.drops = (Array.isArray(a.drops) ? a.drops.slice(0, 24) : []).filter((d) => Array.isArray(d) && d.length === 6 && d.every(Number.isFinite) && kindOf(d[1])).map(([id, w, n, x, y, z]) => ({ id, kind: kindOf(w), n, x, y, z }));
    g.map.kegs.forEach((k, i) => { k.hp = [0, 1, 2].includes(a.kegs?.[i]) ? a.kegs[i] : 2; });
    if (g.teams && Array.isArray(a.teams) && a.teams.slice(0, 2).every(Number.isInteger)) g.teams = a.teams.slice(0, 2);
    g.salvo = Array.isArray(a.sal) && a.sal.length === 6 && a.sal.every(Number.isFinite) && g.ents[a.sal[0]] ? { by: a.sal[0], from: a.sal[1], seed: a.sal[2], x: a.sal[3], y: a.sal[4], z: a.sal[5] } : null;
    g.copter = Array.isArray(a.cop) && a.cop.length === 4 && a.cop.every(Number.isFinite) && g.ents[a.cop[0]] ? { by: a.cop[0], from: a.cop[1], turn: a.cop[2], man: !!a.cop[3] } : null;
    if (g.wave && Array.isArray(a.wave) && a.wave.length === 3 && a.wave.every(Number.isFinite)) [g.wave.n, g.wave.left, g.wave.rest] = a.wave;
    if (g.bomb && Array.isArray(a.bomb) && a.bomb.length === 13 && a.bomb.every(Number.isFinite)) {
      const [round, attack, over, by, x, y, z, planted, fuse, left, who, work, idle] = a.bomb;
      Object.assign(g.bomb, { round, attack: +!!attack, over, by: g.ents[by] ? by : -1, x, y, z, planted: [0, 1].includes(planted) ? planted : -1, fuse, left, who: g.ents[who] ? who : -1, work, idle: !!idle });
    }
    g.flags.forEach((s, i) => {
      const q = a.flags?.[i];
      if (!Array.isArray(q) || q.length !== 5 || !q.every(Number.isFinite)) return;
      Object.assign(s, { by: g.ents[q[0]] ? q[0] : -1, out: !!q[1], x: q[2], y: q[3], z: q[4] });
      if (s.by >= 0) Object.assign(s, { x: g.ents[s.by].x, y: g.ents[s.by].y, z: g.ents[s.by].z });
    });
  }
  happen(e, out) {
    const { g } = this;
    const who = g.ents[e.id];
    const mine = e.id === this.seat;
    if (OWN.includes(e.type) && mine) return; // already shown
    if (['shot', 'cannon'].includes(e.type)) g.shots.push(...(e.type === 'cannon' ? volley(e.shot) : [{ ...e.shot, ago: 0 }]));
    if (e.type === 'copter' && mine && ['give', 'call'].includes(e.what)) who.copter = e.what === 'give';
    if (e.type === 'salvo' && mine && e.what !== 'lies') who.salvo = +(e.what === 'give');
    if (e.type === 'toss') g.nades.push({ ...e.nade });
    if (e.type === 'boom') {
      // Ours has its own number here, so match that one by whose it is.
      const i = e.rocket || e.keg !== undefined ? -1 : g.nades.findIndex((n) => (mine ? n.by === this.seat : n.id === e.nade));
      if (i >= 0 && g.nades[i].fuse < 0.5) g.nades.splice(i, 1);
      const me = g.ents[this.seat];
      if (e.rocket) g.shots = g.shots.filter((s) => s.id !== e.nade || s.by === this.seat);
      if (!me.dead && blastOn(g.map, e, me)) shove(e, me, push(e));
      blow(g, e.x, e.y, e.z, e.big === true, e.huge === true ? HOLE : 1);
    }
    if (e.type === 'chip') blow(g, e.x, e.y, e.z, false, e.k ?? CHUNK);
    if (e.type === 'zap' && e.to >= 0) Object.assign(g.ents[e.to], { heat: Math.max(0, Math.min(1, e.heat)), warm: 0.25 });
    if (e.type === 'gold' && mine) who.nades = Math.max(who.nades, g.rules.nades);
    if (e.type === 'streak' && mine) restock(g, who);
    if (e.type === 'pick' && mine) {
      if (e.lost) who[WEAPONS[e.lost].special] = 0; else if (e.lost === 0) who.gun = false;
      give(who, e.kind, g, e.n);
      if (e.kind === 'shell') who.barrels = 2;
    }
    if (e.type === 'streak') who.streak = e.n;
    if (e.type === 'splat') {
      g.shots = g.shots.filter((s) => s.by === this.seat || s.id !== e.shot);
      if (who && e.hurt) who.hurt = 0.18;
    }
    if (e.type === 'cod') { who.dead = g.rules.respawn; who.killer = e.by === e.id ? 'You' : g.ents[e.by].name; }
    if (e.type === 'spawn' && mine) {
      const y = e.y ?? groundAt(g.map, e.x, e.z);
      Object.assign(who, { ...kit(g), x: e.x, y, z: e.z, px: e.x, py: y, pz: e.z, vx: 0, vy: 0, vz: 0, yaw: e.yaw, life: e.life, dead: 0, shield: 1.3 });
    }
    if (e.type === 'win') { g.winner = who; g.won = g.teams ? who.team : null; }
    out.push(e);
  }
  close() { this.over = true; this.link.close(); }
}
