import './plain.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VERSION } from '../online.js';
import { cleanRules } from '../rules.js';
import { Refusal, openAccounts } from '../server/accounts.js';
import { openRooms } from '../server/rooms.js';
import { openSetups } from '../server/setups.js';

const no = (status) => (err) => err instanceof Refusal && err.status === status;
async function ready(...names) {
  let t = 1e12;
  const accounts = openAccounts(':memory:', () => t), setups = openSetups(accounts.db, () => (t += 1000)), who = {};
  for (const n of names) { const { me, token } = await accounts.signUp(n, 'password one'); who[n] = { id: me.id, token }; }
  return { accounts, setups, who };
}
const MOON = { mode: 'teams', gravity: 0.3, arms: 4, guns: 'all' };

test('saved settings are cleaned, listed for everyone, and kept private when asked', async () => {
  const { setups, who } = await ready('Ann', 'Bob');
  const { id } = setups.save(who.Ann.id, { name: '  <b>Moon</b>   fight ', map: 'flats', rules: { ...MOON, nonsense: 1, speed: 'x' } });
  const [s] = setups.list();
  assert.deepEqual([s.id, s.name, s.by, s.rules, s.mine], [id, 'bMoonb fight', 'Ann', MOON, undefined]);
  setups.save(who.Ann.id, { name: 'Secret', map: 'flats', rules: {}, shared: false });
  assert.equal(setups.list(who.Bob.id).length, 1);
  assert.equal(setups.list(who.Ann.id).length, 2);
  for (const bad of [{ name: 'x', map: 'flats', rules: {} }, { name: 'Fine', map: 'nowhere', rules: {} }, { name: 'Fine', map: 'flats', rules: null }, { name: {}, map: '__proto__', rules: [] }]) assert.throws(() => setups.save(who.Ann.id, bad), no(400));
  assert.throws(() => setups.save(who.Bob.id, { name: 'Copycat', map: 'flats', rules: MOON }), no(409));
});
test('ratings: one each, not for your own, and new settings start again', async () => {
  const { setups, who } = await ready('Ann', 'Bob', 'Cat');
  const { id } = setups.save(who.Ann.id, { name: 'Moon', map: 'flats', rules: MOON });
  assert.throws(() => setups.rate(who.Ann.id, id, 1), no(400));
  assert.throws(() => setups.rate(who.Bob.id, id, 5), no(400));
  setups.rate(who.Bob.id, id, 1); setups.rate(who.Bob.id, id, 1);
  assert.deepEqual(setups.rate(who.Cat.id, id, -1), { up: 1, down: 1, vote: -1 });
  assert.deepEqual(setups.rate(who.Cat.id, id, 0), { up: 1, down: 0, vote: 0 });
  assert.equal(setups.list(who.Bob.id)[0].vote, 1);
  setups.save(who.Ann.id, { name: 'MOON', map: 'flats', rules: MOON });
  assert.equal(setups.list()[0].up, 1, 'the same settings keep theirs');
  setups.save(who.Ann.id, { name: 'moon', map: 'flats', rules: {} });
  assert.deepEqual([setups.list().length, setups.list()[0].up], [1, 0], 'or people could be sent something else than they liked');
});
test('the best come first, and a single vote isn’t enough to be the best', async () => {
  const names = Array.from({ length: 9 }, (_, i) => `Pal${i}`), { setups, who } = await ready(...names);
  const good = setups.save(who.Pal0.id, { name: 'Good', map: 'flats', rules: {} }).id, lucky = setups.save(who.Pal0.id, { name: 'Lucky', map: 'flats', rules: { speed: 1.3 } }).id;
  setups.save(who.Pal0.id, { name: 'Unknown', map: 'flats', rules: { speed: 0.75 } });
  const bad = setups.save(who.Pal0.id, { name: 'Bad', map: 'flats', rules: { nades: 0 } }).id;
  names.slice(1).forEach((n, i) => setups.rate(who[n].id, good, i ? 1 : -1));
  setups.rate(who.Pal1.id, lucky, 1);
  setups.rate(who.Pal1.id, bad, -1);
  assert.deepEqual(setups.list().map((s) => s.name), ['Good', 'Lucky', 'Unknown', 'Bad']);
});
test('only its maker or the owner removes one, there is a limit, and they go with the account', async () => {
  const { accounts, setups, who } = await ready('Ann', 'Bob');
  const { id } = setups.save(who.Ann.id, { name: 'Moon', map: 'flats', rules: MOON });
  assert.throws(() => setups.remove(who.Bob.id, id, false), no(403));
  setups.remove(who.Bob.id, id, true);
  assert.equal(setups.list().length, 0);
  for (let i = 0; i < 20; i++) setups.save(who.Ann.id, { name: `Number ${i}`, map: 'flats', rules: {}, shared: false });
  assert.throws(() => setups.save(who.Ann.id, { name: 'One more', map: 'flats', rules: {}, shared: false }), no(400));
  await accounts.leave(who.Ann.token, 'password one');
  assert.equal(accounts.db.prepare('SELECT count(*) AS n FROM setups').get().n, 0);
});
test('a match counts as played with some settings only if it really uses them, with company', async () => {
  const { accounts, setups, who } = await ready('Ann', 'Bob');
  const { id } = setups.save(who.Ann.id, { name: 'Moon', map: 'flats', rules: MOON });
  const rooms = openRooms(accounts, { setups });
  try {
    const go = (rules, people) => {
      const room = rooms.create(), heard = [];
      const links = Array.from({ length: people }, () => { const hears = []; const l = { send: (m) => heard.push(m), close() {}, onMessage: (f) => hears.push(f), onClose() {}, say: (m) => hears.forEach((f) => f(m)) }; room.accept(l); l.say({ k: 'hello', v: VERSION, name: 'x' }); return l; });
      links[0].say({ k: 'start', level: 'easy', bots: true, map: 'flats', rules: cleanRules(rules), setup: id });
      return { told: heard.filter((m) => m.k === 'setup').length, room };
    };
    assert.equal(go({}, 2).told, 0, 'not those');
    assert.equal(go(MOON, 1).told, 1);
    assert.equal(setups.list()[0].plays, 0, 'alone doesn’t count');
    const { told, room } = go(MOON, 2);
    assert.deepEqual([told, setups.list()[0].plays, room.about().setup], [2, 1, 'Moon']);
  } finally { rooms.close(); }
});
test('settings saved before there were as many rules or weapons still work', async () => {
  const { accounts, setups, who } = await ready('Ann');
  const { id } = setups.save(who.Ann.id, { name: 'Old', map: 'flats', rules: { speed: 1.3 } });
  accounts.db.prepare('UPDATE setups SET rules = ? WHERE id = ?').run(JSON.stringify({ mode: 'solo', speed: 1.3, arms: 127, weapons: 7 }), id);
  const later = openSetups(accounts.db);
  assert.deepEqual(later.list()[0].rules, { speed: 1.3 });
  assert.equal(later.played(id, 'flats', cleanRules({ speed: 1.3 }), 2, who.Ann.id)?.name, 'Old');
});
