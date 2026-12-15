# Verification and known limits

## Verification

| Viewport | Controls | Coverage |
| --- | --- | --- |
| 1366 × 768 | Mouse and keyboard | Complete games |
| 390 × 844 | Emulated touch and keyboard | Complete games |
| 360 × 800 | Emulated touch and keyboard | Core interactions |
| 768 × 1024 | Mouse and keyboard | Core interactions |
| 1440 × 900 | Mouse and keyboard | Core interactions |

Core interactions include selection, rules, canceled exit, replay, Jotto completion and reveal, Memory mismatch and level-transition resets, second-level pairing, return navigation and page overflow checks. Complete runs also play all 100 Crossword moves and all three Memory boards, replay and time out. Test screenshots in `output/playwright/` are ignored by Git. The two README screenshots come from a local production preview.

## Known limits

- Touch checks use Chromium emulation. No physical phone, tablet, on-screen keyboard, WebKit, Firefox or screen reader was tested.
- Memory tests use a simulated clock. They do not cover OS sleep, real background throttling or audio quality.
- Browser Back and Forward within the app discard the current round. The in-app back arrow confirms an active exit. Leaving the document or refreshing relies on browser prompt policies.
- Player A starts Crossword and receives 51 tiles to B’s 49. Competitive balance has not been evaluated.
- Jotto accepts the five-letter subset of the bundled English word list. Validity depends on its coverage. A player can inspect the secret in developer tools.
