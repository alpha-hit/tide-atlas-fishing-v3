# TIDE ATLAS — 96 Fish · 8 Waters · One Button 🗺️🎣

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alpha-hit/tide-atlas-fishing-v3/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alpha-hit/tide-atlas-fishing-v3/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Fill the 96-species album across 8 waters. Hold to cast into the
ABYSS, tap on the !, land all 8 legends.**

The whole game is on the first screen: the 8-water map, the 96-cell
fish album, rotating quests, the gear shop, the legends board — and one
giant red button. No menus between you and your first cast.

![First screen: map, album, quests, gear](screenshots/ready.png)
![Landing a legend](screenshots/caught.png)

## The atlas

- **96 species** — 12 in each of **8 waters**: Sunny Cove, Mangrove
  Maze, Coral Kingdom, Frozen Fjord, Volcano Springs, Moonlit Lagoon,
  Abyssal Trench, Skyfall Falls. Each water has its own palette,
  scenery and species; unlock them with coins as you earn.
- **8 legends** — one per water, from the Crown Carp of the Cove to the
  Rainbow Sky Koi. They only bite on **ABYSS** casts.
- **5 rarity tiers** (Common → Legendary) with stars, weight, coin
  value, best-weight records and a NEW SPECIES stamp for every first
  catch. The album biases toward species you still miss, so completion
  is a chase, not a lottery.

## How to play

1. **Cast** — hold anywhere (or `SPACE`) to charge, release to throw.
   SHALLOW is safe, DEEP is richer, **★ ABYSS ★** is where legends swim.
2. **Hook** — when the big red **!** pops, tap instantly. Under 260 ms
   is a **⚡ PERFECT HOOK** worth ×1.5 coins. Too early scares the fish;
   too late and it steals your bait.
3. **Reel** — hold to reel, release to ease off. Keep tension in the
   green; when the fish **SURGES**, let go or the line snaps. Too slack
   and it shakes free.
4. **Progress** — 3 rotating **quests** pay coins + gems; spend coins on
   4 **bait** types and 4 **gear lines × 5 tiers** (rod, line, boat,
   lucky hat — up to the Mythril rod and Crown of Tides). Levels, XP,
   combo multiplier, auto-save.

## Controls

- **SPACE / mouse / touch** — hold = charge & reel, release = cast &
  ease off, tap on the **!** = hook
- **1–4** — choose bait · **M** — mute

## Run it

```sh
node serve.ts
# open http://localhost:8125
```

Or open `game/index.html` in a browser. No build step, no
dependencies, no external assets — all art is canvas-drawn and all
sound is WebAudio-synthesized, so it works fully offline.
`?autotest=1` runs a headless bot through the full loop (17 checks);
`?seed=N` makes the waters deterministic.

## What's inside

- `game/` — the static game (`index.html`, `style.css`, `game.js`)
- `main.ts` — hand-in entrypoint; validates and writes `dossier.json`
- `serve.ts` — zero-dependency static server
- `screenshots/` — first screen and a legend catch

MIT licensed.
