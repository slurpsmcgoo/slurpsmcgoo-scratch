// Online matches. One player's device hosts: it runs the only real match (sim.js) and
// tells everyone what happened. Guests move their own cod straight away, and see the
// others a moment in the past, so everything stays smooth. No DOM and no networking
// here: a link is anything with send(message, fast), onMessage, onClose and close().
// fast messages may be lost or arrive out of order; the others always arrive.
import { bySea, front, isSeat } from './landing.js';
import { outFor } from './sectors.js';
import { pack, six, unpack } from './six.js';
import { isList } from './lists.js';
import { groundAt, mapById } from './maps.js';
import { openMade } from './made.js';
import { cleanBoard, isId, mergeBoards, settle } from './rank.js';
import { KINDS as BREEDS, FIRST, LOOKS } from './zombies.js';
import { cleanRules, counts, played, seated } from './rules.js';
import { cleanSkin, unlaurelled } from './skin.js';
import { volley } from './copter.js';
import { floorAt } from './dig.js';
import { storeysOf } from './fall.js';
import { SPUN, runRally } from './rally.js';
import { runShoal } from './shoal.js';
import { grow } from './food.js';
import { extra, OUTED } from './murk.js';
import { boardable, board, cannon, change, climb, leave, liftOf, mount, outside, perch, reload, ride, rideOf, seat as roost, seatOf, sit, tankOf } from './tank.js';
import { AREAS } from './road.js';
import { HEADS, NADES, byCode, cleanLoadout, isGun } from './arsenal.js';
import { silly, sized } from './silly.js';
import { evener } from './uneven.js';
import { burns } from './fire.js';
import { HOLE } from './salvo.js';
import { firstAgain, freeze, gate, ignite, PARRIED, resize, lamped, bringDown, torch, pitch as black, bear, detonate, carries, crossOver, equip, holeBy, paired, warOf, pickClass, BOUNCES, CHUNK, NAMES, RAM, WAR, WEAPONS, act, blastOn, blow, bury, call, strikeAt, chargeOf, createGame, dropFlag, dropKegs, empty, fire, copterOf, gunning, refill, flyNades, flyShots, give, heading, isPick, kindOf, kit, numberOf, offered, swapGun, push, rail, roofGun, handIn, reward, school, restock, shove, sitOut, slap, spawn, step, tick, toss, usable, hop, party, strike, alone, cutShort, touring } from './sim.js';

export const VERSION = 81; // raise when the messages change
export const SEATS = 64;
const MOST_GUESTS = 7; // the host's phone sends everything to each of them
export const DELAY = 0.1; // seconds guests see other cod in the past, at the least
const MOST_DELAY = 0.3; // and at the most, when messages arrive unevenly
const SEND_EVERY = 0.05;
const MAX_REWIND = 0.5;

const num = (v, lo, hi) => (typeof v === 'number' && v >= lo && v <= hi ? v : null);
/** Weapon, charging and sliding in one small number. */
const pose = (e) => (e.w & 7) + (e.w & 8 ? 128 : 0) + (e.w & 16 ? 64 : 0) + (e.charge > 0 ? 8 : 0) + (e.slide > 0 ? 16 : 0) + (e.deep ? 32 : 0); // up to thirty-two weapons, in a byte. A guest adds 256 for a trigger, see below
const holding = (p) => { const w = (p & 7) + (p & 128 ? 8 : 0) + (p & 64 ? 16 : 0); return WEAPONS[w] ? w : 0; };
/** The same thing with its numbers cut to the millimetre. */
/** The copter's shots bursting on walls and ground: a hundred a second, so each device works them out for itself. */
const burstsOnly = (e) => e.type === 'splat' && !!e.pop && e.id === -1;
const slim = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(slim) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, slim(x)])) : v);
const r2 = (v) => Math.round(v * 100) / 100;
/** Where a cod is and how it is, in 17 bytes: they go to everyone twenty times a second, so every one counts. Its score goes with
 *  the slow news. */
