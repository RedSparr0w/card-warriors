# Server and gameplay

`server.js` is the HTTP entry point. It owns room creation, player actions, revisions, effect choices, bot scheduling and static file serving. The browser cannot authoritatively modify battle state or rewards.

| File | Responsibility |
| --- | --- |
| `engine.js` | State transitions, legal actions, cards, combat, targeting and effects |
| `effects.js` | Card-effect recipes and persistent ability rules |
| `ai.js` | Computer move generation and scoring |
| `progression.js` | Profiles, collections, crafting, packs, saved deck validation and battle rewards |
| `retail-progress.js` | Original mission tracking, rewards, Battle Level and retail unlocks |
| `battle-metrics.js` | Battle counters used by progression |
| `challenges.js` | Custom rotating challenge definitions and evaluation |
| `campaign-decks.js`, `journey.js` | Custom campaign deck lists and journey progression |
| `tutorials.js` | Retail-based tutorial scenarios and fixed actions |
| `tutorials-legacy.js` | Supporting tutorial logic still imported by the current tutorial implementation |
| `accounts.js` | Account registration and sign-in |
| `match-store.js` | Persistent active matches |
| `data/` | Server-only retail gameplay, progression and tutorial data |

The card catalogue and deck presets are shared with the browser in `../public/data/`. The shared deck-audit and Surge helpers are in `../public/js/`. Keep these paths consistent when updating rules.

## Persistent storage

Runtime saves are separate from bundled reference JSON. By default, `../data/` is created automatically. Docker sets `CW_DATA_DIR=/app/data`, backed by the named volume `cw_progression`. This directory contains the profile, account and match stores; do not commit or publicly serve it.

See [development notes](../docs/README.md) and [tests](../tests/README.md) before changing rules or data schemas.
