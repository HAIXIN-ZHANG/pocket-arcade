# Pocket Arcade

Read the project brief and pinned source files in README.md. Treat the original repositories as read-only references. Work in this repository only.

## First review

Trace the existing rules and propose the game picker and one playable loop per game. Start with Crossword. Check board edges, turn changes and the last tiles. Cover timer cleanup on replay in Memory and repeated letters in Jotto. Verify word-list attribution before redistribution.

Present the proposed scope, the behaviour to preserve and the main user flow for review before implementation, unless the owner explicitly asks you to proceed.

## Migration

- Port selected behaviour with its tests and attribution. Keep credentials, personal data, local settings and old build outputs out of the repository.
- Check the main flow on desktop and mobile. Document the commands and actual verification results when the implementation is ready.
- Leave deployment, visibility changes and removal of old repositories to the owner’s separate cleanup step.