const EACH = 17;
export function packCod(e, i) {
  const out = new Uint8Array(EACH), v = new DataView(out.buffer), byte = (n) => Math.max(0, Math.min(255, Math.round(n)));
  out[0] = i;
  [e.x * 100, e.y * 100, e.z * 100, Math.atan2(Math.sin(e.yaw), Math.cos(e.yaw)) * 1e4, e.pitch * 1e4].forEach((n, k) => v.setInt16(1 + k * 2, Math.max(-32768, Math.min(32767, Math.round(n)))));
  out[11] = byte(e.hp * 40);
  out[12] = e.dead ? Math.max(1, byte(e.dead * 20)) : 0;
  out[13] = byte(e.shield * 50);
  out[14] = byte(e.armor * 40);
  out[15] = pose(e);
  out[16] = e.life & 255;
  return out;
}
/** Several of them. Turned into JSON (which only tests and old links do), it is text. */
export function packAll(rows) {
  const out = new Uint8Array(rows.length * EACH);
  rows.forEach((r, i) => out.set(r, i * EACH));
  return Object.assign(out, { toJSON: () => btoa(String.fromCharCode(...out)) });
}
/** And back: [seat, [x, y, z, yaw, pitch, hp, dead, shield, armor, pose, life]] each. null if it isn't right. */
export function unpackAll(from) {
  let raw = from;
  if (typeof raw === 'string') { if (raw.length > SEATS * EACH * 1.4) return null; try { raw = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)); } catch { return null; } }
  if (!(raw instanceof Uint8Array) || raw.length % EACH || raw.length > SEATS * EACH) return null;
  const v = new DataView(raw.buffer, raw.byteOffset, raw.length), out = [];
  for (let o = 0; o < raw.length; o += EACH) {
    if (raw[o] >= SEATS) return null;
    out.push([raw[o], [v.getInt16(o + 1) / 100, v.getInt16(o + 3) / 100, v.getInt16(o + 5) / 100, v.getInt16(o + 7) / 1e4, v.getInt16(o + 9) / 1e4, raw[o + 11] / 40, raw[o + 12] / 20, raw[o + 13] / 50, raw[o + 14] / 40, raw[o + 15], raw[o + 16]]]);
  }
  return out;
}
/** Who gets told how often. With more than FEW about, those far from you are sent less often, unless you are looking their way. */
const FEW = 16, CLOSE = 26, FAR = 70, SIGHT = Math.cos(0.2);
/** Every how many updates somebody at `me` needs to hear about `o`. */
export function pace(me, o) {
  if (o === me) return 1;
  if (me.off || me.dead) return 2; // they may be watching anyone
  const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz);
  if (o.dead) return 4;
  return d < CLOSE || -(dx * Math.sin(me.yaw) + dz * Math.cos(me.yaw)) > d * SIGHT ? 1 : d < FAR ? 2 : 4;
}
/** Would somebody at `me`, in seat `seat`, notice this? Everything that changes the match goes to everyone. */
function notices(me, seat, e) {
  const loud = { parry: 60, shot: 115, splat: 75, reload: 30, slap: 42, saw: 45, clink: 50, charge: 60, break: 34 }[e.type];
  if (!loud || e.id === seat || e.by === seat || me.off || me.dead || e.pop) return true;
  const s = e.shot, at = e.x === undefined ? s : e;
  if (!at || at.x === undefined) return true;
  if (e.type !== 'shot') return Math.hypot(at.x - me.x, at.z - me.z) < loud;
  const v = Math.hypot(s.vx, s.vz) || 1, t = Math.max(0, Math.min(v * s.life, ((me.x - s.x) * s.vx + (me.z - s.z) * s.vz) / v)) / v; // where it comes nearest
  return Math.hypot(s.x + s.vx * t - me.x, s.z + s.vz * t - me.z) < loud;
}
/** A shot, as a short list: a minigun sends sixteen a second to everyone. */
const KIND = ['rocket', 'big', 'plate', 'edge', 'tight', 'mini', 'smg', 'spit', 'tank', 'dart', 'mg', 'garand', 'tommy', 'karbine', 'mp', 'modern', 'bolt', 'slow'];
const MODERN = 1 << KIND.indexOf('modern'); // then the last number says which gun, and what is on it (arsenal.js)
export const packShot = ({ id, shot: s }) => ({ type: 'shot', s: [id, s.id, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.vz), r2(s.life), Math.round(s.spin * 10) / 10, KIND.reduce((n, k, i) => n + (s[k] ? 1 << i : 0), 0) + (s.arm === undefined ? 0 : MODERN), ...(s.arm !== undefined ? [s.arm] : []), ...(s.seek === undefined ? [] : [s.seek + (s.slip ? 64 : 0)])] }); // 64 more: it will miss
/** And back. Anything that isn't right fails the check for shots. */
export function unpackShot({ s }) {
  if (!Array.isArray(s) || ![11, 12, 13].includes(s.length) || !s.every(Number.isFinite)) return { type: 'nonsense' };
  const [id, n, x, y, z, vx, vy, vz, life, spin, kind, last, more] = s, modern = !!(kind & MODERN), seek = modern ? more : last;
  if (modern && !isGun(last)) return { type: 'nonsense' };
  const shot = { id: n, by: id, x, y, z, vx, vy, vz, life, spin, ...(seek === undefined ? {} : { seek: seek & 63, ...(seek & 64 ? { slip: true } : {}) }) };
  KIND.forEach((k, i) => { if ((kind >> i) & 1) shot[k] = true; });
  if (modern) { delete shot.modern; shot.arm = last; }
  if (shot.plate) shot.left = BOUNCES;
  return { type: 'shot', id, shot };
}
/** Names come from strangers: keep them short and plain. */
export const cleanName = (s) => String(s ?? '').replace(/[^\p{L}\p{N} '._-]/gu, '').trim().slice(0, 12) || 'Mystery cod';

/** Which saved settings a match uses, for rating it afterwards. */
const cleanSetup = (m) => (typeof m.id === 'string' && m.id.length <= 20 && typeof m.name === 'string' ? { id: m.id, name: m.name.slice(0, 24), by: cleanName(m.by), shared: m.shared === true, ...(m.made === true ? { made: true } : {}) } : null);

/** As many bots as were asked for, and no more: they sit down in the lowest empty places, and get up from the highest. kept: places that are somebody's. Returns the places that changed. */
export function crewUp(g, n, kept = () => false) {
  const most = g.wave ? FIRST : g.ents.length, here = () => g.ents.filter((e) => e.bot && !e.off && !e.zombie), moved = [];
  for (let have = here(); have.length < n; have = here()) {
    const e = g.ents.find((q) => q.off && !q.zombie && q.id < most && !kept(q.id));
    if (!e) break;
    if (g.teams) { const size = g.teams.map((_, t) => g.ents.filter((q) => !q.off && !q.zombie && q.team === t).length); e.team = evener(g.rules, size); }
    Object.assign(e, { off: false, skin: null, remote: false, bot: true, name: e.id ? NAMES[e.id - 1] : 'Codbert', score: 0, lost: 0, known: undefined, sums: undefined });
    spawn(g, e); sitOut(g, e); moved.push(e.id);
  }
  for (let have = here(); have.length > n; have = here()) { const e = have.at(-1); dropFlag(g, e); empty(e); moved.push(e.id); }
  return moved;
}
export class Host {
  /** changed() is called when someone sits down or leaves. seed is for repeatable tests.
   *  headless: nobody plays on this device (the server), so seat 0 is open to guests too.
   *  id and board are for rankings; ranked(board, change) is called when they are updated. */
  constructor({ headless = false, tour = false, skin = null, id, board = {}, ranked = () => {}, name, level = 'medium', bots = true, seed, map = 'flats', rules, changed = () => {} }) {
    Object.assign(this, { headless, tour, skin: cleanSkin(skin), boss: -1, id, board, ranked, sides: headless ? {} : { 0: 0 }, name: cleanName(name), level, bots, seed, map, rules: cleanRules(rules), changed, playing: false, guests: new Map(), wait: 0, seat: 0, tick: 0, heard: [], slow: {}, said: {}, due: {}, tab: [] });
    this.build();
  }
  build() {
    this.even(played(this.rules).sides);
    this.g = createGame({ level: this.level, open: !this.bots, map: this.map, rules: this.rules, seats: SEATS, tour: this.tour, sides: this.sides, seed: this.seed ?? (Math.random() * 1e9) | 0 });
    Object.assign(this, { heard: [], slow: {}, said: {}, due: {}, tab: [] });
    Object.assign(this.g.ents[0], { name: this.name, skin: this.skin });
    if (this.headless && !this.guests.has(0)) this.vacate(0);
    for (const [seat, p] of this.guests) this.sit(seat, p);
    this.crew();
  }
  /** How many bots there have to be, or -1 where they only fill up. */
  get wanted() { return !this.bots || this.kind || !counts(this.g.rules) ? -1 : this.g.rules.bots; }
  /** See that there are. */
  crew() { return this.wanted < 0 ? [] : crewUp(this.g, this.wanted, (i) => this.guests.has(i) || (!i && !this.headless)); }
  /** More of them, or fewer, in the middle of a match. */
  setBots(n) {
    if (!Number.isInteger(n) || n < 0 || n > 63 || !this.playing || this.list || this.kind || !counts(this.g.rules)) return;
    this.bots = true; this.g.rules.bots = this.rules.bots = n;
    this.changed(''); for (const i of this.crew()) this.tell(this.everyone(i));
  }
  /** Nobody sits here now: a bot takes over, or it stays empty. */
  vacate(seat) {
    const e = this.g.ents[seat];
    e.skin = null;
    if (this.g.wave && seat >= FIRST) return bury(e);
    if (!this.bots || seat >= this.g.rules.cods || this.wanted >= 0) return empty(e);
    Object.assign(e, { remote: false, bot: true, name: seat ? NAMES[seat - 1] : 'Codbert', score: 0, lost: 0 });
    spawn(this.g, e);
    sitOut(this.g, e);
  }
  sit(seat, p) {
    const e = this.g.ents[seat];
    if (this.sides[seat] === undefined) this.sides[seat] = this.playing && !e.off ? e.team : this.smallest(); // new
    dropFlag(this.g, e);
    Object.assign(e, { zombie: false, big: 1, bot: false, remote: true, name: p.name, skin: p.skin, copter: false, salvo: 0, slump: 0, tank: 0, score: 0, lost: 0, known: undefined, sums: undefined, kind: undefined, team: this.sides[seat] });
    spawn(this.g, e);
    sitOut(this.g, e);
  }
  roster(seat) { return (seat === undefined ? this.g.ents : [this.g.ents[seat]]).map((e) => [e.name, e.off ? 0 : e.bot ? 1 : 2, e.team, e.zombie ? 0 : e.skin ?? 0, ...(e.zombie ? [1] : [])]); }
  /** How many teams there will be: what is being set up counts, once there is something. */
  teams() { return played((!(this.playing && !this.g.winner) && this.next?.rules) || this.rules).sides; }
  /** The team with the fewest people in it. */
  smallest(n = this.teams()) { const all = Object.values(this.sides), size = Array.from({ length: n }, (_, t) => all.filter((s) => s === t).length); return evener(this.rules?.mode === 'uneven' ? played(this.rules) : this.rules ?? {}, size); }
  /** The number of teams may have changed: whoever was on one that is gone joins another, and without bots none of three or four stays empty while another has two more. */
  even(n) {
    for (const seat of Object.keys(this.sides)) if (this.sides[seat] >= n) { delete this.sides[seat]; this.sides[seat] = this.smallest(n); }
    if (n < 3 || this.bots) return;
    for (let i = 0; i < SEATS; i++) {
      const all = Object.entries(this.sides), size = Array.from({ length: n }, (_, t) => all.filter(([, s]) => s === t).length), most = Math.max(...size), least = this.smallest(n);
      if (most - size[least] < 2) return;
      this.sides[all.findLast(([, s]) => size[s] === most)[0]] = least;
    }
  }
  /** Someone changes sides. Only between matches. */
  swap(seat) {
    if (this.sides[seat] === undefined || (this.playing && !this.g.winner)) return;
    this.sides[seat] = (this.sides[seat] + 1) % this.teams();
    this.g.ents[seat].team = this.sides[seat];
    this.tell(this.everyone(seat));
    this.changed('');
  }
  /** What somebody may wear. */
  fitting(skin) { const s = cleanSkin(skin); return this.headless ? s : unlaurelled(s); } // only the server knows who is top
  /** Someone has changed how they look. */
  wear(seat, skin) {
    const p = seat || this.headless ? this.guests.get(seat) : this;
    p.skin = this.fitting(skin, p);
    this.g.ents[seat].skin = p.skin;
    this.tell(this.everyone(seat));
    this.changed('');
  }
  /** Let guests see what is being set up. */
  plan(rules, map) {
    const was = JSON.stringify(this.sides);
    this.next = { rules: cleanRules(rules), map };
    this.hold(map);
    this.tell({ k: 'plan', ...this.next });
    if (this.playing && !this.g.winner) return;
    this.even(this.teams());
    if (JSON.stringify(this.sides) === was) return;
    for (const [seat, t] of Object.entries(this.sides)) this.g.ents[seat].team = t;
    this.tell(this.everyone());
    this.changed('');
  }
  /** An arena somebody made has to be there before it is named. Each guest is sent it once; keeping it here stops it being forgotten. */
  hold(id) {
    const map = mapById(id);
    if (!map.doc) return;
    this.held = [map, ...(this.held ?? []).filter((m) => m !== map)].slice(0, 2);
    for (const p of this.guests.values()) this.show(p, map);
  }
  show(p, map) { if (map?.doc && !p.seen?.includes(map.id)) { p.seen = [map.id, ...(p.seen ?? [])].slice(0, 2); p.link.send({ k: 'map', doc: map.doc }); } }
  tell(message, fast, except) { for (const [seat, p] of this.guests) if (seat !== except) p.link.send(message, fast); }

  /** Is there a match to walk in on? Where they follow by themselves (`list`), not once it is over: you wait for the next. */
  get live() { return this.playing && !(this.list && this.g.winner); }

  /** What to call someone, and who they are for the rankings. */
  admit(m, link) { return { link, name: cleanName(m.name), id: isId(m.id) ? m.id : null }; }
  /** Everyone's names, or one's, and on a server, who is in charge: whoever has been here longest. */
  everyone(seat) { if (this.headless) this.boss = this.guests.keys().next().value ?? -1; return { k: 'who', ...(seat === undefined ? {} : { at: seat }), who: this.roster(seat), boss: this.boss }; }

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
        const news = this.everyone(seat);
        for (const m of [this.next?.map, this.map]) if (m) this.show(p, mapById(m));
        link.send({ k: 'hi', seat, boss: this.boss, code: this.code, level: this.level, map: this.map, rules: this.rules, ...(this.list ? { list: this.list } : {}), playing: this.live, t: this.g.t, head: this.g.head, who: this.roster(), next: this.next, fires: this.live ? this.g.fires.flatMap((f) => [f.of, f.x, f.y, f.z, f.t, f.by]) : [], burnt: this.live ? [...this.g.map.burnt ?? []] : [], digs: this.live ? this.g.map.digs.flatMap(([x, y, z, power]) => [x, y, z, power / this.g.rules.dig]) : [] });
        if (!this.headless) {
          this.board = mergeBoards(this.board, cleanBoard(m.board, cleanName));
          this.ranked(this.board, null);
          this.tell({ k: 'ranks', board: this.board });
        }
        if (this.live) link.send({ k: 'st', t: this.g.t, d: { ...this.slow, tab: this.g.ents.flatMap((e, i) => (e.score || e.lost ? [i, e.score, e.lost] : [])) } });
        p.all = 4;
        if (this.live && !this.g.ents[seat].dead) link.send(this.placing(seat));
        this.tell(news, false, seat);
        for (const i of this.crew()) this.tell(this.everyone(i));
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
      const more = this.crew();
      for (const i of new Set([seat, ...more])) this.tell(this.everyone(i));
      this.changed(`${name} left`);
    });
  }
  placing(seat) { const e = this.g.ents[seat]; return { k: 'ev', ev: [[this.g.t, [{ type: 'spawn', id: seat, x: e.x, z: e.z, ...(e.chute ? { y: r2(e.y), chute: 1 } : {}), ...(e.boat ? { boat: e.boat } : {}), yaw: e.yaw, life: e.life }]]] }; }

  /** A guest reports where it is, or that it fired. Trust it, within reason. */
  hear(seat, m) {
    const e = this.g.ents[seat];
    if (m.k === 'ping') return this.guests.get(seat).link.send({ k: 'pong', at: num(m.at, 0, 1e9) }, true);
    if (m.k === 'wear') return this.wear(seat, m.skin);
    if (m.k === 'swap') return this.swap(seat === this.boss && Number.isInteger(m.seat) ? m.seat : seat);
    if (m.k === 'want') { if (this.playing && (m.s === -1 || this.g.sectors[m.s])) e.want = m.s; return; } // where to come back to
    if (m.k === 'side') { const moved = this.playing && crossOver(this.g, e, m.s); if (moved) { this.sides[seat] = e.team; for (const i of moved) this.tell(this.everyone(i)); this.changed(''); } return; }
    if (m.k === 'lo') { if (this.playing && Array.isArray(m.l)) equip(this.g, e, m.l); return; } // what one of the Six carries
    if (m.k === 'kit') { if (this.playing) pickClass(this.g, e, m.s); return; } // and as what
    if (m.k === 'quiz') { if (this.playing) handIn(this.g, e, m.a); return; } // three answers about cod
    if (m.k === 'skip') { if (alone(this.g)) cutShort(this.g); return; }
    if (!this.playing || e.dead || m.life !== e.life || touring(this.g)) return;
    const { size } = this.g.map;
    const x = num(m.x, -size, size), y = num(m.y, -1, 60), z = num(m.z, -size, size), yaw = num(m.yaw, -1e4, 1e4), pitch = num(m.pitch, -1.6, 1.6);
    if (x === null || y === null || z === null || yaw === null || pitch === null) return;
    const hull = num(m.h, -4, 4);
    if ((hull !== null) !== !!e.tank) return; // said before they knew that they were in, or out
    if (e.tank) e.hull = hull;
    if (e.boat) return void Object.assign(e, { yaw, pitch }); // the craft says where they are
    if (m.k === 'at' && m.n > (this.guests.get(seat).n ?? -1)) {
      this.guests.get(seat).n = m.n;
      Object.assign(e, { nx: x, ny: y, nz: z, yaw, pitch, vx: num(m.vx, -40, 40) ?? 0, vz: num(m.vz, -40, 40) ?? 0, w: holding(m.p), slide: m.p & 16 ? 0.15 : 0 });
      if (gunning(this.g, e)) copterOf(this.g, e).trigger = !!(m.p & 256);
    } else if (['fire', 'charge', 'rail', 'slap', 'blast', 'torch', 'toss', 'call', 'salvo', 'grab', 'load', 'refill', 'shift'].includes(m.k)) {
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
      if (e.tank) {
        if (m.k === 'grab') leave(g, e);
        if (m.k === 'load') reload(g, e, !!m.ap);
        if (m.k !== 'fire') return;
        if (e.cool < 0.12) e.cool = 0;
        Object.assign(tankOf(g, e), { x, y, z, hull });
        e.fired = Number.isInteger(m.n) ? m.n - 1 : e.fired;
        e.deep = !!m.deep; // down the sight, or over the top of it
        cannon(g, e, dir, ago);
        return;
      }
      if (e.ride) { // the tank says where they are
        roost(rideOf(g, e), e);
        if (m.k === 'grab') climb(g, e);
        if (m.k === 'shift') change(g, e);
        if (m.k !== 'fire' || e.due > g.t) return;
        e.due = Math.max(e.due ?? 0, g.t - 0.4) + (rideOf(g, e).kind === 'nest' && !rideOf(g, e).slow ? 0.047 : 0.095);
        Object.assign(e, { cool: 0, fired: Number.isInteger(m.n) ? m.n - 1 : e.fired });
        roofGun(g, e, dir, ago);
        return;
      }
      if (e.aboard) { // the same, but they have their own gun
        perch(liftOf(g, e), e);
        if (m.k === 'grab') return climb(g, e);
        if (m.k === 'shift') return change(g, e);
        if (['call', 'salvo'].includes(m.k) || (m.k !== 'refill' && !outside(liftOf(g, e), seatOf(liftOf(g, e), e), yaw))) return;
      }
      const two = silly(g.rules, 'twins') ? 2 : 1;
      if (two === 2 && m.k === 'fire' && m.h === 0) e.hand = 1; // theirs was the one that costs something. The other way round, we go by our own count
      if (e.frozen > 0.15) return; // solid
      // Messages bunch up on the way, so allow things that are a hair early.
      if (e.w === 6 && w === 6 && m.k === 'fire') { // so fast that being early can't be told from cheating: count them instead
        if (e.due > g.t) return;
        e.due = Math.max(e.due ?? 0, g.t - 0.4) + 0.028 / two;
      }
      if (e.w === w && [7, 9].includes(w) && m.k === 'fire') { if (e.due > g.t) return; e.due = Math.max(e.due ?? 0, g.t - 0.4) + (w === 9 ? 0.115 : 0.065) / two; }
      if (e.w === w && warOf(e, w) && m.k === 'fire') { if (e.due > g.t) return; e.due = Math.max(e.due ?? 0, g.t - 0.4) + (warOf(e, w).every * 0.95) / two; }
      for (const c of ['cool', 'tossed', 'slapped']) if (e[c] < 0.12) e[c] = 0;
      if (e.ram < 0.6) e.ram = 0;
      if (e.reload < 0.3 && e.reload > 0) { e.reload = 0; e.mag = 12; }
      if (m.k === 'refill') { if (!w || (warOf(e, w) && usable(g, e, w))) { e.w = w; refill(g, e); } return; }
      if (m.k === 'toss') { if (e.lo && [0, 1].includes(m.o)) e.second = m.o; toss(g, e, dir); }
      if (m.k === 'slap') slap(g, e, ago);
      if (m.k === 'blast') detonate(g, e);
      if (m.k === 'torch' && e.torch !== undefined && e.torch !== !!m.on) torch(g, e);
      if (m.k === 'grab') { const tank = boardable(g, e, 2.8); if (tank) return board(g, e, tank); const lying = offered(g, e, 2.6); if (lying) swapGun(g, e, lying, w); }
      if (m.k === 'call') call(g, e);
      if (m.k === 'salvo' && Array.isArray(m.at) && m.at.every(Number.isFinite)) strikeAt(g, e, { x: m.at[0], z: m.at[1] });
      if (m.k === 'fire' && w !== 1 && usable(g, e, w)) { Object.assign(e, { w, deep: !!m.deep, fired: Number.isInteger(m.n) ? m.n - 1 : e.fired }); fire(g, e, dir, ago); }
      if (m.k === 'charge') { e.w = 1; e.deep = !!m.deep; if (fire(g, e, dir)) e.primed = g.t; }
      if (m.k === 'rail' && e.primed !== undefined && g.t - e.primed > chargeOf(e) - 0.25) { e.primed = undefined; rail(g, e, dir, ago); } // no skipping the charge
    }
  }
  start(level = this.level, bots = this.bots, map = this.map, rules = this.rules) {
    Object.assign(this, { level, bots, map, rules: seated(cleanRules(rules), this.guests.size + !this.headless), playing: true });
    for (const p of this.guests.values()) Object.assign(p, { n: -1, all: 4 });
    this.hold(map);
    this.build();
    this.g.events.length = 0;
    this.tell({ k: 'go', level, map, rules: this.rules, head: this.g.head, who: this.roster() });
    for (const seat of this.guests.keys()) if (!school(this.g)) this.guests.get(seat).link.send(this.placing(seat)); // there, they have questions to answer first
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
    if (news.length && this.guests.size) this.heard.push([slim(g.t), news]);
    if (ev.some((e) => e.type === 'win') && !g.wave) this.settle(); // nobody is ranked for standing together
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait += g.winner && this.headless ? 1 : SEND_EVERY; // nothing much to say once it is over
      if (this.guests.size) this.report();
    }
    return ev;
  }
  /** Tell everybody what has happened since the last time, and where everyone is. */
  report() {
    const { g } = this, n = ++this.tick;
    const turned = new Set(this.heard.flatMap(([, l]) => l).filter((e) => ['cod', 'spawn'].includes(e.type)).map((e) => e.id)); // whoever has just died or come back: everyone hears where they are along with the news
    this.tellEvents();
    const d = this.news();
    if (d) this.tell({ k: 'st', t: slim(g.t), d });
    const rows = g.ents.map((e, i) => (e.off ? null : packCod(e, i))), here = rows.filter(Boolean), few = here.length <= FEW, whole = { k: 'now', n, t: g.t, b: packAll(here) };
    for (const [seat, p] of this.guests) {
      if (few || p.all > 0) { p.all--; p.link.send(whole, true); continue; }
      const me = g.ents[seat];
      p.link.send({ k: 'now', n, t: g.t, b: packAll(rows.filter((r, i) => r && (turned.has(i) || (n + i) % pace(me, g.ents[i]) === 0))) }, true);
    }
  }
  tellEvents() {
    const heard = this.heard.splice(0);
    if (!heard.length) return;
    const pack = (e) => (['boom', 'chip'].includes(e.type) ? e : e.type === 'shot' ? packShot(e) : slim(e)), all = heard.map(([t, list]) => [t, list.map((e) => [e, pack(e)])]); // blasts exactly: everyone digs the same hole
    const whole = { k: 'ev', ev: all.map(([t, list]) => [t, list.map(([, p]) => p)]) }, few = this.g.ents.filter((e) => !e.off).length <= FEW;
    for (const [seat, p] of this.guests) {
      if (few) { p.link.send(whole); continue; }
      const me = this.g.ents[seat], ev = all.map(([t, list]) => [t, list.filter(([e]) => notices(me, seat, e)).map(([, q]) => q)]).filter(([, list]) => list.length);
      if (ev.length) p.link.send({ k: 'ev', ev });
    }
  }
  /** Everything that changes now and then: only what has, since the last time. Whatever counts down is sent as when it will be done, so
   *  it needn't be sent again. */
  news() {
    const { g } = this, d = {};
    const say = (k, v) => { const s = JSON.stringify(v); if (this.said[k] !== s) { this.said[k] = s; d[k] = this.slow[k] = v; } };
    const due = (k, wait) => { if (!(wait > 0)) return 0; if (wait > 1e5) return -1; const at = g.t + wait, was = this.due[k]; return Math.abs((was ?? -9) - at) < 0.2 ? was : (this.due[k] = r2(at)); };
    say('gold', g.golds.map((s) => +(s.wait > 0)));
    say('picks', g.picks.map((s, i) => due(`p${i}`, s.wait)));
    say('kegs', g.map.kegs.map((k) => (k.hp > 0 ? (k.fuse > 0 ? 1 : 2) : 0)));
    say('drops', g.drops.map((s) => [s.id, numberOf(s.kind), s.n, r2(s.x), r2(s.y), r2(s.z)]));
    say('cop', g.copters.length ? g.copters.flatMap((c) => [c.by, r2(c.from), c.turn, +c.man]) : 0); // four for each
    if (g.tanks.length) say('tanks', g.tanks.map((t, i) => [t.by, Math.ceil(t.hp), due(`t${i}`, t.wait), Math.round(t.hull * 20) / 20, ...(t.by < 0 ? [r2(t.x), r2(t.y), r2(t.z)] : [0, 0, 0]), +t.ap, t.gun, ...(t.crew ?? [])]));
    if (g.food) say('food', g.food.bits.flatMap((b) => [b.id, b.of, r2(b.x), r2(b.y), r2(b.z)]));
    if (g.king) say('king', [g.king.id]);
    if (g.food || g.king) say('mass', g.ents.filter((e) => e.mass > 0).flatMap((e) => [e.id, e.mass]));
    if (g.shoal) { const s = g.shoal; say('shoal', [r2(s.x), r2(s.z), r2(s.until), ...Object.entries(s.schools).filter(([, q]) => q.length).flatMap(([i, q]) => [+i, q.length, ...q])]); say('loose', s.loose.flatMap((f) => [f.id, f.of, r2(f.x), r2(f.y), r2(f.z)])); }
    if (g.rally) say('rally', [r2(g.rally.go), r2(g.rally.over), ...g.rally.cars.flatMap((c) => [c.at, c.gate, Math.round(c.far), r2(c.done)])]);
    if (g.haul) say('haul', [+g.haul.big, ...g.haul.loads.flatMap((s) => [s.i, s.worth, r2(s.x), r2(s.z), r2(s.due), s.on, s.by, Math.round(s.work * 10) / 10])]);
    if (g.head) say('head', r2(g.head));
    if (six(g)) say('ops', pack(g));
    if (six(g) || g.rules.kits === 2) say('mines', g.mines.map((m) => [m.id, m.by, m.kind, ...(m.on >= 0 ? m.off : [m.x, m.y, m.z]), m.yaw, m.t, +(m.hop > 0), m.on ?? -1]));
    if (sized(g.rules)) say('girth', g.ents.map((e) => Math.round((e.big || 1) * 100)));
    if (black(g)) say('unlit', g.ents.filter((e) => e.torch === false).map((e) => e.id));
    if (six(g) || g.rules.kits === 2) say('los', g.ents.filter((e) => e.lo && carries(g, e) && !e.off).map((e) => [e.id, ...e.lo]));
    if (front(g)) say('line', [g.line, g.sown, r2(g.fell)]);
    say('sal', g.salvo ? [g.salvo.by, r2(g.salvo.from), g.salvo.seed, g.salvo.x, g.salvo.y, g.salvo.z] : 0);
    if (g.wave) say('wave', [g.wave.n, g.wave.left + g.wave.alive, due('rest', g.wave.rest)]);
    if (g.road) say('road', [g.road.at, g.road.open, g.road.shut, Math.round(g.road.work * 10) / 10, r2(g.road.fuse)]);
    if (g.teams) say('teams', g.teams);
    if (g.teams?.length > 2) say('homes', g.homes);
    if (g.sectors.length) say('sectors', g.sectors.map((s) => [s.own, s.lead, Math.round(s.lean * 20) / 20, ...s.who]));
    if (g.flags.length) say('flags', g.flags.map((f) => [f.by, +f.out, ...(f.by < 0 ? [r2(f.x), r2(f.y), r2(f.z)] : [0, 0, 0])]));
    if (g.stash) { const s = g.stash; say('stash', [s.n, r2(s.x), r2(s.z), s.due === Infinity ? 0 : r2(s.due), Math.round(s.work * 10) / 10, s.by, ...s.who]); }
    const b = g.bomb, runs = b && b.planted < 0 && !b.over && !b.idle;
    if (b) say('bomb', [b.round, b.attack, due('over', b.over), b.by, ...(b.by < 0 ? [r2(b.x), r2(b.y), r2(b.z)] : [0, 0, 0]), b.planted, b.over ? 0 : due('fuse', b.fuse), runs ? due('left', b.left) : 0, b.who, Math.round(b.work * 20) / 20, +b.idle]);
    const tab = g.ents.flatMap((e, i) => { const was = this.tab[i] ?? [0, 0]; if (e.off || (was[0] === e.score && was[1] === e.lost)) return []; this.tab[i] = [e.score, e.lost]; return [i, e.score, e.lost]; });
    if (tab.length) d.tab = tab;
    return Object.keys(d).length ? d : null;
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
const OWN = ['load', 'shot', 'reload', 'toss', 'charge', 'rail', 'slap', 'scatter', 'break', 'zap', 'frost', 'snipe', 'saw', 'press', 'torch'];

/** Other people's shots reach us late. In a party they are shown on the note they were for. */
const onBeat = (song, e, t) => { const w = { rail: 1, scatter: 3, zap: 5, shot: e.shot?.rocket ? 2 : e.shot?.plate ? 4 : e.shot?.mini ? 6 : 0 }[e.type]; return w === undefined ? t : song.noteBefore(w, t); };

export class Guest {
  /** on: { joined, go, who, gone(why), ranked(board, change), plan(rules, map) }. me: { id, board, skin } */
  constructor(link, name, on, me = {}) {
    Object.assign(this, { link, on, boss: -1, code: '', seat: -1, playing: false, g: null, tracks: [], last: null, slow: {}, tab: [], queue: [], t: 0, quiet: 0, now: 0, delay: DELAY, late: 0, soonest: [Infinity, Infinity], since: 0, ping: 0, n: 0, wait: 0, asked: 0, mine: new Set(), over: false });
    link.onMessage((m) => this.hear(m));
    link.onClose(() => this.end('lost'));
    link.send({ k: 'hello', v: VERSION, name, ...me });
  }
  end(why) {
    if (this.over) return;
    this.over = true;
    this.on.gone(why);
  }
  /** Everyone's names and looks, or only those from a seat on. */
  who(list, from = 0) {
    if (!Array.isArray(list) || !this.g) return;
    list.slice(0, SEATS - from).forEach((w, k) => {
      const e = this.g.ents[from + k];
      Object.assign(e, { name: cleanName(w?.[0]), bot: w?.[1] === 1, team: [1, 2, 3].includes(w?.[2]) ? w[2] : 0, skin: cleanSkin(w?.[3]) });
      e.zombie = !!this.g.wave && w?.[4] === 1;
      if (!w?.[1]) empty(e);
      else e.off = false;
    });
    this.on.who();
  }
  fresh(t = 0, head = 0) {
    this.g = createGame({ seed: 1, map: this.map, rules: this.rules, bots: SEATS - 1, seats: SEATS });
    this.g.events.length = 0;
    Object.assign(this.g, { guest: true, head: num(head, 0, 1e6) ?? 0 });
    Object.assign(this, { tracks: Array.from({ length: SEATS }, () => []), last: null, slow: {}, tab: [], queue: [], t, quiet: 0, soonest: [Infinity, Infinity], since: this.now });
    Object.assign(this.g.ents[this.seat], { bot: false, dead: 1 }); // until the host places us
  }
  hear(m) {
    if (this.over || !m || typeof m !== 'object') return;
    if (m.k === 'hi' && this.seat < 0 && num(m.seat, 0, SEATS - 1) !== null) {
      this.seat = m.seat | 0;
      this.playing = !!m.playing;
      this.boss = num(m.boss, 0, SEATS - 1) ?? -1;
      this.code = typeof m.code === 'string' ? m.code.slice(0, 5) : '';
      this.list = isList(m.list) ? m.list : ''; // one of those that run by themselves
      this.map = mapById(m.map).id;
      this.rules = cleanRules(m.rules);
      this.fresh(num(m.t, 0, 1e6) ?? 0, m.head);
      if (Array.isArray(m.digs) && m.digs.length < 6500 && m.digs.every(Number.isFinite)) for (let i = 0; i + 3 < m.digs.length; i += 4) blow(this.g, m.digs[i], m.digs[i + 1], m.digs[i + 2], false, Math.max(0.1, Math.min(HOLE, m.digs[i + 3])));
      if (Array.isArray(m.burnt) && m.burnt.length < 6000 && m.burnt.every(Number.isInteger)) this.g.map.burnt = new Set(m.burnt);
      if (Array.isArray(m.fires) && m.fires.length <= 144 && m.fires.length % 6 === 0 && m.fires.every(Number.isFinite)) for (let i = 0; i < m.fires.length; i += 6) { const [of, x, y, z, t, by] = m.fires.slice(i, i + 6); if (burns(this.g.map, of)) this.g.fires.push({ of, x, y, z, t, by }); }
      this.who(m.who);
      this.on.joined(this.playing);
      if (m.next) this.on.plan?.(cleanRules(m.next.rules), mapById(m.next.map).id);
    } else if (m.k === 'map') { const map = openMade(m.doc); if (map) this.held = [map, ...(this.held ?? []).filter((q) => q !== map)].slice(0, 2); } // it will be named next
    else if (m.k === 'no') this.end(['full', 'busy', 'spent', 'nobody', 'idle'].includes(m.why) ? m.why : 'version');
    else if (m.k === 'bye') this.end('closed');
    else if (m.k === 'pong') { if (num(m.at, 0, this.now) !== null) this.ping = this.ping ? this.ping * 0.7 + (this.now - m.at) * 0.3 : this.now - m.at; }
    else if (m.k === 'ranks') this.on.ranked?.(cleanBoard(m.board, cleanName), m.change && typeof m.change === 'object' ? Object.fromEntries(Object.entries(m.change).filter(([id, n]) => isId(id) && Number.isInteger(n))) : null);
    else if (m.k === 'earned') { if (num(m.points, 0, 1e6) !== null && num(m.total, 0, 1e9) !== null) this.on.earned?.(m.points, m.total); }
    else if (['meet', 'versus', 'rated', 'off'].includes(m.k)) this.on.contest?.(m);
    else if (m.k === 'setup') this.setup = cleanSetup(m);
    else if (m.k === 'plan') this.on.plan?.(cleanRules(m.rules), mapById(m.map).id);
    else if (this.seat < 0) return;
    else if (m.k === 'go') { this.playing = true; this.setup = null; this.map = mapById(m.map).id; this.rules = cleanRules(m.rules); this.fresh(0, m.head); this.who(m.who); this.on.go(); } else if (m.k === 'who') { this.boss = num(m.boss, 0, SEATS - 1) ?? -1; this.open = m.open !== false; this.who(m.who, num(m.at, 0, SEATS - 1) | 0); }
    else if (m.k === 'ev' && Array.isArray(m.ev)) {
      for (const some of m.ev.slice(0, 60)) if (Array.isArray(some) && num(some[0], 0, 1e6) !== null && Array.isArray(some[1])) for (const sent of some[1]) {
        const [t] = some, e = sent?.type === 'shot' ? unpackShot(sent) : sent;
        if (e && this.sound(e)) this.queue.push({ t: party(this.g) ? onBeat(this.g.song, e, t) : t, e });
      }
      if (party(this.g)) this.queue.sort((a, b) => a.t - b.t);
    } else if (m.k === 'st' && num(m.t, 0, 1e6) !== null && m.d && typeof m.d === 'object') this.queue.push({ t: m.t, d: m.d });
    else if (m.k === 'now' && num(m.t, 0, 1e6) !== null) {
      const { last } = this;
      if (last && m.n <= last.n) return; // late
      const all = unpackAll(m.b);
      if (!all) return;
      this.last = { n: m.n, t: m.t };
      for (const [i, r] of all) { const track = this.tracks[i]; track.push({ t: m.t, r }); if (track.length > 40) track.shift(); }
      this.quiet = 0;
      // How late is this one, next to the quickest of the last few seconds? Wait long enough to cover it.
      const took = this.now - m.t;
      if (this.now - this.since > 5) Object.assign(this, { soonest: [this.soonest[1], Infinity], since: this.now });
      this.soonest = this.soonest.map((v) => Math.min(v, took));
      this.late = Math.max(this.late, took - Math.min(...this.soonest));
      if (!last || Math.abs(m.t - this.delay - this.t) > 0.6) this.t = Math.max(0, m.t - this.delay);
    }
  }
  /** Is an event from the host well formed? */
  sound(e) {
    const seat = (v) => Number.isInteger(v) && v >= 0 && v < SEATS;
    const at = (o) => ['x', 'z'].every((k) => Number.isFinite(o[k]));
    if (e.type === 'splat') return at(e) && Number.isFinite(e.y) && seat(e.by) && (e.id === -1 || seat(e.id)) && [undefined, 1, -1].includes(e.eye) && (e.way === undefined || (Array.isArray(e.way) && e.way.length === 3 && e.way.every(Number.isFinite)));
    if (e.type === 'cod') return seat(e.id) && seat(e.by) && (e.ward === undefined || Number.isFinite(e.ward)) && (!['bow', 'deep'].includes(e.how) || (e.tank && e.dir === undefined) || [...(e.how === 'bow' ? [e.at] : []), e.dir].every((v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)));
    if (['rail', 'snipe'].includes(e.type)) return seat(e.id) && ['x', 'y', 'z', 'tx', 'ty', 'tz'].every((k) => Number.isFinite(e[k]));
    if (e.type === 'scatter') return seat(e.id) && ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])) && Array.isArray(e.to) && e.to.length <= 54 && e.to.length % 3 === 0 && e.to.every(Number.isFinite) && (e.arm === undefined || isGun(e.arm));
    if (e.type === 'streak') return seat(e.id) && Number.isInteger(e.n);
    if (e.type === 'ended') return seat(e.id) && seat(e.who) && Number.isInteger(e.n);
    if (e.type === 'spawn') return seat(e.id) && at(e) && Number.isFinite(e.yaw) && (e.y === undefined || Number.isFinite(e.y)) && Number.isInteger(e.life) && (e.boat === undefined || isSeat(e.boat)) && (e.chute === undefined || e.chute === 1);
    if (e.type === 'grade') return seat(e.id) && Number.isInteger(e.n) && e.n >= 0 && e.n <= 3 && (e.kind === undefined || isPick(e.kind));
    if (e.type === 'six') return seat(e.id) && (['alarm', 'clear', 'lift', 'away'].includes(e.what) || (e.what === 'set' && !!this.g.tanks[e.tank] && e.s > 0 && e.s < 30));
    if (e.type === 'road') return seat(e.id) && ['set', 'blow', 'shut'].includes(e.what) && !!this.g.road && Number.isInteger(e.n) && e.n >= 0 && e.n < AREAS.length - 1;
    if (e.type === 'wave') return seat(e.id) && ['start', 'clear', 'lost'].includes(e.what) && Number.isInteger(e.n);
    if (e.type === 'copter') return seat(e.id) && ['give', 'call', 'gone', 'down', 'lies'].includes(e.what) && (e.what !== 'down' || ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])));
    if (e.type === 'tank') return seat(e.id) && ['in', 'gun', 'seat', 'out', 'down', 'back'].includes(e.what) && !!this.g.tanks[e.tank] && (e.what !== 'seat' || this.g.tanks[e.tank].crew?.[e.seat] !== undefined) && (e.from === undefined || e.from === -1 || seat(e.from)) && (!['out', 'down'].includes(e.what) || ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])));
    if (e.type === 'line') return ['on', 'won'].includes(e.what) && !!this.g.map.front?.lines[e.line];
    if (e.type === 'salvo') return seat(e.id) && ['give', 'call', 'lies'].includes(e.what) && (e.what !== 'call' || ['x', 'y', 'z'].every((k) => Number.isFinite(e[k])));
    if (['shot', 'cannon'].includes(e.type)) return seat(e.id) && e.shot && seat(e.shot.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'spin', 'id'].every((k) => Number.isFinite(e.shot[k]));
    if (e.type === 'toss') return seat(e.id) && e.nade && seat(e.nade.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'fuse', 'id'].every((k) => Number.isFinite(e.nade[k])) && (e.nade.kind === undefined || !!NADES[e.nade.kind]);
    if (e.type === 'cloud') return seat(e.id) && at(e) && Number.isFinite(e.y) && [2, 3, 9, 98, 99].includes(e.kind);
    if (e.type === 'fire') return seat(e.id) && at(e) && Number.isFinite(e.y) && Number.isInteger(e.of) && burns(this.g.map, e.of);
    if (e.type === 'stuck') return seat(e.id) && at(e) && Number.isFinite(e.y) && Number.isInteger(e.on);
    if (e.type === 'press' || e.type === 'torch') return seat(e.id);
    if (e.type === 'groan' || e.type === 'fall') return seat(e.id) && Number.isInteger(e.n) && !!storeysOf(this.g.map)[e.n] && (e.s === undefined || (e.s > 0 && e.s < 9));
    if (e.type === 'flash') return seat(e.id) && at(e) && Number.isFinite(e.y) && Array.isArray(e.hit) && e.hit.length <= SEATS * 2 && e.hit.every((v, i) => (i % 2 ? v > 0 && v < 9 : seat(v)));
    if (['mine', 'hop'].includes(e.type)) return seat(e.id) && at(e) && Number.isFinite(e.y) && (e.type === 'hop' || !!NADES[e.kind]?.mine);
    if (e.type === 'zap') return seat(e.id) && (e.to === -1 || seat(e.to)) && Number.isFinite(e.heat);
    if (e.type === 'frost') return seat(e.id) && (e.to === -1 || seat(e.to)) && Number.isFinite(e.cold);
    if (e.type === 'freeze') return seat(e.id) && seat(e.by);
    if (e.type === 'jink') return seat(e.id) && at(e) && Number.isFinite(e.y);
    if (e.type === 'chip') return seat(e.id) && at(e) && Number.isFinite(e.y) && (e.k === undefined || (e.k > 0.1 && e.k <= 1));
    if (e.type === 'clink') return at(e) && Number.isFinite(e.y);
    if (e.type === 'boom') return seat(e.id) && at(e) && Number.isFinite(e.y) && (e.keg === undefined || Number.isInteger(e.keg)) && (e.kind === undefined || !!NADES[e.kind]) && (e.head === undefined || !!HEADS[e.head]) && (e.yaw === undefined || Number.isFinite(e.yaw));
    if (e.type === 'flag') return ['take', 'drop', 'home', 'score'].includes(e.what) && (e.team === 0 || e.team === 1) && (e.id === -1 || seat(e.id));
    if (e.type === 'sector') return ['take', 'lose'].includes(e.what) && Number.isInteger(e.team) && e.team >= 0 && e.team < this.g.teams.length && !!this.g.sectors[e.s] && (e.id === -1 || seat(e.id)) && Array.isArray(e.ids) && e.ids.every(seat);
    if (e.type === 'food' || e.type === 'king') return ['eat', 'new'].includes(e.what) && seat(e.id) && (e.who === undefined || seat(e.who)) && (e.mass === undefined || Number.isFinite(e.mass));
    if (e.type === 'shoal') return ['join', 'cut', 'bank', 'move'].includes(e.what) && (e.id === -1 || seat(e.id)) && (e.who === undefined || seat(e.who)) && ['n', 'x', 'z', 'points'].every((k) => e[k] === undefined || Number.isFinite(e[k]));
    if (e.type === 'parry') return at(e) && Number.isFinite(e.y) && seat(e.id) && seat(e.o) && [undefined, 1].includes(e.saw);
    if (e.type === 'knock') return seat(e.id) && [e.x, e.z, e.n].every(Number.isFinite) && e.n < 4;
    if (e.type === 'rally') return ['go', 'gate', 'home', 'spun', 'fuel'].includes(e.what) && (!['spun', 'fuel'].includes(e.what) || !!this.g.tanks[e.tank]) && (e.by === undefined || seat(e.by)) && (e.team === undefined || [0, 1, 2, 3].includes(e.team)) && ['n', 'place', 'gate', 'side'].every((k) => e[k] === undefined || Number.isFinite(e[k]));
    if (e.type === 'haul') return ['soon', 'down', 'load', 'taken', 'spilt', 'home', 'gone'].includes(e.what) && [0, 1, 2].includes(e.load) && Number.isFinite(e.x) && Number.isFinite(e.z) && (e.team === undefined || e.team === 0 || e.team === 1) && (e.ids === undefined || (Array.isArray(e.ids) && e.ids.every(seat)));
    if (e.type === 'stash') return ['soon', 'down', 'open', 'took', 'gone'].includes(e.what) && (e.team === undefined || e.team === 0 || e.team === 1) && (e.ids === undefined || (Array.isArray(e.ids) && e.ids.every(seat)));
    if (e.type === 'bomb') return ['start', 'round', 'take', 'drop', 'plant', 'defuse', 'boom'].includes(e.what) && (e.id === -1 || seat(e.id)) && (e.team === undefined || e.team === 0 || e.team === 1) && (e.site === undefined || e.site === 0 || e.site === 1);
    if (e.type === 'pick') return seat(e.id) && isPick(e.kind) && [undefined, true].includes(e.had) && (e.n === undefined || (e.n > 0 && e.n < 1000)) && (e.lost === undefined || !!WEAPONS[e.lost]);
    return ['load', 'guard', 'gold', 'reload', 'win', 'charge', 'slap', 'break', 'rush', 'bite', 'saw', 'swell', 'slam', 'rear', 'shatter'].includes(e.type) && seat(e.id);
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
    if (this.last && this.quiet < 1) {
      const off = this.now - Math.min(...this.soonest) - this.delay - this.t;
      this.t += dt * (1 + Math.max(-0.15, Math.min(0.15, off * 2)));
    }
    g.t = this.t;
    for (const e of g.ents) if (!e.off) tick(e, dt);
    this.others();
    if (g.rally) runRally(g, dt);
    if (g.shoal) runShoal(g, {});
    hop(g);

    if (!me.dead && !g.winner && me.life && !touring(g)) {
      const place = () => ({ life: me.life, x: r2(me.x), y: r2(me.y), z: r2(me.z), yaw: me.yaw, pitch: me.pitch, ...(me.tank ? { h: r2(tankOf(g, me).hull) } : {}) });
      // Shown at once here; the host decides what it hits.
      act(g, me, input, dt, (k, more) => this.link.send({ k, w: me.w, n: me.fired, ...(paired(g, me) ? { h: me.hand ?? 0 } : {}), deep: me.deep, ...place(), t: this.t, ...more }));
      this.wait -= dt;
      if (this.wait <= 0) {
        this.wait += SEND_EVERY * 0.66;
        this.link.send({ k: 'at', n: ++this.n, ...place(), vx: r2(me.vx), vz: r2(me.vz), p: pose(me) + (gunning(g, me) && copterOf(g, me).trigger ? 256 : 0) }, true);
      }
    }
    const ev = g.events.splice(0).filter((e) => OWN.includes(e.type) || ['empty', 'short'].includes(e.type));
    flyShots(g, dt, () => {});
    flyNades(g, dt, () => {});
    bear(g);
    dropKegs(g, dt);
    ev.push(...g.events.splice(0).filter(burstsOnly)); // the host reports the other splats
    while (this.queue.length && this.queue[0].t <= this.t) { const { e, d } = this.queue.shift(); if (e) this.happen(e, ev); else this.learn(d); }
    return ev;
  }
  /** Slow news: keep it, for others() to go by. */
  learn(d) {
    if (Array.isArray(d.tab) && d.tab.length <= SEATS * 3 && d.tab.every(Number.isInteger)) for (let i = 0; i + 2 < d.tab.length; i += 3) if (d.tab[i] >= 0 && d.tab[i] < SEATS) this.tab[d.tab[i]] = [d.tab[i + 1], d.tab[i + 2]];
    Object.assign(this.slow, d);
  }
  /** Put everyone else where they were at this.t. */
  others() {
    const { g, tracks, t, slow: a } = this;
    g.ents.forEach((e, i) => {
      const track = tracks[i];
      if (this.tab[i]) [e.score, e.lost] = this.tab[i];
      if (!track?.length || e.off) return;
      while (track.length > 2 && track[1].t <= t) track.shift();
      const [A, B = A] = track, p = A.r, q = B.r, gap = B.t - A.t;
      const f = gap > 0 ? Math.max(0, Math.min(gap > 0.12 ? 2 : 1.5, (t - A.t) / gap)) : 0; // may run on a little past the last word, further for those we hear of less often
      const now = t >= B.t ? q : p;
      e.hp = now[5];
      e.armor = now[8];
      if (i === this.seat) return;
      if (e.zombie) { const k = BREEDS[e.score] ? e.score : 0; Object.assign(e, { lift: BREEDS[k].lift ?? 0, low: BREEDS[k].low ?? e.low, big: BREEDS[k].big, name: BREEDS[k].name, skin: LOOKS[k][i % 2] }); }
      e.dead = now[6];
      e.shield = now[7];
      Object.assign(e, { w: holding(now[9]), charge: now[9] & 8 ? 0.3 : 0, slide: now[9] & 16 ? 0.2 : 0, deep: !!(now[9] & 32) });
      const same = p[10] === q[10] && !(p[6] > 0) && !(q[6] > 0);
      const k = same ? f : 0, from = same ? p : now;
      const mix = (n) => from[n] + (q[n] - from[n]) * k;
      const [x, y, z] = [mix(0), mix(1), mix(2)];
      if (Math.hypot(x - e.x, z - e.z) > 4) [e.px, e.py, e.pz] = [x, y, z];
      Object.assign(e, { x, y, z, yaw: from[3] + Math.atan2(Math.sin(q[3] - from[3]), Math.cos(q[3] - from[3])) * k, pitch: mix(4), vx: same && gap ? (q[0] - p[0]) / gap : 0, vz: same && gap ? (q[2] - p[2]) / gap : 0 });
    });
    const until = (v) => (v > 0 ? Math.max(0.05, v - t) : v < 0 ? 99 : 0), list = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite); // how long is left. Never 0 before we are told so
    g.golds.forEach((s, i) => { s.wait = a.gold?.[i] ? 1 : 0; });
    g.picks.forEach((s, i) => { s.wait = Math.min(99, until(num(a.picks?.[i], -1, 1e6) ?? 0)); });
    g.drops = (Array.isArray(a.drops) ? a.drops.slice(0, 40) : []).filter((d) => list(d, 6) && kindOf(d[1])).map(([id, w, n, x, y, z]) => ({ id, kind: kindOf(w), n, x, y, z }));
    g.map.kegs.forEach((k, i) => { k.hp = [0, 1, 2].includes(a.kegs?.[i]) ? a.kegs[i] : 2; });
    if (g.teams && Array.isArray(a.teams) && a.teams.length === g.teams.length && a.teams.every(Number.isInteger)) g.teams = [...a.teams];
    if (g.teams?.length > 2 && list(a.homes, g.teams.length) && a.homes.every((h) => Number.isInteger(h) && h >= 0 && h < g.teams.length)) g.homes = a.homes;
    if (num(a.head, 0, 1e6) !== null) g.head = a.head;
    if (six(g) && a.ops) unpack(g, a.ops);
    if (Array.isArray(a.girth) && sized(g.rules)) g.ents.forEach((e, i) => { const v = Number(a.girth[i]); if (!e.zombie && v >= 40 && v <= 300) resize(e, v / 100); });
    if (Array.isArray(a.unlit) && black(g)) for (const e of g.ents) if (!lamped(g, e)) e.torch = undefined; else if (carries(g, e)) e.torch = true; else if (e.id !== this.seat || e.torch === undefined) e.torch = !a.unlit.includes(e.id);
    if (Array.isArray(a.mines)) g.mines = a.mines.slice(0, 99).filter((m) => list(m, 10) && g.ents[m[1]] && (NADES[m[2]]?.mine || NADES[m[2]]?.stick) && (m[9] === -1 || g.ents[m[9]] || g.tanks[m[9] - 100])).map(([id, by, kind, x, y, z, yaw, t, hop, on]) => ({ id, by, kind, x, y, z, yaw, t, hop, on, ...(on >= 0 ? { off: [x, y, z] } : {}) }));
    if ((six(g) || g.rules.kits === 2) && Array.isArray(a.los)) for (const l of a.los.slice(0, SEATS)) if (Array.isArray(l) && g.ents[l[0]]) g.ents[l[0]].lo = cleanLoadout(l.slice(1));
    if (front(g) && list(a.line, 3) && g.map.front.lines[a.line[0]]) [g.line, g.sown, g.fell] = a.line;
    g.salvo = list(a.sal, 6) && g.ents[a.sal[0]] ? { by: a.sal[0], from: a.sal[1], seed: a.sal[2], x: a.sal[3], y: a.sal[4], z: a.sal[5] } : null;
    g.tanks.forEach((s, i) => {
      const q = a.tanks?.[i];
      if (!list(q, 9 + (s.crew?.length ?? 0))) return;
      const by = g.ents[q[0]] && !g.ents[q[0]].off ? q[0] : -1, mine = by === this.seat;
      if (s.by !== by) { if (g.ents[s.by]?.tank === i + 1) g.ents[s.by].tank = 0; if (mine) { sit(g, s, g.ents[by]); s.ap = !!q[7]; } s.by = by; }
      const gun = g.ents[q[8]] && !g.ents[q[8]].off ? q[8] : -1;
      if (s.gun !== gun) { if (g.ents[s.gun]?.ride === i + 1) g.ents[s.gun].ride = 0; if (gun === this.seat) mount(g, s, g.ents[gun]); s.gun = gun; }
      if (gun >= 0) g.ents[gun].ride = i + 1;
      s.crew?.forEach((was, n) => {
        const now = g.ents[q[9 + n]] && !g.ents[q[9 + n]].off ? q[9 + n] : -1;
        if (was === now) return;
        if (g.ents[was]?.aboard === i + 1 && !q.slice(9).includes(was)) g.ents[was].aboard = 0;
        s.crew[n] = now;
        if (now === this.seat && seatOf(s, g.ents[now]) === n) ride(g, s, g.ents[now], n); else if (now >= 0) g.ents[now].aboard = i + 1;
      });
      if (s.wait > 0 && s.wait < 9 && !q[2] && bySea(g, s)) s.ashore = g.t; // its craft has just landed
      Object.assign(s, { hp: q[1], wait: until(q[2]) });
      if (mine) return; // we know better where that is
      const at = by < 0 ? { x: q[4], y: q[5], z: q[6] } : g.ents[by], turn = Math.atan2(Math.sin(q[3] - s.hull), Math.cos(q[3] - s.hull));
      if (by >= 0) at.tank = i + 1;
      s.v = by < 0 ? 0 : -at.vx * Math.sin(s.hull) - at.vz * Math.cos(s.hull);
      Object.assign(s, { x: at.x, y: at.y, z: at.z, hull: s.hull + (Math.abs(turn) > 1 ? turn : turn * 0.2) });
    });
    g.copters = [];
    if (Array.isArray(a.cop) && a.cop.length % 4 === 0 && a.cop.length <= SEATS * 4 && a.cop.every(Number.isFinite)) for (let i = 0; i < a.cop.length; i += 4) {
      const [by, from, turn, man] = a.cop.slice(i, i + 4), was = g.ents[by] && copterOf(g, g.ents[by]);
      if (g.ents[by] && !was) g.copters.push({ by, from, turn, man: !!man });
    }
    if (g.wave && list(a.wave, 3)) [g.wave.n, g.wave.left, g.wave.rest] = [a.wave[0], a.wave[1], until(a.wave[2])];
    if (g.road && list(a.road, 5) && a.road.slice(0, 3).every((v) => Number.isInteger(v) && v >= 0 && v < AREAS.length)) { const [at, open, shut, work, fuse] = a.road; Object.assign(g.road, { at, open, shut, work, fuse }); }
    if (g.stash && list(a.stash, 8)) { const [n, x, z, due, work, by, ...who] = a.stash; Object.assign(g.stash, { n, x, z, y: groundAt(g.map, x, z), due: due || Infinity, work, by: [0, 1].includes(by) ? by : -1, who, down: due > 0 && g.t >= due }); }
    if (g.food && Array.isArray(a.food) && a.food.length <= 500 && a.food.length % 5 === 0 && a.food.every(Number.isFinite)) g.food.bits = Array.from({ length: a.food.length / 5 }, (_, k) => a.food.slice(k * 5, k * 5 + 5)).filter((b) => g.ents[b[1]]).map(([id, of, x, y, z]) => ({ id, of, x, y, z, t: 0 }));
    if (g.king && list(a.king, 1)) g.king.id = g.ents[a.king[0]] ? a.king[0] : -1;
    if ((g.food || g.king) && Array.isArray(a.mass) && a.mass.length <= SEATS * 2 && a.mass.every(Number.isFinite)) { const big = new Map(); for (let k = 0; k + 1 < a.mass.length; k += 2) big.set(a.mass[k], a.mass[k + 1]); for (const e of g.ents) grow(e, big.get(e.id) ?? 0); }
    if (g.shoal && Array.isArray(a.shoal) && a.shoal.length < SEATS * 20 && a.shoal.every(Number.isFinite)) {
      const [x, z, until, ...rest] = a.shoal, s = g.shoal;
      Object.assign(s, { x, z, until, y: floorAt(g.map, x, z, 0.4), schools: {} });
      for (let k = 0; k < rest.length;) { const [id, n] = [rest[k], rest[k + 1]]; if (!g.ents[id] || !(n > 0 && n < 40)) break; s.schools[id] = rest.slice(k + 2, k + 2 + n).filter((i) => g.ents[i]); k += 2 + n; }
    }
    if (g.shoal && Array.isArray(a.loose) && a.loose.length <= 300 && a.loose.length % 5 === 0 && a.loose.every(Number.isFinite)) g.shoal.loose = Array.from({ length: a.loose.length / 5 }, (_, k) => a.loose.slice(k * 5, k * 5 + 5)).filter((f) => g.ents[f[1]]).map(([id, of, x, y, z]) => ({ id, of, x, y, z, t: g.t, hold: 0 }));
    if (g.rally && list(a.rally, 2 + g.rally.cars.length * 4)) {
      [g.rally.go, g.rally.over] = a.rally;
      g.rally.cars.forEach((c, i) => { const [at, gate, far, done] = a.rally.slice(2 + i * 4, 6 + i * 4); Object.assign(c, { gate, lap: Math.floor(gate / 6), done }); if (Math.abs(c.far - far) > 12 && g.map.course.at[at]) Object.assign(c, { far, at }); });
    }
    if (g.haul && Array.isArray(a.haul) && a.haul.length % 8 === 1 && a.haul.length < 26 && a.haul.every(Number.isFinite)) {
      g.haul.big = !!a.haul[0];
      g.haul.loads = [];
      for (const s of g.tanks) s.cargo = 0;
      for (let k = 1; k < a.haul.length; k += 8) {
        const [i, worth, x, z, due, on, by, work] = a.haul.slice(k, k + 8), t = g.tanks[on];
        if (t) t.cargo = i + 1;
        g.haul.loads.push({ i, worth, x: t?.x ?? x, z: t?.z ?? z, y: t?.y ?? floorAt(g.map, x, z, 60), due, on: t ? on : -1, by: [0, 1].includes(by) ? by : -1, work });
      }
    }
    if (g.bomb && list(a.bomb, 13)) {
      const [round, attack, over, by, x, y, z, planted, fuse, left, who, work, idle] = a.bomb, held = g.ents[by];
      Object.assign(g.bomb, { round, attack: +!!attack, over: until(over), by: held ? by : -1, x: held?.x ?? x, y: held?.y ?? y, z: held?.z ?? z, planted: [0, 1].includes(planted) ? planted : -1, fuse: until(fuse), left: until(left), who: g.ents[who] ? who : -1, work, idle: !!idle });
    }
    g.sectors.forEach((s, i) => { const q = a.sectors?.[i]; const side = (v) => (Number.isInteger(v) && v >= 0 && v < g.teams.length ? v : -1); if (list(q, 3 + g.teams.length)) Object.assign(s, { own: side(q[0]), lead: side(q[1]), lean: Math.max(0, Math.min(1, q[2])), who: q.slice(3).map((v) => v | 0) }); });
    g.flags.forEach((s, i) => {
      const q = a.flags?.[i];
      if (!list(q, 5)) return;
      Object.assign(s, { by: g.ents[q[0]] ? q[0] : -1, out: !!q[1], x: q[2], y: q[3], z: q[4] });
      if (s.by >= 0) Object.assign(s, { x: g.ents[s.by].x, y: g.ents[s.by].y, z: g.ents[s.by].z });
    });
  }
  happen(e, out) {
    const { g } = this;
    const who = g.ents[e.id];
    const mine = e.id === this.seat;
    if (OWN.includes(e.type) && mine) return; // already shown
    if (['shot', 'scatter', 'rail', 'snipe'].includes(e.type) && who) { const arm = e.shot?.arm ?? e.arm; who[e.shot?.smg || (arm !== undefined && byCode(arm).quiet) ? 'soft' : 'loud'] = g.t; } // who gives themselves away in a ghillie suit
    if (['shot', 'cannon'].includes(e.type)) g.shots.push(...(e.type === 'cannon' ? volley(e.shot) : [{ ...e.shot, ago: 0 }]));
    if (e.type === 'copter' && mine && ['give', 'call'].includes(e.what)) who.copter = e.what === 'give';
    if (e.type === 'salvo' && mine && e.what !== 'lies') who.salvo = +(e.what === 'give');
    const row = e.type === 'tank' && Array.isArray(this.slow.tanks) && this.slow.tanks[e.tank]; // or what we last heard would put them back
    if (Array.isArray(row)) {
      const t = g.tanks[e.tank], { what, id } = e, by = what === 'in' ? id : what === 'down' || row[0] === id ? -1 : row[0], gun = what === 'gun' ? id : what === 'down' || row[8] === id ? -1 : row[8];
      const crew = row.slice(9).map((q, n) => (what === 'seat' && n === e.seat ? id : what === 'down' || q === id ? -1 : q));

      if (what !== 'back') this.slow.tanks = this.slow.tanks.map((q) => (q === row ? [by, what === 'down' ? 0 : row[1], row[2], row[3], t.x, t.y, t.z, row[7], gun, ...crew] : q));
    }
    if (e.type === 'rally' && e.what === 'spun') { const t = g.tanks[e.tank]; Object.assign(t, { lost: g.t + SPUN, spin: (t.spin ?? 0) + Math.sign(e.side || 1) * 4.5 }); }
    if (e.type === 'rally' && e.what === 'fuel') { const t = g.tanks[e.tank]; t.boost = Math.max(0, Math.min(1, (t.boost ?? 0) + e.n)); }
    if (e.type === 'tank' && mine && ['in', 'gun', 'seat', 'out'].includes(e.what)) {
      const t = g.tanks[e.tank];
      if (e.what === 'in') { if (g.ents[t.by] && t.by !== e.id) g.ents[t.by].tank = 0; sit(g, t, who); t.ap = !!row?.[7]; }
      else if (e.what === 'gun') { if (who.tank) { who.tank = 0; t.by = -1; } mount(g, t, who); }
      else if (e.what === 'seat') ride(g, t, who, e.seat);
      else { if (who.ride) { who.ride = 0; t.gun = -1; } else if (who.aboard) { const n = seatOf(t, who); if (n >= 0) t.crew[n] = -1; who.aboard = 0; } else { who.tank = 0; t.by = -1; } Object.assign(who, { x: e.x, y: e.y, z: e.z, px: e.x, py: e.y, pz: e.z, vx: 0, vy: 0, vz: 0 }); }
    }
    if (e.type === 'cod') who.tank = who.ride = who.aboard = 0;
    if (e.type === 'cod' && e.by !== e.id && extra(g, who)) g.ents[e.by].outed = g.t + OUTED;
    if (e.type === 'knock' && mine && !who.dead) shove(e, who, e.n, Math.min(0.9, e.n));
    if (e.type === 'parry' && e.id !== e.o && [e.id, e.o].includes(this.seat)) g.ents[this.seat].slapped = PARRIED;
    if (e.type === 'shatter') who.broken = true;
    if (!mine) { // so that others can be seen to load
      if (e.type === 'reload') who.reload = 1.1;
      if (e.type === 'snipe' && e.ball) who.ram = RAM;
      if (e.type === 'cod') who.reload = who.ram = 0;
    }
    if (e.type === 'toss') g.nades.push({ ...e.nade });
    if (e.type === 'fire') ignite(g, e.of, e.x, e.y, e.z, e.id);
    if (e.type === 'cloud') g.clouds.push({ x: e.x, y: e.y, z: e.z, t: g.t, kind: e.kind, by: e.id });
    if (e.type === 'flash') { g.nades = g.nades.filter((n) => (mine ? !(n.by === this.seat && n.kind === 6 && n.fuse < 0.5) : n.id !== e.nade)); for (let i = 0; i < e.hit.length; i += 2) g.ents[e.hit[i]].dazed = e.hit[i + 1]; }
    if (e.type === 'boom') {
      // Ours has its own number here, so match that one by whose it is.
      const i = e.rocket || e.keg !== undefined ? -1 : g.nades.findIndex((n) => (mine ? n.by === this.seat : n.id === e.nade));
      if (i >= 0 && g.nades[i].fuse < 0.5) g.nades.splice(i, 1);
      const me = g.ents[this.seat];
      if (e.rocket) g.shots = g.shots.filter((s) => s.id !== e.nade || s.by === this.seat);
      if (!me.dead && !me.tank && !me.ride && !me.aboard && blastOn(g.map, e, me)) shove(e, me, push(e));
      blow(g, e.x, e.y, e.z, e.big === true, holeBy(e));
    }
    if (e.type === 'fall') bringDown(g, e.n);
    if (e.type === 'chip') blow(g, e.x, e.y, e.z, false, e.k ?? CHUNK);
    if (e.type === 'zap' && e.to >= 0) Object.assign(g.ents[e.to], { heat: Math.max(0, Math.min(1, e.heat)), warm: 0.25 });
    if (e.type === 'frost' && e.to >= 0) Object.assign(g.ents[e.to], { cold: Math.max(0, Math.min(1, e.cold)), chilled: 0.25 });
    if (e.type === 'freeze') freeze(g, who, e.by);
    if (e.type === 'road' && e.what !== 'set') gate(g, e.n, e.what === 'blow');
    if (e.type === 'wave' && e.what === 'clear' && g.road && g.ents[this.seat] && !g.ents[this.seat].dead) restock(g, g.ents[this.seat]);
    if (e.type === 'six' && e.what === 'set') g.tanks[e.tank].fuse = g.t + e.s;
    if (e.type === 'gold' && mine) who.nades = Math.max(who.nades, g.rules.nades);
    if (e.type === 'streak' && mine) restock(g, who);
    if (e.type === 'pick' && mine) {
      if (e.lost) who[WEAPONS[e.lost].special] = 0; else if (e.lost === 0) who.gun = false;
      give(who, e.kind, g, e.n);
      if (e.kind === 'shell') who.barrels = 2;
      if (e.kind === 'musket' && e.n !== undefined) who.ram = RAM;
    }
    if (e.type === 'streak') who.streak = e.n;
    if (e.type === 'splat') {
      g.shots = g.shots.filter((s) => s.by === this.seat || s.id !== e.shot);
      if (who && e.hurt) who.hurt = 0.18;
    }
    if (e.type === 'cod') { who.dead = who.out = outFor(g, who); who.killer = e.by === e.id ? 'You' : g.ents[e.by].name; }
    if (e.type === 'spawn') { who.broken = false; who.path = []; }
    if (e.type === 'spawn') who.chute = front(g) && e.chute ? 1 : 0;
    if (e.type === 'spawn' && mine) {
      firstAgain(who);
      const y = e.y ?? groundAt(g.map, e.x, e.z);
      who.life = e.life - 1; // what they are dealt goes by it (uneven.js)
      Object.assign(who, { ...kit(g, who), x: e.x, y, z: e.z, px: e.x, py: y, pz: e.z, vx: 0, vy: 0, vz: 0, yaw: e.yaw, life: e.life, dead: 0, shield: 1.3, boat: (front(g) || six(g)) && e.boat ? e.boat : 0, grounded: !e.chute });
    }
    if (e.type === 'grade' && mine) reward(g, who, e.n, e.kind);
    if (e.type === 'win') { g.winner = who; g.won = g.teams ? who.team : null; }
    out.push(e);
  }
  close() { this.over = true; this.link.close(); }
}
