# Carol Hop

A one-button rhythm platformer for phones. Tap as your traveller reaches each light, in time with the tune, to hop the spikes. No light means stay down: something is overhead. In the Mountain King level, jump the archer's low arrows, stay under the high ones, then land on his head. Hold to keep hopping. On a keyboard, use Space.

Play: https://slurpsmcgoo.github.io/slurpsmcgoo-scratch/carol_hop/

If your taps read as early or late when they feel right, use **Match my phone's sound delay** in the menu. Redo it when you switch to or from Bluetooth.

Turn on **Watch the bot play** in the menu, then pick a level, to see it played perfectly. The bot's runs don't count towards your scores.

## Music

The tunes are public domain and synthesised live in the browser, so there are no recordings to license.

- *Jingle Bells*, James Lord Pierpont, 1857
- *Deck the Halls*, traditional Welsh melody, 1700s
- *God Rest Ye Merry, Gentlemen*, traditional English, 1700s
- *In the Hall of the Mountain King*, Edvard Grieg, 1875. Extra hard: it speeds up from 100 to 196 beats per minute while green hills turn into a volcano.
- *Dies Irae* from the *Requiem*, Giuseppe Verdi, 1874: the opening 61 bars, then the opening again. Notes from the Choral Public Domain Library edition.

### How Dies Irae works

You fly a rocket whose thrust never changes, so lighter gravity means longer, higher hops. Each part of the music drives something:

- **Weight sets gravity.** Hammered chords get double gravity and half-beat hops, long held notes get half gravity and two-beat hops. Every landing is still on the beat.
- **Pitch sets altitude.** The leading line is drawn as a constellation, and comets slide down with it. A comet on a low note must be jumped; on a high note, stay down.
- **The bass drum** sends shockwaves through the ground between the chords. Jump them.
- **Loudness feeds the star**, which swells and reddens, and fades when the choir drops to a whisper.

Flags are checkpoints.

## Run it

`npm run dev`, then open http://localhost:5175. There is nothing to install. `npm test` checks that every level can be won.

Pushes to `main` publish it with Kubb through `.github/workflows/kubb-pages.yml`.
