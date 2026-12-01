# v0.23 — Guided Tutorial Battles

The four tutorials appear before the campaign on Warrior’s path. Lessons 1–3 use server-controlled loan decks and prepared positions, independent of the player's unlocked cards or selected deck. Lesson 1 reproduces the visible Mr. Popo exercise: three starting cards, one energy, a 10,000-LP instructor, a scripted opening turn and a fixed first attack. Lesson 2 guides event targeting, removing Guard and immediate Swift attacks. Lesson 3 guides banking unused energy, obtaining a Blue symbol on KO, unlocking the bank, consuming the symbol and selecting an SP summon. Once the guided steps are complete, the player must finish the battle normally. Lesson 4 uses the original starter in a regular free battle with random turn order and mulligan. The first three scenarios deliberately use a fixed first player or prepared positions rather than randomising the lesson sequence.

A red/blue versus screen and collapsible, responsive guide highlight the required card, choice or control. The server validates required tutorial actions and choices; normal game actions remain server-authoritative. The first three lessons use the same gameplay engine as normal battles, and tutorial progress persists with active matches. Previous tutorial completion, rewards, player ownership, campaign decks and saves are retained; completed lessons may be replayed. The first clear still grants 80 coins and a pack ticket, with no repeat reward. Loan cards do not enter the player's collection.

The supplied screenshots establish the four topics and many early steps of the first tutorial, but not the complete scripts of later tutorials. Lessons 2 and 3 and the rest of lesson 1 are reconstructions, not exact original scripts. The screenshots confirm that draws with a full hand are discarded. A 10-card limit was adopted from the contemporary player report https://www.reddit.com/r/kakarot/comments/unf9pt/ (not independently confirmed by an official rulebook). This applies to card draws across normal and tutorial battles; return-to-hand effects have not been changed. Prior balance statistics predate this rule change. Other gameplay rules are unchanged.

Tested all guided sequences and tutorial reward gates (`npm run test:tutorials`), HTTP tutorial integration (`npm run test:tutorial-integration`), core rules, starter, campaign decks, progression, challenges, AI, revision, pacing, multiplayer, solo and restart. Chromium isolated UI fixture with a real backend completed lesson 1's guided sequence at 1440×900, 390×844 and 375×667, including mobile inspection and attack confirmation. Direct browser navigation was blocked in the environment; native Safari and actual Docker build were not run. Dockerfile includes tutorial and challenge modules.

# v0.19 — Distinct opponents and clearer mode labels

All 25 campaign stages now have distinct card multisets (also distinct from the player starter). Mercenary Tao, King Kai, Chiaotzu, saga Vegeta, saga Android 18, training Vegito, saga Gotenks and saga Goku received custom variants. All 25 pass deck validation and the static compatibility checker. Starter, player presets, stage IDs, rewards and unlock rules remain unchanged. Training Academy is labelled as an optional challenge ladder, Story Campaign as the separate saga progression, and Battle School as tutorials. These paths have not been merged.

A small exploratory test (12 matches per opponent, balanced opening positions) used Standard AI for the player starter and actual assigned AI difficulties for the first four enemies: Tao 12/12 starter wins, Android 8 11/12, King Kai 8/12, Chiaotzu 4/12. Casual AI uses nondeterministic move selection. This is not a statistically robust balance comparison. Prior tournament-results.json and balance-results.json describe earlier builds, not the new variants. A fresh full round-robin remains to be run.

# v0.18 — Basic Set starter and Frieza Force balance

New profiles receive exactly 30 card copies: 25 main (18 characters, 7 events) and five distinct SP cards, all from the BS set. There are 26 Normal and four Rare copies, no SR or SSR cards. Early energy plays, Guard, Swift, removal, draw and SP summons are available. This is a custom Basic Set starter, not a verified reconstruction of the original initial unlock list. Existing profiles, owned cards, currencies, saved decks and stage IDs are unchanged. The old starter is retained as a blueprint and fallback for existing profiles that own it; there is no automatic grant of new starter cards to old profiles. Mercenary Tao uses the new starter; the other saga variants based on the previous starter retain their lists except Frieza. The new profile avatar is an owned Basic Set Goku.

Training Frieza uses Frieza Force soldiers, Zarbon, Dodoria and Ginyu Force members, with Frieza and Ginyu SP targets. Saga Frieza additionally uses a Jeice → Guldo → Captain Ginyu summon chain. Both lists pass the static compatibility checker. The checker now handles variable SP cost limits based on the highest enemy card cost and available discard costs. These remain conditional routes, not a promise of activation in every battle. The two Basic Set SP cards Babidi & Dabura and Krillin, Yamcha & Tien no longer bounce themselves into reserve: their return-to-hand effects apply to matching regular characters. This interpretation is inferred from the distinction between hand and SP reserve, not independently verified against the original game.

`balance-results.json` records 1,000 completed Standard-AI matches: five subject decks against five comparison decks, 40 games per pairing with evenly split starting positions and repeatable random seeds. Subject decks include old and new starter, both new Frieza variants and previous saga Frieza. Saga Frieza improved from 82/200 (41%) to 115/200 (57.5%); the new starter beat Android 8 in 31/40 matches. This is a targeted comparison, not a full new round-robin. `tournament-results.json` remains the historical v0.17 baseline. Run `npm run tournament:balance -- 100` for larger targeted tests or `npm run tournament -- 100 4` for a fresh full round robin. Don't reuse v0.17 tournament rows as current results: two SP recipes changed.

