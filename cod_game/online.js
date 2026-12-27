// Online matches. One player's device hosts: it runs the only real match (sim.js) and
// tells everyone what happened. Guests move their own cod straight away, and see the
// others a moment in the past, so everything stays smooth. No DOM and no networking
// here: a link is anything with send(message, fast), onMessage, onClose and close().
// fast messages may be lost or arrive out of order; the others always arrive.
import { mapById } from './maps.js';
import { ARENA, NADES, NAMES, blastOn, createGame, empty, fire, flyNades, flyShots, heading, move, shove, spawn, step, tick, toss } from './sim.js';

export const VERSION = 2; // raise when the messages change
export const SEATS = 7;
export const DELAY = 0.1; // seconds guests see other cod in the past
const SEND_EVERY = 0.05;
const MAX_REWIND = 0.4;

const num = (v, lo, hi) => (typeof v === 'number' && v >= lo && v <= hi ? v : null);
const r2 = (v) => Math.round(v * 100) / 100;
/** Names come from strangers: keep them short and plain. */
export const cleanName = (s) => String(s ?? '').replace(/[^\p{L}\p{N} '._-]/gu, '').trim().slice(0, 12) || 'Mystery cod';

export class Host {
  /** changed() is called when someone sits down or leaves. seed is for repeatable tests. */
  constructor({ name, level = 'medium', bots = true, seed, map = 'flats', changed = () => {} }) {
    Object.assign(this, { name: cleanName(name), level, bots, seed, map, changed, playing: false, guests: new Map(), wait: 0, seat: 0, tick: 0 });
    this.build();
  }
  build() {
    this.g = createGame({ level: this.level, open: !this.bots, map: this.map, seed: this.seed ?? (Math.random() * 1e9) | 0 });
    this.g.ents[0].name = this.name;
    for (const [seat, p] of this.guests) this.sit(seat, p);
  }
  sit(seat, p) {
    const e = this.g.ents[seat];
    Object.assign(e, { bot: false, remote: true, name: p.name, score: 0, lost: 0 });
    spawn(this.g, e);
  }
  roster() { return this.g.ents.map((e) => [e.name, e.off ? 0 : e.bot ? 1 : 2]); }
  tell(message, fast, except) { for (const [seat, p] of this.guests) if (seat !== except) p.link.send(message, fast); }

  /** Someone has connected. They get a seat once they say hello. */
  accept(link) {
    let seat = 0;
    link.onMessage((m) => {
      if (!m || typeof m !== 'object') return;
      if (m.k === 'hello' && !seat) {
        const free = [1, 2, 3, 4, 5, 6].find((i) => !this.guests.has(i));
        if (m.v !== VERSION || !free) { link.send({ k: 'no', why: m.v !== VERSION ? 'version' : 'full' }); setTimeout(() => link.close(), 500); return; }
        seat = free;
        const p = { link, name: cleanName(m.name) };
        this.guests.set(seat, p);
        this.sit(seat, p);
        link.send({ k: 'hi', seat, level: this.level, map: this.map, playing: this.playing, t: this.g.t, who: this.roster() });
        if (this.playing) link.send(this.placing(seat));
        this.tell({ k: 'who', who: this.roster() }, false, seat);
        this.changed(`${p.name} joined`);
      } else if (seat && this.guests.get(seat)?.link === link) this.hear(seat, m);
    });
    link.onClose(() => {
      if (!seat || this.guests.get(seat)?.link !== link) return;
      const { name } = this.guests.get(seat);
      this.guests.delete(seat);
      const e = this.g.ents[seat];
      if (this.bots) { Object.assign(e, { remote: false, bot: true, name: NAMES[seat - 1], score: 0, lost: 0 }); spawn(this.g, e); } else empty(e);
      this.tell({ k: 'who', who: this.roster() });
      this.changed(`${name} left`);
    });
  }
  placing(seat) { const e = this.g.ents[seat]; return { k: 'ev', t: this.g.t, ev: [{ type: 'spawn', id: seat, x: e.x, z: e.z, yaw: e.yaw, life: e.life }] }; }

  /** A guest reports where it is, or that it fired. Trust it, within reason. */
  hear(seat, m) {
    const e = this.g.ents[seat];
    if (!this.playing || e.dead || m.life !== e.life) return;
    const x = num(m.x, -ARENA, ARENA), y = num(m.y, 0, 9), z = num(m.z, -ARENA, ARENA), yaw = num(m.yaw, -1e4, 1e4), pitch = num(m.pitch, -1.6, 1.6);
    if (x === null || y === null || z === null || yaw === null || pitch === null) return;
    if (m.k === 'at' && m.n > (this.guests.get(seat).n ?? -1)) {
      this.guests.get(seat).n = m.n;
      Object.assign(e, { nx: x, ny: y, nz: z, yaw, pitch, vx: num(m.vx, -9, 9) ?? 0, vz: num(m.vz, -9, 9) ?? 0 });
    } else if (m.k === 'toss') {
      Object.assign(e, { x, y, z, nx: x, ny: y, nz: z, yaw, pitch });
      if (e.tossed < 0.15) e.tossed = 0;
      toss(this.g, e, heading(yaw, pitch));
    } else if (m.k === 'fire') {
      Object.assign(e, { x, y, z, nx: x, ny: y, nz: z, yaw, pitch });
      // Messages bunch up on the way, so allow a shot that is a hair early.
      if (e.cool < 0.09) e.cool = 0;
      if (e.reload < 0.3 && e.reload > 0) { e.reload = 0; e.mag = 12; }
      fire(this.g, e, heading(yaw, pitch), Math.max(0, Math.min(MAX_REWIND, this.g.t - (num(m.t, 0, 1e6) ?? this.g.t))));
    }
  }
  start(level = this.level, bots = this.bots, map = this.map) {
    Object.assign(this, { level, bots, map, playing: true });
    for (const p of this.guests.values()) p.n = -1;
    this.build();
    this.g.events.length = 0;
    this.tell({ k: 'go', level, map, who: this.roster() });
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
    if (ev.length) this.tell({ k: 'ev', t: g.t, ev });
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait += SEND_EVERY;
      this.tell({ k: 'now', n: ++this.tick, t: g.t, e: g.ents.map((e) => (e.off ? 0 : [r2(e.x), r2(e.y), r2(e.z), r2(e.yaw), r2(e.pitch), e.hp, e.dead ? Math.max(0.01, r2(e.dead)) : 0, r2(e.shield), e.score, e.lost, e.life])), gold: g.golds.map((s) => +(s.wait > 0)) }, true);
    }
    return ev;
  }
  close() { this.tell({ k: 'bye' }); for (const p of this.guests.values()) setTimeout(() => p.link.close(), 300); this.guests.clear(); }
}

export class Guest {
  /** on: { joined, go, who, gone(why) } */
  constructor(link, name, on) {
    Object.assign(this, { link, on, seat: -1, playing: false, g: null, snaps: [], queue: [], t: 0, quiet: 0, n: 0, wait: 0, mine: new Set(), over: false });
    link.onMessage((m) => this.hear(m));
    link.onClose(() => this.end('lost'));
    link.send({ k: 'hello', v: VERSION, name });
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
      Object.assign(e, { name: cleanName(w?.[0]), bot: w?.[1] === 1 });
      if (!w?.[1]) empty(e);
      else e.off = false;
    });
    this.on.who();
  }
  fresh(t = 0) {
    this.g = createGame({ seed: 1, map: this.map });
    this.g.events.length = 0;
    Object.assign(this, { snaps: [], queue: [], t, quiet: 0 });
    Object.assign(this.g.ents[this.seat], { bot: false, dead: 1 }); // until the host places us
  }
  hear(m) {
    if (this.over || !m || typeof m !== 'object') return;
    if (m.k === 'hi' && this.seat < 0 && num(m.seat, 1, SEATS - 1)) {
      this.seat = m.seat | 0;
      this.playing = !!m.playing;
      this.map = mapById(m.map).id;
      this.fresh(num(m.t, 0, 1e6) ?? 0);
      this.who(m.who);
      this.on.joined(this.playing);
    } else if (m.k === 'no') this.end(m.why === 'full' ? 'full' : 'version');
    else if (m.k === 'bye') this.end('closed');
    else if (this.seat < 0) return;
    else if (m.k === 'go') { this.playing = true; this.map = mapById(m.map).id; this.fresh(); this.who(m.who); this.on.go(); } else if (m.k === 'who') this.who(m.who);
    else if (m.k === 'ev' && Array.isArray(m.ev) && num(m.t, 0, 1e6) !== null) {
      for (const e of m.ev) if (e && this.sound(e)) this.queue.push({ t: m.t, e });
    } else if (m.k === 'now' && Array.isArray(m.e) && num(m.t, 0, 1e6) !== null) {
      const last = this.snaps.at(-1);
      if (last && m.n <= last.n) return; // late
      if (m.e.length !== SEATS || !m.e.every((q) => q === 0 || (Array.isArray(q) && q.length === 11 && q.every(Number.isFinite)))) return;
      this.snaps.push(m);
      this.quiet = 0;
      if (!last || Math.abs(m.t - DELAY - this.t) > 0.6) this.t = Math.max(0, m.t - DELAY);
      if (this.snaps.length > 40) this.snaps.shift();
    }
  }
  /** Is an event from the host well formed? */
  sound(e) {
    const seat = (v) => Number.isInteger(v) && v >= 0 && v < SEATS;
    const at = (o) => ['x', 'z'].every((k) => Number.isFinite(o[k]));
    if (e.type === 'splat') return at(e) && Number.isFinite(e.y) && seat(e.by) && (e.id === -1 || seat(e.id));
    if (e.type === 'cod') return seat(e.id) && seat(e.by);
    if (e.type === 'spawn') return seat(e.id) && at(e) && Number.isFinite(e.yaw) && Number.isInteger(e.life);
    if (e.type === 'shot') return seat(e.id) && e.shot && seat(e.shot.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'spin', 'id'].every((k) => Number.isFinite(e.shot[k]));
    if (e.type === 'toss') return seat(e.id) && e.nade && seat(e.nade.by) && ['x', 'y', 'z', 'vx', 'vy', 'vz', 'fuse', 'id'].every((k) => Number.isFinite(e.nade[k]));
    if (e.type === 'boom') return seat(e.id) && at(e) && Number.isFinite(e.y);
    return ['gold', 'reload', 'win'].includes(e.type) && seat(e.id);
  }

  step(input, dt) {
    const { g } = this;
    const me = g.ents[this.seat];
    this.quiet += dt;
    // Run just behind the host's clock, speeding or slowing a touch to stay there.
    const last = this.snaps.at(-1);
    if (last && this.quiet < 1) {
      const off = last.t + this.quiet - DELAY - this.t;
      this.t += dt * (1 + Math.max(-0.15, Math.min(0.15, off * 2)));
    }
    g.t = this.t;
    for (const e of g.ents) if (!e.off) tick(e, dt);
    this.others();

    if (!me.dead && !g.winner && me.life) {
      const [fx, , fz] = heading(me.yaw = input.yaw);
      me.pitch = input.pitch;
      move(g.map, me, fx * input.z - fz * input.x, fz * input.z + fx * input.x, input.jump, dt);
      const place = () => ({ life: me.life, x: r2(me.x), y: r2(me.y), z: r2(me.z), yaw: me.yaw, pitch: me.pitch });
      if (input.fire && !(me.cool > 0) && !(me.reload > 0)) {
        fire(g, me, heading(me.yaw, me.pitch)); // shown at once; the host decides what it hits
        this.link.send({ k: 'fire', ...place(), t: this.t });
      }
      if (input.toss && toss(g, me, heading(me.yaw, me.pitch))) this.link.send({ k: 'toss', ...place() });
      this.wait -= dt;
      if (this.wait <= 0) {
        this.wait += SEND_EVERY * 0.66;
        this.link.send({ k: 'at', n: ++this.n, ...place(), vx: r2(me.vx), vz: r2(me.vz) }, true);
      }
    }
    const ev = g.events.splice(0).filter((e) => ['shot', 'reload', 'toss'].includes(e.type)); // our own gun and grenades
    flyShots(g, dt, () => {});
    flyNades(g, dt, () => {});
    g.events.length = 0; // the host reports the splats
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
      if (i === this.seat) return;
      e.dead = now[6];
      e.shield = now[7];
      const same = p[10] === q[10] && !(p[6] > 0) && !(q[6] > 0);
      const k = same ? f : 0, from = same ? p : now;
      const mix = (n) => from[n] + (q[n] - from[n]) * k;
      const [x, y, z] = [mix(0), Math.max(0, mix(1)), mix(2)];
      if (Math.hypot(x - e.x, z - e.z) > 4) [e.px, e.py, e.pz] = [x, y, z];
      const dt = b.t - a.t;
      Object.assign(e, { x, y, z, yaw: mix(3), pitch: mix(4), vx: same && dt ? (q[0] - p[0]) / dt : 0, vz: same && dt ? (q[2] - p[2]) / dt : 0 });
    });
    g.golds.forEach((s, i) => { s.wait = a.gold?.[i] ? 1 : 0; });
  }
  happen(e, out) {
    const { g } = this;
    const who = g.ents[e.id];
    const mine = e.id === this.seat;
    if (['shot', 'reload', 'toss'].includes(e.type) && mine) return; // already shown
    if (e.type === 'shot') g.shots.push({ ...e.shot, ago: 0 });
    if (e.type === 'toss') g.nades.push({ ...e.nade });
    if (e.type === 'boom') {
      // Ours has its own number here, so match that one by whose it is.
      const i = g.nades.findIndex((n) => (mine ? n.by === this.seat : n.id === e.nade));
      if (i >= 0 && g.nades[i].fuse < 0.5) g.nades.splice(i, 1);
      const me = g.ents[this.seat];
      if (!me.dead && blastOn(g.map, e, me)) shove(e, me);
    }
    if (e.type === 'gold' && mine) who.nades = NADES;
    if (e.type === 'splat') {
      g.shots = g.shots.filter((s) => s.by === this.seat || s.id !== e.shot);
      if (who && e.hurt) who.hurt = 0.18;
    }
    if (e.type === 'cod') { who.dead = 2.2; who.killer = e.by === e.id ? 'You' : g.ents[e.by].name; }
    if (e.type === 'spawn' && mine) Object.assign(who, { x: e.x, y: 0, z: e.z, px: e.x, py: 0, pz: e.z, vx: 0, vy: 0, vz: 0, yaw: e.yaw, life: e.life, dead: 0, mag: 12, nades: NADES, tossed: 0, reload: 0, cool: 0.4, shield: 1.3 });
    if (e.type === 'win') g.winner = who;
    out.push(e);
  }
  close() { this.over = true; this.link.close(); }
}
