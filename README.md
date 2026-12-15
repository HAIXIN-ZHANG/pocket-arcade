# Pocket Arcade

Bring three small games together in one browser arcade. Players should be able to start quickly, play with touch or keyboard and return to the game picker.

## Migration plan

This repository contains the initial brief. Implementation and verification are pending.

The proposed stack is React, TypeScript and Vite with local game state. Use original visuals and keep the games independent of local API servers.

## Source map

Each link opens a file at the revision selected for review. Private repositories require access.

| Area | Source | What to review |
| --- | --- | --- |
| Crossword | [crossword-puzzle](https://github.com/HAIXIN-ZHANG/crossword-puzzle/blob/3f0d110cff8864f813476a1974b33edfd2f626fc/src/pages/gameBoard/Board.tsx) | Keep the 15 × 15 board, 100 tiles, two players and seven-tile turns. Check word scoring in both directions. |
| Memory | [card-game](https://github.com/HAIXIN-ZHANG/card-game/blob/d7451abfad3626eec069aa3fac2a09d8e6cf188d/script.js) | Preserve the three board sizes, one-minute rounds and time-based scoring. |
| Jotto | [Jotto-Game-with-jest-and-enzyme](https://github.com/HAIXIN-ZHANG/Jotto-Game-with-jest-and-enzyme/blob/16d93717e8698ecfa7b05c053393237bdcb6302d/src/helpers/index.js) | Count shared distinct letters. Pick the secret word locally and keep it hidden during play. |
