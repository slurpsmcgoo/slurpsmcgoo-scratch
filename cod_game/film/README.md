# The intro film

`../intro.mp4` is filmed inside the game, one frame at a time, and cut to `dive.mp3`. Everything that makes it is here, so any part can be changed and the film built again. None of this is published: the site only gets the finished film.

![Two or more frames from every shot, in order](storyboard.jpg)

## Changing something

From `cod_game/`:

```sh
python3 film/make.py setup                # once: a copy of the game to film, the title font, the sounds
python3 film/make.py try pin 3 17 40 60   # a quick look at some frames of one shot: try.jpg
python3 film/make.py render pin           # film that shot in full
python3 film/make.py build                # words, sound and cut: ../intro.mp4 and storyboard.jpg
```

| To change | Edit |
|---|---|
| what happens in a shot, or its camera | `shots/NAME.js`, then `render NAME` and `build` |
| the order, when a shot starts, or how long it is | `EDL` in `cut.py`, then `render` (films what is now too short) and `build` |
| the words | `TITLES` and `WARDROBE` in `cut.py`, then `build` |
| a sound effect, or how loud the music is | `sound.py`, then `build` |

`build` needs every shot filmed. Frames are too big to keep in the repository, so on a new machine run `render` with no names first: about 20 to 40 minutes on two cores without a graphics chip. A shot looks the same, to the pixel, each time it is filmed from the same files.

It needs Python with `playwright` (and its Chromium), `pillow`, `numpy` and `fonttools[woff]`, and `ffmpeg`, `node` and `npm`. Working files go in `$COD_FILM_WORK`, or `/tmp/cod-film`.

## Storyboard

The music decides the cuts. It is quiet for 11 seconds, then the drum comes in, and from there every cut is on a kick, 1.43 s apart (`K(n)` in `cut.py`). It goes quiet again at 53.6 s, where the logo is.

| From | Shot | What happens | Words |
|---|---|---|---|
| 0:00 | `deep` | A cod bobs up the wrong way round, comes to stare into the lens and burps a bubble. Five friends in hats turn up. They look at each other. Every eye goes wide, and they bolt. | Deep in the sea, all was calm. / The cod were at peace. / Then somebody found a gun. |
| 0:08 | `ramp` | In the back of a landing craft, heads down. The ramp falls on the first beat, and we follow the charge up the beach as it is shot to pieces. | C-DAY |
| 0:14 | `nestpov` | Behind the Cod 42, looking down at the same beach. | |
| 0:16 | `drop` | Parachutes. | THE NIGHT DROP |
| 0:17 | `modern` | An M4 Codbine in the mall. | CODERN WARFARE |
| 0:19 | `gillface` | A heap of bracken with eyes and a rifle. | ALL GILLED UP |
| 0:20 | `scope` | Through a scope, a striped cod in a top hat. Then, two halves of one. | |
| 0:21 | `lightsout` | A flashlight finds a party hat in the dark. Shotgun. | LIGHTS OUT |
| 0:23 | `pin` | Slow motion: a railcod carries a cod in a sombrero into the wall, and it stays there. | CODDAYUM! |
| 0:26 | `slice` | A codsaber, and a cod in two. | COLD COD STEEL |
| 0:27 | `crush` | A codtrack drives over four of them. | FLATFISH |
| 0:29 | `collapse` | A tower block comes down. | EVERYTHING BREAKS |
| 0:31 | `dress` | A new outfit on every half beat, while the level runs from 1 to 100. | LEVEL UP / HATS. SO MANY HATS. / DRESSED TO KRILL |
| 0:37 | `many` | From one cod, back and back, to thousands. | OVER 10⁴⁸ COD / We counted. |
| 0:40 | `king` | A juggernaut takes five railcods, and keeps the holes. | |
| 0:41 | `zombies` | The whole lot of them, coming this way. | ZOMBIE COD |
| 0:43 | `terloo` | A volley, in hats. | CODTERLOO |
| 0:44 | `rally` | Two codvees, bumper to bumper. | CODMARSH RALLY |
| 0:46 | `salvo` | Artillery lands in the middle of a fight. | DUCK. WELL, COD. |
| 0:49 | `frag` | Slow motion: a frag between three cod. | |
| 0:51 | `club`, `copter`, `zap` | Half a beat each: the DJ, the cod copter, and somebody done to a turn. | COD PARTY / DING! |
| 0:54 | `logo` | The name, in cod. | Get codded. / Free. In your browser. Slightly slimy. |

## How it works

- `hooks.py` changes a copy of `main.js` so that the game takes one step at a time and the camera can be put anywhere. The real one is never touched. If `main.js` changes where one of these hangs on, `setup` stops and says where.
- `rig.js` is the director's kit, `F` in the shots. `F.start` begins a real match and runs it on to the good part. `F.stage` finds a clear stretch of an arena and sends everybody home, and then `F.put(who, ahead, aside, facing)` and `F.kill(who, how)` tell each cod what to do. `F.cam(from, to)` is the camera.
- A shot sets `window.EACH` (what happens, called before every frame with the seconds so far), `window.CAM` (the camera), and if it likes `window.RATE` (slow motion) and `window.NOGUN = false` (our own gun in view). One that starts with `// @scene` has no arena, and draws whatever it puts in `window.SCENE`.
- `titles.py` puts the words on, and the small punch-in at each cut. `sound.py` mixes the music with the game's own recordings. `at('pin', 0.5)` there is half a second into that shot.

## Keep in mind

- Never more than three flashes a second, as everywhere in Cod. Cuts between light and dark shots count.
- Only the game's own arenas, names and music.
- About 12 MB at most: people fetch it on phones the first time they come. `tests/intro.test.js` checks.
- Words: one-liners and cod puns, never what anybody can see for themselves.
