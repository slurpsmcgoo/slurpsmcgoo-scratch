// Sending email, through Resend (https://resend.com), with one web request and nothing to install.
// Used only for codes people ask for. Without a key there is no email, and recovery codes still work.
const A_DAY = 90; // the free plan allows 100

/** Returns send(to, subject, text), which resolves to whether it went, or null without a key. */
export function openMail({ key, from = 'Cod <cod@getcodded.com>', post = fetch, now = Date.now } = {}) {
  if (!key) return null;
  let day = 0, sent = 0;
  return async (to, subject, text) => {
    const today = Math.floor(now() / 86400e3);
    if (today !== day) [day, sent] = [today, 0];
    if (sent >= A_DAY) { console.error('mail: today’s limit is reached'); return false; }
    sent++;
    try {
      const res = await post('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, text }), signal: AbortSignal.timeout(10e3) });
      if (!res.ok) console.error('mail:', res.status); // never the address, or what was in it
      return res.ok;
    } catch (err) { console.error('mail:', err.name); return false; }
  };
}
