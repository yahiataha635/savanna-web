# SAVANNA WEB

A card game about the savanna food web. Play against the bot, or two players on one device.

## How to play

- Each player holds 4 cards, and both share one deck.
- Every round has four phases: **Grow** → **Weather** → **Cascade** → **Draw**.
- Five rows: Producers → Primary Consumers → Secondary Consumers → Apex Predators → Scavengers & Decomposers.
- In Grow each player plays two cards: a producer goes anywhere, any other creature only if its food is already on the board below it.
- In Cascade, any creature with no food dies, and the death climbs upward through the chain.
- Six rounds. Score = points of the creatures still standing + 5 for a full chain + 2 for a recycler.
- Whoever built a **web**, not a single chain, is the one still standing.

## Running it

The site is fully static: open `index.html` in a browser, or serve it locally:

```bash
python3 -m http.server 8080
```

## Files

- `index.html` — the page
- `css/style.css` — styling
- `js/data.js` — creatures, event cards, deck recipe
- `js/game.js` — round engine, bot AI, cascade, scoring
- `js/ui.js` — rendering and overlays
- `img/` — creature photos (see `CREDITS.md`)

## License

MIT — see `LICENSE`.
