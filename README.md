[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ignaciofranklyn966-ai/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ignaciofranklyn966-ai/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Velvet Key — A Nora Vane Mystery

A complete point-and-click detective adventure, built for the make.fun
"best point and click game" bounty. Greyharbor, 1952: industrialist Aldous
Crane vanished from his locked study, his will is missing, and his partner
Edwin Marsh stands to inherit everything. Private detective Nora Vane has
one night to find the truth.

## How to play

- **Click a glowing spot** — Nora walks over, then looks, takes, or talks.
- **Click an item** in your inventory to select it, then click a spot to use
  it there. Click a readable item (letter, note, will, locket) to re-read it.
- **Hint** always knows the next step. **H** = hint, **M** = mute, **Esc** =
  close a dialogue.
- There is no way to lose: wrong moves only earn a sharp reply from Nora.

## The four chained puzzles

1. **The Brass Key** — search the coat stand in the hallway.
2. **The Clock** — the burnt letter in the fireplace says 11:40 ("the clock
   keeps the truth"); set the grandfather clock to 11:40 to open its hidden
   drawer and find the combination note (1947).
3. **The Safe** — the brass key opens the study desk drawer (cellar key
   inside); the cellar key opens the hallway cellar door; the wall safe opens
   with 1947 and holds the last will and a silver locket.
4. **The Confrontation** — show the last will to Mrs. Bell, then use the
   hallway telephone to call the police.

## Play it

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game runs entirely
offline: all art is inline SVG drawn in code, all sound is synthesized with
WebAudio, no network requests, no external files.

## Build it (hand the entry in)

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with `buildDossier`
from `vendor/makefun-game.ts`. Run it twice: both runs write identical bytes.

## Layout

- `game/index.html` — the shell: stage, HUD, dialogue, inventory, modals,
  title and ending screens.
- `game/css/style.css` — layout, inventory, dialogue, tooltips, modals.
- `game/js/main.js` — bootstrap, title/ending wiring, `?shot=` states.
- `game/js/engine.js` — GameEngine: state, scenes, inventory, dialogue, hints.
- `game/js/story.js` — data only: scenes, hotspots, items, dialogue, puzzles.
- `game/js/art.js` — SVG builders per scene, characters, item icons.
- `game/js/audio.js` — WebAudio synth sound effects and rain ambience.
- `game/js/puzzles.js` — the clock modal and the safe modal.
- `vendor/makefun-game.ts` — the kit's vendored library, unchanged.
- `screenshots/` — four real renders of the game's own code.