Tests run: core rules/card smoke cases, preset routes, deck audit and targeting, progression, campaign deck validation, new starter/legacy save preservation, SP bounce regressions, journey, card intel, AI, HTTP multiplayer and account/restart integration. Frontend scripts syntax-checked; full browser and Docker build not run.

# v0.17 — distinct Android campaign opponents and deck tournament

Campaign stages retain their original IDs and unlock order, so saved progress remains compatible. Android 8 now uses weaker Android 19/20 prototypes and supporting fighters; Android 18 uses Android 16–20 without Cell; Android 17 has a separate aggressive variant; Cell has separate evolution and Cell Games lists. The player-accessible Android preset and card collection are unchanged. The supplied catalogue does not include Android 8 himself.

The updated round-robin used 18 unique decks (25 opponents), 20 matches per pair, 10 from each starting position, Standard AI on both sides, and the existing engine. 3,060 completed battles, zero unresolved games. Results reuse unchanged-deck matchups from v0.16; changed-deck matchups were simulated afresh. This is a deck-strength benchmark, not a test of the campaign's actual mixed AI difficulties, and 20 per pair is not sufficient to confidently separate close rankings. Campaign order is deliberately unchanged pending balancing decisions.

To run a larger tournament locally: `npm run tournament -- 100 4 > tournament-100.json` (100 matches per pair, four workers). The JSON file includes deck definitions and head-to-head outcomes. Use a clean CW_DATA_DIR if running outside the development directory.

Regression: `npm run test:campaign-decks` verifies composition and compatibility for all six affected stages. The core rules, journey, preset, progression, multiplayer and AI tests also passed. Dockerfile updated to include the new campaign module; Docker itself was not built in this environment.

# v0.16 — vending-machine reveal correction

Successful pack purchases now immediately open a viewport-centred dialog rather than placing the animation below the shop. A charged capsule opens into a large animated card reveal with rarity-coloured rays, ownership/duplicate labels and a progress indicator. Reveal next, Reveal all and review controls are available. The result grid uses explicit card widths and original aspect ratios, with two columns on phones and four on desktop. Card Info is accessible in the dialog. Closing and reviewing the latest pack does not issue another purchase or charge; cards are granted by the server at purchase time. Latest pack review is retained for the current page session only. Reduced-motion preferences disable the animation.

No changes to economy, game rules, accounts or saved data. Core, progression and intel tests passed. Chromium browser fixtures exercised actual pack purchases through a local backend at 1440×900, 390×844 and 375×667 and verified the full eight-card grid, real artwork dimensions, visible dialog bounds, inspection, and review without further charges. Native Safari and real-device testing remain outstanding.

# v0.15 — viewport summons, card layout, accounts and match restoration

The battle view is bounded by the dynamic viewport rather than a fixed 600px minimum. The hand remains on screen and scrolls horizontally if necessary. Card artwork uses an explicit width and aspect ratio, with separate Info buttons; mobile hand taps still open card Info before playing. New summon feedback shows a large, centred card with a short energy-ray animation, separate SP styling, and a queue for simultaneous appearances. Off-field effect choices including SP selection also open in the viewport centre. The interface respects reduced-motion preferences. The original summon and battle rules are unchanged. State polling can still combine rapid changes or miss a unit summoned and removed within a single transaction.

Optional username/password login is under Profile. Link your existing profile rather than creating a new one; passwords are salted and hashed with scrypt and account attempts are limited. Use HTTPS before sending credentials to a remote server. The existing private recovery key is still supported, and deck backups remain manual. This is a small private-server account implementation, not a production identity service: no email reset, MFA or token revocation. Active rooms, pending effect choices and replay frames are stored in the existing data directory and restored on restart, including scheduled AI turns. The original match session in the same browser tab is needed to reconnect. Rooms still expire after 24 hours of inactivity. Existing saved progression is retained; back up the data volume before deployment.

Tests: `npm run test:restart` verifies password login, rejection of incorrect passwords and resuming an online match after a server restart. Core, intel, multiplayer, solo, journey and progression tests pass. Browser checks used a real backend through a local fixture at 1440×900, 390×844 and 375×667, verifying card dimensions, viewport bounds and centred summon artwork. Direct browser navigation is blocked in this environment; real iOS Safari and short landscape layouts have not been verified. Ranked matchmaking and WebSocket transport remain future work.

# v0.14 — card intelligence, safe touch controls, series packs and cosmetic rewards

