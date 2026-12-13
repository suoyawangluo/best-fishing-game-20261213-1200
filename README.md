# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/suoyawangluo/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/suoyawangluo/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Lantern Cove** — a fishing day from dawn to lantern-light. Charge a cast and choose your water (near pier, mid-water, deep channel), read the bobber through lying nibbles, strike on the plunge, then fight the fish: hold to reel, ease off through telegraphed surges, and keep line tension in the green or the line snaps / the hook shakes free. Three spots, five times of day, four baits and nine species (Sun Perch to the legendary Lantern Eel and Old Lanternback) all change who is awake. Every catch is counted in the creel with the day's worth; sell up in the outfitter and upgrade rod, line and lantern, or check the day ledger against the goal: a 150-coin day and a Moon Carp.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/index.html` plus its ES modules, canvas-drawn art and synthesized WebAudio sound.

## Controls

- **Hold SPACE / mouse** — charge the cast, release to throw; hold again to reel
- **SPACE / click** — strike when the bobber plunges and the `!` appears
- **1 / 2 / 3** — Old Pier / Reed Bank / Deep Channel
- **Q / E** — change bait · **T** — wait for a later hour
- **B** — outfitter (sell creel, buy gear and bait) · **L** — day ledger

## Layout

- `game/src/species.js` — fish, baits, spots, gear, and who bites what, where, when
- `game/src/world.js` — casting, the wait, the bite, the fight, the creel and the shop
- `game/src/render.js` — sky, hills, lighthouse, water, pier, angler, bending rod
- `game/src/fish-art.js` — a portrait per species: stripes, spots, scales, lanterns
- `game/src/panels.js` — HUD, creel, tension meter, catch card, shop, ledger
- `game/src/audio.js` — synthesized water, plops, surges and catch jingles
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
