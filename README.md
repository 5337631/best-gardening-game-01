# Sunpatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/5337631/best-gardening-game-01/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/5337631/best-gardening-game-01/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cosy little gardening game: plant tomatoes, carrots, pumpkins and
sunflowers in twelve beds, keep them watered, chase off the aphids, and
sell the harvest. Seasons turn every five days — tomatoes love the summer
sun, pumpkins pay best in autumn, and only hardy carrots grow through the
winter frost. Reach 150 coins to throw the Harvest Festival.

An original 2D canvas game: procedural art, synthesized WebAudio sound,
no libraries, no network requests, no downloaded assets.

## How to play

- **Click a seed packet**, then a bed — plant
- **W** — watering can · **H** — harvest basket · **1–4** — pick a seed
- **B** — buy one seed of the selected crop · **Space** — end the day
- **P / Esc** — pause · **M** — mute

Watered beds grow overnight; dry beds crawl. Rain waters everything for
free. Aphids slow a bed down — click them to squash them. Ripe crops sell
from the harvest basket; a full year of gardening pays a festival bonus.

## How to run it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

Or: `python3 -m http.server --directory game 8080`.

## Files

- `game/index.html` — the page; `game/src/` — one module per job
  (`config`, `random`, `input`, `world`, `sound`, `render`, `shots`, `main`)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`)
- `screenshots/` — four staged renders of the game's own code
  (`?shot=sprout|growth|harvest|seasons`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=jp8xc64w&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