- Card Intel explains all innate and dynamically granted abilities supported by the reconstructed engine, including attack restrictions and Surge. Repeated symbol requirements are counted individually; Gohan (Great Saiyaman) #1015 requires two Purple symbols. Current requirements show owned/needed counts and met/unmet indicators for common public field, symbol, bank and energy conditions. Hidden opponent zones and unrecognised conditions remain neutral. Current status is not a historical record of an on-appearance effect. The server remains authoritative and now logs when a conditional recipe is skipped. The Gohan rule itself already worked; regression tests verify both the one-symbol failure and two-symbol success.
- On touch screens or narrow displays, tap any normal hand card to inspect it, even when it cannot be played. Play/summon requires a separate explicit action in the Info dialog. Field and mulligan cards retain separate larger Info buttons. Desktop direct play remains unchanged.
- Four new series-specific eight-card packs (BS, C1, C2, C3); BS costs 160 coins and the other three cost 220. Each guarantees a Rare-or-better final card from its own series; BS has only Normal and Rare collectible cards. CB3 contains support tokens only and is excluded. Existing all-series packs and tickets retain their original prices and rates.
- Six new campaign/level-gated cosmetic options: three mats and three sleeves. Existing cosmetics remain available. Unlocks are enforced by the server and use existing saved campaign/XP data. No save migration or reset is required.

Run `npm run test:intel` for the added regression tests. Rules, revision, progression, journey, presets, multiplayer, solo, pacing and AI tests passed. The touch UI was exercised in a Chromium mobile fixture using a test bridge to the backend; direct browser navigation is blocked by the environment. Original-game ability semantics remain reconstructed, not fully verified. Cosmetic design, series pack costs and odds are custom. Accounts, ranked matchmaking, WebSockets and persistent live matches remain future work.

# v0.13 — Saga campaign, missions, XP and deck backups

Training now contains the original 12 opponents plus a separate 13-stage story route spanning Saiyan, Namek, Android, Majin Buu and Ultimate Challenge chapters. The first story battle can be played immediately; subsequent stages unlock sequentially. Original training IDs and saved progress are unchanged. Story opponents use reconstructed themed variants of existing decks, not official campaign decks. All stage decks pass the static compatibility audit. First clears grant coins and a pack ticket, and chapter achievements can be claimed in Profile.

Eligible non-tutorial, non-sandbox battles (at least three rounds, not ended by concession) award 100 XP for a win and 25 for a loss. Each 500 XP unlocks another level. Existing wins/losses seed the starting XP. Daily and weekly missions reset at UTC day boundaries and Monday UTC, respectively; claim rewards from Profile. Progress is tracked server-side, and duplicate reward claims are rejected. Economy amounts and XP thresholds are custom balancing decisions.

Profile now has explicit **Upload local decks** and **Download server decks** actions. Restore the same profile recovery key on a second device before downloading. Uploads support up to 60 validated saved decks, including incomplete drafts and locked-card blueprints. Server revisions prevent stale concurrent writes, and downloads retain a local recovery copy of the replaced library. This is manual synchronisation, not automatic live sync or account/password authentication. Card ownership is unchanged and still enforced in battle. Keep the recovery key private. Existing browser decks and progression data are not erased on upgrade; retain the existing Docker volume.

Run `npm run test:journey` for campaign validation, stage unlocking, XP, mission rewards, backup authentication, persistence and revision checks. Core rules, progression, multiplayer and solo integration also passed. Chromium navigation was blocked by the environment; live UI playtesting and Docker build were not completed. The remaining roadmap includes full gameplay fidelity, account login, ranked matchmaking, WebSockets and active-match persistence.

# v0.12 — battle feedback and deck tools

Optional synthesized sound effects (off by default), adjustable volume, optional attack confirmation (on by default), and SP summon announcements. Deck tools include favourites, import/export codes, opening hand samples, series collection progress, and a heuristic owned-card deck completion tool that saves a separate deck. Compatibility warnings remain advisory. The mobile catalog uses two columns on narrow screens. A web app manifest and network-only service worker allow supported browsers to install the game over HTTPS; online connectivity remains necessary. Existing progression and deck storage are unchanged. Ranked matchmaking, new saga campaign, accounts, cross-device sync, music, and other roadmap items are not part of this release. No additional original-game rules were verified in this UI update. Browser navigation was blocked in the test environment; automated engine, progression, multiplayer and solo tests passed, but real-device interaction and PWA installation remain unverified.

# v0.11 — collection polish, better vending animations, mobile-friendly screens

The deck workshop collection browser now uses a denser card-tile layout with clearer ownership, in-deck counts, craft costs and add controls. The deck overview remains pinned on larger screens and stacks cleanly on smaller screens. Navigation, filters, shop panels and collection tiles have been adjusted for tablet and phone layouts, including a collapsible header menu.

The card vending machine now uses a staged pack-opening flow instead of an instant dump of results. Opened packs appear in a themed reveal panel with a capsule-style header, per-card flip animation, step-by-step reveal controls and a full reveal option. This is a client-side presentation upgrade only; drop rates and progression logic are unchanged.

This release focuses on UI and responsiveness. Gameplay rules, AI and progression rules are unchanged from v0.10. Automated rules, progression, multiplayer and solo tests all still pass. Live end-to-end browser testing across a broad range of real devices remains limited, so some additional spacing or touch-target polish may still be worthwhile after local testing.

# v0.10 — Card collection, training and progression

