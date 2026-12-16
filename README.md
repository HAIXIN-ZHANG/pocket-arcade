# Pocket Arcade

**[Play Pocket Arcade](https://haixin-zhang.github.io/pocket-arcade/)**

Build words with a friend, race the clock to match cards, or solve a five-letter mystery. All three games run in your browser with touch and keyboard controls. No sign-in or game server is needed.

<p>
  <img src="docs/lobby.png" alt="Pocket Arcade game picker on desktop" width="96%">
</p>
<p>
  <img src="docs/jotto.png" alt="Jotto showing three guesses and their letter match counts" width="76%">
  <img src="docs/memory.png" alt="Memory on a phone with four pairs matched in level two" width="19%">
</p>

Built with React, TypeScript and Vite. The game assets and word lists load from the same origin.

## Run locally

Use Node 24 and pnpm 10.24.0. Install dependencies in this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. The entry points are the shelf, `#crossword`, `#memory` and `#jotto`. Browser Back and Forward between games and the shelf end the current round immediately. Use the in-game back arrow for an exit confirmation during play. Reloading starts fresh. Sound preferences, best Memory score and fewest successful Jotto guesses can persist in this browser. There is no saved round or telemetry.

## Play

- **Crossword** is a two-player word building game on one device. Place the next tile on an empty square. On touch, select a cell and confirm the preview. On desktop, click or use the arrow keys with Enter or Space. On phones the board opens zoomed in. Drag to pan or zoom out for a complete view. Player A starts. After seven placements the turn changes. The final two tiles go to A. Only the full contiguous run through the new tile in each direction counts. Valid words of at least two letters earn their length, with both directions scored independently. A zero-point move still consumes a tile. Highest score after 100 moves wins.
- **Memory** starts on an explicit button press. Tap or use arrows and Space. The first card stays open until you choose a different one. A mismatch locks the board for one second. Clear 2 × 2, 4 × 4 and 6 × 6 boards, with a fresh 60 seconds each and cumulative points. A pair earns the displayed remaining seconds multiplied by the level squared. Help and confirmation dialogs do not pause play.
- **Jotto** accepts five-letter English words from a separate local word list. Repeated letters are allowed. Type and press Enter. Each distinct shared letter counts once. Only exact spelling wins. Try as many times as needed or give up to reveal the answer. A local secret is hidden during normal play but can be inspected with developer tools.

## GitHub Pages

Every push to `main` runs `pnpm check`. Once lint, unit tests, type checking and the build pass, [GitHub Actions](https://github.com/HAIXIN-ZHANG/pocket-arcade/actions/workflows/pages.yml) publishes `dist/` to GitHub Pages. Each game has a direct link, so you can share [Crossword](https://haixin-zhang.github.io/pocket-arcade/#crossword), [Memory](https://haixin-zhang.github.io/pocket-arcade/#memory) or [Jotto](https://haixin-zhang.github.io/pocket-arcade/#jotto).

## Verify

```sh
pnpm check
pnpm test:e2e
```

The first command runs ESLint, Vitest, TypeScript and a production build. The second serves that build on loopback and runs both the gameplay and navigation checks in Chromium. Gameplay screenshots go to `output/playwright/`. On a new machine without a matching browser, Playwright provides `pnpm exec playwright install chromium`. See [verification and known limits](docs/REVIEW.md) for coverage and results.

## Migration and credits

Adapted from my earlier exercises.

The [notices](public/notices.txt) ship with the build and are linked from Credits. Crossword and Jotto load separate word lists built from [word-list 4.1.0](https://github.com/sindresorhus/word-list) (MIT), which credits [atebits/Words](https://github.com/atebits/Words) (CC0). Jotto draws its answers from a smaller hand-picked set. The two pixel landscape strips were generated for this project with ImageGen. The console mark and card symbols are original SVG work.
