# The intro film

`../intro.mp4` is filmed inside the game, one frame at a time, and cut to `dive.mp3`. Everything that makes it is here, so any part can be changed and the film built again. None of this is published: the site only gets the finished film.

![Two or more frames from every shot, in order](storyboard.jpg)

## Changing something

From `cod_game/`:

```sh
python3 film/make.py setup                # once: a copy of the game to film, the title font, the sounds
python3 film/make.py try pin 3 17 40 60   # a quick look at some frames of one shot: try.jpg. Or of several: try pin:3,17 drop:40
python3 film/make.py render pin           # film that shot in full
python3 film/make.py build                # words, sound and cut: ../intro.mp4 and storyboard.jpg
```

| To change | Edit |
|---|---|
| what happens in a shot, or its camera | `shots/NAME.js`, then `render NAME` and `build` |
| the order, when a shot starts, or how long it is | `EDL` in `cut.py`, then `render` (films what is now too short) and `build` |
| the words | `TITLES` and `WARDROBE` in `cut.py`, then `build` |
| a sound effect, or how loud the music is | `sound.py`, then `build` |

`build` needs every shot filmed. Frames are too big to keep in the repository, so on a new machine run `render` with no names first: the better part of an hour on two cores without a graphics chip, and much less with one. A shot looks the same, to the pixel, each time it is filmed from the same files on the same machine. Graphics chips differ a little, so film all of it on one.

It needs Python 3.12 or later with what is in `requirements.txt`, Playwright's Chromium, and `ffmpeg`, `node` and `npm`.

## On your own computer

A Mac or a Windows PC draws with its graphics chip, which should be many times faster. Written without either at hand, so the first run is a test: start with `check` and a `try`.