**Progression is mandatory for normal solo and online battles.** A new server-backed profile receives only the 30 cards of the corrected Classic starter (25 regular, 5 SP), 200 coins and one standard pack ticket. A themed preset is a deck blueprint, not a grant of cards. Older browser-local decks remain as editable blueprints; an owned starter is selected if necessary. The builder defaults to owned cards, and both the client and server enforce actual owned copy counts. Card data and artwork for all 508 definitions remain bundled; 500 are collectible and eight Support cards are effect-generated tokens. Regular cards allow up to three identical copies, SP up to one (retained assumption; original SP duplicate limit unverified).

## Economy

- Single card: 30 coins; standard eight-card pack: 200 coins or one pack ticket; rare pack: 300 coins; premium pack: 450 coins. The final card of rare/premium packs is guaranteed Rare or higher. Standard rates 75/20/4/1 (Normal/Rare/SR/Legendary), rare final 0/85/12/3, premium first seven 66/25/7/2 and final 0/75/20/5. The guide reports the higher-rarity rates and pack sizes; standard Normal/Rare split and costs are recreation balancing assumptions.
- Excess copies automatically convert into 10/40/200/700 card points by rarity, including normal duplicates (a convenience change from the original, which did not dismantle normals). Crafting individual cards costs 100/300/1000/3000 CP. Pulls are server-random; no real money, purchases, or monetisation.
- Normal completed solo victories earn 120 coins, online victories earn 100. First campaign wins award 160–380 coins and one pack ticket, repeat wins 100 coins. No currency for concessions, very short battles, or sandbox matches. Win/loss counts are recorded even if no coins are earned. First tutorial win awards 80 coins and one pack ticket. Daily login reward 100 coins (UTC day), five milestone missions. Rewards are committed once per match, not accepted from clients.

## Training and battle features

Twelve original-inspired sequential campaign stages across Beginner, Intermediate, Advanced and Expert. Opponents use compatible preset decks and character-inspired names/portraits; the exact original opponent lists and progression were not available. Expert AI evaluates a bounded second action for the best candidate moves; not an exact original AI. Four sequential guided practice matches explain opening hands, combat, symbols/bank and SP effects; they are ordinary matches with contextual tips, not scripted reproductions of the original four tutorial scenarios. Sandbox allows starting energy 1–10, optional owned starting fighters (up to six), no rewards. All these modes use the same existing reconstructed battle engine. The campaign UI uses supplied card art as portraits; not official character portrait assets.

Attack previews display estimates before other effects; blocked/condition-limited cards show why they cannot be played. Effects are recorded in the battle log. Draw/symbol pulse effects and energy overflow display are added. Last 10 completed matches have public-board action replays (up to 350 snapshots; hidden cards stay hidden). Four mat colour themes, four sleeve colours (visible on hidden opposing hand), and owned character icons. Profile includes missions and battle records. No ranked matchmaking, leaderboards, monthly tournaments, platinum currency or real-money purchases in this release.

## Persistence and deployment

Rebuild with `docker compose up -d --build`. New named Docker volume `cw_progression` stores server profiles in `/app/data/profiles.json`. Do not run `docker compose down -v` unless you intend to erase progression. For direct Node use `CW_DATA_DIR=/path/to/save node server.js`, default `./data`. Back up this directory/volume. Profiles use a random private bearer recovery key saved in browser localStorage; use Profile > Recovery key to back it up and Restore profile to reuse it on another browser. Never share this key; use HTTPS behind the reverse proxy. Deck library is still browser-local. No email/password login or cross-device deck sync. Existing v0.9 live matches cannot survive server restart. Single-server file store only; not intended for multi-instance production use. No rate limiting or competitive abuse audit.

## Tests

`npm run test:progression` verifies starter inventory, copy enforcement, locked cards, pack purchases, duplicate conversion, crafting, stage unlocks, reward idempotency, missions, daily reward, sandbox no-reward and persisted profile reload. Existing engine, preset, revision, HTTP multiplayer, solo and AI simulations were also run. Chromium UI verified via isolated harness forwarding requests to a real local backend (direct browser navigation blocked by environment): profile bootstrap, pack reveal, collection ownership filters, campaign entry and replay viewing. Full end-to-end direct browser navigation and campaign playthrough remain unverified. No original engine or video tutorial assets are included. Earlier gameplay fidelity limitations still apply.

References: https://primagames.com/gaming/dragon-ball-card-warriors-guide/2 ; https://primagames.com/gaming/dragon-ball-card-warriors-guide/6 ; https://primagames.com/gaming/dragon-ball-card-warriors-guide/7

# v0.9 — Deck compatibility, battlefield targeting and opening rules

