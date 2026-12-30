// Connects devices directly to each other with WebRTC. To find each other they use
// PeerJS's free public matchmaking server, which only passes on introductions: once
// connected, the match itself never goes through it. This speaks that server's small
// message format directly, so there is no library to load.
import { fromWire, toWire } from './wire.js';

const BROKER = globalThis.__codBroker ?? 'wss://0.peerjs.com/peerjs?key=peerjs';
const PREFIX = 'slurps-cod-1-';
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789'; // no vowels or look-alikes: easy to read out, no words

// How devices find a way to each other. STUN servers tell a device its own public
// address, which is enough for most home networks. When both networks refuse direct
// connections, everything has to go through a relay (TURN) instead.
const STUN = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'];
// Metered's Open Relay, which publishes this secret for anyone to use (metered.ca/tools/openrelay).
// It is shared and makes no promises. For a dependable one, make a free account there and put
// the address of its credentials here: https://NAME.metered.live/api/v1/turn/credentials?apiKey=KEY
const OWN_RELAY = '';
const RELAY = 'staticauth.openrelay.metered.ca';
const RELAY_SECRET = 'openrelayprojectsecret';

/** The relay wants a login that expires: a date, signed with the shared secret. */
export async function relayLogin(secret, expires) {
  const username = `${expires}:cod`;
  const bytes = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const signed = new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes(username)));
  return { username, credential: btoa(String.fromCharCode(...signed)) };
}
async function routes() {
  if (globalThis.__codIce) return globalThis.__codIce; // tests
  const servers = [{ urls: STUN }];
  try {
    if (OWN_RELAY) servers.push(...await (await fetch(OWN_RELAY, { signal: AbortSignal.timeout(4000) })).json());
  } catch { /* fall back to the shared one */ }
  try {
    if (servers.length === 1) servers.push({ urls: [`turn:${RELAY}:80`, `turn:${RELAY}:443?transport=tcp`, `turns:${RELAY}:443?transport=tcp`], ...await relayLogin(RELAY_SECRET, Math.floor(Date.now() / 1000) + 86400) });
  } catch { /* no relay, then */ }
  return { iceServers: servers };
}

const text = (n, from = '0123456789abcdefghijklmnopqrstuvwxyz') => Array.from(crypto.getRandomValues(new Uint32Array(n)), (v) => from[v % from.length]).join('');
export const tidyCode = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

/** Wrap a message the way the PeerJS library does. The live server drops anything that lacks
 *  one of these fields, and hangs up, without a word. (PeerServer from npm accepts anything.) */
const envelope = (type, body, id) => ({ ...body, type: 'data', connectionId: id, ...(type === 'OFFER' ? { label: id, reliable: true, serialization: 'json' } : {}) });

