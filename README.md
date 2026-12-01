# Dragon Ball Card Warriors — fan arena

Unofficial recreation of Card Warriors using a Node.js rules server and a responsive browser client. Version 0.33 unifies training, refreshes the profile interface, and adds unlockable app-wide themes.

## Install or upgrade

Requires Docker with Compose v2. Extract the archive into the existing project directory (keep the Compose project name and existing data volume), then run:

```sh
docker compose up -d --build
```

Open `http://localhost:8080` or your server's address. Use HTTPS for remote access, account sign-in and PWA installation. On iPhone, open the HTTPS address in Safari and select Share → Add to Home Screen.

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
