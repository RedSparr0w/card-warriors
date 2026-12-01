# Extracted retail reference data

These files are retained for ongoing accuracy work. They are not served by the application or copied into its production Docker image.

| File | Purpose |
| --- | --- |
| `retail-source.json` | Retained extracted source tables and localisation |
| `retail-abilities.json` | Original ability data for comparison with implemented recipes |
| `retail-help.json` | Recovered help text |
| `retail-rules-reference.json` | Extracted rules and configuration reference |
| `retail-card-differences.json` | Recorded card data differences |
| `retail-effect-differences.json` | Recorded effect recipe differences |

The runtime subset of the source tables is in `../../src/data/retail-runtime.json`. The complete original source file is deliberately preserved for future conversions and provenance. To reproduce that subset from the retained source:

```sh
node -e "const fs=require('node:fs'),s=require('./docs/reference/retail-source.json'); const keys=['packRates','packs','packVolumes','missions','missionRewards','messages']; fs.writeFileSync('src/data/retail-runtime.json',JSON.stringify(Object.fromEntries(keys.map(k=>[k,s[k]])))+'\n')"
```

Run from the repository root and verify changes with retail tests. The comparison reports are historical snapshots, not a live audit. The original executable's behaviour cannot be inferred solely from extracted data tables, particularly for AI and unlock algorithms. Use the optional [extractors](../../tools/extractors/README.md) for future source retrieval.
