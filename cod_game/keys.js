// The keyboard, and the extra buttons of a mouse: what each does, what it is called, and changing it. Pure; main.js shows them. What is kept (`over`) is only
// what somebody has changed: { action: key }. Everything else in the game goes by the first key of each action, so `meant` turns what was pressed into that.
/** [id, what it is called, the keys it is on at first]. Numbers pick guns, Escape pauses, arrows swim too, and the mouse aims and fires: those stay. */
export const KEYS = [
  ['ahead', 'Forward', ['KeyW']], ['back', 'Back', ['KeyS']], ['left', 'Left', ['KeyA']], ['right', 'Right', ['KeyD']],
  ['jump', 'Jump', ['Space']], ['slide', 'Slide', ['ShiftLeft', 'ShiftRight', 'KeyC']], ['quiet', 'Move quietly', ['KeyX']],
  ['use', 'Pick up, get in or out', ['KeyE']], ['reload', 'Reload, or switch shells', ['KeyR']], ['slap', 'Slap or stab', ['KeyF', 'KeyV']],
  ['toss', 'Grenade', ['KeyG', 'KeyQ']], ['pouch', 'Switch grenades', ['KeyT']], ['blast', 'Set off charges', ['KeyZ']], ['torch', 'Flashlight', ['KeyN']],
  ['loadout', 'Loadout', ['KeyL']], ['call', 'Cod copter', ['KeyH']], ['strike', 'Artillery', ['KeyB']],
];
const FIRST = Object.fromEntries(KEYS.map(([id, , codes]) => [id, codes]));
/** Can something be put on it? */
export const free = (code) => /^(Key[A-Z]|Space|Tab|CapsLock|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Enter|(Shift|Control|Alt)(Left|Right)|F[1-4]|Numpad\w+|Mouse[134])$/.test(code);
/** The keys an action is on now. */
export const held = (over, id) => (over[id] ? [over[id]] : FIRST[id].filter((c) => !Object.values(over).includes(c)));
/** What was kept on a device, or whatever else is there. */
export function cleanKeys(some) {
  const over = {};
  for (const [id] of KEYS) if (typeof some?.[id] === 'string' && free(some[id]) && !Object.values(over).includes(some[id])) over[id] = some[id];
  return KEYS.every(([id]) => held(over, id).length) ? over : {};
}
/** Put an action on a key. Whatever was there gets the key this one had, unless it has another. */
export function bindKey(over, id, code) {
  if (!FIRST[id] || !free(code)) return over;
  const [was] = held(over, id), other = KEYS.find(([k]) => k !== id && held(over, k).includes(code))?.[0], next = { ...over, [id]: code };
  if (other && (next[other] === code || !held(next, other).length)) next[other] = was;
  for (const [k] of KEYS) if (next[k] && FIRST[k].length === 1 && next[k] === FIRST[k][0]) delete next[k]; // back where it was
  return cleanKeys(next);
}
/** What the rest of the game should take a key for: itself, the usual key of what it is on, or nothing. */
export function meant(over, code) {
  const id = KEYS.find(([k]) => held(over, k).includes(code))?.[0];
  if (id) return over[id] ? FIRST[id][0] : code;
  return Object.values(FIRST).some((codes) => codes.includes(code)) ? '' : code;
}
const NAMES = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt', CapsLock: 'Caps Lock', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: '’', Comma: ',', Period: '.', Slash: '/', Mouse1: 'Middle click', Mouse3: 'Mouse back', Mouse4: 'Mouse forward' };
export const keyName = (code) => NAMES[code] ?? code.replace(/^Key/, '').replace(/^Numpad/, 'Num ');
/** The name of the first key of an action, and of all of them. */
export const nameOn = (over, id) => keyName(held(over, id)[0]);
export const namesOn = (over, id) => [...new Set(held(over, id).map(keyName))].join(' or ');
/** The four for swimming, as one word: WASD. */
export const walking = (over) => { const all = ['ahead', 'left', 'back', 'right'].map((id) => nameOn(over, id)); return all.every((n) => n.length === 1) ? all.join('') : all.join(', '); };
