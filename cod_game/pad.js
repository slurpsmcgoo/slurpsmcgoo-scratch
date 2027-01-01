// Controllers: Xbox, PlayStation and the rest, as the browser reports them. Pure: what is pressed, what it is called, and what it does.
/** What can be done with a button: [id, what it is called, the button it is on at first]. Buttons go by the numbers of the standard layout. */
export const ACTIONS = [
  ['fire', 'Fire', 7], ['sights', 'Sights, or the other way to fire', 6], ['jump', 'Jump', 0], ['slide', 'Slide', 1], ['use', 'Reload, pick up, get in or out', 2],
  ['next', 'Next weapon', 3], ['prev', 'Last weapon', 4], ['toss', 'Grenade', 5], ['slap', 'Slap or stab', 11], ['call', 'Cod copter', 12], ['strike', 'Artillery', 13], ['blast', 'Detonator', 14], ['torch', 'Flashlight', 15], ['pause', 'Pause', 9],
];
const XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick click', 'Right stick click', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Xbox button'];
const SONY = ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'PS button', 'Touchpad'];
/** Is it a PlayStation controller? Browsers name them in different ways, and some call an Xbox one a wireless controller as well. */
export const isSony = (id = '') => !/xbox|xinput|045e/i.test(id) && /054c|playstation|dualsense|dualshock|sony|wireless controller/i.test(id);
export const nameOf = (button, id) => (isSony(id) ? SONY : XBOX)[button] ?? `Button ${button + 1}`;

// Firefox can hand over a PlayStation controller as it is wired, not in the standard layout. This is where things are then.
const WIRED = { buttons: [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, -1, -1, -1, -1, 12, 13], look: [2, 5] };
const TIGHT = 0.35; // how far a trigger is pulled before it counts
/** A controller as it stands: { buttons: [is it down], move: [right, down], look: [right, down] }, whatever its layout. */
export function readPad(pad) {
  const odd = pad.mapping !== 'standard' && isSony(pad.id) && pad.axes.length > 5, down = (b) => !!b && (b.pressed || b.value > TIGHT), axis = (i) => (Number.isFinite(pad.axes[i]) ? pad.axes[i] : 0);
  const buttons = odd ? WIRED.buttons.map((i) => down(pad.buttons[i])) : [...pad.buttons].map(down);
  if (odd && pad.axes.length > 9) { const h = axis(9), way = h >= -1.01 && h <= 1.01 ? Math.round((h + 1) * 3.5) : 8; buttons[12] = [7, 0, 1].includes(way); buttons[15] = [1, 2, 3].includes(way); buttons[13] = [3, 4, 5].includes(way); buttons[14] = [5, 6, 7].includes(way); } // the D-pad is a dial there
  return { buttons, move: [axis(0), axis(1)], look: odd ? WIRED.look.map(axis) : [axis(2), axis(3)] };
}
/** A stick, without the wobble round its middle: nothing up to `dead`, and then from 0 to 1. bend: how gentle it is near the middle. */
export function eased([x, y], dead, bend = 1) {
  const d = Math.hypot(x, y);
  if (d <= dead) return [0, 0];
  const k = Math.min(1, (d - dead) / (0.96 - dead)) ** bend / d;
  return [x * k, y * k];
}
const between = (v, lo, hi, normal) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : normal);
/** Settings as kept on a device, or whatever else turns up there. */
export function cleanPad(some) {
  const on = Object.fromEntries(ACTIONS.map(([id, , b]) => [id, Number.isInteger(some?.on?.[id]) && some.on[id] >= 0 && some.on[id] < 32 ? some.on[id] : b]));
  if (new Set(Object.values(on)).size < ACTIONS.length) for (const [id, , b] of ACTIONS) on[id] = b; // two on one button
  return { on, speed: between(some?.speed, 20, 300, 100), dead: between(some?.dead, 4, 40, 14), flip: some?.flip === true, swap: some?.swap === true, rumble: some?.rumble !== false };
}
/** Put an action on a button. Whatever was there goes where this one was, so that nothing is ever left without. */
export function bind(settings, id, button) {
  const on = { ...settings.on }, there = Object.keys(on).find((k) => on[k] === button);
  if (there && there !== id) on[there] = on[id];
  on[id] = button;
  return { ...settings, on };
}
/** What a controller asks for: { move: [right, ahead], look: [right, up], down: { action: is it held }, buttons }. */
export function wants(read, settings) {
  const [a, b] = settings.swap ? [read.look, read.move] : [read.move, read.look], dead = settings.dead / 100, move = eased(a, dead), look = eased(b, dead, 1.8);
  return { move: [move[0], -move[1]], look: [look[0], settings.flip ? look[1] : -look[1]], down: Object.fromEntries(Object.entries(settings.on).map(([id, n]) => [id, !!read.buttons[n]])), buttons: read.buttons };
}
/** From where we are on a page of the menu, what is next in a direction. boxes: [{ x, y, w, h }]. from: which one, or -1. */
export function nextBox(boxes, from, [dx, dy]) {
  if (!boxes.length) return -1;
  if (!boxes[from]) return 0;
  const a = boxes[from], ax = a.x + a.w / 2, ay = a.y + a.h / 2;
  let best = -1, least = Infinity;
  boxes.forEach((b, i) => {
    if (i === from) return;
    const gapX = Math.max(0, Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w))), gapY = Math.max(0, Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h))), cx = b.x + b.w / 2 - ax, cy = b.y + b.h / 2 - ay;
    const on = dx ? cx * dx : cy * dy, off = dx ? gapY : gapX;
    if (on <= 1 || (dx ? gapX <= 0 && Math.abs(cy) > Math.abs(cx) : gapY <= 0)) return;
    const cost = (dx ? gapX : gapY) + off * 3 + Math.abs(dx ? cy : cx) * 0.25;
    if (cost < least) [least, best] = [cost, i];
  });
  return best < 0 ? from : best;
}