- Deck workshop automatically checks the current custom deck for missing SP summon targets, unreachable SP cards (including chained summons and instant appearances), limited symbol sources, typed draw/discard/appearance targets and selected printed group requirements. Warnings link to card details. The checker is advisory, not a proof that all effects can resolve; dynamic generation, recovery, opponent interactions, exact timing and unusual requirements can change availability. It does not block legal decks. All seven supplied presets pass the static checker. `public/audit-recipes.js` is generated from `effects.js`; regenerate it if recipes change.
- Target choices include exact unit IDs, card IDs and printed effect descriptions in the server's private pending-choice response. If all options are visible field units or leaders, eligible targets highlight and the effect is displayed in the centre strip; the normal Info buttons remain usable. Off-field choices and targets created in an uncommitted transaction retain the choice overlay. A single mandatory legal target is still resolved automatically. The server remains authoritative and validates the selected key.
- Opening hands are three cards for the first player and four for the second (user-supplied in-game tutorial screenshot). Both can replace any number of their opening cards once. The first player skips their first draw; the second draws normally on their first turn and starts with one bank energy, per the Prima guide. Direct summon effects on an already full destination field are skipped, including their condition consumption and follow-up effects; effects that first free field space are handled separately by existing recipes.
- Cross-checked against the supplied tutorial, Prima Games guide pages 2–5 and the official Card Warriors overview trailer transcript. Existing reconstructed combat, keyword and complex effect semantics still need original-game verification; this is not a claim of full fidelity. Tests: core, HTTP multiplayer, solo, AI simulation, presets and `npm run test:revision`. Chromium fixture verifies custom-deck warnings, inline targeting, card inspection, exact choice keys and off-field fallback; a full live browser match was not tested.

# v0.8 — Readable AI turns and compatible presets

Solo matches default to **Relaxed** speed. Choose Relaxed (1.5 s between actions, plus 1.05 s of attack anticipation), Normal (950 ms between actions, plus 650 ms of anticipation), or Fast (550 ms between actions, plus 350 ms of anticipation) in the lobby before starting a match. These are server delays; AI calculation and network polling can add latency. During anticipation the attacker glows, the target is highlighted, and the battlefield names both fighters. The server then resolves the attack using the existing rules. Beam positioning uses the previous battlefield geometry so a KO does not redirect the attack to the leader. The next action is delayed so the damage animation can be seen. Online multiplayer timing is unchanged.

All seven bundled decks have been audited for compatible SP targets, named draw targets, symbol supply and character combinations. Classic now includes Frieza (1st Form, cost 4) and Vegeta (cost 3), matching Harbinger of Doom and Back in a Body. The Frieza event still requires an energy limit of at least 4. Goku no longer includes an SP with unsupported colour requirements; Vegeta has matching targets and fewer opponent-specific effects; Androids has extra blue/green symbol sources; Fusion has additional Goku and SP recovery support; Special Forces has more regular fighters and recovery; Tactical Master has compatible SP effects and more regular fighters. The lists are designed for structural synergy, not guaranteed activation on every draw or competitive optimisation. Effects can still be unavailable until their field, symbol, energy, graveyard, timing or other requirements are met, and a finite SP reserve can be exhausted.

On first load, saved decks whose card multisets exactly match a previous v0.7 preset are updated to its corrected counterpart, retaining their names and IDs. Decks with changed card contents are not overwritten. The updated defaults also apply to the computer. The engine's effect recipes and core combat rules are otherwise unchanged.

Tests: `npm test`, `npm run test:integration`, `npm run test:ai`, `npm run test:solo`, `npm run test:presets`, `npm run test:pacing`. The new preset suite checks 143 per-deck effect entries for supported dependency patterns, exercises 26 summon routes, verifies all 35 SP deck slots are reachable, and simulates a complete match with each preset. The pacing test observes server-side attack anticipation and the subsequent cooldown in a live HTTP match. Chromium fixture checks verified highlight/KO beam rendering and exact-match deck migration. Full live browser playtesting and competitive balance testing are not complete. The underlying reconstructed effect semantics remain subject to the earlier fidelity limitations.

# v0.7 — Deck lab and compact combat cards

Guard, Swift, Rush, Piercing Strike, Natural Recovery, Overpower, Negate Damage and other server-reported abilities use a uniform badge strip. Cards reserve the same space for badges whether or not they have abilities; Guard no longer shrinks the artwork or adds a full-height hand border. Multiple abilities show icons with full names available on hover and in Info. Hand card size now follows available height and the Info button sits with the card rather than at the bottom of the hand zone.

The deck workshop supports multiple named, locally saved decks, automatic saving, duplication, deletion, and selection in the lobby. Existing single-deck saves are migrated on first launch. Creating a preset makes a new independent deck. Decks are stored in the browser, not synced across devices. The active complete deck is used for solo and online matches; an incomplete draft still uses the default starter, as stated in the lobby. The workshop shows regular/SP capacity, card counts, average energy, energy curve, character symbol distribution, estimated SP enablers and grouped card-copy controls. Filters include type, energy, rarity, symbol, character group, ability, printed effect type, SP summon, instant appearance, set, search and addability. Sort by energy, name, rarity, attack or HP.

Six themed decks (Goku, Vegeta, Androids, Fusion, SP summons and events) are supplied in `public/presets.json`, in addition to the original starter. All pass server deck validation. These are hand-curated fan lists, not original official or competitively optimised decks. Printed-effect filters and the SP enabler count are text-based indicators, not guarantees of summon eligibility. Rules and AI are unchanged. Browser UI was checked with a seeded fixture, not an end-to-end live server session.

# v0.6 — SP screens and live requirement cues

The SP deck, Instant Appearance and graveyard dialogs now use a more complete full-panel layout instead of the basic card grid. The SP deck screen shows total SP cards, how many are currently summon-ready, and highlights summonable cards. Summon-ready SP cards can be summoned directly from the SP screen. Instant Appearance cards use the same richer browser and can be activated from that screen.

