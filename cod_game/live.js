// The game's side of the server in server/. When SERVER is empty, or it doesn't answer,
// online play goes straight between devices instead (net.js).

/** Where the server is. Only ever an address you control:
 *  people's passwords are sent to it. */
import { fromWire } from './wire.js';

export const SERVER = globalThis.__codServer ?? 'https://slurps-cod.onrender.com';

/** The number of the pull request this is a test build of, or null: see kubb-pages.yml. It reads what the real game has
 *  saved on this device, but keeps its own changes apart, is not counted, and doesn't use the server for matches. */
export const ALPHA = /\/alpha\/(\d+)\//.exec(globalThis.location?.pathname ?? '')?.[1] ?? null;

/** Join a room by code, or make one with no code, or with line, wait for a ranked match. Rejects with why: offline, nobody, busy, spent. */
export function dial(code = '', line = false, list = '', level = '') { // list: whichever match of that kind there is, or a new one, with bots of that level
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${SERVER.replace(/^http/, 'ws')}/play${line ? '?line=1' : list ? `?list=${encodeURIComponent(list)}${level && `&level=${encodeURIComponent(level)}`}` : code ? `?code=${encodeURIComponent(code)}` : ''}`);
    const hears = [], ends = [], early = [];
    let ready = false;
    const slow = setTimeout(() => { reject(new Error('offline')); ws.close(); }, 9000);
    const fail = (why) => { clearTimeout(slow); reject(new Error(why)); };
    ws.binaryType = 'arraybuffer';
    ws.onmessage = ({ data }) => {
      let m;
      try { m = typeof data === 'string' ? JSON.parse(data) : fromWire(data); } catch { return; }
      if (!m) return;
      if (ready) return hears.length ? hears.forEach((f) => f(m)) : early.push(m);
      if (m.k !== 'room') return fail(m.why ?? 'offline');
      clearTimeout(slow);
      ready = true;
      resolve({
        code: m.code,
        send: (v) => { if (ws.readyState === 1) ws.send(JSON.stringify(v)); },
        onMessage: (f) => { hears.push(f); early.splice(0).forEach(f); },
        onClose: (f) => ends.push(f),
        close: () => ws.close(),
      });
    };
    ws.onclose = () => { fail('offline'); ends.splice(0).forEach((f) => f()); };
  });
}

/** Which version of the messages the server speaks, or null if it doesn't answer. After a release
 *  it is a few minutes behind the page. */
export async function serverVersion() {
  try { return (await (await fetch(`${SERVER}/health`, { signal: AbortSignal.timeout(6000) })).json()).version ?? null; } catch { return null; }
}

/** Ask the server something. Throws an Error whose message can be shown. */
export async function ask(path, body, token) {
  let res, value;
  try {
    res = await fetch(`${SERVER}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(12000) });
    value = await res.json();
  } catch (err) { throw Object.assign(new Error('Couldn’t reach the server. Try again in a moment.'), { away: err.name !== 'TimeoutError' }); }
  if (res.status === 404 && value.error === 'Nothing here.') throw new Error('The server hasn’t updated to this version yet, so this doesn’t work for now. Try again in a few minutes.');
  if (!res.ok) throw new Error(value.error ?? 'Something went wrong.');
  return value;
}

/** Ask, and if nobody is there, wait for them: an update takes the server away for up to a minute.
 *  Only a request that never arrived is sent again. */
export async function askPatiently(path, body, token, waiting, wait = 2500) {
  try { return await ask(path, body, token); } catch (err) {
    if (!err.away) throw err;
    waiting();
    for (let i = 0; i < 24; i++) {
      await new Promise((ok) => setTimeout(ok, wait));
      if (await serverVersion() !== null) return ask(path, body, token);
    }
    throw err;
  }
}
