# What the owner has asked for next

The Roe-d, split screen, then the bots, each in a pull request of its own. Take an entry out when it is merged. Under "Asked for" is what they want; under "Notes" are ideas for how, which nobody has agreed to.

## 1. The Roe-d

**Asked for:** a kind of zombies where everybody clears an area of its wave and moves along a road to the next, with a new wave.
- The road goes smoothly from one kind of country to another: flat, hilly, and perhaps up a big mountain.
- You can go back up to one area, so that it doesn't feel too small and straight.
- To go on you set a charge, and it clears the road. This charge, and those in Cod Team Six, go off some time after they are set.
- Better and better guns are unlocked along the way, both Codern and normal ones.
- There is a tackle box to open, to change your loadout before the next wave, which comes when the charge blows.

**Notes:**
- An arena is a square with `height(x, z)`. A road that winds up through one big arena, with four or five areas and a blocked pass between each, needs no new kind of map. Check how large one can be before phones and bots' way-finding suffer.
- `zombies.js` and `runWaves` have the waves and breeds, `uneven.js` shows how to hand out either kind of gun, and `g.ops` in `six.js` has the charge (`t.work`). Six's ticks for `FUSE` seconds (`t.fuse`, and `ticking` in `main.js`): use the same here.
- Zombies should climb out near the area people are in. Close the pass two areas back.
- To decide: what happens to those who are down when the road opens (back with the next wave, as in zombies?), and whether there is an end at the top, with Codthulhu, or it goes on for ever.

## 2. Split screen on a PC

**Asked for:** up to four players on one PC, one with mouse and keyboard and the rest with Xbox controllers, wired or not. Each of the four copies can choose its own input device. Four views in a grid on one monitor, or two on each of two.

**Notes:** Likely feasible, and not tried. `main.js` takes for granted that there is one player in more than a hundred places (`self()`), so drawing four views from it means rewriting it. Cheaper: four copies of the game in frames on one page, the first a `Host` and the others `Guest`s, with messages passed between the frames in place of the network. The page reads every controller and hands each to its frame, so it doesn't matter which one has the focus. Two monitors: one window stretched over both, or two windows with the first passing the controllers on.
Try first, with two frames: how fast it runs with four pictures at once, that the mouse stays locked to one frame while controllers work in the others, and sound (one of them, or all four quieter). Windows gives a browser at most four Xbox controllers.

## 3. Better bots

See `BOTS.md`: vehicles, training on every mode with settings by chance, and a small neural network that is told the settings.
