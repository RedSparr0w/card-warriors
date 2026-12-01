# Deck balance simulations

Run from the project root using Node.js 22+. The tools use the current engine and AI, and do not play against live players or update match rewards. They initialise the progression module, so use an isolated `CW_DATA_DIR` to avoid touching your normal storage directory.

```sh
mkdir -p tools/balance/output
CW_DATA_DIR=tools/balance/output/sim-data npm run tournament -- 100 4 > tools/balance/output/tournament.json
CW_DATA_DIR=tools/balance/output/sim-data npm run tournament:balance -- 40 > tools/balance/output/balance.json
```

The first command compares unique custom campaign deck lists, 100 matches per pair with four workers. The second is the narrower historical comparison harness using current starter/campaign decks and previous baseline lists. Match counts must be even to balance starting positions. The tournament supports `CW_PAIR_LIMIT`, `CW_BATCH_LOG` and an optional offset argument for smaller batches.

`history/` contains retained results from old builds. They do not represent the current engine, stats, starter or full retail opponent list. Do not combine runs across engine/rule versions, even if the lists match. In particular, only use `CW_REUSE` with results from the same rules and configuration. Current runs are simulations, not a proof of the original game's balance.
