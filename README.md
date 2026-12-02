# Dragon Ball Card Warriors — fan arena

Unofficial recreation of Card Warriors using a Node.js rules server and a responsive browser client. Version 0.37 adds persistent battlefield ability indicators, themed in-game dialogs and clearer account creation and sign-in status. Pack probabilities, purchase costs and card rewards still use the extracted economy tables.

## Install or upgrade

Requires Docker with Compose v2. Extract the archive into the existing project directory (keep the Compose project name and existing data volume), then run:

```sh
docker compose up -d --build
```

Open `http://localhost:8080` or your server's address. Compose accepts `HOST_PORT=8023 docker compose up -d --build` (or set `HOST_PORT=8023` in `.env`); the container always listens on 8080. Use HTTPS for remote access, account sign-in and PWA installation. On iPhone, open the HTTPS address in Safari and select Share → Add to Home Screen.

**Upgrading from an older build:** back up the old directory and data volume first. The old root-level source files are no longer needed. For a clean upgrade, replace the project files with this archive in the same project directory, rather than merging files and keeping old duplicates. Preserve any customised card artwork, environment settings and Compose overrides. Stop the old service with `docker compose down` (without `-v`). The `cw_progression` named volume still mounts at `/app/data`. Never use `docker compose down -v` unless you intend to erase player data.

## Run without Docker

Node.js 22 or newer is required. No npm dependencies are needed.

```sh
npm start
```

The default port is 8080; set `PORT` to change it. `CW_DATA_DIR` overrides the persistent storage directory (default: `data/` at the project root). The old `node server.js` command remains supported.

## Project layout

```text
card-warriors/
├── README.md                  This guide
├── Dockerfile                 Production image
├── compose.yaml                Docker service and saved-data volume
├── package.json                Start and test commands
├── server.js                   Compatibility launcher
├── src/                        Server, rules, AI and progression
│   └── data/                   Private runtime data
├── public/                     Browser-accessible files
│   ├── js/                     UI and shared helpers
│   ├── css/                    Styles and responsive layouts
│   ├── data/                   Cards and selectable deck blueprints
│   ├── images/                 Card illustrations and visual layers
│   ├── icons/                  PWA icons
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js                   Service worker
├── tests/                      Automated regression tests
├── tools/                      Optional extraction and balance utilities
└── docs/                       Development notes and retail reference data
```

Only `src/`, `public/`, `package.json` and the compatibility launcher are copied into the production image. The extractors, historical results, full reference tables and tests remain available in the source archive, but are not needed to run the game.

## More documentation

- [Server and gameplay code](src/README.md)
- [Browser client and PWA](docs/CLIENT.md)
- [Testing](tests/README.md)
- [Development and maintenance](docs/README.md)
- [Optional development tools](tools/README.md)
- [Retail reference data](docs/reference/README.md)
- [Release history](docs/history/RELEASE-NOTES.md)

The recreation includes recovered retail parameters and reconstructed mechanics. It is not an official game or an exact port of the original executable. See the reference notes for known limitations.

## Version 0.33

- Training includes the 50 opponents and four tutorial battles. Removed the custom campaign and sandbox from the UI and disabled new sessions for those modes; their saved progress and legacy match settlement code are retained for migration/history. Quick matches, Random Battle and multiplayer remain.
- Training portraits use matching card illustrations for 42 opponents; eight characters lack matching artwork in the available library and have named initials instead. Strategy and reward details open in a separate dialog.
- Profile tabs: Overview, Themes, Settings, Account. The Battle Level is the primary level display. Account login, deck backup, recovery and offline storage remain available.
- 16 app-wide themes (10 dark, 6 light), with Midnight Dojo and Cloud Palace unlocked initially. Other themes unlock from designated training victories or matching earned background rewards. Theme selection is validated and stored server-side, with the cached profile used offline. Existing background rewards map to themes without deleting inventory IDs. Legacy unlocked mat choices are migrated; sleeve rewards remain recorded as commemorative inventory, with no equipping UI.
- Theme unlock thresholds and palettes are new design choices. All existing background IDs map to a theme. No changes to pack rates, card rules, deck lists, or existing balances.
- The 20 routine regression suites passed; added a dedicated theme/portrait/migration test. Chromium fixture checks at 1440×900, 390×844 and 375×667 passed for training, details, profile, theme selection and editor. Native iOS Safari and Docker builds were not tested.

## Version 0.34 — vending machine and rewards

- Offers are generated from the 15 extracted pack groups, all 39 purchase rows (1/5/10 packs as applicable), 99 per-slot rate rows, volume membership and ticket requirements. Standard packs have 70/25/4/1 rarity percentages; premium packs 66/25/7/2, with guaranteed final slots using their own probabilities. Each individual pack in a multi-pack order applies its own final-slot guarantee. The one-time legendary pack remains limited per volume. All draws and currency checks execute on the local rules server. The extracted tables are local reference data, not a connection to the original publisher's server. Selection within each rarity uses uniform random selection from the listed playable cards; original server-side selection logic is not available.
- Removed all invented pack offers, generic daily/weekly and milestone payouts, direct tutorial completion payouts, and custom quick-match/online currency grants. The 1,244 supported mission definitions and training/Random Battle reward rows remain. Tutorial completion still unlocks the next lesson. No verified new-account starting currency or online reward schedule was recovered, so new accounts start at zero coins/tickets/CP and unsupported modes receive no invented payout. Existing balances and ownership stay intact; legacy generic pack tickets migrate once to matching 8-card pack tickets (1:1). Custom visual theme unlocks remain as an intentional app feature.
- Per-card crafting costs now use `retailGenerateCost`; zero-cost basic cards are not craftable. Drawn copies beyond three remain owned instead of automatically becoming CP; three-copy deck/crafting constraints still apply. Dismantling uses extracted values and restrictions. No retroactive reconstruction of previously salvaged cards.
- Volume tabs, explicit ticket balances, quantity selection, animated foil pack illustrations, rarity-specific glow/particles, progressive reveal and persistent latest-purchase receipt. Existing saved profile/deck state and PWA art cache are retained.
- Compose port mapping: `${HOST_PORT:-8080}:8080`.

