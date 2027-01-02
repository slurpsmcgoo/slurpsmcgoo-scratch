# Better bots: the plan

Nothing here is built yet but what "Today" says. It is written for whoever takes it on.

## Today

- A bot is rules by hand (`runBot` in `sim.js`, `botDrive`, `botGun` and `botAlong` in `tank.js`) with about thirty numbers (`habits.js`). `tests/evolve.mjs` breeds those numbers every night on GitHub and puts the best forward. Together they took 53.5% of the points from ordinary bots in the run of 1 January 2027.
- It breeds on eight game types with their normal rules. It never sees sectors, dead drop, the Haul, rally, loadouts, Hard Cod, Asymmetric Codfare, silly modifiers or changed settings, and nothing it breeds says anything about vehicles.
- Two things stay as they are: aim, sight and reactions (`LEVELS`) are how hard a bot is and are never trained, and nothing trained reaches the game without the owner merging it.

## 1. Measure first

Extend `GAMES` in `tests/evolve.mjs` to every mode, with settings drawn by chance for each match: arena, how many cod, weapons, loadouts, damage, speed, gravity, night, silly modifiers, vehicles on or off. Keep a fixed set of matches that are never trained on, and report by mode, so that getting better at one can't hide getting worse at another.
Add numbers for vehicles: how long bots drive, kills and captures for each minute at the wheel, how often they get stuck, are wrecked within ten seconds, or leave a good one empty.

## 2. Vehicles, by hand

Likely quicker than learning, and a teacher for step 3. Look at a few matches, then: when to get in and out, keeping tanks at their distance, driving for the objective, a gunner and a driver who go the same way, backing off when hurt, and not parking in front of rockets.

## 3. A small network that decides what to do

- **Decides** about five times a second: who to go for, where to go (of the places `runBot` already knows: objective, pickup, cover, vehicle, flank), what distance to keep, which weapon, whether to get in or out. Swimming there, aiming and firing stay as they are, so it can't become an aimbot, and a bad network can't get stuck in a wall more than today's.
- **Sees** itself, the nearest few friends and enemies it may know about (never through walls: what `madeOut` and `sees` allow), the objective, pickups and vehicles, a ring of distances to walls, and **the match settings**: the mode as one of a set, every other rule as a number from 0 to 1. A new mode or rule gets a place at the end.
- **Size:** two layers of 64 or so, some ten thousand numbers in one file. Plain JavaScript can run that for 64 bots on a phone: measure it. Sums must come out the same wherever the host is, but only the host runs bots, so they need not match between devices.

## 4. Training it, on a computer with cores to spare

1. Have today's bots play some thousands of matches with settings by chance, and teach the network to copy them. It should play about level with them. If it doesn't, something is missing from what it sees.
2. Then let it learn from playing itself, its older selves and today's bots, rewarded for the score of the match first and for kills and captures a little. PPO in PyTorch with matches in Node workers is the usual way. Evolution strategies in plain JavaScript are slower to learn and far simpler, and worth trying first.
3. Put it forward only if it is at least level in every mode on the matches it never saw, and clearly better overall. Then a person watches it: bots that beat bots can still be dull to play against.

## What could go wrong

It may learn to beat bots and not people. It may find a trick that wins and is no fun. Settings by chance make every step noisier, so it needs more matches than one mode would. If the copy in step 4.1 plays level and step 4.2 gains nothing after a few nights, breeding more habits is the better use of the time.
