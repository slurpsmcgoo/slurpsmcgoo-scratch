// Connects devices directly to each other with WebRTC. To find each other they use
// PeerJS's free public matchmaking server, which only passes on introductions: once
// connected, the match itself never goes through it. This speaks that server's small
// message format directly, so there is no library to load.
const BROKER = globalThis.__codBroker ?? 'wss://0.peerjs.com/peerjs?key=peerjs';
const PREFIX = 'slurps-cod-1-';
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789'; // no vowels or look-alikes: easy to read out, no words
const ICE = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    // PeerJS's public relays, for networks that block direct connections.
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
  ],
};
const text = (n, from = '0123456789abcdefghijklmnopqrstuvwxyz') => Array.from(crypto.getRandomValues(new Uint32Array(n)), (v) => from[v % from.length]).join('');
export const tidyCode = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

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
function connect(signal) {
  const pc = new RTCPeerConnection(ICE);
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
      try { c.send(JSON.stringify(m)); } catch { /* closing */ }
    },
    onMessage: (f) => heard.push(f),
    onClose: (f) => gone.push(f),
    close: finish,
  };
  for (const c of [sure, fast]) c.onmessage = ({ data }) => {
    if (typeof data !== 'string' || data.length > 40000) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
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
    async offer() { await pc.setLocalDescription(); signal('OFFER', { sdp: pc.localDescription.toJSON() }); },
    /** Send the offer again, now with every route found so far. */
    ring() { if (!pc.remoteDescription) signal('OFFER', { sdp: pc.localDescription.toJSON() }); },
    async answer(sdp) { await describe(sdp); await pc.setLocalDescription(); signal('ANSWER', { sdp: pc.localDescription.toJSON() }); },
    describe,
    candidate(c) { if (pc.remoteDescription) pc.addIceCandidate(c).catch(() => {}); else early.push(c); },
  };
}

/** Open a room and call onLink for everyone who arrives. */
export async function openRoom(onLink) {
  for (let tries = 0; ; tries++) {
    const code = text(5, LETTERS);
    const callers = new Map();
    const line = broker(PREFIX + code, async (m) => {
      const { src, payload } = m;
      if (!src || !payload) return;
      if (m.type === 'OFFER' && payload.sdp && !callers.has(src) && callers.size < 40) {
        const c = connect((type, p) => line.send(type, src, p));
        callers.set(src, c);
        c.link.onClose(() => callers.delete(src));
        const late = setTimeout(() => c.link.close(), 25000);
        c.open.then((link) => { clearTimeout(late); onLink(link); });
        c.answer(payload.sdp).catch(() => c.link.close());
      } else if (m.type === 'CANDIDATE') callers.get(src)?.candidate(payload.candidate);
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
export async function joinRoom(code) {
  const host = PREFIX + code;
  let fail;
  let rings = 0;
  let rung = 0;
  const failed = new Promise((_, reject) => { fail = (why) => reject(new Error(why)); });
  const line = broker(PREFIX + 'guest-' + text(14), (m) => {
    // Nobody picked up within a few seconds. The host may be in another app, so ask again.
    if (m.type === 'EXPIRE' && Date.now() - rung > 3000) {
      rung = Date.now();
      if (++rings < 3) c.ring(); else fail('nobody');
    }
    if (m.src !== host || !m.payload) return;
    if (m.type === 'ANSWER') c.describe(m.payload.sdp).catch(() => fail('blocked'));
    if (m.type === 'CANDIDATE') c.candidate(m.payload.candidate);
  }, false);
  const c = connect((type, p) => line.send(type, host, p));
  try {
    await line.ready;
    await c.offer();
    rung = Date.now();
    const late = setTimeout(() => fail('blocked'), 20000);
    const link = await Promise.race([c.open, failed]);
    clearTimeout(late);
    return link;
  } catch (e) {
    c.link.close();
    throw e;
  } finally {
    failed.catch(() => {});
    line.close();
  }
}