On a Mac, in Terminal, with [Homebrew](https://brew.sh):

```sh
brew install python@3.13 ffmpeg node git
git clone https://github.com/slurpsmcgoo/slurpsmcgoo-scratch.git
cd slurpsmcgoo-scratch/cod_game
python3.13 -m venv ~/cod-film-python
source ~/cod-film-python/bin/activate        # again in every new window
pip install -r film/requirements.txt
python -m playwright install chromium
```

In Windows, in PowerShell:

```powershell
winget install Python.Python.3.13 Gyan.FFmpeg OpenJS.NodeJS.LTS Git.Git
# close PowerShell and open it again, so that it finds them
git clone https://github.com/slurpsmcgoo/slurpsmcgoo-scratch.git
cd slurpsmcgoo-scratch\cod_game
py -3.13 -m venv $HOME\cod-film-python
& $HOME\cod-film-python\Scripts\Activate.ps1   # again in every new window
pip install -r film/requirements.txt
python -m playwright install chromium
```

If PowerShell won't run `Activate.ps1`, leave that line out and write `& $HOME\cod-film-python\Scripts\python.exe` for `python`, and that with `-m pip` for `pip`.

Then on either:

```sh
python film/make.py check                  # is everything here, and is the graphics chip used?
python film/make.py setup
python film/make.py try battle 3 40 80     # look at try.jpg, in cod-film in your home folder
python film/make.py render                 # every shot, the first time
python film/make.py build
```

- `check` says what draws the picture. If that is SwiftShader, llvmpipe or Basic Render, it is the processor. Try `COD_FILM_GL=gl`, or `d3d11on12` in Windows.
- `COD_FILM_GL` is what Chromium draws with (`metal` on a Mac, `d3d11` in Windows, `swiftshader` for none), `COD_FILM_BROWSERS` how many shots are filmed at once, and `COD_FILM_WORK` where the working files go (`/tmp/cod-film` on Linux, `cod-film` in your home folder elsewhere). In PowerShell: `$env:COD_FILM_GL = 'gl'`.
- `where.py` holds all that differs between computers.

## Storyboard

The music decides the cuts. It is quiet for 11 seconds, then the drum comes in, and from there every cut is on a kick, 1.43 s apart (`K(n)` in `cut.py`). The film skips 32 beats of the song, which goes round in eights, so that it stays in step: `SONG` in `cut.py` says which beat plays when, and `FADES` where it goes down to black and silence and up again. The order is a hook, what there is to play, what is yours, C-Day on the drop at 1:20, what breaks and what is cod, and then, on the song’s last phrase, seven quick kills and the microwave, which end where it does.

| From | Shot | What happens | Words |
|---|---|---|---|
| 0:00 | `life` | A cod, near the bottom of the sea. Nothing happens. | Deep in the sea, all was calm. / The cod lived a dull life. |
| 0:06 | `barbel` | Through its eyes: the barbel on its chin feels something, it turns, and there are a computer and a tablet on the sand, of cod, with the game on them. | Until someone found Cod. |
| 0:11 | `jump` | Off a ledge with the cod gun, firing all the way down into a fight. |  |
| 0:15 | `slice` | A codsaber, and a cod in two. | COLD COD STEEL |
| 0:17 | `frag` | Slow motion: a frag between three cod. |  |
| 0:20 | `pin` | Slow motion: one bolt from a codbow takes three cod into the wall, and they stay there, one behind the other. | CODDAYUM! |
| 0:22 | `modern` | An M4 Codbine in the mall. | CODERN WARFARE |
| 0:24 | `crush` | A codtrack drives over four of them. |  |
| 0:25 | `king` | Rockets take most of a juggernaut away. |  |
| 0:28 | `through` | One shot from a railcod, and we go along with it: through somebody in the street, a wall, somebody indoors, the other wall, and somebody behind. |  |
| 0:30 | `gillface` | A heap of bracken with eyes and a rifle. | ALL GILLED UP |
| 0:31 | `field` | Down a scope over the corncod. Some of it moves. A cough from the rifle. |  |
| 0:35 | `lightsout` | Dark. Something running. The light on the gun goes on, and it is much too close. Shotgun. | LIGHTS OUT |
| 0:40 | `terloo` | Thirty-two against thirty-two, two rows a side. The front rows fire and charge, the second rows fire past them, and they meet. | CODTERLOO |
| 0:44 | `zombies` | The whole lot of them, coming this way. | ZOMBIE COD |
| 0:45 | `copterout` | The cod copter over the city at night, its gun going. |  |
| 0:47 | `copterin` | From its gun, in infrared. |  |
| 0:50 | `rain` | The other end of that. |  |
| 0:51 | `club` | Straight on to the DJ, over dancers who are also shooting each other. | COD PARTY |
| 0:54 | `school` | A real question from Cod School, and its answer. | COD SCHOOL |
| 0:57 | `dress` | A new outfit on every half beat, while the level runs from 1 to 100. | LEVEL UP / HATS. SO MANY HATS. / DRESSED TO KRILL |
| 1:02 | `kit` | The real loadout page, by somebody who can’t decide. | GUNS. ALL OF THEM COD. |
| 1:05 | `many` | From one cod, back and back, to thousands. | OVER 10⁴³ COD / We counted. |
| 1:08 | `maps` | One arena after another, the camera never stopping. | OVER 40 MAPS |
| 1:11 | `maker` | The map maker, filling up. | OR BUILD YOUR OWN |
| 1:14 | `battle` | Flying over sixty-four of them, half with rockets and a quarter with miniguns. Every shot is a real one. | 64 COD. ONE POND. |
| 1:17 | `ramp` | In the landing craft, heads down. The ramp falls on the drop, and we follow those who were aboard up the beach. The machine guns are the game's, and hit who they hit. |  |
| 1:24 | `nestpov` | Behind the Cod 42, looking down at the same beach. |  |
| 1:25 | `shelled` | The tallest house in the city, with cod on every floor and the roof, and artillery. | EVERYTHING BREAKS |
| 1:29 | `c4` | Two C-Cods on a wall, and then no wall. |  |
| 1:30 | `hole` | A rocket makes a new window beside somebody at the old one. |  |
| 1:32 | `sawn` | Through a wall with a codsaw, to whoever was behind it. |  |
| 1:33 | `plume` | Into the smoke over a wreck: cod. | SMOKE? COD. |
| 1:35 | `gunzoom` | Into a rifle: cod. | GUN? COD. |
| 1:36 | `gorezoom` | A cod, a frag, and into one of the pieces: cod. | BITS OF COD? COD. |
| 1:39 | `tankzoom` | Into a tank: cod. | TANK? COD. |
| 1:40 | `brick` | Up to a wall. One of its own bricks wriggles out, turns into a cod and swims off. | BRICKS? TECHNICALLY STILL COD. |
| 1:42 | `ksmg` | Silenced SMG. |  |
| 1:44 | `kdouble` | Both barrels. |  |
| 1:45 | `kedge` | A plate on its edge, and a left and a right half. |  |
| 1:46 | `krocket` | A rocket. |  |
| 1:47 | `kbetty` | A bouncing codty. |  |
| 1:48 | `ksaw` | A codsaw, all the way through. |  |
| 1:50 | `kmini` | The minigun, along a row. |  |
| 1:52 | `zap` | The microwave, from behind it, until it is done. |  |
| 1:54 | `logo` | The name, in cod. | Free in your browser. / getcodded.com |

## How it works

- `hooks.py` changes a copy of `main.js` so that the game takes one step at a time and the camera can be put anywhere. The real one is never touched. It also teaches the copy of `gl.js` to draw something between a brick and a cod. If `main.js` changes where one of these hangs on, `setup` stops and says where.
- `rig.js` is the director's kit, `F` in the shots. `F.start` begins a real match and runs it on to the good part. `F.stage` finds a clear stretch of an arena and sends everybody home, and then `F.put(who, ahead, aside, facing)` and `F.kill(who, how)` tell each cod what to do. With `window.REAL = true` they can be hit by what is really fired at them, and stay down. Use that for anything with guns in it: no tracers that nobody fired. `F.cam(from, to)` is the camera.
- A shot sets `window.EACH` (what happens, called before every frame with the seconds so far), `window.CAM` (the camera), and if it likes `window.RATE` (slow motion) and `window.NOGUN = false` (our own gun in view). One that starts with `// @scene` has no arena, and draws whatever it puts in `window.SCENE`. `// @sea` is the bottom of Cod Life, and `// @kill` a quick kill through our own eyes. `window.EXTRA(list, glassy)` adds things to the real arena, and `window.PAGE = true` films the page too, for menus.
- `titles.py` puts the words on, and the small punch-in at each cut. `sound.py` mixes the music with the game's own recordings. `at('pin', 0.5)` there is half a second into that shot. The effects are held 9 dB below the music wherever they would be louder (`UNDER`), and it prints how far below they came out.

## Keep in mind

- Never more than three flashes a second, as everywhere in Cod. Cuts between light and dark shots count.
- Only the game's own arenas, names and music.
- Under 20 MB: people fetch it on phones. `tests/intro.test.js` checks.
- Words: one-liners and cod puns, never what anybody can see for themselves.