The effect-choice overlay is also improved: when the server offers card-based choices, the player now sees card previews instead of plain text buttons. This is especially useful for SP summon selections and other card-target prompts.

The card information dialog now renders effect requirements as structured badges. Colour ownership requirements such as **Yellow owned** show the colour symbol and a live pass/fail state when viewed during a match. Bank and energy-limit requirements also display live status when they can be evaluated from the current game state. The original raw requirement text is still shown underneath so you can compare it with the source data.

This release changes the browser UI only. The gameplay engine and AI are unchanged from v0.5. Automated engine, multiplayer, solo and AI tests all still pass. A full live browser playtest remains outstanding in the authoring environment, so visual polish may still need a final pass after you run it locally.

# v0.5 — Guard and card information

Guard cards now have a blue shield banner and illuminated border, based on their current abilities (including Guard granted or removed by effects). The card intelligence dialog displays larger artwork, current field stats and hand costs with base values, readiness, rarity, groups, symbols, abilities and original effect descriptions, timing and requirements. SP and graveyard browsers support back navigation from card details. The layout adapts to narrow screens. No changes to the gameplay engine or AI in this release. Browser UI checks used a seeded battle fixture; live server browser navigation was blocked by the environment.

# v0.4 — Tournament arena and computer opponent

Choose **Fight computer** in the lobby (Standard or Casual), or create/join an online room as before. The bot uses the starter deck, automatically chooses its mulligan, evaluates legal plays, bank unlocks, attacks, instant appearances and effect choices, and takes its turns on the server. Standard chooses the strongest move according to a heuristic board evaluation; Casual sometimes selects another positive-scoring move. It is not a trained AI or an exact recreation of the original computer opponent. Candidate effects are simulated through the existing rules engine; choices and search depth are bounded. The computer may make suboptimal plays. Human and computer moves both use the same engine; only the human session token is returned. A rules error that prevents the bot from ending its turn forfeits the bot match rather than leaving it stuck.

The full-height arena has six slots per side, health bars, energy orbs, symbol counts, hand, SP/instant dialogs, a battle log, optional browser fullscreen, turn announcements, summoning pulses, ki beams, damage/healing numbers, and bank effects. Card art and the supplied comic background are bundled. Animations reflect observed state changes; rapid network updates may combine or skip intermediate visual effects. Reduced-motion preferences disable animation. The game uses 400 ms state polling. On very short screens the minimum arena height is 600 px. The arena is designed primarily for desktop and landscape play.

Tests: `npm test`, `npm run test:integration`, `npm run test:ai`, `npm run test:solo`. AI simulations cover six complete matches with the starter deck; solo HTTP integration checks autonomous turns and private opponent hands. Browser layout was verified with a seeded fixture and supplied art in Chromium at desktop and mobile sizes; local browser navigation was blocked by the environment, so full live browser playtesting remains outstanding. Existing v0.2 reconstructed rules and their limitations still apply. No original game-engine code or original battle animations are included.

# v0.3 — Layered card artwork

All 508 supplied illustrations are bundled as alpha-preserving WebP files (quality 92, original resolution). The original PNGs remain in your `card.zip`. Generator assets are in `public/images/layers/`. The browser composes each card from artwork, frame, cost, digit sprites, symbol and ability icons, using the supplied generator coordinates. Current hand cost and field attack/HP/abilities use the server state. Static card details show base stats. Shine sparkles are not animated. This release changes presentation only, not the v0.2 rule approximations.

# Dragon Ball Card Warriors — unofficial browser recreation, v0.2

This is an independent, self-hosted fan implementation, not the original Bandai Namco game or service. It uses the supplied card catalogue and reconstructed gameplay. No original game code is bundled; user-supplied artwork and generator layers are included.

## Run it

Requires Docker with Compose, or Node.js 22+. From this directory:

```sh
docker compose up -d --build
```

Open `http://SERVER_IP:8080` in two browsers or two separate browser sessions. Create a room, share the six-character room code, and join from the other browser. Build and save a 25-card main deck and five distinct SP cards in the deck workshop or use the included starter deck. Each player confirms the opening hand before battle. The game is turn-based; select your attacker and then an opposing unit or the leader. When an effect needs a choice, select one of the server-provided options. SP cards are summoned through effects or eligible Instant Appearance activations, not directly from the SP deck. Unlock the bank using its button.

No dependencies are required to run directly:

```sh
node server.js
```

To use a different port locally: `PORT=9000 node server.js`. Behind a reverse proxy, use HTTPS and proxy all paths to the HTTP container port. The client uses regular same-origin HTTP requests, with polling every 400 ms; no WebSocket support is required. The game is accessible to anyone who can reach the server; restrict access to trusted friends or a VPN for now. Rooms are kept in memory and expire after 24 hours of inactivity. Restarting the server loses active matches. A session token is held in the browser's session storage; do not share it. No account, ranked matchmaking, public lobby, persistent match history, reconnect after server restart, production rate limiting or competitive anti-cheat audit is included. The server validates legal actions and does not accept client-supplied changes to stats. Opponent hands and SP identities are kept private. Pending choices are transactionally replayed using a server-held keyed random stream; clients cannot change an action once a choice is requested except to concede.

