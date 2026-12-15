# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/linshaoo/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/linshaoo/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game of three hand-drawn night
scenes: a lantern festival street, a harbour at dawn, and a moonlit tea
garden. Each scene is shown twice, side by side, with exactly seven things
changed in the twin. Find them all.

![Lantern Night Market, three differences found](screenshots/1-market.jpg)

## How to play

- **Click** a difference in either picture — found spots are ringed in gold
  on both pictures, and the counter shows how many are left.
- Wrong clicks cost 25 points and break your combo; finding differences in
  a row builds a combo bonus. Faster finishes and unused hints add more.
- **Hint (H)** pulses a ring around a hiding difference (−40, three per scene).
- Keyboard: **arrows / WASD** move the ring, **Enter** marks, **Tab**
  switches picture, **1/2/3** change scene, **R** restarts, **M** mutes.
- Clear all three scenes for a total score. Sounds are synthesized live;
  every pixel is drawn in code — no images, fonts or network requests.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Requires Node.js 22.18 or later (only for the local server and the entry
program; the game itself is plain static files under `game/` and plays
offline in a desktop browser).

Screenshot scenes: `?shot=market|harbor|garden|win&found=N`.

## Layout

- `game/` — the game: `index.html` plus ES modules under `game/src/`
  (`scenes` draws the three pictures and their seven changes each,
  `main` is the game loop and UI, `audio` synthesizes the sounds)
- `screenshots/` — four real renders of the game (first by name is the cover)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `LICENSE` — MIT

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
