# What the owner has asked for next

Split screen, then the bots, each in a pull request of its own. Take an entry out when it is merged. Under "Asked for" is what they want; under "Notes" are ideas for how, which nobody has agreed to.

## 1. Split screen on a PC

**Asked for:** up to four players on one PC, one with mouse and keyboard and the rest with Xbox controllers, wired or not. Each of the four copies can choose its own input device. Four views in a grid on one monitor, or two on each of two.

**Notes:** Likely feasible, and not tried. `main.js` takes for granted that there is one player in more than a hundred places (`self()`), so drawing four views from it means rewriting it. Cheaper: four copies of the game in frames on one page, the first a `Host` and the others `Guest`s, with messages passed between the frames in place of the network. The page reads every controller and hands each to its frame, so it doesn't matter which one has the focus. Two monitors: one window stretched over both, or two windows with the first passing the controllers on.
Try first, with two frames: how fast it runs with four pictures at once, that the mouse stays locked to one frame while controllers work in the others, and sound (one of them, or all four quieter). Windows gives a browser at most four Xbox controllers.

## 2. Better bots

See `BOTS.md`: vehicles, training on every mode with settings by chance, and a small neural network that is told the settings.
