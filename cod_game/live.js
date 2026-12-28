// The game's side of the server in server/. When SERVER is empty, or it doesn't answer,
// online play goes straight between devices instead (net.js).

/** Where the server is, such as https://NAME.onrender.com. Only ever an address you control:
 *  people's passwords are sent to it. */
export const SERVER = globalThis.__codServer ?? '';

/** Join a room by code, or make one with no code. Rejects with why: offline, nobody, busy, spent. */
export function dial(code = '') {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${SERVER.replace(/^http/, 'ws')}/play${code ? `?code=${encodeURIComponent(code)}` : ''}`);
    const hears = [], ends = [], early = [];
    let ready = false;
    const slow = setTimeout(() => { reject(new Error('offline')); ws.close(); }, 9000);
    const fail = (why) => { clearTimeout(slow); reject(new Error(why)); };
    ws.onmessage = ({ data }) => {
      let m;
      try { m = JSON.parse(data); } catch { return; }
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

/** Ask the server something. Throws an Error whose message can be shown. */
export async function ask(path, body, token) {
  let res, value;
  try {
    res = await fetch(`${SERVER}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(12000) });
    value = await res.json();
  } catch { throw new Error('Couldn’t reach the server. Try again in a moment.'); }
  if (!res.ok) throw new Error(value.error ?? 'Something went wrong.');
  return value;
}
