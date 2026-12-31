// The arena editor. It changes a document (made.js) and shows what comes of it: the same arena a match would have,
// from above, with what is wrong with it drawn on the ground. Only this file knows how that is done with fingers and a mouse.
import { floorAt, ownMap } from './dig.js';
import { put, viewProjection } from './gl.js';
import { KINDS, LAND, LARGE, PAINTS, PICKS, SLOW, SMALL, STEEP, TALLEST, THEMES, blank, buildMade, cleanMade, everything, groundIs, inPaint, landscape, packLand, packRock, pointsOf, reachOf, readLand, readRock, snap, squaresOf, twinOf } from './made.js';
import { groundAt, slopeAt } from './maps.js';
import { drawPad, rifle } from './props.js';
import { buildArena } from './world.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const HUES = { cliff: [0.92, 0.2, 0.16], slow: [1, 0.78, 0.2], shut: [0.5, 0.36, 0.85], trap: [0.98, 0.42, 0.8] };
const BRUSHES = { raise: ['Raise', 'Drag to pull the ground up'], lower: ['Lower', 'Drag to push the ground down'], smooth: ['Smooth', 'Drag to take the edge off slopes'], level: ['Level', 'Drag to spread the height you start from'], ramp: ['Ramp', 'Drag from the bottom to the top'], rock: ['Rock', 'Drag to fill with solid rock'], carve: ['Carve', 'Drag to cut rock away'] };
const GROUPS = [['land', 'Land'], ['build', 'Buildings'], ['cover', 'Cover'], ['item', 'Items'], ['place', 'Places']];
const STARTS = {
  flat: ['Flat', () => 0],
  hills: ['Hills', (x, z, s) => 2.4 * (1 + Math.sin(x * 0.19 + 1) * Math.cos(z * 0.17)) * soft(x, z, s)],
  valley: ['Valley', (x, z, s) => 6 * (1 - Math.exp(-((z + s * 0.18 * Math.sin((x / s) * 3)) ** 2) / (s * s * 0.07))) * soft(x, z, s)],
  mountain: ['Mountain', (x, z, s) => 9 * Math.exp(-(x * x + z * z) / (s * s * 0.11))],
  round: ['Round', () => 0, (x, z, s) => Math.hypot(x, z) > s - 0.5],
  cross: ['Cross', () => 0, (x, z, s) => Math.min(Math.abs(x), Math.abs(z)) > s * 0.42],
};
const soft = (x, z, s) => { const t = Math.max(0, Math.min(1, (s - 1 - Math.max(Math.abs(x), Math.abs(z))) / Math.max(6, s * 0.3))); return t * t * (3 - 2 * t); };
const near = (a, b, t) => a + (b - a) * t;
const hex = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join()})`;

/** A new document from one of STARTS. */
export function begin(kind, size, theme) {
  const [, up, rocky] = STARTS[kind] ?? STARTS.flat, n = pointsOf(size), land = [], m = squaresOf(size), rock = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) land.push(up(i * LAND - size, j * LAND - size, size));
  if (rocky) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) rock.push(+rocky((i + 0.5) * LAND - size, (j + 0.5) * LAND - size, size));
  return cleanMade({ ...blank(size, theme), land: packLand(land), rock: packRock(rock) });
}

/** root: where it lives on the page. on: { leave(), test(doc), save(doc), share(doc), picked: colours of the items }. */
export function createEditor({ root, canvas, gfx, touch, calm, on }) {
  root.innerHTML = `<header><button type="button" data-do="leave">Done</button><button type="button" data-do="about" id="ed-name"></button><button type="button" data-do="undo" aria-label="Undo">↶</button><button type="button" data-do="redo" aria-label="Redo">↷</button><button type="button" data-do="test" class="big">Play it</button></header>
    <div id="ed-side"><button type="button" data-do="ways" role="switch">Ways</button><button type="button" data-do="floors">All floors</button><button type="button" data-do="wrong" id="ed-wrong" hidden></button></div>
    <div id="ed-key"></div><p id="ed-say" role="status"></p>
    <footer><div id="ed-one" hidden></div><div id="ed-kit"></div><nav id="ed-tabs" role="tablist">${GROUPS.map(([k, name]) => `<button type="button" role="tab" data-tab="${k}">${name}</button>`).join('')}</nav></footer>
    <div id="ed-sheet" hidden></div>`;
  const $ = (id) => root.querySelector(`#${id}`);
  const meshes = { floor: gfx.rough(false), solid: gfx.rough(), marks: gfx.rough(true, true), loose: gfx.rough(false, true) };
  let doc = blank(), land = readLand('', doc.size), rock = readRock('', doc.size), past = [], future = [];
  let built = null; // what buildMade said last
  let tab = 'land', brush = 'raise', armed = null, size = 6, ways = true, storeys = 9, sel = null, landing = false, wrong = -1;
  let dirty = true, quick = false, stale = 0, cost = 40, saveAt = 0, said = 0, time = 0;
  const cam = { x: 0, z: 0, far: 50, yaw: 0.5, pitch: -0.95 }, keys = new Set();

  // ---------- the document ----------
  const things = () => doc.things;
  const packed = () => ({ ...doc, land: packLand(land), rock: packRock(rock) });
  /** Before a change: remember how it was. */
  function mark() {
    past.push(JSON.stringify(packed()));
    if (past.length > 60) past.shift();
    future = [];
    buttons();
  }
  function changed(soon = false) { dirty = true; quick = soon; stale = time; saveAt ||= time + 1.5; }
  function load(next) {
    doc = cleanMade(next) ?? blank();
    land = readLand(doc.land, doc.size);
    rock = readRock(doc.rock, doc.size);
    sel = null;
    landing = false;
    changed();
    paint();
  }
  function back(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(packed()));
    const { name } = doc;
    load({ ...JSON.parse(from.pop()), name });
  }
  const say = (text, seconds = 4) => { $('ed-say').textContent = text; said = time + seconds; };

  // ---------- what it looks like ----------
  const view = { map: null };
  /** Hide what is higher than the floor being worked on. */
  const cut = (map) => {
    if (storeys > 8) return map.boxes;
    return map.boxes.flatMap((b) => {
      if (b.rock) return [b];
      const top = groundAt(map, b.x, b.z) + storeys * 3.3 + 2.7;
      return (b.under ?? 0) >= top - 0.1 ? [] : b.h > top ? [{ ...b, h: top }] : [b];
    });
  };
  const hue = (map, there) => (x, z) => { const is = groundIs(map, there, x, z); return is ? HUES[is].map((v, i) => near(map.floor[i], v, is === 'slow' ? 0.5 : 0.75)) : map.floor; };
  function rebuild() {
    const from = performance.now();
    doc.land = packLand(land);
    doc.rock = packRock(rock);
    if (quick && view.map) { // while the ground is being pushed about: the ground alone
      const lie = landscape(land, doc.size), n = doc.size * 2 + 1, h = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = lie(i - doc.size, j - doc.size);
      const height = (x, z) => { const u = Math.max(0, Math.min(n - 1.001, x + doc.size)), v = Math.max(0, Math.min(n - 1.001, z + doc.size)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b; };
      const bare = { ...view.map, height, land: height, boxes: [], beds: [], ladders: [], whole: { boxes: [] }, cells: null, walls: [], digs: [] };
      bare.paint = ways ? (x, z) => { const up = Math.hypot(...slopeAt(bare, x, z)); return up > STEEP ? HUES.cliff.map((v, i) => near(bare.floor[i], v, 0.75)) : up > SLOW ? HUES.slow.map((v, i) => near(bare.floor[i], v, 0.5)) : bare.floor; } : undefined;
      meshes.floor.set(buildArena(bare, 0).floor, true);
      view.map = { ...view.map, height, land: height };
    } else {
      built = buildMade(doc);
      const map = { ...built.map, boxes: cut(built.map) }, own = Object.assign(ownMap(map), { bare: true });
      if (ways) own.paint = hue(built.map, built.there);
      const a = buildArena(own, 0);
      meshes.floor.set(a.floor, true);
      meshes.solid.set([...a.solid, ...a.roof], true);
      view.map = own;
      wrongs();
      dirty = false;
    }
    if (quick) dirty = true;
    cost = near(cost, performance.now() - from, 0.5);
  }
  /** The things that are not part of the arena until a match begins, and what is being pointed at. */
  function drawMarks(list, loose) {
    const map = view.map, bob = Math.sin(time * 2.4) * 0.12;
    for (const { t, of, twin } of everything(doc)) {
      const [kind, x, z, high] = t, k = KINDS[kind];
      if (!k.soft || kind === 'weed') continue;
      const y = high ? floorAt(map, x, z, high) : groundAt(map, x, z), dim = twin ? 0.8 : 1;
      if (storeys < 9 && y > groundAt(map, x, z) + storeys * 3.3 + 1) continue;
      if (kind === 'pick') {
        const c = on.picked[PICKS[t[5]]].map((v) => v * dim);
        put(loose, [x, y + 0.08, z], [0.8, 0, 0], [1.5, 0.12, 2.2], c, { plain: 1 });
        put(list, [x, y + 2.6, z], [time, HALF, 0], [0.2, 0.24, 2.6], c, { flash: 0.4 });
        if (t[5] === 6) rifle(list, [x, y + 1.1 + bob, z], time * 1.4, 0.1, 1.3, c); else put(list, [x, y + 1.1 + bob, z], [time * 1.4, 0.2, 0], [0.5, 0.6, 1.6], c, { flash: 0.15 });
      } else if (kind === 'gold') put(list, [x, y + 1.1 + bob, z], [time, HALF, 0], [0.95, 1.05, 1.5], [1, 0.8, 0.2], { flash: 0.25 });
      else if (kind === 'keg') { put(list, [x, y + 0.65, z], [0, HALF, 0], [1.05, 1.05, 1.35], [0.86, 0.2, 0.16]); put(list, [x, y + 0.7, z], [HALF, 0, 0], [1.12, 0.25, 1.12], [0.95, 0.82, 0.3], { plain: 1 }); }
      else if (kind === 'spawn') { put(list, [x, y + 0.8, z], [Math.atan2(x, z), 0, 0], [0.72, 0.95, 2.1], [0.4, 0.9, 0.5], { wiggle: 0.3 }); put(loose, [x, y + 0.08, z], [0, 0, 0], [2.4, 0.1, 2.6], [0.2, 0.55, 0.3], { plain: 1 }); }
      else if (kind === 'base') { const c = (z <= 0) === (z !== 0 || x <= 0) ? [0.92, 0.26, 0.24] : [0.26, 0.46, 0.95]; put(list, [x, y + 2, z], [0, HALF, 0], [0.3, 0.3, 4], [0.9, 0.88, 0.8]); put(list, [x + 0.8, y + 3.4, z], [-HALF, 0, 0], [0.4, 1.4, 1.9], c, { wiggle: 0.5 }); put(loose, [x, y + 0.08, z], [0, 0, 0], [3.4, 0.12, 3.6], c, { plain: 1 }); }
      else if (kind === 'pad') {
        const p = { x, z, tx: x + t[5], tz: z + t[6] }, ok = built?.map.jumps.find((j) => j[0] === x && j[1] === z), far = Math.hypot(t[5], t[6]), ty = groundAt(map, p.tx, p.tz), n = Math.ceil(far / 1.6), c = ok ? [0.4, 1, 0.8] : HUES.cliff;
        drawPad(list, p, y, time, 9);
        const s = ok?.[4] ?? 1.6, up = (ty - y) / s + 8.5 * s;
        for (let i = 1; i < n; i++) { const v = ((i + (time * 1.5) % 1) / n) * s, u = v / s; put(loose, [x + t[5] * u, y + up * v - 8.5 * v * v + 0.4, z + t[6] * u], [Math.atan2(-t[5], -t[6]), Math.atan2(up - 17 * v, far / s), 0], [0.3, 0.35, 0.9], c, { plain: 0.6, flash: 0.3 }); }
        put(loose, [p.tx, ty + 0.1, p.tz], [time, 0, 0], [2.2, 0.12, 2.4], c, { plain: 1 });
      }
      if (sel === of) ring(list, t, twin);
    }
    const picked = sel === null ? null : things()[sel];
    if (picked && (!KINDS[picked[0]].soft || picked[0] === 'weed')) for (const { t, of, twin } of everything(doc)) if (of === sel) ring(list, t, twin);
    if (finger.at && tab === 'land') circle(list, finger.at, size, brush === 'lower' || brush === 'carve' ? [1, 0.5, 0.35] : [1, 1, 1]);
    if (finger.ramp && finger.at) { const [a, b] = [finger.ramp, finger.at], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4)), ya = groundAt(map, ...a), yb = finger.high ?? groundAt(map, ...b); for (let i = 0; i <= n; i++) put(loose, [near(a[0], b[0], i / n), near(ya, yb, i / n) + 0.5, near(a[1], b[1], i / n)], [Math.atan2(a[0] - b[0], a[1] - b[1]), 0, 0], [0.5, 0.3, 1.3], Math.abs(slopeOf()) > STEEP ? HUES.cliff : [0.5, 1, 0.6], { flash: 0.4, plain: 0.5 }); }
    for (const [i, p] of (built?.problems ?? []).entries()) if (p.at) { const y = groundAt(map, ...p.at) + 5 + bob * 2 + (i === wrong ? 1 : 0); put(list, [p.at[0], y, p.at[1]], [time, -HALF, 0], [0.8, 0.8, i === wrong ? 2.8 : 1.9], HUES.cliff, { flash: 0.5 }); }
  }
  const slopeOf = () => { const [a, b] = [finger.ramp, finger.at], map = view.map; return (groundAt(map, ...b) - groundAt(map, ...a)) / Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); };
  /** A row of cod round something, on the ground or whatever it stands on. */
  function ring(list, t, twin) {
    const [w, d] = reachOf(t).map((v) => v + 0.6), [, x, z, high] = t, map = view.map, c = twin ? [0.7, 0.85, 1] : [1, 0.95, 0.5], step = 1.5;
    const lay = (a, b, yaw) => put(list, [a, (high ? floorAt(map, a, b, high) : groundAt(map, a, b)) + 0.35, b], [yaw, 0, 0], [0.28, 0.4, 1.1], c, { flash: 0.5, wiggle: 0.4, speed: 6, phase: a + b });
    const n = Math.max(1, Math.round((w * 2) / step)), m = Math.max(1, Math.round((d * 2) / step)), off = calm ? 0 : (time * 0.6) % 1;
    for (let i = 0; i < n; i++) { const u = ((i + off) / n) * 2 * w - w; lay(x + u, z - d, -HALF); lay(x - u, z + d, HALF); }
    for (let i = 0; i < m; i++) { const u = ((i + off) / m) * 2 * d - d; lay(x + w, z + u, Math.PI); lay(x - w, z - u, 0); }
  }
  const circle = (list, [x, z], r, c) => { const n = Math.max(8, Math.round(r * 4)); for (const s of doc.twin ? [1, -1] : [1]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = x * s + Math.cos(a) * r, q = z * s + Math.sin(a) * r; put(list, [p, groundAt(view.map, p, q) + 0.3, q], [-a, 0, 0], [0.22, 0.32, (r * TAU) / n * 0.9], s > 0 ? c : c.map((v) => v * 0.7), { flash: 0.45 }); } };

  // ---------- where things are on the screen ----------
  const lens = () => { const aspect = innerWidth / innerHeight; return { aspect, fov: aspect > 1 ? 0.9 : 1.1 }; };
  const ahead = () => [-Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch)];
  const eyeAt = () => { const d = ahead(), y = view.map ? groundAt(view.map, cam.x, cam.z) * 0.6 : 0; return [cam.x - d[0] * cam.far, y - d[1] * cam.far, cam.z - d[2] * cam.far]; };
  function ray(px, py) {
    const { aspect, fov } = lens(), k = Math.tan(fov / 2), u = ((px / innerWidth) * 2 - 1) * k * aspect, v = (1 - (py / innerHeight) * 2) * k, f = ahead(), r = [Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)];
    const up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]].map((q) => q), d = [0, 1, 2].map((i) => f[i] + r[i] * u + up[i] * v), l = Math.hypot(...d);
    return d.map((q) => q / l);
  }
  /** What is under a place on the screen: { x, z, y, box } or null. */
  function point(px, py, boxes = true) {
    const map = view.map;
    if (!map) return null;
    const o = eyeAt(), d = ray(px, py);
    let far = Infinity, box = null;
    if (boxes) for (const b of map.boxes) {
      if (b.rock) continue;
      const low = b.under ?? b.base ?? 0;
      let [t0, t1] = [0, far];
      for (const [p, q, a, c] of [[o[0], d[0], b.x - b.w, b.x + b.w], [o[1], d[1], low, b.h], [o[2], d[2], b.z - b.d, b.z + b.d]]) { const k = 1 / (q || 1e-9), [n, m] = k > 0 ? [(a - p) * k, (c - p) * k] : [(c - p) * k, (a - p) * k]; t0 = Math.max(t0, n); t1 = Math.min(t1, m); }
      if (t0 < t1) { far = t0; box = b; }
    }
    let t = Math.max(0, d[1] < 0 ? (o[1] - TALLEST - 1) / -d[1] : 0);
    for (; t < Math.min(far, 400); t += 0.4) if (o[1] + d[1] * t <= groundAt(map, o[0] + d[0] * t, o[2] + d[2] * t)) break;
    if (t < far) { if (t >= 400) return null; box = null; far = t; }
    const [x, y, z] = o.map((v, i) => v + d[i] * far), s = doc.size - 0.5;
    if (Math.abs(x) > doc.size + 6 || Math.abs(z) > doc.size + 6) return null;
    return { x: Math.max(-s, Math.min(s, x)), z: Math.max(-s, Math.min(s, z)), y, box };
  }
  /** Which thing was tapped: [index, is it the twin], or null. */
  function thingAt(p) {
    let best = null, least = Infinity;
    for (const { t, of, twin } of everything(doc)) {
      const [w, d] = reachOf(t), k = KINDS[t[0]], room = k.soft && t[0] !== 'weed' ? 1 + cam.far * 0.012 : 0.4;
      if (Math.abs(p.x - t[1]) > w + room || Math.abs(p.z - t[2]) > d + room || (k.up && Math.abs((t[3] || groundAt(view.map, t[1], t[2])) - p.y) > 2.6)) continue;
      const area = w * d + Math.hypot(p.x - t[1], p.z - t[2]) * 0.1;
      if (area < least) [least, best] = [area, [of, !!twin]];
    }
    return best;
  }

  // ---------- the ground ----------
  /** Every point of the land within the brush, and how much: 1 in the middle, 0 at its edge. */
  function under([x, z], f) {
    const n = pointsOf(doc.size), spots = doc.twin && Math.hypot(x, z) > 0.5 ? [[x, z], [-x, -z]] : [[x, z]], sums = new Map();
    for (const [a, b] of spots) for (let j = Math.max(0, Math.ceil((b - size + doc.size) / LAND)); j <= Math.min(n - 1, (b + size + doc.size) / LAND); j++) for (let i = Math.max(0, Math.ceil((a - size + doc.size) / LAND)); i <= Math.min(n - 1, (a + size + doc.size) / LAND); i++) {
      const off = Math.hypot(i * LAND - doc.size - a, j * LAND - doc.size - b) / size;
      if (off < 1) sums.set(j * n + i, Math.max(sums.get(j * n + i) ?? 0, (1 - off * off) ** 2));
    }
    const next = [...sums].map(([q, w]) => [q, f(q, w, n)]);
    for (const [q, v] of next) land[q] = Math.max(0, Math.min(TALLEST, v));
  }
  function push(dt) {
    const { at } = finger;
    if (!at || !finger.brushing || brush === 'ramp') return;
    if (brush === 'raise' || brush === 'lower') under(at, (q, w) => land[q] + (brush === 'raise' ? 3 : -3) * w * dt);
    else if (brush === 'level') under(at, (q, w) => near(land[q], finger.level, Math.min(1, w * dt * 7)));
    else if (brush === 'smooth') under(at, (q, w, n) => { const i = q % n, j = (q / n) | 0; let sum = 0, k = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (i + a >= 0 && j + b >= 0 && i + a < n && j + b < n) { sum += land[q + b * n + a]; k++; } return near(land[q], sum / k, Math.min(1, w * dt * 9)); });
    else { // rock, in whole squares
      const m = squaresOf(doc.size), to = +(brush === 'rock');
      let did = false;
      for (const s of doc.twin ? [1, -1] : [1]) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) if (Math.hypot((i + 0.5) * LAND - doc.size - at[0] * s, (j + 0.5) * LAND - doc.size - at[1] * s) < Math.max(1.3, size * 0.7) && rock[j * m + i] !== to) { rock[j * m + i] = to; did = true; }
      if (did) changed();
      return;
    }
    changed(true);
  }
  /** A straight slope from where the finger went down to where it came up. */
  function slope([ax, az], [bx, bz]) {
    const n = pointsOf(doc.size), far = Math.hypot(bx - ax, bz - az), lie = view.map, ya = groundAt(lie, ax, az), yb = groundAt(lie, bx, bz), out = [];
    if (far < 2) return;
    for (let q = 0; q < n * n; q++) for (const s of doc.twin ? [1, -1] : [1]) {
      const x = ((q % n) * LAND - doc.size) * s, z = (((q / n) | 0) * LAND - doc.size) * s, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (far * far)));
      const off = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t), w = Math.max(0, Math.min(1, (size * 0.6 + 2 - off) / 2));
      if (w > 0) out.push([q, near(land[q], near(ya, yb, t), w)]);
    }
    for (const [q, v] of out) land[q] = Math.max(0, Math.min(TALLEST, v));
    changed();
    const up = Math.abs(yb - ya) / far;
    say(up > STEEP ? 'Too steep to climb. Start further back.' : up > SLOW ? 'It can be climbed, but slowly.' : up < 0.03 ? 'Both ends were the same height. Raise the ground at one end first.' : 'An easy climb.');
  }

  // ---------- things ----------
  const upOn = (kind, p) => (KINDS[kind].up && p.box && p.y > groundAt(view.map, p.x, p.z) + 0.5 ? p.box.h : 0);
  /** Put one down. */
  function place(kind, p) {
    const [x, z] = snap(kind, p.x, p.z), k = KINDS[kind], like = [...things()].reverse().find((t) => t[0] === kind);
    if (kind === 'base' && things().some((t) => t[0] === 'base')) { mark(); doc.things = things().filter((t) => t[0] !== 'base'); } else mark();
    const what = armed?.n ?? like?.slice(5) ?? k.n.map((n) => n[4]);
    const t = [kind, x, z, upOn(kind, p), like?.[4] ?? 0, ...what];
    if (kind === 'pad' && !like) { const far = Math.min(24, doc.size), a = Math.atan2(-x, -z); t[5] = Math.round(Math.sin(a) * far) || 0; t[6] = Math.round(Math.cos(a) * far) || 8; }
    doc.things = cleanMade({ ...doc, things: [...things(), t] }).things;
    if (doc.things.length && doc.things.at(-1)[0] === kind) sel = doc.things.length - 1; else say('That is as many of those as there can be.');
    changed();
    one();
  }
  function alter(f) {
    if (sel === null) return;
    mark();
    const t = [...things()[sel]];
    f(t);
    doc.things = cleanMade({ ...doc, things: things().map((q, i) => (i === sel ? t : q)) }).things;
    changed();
    one();
  }
  function drop() { if (sel === null) return; mark(); doc.things = things().filter((_, i) => i !== sel); sel = null; changed(); one(); }

  // ---------- fingers, mouse and keys ----------
  const fingers = new Map(), finger = { at: null };
  let lifted = -1e9; // when a finger last left the ground
  let two = null; // how far apart two fingers were
  const slide = (dx, dy) => { // the ground goes with the finger
    const k = (cam.far * Math.tan(lens().fov / 2) * 2) / innerHeight, [s, c] = [Math.sin(cam.yaw), Math.cos(cam.yaw)], up = dy / Math.max(0.35, Math.sin(-cam.pitch));
    cam.x = Math.max(-doc.size, Math.min(doc.size, cam.x - (dx * c + up * s) * k));
    cam.z = Math.max(-doc.size, Math.min(doc.size, cam.z - (-dx * s + up * c) * k));
  };
  const turn = (dx, dy) => { cam.yaw -= dx; cam.pitch = Math.max(-1.52, Math.min(-0.25, cam.pitch - dy)); };
  const zoom = (k) => { cam.far = Math.max(9, Math.min(doc.size * 3.4 + 20, cam.far * k)); };
  /** Let go of whatever one finger was doing: there are two now. */
  function drop1() {
    if (finger.brushing && !finger.moved) { past.pop(); } // it was only the first of two fingers
    if (finger.brushing || finger.drag) changed();
    Object.assign(finger, { at: null, brushing: false, drag: false, ramp: null, moved: false });
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (root.hidden) return;
    e.preventDefault();
    document.activeElement?.blur?.();
    $('ed-sheet').hidden = true;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, button: e.button, at: time });
    if (fingers.size > 1) { drop1(); two = null; return; }
    if (e.button) return;
    const p = point(e.clientX, e.clientY, tab !== 'land');
    if (!p) return;
    if (tab === 'land') {
      mark();
      Object.assign(finger, { at: [p.x, p.z], brushing: true, level: groundAt(view.map, p.x, p.z), ramp: brush === 'ramp' ? [p.x, p.z] : null, moved: false, since: time });
    } else {
      const hit = landing ? null : thingAt(p);
      if (hit && hit[0] === sel) { mark(); const t = things()[sel], s = hit[1] ? -1 : 1; Object.assign(finger, { drag: true, twin: s, off: [t[1] - p.x * s, t[2] - p.z * s], moved: false }); }
    }
  });
  addEventListener('pointermove', (e) => {
    if (root.hidden) return;
    const f = fingers.get(e.pointerId);
    if (!f) { if (e.pointerType === 'mouse' && e.target === canvas && tab === 'land') { const p = point(e.clientX, e.clientY, false); finger.at = p && [p.x, p.z]; } return; }
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    [f.x, f.y] = [e.clientX, e.clientY];
    if (Math.hypot(f.x - f.ox, f.y - f.oy) > 8) f.moved = true;
    if (fingers.size > 1) {
      const [a, b] = [...fingers.values()], now = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      a.moved = b.moved = true;
      if (two) { zoom(two.d / Math.max(20, now.d)); cam.yaw += Math.atan2(Math.sin(now.a - two.a), Math.cos(now.a - two.a)); slide(now.x - two.x, now.y - two.y); }
      two = now;
      return;
    }
    if (f.button) return turn(dx * 0.006, dy * 0.006);
    if (finger.brushing) { const p = point(f.x, f.y, false); if (p) finger.at = [p.x, p.z]; if (f.moved) finger.moved = true; return; }
    if (!f.moved) return;
    if (finger.drag) {
      const p = point(f.x, f.y, KINDS[things()[sel][0]].up);
      if (!p) return;
      const t = things()[sel], s = finger.twin, [x, z] = snap(t[0], p.x * s + finger.off[0], p.z * s + finger.off[1]), y = upOn(t[0], p);
      if (x !== t[1] || z !== t[2] || y !== t[3]) { Object.assign(t, { 1: Math.max(0.5 - doc.size, Math.min(doc.size - 0.5, x)), 2: Math.max(0.5 - doc.size, Math.min(doc.size - 0.5, z)), 3: y }); finger.moved = true; }
      return;
    }
    slide(dx, dy);
  });
  const release = (e) => {
    const f = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    two = null;
    if (!f || root.hidden) return;
    lifted = performance.now();
    if (finger.brushing) {
      if (!finger.moved && time - finger.since < 0.17) push(0.15); // a tap: a little
      if (brush === 'ramp' && finger.at) slope(finger.ramp, finger.at); else if (brush !== 'rock' && brush !== 'carve') changed();
      Object.assign(finger, { brushing: false, ramp: null, ...(e.pointerType === 'mouse' ? {} : { at: null }) });
      return;
    }
    if (finger.drag) {
      finger.drag = false;
      if (finger.moved) { finger.moved = false; doc.things = cleanMade({ ...doc, things: things() }).things; changed(); one(); return; }
      past.pop();
      buttons();
    }
    if (f.moved || f.button || e.type === 'pointercancel' || time - f.at > 1.2) return;
    const p = point(f.x, f.y);
    if (!p) return;
    if (landing && sel !== null) { landing = false; const t = things()[sel], [x, z] = snap('pad', p.x, p.z); return alter((q) => { q[5] = Math.round(x - t[1]); q[6] = Math.round(z - t[2]); }); }
    const hit = thingAt(p);
    if (hit && !(armed && KINDS[armed.kind].up && p.box && !KINDS[things()[hit[0]][0]].soft)) { sel = hit[0]; one(); } else if (armed) place(armed.kind, p); else { sel = null; one(); }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (e) => { if (!root.hidden) e.preventDefault(); });
  canvas.addEventListener('wheel', (e) => { if (root.hidden) return; e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (root.hidden || e.target.matches?.('input,select')) return;
    const c = e.code;
    if ((e.ctrlKey || e.metaKey) && c === 'KeyZ') { e.preventDefault(); if (e.shiftKey) back(future, past); else back(past, future); } else if (c === 'Delete' || c === 'Backspace') drop();
    else if (c === 'KeyR') alter((t) => { if (KINDS[t[0]].turns) t[4] = (t[4] + 1) % 4; });
    else if (c === 'Escape') { sel = null; armed = null; landing = false; paint(); } else keys.add(c);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  // ---------- the page round it ----------
  function buttons() {
    root.querySelector('[data-do=undo]').disabled = !past.length;
    root.querySelector('[data-do=redo]').disabled = !future.length;
  }
  function wrongs() {
    const n = built.problems.length, b = $('ed-wrong');
    b.hidden = !n;
    b.textContent = n === 1 ? '1 problem' : `${n} problems`;
    b.classList.toggle('bad', built.problems.some((p) => p.bad));
    if (wrong >= n) wrong = -1;
  }
  /** Everything that says what is picked. */
  function paint() {
    $('ed-name').textContent = doc.name;
    for (const b of $('ed-tabs').children) b.setAttribute('aria-selected', b.dataset.tab === tab);
    $('ed-kit').innerHTML = tab === 'land'
      ? Object.entries(BRUSHES).map(([k, [name]]) => `<button type="button" data-brush="${k}" aria-pressed="${k === brush}">${name}</button>`).join('') + `<label>Brush<input type="range" id="ed-size" min="2" max="14" step="0.5" value="${size}"></label>`
      : Object.entries(KINDS).filter(([, k]) => k.group === tab).flatMap(([kind, k]) => (kind === 'pick' ? PICKS.map((p, i) => [kind, k.n[0][5][i], i, on.picked[p]]) : [[kind, k.name]])).map(([kind, name, i, c]) => `<button type="button" data-kind="${kind}"${i === undefined ? '' : ` data-n="${i}"`} aria-pressed="${armed?.kind === kind && (i === undefined || armed.n[0] === i)}">${c ? `<i style="background:${hex(c)}"></i>` : ''}${name}</button>`).join('');
    const w = root.querySelector('[data-do=ways]');
    w.setAttribute('aria-checked', ways);
    root.querySelector('[data-do=floors]').textContent = storeys > 8 ? 'All floors' : storeys ? `Up to floor ${storeys + 1}` : 'Ground only';
    $('ed-key').innerHTML = ways ? [['cliff', 'Too steep'], ['slow', 'Slow climb'], ['shut', 'No way there'], ['trap', 'No way out']].map(([k, name]) => `<span><i style="background:${hex(HUES[k])}"></i>${name}</span>`).join('') : '';
    buttons();
    one();
  }
  /** The thing that is picked, and what can be done with it. */
  function one() {
    const t = sel === null ? null : things()[sel], box = $('ed-one');
    box.hidden = !t;
    if (!t) return;
    const k = KINDS[t[0]], own = t.slice(5);
    box.innerHTML = `<div><b>${t[0] === 'pick' ? k.n[0][5][own[0]] : k.name}</b>${k.turns ? '<button type="button" data-one="turn">Turn</button>' : ''}${t[0] === 'pad' ? `<button type="button" data-one="land" aria-pressed="${landing}">Where it lands</button>` : ''}${t[0] === 'base' ? '' : '<button type="button" data-one="copy">Copy</button>'}<button type="button" data-one="drop">Remove</button><button type="button" data-one="ok" aria-label="Done with this">✓</button></div>${t[0] === 'pad' || t[0] === 'pick' || !k.n.length ? '' : `<div>${k.n.map(([name, a, b, step, , names], i) => `<span><small>${name}</small><button type="button" data-n="${i}" data-by="${-step}" aria-label="Less"${own[i] <= a && name !== 'Colour' ? ' disabled' : ''}>−</button>${name === 'Colour' ? `<i style="background:${hex(inPaint(own[i]))}"></i>` : `<em>${names?.[own[i]] ?? own[i]}</em>`}<button type="button" data-n="${i}" data-by="${step}" aria-label="More"${own[i] >= b && name !== 'Colour' ? ' disabled' : ''}>+</button></span>`).join('')}</div>`}`;
  }
  /** Name, size, colours, and starting again. */
  function sheet() {
    const box = $('ed-sheet');
    box.hidden = false;
    const sizes = [];
    for (let s = SMALL; s <= LARGE; s += 2) sizes.push(s);
    box.innerHTML = `<label>Name<input id="ed-title" maxlength="24" autocomplete="off" spellcheck="false"></label>
      <label>Size<select id="ed-big">${sizes.map((s) => `<option value="${s}"${s === doc.size ? ' selected' : ''}>${s * 2} m, ${s <= 26 ? 'up to 8 cod' : s <= 42 ? '8 to 16 cod' : '16 cod or more'}</option>`).join('')}</select></label>
      <div class="hues" role="radiogroup" aria-label="Colours">${THEMES.map(([name, c, w], i) => `<button type="button" role="radio" aria-checked="${i === doc.theme}" data-theme="${i}"><i style="background:linear-gradient(${hex(c)} 60%,${hex(w)} 60%)"></i>${name}</button>`).join('')}</div>
      <button type="button" class="alt" data-do="twin" role="switch" aria-checked="${doc.twin}">Mirror: ${doc.twin ? 'on. Both sides stay the same, so teams are even' : 'off. Teams may not be even'}</button>
      <button type="button" class="big" data-do="share">Share it</button>
      <p>Start again from:</p><div class="starts">${Object.entries(STARTS).map(([k, [name]]) => `<button type="button" data-start="${k}">${name}</button>`).join('')}</div>`;
    $('ed-title').value = doc.name;
  }
  /** A new size keeps the middle where it is. */
  function resize(to) {
    mark();
    const from = doc.size, o = (to - from) / LAND, n = pointsOf(to), was = pointsOf(from), m = squaresOf(to), old = squaresOf(from), next = new Float32Array(n * n), stone = new Uint8Array(m * m);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) next[j * n + i] = land[Math.max(0, Math.min(was - 1, j - o)) * was + Math.max(0, Math.min(was - 1, i - o))];
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) stone[j * m + i] = j - o >= 0 && i - o >= 0 && j - o < old && i - o < old ? rock[(j - o) * old + i - o] : 0;
    [land, rock] = [next, stone];
    const left = things().filter((t) => Math.max(Math.abs(t[1]), Math.abs(t[2])) <= to - 0.5);
    if (left.length < things().length) say(`${things().length - left.length} things no longer fitted. Undo brings them back.`, 6);
    Object.assign(doc, { size: to, things: left });
    sel = null;
    cam.far = to * 2;
    changed();
    one();
  }
  root.addEventListener('input', (e) => {
    if (e.target.id === 'ed-size') size = +e.target.value;
    if (e.target.id === 'ed-title') { doc.name = e.target.value.slice(0, 24); saveAt ||= time + 1; }
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'ed-title') { doc.name = cleanMade({ ...packed(), name: e.target.value }).name; $('ed-name').textContent = e.target.value = doc.name; saveAt ||= time; }
    if (e.target.id === 'ed-big') resize(+e.target.value);
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'), d = b?.dataset;
    if (!d || (e.detail && performance.now() - lifted < 350)) return; // the end of a tap on the ground, not a press of what has just appeared there
    if (d.do !== 'about' && !b.closest('#ed-sheet')) $('ed-sheet').hidden = true;
    if (d.tab) { tab = d.tab; armed = null; landing = false; if (tab === 'land') sel = null; finger.at = null; paint(); say(tab === 'land' ? BRUSHES[brush][1] : 'Pick one, then tap the ground'); }
    if (d.brush) { brush = d.brush; paint(); say(BRUSHES[brush][1]); }
    if (d.kind) { const same = armed?.kind === d.kind && (d.n === undefined || armed.n[0] === +d.n); armed = same ? null : { kind: d.kind, ...(d.n === undefined ? {} : { n: [+d.n] }) }; sel = null; paint(); if (armed) say(d.kind === 'base' ? 'Tap where one team’s cod lives. The other’s is opposite' : 'Tap the ground to put it there'); }
    if (d.by) alter((t) => { const [name, a, z] = KINDS[t[0]].n[+d.n], i = 5 + +d.n; t[i] += +d.by; if (name === 'Colour') t[i] = (t[i] + PAINTS.length) % PAINTS.length; else t[i] = Math.max(a, Math.min(z, t[i])); });
    if (d.one === 'turn') alter((t) => { t[4] = (t[4] + 1) % 4; });
    if (d.one === 'land') { landing = !landing; one(); if (landing) say('Tap where it should throw people'); }
    if (d.one === 'copy') { const t = things()[sel], [w] = reachOf(t); mark(); doc.things = cleanMade({ ...doc, things: [...things(), [t[0], t[1] + (t[1] > 0 ? -1 : 1) * (w * 2 + 1), ...t.slice(2)]] }).things; sel = doc.things.length - 1; changed(); one(); say('Drag it to where you want it'); }
    if (d.one === 'drop') drop();
    if (d.one === 'ok') { sel = null; landing = false; one(); }
    if (d.theme) { mark(); doc.theme = +d.theme; changed(); sheet(); }
    if (d.start) { mark(); const { name, size: s, theme, twin } = doc; load({ ...begin(d.start, s, theme), name, twin }); sheet(); say('Undo brings the old one back.'); }
    if (d.do === 'undo') back(past, future);
    if (d.do === 'redo') back(future, past);
    if (d.do === 'ways') { ways = !ways; changed(); paint(); }
    if (d.do === 'floors') { storeys = storeys > 8 ? 0 : storeys < 2 ? storeys + 1 : 9; changed(); paint(); }
    if (d.do === 'about') { if ($('ed-sheet').hidden) sheet(); else $('ed-sheet').hidden = true; }
    if (d.do === 'twin') { mark(); const all = doc.twin ? everything(doc).map((q) => q.t).filter((t, i, l) => t[0] !== 'base' || l.findIndex((q) => q[0] === 'base') === i) : things(); Object.assign(doc, { twin: !doc.twin, things: doc.twin ? all : all.filter((t, i) => { const o = JSON.stringify(twinOf(t)); return !all.slice(0, i).some((q) => JSON.stringify(q) === o); }) }); doc = cleanMade(packed()); land = readLand(doc.land, doc.size); rock = readRock(doc.rock, doc.size); sel = null; changed(); paint(); sheet(); say(doc.twin ? 'Each side is now both sides added together. Undo if that isn’t what you meant.' : 'Change one side without the other.', 6); }
    if (d.do === 'wrong') { const { problems } = built; wrong = (wrong + 1) % problems.length; const p = problems[wrong]; say(p.text, 7); if (p.at) [cam.x, cam.z, cam.far] = [...p.at, Math.min(cam.far, 32)]; }
    if (d.do === 'leave') { save(); on.leave(); }
    if (d.do === 'share') { save(); on.share(out()); }
    if (d.do === 'test') {
      if (dirty) { quick = false; rebuild(); }
      const bad = built.problems.find((p) => p.bad);
      if (bad) return say(bad.text, 7);
      save();
      on.test(out());
    }
  });
  const out = () => cleanMade(packed());
  const save = () => { saveAt = 0; on.save(out()); };

  return {
    /** Start on a document. */
    open(next, fresh = true) {
      if (fresh) { past = []; future = []; Object.assign(cam, { x: 0, z: 0, far: (next.size ?? 26) * (innerWidth < innerHeight ? 2.6 : 1.9), yaw: 0.5, pitch: -0.95 }); tab = 'land'; armed = null; storeys = 9; wrong = -1; load(next); say(touch ? 'One finger shapes the ground. Two move the view' : 'Left button shapes the ground, right button turns the view, wheel zooms, WASD moves', 8); }
      fingers.clear();
      keys.clear();
      root.hidden = false;
    },
    close() { $('ed-sheet').hidden = true; root.hidden = true; },
    get shown() { return !root.hidden; },
    /** Time goes by, whether or not it is drawn. */
    tick(dt) {
      time += dt;
      const go = (...c) => +c.some((k) => keys.has(k)), k = 420 * dt;
      if (keys.size) { slide((go('KeyA', 'ArrowLeft') - go('KeyD', 'ArrowRight')) * k, (go('KeyW', 'ArrowUp') - go('KeyS', 'ArrowDown')) * k); cam.yaw += (go('KeyQ') - go('KeyE')) * dt * 1.6; }
      if (finger.brushing && fingers.size < 2 && (finger.moved || time - finger.since > 0.16)) { finger.moved = true; push(dt); } // a moment, in case a second finger is coming
      if (dirty && (!view.map || time - stale > (quick ? 0 : 0.03))) {
        if (quick && !finger.brushing) quick = false;
        if (!view.map || time - (rebuild.at ?? -9) > (cost / 1000) * 1.6) { rebuild(); rebuild.at = time; }
      }
      if (saveAt && time > saveAt && !finger.brushing && !finger.drag) save();
      if (said && time > said) { said = 0; $('ed-say').textContent = ''; }
    },
    frame(w, h) {
      if (!view.map) return;
      const { fov } = lens(), aspect = w / h, eye = eyeAt(), vp = viewProjection(eye, cam.yaw, cam.pitch, 0, fov, aspect, 0.5, 600), list = [], loose = [];
      drawMarks(list, loose);
      meshes.marks.set(list);
      meshes.loose.set(loose);
      gfx.begin(w, h, cam.pitch, fov, null);
      gfx.draw(vp, eye, time, { plain: [meshes.floor, meshes.loose], inked: [meshes.solid, meshes.marks], fog: 0.08, ink: 0.0022 });
    },
    state: () => ({ doc: packed(), cam, sel, tab, problems: built?.problems, cost, land }), // for automated checks
  };
}
