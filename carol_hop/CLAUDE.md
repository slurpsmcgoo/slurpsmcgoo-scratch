# carol_hop

Plain ES modules, no build step and no dependencies.

- `songs.js`: tunes, chords and levels as text. The level key is at the top of the file.
- `core.js`: level layout and physics. Pure: no DOM or audio. Units are beats and blocks.
- `tempo.js`: beats to seconds and back, for songs that speed up (`endBpm`).
- `sprites.js`: the player, the archer, arrows and beams.
- `verdi.js`: generated note data for Dies Irae. Don't edit it by hand.
- `space.js`: everything drawn in the Dies Irae level.
- `scenery.js`: colours and backdrop for `journey` songs.
- `audio.js`: synthesiser and scheduler. The audio clock is the master clock.
- `main.js`: loop, input, menus, drawing.
- `tests/`: a bot plays every level on the beat and up to 0.1 beats early or late.

Rules:

- Run `npm test` after any change to `songs.js` or `core.js`.
- Taps must fall on a melody note, and jumps last exactly one beat, so take-off and landing both hit the beat. Tests enforce the first.
- Gravity wells may only use hops of 1/2, 1 or 2 beats, and no hop may cross a well's border. Tests enforce this.
- Only add tunes that are in the public domain, and never add recordings.
- Keep file paths relative: the game is served from `/slurpsmcgoo-scratch/carol_hop/`.
- Import scripts as `'./name.js'` (lowercase). The deploy adds `?v=<commit>` to those addresses so phones don't mix old and new files.
- New top-level `.js` files deploy automatically. Other file types need adding to the copy step in `.github/workflows/kubb-pages.yml`.
