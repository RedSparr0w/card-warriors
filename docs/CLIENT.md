# Browser client

This folder is the public web root. The client uses plain HTML, CSS and JavaScript; there is no bundler or build step.

- `index.html`: screens, dialogs and script loading order.
- `js/app.js`: navigation, deck library, card rendering, actions and battle display.
- `js/progression-ui.js`, `journey-ui.js`: shop, campaign and challenge interfaces.
- `js/pack-ui.js`, `tutorial-ui.js`, `card-intel.js`: specialised overlays and card information.
- `js/upgrade.js`: deck and profile enhancements, browser persistence and PWA controls.
- `js/deck-audit.js`, `audit-recipes.js`, `surge.js`: shared checks or reference helpers.
- `css/style.css`: general styles; `battle-mobile.css`: responsive battlefield; `deck-editor.css`: collection and deck editor.
- `data/`: browser-readable card catalogue, starter and saved recipe blueprints.
- `images/cards/`: illustration WebP assets; `images/layers/`: layered card renderer assets. Keep stable paths because cached clients and Docker mounts use them.
- `icons/`: application and home-screen icons.

## PWA updates

Keep `sw.js` and `manifest.webmanifest` at the web root. The worker precaches the app shell, card definitions and common rendering layers. Artwork is cached on demand or by the optional download button. Authenticated API responses are never cached. Deck editing can work offline; battles, purchases and server-backed claims require a connection.

When modifying the frontend for a release, update the version query strings in `index.html`, the shell cache version and matching URLs in `sw.js`. Check `npm run test:pwa` and `npm run test:layout`. The server retains aliases for pre-v0.32 static paths to help older cached clients transition.

Browsers may evict storage or terminate the PWA. Persisted navigation and battle recovery mitigate reloads but do not guarantee indefinite offline storage. Native Safari behaviour still needs device testing.

## Appearance
`public/css/themes.css` defines the app-wide palettes and training/profile layouts. `public/js/profile-ui.js` renders theme choices, synchronises the selected theme and groups account/settings pages. `src/themes.js` is authoritative for unlocks and migration. All styles and UI modules are included in the versioned offline cache.

### Visual effects (v0.36)

`public/js/arena-fx.js` consumes consecutive public match snapshots and the pre-render attack geometry. It renders only cosmetic motion on a pointer-transparent canvas; it does not send actions, modify match state, access private hands, or wait for effects before allowing valid moves. Up to eight effect bursts can coexist, pixel density is capped at 1.5, and the animation loop stops when no effects remain. Regular characters animate locally; special characters can trigger the bounded SP cinematic queue in `upgrade.js`. `battle-results.js` delays the initial results overlay after a finishing attack by at most 680ms when full effects are enabled; reward receipt handling remains unchanged.

Battle effect quality is stored locally with audio preferences. System reduced motion suppresses the full canvas and SP cinematic. The replay viewer reads persisted public frames and stops playback on navigation, tab hiding, the last frame or switching out of the profile overview. Its speed controls affect presentation only.
