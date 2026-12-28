# Cod

A cartoon first-person shooter where everything is a cod: you, the bots, the gun, what it fires, the floor, the walls, the clouds and the sun. First to 15.

Play: https://slurpsmcgoo.github.io/slurpsmcgoo-scratch/cod/

- **Phone:** left thumb swims, right thumb aims. Auto-fire shoots when you are on target; turn it off in the menu to use the fire button only.
- **Computer:** WASD, mouse to aim and fire, 1 2 3 or the wheel to change weapon, F to slap, G or right-click to throw (with the Railcod, right-click fires through walls), Shift to slide, Space to jump, Escape to pause.
- **Full screen:** a button in the menu. iPhones don't allow it for web pages, so there use Share, Add to Home Screen.
- **Gore:** off by default, with a switch in the menu. Each player picks their own. Every weapon wounds and kills in its own way.
- **Weapons:** you start with the cod gun. Find the others on the map, marked by tall glowing cod; they come back after 20 seconds. The Railcod, which hums for 0.75 s, then kills instantly through everyone in line and spikes them to the wall behind (right-click, or the purple button on a phone, for a 2.2 s charge that goes through walls, hills and the ground, and shows who is behind them while it builds); the rocket cod can also launch you upwards. Three shots per pickup.
- **Cod shield:** a pickup. Three small cod circle you and take a hit each. A Railcod goes straight through.
- **Slap:** a wet fish. Three damage from the front, fatal from behind.
- **Slide:** faster and lower than swimming. It keeps going downhill, and jumping out of one keeps your speed.
- **Killstreaks:** from three in one life, an announcer tells everyone, and your weapons are topped up.
- **Match settings:** goal, time limit, number of cod, weapons, ammo (including a bottomless clip), grenades, pickups, speed, gravity, sliding, damage, respawn and streaks, with four presets. Saved on the device; online, the host's apply.
- **Modes:** every cod for itself, teams, or Capture the cod: grab the other team's giant cod and bring it to your base.
- **Destruction:** rockets and grenades knock holes in walls and blast bowls in the ground, which cook to white fish. Can be turned off.
- **Rankings:** Elo ratings from online matches. With the server they belong to your account. Without it, each device keeps them under a random number of its own and swaps them with everyone you play.
- **Thirteen arenas:** The Flats, The Trawler (long lanes and climbable cargo), The Reef (a forest of pillars) The Cannery (a tower with steps), and two with hills: The Dunes and The Seamount. Four more with terrain: The Trenches, The Terraces, The Highlands and The Caldera. Three are big: The Harbour, The Trench (a canyon) and Atlantis (a temple to climb). Pick one in the menu; online, the host picks.
- **Grenades:** a very round cod, two per life. The green button, or G or right-click on a computer. They hurt you too.
- Anti-aircraft guns fight bombers overhead. It's only scenery.
- Golden cod restore your health and grenades. The gun reloads itself after 12 cod.

## Play with friends

One player taps **Play with friends**, then **Host a new match**, and shares the code or link. Up to eight people can play, bots can fill the empty places, and friends can join after the start.

With the server in `server/` set up, matches run there: up to twelve people, nobody has to keep the page open for the others, and any network works. See [server/README.md](server/README.md). The rest of this section is about playing without it, which is also what happens if it doesn't answer.

- The host's device runs the match, so the host must keep the page open. If the host leaves, the match ends.
- Devices connect directly with WebRTC. PeerJS's free public server introduces them. No accounts.
- Some pairs of networks refuse direct connections and need a relay. Cod uses Metered's free shared Open Relay, which may be busy or down. For a dependable one, make a free account at metered.ca and set `OWN_RELAY` in `net.js`. **Check my connection** shows what works from a device.
- It is built for friends, not strangers: guests' positions are trusted, and connected devices can see each other's network addresses.

## Run it

`npm run dev`, then open http://localhost:5176. There is nothing to install. `npm test` checks the rules and plays whole matches between bots.

Pushes to `main` publish it through `.github/workflows/kubb-pages.yml`.
