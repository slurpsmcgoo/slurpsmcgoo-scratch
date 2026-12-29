// Where everyone is goes out twenty times a second to everybody, so it is sent as bytes. All else is JSON.
const KIND = 1, HEAD = 13;
/** { k: 'now', n, t, b } as bytes: what kind it is, its number, the time, and the cod. */
export function toWire({ n, t, b }) {
  const out = new Uint8Array(HEAD + b.length), v = new DataView(out.buffer);
  out[0] = KIND;
  v.setUint32(1, n);
  v.setFloat64(5, t);
  out.set(b, HEAD);
  return out;
}
/** And back, or null if it isn't one. */
export function fromWire(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < HEAD) return null;
  const v = new DataView(buffer);
  return v.getUint8(0) === KIND ? { k: 'now', n: v.getUint32(1), t: v.getFloat64(5), b: new Uint8Array(buffer, HEAD) } : null;
}
