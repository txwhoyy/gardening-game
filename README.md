# 🌻 Sunny Acres — Gardening Game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/txwhoyy/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/txwhoyy/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game — plant seeds, water the soil, watch crops grow through the seasons, and harvest for coins. Entry for the [best-gardening-game-20261201-2200 bounty on make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200).

Play it free on make.fun — [join with my referral code `g586rfkm`](https://make.fun/r/g586rfkm).

## How to play

Open `game/index.html` in a browser (or serve the `game/` folder with any static server). No network, no installs, no sound — just a garden.

1. **Plant** — pick a seed from the Seed Inventory (Carrot 2 days, Tomato 4 days, Pumpkin 6 days) and click an empty plot.
2. **Water** — grab the watering can (W) and click a plot. Watered soil stays wet into the next day; dry soil stalls growth.
3. **Grow** — press **End Day** (or Enter). Crops advance a growth stage overnight: seed → sprout → growing → mature → READY.
4. **Harvest** — grab the harvest basket (H) and click a READY crop to sell it for coins, then buy more seeds.

## Seasons matter

The calendar strip at the top shows all four seasons. Each season lasts 7 days, changes growth speed (Summer is fastest, Winter slowest), and names a **star crop that sells for double**: Spring Carrot, Summer Tomato, Autumn Pumpkin, Winter Carrot. Planting the right crop at the right time is the whole game — a pumpkin planted in late Autumn may never finish before Winter slows it down.

### A winning season plan

- **Spring:** carrots are cheap, fast (2 days) and doubled — plant a full bed, sell, and use the coins to stock up on tomato seeds.
- **Summer:** tomatoes grow ~25% faster and sell double. Keep every plot watered; a dry day in Summer is a wasted day.
- **Autumn:** switch to pumpkins (6 days, 30 coins, doubled) early in the season so they finish before Winter.
- **Winter:** growth halves. Plant carrots for quick doubled sales and save coins — Spring is coming.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| 1 / 2 / 3 | Select Carrot / Tomato / Pumpkin seed |
| W | Watering can |
| H | Harvest basket |
| Enter | End the day |

## Screenshots

The cover shows a mid-game Summer garden: beds with crops at every growth stage, the watering can in hand, seed and harvest inventories, and the season calendar. `?demo=mid`, `?demo=harvest` and `?demo=early` open deterministic demo states of the same game.

## Files

- `game/crops.js` — crop types, growth stages and seasons
- `game/garden.js` — beds grid, soil moisture and the day cycle
- `game/ui.js` — season calendar, inventories, toolbar and garden rendering
- `game/main.js` — game loop, input and the demo hook
- `main.ts` — builds the entry dossier from `game/` and `screenshots/`

Built as an original entry for make.fun by [@violett](https://make.fun/u/violett).
