# Verification and known limits

## Verification

Tested locally on 15 December 2026 at `1d14279` with Node 24.14.1, pnpm 10.24.0 and Playwright 1.61.0 on macOS.

| Command | Exit code | Observed result |
| --- | --- | --- |
| `pnpm check` | 0 | ESLint passed, 29 Vitest cases passed in two files, TypeScript and Vite built successfully. |
| `pnpm test:e2e` | 0 | Chromium passed gameplay checks at all five viewports and the navigation suite. At each size, typing STONE immediately after the rejected AAAAA recorded exactly one guess, STONE. |

Navigation coverage included in-app cancel and exit, Back and Forward without an in-app traversal prompt, history length, direct links with a query string, and canceled reload and cross-document navigation.

The Memory suite used a deterministic deck, repeated the first selection and verified the card stayed open. A mismatch locked the pair for one second. The Jotto suite checked all answers against the allowed list and rejected all 26 single-letter probes. A separate touch-emulated check confirmed that submitting a rejected word selects it, highlights the first slot and permits arrow and Backspace editing. An earlier browser run submitted all probes with zero recorded guesses, then accepted TRAIN. Blocking the first Jotto list request produced the retry screen and retry loaded the game.

The production build emitted 269,870 Crossword words (2–15 letters, 2,728,187 bytes) and 12,578 Jotto words (75,467 bytes). Each file loaded on entry to its game. All 35 visible cover and landscape regions across the five viewports stayed within their assigned image bands. Crossword opened with 44 × 44 CSS pixel cells at 360, 375 and 390 pixels wide. Emulated drags at 360 and 390 moved both scroll axes, and zooming out restored the full board.

| Viewport | Controls | Coverage |
| --- | --- | --- |
| 1366 × 768 | Mouse and keyboard | Complete games |
| 390 × 844 | Emulated touch and keyboard | Complete games |
| 360 × 800 | Emulated touch and keyboard | Core interactions |
| 768 × 1024 | Mouse and keyboard | Core interactions |
| 1440 × 900 | Mouse and keyboard | Core interactions |

Core interactions include selection, rules, canceled exit, replay, Jotto completion and reveal, Memory mismatch and level-transition resets, second-level pairing, return navigation and page overflow checks. Complete runs also play all 100 Crossword moves and all three Memory boards, replay and time out. Test screenshots in `output/playwright/` are ignored by Git. The three README screenshots come from a local production preview. The Memory capture uses a randomly shuffled second-level board.

## Known limits

- Touch checks use Chromium emulation. No physical phone, tablet, on-screen keyboard, WebKit, Firefox or screen reader was tested.
- Memory tests use a simulated clock. They do not cover OS sleep, real background throttling or audio quality.
- Browser Back and Forward within the app discard the current round. The in-app back arrow confirms an active exit. Leaving the document or refreshing relies on browser prompt policies.
- Player A starts Crossword and receives 51 tiles to B’s 49. Competitive balance has not been evaluated.
- Jotto accepts the five-letter subset of the bundled English word list. Validity depends on its coverage. A player can inspect the secret in developer tools.
