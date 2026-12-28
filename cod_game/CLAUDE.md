# cod_game

Plain ES modules and WebGL2, no build step and no dependencies.

- `maps.js`: the arenas: boxes, golden cod, colours, and an optional `height(x, z)` for hills (0 or more, level by the walls). Box heights on hilly maps are measured from the ground. Tests check every spot is reachable.
- `server/`: the optional server: `ws.js` (WebSocket), `accounts.js` (SQLite: accounts, sign-ins, rankings, traffic), `rooms.js` (a `Host` with nobody playing on it), `main.js`. No dependencies. It imports the game's own rules, so a change to the rules needs both the site and the server to update.
- `live.js`: the game's side of it. `SERVER` must only ever be an address the owner controls, since passwords go there.
- `dig.js`: destruction. A box becomes a grid of bricks the first time a blast reaches it (`bricksOf`); `settle` drops bricks nothing holds up, `sag` does the same for whole floors, and `boxesOf` turns what is left back into as few boxes as possible, which everything else then treats like any other box. Everything depends only on the list of blasts in order, so all players agree; a match plays on its own copy of the arena (`ownMap`). Look boxes up with `around` and `along`, not by looping over `map.boxes`: a wrecked arena has hundreds.
- Barrels (`kegs`) belong to `map`: places in `maps.js`, state on the match's own copy. Only the host hurts them (`hurtKeg`); guests get their state in each update. A new way of firing must check `kegs` or `rayKeg` too.
- `RANGE` in `maps.js` is the test range. It isn't in `MAPS`, so it is never offered as an arena. Its targets are `dummy` cod.
- `rank.js`: ratings and merging of boards. Pure.
- `stats.js`: what each person did in a match on the server, and the points for it. Pure. Only the server may count: never accept stats or points from a page.
- `server/setups.js`: match settings people save, share and rate. Changing a saved one's settings clears its ratings. Only the server counts plays, after checking that the match really uses those settings. The owner's account can remove anyone's.
- Cod party (`mode: 'party'`): `party.js` has the songs' scores (`SONGS`; a match has one, `g.song`, and the rule `song` picks it), `techno.js` plays them on one of two kits, and `sim.js` fires from it (`cue`, `strike`), so sound and shots can't drift apart. One weapon, one instrument: notes that come often belong to weak weapons. Everything follows the match's clock `g.t`: each player fires and hears on their own, the host checks that there was a note, and other people's shots are shown on theirs (`noteBefore`). `played` in `rules.js` fixes what the song decides. Instruments in `BACKING` are only heard. Everybody hops to the beat (`hop`): the height is part of `middle`, so drawing and hits agree. Other noises are off meanwhile (`gunfire` in `sound.js`), so that the song is clear. `dj.js` draws the DJ and has the camera for the introduction.
- Lighting at night (`club` in `gl.js`, `night` in `main.js`): keep it at soft pulses, never above three flashes a second, and still for people who ask for less movement.
- `usage.js`, `server/usage.js`, `usage.html`: how much the game is played. Totals only: never send or keep anything that tells one person or device from another. New names go in `hear`, which refuses what it doesn't know.
- `rules.js`: the match settings and presets. To add one, add it to `OPTIONS` and read `g.rules.<id>` in `sim.js`; the menu and online play pick it up.
- `battle.js`: the air battle in the sky. Scenery only, and different on every device.
- `sim.js`: rules, weapons, sliding, streaks and bots. `act` is one player's controls for one step, shared by the match and by online guests. Pure: no DOM, drawing or audio.
- `online.js`: online matches. `Host` runs the real match, `Guest` moves itself at once and shows others 0.1 to 0.3 s late, depending on how evenly messages arrive. Pure: no DOM or networking, tested with pretend lag and loss.
- `net.js`: WebRTC links, found through PeerJS's public server by code. The live server only relays messages with every field the PeerJS library sends (`envelope`); it silently drops others, and local PeerServer doesn't, so test with a strict stand-in. PeerJS's own relays are gone; don't bring them back.
- `skin.js`: what a cod looks like: colours, patterns, builds and ready-made skins. Pure. Lists only grow at the end, since skins are saved and sent by position. A pattern also needs painting in `gl.js` (`painted`). Skins never change how easy anyone is to hit, and in team matches body and fins stay the team's colour. `GEAR` lists what they can wear.
- `gear.js`: outfits, built from small cod placed on the model's own measurements. They bend with the body as it swims, and take the team's colour in team matches.
- `gore.js`: everything gore draws: slabs of body (`cut` in `gl.js`, which paints the cut face), guts, bones, blood, and stains on floors and walls. Each death depends on the weapon, where the last hit landed (`struck`), and for blasts how close it was. The cod gun leaves the body whole. Drawing only, with limits on how many of each.
- `cod.js`: the only 3D model in the game, and the same fish as an SVG icon.
- `gl.js`: draws many copies of that model at once.
- `world.js`: builds the arena and the title out of cod.
- `main.js`: loop, controls, menus, and where each cod goes on screen.
- `sound.js`: synthesised noises. iPhones stop web sound for many reasons, so every tap checks it (`wake`) and it is rebuilt after the page was hidden. Don't use `speechSynthesis`: on iPhones it silences the rest.
- `menu.mp3`: the owner's own recording, looped on the menu and in the lobby (`music` in `sound.js`).
- `voice.js`: the announcer's recorded lines, one per streak in `sim.js`, and the slap and the "coddayum", which are the owner's own recordings, and the guns, which were made from noise with a script.

