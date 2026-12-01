# Regression tests

Run from the project root using Node.js 22+:

```sh
npm test                       # Core engine
npm run test:all               # All routine automated suites
npm run test:pacing            # Timing-sensitive AI integration test
npm run test:all -- --pacing   # Include the pacing test
```

Tests cover gameplay, AI, presets, deck validation/drafts, account and match persistence, progression, retail rules, tutorials, HTTP multiplayer, PWA caching and production packaging. The full suite runs serially, using temporary storage directories. HTTP tests use fixed localhost ports, so avoid running copies of the same suite concurrently. The timing-sensitive pacing test is optional because it can run for a long time and depends on actual AI decisions.

`layout-test.js` starts a temporary copy of the production-only tree, checks the static URLs and PWA asset list, verifies compatibility aliases and confirms that source/reference files are not served publicly. This is a server packaging test, not an actual Docker build or visual browser test.

Individual commands are listed in `../package.json`. Run the full routine suite after reorganising source paths or changing rules. Existing native iOS Safari testing remains a separate manual check.

`npm run test:missions` checks all 1,244 standalone mission mappings, the 58 tracks, bulk reward claims, cosmetic substitutions, daily objective rotation and login reward cycles using isolated profiles.
