# Cod's server

Runs matches, accounts and rankings. Plain Node with nothing to install.

- **Matches:** someone hosts, gets a five-letter code, and up to 64 can join. The server runs the match, so nobody's phone has to. Whoever has been there longest is in charge.
- **Accounts:** a name and a password. Forgotten passwords need the recovery code shown at sign-up, or a code by email for those who have added an address, which is optional. People can delete their account from the game.
- **Ranked:** the line for ranked matches, the matches, and their own ratings (`ranked.js`). `GET /api/ranked` gives the ladders and how many are waiting. Two people who keep playing each other move each other's rating less and less in a day.
- **Rankings:** Elo ratings, from matches with two or more signed-in people.

- **Open matches:** a list anyone can join from. Whoever is in charge can switch a match to code only.
- **Friends:** both have to say yes, and only then can each see whether the other is playing. What someone is doing is never written down, only who is friends with whom.

## Put it online

It is set up for [Render](https://render.com) by `render.yaml` at the top of the repo.

1. Open <https://render.com/deploy?repo=https://github.com/slurpsmcgoo/slurpsmcgoo-scratch> and sign in with GitHub.
2. Add a payment method and approve the plan it shows.
3. When it is live, copy its address into `SERVER` in `../live.js`. It is https://slurps-cod.onrender.com at present; `/health` shows whether it is up.

For changes pushed to `main` to go live by themselves, Render's GitHub app must be connected to the repo (Render, Account Settings, Git Deployment Credentials; then the service's Settings, where Auto-Deploy should be On Commit). A service made from just a public repo address never updates by itself; `/health` shows the version and commit that are running. It also shows `gap`, the longest wait between steps lately in ms (17 is perfect), and `load`, the share of its time spent on matches; if either is high, the server is what's slow. If it stays behind, use Manual Deploy on the service's page in Render. An update ends any match in progress.

## Email

Only for getting back in after a forgotten password. It goes through [Resend](https://resend.com), which is free up to 100 a day. Until `RESEND_API_KEY` is set there is no email, and the game doesn't offer it.

1. In Resend, add the domain getcodded.com, and put the DNS records it shows into Porkbun.
2. Make an API key that can only send, for that domain.
3. In Render, on the service's Environment page, add `RESEND_API_KEY`. Never put it in the repo or a chat.

An address counts only after a code sent to it comes back. Codes work once, for 30 minutes, and at most three an hour go to any address or account.

**Somebody locked out, with no code and no email?** On the service's Shell page in Render, run `node server/letin.js NAME`. It prints a new recovery code for them. Be sure who is asking.

## Stats and points

For everyone signed in, the server counts what they do in its matches (`stats.js`): people and bots codded, with what, deaths, wins, best streak, objectives and time. It is kept in `stats`, as a number under a name, so a new one needs no change to the database.

Points go in `ledger`, a row for each match with when and why. What someone has is the sum of their rows, so something they buy can be a row with minus points, and what they have earned in all is never lost. The values are in `POINTS`. Codding bots gives at most 60 points a match. Two friends who agree to could still farm each other, so look at that before points buy anything worth cheating for.

Bot matches on someone's own device, and matches hosted on a phone, don't count: a page can be made to say anything. Deleting an account deletes its stats and points.

## How much it is played

`usage` holds a number under a day and a name, and nothing about who (`usage.js`). `OWNER` names the account that may see it, at `usage.html`. The first account found under that name is kept as the owner for good, so nobody can become it by taking the name after it is deleted.

## What it costs

| | A month |
| --- | --- |
| Smallest always-on server | $7.00 |
| 1 GB disk for accounts | $0.25 |
| Traffic past the first 5 GB | $0.15 a GB |

One person playing for an hour uses about 15 MB in a match of seven, and 35 to 60 MB in a match of 32 or 64, so an hour with 64 people is about 2 to 4 GB, or $0.35 to $0.60. In tests 64 people took about a twentieth of one processor core, and 64 bots about a sixth. When the month's traffic reaches `MONTHLY_GB` (75, which makes the total about $17.75), no new matches start on the server until the next month, and the game goes back to connecting phones directly. That limit is the server's own; Render doesn't have a spending cap, so check the bill now and then. Prices were checked in December 2026.

## Settings

`PORT`, `DATA_DIR` (where `cod.sqlite` lives), `ORIGINS` (pages allowed to use it besides getcodded.com, separated by commas), `OWNER` and `MONTHLY_GB`.

To try it here: `npm run server`, then set `globalThis.__codServer = 'http://localhost:10000'` before the game loads.
