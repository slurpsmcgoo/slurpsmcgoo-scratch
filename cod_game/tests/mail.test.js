import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Refusal, openAccounts } from '../server/accounts.js';
import { openMail } from '../server/mail.js';

const no = (status) => (err) => err instanceof Refusal && err.status === status;
const post = () => { const out = []; return Object.assign(async (to, subject, text) => { out.push({ to, subject, text, code: /[A-Z0-9]{4}-[A-Z0-9]{4}/.exec(text)[0] }); return true; }, { out }); };
const ready = async (now) => { const mail = post(), a = openAccounts(':memory:', now, mail), me = await a.signUp('Dismo', 'password one'); return { mail, a, me }; };
const added = async (now) => { const all = await ready(now); await all.a.askEmail(all.me.token, 'dismo@example.com', 'password one'); all.a.addEmail(all.me.token, all.mail.out[0].code); return all; };

test('an email needs the password, and counts only once its code comes back', async () => {
  const { a, me, mail } = await ready();
  await assert.rejects(a.askEmail(me.token, 'dismo@example.com', 'wrong'), no(401));
  for (const bad of ['x', 'a@b', 'a b@c.com', 'a@b.com,c@d.com', 'A <a@b.com>', null, `${'a'.repeat(200)}@b.com`]) await assert.rejects(a.askEmail(me.token, bad, 'password one'), no(400));
  await a.askEmail(me.token, 'dismo@example.com', 'password one');
  assert.equal(a.email(me.me.id), null);
  a.forgot('Dismo');
  assert.equal(mail.out.length, 1, 'nothing goes to an address nobody has confirmed');
  assert.throws(() => a.addEmail(me.token, 'WRONG'), no(401));
  assert.deepEqual(a.addEmail(me.token, mail.out[0].code.toLowerCase()), { email: 'd•••@example.com' });
  assert.throws(() => a.addEmail(me.token, mail.out[0].code), no(401), 'once');
  assert.ok(!JSON.stringify([a.whose(me.token), a.ranks(), a.friends(me.me.id)]).includes('example.com'));
});
test('a code by email sets a new password, once, and signs out everywhere', async () => {
  const { a, me, mail } = await added();
  assert.deepEqual(a.forgot('dismo'), {});
  assert.deepEqual([mail.out[1].to, /Dismo/.test(mail.out[1].text)], ['dismo@example.com', true]);
  const back = await a.recover('Dismo', mail.out[1].code, 'password two');
  assert.match(back.recovery, /^(\w{4}-){3}\w{4}$/);
  assert.equal(a.whose(me.token), null);
  await a.signIn('Dismo', 'password two');
  await assert.rejects(a.recover('Dismo', mail.out[1].code, 'password 333'), no(401));
});
test('codes grow old, can’t be guessed for long, and don’t work for anybody else', async () => {
  let t = 1.8e12;
  const { a, mail } = await added(() => t);
  await a.signUp('Other', 'password one');
  a.forgot('Dismo');
  await assert.rejects(a.recover('Other', mail.out[1].code, 'password two'), no(401));
  t += 31 * 60e3;
  await assert.rejects(a.recover('Dismo', mail.out[1].code, 'password two'), no(401));
  a.forgot('Dismo');
  for (let i = 0; i < 10; i++) await a.recover('Dismo', 'BBBB-BBBB', 'password two').catch(() => {});
  await assert.rejects(a.recover('Dismo', mail.out[2].code, 'password two'), no(429));
});
test('nobody learns who has an account, and nobody’s inbox can be flooded', async () => {
  const { a, me, mail } = await added();
  assert.deepEqual(a.forgot('Nobody'), a.forgot('Dismo'));
  for (let i = 0; i < 20; i++) a.forgot('Dismo');
  assert.ok(mail.out.length <= 4, `${mail.out.length}`);
  await assert.rejects(a.askEmail(me.token, 'DISMO@example.com', 'password one'), no(429));
  a.dropEmail(me.token);
  assert.equal(a.email(me.me.id), null);
});
test('without email set up it is refused, and deleting an account deletes its address', async () => {
  const plain = openAccounts(':memory:');
  assert.throws(() => plain.forgot('x'), no(503));
  const { a, me } = await added();
  await a.leave(me.token, 'password one');
  assert.equal(a.db.prepare('SELECT count(*) AS n FROM emails').get().n, 0);
});
test('mail goes out as Resend wants it, stops at the day’s limit, and never throws', async () => {
  assert.equal(openMail({}), null);
  const seen = [];
  let t = 0;
  const send = openMail({ key: 'k', now: () => t, post: async (url, o) => { seen.push([url, o]); return { ok: true }; } });
  assert.equal(await send('a@b.com', 'Hi', 'words'), true);
  assert.deepEqual([seen[0][0], seen[0][1].headers.authorization, JSON.parse(seen[0][1].body).to], ['https://api.resend.com/emails', 'Bearer k', ['a@b.com']]);
  for (let i = 0; i < 200; i++) await send('a@b.com', 'Hi', 'words');
  assert.equal(seen.length, 90);
  t = 86400e3;
  assert.equal(await send('a@b.com', 'Hi', 'words'), true);
  const broken = openMail({ key: 'k', post: async () => { throw new Error('no'); } }), { error } = console;
  console.error = () => {};
  try { assert.equal(await broken('a@b.com', 'Hi', 'words'), false); } finally { console.error = error; }
});
test('whoever runs the server can let somebody back in', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cod-')), run = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../server/letin.js', import.meta.url)), ...args], { env: { ...process.env, DATA_DIR: dir }, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  try {
    assert.throws(() => run('Lost'), 'no accounts here');
    const a = openAccounts(join(dir, 'cod.sqlite')); // still open, as it is while the server runs
    const lost = await a.signUp('Lost', 'password one');
    const code = /(\w{4}-){3}\w{4}/.exec(run('lost'))[0];
    await assert.rejects(a.recover('Lost', lost.recovery, 'password two'), no(401), 'the old code is gone');
    assert.equal((await a.recover('Lost', code, 'password two')).me.name, 'Lost');
    assert.throws(() => run('Nobody'));
    a.close();
  } finally { rmSync(dir, { recursive: true }); }
});
test('the form waits out a server that is restarting, but not one that says no', async () => {
  const { askPatiently } = await import('../live.js'), { fetch } = globalThis;
  let calls = 0, told = 0;
  const reply = (status, value) => ({ ok: status < 400, status, json: async () => value });
  try {
    globalThis.fetch = async (url) => { calls++; if (calls < 4) throw new TypeError('Failed to fetch'); return reply(200, String(url).endsWith('/health') ? { version: 17 } : { fine: true }); };
    assert.deepEqual(await askPatiently('signup', {}, null, () => told++, 1), { fine: true });
    assert.deepEqual([calls, told], [5, 1]);
    globalThis.fetch = async () => reply(409, { error: 'That name is taken.' });
    await assert.rejects(askPatiently('signup', {}, null, () => told++, 1), /taken/);
    assert.equal(told, 1);
  } finally { globalThis.fetch = fetch; }
});
