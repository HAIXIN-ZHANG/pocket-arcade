# Pocket Arcade

Three games for one browser. Pick a card, play with touch or keyboard, then replay or return to the shelf. The app uses React, TypeScript and Vite. All runtime assets are served from the same origin. No API server or account is needed.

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

## Verify

```sh
pnpm check
pnpm test:e2e
```

The first command runs ESLint, Vitest, TypeScript and a production build. The second serves that build on loopback and runs both the gameplay and navigation checks in Chromium. Gameplay screenshots go to `output/playwright/`. On a new machine without a matching browser, Playwright provides `pnpm exec playwright install chromium`. See [review notes and verification](docs/REVIEW.md) for results, intentional changes and remaining checks.

## Migration and credits

Only the selected behavior and test cases were ported. The [notices](public/notices.txt) ship with the build and are linked from Credits. Crossword lazy-loads the English text from [word-list 4.1.0](https://github.com/sindresorhus/word-list) (MIT), which credits [atebits/Words](https://github.com/atebits/Words) (CC0). The old JSON dictionary was omitted. Jotto uses its own small answer list. The two pixel landscape strips were generated for this project with ImageGen. The console mark and card symbols are original SVG work.

## Source map

Each link opens a file at the revision selected for review. Private repositories require access.

| Area | Source | What to review |
| --- | --- | --- |
| Crossword | [crossword-puzzle](https://github.com/HAIXIN-ZHANG/crossword-puzzle/blob/3f0d110cff8864f813476a1974b33edfd2f626fc/src/pages/gameBoard/Board.tsx) | Keep the 15 × 15 board, 100 tiles, two players and seven-tile turns. Check word scoring in both directions. |
| Memory | [card-game](https://github.com/HAIXIN-ZHANG/card-game/blob/d7451abfad3626eec069aa3fac2a09d8e6cf188d/script.js) | Preserve the three board sizes, one-minute rounds and time-based scoring. |
| Jotto | [Jotto-Game-with-jest-and-enzyme](https://github.com/HAIXIN-ZHANG/Jotto-Game-with-jest-and-enzyme/blob/16d93717e8698ecfa7b05c053393237bdcb6302d/src/helpers/index.js) | Count shared distinct letters. Pick the secret word locally and keep it hidden during play. |