Rules:

- **Everything you see is a cod.** New objects are copies of the one model, stretched and tinted. Don't add other shapes.
- Collision boxes live in `maps.js`; `world.js` draws cod around them. Steps of 1.1 m can be climbed.
- Run `npm test` after changing `sim.js` or `online.js`.
- A box with `under` hangs in the air from that height: floors, roofs, lintels and anything upstairs. Arenas that have them set `levels: true` so that bots use stairs, which must start on a whole metre with their middle on a half. Use `floorAt(map, x, z, y)` for what is under something, and `groundAt` only for the ground itself. Build them with `wall`, `deck`, `stairs`, `post` and `crate` in `maps.js`.
- Arenas differ in size: use `map.size`, never a fixed number. New arenas must look the same turned half way round, so teams are even, and heights are read from a grid (`onGrid`). Always use `groundAt` rather than assuming the floor is at 0, and `eyes`/`middle` rather than fixed heights, since sliding cod are lower.
- Arenas that aren't square use `outline(size, inside)`: everything outside is `rock`, boxes that can't be broken and aren't drawn, and `border` is where the wall goes. On hilly arenas boxes are measured from the ground, unless they are `fixed` (bridges). Flatten the ground under buildings (`flattened`), and don't let it rise to meet a floor from below: cod get squeezed through.
- Foliage: boxes marked `leaf` or `bark` are walls like any other, drawn as greenery (`foliage`, `bark` in `world.js`); a crown rests on its trunk and falls with it. `beds` are weed: nothing solid, and bots overlook who keeps quiet in one (`hidden`). `paint(x, z)` colours the ground. `tower` in `maps.js` makes tall buildings from few boxes; the city has about 1,300, which is as many as an arena should have.
- Ladders: `ladders` on a map (`maps.js` works them out from the building), `ladderAt` and the climbing in `move`, so guests predict it like any other step. `holds` in `dig.js` says if the wall is still behind it. Ordinary bots don't use them.
- A new kind of zombie: add it to the end of `KINDS` and `LOOKS` in `zombies.js`, what it does to `runZombie`, how it looks to `creatures.js`, and its throat to `VOICE` in `main.js`. `TIERS` says from which wave each weapon is out.
- Levels: `levels.js`. The points are the server's for an account plus what the device counted itself (`career` in `main.js`, with the same `stats.js`); a match counts in one of the two, never both (`run.served`).
- Trophy skins: `TROPHIES` in `skin.js`; `mayUse` says what somebody may pick. The patterns are painted at the end of `painted` in `gl.js` (`lit2` for what glows; slow changes only, nothing may flash) and what they wear is in `gear.js`. The page alone enforces it: they are only looks.
- Zombie records: `server/records.js` keeps the furthest wave by arena and difficulty, from `reached` in `rooms.js`, only when `standard(rules)`. Each device keeps its own in `cod-waves`.
- Zombies: `zombies.js` has the waves, kinds and looks; `runWaves`, `rise` and `runZombie` in `sim.js` run on the host. They are cod in seats nobody defends from (`zombie: true`, from seat `FIRST` up), so drawing, hits and updates work as for anyone; their `score` says which kind. There are no teams: ask `allies`, and use `folk(g)` for people and helpers only. Everyone after the same defender shares one map of the way. Four bots should last until about wave 8.
- The cod copter: `copter.js` says where it is from when it was called alone, so everyone agrees; `runCopter` in `sim.js` aims and fires on the host, and guests hear of it as `copter` and `cannon` events and `cop` in updates. `man` means the caller aims it (`gunning`): their yaw and pitch, and a bit in a guest's `p` for the trigger. `chip` counts its hits on walls and sends a `chip` event, exact like `boom`, so everyone digs the same hole. `SLUMP` is how far behind somebody must fall to be given one. It should cod one or two a flight.
- `WEAPONS` is full: `pose` and `rules.arms` have room for eight.
- Weapons in a match are bits in `rules.arms`, in the order of `WEAPONS`; ask `allows(g, w)`. Without the cod gun, holding weapon 0 is a slap (`slapping`).
- Search and destroy (`runBomb` in `sim.js`): the sites are worked out from the unbroken arena (`sitesOf`), so a new arena gets them by itself. Anyone who arrives mid-round waits (`sitOut`).
- A weapon's other way of firing is `deep` in the code (`other` says which weapons have one). At most sixteen weapons fit in `pose` (its bit 64 is the copter's trigger). A weapon that comes after the band's seven must be left out of `PARTY` in `rules.js`. The cod gun's spread (`stray`) must depend only on the count of shots, so that the shooter and the host agree. Each weapon has its own crosshair in `SIGHTS` in `main.js`, made of cod icons.
- A guest's own copy of the match never hurts anyone (`g.guest`); only the host decides hits.
- Email addresses (`emails`): optional, confirmed first, and used only for codes people ask for. Never log one, show one in full, or send one to anybody else's page.
- Accounts: never store or log passwords, recovery codes, sign-in tokens or network addresses. Only friends are told what someone is doing, and both must have said yes. Which match someone is in is never stored.
- Up to 32 cod (`SEATS`). Updates go to everyone twenty times a second, so they are packed (`packAll`, 20 bytes a cod); keep them small, since traffic is what the server's owner pays for. With more than 12 in a match, cod also appear in `clearings`, not only at the arena's eight spawns.
- Watching bots (`fly` in `main.js`): seat 0 is an empty seat (`ghost`) whose place is the camera's, so sounds come from the right side.
- Raise `VERSION` in `online.js` whenever the messages change.
- Everything from the network is untrusted: check numbers, and escape names before they reach `innerHTML`. On the server, nothing outside a `try` may throw at bad input: one such request would end every match. `tests/hostile.test.js` tries.
- `index.html` has a content security policy: no inline scripts, and only the listed addresses can be reached. Add to it when the page needs a new one.
- The Railcod's shot through walls must not show who is behind them: no outlines, aim help or red crosshair through walls.
- One look: flat cartoon colours with ink outlines. Gore is a switch in Settings, on until someone turns it off, saved on the device. Without it, codded fish go belly up and burst into smaller cod. It only changes drawing and sound, never the rules.
- The main menu (`#nav`) holds only destinations: play online, play against bots, My cod, Friends, Rankings, Settings, and one line with the Ko-fi link. Put new things inside one of those pages. Each page is a list of parts given to `showMenu`, and has one way back.
- The corner of the screen shows the version: the Pages workflow's run number, read from the `?v=` it adds to script addresses. Nothing to update by hand; on your machine it says `dev`.
- Import scripts as `'./name.js'` (lowercase): the deploy adds a version to those addresses.