## Artwork

Artwork is already bundled in `public/images/cards/`. Compose bind-mounts this directory read-only. Supported filenames are `C_<id>.webp` and `C_<id>.png` (fallback). To replace an image with the original PNG, remove its WebP counterpart. Generator layers are stored separately. The 508 original records are in `public/cards.json`. Support cards are generated by effects and are not main-deck cards.

## Reconstructed rules

The deck limits, 30,000 starting leader life, six-character field limit, increasing energy limit (1–10), opening hand of three with one mulligan, randomly selected first player, second player's starting bank energy, end-of-turn banking, once-per-bank unlock (with card-based restoration), end-of-turn deck-out, direct leader attacks, Guard, Swift Attack restrictions, event discard and symbol pools are based on the publicly available gameplay guides. Character appearance effects, persistent auras, KO versus destruction, stat changes, targeted and random damage, SP summoning, support tokens, fusion, cost reduction, conditional symbol use, card searches, discards, temporary effects, control and instant appearances are represented in the server rules engine.

`effects.js` maps every supplied effect entry to a recipe or continuous/triggered hook by original card ID and zero-based effect index. `engine.js` implements their execution. Complex effects have been interpreted from the card descriptions rather than copied from an original game engine. No manual stat editor or unrestricted SP summoning is available. The recipe language is intentionally small and can be edited as original interactions are verified.

### Important fidelity limitations

This is **not a verified 1:1 clone**. All 500 printed effect entries are mapped, but individual semantics and every interaction have not been validated against the original game. In particular, the original detailed rulebook was not available in the public sources examined. Counterattack damage, Rush (implemented as up to two attacks, including leader attack on appearance), Overpower (Guard bypass), Piercing Strike (excess damage to leader), Natural Recovery (restore HP at own turn start), Negate Damage, Surge thresholds, KO versus destruction, temporary control return, symbol/bank condition edge cases, mandatory target availability, timing of effects on simultaneous defeat and exact effect ordering are reconstruction assumptions. Surge currently checks the available/maximum energy at appearance and applies the printed Saiyan graveyard reductions; this may not be the original formula. Stat restoration, support-token stats and some ambiguous text use the supplied database. Optional multi-SP selection and no-target effects are simplified. Some triggered conditions and compound interactions can differ from the original. The test suite is a starting point, not a proof of semantic accuracy. No full visual browser playtest or Docker build was performed in the authoring environment.

## Testing

```sh
npm test
npm run test:integration
```

The test suite checks all 508 definitions, coverage of all 500 effect entries, 401 executable recipe smoke cases under synthetic fixtures, opening hand/mulligan, energy progression, banking, direct SP rejection, Guard, KO symbols, targeted effects, private hands and turn enforcement. The separate integration test starts a local HTTP server and exercises create/join, authentication, mulligan, normal plays, turn transitions and rejection of forbidden actions. Smoke cases only establish that execution completes, not that every possible card interaction is correct. No external internet or API is required at runtime.

## Sources

- Original supplied `index.zip` card records (converted into `public/cards.json`).
- Prima Games, *Dragon Ball Card Warriors – How to play, tips, and strategies*, pages 2–5: https://primagames.com/gaming/dragon-ball-card-warriors-guide/2 ; https://primagames.com/gaming/dragon-ball-card-warriors-guide/3 ; https://primagames.com/gaming/dragon-ball-card-warriors-guide/4 ; https://primagames.com/gaming/dragon-ball-card-warriors-guide/5
- Public card catalogue: https://dragonball-card-warriors.github.io/
- Bandai Namco official announcement: https://en.bandainamcoent.eu/dragon-ball/news/dragon-ball-card-warriors-mode-available-now-dragon-ball-z-kakarot

The original card names and artwork are associated with their respective rights holders. This is an unofficial fan project; only use artwork you have permission to use.

### v0.20 — menu and collection usability
- End-of-match navigation returns to the training campaign for campaign/tutorial/sandbox battles and to the lobby for ordinary/online battles. AI rematches retain the opponent/mode and pace.
- The current menu is remembered per browser tab; reload resumes unfinished battles only when the battle page was selected, and completed sessions return to a menu. Existing profile and match storage is unchanged.
- Collection cards have explicit minimum grid widths, separate Info/Add controls and a full-width craft action. Smaller displays collapse the deck overview. Base is the display name for the internal BS series code.
- Pack odds use the actual server-supplied weights, with separate final-card odds when applicable. No changes to prices, rewards, odds or card rules.

## v0.21: Challenges and Play menu

