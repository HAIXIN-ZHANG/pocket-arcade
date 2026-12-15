# Pocket Arcade v1 · Local review

## Handoff for Claude

Review this working tree in place against commit `767dbda` and the three pinned sources in README. Include untracked files from `git status --short`. A plain `git diff` omits new files. Read AGENTS.md first. Keep the original repositories read-only and leave deployment and repository settings alone.

Please review independently before editing. Report actionable findings by severity with source locations, a minimal reproduction, expected and observed behavior, and suggested regression coverage. Distinguish deliberate product choices below from implementation defects. In particular, try rapid restart/exit during both Memory delays, input and focus changes on a phone, final-tile scoring, and browser back/forward around a confirmation dialog. Check small-screen legibility, keyboard operation, asset loading and notices.

## What changed

- The shell in `src/main.tsx` controls navigation, sound and session resets. Each game owns its rules and UI. Replay mounts a new session. No server calls are needed beyond static assets.
- Crossword keeps the 15 × 15 board, fixed tile order within each turn and the 51/49 split. The shuffled 100-tile bag has fixed frequencies with common vowels and at least one of every letter. This replaces the old random range that almost never produced A. Scoring now starts at two letters. The replacement dictionary may accept different words. The full word list is a separate asset loaded only on entering Crossword.
- Memory gives the 6 × 6 board 18 unique pairs. A monotonic deadline determines timeout and points. The original one-second mismatch and 1.5-second inter-level delays are tied to the current game. A new game clears score, cards and prior timers.
- Jotto uses a curated five-letter answer list instead of localhost. Tests port the PARTY cases and exercise duplicates on both sides, anagrams, history, invalid input and exact victory. Answers never appear in the UI until a win or reveal.
- The static visuals are original. Sound, Memory personal best and fewest Jotto guesses use optional local storage. There are no persistent player identities, Crossword career statistics or cloud saves.

## Self-review

Scope was gameplay correctness across the new working tree against the brief, approved design direction and pinned rules. Reviewed state transitions, dictionary loading, input, timer ownership, scoring and session replacement.

| Observed issue | Fix and check |
| --- | --- |
| Hovering a letter enlarged its grid row | Set explicit equal tracks. Browser test compares all 225 cell heights. |
| Jotto kept the last slot highlighted when moving the insertion point | Track the input selection. From ALLEY, two left arrows now highlight E. |
| The focused card was removed between levels | Focus the first card on board mount. Browser test moves right and uses Space on level two. |
| Freezing the test clock before opening Crossword prevented the lazy view from appearing | Install the simulated clock only for Memory. Test the actual production word asset separately. |

## Verification · 15 December 2026

Node 24.14.1, pnpm 10.24.0, Playwright 1.61.0, Chromium on macOS. No changes to the pinned repositories.

- `pnpm check` passed ESLint, 26 Vitest cases, strict TypeScript and Vite build.
- `pnpm test:e2e` passed all five viewports against the production build with deterministic randomness, reduced motion and a controlled Memory clock. Results are summarized below.
- Local Chrome smoke check via `pnpm exec playwright-cli` verified the development Crossword board, a random Memory board, Space to flip and a live countdown without the mock clock.

| Viewport | Controls | Coverage |
| --- | --- | --- |
| 1366 × 768 | Mouse and keyboard | Complete games |
| 390 × 844 | Emulated touch and keyboard | Complete games |
| 360 × 800 | Emulated touch and keyboard | Core interactions |
| 768 × 1024 | Mouse and keyboard | Core interactions |
| 1440 × 900 | Mouse and keyboard | Core interactions |

Core interactions include selection, rules, canceled exit, replay, Jotto completion and reveal, Memory mismatch and level-transition resets, second-level pairing, return navigation and page overflow checks. Complete runs also play all 100 Crossword moves and all three Memory boards, replay and time out. Screenshots are generated locally and ignored by Git.

## Navigation follow-up

Run `pnpm build` then `node tests/navigation.mjs` for the focused Chromium check. It passed on the local production build. The test uses a preceding document to distinguish a real Back traversal from reopening a discarded game. It covers repeated cancellations, Back with the exit dialog open, Forward after cancellation, direct links with query strings and a canceled cross-document exit.

Returning to the shelf from a game launched there traverses back to the existing shelf entry. Explicit Forward can still open the game with a fresh round. A direct link without a known shelf replaces its own entry on in-app exit. Canceling navigation keeps the mounted game. Prompts for leaving the entire document are subject to browser interaction policies.

## Limits

No physical phone or tablet, WebKit, Firefox, screen reader or on-screen keyboard verification. The simulated clock covers timeout ordering and replay, not OS sleep or tab suspension. The tests toggle sound without judging audio quality. Long-session play balance, including first-player advantage and word-list suitability, still needs playtesting. No publication or deployment was performed.
