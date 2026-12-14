# Tideledger — Dawn Catch
[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/fadil286/tideledger-dawn-catch/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/fadil286/tideledger-dawn-catch/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)


[![make.fun](https://img.shields.io/badge/make.fun-best--fishing--game-blue)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Repository: `fadil286/tideledger-dawn-catch` · Entry for the make.fun
[best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

One dawn-to-dusk day on a mountain lake, kept like a ledger. Aim with the
mouse, charge and release to cast into the rings, wait through the nibbles,
strike on the bite, then fight the fish on line tension: hold to reel, ease
off before the red snaps the line, and lean ◀ ▶ against its surges. Every
catch is counted in the catch ledger with its species, weight and coin value;
sell the day at the keeper's shop and spend it on bait and gear before the
ledger closes at 19:00.

## How to play

- **Mouse** aims; **hold Space / mouse** charges the cast, release to throw.
  The sweet spot on the power bar lands the bobber in the rings.
- **Wait** for the bobber: a nibble is a tease — strike only on the **!**
  with Space or a click.
- **Fight:** hold Space to reel while tension stays green, release in the
  red, and lean with **◀ ▶ / A D** against the fish's surges. Slack line
  lets the hook shake free; a snapped line loses the fish.
- **1–4** choose the spot (Reed Shallows, Sunken Logs, Deep Channel, Lily
  Cove), **B** changes bait, **L** opens the catch ledger, **S** the shop,
  **R** reels in early, **E** ends the day, **P** pauses, **M** mutes,
  **H** shows help, **N** starts a new dawn.

## What's in the lake

- 8 original species — Dawn Perch, Reed Dace, Amber Trout, Lily Carp,
  Channel Pike, Moon Catfish, Glass Eel and the legendary Sun Koi — each
  drawn with its own body plan, markings and fight.
- 4 spots with different depths and rarity, 4 baits, and rod / reel / line
  upgrades that change the cast, the reeling and the tension you can hold.
- A living day: dawn, morning rise, midday lull and golden hour change what
  bites; weather drifts between still dawn, breeze, soft rain and mist.
- A species collection ledger, a day-worth tally, and an end-of-day verdict.
- Procedural WebAudio sound (plops, splashes, reel clicks, a landing chord);
  no audio, image or font files — every scene is drawn in code.

## Run it

Static files, no build step, no network: serve `game/` with any static HTTP
server and open `game/index.html` in desktop Chrome. The hand-in program is
`main.ts` (Node 22): it copies `game/` and `screenshots/` to `/output`
(`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`. Screenshot scenes are the game's own
deterministic states at `game/index.html?shot=1` … `?shot=4` (cast, hooked
fight, counted catch with ledger, shop).

## Layout

- `game/src/config.js` — species, spots, baits, gear, weather, day clock
- `game/src/state.js` — day state and the four screenshot scenes
- `game/src/fish.js` — drawing each species so it looks like itself
- `game/src/render.js` — the layered dawn lake and ledger interface
- `game/src/main.js` — cast, bite, tension fight, shop and day loop
- `game/src/audio.js` — procedural sound, no files

MIT licensed; see `LICENSE`.
