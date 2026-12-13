# Lantern Tide

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Alim-14-code/best-fishing-game-20261213-1200-r1/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Alim-14-code/best-fishing-game-20261213-1200-r1/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A dusk-pier fishing game in the browser: cast from a lantern-lit wooden pier into a
living harbour, watch the underwater cutaway, hook on the bite, and fight each fish
home against line tension before the tide turns.

## How to play

- **Hold SPACE / mouse** to charge the cast, release to throw. Further casts reach deeper fish.
- **Press SPACE / click** the instant the bobber dips — miss the window and the bait is gone.
- **Hold to reel.** Tension climbs while you reel and while the fish surges; ease off in
  the red or the line snaps. Leave it slack too long and the fish shakes free.
- **← / → (or A/D)** lean against the fish's pull to bleed tension.
- **L** catch log · **B** harbour shop · **1–4** buy upgrades · **M** mute.

## What's in the harbour

- 10 original species from Ember Minnow to the Legendary Aurora Leviathan, each with its
  own art, weight range, value, strength, depth and favourite hours.
- A full day cycle (06:00–22:00) with dawn, noon, golden dusk and night palettes, a
  lighthouse beam, weather that changes the bite, and a daily quest worth 50 coins.
- Catch log with species, rarity, weight, time and sale value, plus a running
  "today's haul" total; a harbour shop with four upgrade tracks (rod, line, glow bait,
  lantern) bought with the day's earnings.
- Procedural WebAudio — cast whoosh, splash, bite plip, reel clicks, catch jingle.
  No audio files, no network requests, no libraries: static files under `game/`.

## Run it

```
node serve.ts        # then open http://localhost:8080
node main.ts         # hand in: copies game/ + screenshots/ and writes dossier.json
```

Screenshots are deterministic: `?shot=cover|fight|catch|shop&seed=1` (see `shots.json`).
