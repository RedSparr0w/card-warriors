# Development and maintenance

The game uses Node.js 22+ and browser JavaScript without external dependencies. Start it using `npm start` from the project root. The runtime is split between `src/` and `public/`; reference tables, optional tools and tests are excluded from the Docker build context.

## Where to make changes

- Combat, energy, targeting and ability timing: `src/engine.js`, `src/effects.js`.
- AI decisions: `src/ai.js`; opponent data: `src/data/retail-practice.json` and custom campaign modules.
- Progression and economy: `src/progression.js`, `src/retail-progress.js`, `src/challenges.js`.
- Cards and deck blueprints: `public/data/`; shared card inspection/audit helpers: `public/js/`.
- Tutorials: `src/tutorials.js` and `src/data/retail-tutorials.json`.
- Mobile and desktop presentation: `public/css/` and `public/js/`.

Keep recovered table values distinguishable from inferred behaviour. Do not regenerate the runtime files blindly from original exports: field and enum interpretation, trigger ordering, effect recipes and later unlocks still need validation against the game. Preserve stable IDs and existing save schemas or add explicit migrations.

## Release checklist

1. Run the routine regression suite (`npm run test:all`), plus the pacing test if changing bot scheduling.
2. Check the UI at desktop and phone sizes; test PWA reconnection if changing state or assets.
3. Bump the package version, frontend query strings and matching service-worker shell version.
4. Verify the Docker image starts and the named data volume is preserved on upgrade.
5. Package the source tree without local saves, credentials, caches, temporary logs or build outputs. Retain reference documents and optional tools separately from the runtime.

[Retail data reference](reference/README.md) · [Historical release notes](history/RELEASE-NOTES.md) · [Tests](../tests/README.md) · [Tools](../tools/README.md)

The release history is kept as a historical record. Earlier paths, commands and balance figures describe the versions in which they were written, not necessarily the current structure or rules.
