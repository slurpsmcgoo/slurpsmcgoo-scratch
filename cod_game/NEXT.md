# What the owner has asked for next

In this order unless they say otherwise, each in a pull request of its own. Take an entry out when it is merged. Under "Asked for" is what they want; under "Notes" are ideas for how, which nobody has agreed to.

## 1. The Roe-d

**Asked for:** a kind of zombies where everybody clears an area of its wave and moves along a road to the next, with a new wave.
- The road goes smoothly from one kind of country to another: flat, hilly, and perhaps up a big mountain.
- You can go back up to one area, so that it doesn't feel too small and straight.
- To go on you set a charge, and it clears the road. This charge, and those in Cod Team Six, go off some time after they are set.
- Better and better guns are unlocked along the way, both Codern and normal ones.
- There is a tackle box to open, to change your loadout before the next wave, which comes when the charge blows.

**Notes:**
- An arena is a square with `height(x, z)`. A road that winds up through one big arena, with four or five areas and a blocked pass between each, needs no new kind of map. Check how large one can be before phones and bots' way-finding suffer.
- `zombies.js` and `runWaves` have the waves and breeds, `uneven.js` shows how to hand out either kind of gun, and `g.ops` in `six.js` has the charge (`t.work`). Six's goes off the moment it is set: give both one timer, with a light and a sound that hurry.
- Zombies should climb out near the area people are in. Close the pass two areas back.
- To decide: what happens to those who are down when the road opens (back with the next wave, as in zombies?), and whether there is an end at the top, with Codthulhu, or it goes on for ever.

## 2. Flash Freezer

**Asked for:** a gun like the microwave that freezes a cod solid for a couple of seconds, until it thaws.
- Frozen, any damage shatters it. Frozen in the air, it shatters when it lands.
- "Ice Sculptor" is announced when you freeze a cod and then chainsaw it.

**Notes:** `zap` and `e.heat` are the pattern, with cold as its opposite. A new weapon goes at the end of `WEAPONS`, after 17, and of the list in `rules.js`; it needs words in `verbs.js`, a way to go in `gore.js` (ice, not blood), and its place in `npm run ranges`. Two seconds of not being able to do anything is a long time in a fight: give it a cooldown, or a moment after thawing in which you can't be frozen again. Decide whether it freezes zombies and Codthulhu, and the minimum: a microwave might thaw.

## 3. Fire that spreads

**Asked for:** wooden buildings catch fire from Codotovs and white phosphocod. It spreads slowly through the building, makes it smoky, and leaves it black when it has gone out.
- Whether it spreads from one part to the next is a matter of chance, so that no two fires go the same way.

**Notes:** Few buildings say what they are made of: `bark` and `leaf` are trees. Mark wooden boxes first. Fire has to be the same for everybody online, so let the host throw the dice and say which box catches and when, and have the rest follow from the clock, as with `g.falls`. `g.clouds` has the smoke, and bots already can't see through it. Burning bricks away can go through `dig.js`, so that floors come down as they do now. Limit how much burns at once, for phones.

## 4. Split screen on a PC

**Asked for:** up to four players on one PC, one with mouse and keyboard and the rest with Xbox controllers, wired or not. Four views in a grid on one monitor, or two on each of two.

**Notes:** Likely feasible, and not tried. `main.js` takes for granted that there is one player in more than a hundred places (`self()`), so drawing four views from it means rewriting it. Cheaper: four copies of the game in frames on one page, the first a `Host` and the others `Guest`s, with messages passed between the frames in place of the network. The page reads every controller and hands each to its frame, so it doesn't matter which one has the focus. Two monitors: one window stretched over both, or two windows with the first passing the controllers on.
Try first, with two frames: how fast it runs with four pictures at once, that the mouse stays locked to one frame while controllers work in the others, and sound (one of them, or all four quieter). Windows gives a browser at most four Xbox controllers.

## 5. Better bots

See `BOTS.md`: vehicles, training on every mode with settings by chance, and a small neural network that is told the settings.