## Version 0.35 — missions and battle presentation

- All 1,244 standalone milestones are exposed in 58 tracks, with track completion, current milestone progress, status/category/search filters and complete milestone details. A single server-side Claim All request grants every earned unclaimed permanent or daily mission, including later milestones already achieved. Claims remain idempotent. The 255 missions tied to the main Kakarot game are excluded; their triggering data is not available in this standalone game.
- The 213 non-equippable icon mission rewards are replaced by the same quantity of standard Card Pack Tickets, and the 364 non-equippable title mission rewards by 500 coins per reward unit. These exchange values are custom by design; all other permanent mission rewards remain as extracted. Existing claimed rewards and earned inventory are not changed or reissued.
- Two fixed daily objectives and three rotating objectives from 46 variants refresh at 00:00 UTC. Progress comes from eligible completed battles (round 3 or later, no concessions, no tutorials). Daily rewards are 200/300 coins for the fixed objectives and 250 coins or one standard pack ticket for the rotating objectives. Login rewards grant one standard pack ticket each of days 1–6 and one premium pack ticket on day 7. Consecutive-day check-ins repeat the cycle; missing a UTC day resets it. Unclaimed daily mission rewards expire at reset. The daily programme is a new standalone addition, not an extracted economy table.
- Match receipts persist earned XP, level before/after, newly achieved missions, and available battle statistics. The animated results screen shows this server receipt and can be dismissed/reopened without accidentally reappearing on ordinary board renders. Older match receipts may not contain these statistics.
- Improved mobile hand alignment, active-turn colour treatment, energy displays and attack/summon feedback. The existing touch battlefield and tutorial route remain intact. No intended rules changes.
- PWA shell v35 includes the new mission/results assets. `HOST_PORT` Compose override is unchanged.

Validation: 22 routine regression suites passed, including synthetic maximum-progress coverage for every standalone mission, bulk claim idempotency, reward substitutions, login streaks, match metrics and PWA caching. The final mission, reward claim, board and result layouts passed Chromium fixtures at 1440×900, 390×844 and 375×667. The first 844×390 run passed; the final landscape retest timed out. Results visuals used a populated receipt fixture, not a complete played-out match. Native iOS, Docker image build and optional pacing tests were not performed.

## v0.36 — Visual effects and replay playback

- A bounded, device-pixel-ratio-capped canvas renders charged ki beams for leader attacks, quick strike streaks for fighter attacks, impact sparks, power-up/summon auras and Negate Damage rings. The colours derive from the visible card's symbol or character group. These are stylised visualizations, not a recreation of exact named moves. The layer is pointer-transparent and stops on leaving a match, hiding the app or changing viewport size.
- Regular summons stay on the field; SP cards receive a short animated introduction. Final attack animations can finish before the battle-results overlay opens. All match rules, actions, reward receipts and AI timing remain server-authoritative.
- Profile → Settings → Battle visual effects allows Full, Reduced or Off. The system reduced-motion preference also disables the canvas and SP cinematics. Essential damage/healing values and tutorial guidance remain visible. Synthesised sound cues are still opt-in and volume controlled.
- The Play hub uses existing Goku, Super Saiyan 3 Goku and Vegeta artwork. Card inspection uses rarity framing. Pack reveals and training panels receive extra visual accents.
- Profile → Overview → Recent battles provides snapshot playback at 0.5×, 1×, 2× or 4×, action seeking, visible fields and action/log context. Recorded actions are shown without reconstructing unrevealed cards. Replays only contain the historical snapshots already retained by the server.
- The v36 PWA shell includes the new effect module, stylesheet and three menu illustrations. Existing collections, deck drafts, saves, mission rewards and Compose host-port configuration are unchanged.

Validation: all 22 routine suites passed across the consolidated run and targeted reruns. The service-worker test now accounts for menu art pre-cached with the shell; the Random Battle assertion uses the server-loaded profile rather than an unsaved local fixture. Chromium fixture checks at 1440×900, 390×844 and 844×390 covered menu and card inspection, replay controls, both attacks, SP cinematic, full/reduced/off preferences, and finishing-hit results delay. Direct browser navigation was blocked in the test environment, so the interface fixture uses the real frontend and a local HTTP API bridge, with controlled snapshot transitions to exercise the visuals. Native Safari, real-device performance, audio playback and Docker image builds were not verified. The optional timing-sensitive pacing suite was not run.

## v0.37 — Active abilities and accounts

- Persistent field auras and labelled ability badges use the live unit abilities returned by the server. Guard has a blue shield border; Swift, Rush, Piercing Strike, Overpower, Natural Recovery, Negate Damage, restrictions and stat modifiers have distinct indicators. Secondary effects are shown as icons and counts. Static indicators remain in Reduced and Off modes.
- In-game dialogs replace browser confirmations and prompts for conceding, deck clearing/deletion, deck backups, card dismantling, account switching and recovery keys. The browser/OS-controlled PWA install prompt remains platform-native.
- Account creation retains the guest profile and adds a username/password, with validation and password confirmation. The account tab and profile overview report server-verified account identity; sign in to a different account using the same credentials. Cross-device deck backup remains explicit, and switching profiles leaves local deck drafts intact. Recovery keys are displayed in a private modal and removed from its input on close.
- Existing accounts, recovery keys, progression and collections are unchanged. The service worker shell is version 37.
