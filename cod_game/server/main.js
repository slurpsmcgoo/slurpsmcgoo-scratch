// Cod's server: accounts and rankings over HTTPS, matches over WebSocket. See server/README.md.
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { VERSION } from '../online.js';
import { Refusal, openAccounts } from './accounts.js';
import { openFights } from './fights.js';
import { openUsage } from './usage.js';
import { openSetups } from './setups.js';
import { openMades } from './made.js';
import { openRecords } from './records.js';
import { openLine, openRanked } from './ranked.js';
import { openMail } from './mail.js';
import { LEVELS } from '../sim.js';
import { isList } from '../lists.js';
import { openRooms } from './rooms.js';
import { upgrade } from './ws.js';

/** One home has a whole block of the newer, longer addresses, so those count by their first half. */
export function household(address) {
  if (!address.includes(':') || address.includes('.')) return address;
  const [head, tail] = address.split('::'), a = head.split(':'), b = tail ? tail.split(':') : [];
  return (tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b]).slice(0, 4).map((p) => p.replace(/^0+(?=.)/, '') || '0').join(':');
}
const LINKS = 40; // open connections from one address: a big party on one Wi-Fi, but not all there are
const HOSTING = 5; // matches one address may have opened that are still there

export function serve({ port = 10000, data = ':memory:', origins = [], monthlyGB = 75, most = 30, owner = '', mail = null } = {}) {
  const accounts = openAccounts(data, Date.now, mail);
  const setups = openSetups(accounts.db);
  const mades = openMades(accounts.db);
  const records = openRecords(accounts.db);
  const ranked = openRanked(accounts.db);
  const rooms = openRooms(accounts, { most, setups, records, ranked, mades });
  const line = openLine({ accounts, ranked, version: VERSION, ready: (kind, who) => (spent() ? null : rooms.match(kind, who)) });
  const pairing = setInterval(() => { try { line.tend(); } catch (err) { console.error('line', err); } }, 500);
  const usage = openUsage(accounts.db);
  usage.begin(accounts.cooks().reduce((n, c) => n + c.cod, 0));
  const fights = openFights(accounts.db);
  accounts.fought = fights.add;
  accounts.scholar = () => ranked.first('school');
  accounts.crowned = (id) => !!id && accounts.owns(id, owner);
  accounts.cooked = (n) => { if (n > 0) usage.add('cooked', n); };
  let cooks = [], cooksAt = -Infinity; // everyone, worked out at most every 20 seconds
  let sent = 0; // bytes not yet written down
  const count = (n) => { sent += n; };
  const note = () => { const n = sent; sent = 0; if (n) usage.add('bytes', n); usage.peak('peak', rooms.people); return accounts.traffic(n); };
  const ledger = setInterval(() => { try { note(); } catch (err) { console.error('ledger', err); } }, 30e3);
  // The host charges for traffic. Past this much in a month, no new matches: it keeps the bill down.
  const spent = () => accounts.traffic() + sent > monthlyGB * 1e9;

  const allowed = (origin) => origins.includes(origin);
  /** The visitor's address, only for slowing down floods; it is never stored. Render sits behind
   *  Cloudflare, which sets the first of these. The others could be made up, so wrong
   *  passwords are limited by name too. */
  const from = (req) => household(String(req.headers['cf-connecting-ip'] ?? req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '').split(',')[0].trim());
  const recent = new Map(); // requests in the last minute, by address
  const often = (key, limit) => { const n = (recent.get(key) ?? 0) + 1; recent.set(key, n); return n > limit; };
  const clear = setInterval(() => recent.clear(), 60e3);

  const body = (req, most = 4000) => new Promise((resolve, reject) => {
    let text = '';
    req.setEncoding('utf8');
    req.on('data', (d) => { text += d; if (text.length > most) { reject(new Refusal(413, 'Too much.')); req.destroy(); } });
    req.on('end', () => { try { const v = JSON.parse(text || '{}'); if (!v || typeof v !== 'object') throw 0; resolve(v); } catch { reject(new Refusal(400, 'That didn’t make sense.')); } });
    req.on('error', reject);
  });
  const token = (req) => /^Bearer (.{20,100})$/.exec(req.headers.authorization ?? '')?.[1];
  const known = (req) => { const me = accounts.whose(token(req)); if (!me) throw new Refusal(401, 'You are signed out.'); return me; };
  const around = new Map(); // who has the game open: id → when they last asked about their friends. Never stored.
  /** Someone's friends, and what each is doing. Only friends are told this. */
  const friends = (id) => {
    if (around.size > 5000) around.clear();
    around.set(id, Date.now());
    const list = accounts.friends(id);
    return { ...list, friends: list.friends.map((p) => ({ ...p, ...(rooms.where(p.id) ?? { doing: Date.now() - (around.get(p.id) ?? 0) < 75e3 ? 'here' : 'away' }) })) };
  };
  const API = {
    'POST /api/signup': async (req) => { const b = await body(req); const made = await accounts.signUp(b.name, b.password); usage.add('accounts'); return made; },
    'POST /api/signin': async (req) => { const b = await body(req); return accounts.signIn(b.name, b.password, from(req)); },
    'POST /api/recover': async (req) => { const b = await body(req); return accounts.recover(b.name, b.code, b.password, from(req)); },
    'POST /api/signout': async (req) => { accounts.signOut(token(req)); return {}; },
    'POST /api/delete': async (req) => { const b = await body(req); return accounts.leave(token(req), b.password, from(req)); },
    'GET /api/me': async (req) => { const me = accounts.whose(token(req)); return { me, mails: accounts.mails, email: me && accounts.email(me.id) }; },
    'POST /api/forgot': async (req) => { const b = await body(req); if (often(`mail ${from(req)}`, 5)) throw new Refusal(429, 'Slow down a little, then try again.'); return accounts.forgot(b.name, from(req)); },
    'POST /api/email': async (req) => { const b = await body(req); if (often(`mail ${from(req)}`, 5)) throw new Refusal(429, 'Slow down a little, then try again.'); return accounts.askEmail(token(req), b.email, b.password, from(req)); },
    'POST /api/confirm': async (req) => { const b = await body(req); return accounts.addEmail(token(req), b.code, from(req)); },
    'POST /api/noemail': async (req) => accounts.dropEmail(token(req)),
    'POST /api/skin': async (req) => { const b = await body(req), { id } = known(req); return { skin: accounts.wear(id, accounts.dressed(b.skin, id)) }; },
    'GET /api/rooms': async () => ({ rooms: rooms.listed() }),
    'GET /api/ranked': async () => ({ ...ranked.list(), laude: ranked.first('school'), waiting: line.size, people: rooms.people }),
    'GET /api/setups': async (req) => { const me = accounts.whose(token(req)); return { setups: setups.list(me?.id), ...(me && accounts.owns(me.id, owner) ? { owner: true } : {}) }; },
    'POST /api/setup': async (req) => { const b = await body(req), { id } = known(req); if (often(`setup ${id}`, 10)) throw new Refusal(429, 'Slow down a little, then try again.'); return setups.save(id, b); },
    'POST /api/rate': async (req) => { const b = await body(req), { id } = known(req); if (often(`rate ${id}`, 40)) throw new Refusal(429, 'Slow down a little, then try again.'); return setups.rate(id, b.id, b.vote); },
    'POST /api/unsetup': async (req) => { const b = await body(req), { id } = known(req); return setups.remove(id, b.id, accounts.owns(id, owner)); },
    'GET /api/made': async (req) => { const me = accounts.whose(token(req)); return { made: mades.list(me?.id), ...(me && accounts.owns(me.id, owner) ? { owner: true } : {}) }; },
    'GET /api/arena': async (req) => mades.get(new URLSearchParams(req.url.split('?')[1]).get('id'), accounts.whose(token(req))?.id),
    'POST /api/made': async (req) => { const { id } = known(req), b = await body(req, 40000); if (often(`made ${id}`, 8)) throw new Refusal(429, 'Slow down a little, then try again.'); const done = mades.save(id, b); if (b.shared !== false) accounts.record(id, { facts: { 'best.shared': 1 }, points: 0 }); return done; },
    'POST /api/ratemade': async (req) => { const b = await body(req), { id } = known(req); if (often(`rate ${id}`, 40)) throw new Refusal(429, 'Slow down a little, then try again.'); return mades.rate(id, b.id, b.vote); },
    'POST /api/unmade': async (req) => { const b = await body(req), { id } = known(req); return mades.remove(id, b.id, accounts.owns(id, owner)); },
    'GET /api/friends': async (req) => friends(known(req).id),
    'POST /api/befriend': async (req) => { const b = await body(req), { id } = known(req); if (often(`friend ${id}`, 20)) throw new Refusal(429, 'Slow down a little, then try again.'); accounts.befriend(id, b.name); return friends(id); },
    'POST /api/unfriend': async (req) => { const b = await body(req), { id } = known(req); accounts.unfriend(id, b.id); return friends(id); },
    'GET /api/records': async () => ({ records: records.list() }),
    'GET /api/ranks': async () => ({ ranks: accounts.ranks() }),
    'GET /api/stats': async (req) => { const { id } = known(req); const s = accounts.stats(id); if (mades.has(id)) s.stats['best.shared'] = 1; return { ...s, ...(accounts.founder(id) ? { founder: true } : {}), ...(accounts.laude(id) ? { laude: true } : {}), ...(accounts.owns(id, owner) ? { owner: true } : {}) }; },
    /** For the first page: how much has been cooked, who cooked the most, and where the one asking comes. */
    'GET /api/world': async (req) => {
      if (performance.now() - cooksAt > 20e3) [cooks, cooksAt] = [accounts.cooks(), performance.now()];
      const me = accounts.whose(token(req)), at = me ? cooks.findIndex((c) => c.id === me.id) : -1;
      return { ...usage.cooked(), top: cooks.slice(0, 20), of: cooks.length, ...(at < 0 ? {} : { me: { place: at + 1, cod: cooks[at].cod } }) };
    },
    'POST /api/usage': async (req) => { const b = allowed(req.headers.origin) && !often(`use ${from(req)}`, 30) ? await body(req) : null; if (!b || !(b.k === 'fights' ? fights : usage).hear(b)) throw new Refusal(400, 'Not counted.'); return {}; },
    'GET /api/usage': async (req) => {
      if (!accounts.owns(known(req).id, owner)) throw new Refusal(403, 'Only the owner of the game can see this.');
      const days = Number(new URLSearchParams(req.url.split('?')[1]).get('days'));
      return { ...usage.report([7, 30, 90, 365].includes(days) ? days : 30), online: rooms.people, bytes: accounts.traffic() + sent, limit: monthlyGB * 1e9 };
    },
    'GET /api/fights': async (req) => {
      if (!accounts.owns(known(req).id, owner)) throw new Refusal(403, 'Only the owner of the game can see this.');
      return fights.report(Number(new URLSearchParams(req.url.split('?')[1]).get('v')));
    },
    'GET /health': async () => ({ ok: true, version: VERSION, commit: (process.env.RENDER_GIT_COMMIT ?? '').slice(0, 7), rooms: rooms.size, people: rooms.people, ...rooms.strain }),
  };

  const server = createServer(async (req, res) => {
    const { origin } = req.headers;
    const head = { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'origin' };
    if (allowed(origin)) Object.assign(head, { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' });
    const reply = (status, value) => { const text = JSON.stringify(value); count(text.length + 300); res.writeHead(status, head).end(text); };
    if (req.method === 'OPTIONS') return void res.writeHead(204, head).end();
    const path = req.url.split('?')[0], todo = API[`${req.method} ${path}`];
    if (!todo) return reply(404, { error: 'Nothing here.' });
    if (path !== '/health' && often(from(req), 120)) return reply(429, { error: 'Slow down a little, then try again.' });
    if (path === '/api/signup' && often(`new ${from(req)}`, 5)) return reply(429, { error: 'Too many new accounts at once. Wait a minute.' });
    try { reply(200, await todo(req)); } catch (err) {
      if (err instanceof Refusal) return reply(err.status, { error: err.message });
      console.error(path, err);
      reply(500, { error: 'Something went wrong on the server.' });
    }
  });
  server.headersTimeout = 10e3;
  server.requestTimeout = 15e3;

  let links = 0;
  const each = new Map(); // open connections, by address
  server.on('upgrade', (req, socket, first) => {
    socket.on('error', () => {});
    const [path, search] = req.url.split('?'), who = from(req); // not new URL(), which throws at nonsense
    if (path !== '/play' || !allowed(req.headers.origin) || links >= 250 || (each.get(who) ?? 0) >= LINKS || often(`play ${who}`, 40)) return void socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    const link = upgrade(req, socket, first, count);
    if (!link) return;
    links++;
    each.set(who, (each.get(who) ?? 0) + 1);
    let tokens = 200; // at most about 150 messages a second, with some to spare
    const refill = setInterval(() => { tokens = Math.min(300, tokens + 75); }, 500);
    link.onMessage(() => { if (--tokens < 0) link.close(1008); });
    const shy = setTimeout(() => link.close(1008), 15e3); // connected, but never says a word
    link.onMessage(() => clearTimeout(shy));
    link.onClose(() => { links--; clearInterval(refill); clearTimeout(shy); if (each.get(who) > 1) each.set(who, each.get(who) - 1); else each.delete(who); });
    const no = (why) => { link.send({ k: 'no', why }); setTimeout(() => link.close(), 300); };
    const asked = new URLSearchParams(search), code = asked.get('code'), list = asked.get('list'), level = asked.get('level');
    if (asked.has('line')) { link.send({ k: 'room', code: 'LINE' }); return line.join(link); }
    if (!code && spent()) return no('spent');
    if (list && list !== 'any' && !isList(list)) return no('nobody');
    const room = code ? rooms.get(code.toUpperCase()) : list ? rooms.play(list, Object.hasOwn(LEVELS, level ?? '') ? level : null) : rooms.create(who, HOSTING);
    if (!room) return no(code ? 'nobody' : 'busy');
    link.send({ k: 'room', code: room.code });
    room.accept(link);
  });
  return new Promise((resolve) => server.listen(port, () => resolve({
    port: server.address().port, accounts, rooms,
    close() { clearInterval(ledger); clearInterval(clear); clearInterval(pairing); rooms.close(); note(); server.close(); setTimeout(() => { server.closeAllConnections(); accounts.close(); }, 500); },
  })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.env.DATA_DIR ?? '.data';
  mkdirSync(dir, { recursive: true });
  // The game's own address and owner are here, not only in Render's settings, which don't always follow render.yaml.
  const SITE = ['https://getcodded.com', 'https://www.getcodded.com'];
  const app = await serve({ port: Number(process.env.PORT ?? 10000), data: join(dir, 'cod.sqlite'), origins: [...SITE, ...(process.env.ORIGINS ?? 'http://localhost:5176').split(',').map((o) => o.trim())], monthlyGB: Number(process.env.MONTHLY_GB ?? 75), owner: process.env.OWNER ?? 'codgod', mail: openMail({ key: process.env.RESEND_API_KEY }) });
  console.log(`Cod server on port ${app.port}`);
  for (const s of ['SIGTERM', 'SIGINT']) process.once(s, () => { app.close(); setTimeout(() => process.exit(0), 1200); });
}
