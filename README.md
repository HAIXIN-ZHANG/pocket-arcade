# Pocket Arcade

Three small browser games: Crossword, Memory and Jotto. They work with touch, mouse and keyboard, and need no account.

**[Play Pocket Arcade](https://haixin-zhang.github.io/pocket-arcade/)**

<p>
  <img src="docs/lobby.png" alt="Pocket Arcade game picker on desktop" width="96%">
</p>
<p>
  <img src="docs/jotto.png" alt="Jotto showing three guesses and their letter match counts" width="76%">
  <img src="docs/memory.png" alt="Memory on a phone with four pairs matched in level two" width="19%">
</p>

## The games

- **[Crossword](https://haixin-zhang.github.io/pocket-arcade/#crossword)** is for two players on one device. Take turns placing seven letter tiles each. Every valid word through a new tile scores its length, across and down. The highest score after 100 tiles wins.
- **[Memory](https://haixin-zhang.github.io/pocket-arcade/#memory)** is a card matching game against the clock. Clear three boards with 60 seconds for each. Faster matches and higher levels earn more points.
- **[Jotto](https://haixin-zhang.github.io/pocket-arcade/#jotto)** hides a five-letter word. Each guess shows how many of its letters are in the answer. Guess as often as you like, or give up to see the word.

Sound settings and best results are saved in your browser. A game in progress is not saved, so reloading or leaving the page ends the round. The site has no telemetry.

## Run locally

The games use React, TypeScript and Vite. You need Node.js 24 and pnpm 10.24.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address printed by Vite.

## Check a change

```sh
pnpm check
pnpm test:e2e
```

The first command runs lint, unit tests, type checking and a production build. The second plays the built games in Chromium. If the browser is missing, run `pnpm exec playwright install chromium`. See [test coverage and known limits](docs/REVIEW.md).

Every push to `main` that passes `pnpm check` is published to GitHub Pages.

## Credits

The word lists are built from [word-list 4.1.0](https://github.com/sindresorhus/word-list) (MIT), which credits [atebits/Words](https://github.com/atebits/Words) (CC0). Jotto takes its answers from a smaller, hand-picked set. The pixel illustrations were generated with OpenAI ImageGen, and the console mark and card symbols are original SVG work. See the [full notices](public/notices.txt), [artwork notes](docs/ART.md) and [earlier versions](docs/SOURCES.md) of the games.