- The Play page replaces the separate Lobby/Battle navigation entries; an active match has a Resume battle button. Player name editing is under Profile.
- The dedicated Challenges page contains six daily and ten weekly objectives (including the existing two daily/two weekly goals), plus permanent achievements and milestones. Four additional daily objectives and three additional weekly objectives rotate deterministically. Goku, Goku attack finish, Android-only, Saiyan-only and printed-cost <=4 challenges are available every week.
- Daily periods reset at 00:00 UTC; weekly periods reset at 00:00 UTC on Monday. Claim before the period ends. New challenges start tracking after the update, not retroactively.
- Restrictions use the server-validated starting deck (25 main + 5 SP), even when cards have been played or moved. Android/Saiyan/Frieza Force restrictions apply to all fighters, with events allowed; the cost/series restrictions apply to all 30 cards. Existing active matches created before v0.21 may lack the starting-deck snapshot or summon/event counters.
- Qualifying battles follow existing reward eligibility (round 3+, no concessions, no tutorial/sandbox); Goku/Vegeta finish objectives require attack-attributed lethal leader damage (including piercing damage), not deck-out or event damage.
- Claim confirmations show a modal with the actual increase in wallet balances after server success; reduced-motion preferences are respected.
- Run `npm run test:challenges` for regression coverage.

## v0.22 — Original starter list

New profiles receive the exact supplied 25-card regular deck and five-card SP reserve, including two copies of 1145 (Krillin, Yamcha & Tien). The previous custom Base starter is retained as a blueprint and fallback for existing profiles. Campaign opponent lists and existing ownership are not modified. The profile's initial portrait now uses an owned Gohan card.

The supplied starter establishes that SP duplicates are legal. As the true maximum was not supplied, the current implementation permits up to two copies of any SP card (five SP slots in total); the three-copy regular limit is unchanged. This is applied to validation, ownership caps, pack salvage, crafting, deck building/import and saved library validation.

Five numerical discrepancies in the supplied card definitions were corrected globally by ID: 1125 HP 14000; 1217 cost 2; 1153 attack 6000; 1180 attack 6000; 1202 cost 5. Existing catalogue display names, groups, rarity mapping and effects are retained because the starter data does not include effect descriptions or a verified rarity mapping. The old balance simulations predate these numerical changes.

Regression checks cover exact starter composition, duplicate SP ownership/crafting, deck backup, summoning both copies independently, existing profiles, campaign validity, core rules, preset compatibility, progression, journey, challenges and HTTP integration/restart. Browser and Docker build not run.

## v0.24 — Confirmed hand limit and opening bank

The ten-card hand limit is confirmed by the user and unchanged from v0.23. The second player now starts with 2 banked energy rather than 1, while the first starts with 0 (interpreting the provided tutorial screenshot showing first-player bank 0 and second-player bank 2). This applies to all ordinary matches including free-battle tutorial 4. Tutorial 1 now matches that opening split; later guided lessons retain their controlled mid-battle setups. Existing active matches are not retroactively modified. Previously saved tournament results predate this change. Core gameplay, guided tutorial, tutorial HTTP integration and multiplayer HTTP integration tests passed. Native-browser and Docker build not rerun.

## v0.25 — Scripted retail-based tutorials

- Uses all eight original PC/NPC tutorial deck lists extracted from `retail-data.zip` and the original English tutorial instruction strings, saved in `public/retail-tutorials.json`.
- Lessons 1–3 enforce the entire reconstructed route through victory (15, 31, 22 committed scripted actions, respectively, excluding the automatic NPC mulligan). Player actions/targets are validated on the server; NPC moves and draw ordering are fixed. Lesson 1 teaches character combat and leader attacks; lesson 2 requires full redraw, Dende's buff, Special Beam Cannon, Guard and Burter's Swift; lesson 3 requires redraw, saving/unlocking energy, Emergency Contact, Goku's KO symbol, The Battle for Earth and Trunks' symbol effect. Lesson 3 has a custom scripted finish after the original text says the remainder is unscripted. Lesson 4 intentionally remains a free battle with the original loan decks and fixed first-player assignment, matching the retail text. Guide progress persists through reconnects; version-1 saved tutorials use the previous implementation until completed or restarted.
- The exact `DT_BattleTutorialParam`, `DT_OfflineTutorialConfig` and `DT_OfflineTutorialNPCActions` rows were not retained in the uploaded export, although its index confirms 69, 4 and 4 decoded rows. The action sequences, some NPC decisions, lesson 2/3 enemy LP and final scripted finish are reconstructed, not verified retail parameters. In a subsequent export retain these and `DT_CardAbilityOfflineDataParam` (718 rows), the practice opponent/reward and AI preset tables.
- The loaned decks are trusted internal data and may contain fewer than five SP cards or three copies of an SP card, as seen in the retail tutorial NPC lists. User deck limits and ownership validation are unchanged.
- The retained `DT_TCGSystemConfig` binary confirms initial hands 3/4, initial bank 0/2, normal starting LP 30000, energy cap 10, bank cap 99, hand cap 10 and field cap 6. Bank cap 99 is newly enforced. Retail card rows confirm Goten #1027 HP 6000 and Special Beam Cannon #1253 cost 2 and KO of a regular character only; corrected these two cards. Other card definitions, player collections, campaign lists, and reward economy are not replaced yet.
- Tests: all three scripted routes completed through the real HTTP server and in engine regressions with both initial mulligan orderings; wrong target/action rejection, tutorial completion, opening hand/overflow, bank cap, core rules, campaign/ownership, preset, progression, AI, pacing, multiplayer and restart tests pass. Chromium fixture click-through verified the early lesson 1 sequence at 1440×900, 390×844, 375×667. Native Safari and a Docker image build were not run.
