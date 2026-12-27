# Carol Hop

A one-button rhythm platformer for phones. Tap as your traveller reaches each light, in time with the tune, to hop the spikes. No light means stay down: something is overhead. In the Mountain King level, jump the archer's low arrows, stay under the high ones, then land on his head. Hold to keep hopping. On a keyboard, use Space.

Play: https://slurpsmcgoo.github.io/slurpsmcgoo-scratch/carol_hop/

If your taps read as early or late when they feel right, use **Match my phone's sound delay** in the menu. Redo it when you switch to or from Bluetooth.

## Music

The tunes are public domain and synthesised live in the browser, so there are no recordings to license.

- *Jingle Bells*, James Lord Pierpont, 1857
- *Deck the Halls*, traditional Welsh melody, 1700s
- *God Rest Ye Merry, Gentlemen*, traditional English, 1700s
- *In the Hall of the Mountain King*, Edvard Grieg, 1875. Extra hard: it speeds up from 100 to 196 beats per minute while green hills turn into a volcano.
- *Dies Irae*, Gregorian chant, 1200s

### How Dies Irae works

You fly a rocket whose thrust never changes, so lighter gravity means longer, higher hops. Each part of the music drives something:

- **Rhythm sets gravity.** Half gravity gives two-beat hops to long notes, double gravity gives half-beat hops to hammered ones. Every landing is still on the beat.
- **Pitch sets altitude.** The tune is drawn as a constellation. Comets fly low on low notes (jump) and high on high notes (stay down).
- **Loudness feeds the star**, which swells and reddens as the choir grows.

## Run it

`npm run dev`, then open http://localhost:5175. There is nothing to install. `npm test` checks that every level can be won.

Pushes to `main` publish it with Kubb through `.github/workflows/kubb-pages.yml`.