/** A line to the matchmaking server under our own id. */
function broker(id, onSignal, stay) {
  const token = text(12);
  let ws, beat, done = false, open = false;
  const dial = (resolve, reject) => {
    ws = new WebSocket(`${BROKER}&id=${id}&token=${token}&version=1.5.5`);
    const mine = ws;
    ws.onmessage = ({ data }) => {
      let m;
      try { m = JSON.parse(data); } catch { return; }
      if (m.type === 'OPEN') { open = true; resolve?.(); } else if (m.type === 'ID-TAKEN') { done = true; ws.close(); reject?.(new Error('taken')); } else if (m.type !== 'ERROR') onSignal(m);
    };
    ws.onclose = () => {
      if (mine !== ws) return;
      reject?.(new Error('offline'));
      if (stay && open && !done) setTimeout(() => !done && mine === ws && dial(), 2000); // keep taking new players
    };
  };
  // Phones quietly drop the line while the host is in another app, sharing the code.
  let away = 0;
  const back = () => {
    if (document.hidden) away = Date.now();
    else if (open && !done && Date.now() - away > 3000) { const old = ws; dial(); old.close(); }
  };
  if (stay) document.addEventListener('visibilitychange', back);
  return {
    ready: new Promise((resolve, reject) => {
      dial(resolve, reject);
      setTimeout(() => reject(new Error('offline')), 9000);
      beat = setInterval(() => ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'), 5000);
    }),
    send: (type, dst, payload) => ws.readyState === 1 && ws.send(JSON.stringify({ type, dst, payload })),
    close() { done = true; clearInterval(beat); document.removeEventListener('visibilitychange', back); ws.close(); },
  };
}

/** One connection to one device, as the kind of link online.js expects. */
function connect(signal, ice) {
  const pc = new RTCPeerConnection(ice);
  const sure = pc.createDataChannel('sure', { negotiated: true, id: 0 });
  const fast = pc.createDataChannel('fast', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
  const heard = [], gone = [], early = [];
  let over = false, shaky;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(shaky);
    pc.close();
    gone.forEach((f) => f());
  };
  const link = {
    send(m, quick) {
      const c = quick ? fast : sure;
      if (over || c.readyState !== 'open' || (quick && c.bufferedAmount > 32000)) return;
      try { c.send(m?.k === 'now' ? toWire(m) : JSON.stringify(m)); } catch { /* closing */ }
    },
    onMessage: (f) => heard.push(f),
    onClose: (f) => gone.push(f),
    close: finish,
  };
  sure.binaryType = fast.binaryType = 'arraybuffer';
  for (const c of [sure, fast]) c.onmessage = ({ data }) => {
    if ((data.length ?? data.byteLength) > 60000) return;
    let m;
    try { m = typeof data === 'string' ? JSON.parse(data) : fromWire(data); } catch { return; }
    if (!m) return;
    heard.forEach((f) => f(m));
  };
  sure.onclose = finish;
  pc.onconnectionstatechange = () => {
    clearTimeout(shaky);
    if (pc.connectionState === 'failed') finish();
    if (pc.connectionState === 'disconnected') shaky = setTimeout(finish, 8000);
  };
  pc.onicecandidate = ({ candidate }) => candidate && signal('CANDIDATE', { candidate: candidate.toJSON() });
  const open = Promise.all([sure, fast].map((c) => new Promise((resolve) => { c.onopen = resolve; }))).then(() => link);
  const describe = async (sdp) => {
    await pc.setRemoteDescription(sdp);
    for (const c of early.splice(0)) pc.addIceCandidate(c).catch(() => {});
  };
  return {
    link, open,
    dead: () => over,
    async offer() { await pc.setLocalDescription(); signal('OFFER', { sdp: pc.localDescription.toJSON() }); },
    /** Send the offer again, now with every route found so far. */
    ring() { if (!pc.remoteDescription) signal('OFFER', { sdp: pc.localDescription.toJSON() }); },
    async answer(sdp) { await describe(sdp); await pc.setLocalDescription(); signal('ANSWER', { sdp: pc.localDescription.toJSON() }); },
    /** Our answer may have been lost: say it again, now with every route found. */
    repeat() { if (pc.localDescription && pc.connectionState !== 'connected') signal('ANSWER', { sdp: pc.localDescription.toJSON() }); },
    describe,
    candidate(c) { if (pc.remoteDescription) pc.addIceCandidate(c).catch(() => {}); else early.push(c); },
  };
}

/** Open a room and call onLink for everyone who arrives. */
export async function openRoom(onLink) {
  const ice = await routes();
  for (let tries = 0; ; tries++) {
    const code = text(5, LETTERS);
    const callers = new Map();
    const line = broker(PREFIX + code, async (m) => {
      const { src, payload } = m;
      if (!src || !payload) return;
      if (m.type === 'OFFER' && payload.sdp && !callers.has(src) && callers.size < 40) {
        const c = connect((type, p) => line.send(type, src, envelope(type, p, String(payload.connectionId))), ice);
        callers.set(src, c);
        c.link.onClose(() => callers.delete(src));
        const late = setTimeout(() => c.link.close(), 40000);
        c.open.then((link) => { clearTimeout(late); onLink(link); });
        c.answer(payload.sdp).catch(() => c.link.close());
      } else if (m.type === 'OFFER') callers.get(src)?.repeat();
      else if (m.type === 'CANDIDATE') callers.get(src)?.candidate(payload.candidate);
    }, true);
    try {
      await line.ready;
      return { code, close: () => line.close() };
    } catch (e) {
      line.close();
      if (e.message !== 'taken' || tries > 4) throw new Error('offline');
    }
  }
}

/** Join a room. Fails with 'offline', 'nobody' or 'blocked'. */
export async function joinRoom(code, onFound = () => {}) {
  const host = PREFIX + code;
  let fail;
  let answered = false;
  let absent = false; // the server says nobody has that code, at least for now
  let ring;
  const ice = await routes();
  const failed = new Promise((_, reject) => { fail = (why) => reject(new Error(why)); });
  const line = broker(PREFIX + 'guest-' + text(14), (m) => {
    if (m.type === 'EXPIRE') absent = true;
    if (m.src !== host || !m.payload) return;
    if (m.type === 'ANSWER' && !answered) {
      answered = true;
      onFound();
      c.describe(m.payload.sdp).catch(() => fail('blocked'));
    }
    if (m.type === 'CANDIDATE') c.candidate(m.payload.candidate);
  }, false);
  const id = `dc_${text(12)}`;
  const c = connect((type, p) => line.send(type, host, envelope(type, p, id)), ice);
  try {
    await line.ready;
    await c.offer();
    // Keep ringing for a while: the host may be in another app, sharing the code.
    let waited = 0;
    ring = setInterval(() => {
      waited += 3;
      if (!answered && waited < (absent ? 13 : 24)) c.ring();
      else if (!answered) fail('nobody');
      else if (waited > 45 || c.dead()) fail('blocked');
    }, 3000);
    const link = await Promise.race([c.open, failed]);
    return link;
  } catch (e) {
    c.link.close();
    throw e;
  } finally {
    clearInterval(ring);
    failed.catch(() => {});
    line.close();
  }
}

/** What this network allows: does a direct route exist, and can we reach a relay and the service? */
export async function checkNetwork() {
  const found = { direct: false, relay: false, service: false };
  const pc = new RTCPeerConnection(await routes());
  pc.createDataChannel('x');
  const gathered = new Promise((resolve) => {
    pc.onicecandidate = ({ candidate }) => {
      if (!candidate) return resolve();
      if (candidate.type === 'srflx') found.direct = true;
      if (candidate.type === 'relay') found.relay = true;
      if (found.direct && found.relay) resolve();
    };
    setTimeout(resolve, 10000);
  });
  await pc.setLocalDescription();
  const line = broker(PREFIX + 'check-' + text(14), () => {}, false);
  await Promise.all([gathered, line.ready.then(() => { found.service = true; }, () => {})]);
  line.close();
  pc.close();
  return found;
}
