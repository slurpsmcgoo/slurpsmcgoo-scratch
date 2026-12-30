// The server side of WebSocket (RFC 6455), just the parts Cod needs: text messages, pings
// and closing. Written out so the server has nothing to install.
import { createHash } from 'node:crypto';
import { toWire } from '../wire.js';

const MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MOST = 64 * 1024; // bytes in one message from a player
const QUEUE = 128 * 1024; // when this much is waiting to go, skip what may be lost
const CLOGGED = 2 * 1024 * 1024; // and when this much is, give up on them

function frame(op, body) {
  const n = body.length;
  const head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10);
  if (n >= 65536) { head[0] = 0x80 | op; head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([head, body]);
}

/** The same message to everyone in a match is written out once. */
let said = null, framed = null;
function written(m) {
  if (m !== said) {
    if (!said) queueMicrotask(() => { said = framed = null; });
    [said, framed] = [m, m.k === 'now' ? frame(2, Buffer.from(toWire(m).buffer)) : frame(1, Buffer.from(JSON.stringify(m)))];
  }
  return framed;
}
/** Finish the handshake. Returns a link like the ones net.js makes, or null if the request
 *  was nonsense. count(bytes) hears how much is sent. */
export function upgrade(req, socket, first, count = () => {}) {
  const key = req.headers['sec-websocket-key'];
  if (!/^[A-Za-z0-9+/]{22}==$/.test(key ?? '') || req.headers['sec-websocket-version'] !== '13' || req.headers.upgrade?.toLowerCase() !== 'websocket') {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    return null;
  }
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(key + MAGIC).digest('base64')}\r\n\r\n`);
  socket.setNoDelay(true);
  socket.setTimeout(0);
  const hears = [], ends = [];
  let pings = 0;
  let shut = false, alive = true, parts = [], size = 0, op = 0;
  let waiting = first?.length ? first : Buffer.alloc(0);
  const write = (f) => { if (shut || socket.destroyed) return; count(f.length); socket.write(f); };
  const push = (kind, body) => write(frame(kind, body));
  const end = () => { if (shut) return; shut = true; clearInterval(beat); for (const f of ends) f(); };
  const close = (code = 1000) => { if (!shut) { const b = Buffer.alloc(2); b.writeUInt16BE(code); push(8, b); } end(); socket.end(); setTimeout(() => socket.destroy(), 2000).unref(); };
  const beat = setInterval(() => { if (!alive) { socket.destroy(); end(); return; } alive = false; pings = 0; push(9, Buffer.alloc(0)); }, 20000);
  beat.unref();

  function read() {
    while (!shut && waiting.length >= 2) {
      const [a, b] = waiting;
      const kind = a & 15, fin = a & 128;
      let n = b & 127, at = 2;
      if (!(b & 128) || a & 0x70) return close(1002); // browsers always mask, and we agreed no extensions
      if (n === 126) { if (waiting.length < 4) return; n = waiting.readUInt16BE(2); at = 4; } else if (n === 127) return close(1009);
      if (n + size > MOST) return close(1009);
      if (waiting.length < at + 4 + n) return;
      const mask = waiting.subarray(at, at + 4), body = Buffer.from(waiting.subarray(at + 4, at + 4 + n));
      waiting = waiting.subarray(at + 4 + n);
      for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
      alive = true;
      if (kind === 8) return close();
      if (kind === 9) { if (++pings > 60) return close(1008); push(10, body); continue; } // each costs us an answer
      if (kind === 10) continue;
      if (kind === 0 ? !op : kind !== 1 || op) return close(1002);
      if (kind) op = kind;
      parts.push(body);
      size += n;
      if (!fin) { if (parts.length > 64) return close(1009); continue; }
      const text = Buffer.concat(parts).toString();
      parts = []; size = 0; op = 0;
      let m;
      try { m = JSON.parse(text); } catch { continue; }
      try { for (const f of hears) f(m); } catch (err) { console.error('message', err); return close(1011); } // whoever sent it goes, not the server
    }
  }
  socket.on('data', (d) => { waiting = waiting.length ? Buffer.concat([waiting, d]) : d; read(); });
  socket.on('error', end);
  socket.on('close', end);
  if (waiting.length) setImmediate(read);
  return {
    send(m, fast) {
      if (shut || (fast && socket.writableLength > QUEUE)) return;
      if (socket.writableLength > CLOGGED) { socket.destroy(); end(); return; }
      write(written(m));
    },
    onMessage: (f) => hears.push(f),
    onClose: (f) => ends.push(f),
    close,
  };
}
