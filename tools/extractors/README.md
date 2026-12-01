# Card Warriors retail data extractors

Requires Python 3.10+ (standard library only). Place all these scripts in one folder. Use the original, unencrypted Steam UE4 v7 PAK files. The original game assets are not included.

## Recommended command (PowerShell)

```powershell
python export_all.py "D:\SteamLibrary\steamapps\common\DRAGON BALL Z KAKAROT\AT\Content\Paks" "retail-data" --raw-assets
```

Replace the directory with your actual game installation. Use a fresh output directory for each run. Omit `--raw-assets` if you only want JSON. The default scans only `/DLC/TCG/` master data and tutorial assets. Both `DLC/TCG/...` and `AT/Content/DLC/TCG/...` are recognised. Main-game assets are excluded even if their names contain Card, Battle, Deck or Tutorial. Localization is restricted to Card Warriors key prefixes (`C_`, `Card_`, `TCG_`) plus exact references discovered in decoded TCG rows. Use `--pattern 'DT_'` for a broader scan within TCG. Only `--include-non-tcg` permits main-game paths. The tool refuses nonempty output directories to prevent stale unrelated files.

The export contains:
- `summary.json`: counts and unsupported-property types.
- `asset_inventory.json`, `table_index.json`: discovered asset paths and row/field summaries.
- `cards.json`: each numeric row of `DT_CardOfflineDataParam`, with original raw fields, core stats and exact localization matches. Names and other English text are resolved from the exact `Card_<id>_Character`, `Event`, `Flavor`, and effect keys; missing names use only known starter labels or null.
- `card_sources.json`: full card table versions with provenance.
- `decks.json`: tables identified by `CardNo` / `CardNum`; split into main, SP and unclassified entries, preserving duplicates. Some tutorial/AI deck formats may instead be in `tables/`.
- `english_messages.json`: only Card Warriors English keys and exact referenced messages; `battle_messages_candidates.json` is a Card Warriors key-based subset, not a complete or authoritative list of card effects.
- `important/` and `important_tables.json`: copies and an index of the most useful tables, including the exact tutorial action/operation data, effect rows, AI, pack rates, progression and rules. Please retain these files when sending the export.
- `tables/`: every decoded table, source, name map, original row names, fields, exact localization references and unsupported properties. Look here for effect IDs, timings, conditions, targets, rarity and reward fields, AI parameters, tutorial scripts, vending probabilities and rules **if present in the assets**.
- `unparsed/` and `errors.json`: assets the decoder couldn't read, including names/printable strings when available.
- `raw/` (optional): matched uasset/uexp pairs for later inspection.

Unknown property types are preserved with `$type`, `$size`, `$hex`, and tag metadata. Maps, sets, some structs, complex localized text histories and alternate cooked layouts may require additional decoding. This is not a universal UE asset decoder. It cannot reconstruct rules compiled into executable code, infer unknown enum meanings or automatically translate card effect descriptions into executable gameplay logic. The full export is not a drop-in replacement for the recreation's card database. Actual retail PAKs were unavailable for testing; synthetic fixtures verify the supported layout, compression, Unicode strings, scalar and array fields, unknown data preservation, exact message links and deck exports.

## Other commands

```powershell
python inspect_cards.py "D:\...\Paks" --pattern '/DLC/TCG/MasterData/' --rows > tables.jsonl
python card_text.py "D:\...\Paks" messages.json --pattern 'tutorial|energy|bank|summon|guard'
python export_starter.py "D:\...\Paks" starter.json --json
python export_starter.py "D:\...\Paks" starter.js
python -m unittest -v test_extractors
```

The original JS starter output and `english_messages(pak, keys)` interfaces are preserved. `--deck-table` allows selecting another 25+5 deck table by exact name. Share the exported JSON, especially `summary.json`, `table_index.json`, `cards.json`, `decks.json`, localization and relevant effect/rule tables, for further integration. If there are failures, include `errors.json` and relevant raw table assets, not entire game archives.
