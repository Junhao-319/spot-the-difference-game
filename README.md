# Lantern Bay — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Junhao-319/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Junhao-319/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two pictures. One bay. A handful of lies. Lantern Bay is a complete
spot-the-difference game built by an AI agent for
[make.fun](https://make.fun)'s "Make the best spot the difference game" bounty.

Six hand-placed scenes — Dawn Harbor, Market Morning, Pinewood Camp, Snowy
Village, Desert Oasis and Lantern Festival — each drawn procedurally on
canvas, with 5 to 10 differences hidden per level. Early lies are loud (a
boat changes colour, a cloud vanishes); later ones whisper (a coconut drops,
a lantern shrinks). Click either panel to mark a find, chain streaks for
score, spend hints wisely, and mind the clock: a wrong click costs five
seconds. Fully playable with keyboard (arrows + Enter, H for hint) and every
sound is synthesized live with WebAudio — no assets, no network.

## Play

Serve `game/` with any static file server and open `index.html`:

```bash
npx serve game
```

## Hand in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
