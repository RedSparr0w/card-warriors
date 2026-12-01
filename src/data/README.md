# Private runtime data

These JSON files are loaded by the Node server, not directly by the browser. Do not delete or move them into the web directory.

- `retail-runtime.json`: the six consumed tables from the full retail source (pack rates, packs, volumes, missions, mission rewards and localisation messages).
- `retail-initial-owned.json`: starting collection.
- `retail-practice.json`: original practice opponent definitions and decks.
- `retail-progression-data.json`: retail progression parameters.
- `retail-recipe-overrides.json`: extracted values applied to reconstructed effect recipes.
- `retail-tutorials.json`: retail tutorial data used by the guided scenarios.

Full historical/source data and conversion references are retained in `../../docs/reference/`. Player saves belong in the root `data/` directory (or the `CW_DATA_DIR` location), not here.
