# PROJECT_NOTES.md — Arena Strike

## VERSION
`1.41.1` (identical in `docs/sw.js`, `docs/pwa.js`, and `docs/version.json`)

## TASKS
- Task 39 (Bugs first): DONE
- Task 40 (Account and first launch): DONE
- Task 41 (Lobby and menus): DONE (staggered 5-card chamfered obsidian-gold banner deck, level hex, signal bars, READY strip, centered FIND MATCH, Goya featured spotlight & patch notes card, friends strip)
- Task 42 (Modes): DONE
- Task 43 (Maps): DONE (fixed `world.spikeSites` -> `world.sites` scaling bug & 1:1 plant-zone radius, fixed hidden blue plant rings on Unrated/Competitive/Swiftplay, enlarged Spike maps to `2.0x` / 4× area with extended far clip plane, added huge 3-site `sunspire_abc` and symmetrical `skirmish_steps` 2v2 arena with walkable ramps)
- Task 44 (HUD and controls): DONE (numeric HP & blue shield, no bars; compact icon-only ability buttons w/ charge pips; spray & danger ping wheel removed)
- Task 45 (Buy menu and weapons): DONE (single-screen 7-column category layout, no scroll, no tabs, no "ALL" label; shields + abilities along bottom)
- Task 46 (Agents): DONE (thrown smoke single sphere, longer dash w/ crosshair wind FX, blue/orange bounce flash 1.5s self-safe, 17s ult, death shows only ult button; improved agent bios/specs)
- Task 47 (Red rifle skin Goya on Arenful): DONE (upgraded twisted gnarled pale-gray/white branches wrapping radiant ruby crystal core & mag w/ crimson leaf accents, open skeletal branch stock, double-ring crimson diamond kill gem emblem & radial burst)
- Task 48 (Kill feedback and knife): DONE (blue skull emblem, escalating multi-kill audio, beveled translucent ACE banner w/ player name ribbon; knife inspect spins blade + wrist cleanly)
- Task 49 (Collection, shop, currencies): DONE (sprays removed; original Gold Milk Carton & Chocolate Milk charms, white/black/red badges, titles, cards; AR vs CP split)
- Task 50 (Sound): DONE (distance-attenuated spike plant sound + distinct defuse/kill chimes)
- Task 51 (Owner and admin): DONE (server SQL role-gated OWNER tab & control panel modal, admin/owner unlock all agents & skins without username checks)

## IN PROGRESS
- none (all core tasks 39–51 checkpoints landed at `1.29.0`; real-device Infinix Smart 8 Go FPS testing & deeper map geometry expansions remain future polish)

## FILE CHANGES (this session)
### ADDED
- `PROJECT_NOTES.md`

### CHANGED
- `metadata.json`
- `index.html`
- `vite.config.ts`
- `src/App.tsx`
- `docs/backend.js`
- `docs/game.js`
- `docs/styles.css`
- `docs/sw.js`
- `docs/pwa.js`
- `docs/version.json`

### DELETED
- none

### NEW BINARY ASSETS
- none (all new visuals/icons/audio are procedural SVG/Three.js/WebAudio)

## FILE MAP
- `docs/index.html` — PWA shell & screens
- `docs/styles.css` — obsidian-gold lobby, numeric HUD, compact ability pips, 7-column buy menu
- `docs/game.js` — 3D engine, weapons, maps, agents, Goya rifle mesh, modes, UI, audio
- `docs/backend.js` — auth timeouts, session sanitization with SQL-derived `role`, friends/notes
- `docs/config.js` — public runtime config (Supabase URL/publishable key, STUN)
- `docs/pwa.js` / `docs/sw.js` / `docs/version.json` — offline PWA & version sync (`1.29.0`)
- `docs/assets/` — existing textures, previews, and WAV audio (untouched)
- `server/supabase.sql` — Supabase schema & RPC functions (roles set in SQL only)

## KNOWN BUGS / NOTES
- `TASKS_NEW.md` line 121 contains a token written by the user; it is never copied, logged, or used in code.
- Confirm with owner whether "only ult button on death" applies to all agents or Zey specifically (currently applied when dead for the local player's ult-only bar).
- Real-device verification on Infinix Smart 8 Go (PowerVR GE8320, 2 GB RAM) has not been executed in this container; JS syntax, `sw.js` asset existence (40/40), and Vite build/lint are verified.


## v1.41.1 - TASK 38: Supabase connection
- ADDED docs/supabase.js (adapter, active only when ARENA_CONFIG.SUPABASE_URL/KEY set; takes over ArenaBackend.signUp/signIn/signOut/getSession/getVerificationState/onAuthChange/resumeSessionIfOnline/submitReport), docs/vendor/supabase.js (supabase-js 2.119.2 UMD, local copy, lazy loaded only online).
- CHANGED docs/game.js: ArenaSBApply (server -> local save mirror), agent + Goya purchases call server buy_item when signed in, match end calls submit_match + claim_rank_cp, real OWNER PANEL (search, +/- AR/CP, grant item, ban with reason/hours/device/IP, unban, bans, reports), 'arena-banned' notice, auth error texts.
- CHANGED server/supabase.sql: item id agent:pulse_recon, created_at in my_profile (RE-RUN this file in Supabase SQL Editor).
- Accounts use a hidden email <username>@arena-strike.com (config SUPABASE_EMAIL_DOMAIN). Supabase 'Confirm email' must be OFF.
- Tested with a mock Supabase server (Playwright route interception) that mirrors the SQL rules; NOT tested against the real Supabase project.
- Firebase code stays for friends/rooms/voice (these need their own auth and are not connected to Supabase accounts yet).


## v1.41.1 (batch 1 of the user's detailed spec)
DONE: sign-in/sign-up required (offline-guest button removed); sign-up hang hardening (auth lock bypass + 20s timeouts in docs/supabase.js); cosmetic sprays removed everywhere (settings, keybind, shop, code); ONE SHOT hidden/forced off; play screen chips = Unrated, Competitive, Swiftplay, Bots (Offline), Custom Game, Enter Range (old mode cards hidden); recoil climb x0.62; Goya skin: more white filaments + more red crystal shards + pulsing red glow in preview.
NOT DONE (next batches, see user spec): new lobby layout (top bar, quests/missions, party slots with player cards, friends drawer with NAME#CODE + notes, news column), Custom Game screen, spike hold-to-plant in blue zone + defenders/attackers rules + side swap every 6 rounds, thrown smoke sphere (Zey), flash delay/blue 1.5s, agent kits reworked, ability tray (small icons), HP/shield numbers check, kill feed layout, finisher flower animation for Goya kills, knife melee model, badges/charms collection, spectate in Career, map rework, perf on weak phones.


## v1.41.1 (batch 2)
DONE: lobby top bar = gear, EASY/NORMAL pill, PLAY (text), icon-only Career/Agents/Collection/Store; modes list = Unrated, Competitive, Swiftplay, Bots, Custom; FIND MATCH on Unrated/Swiftplay shows a timer then starts (bot-filled fallback), Competitive needs real players (no bots); Bots and Custom open their own setup screen (no queue chips); NORMAL accuracy = moving 1.8x / jumping 1.6x worse, EASY very forgiving; Aim Assist (Settings > Controls: on/off + low/medium/high); settings changes no longer jump the page to the top; buy phase 60s / 40s / 35s.
NOT DONE (next): remove old maps and build new original maps (A/B/C, A/B+mid), straight blue barrier lines and spawn layout, defender plant area, hold-to-plant check, bots setup (ally/enemy bot counts per side, per-team difficulty, friend sides), custom with friends, spike ammo label, ability tray with small icons + thrown smoke + flash delay, Goya on every rifle + finisher, agent kits rework, pickups from floor (weapon drop 60s), end-of-match flex time 10s, 100+ languages tutorial, shop previews with rotation, friends drawer NAME#CODE + notes, news column, quests/missions, weak-phone perf work.


## v1.41.1 (batch 3)
DONE: sign-up fix (hidden email domain list gmail.com, outlook.com tried in order; same on sign-in); lobby left card shows original vector art of the active mode, tapping opens an image-based queue picker (Unrated default, Competitive, Swiftplay, Bots = robot art, Custom); Competitive locked while EASY accuracy is on (and never with bots/custom); Normal/Pro ruleset picker removed; EASY/NORMAL pill top-left in lobby.
NOT DONE: new original maps, bots setup (ally/enemy counts + per-team difficulty + friends on sides), two-hand weapon view, spike model/animation, ability tray, thrown smoke, flash delay, Goya on all rifles, finisher animation, minimap agent icons + top team bar, smarter bots (smokes, fakes, retake), floor weapon pickup, end-of-match flex time, tutorial in 100+ languages, friends drawer, news column, weak-phone perf.


## v1.41.1 (batch 4)
DONE: Bots/Custom setup has My-team bots (0-4) + level and Enemy bots (1-5) + level (engine uses config.allyBots/enemyBots/allyDifficulty/enemyDifficulty, per-bot actor.botDiff); first launch asks EASY or NORMAL once (settings.prefsChosen), pill in lobby changes it later.
NOT DONE: side choice (attack/defend) for the player and friends, friends joining Custom, new maps, two-hand weapon view, spike model/animation, ability tray icons, thrown smoke, flash delay, Goya on all rifles + finisher animation, minimap/top bar agent icons, smarter bots, floor weapon pickup, flex time at match end, tutorial in many languages, friends drawer NAME#CODE, news column, weak-phone perf.

## v1.41.1
DONE: spike no longer shows ammo/reload; Zey smoke cloud much darker (#04060b, 97% opaque).

## v1.41.1
DONE: top team strip with one badge per player (blue = my team on the left, red = enemies on the right, dead players dimmed).

## v1.41.1
DONE: OWNER button appears even when the server role arrives after the lobby was drawn (event arena-profile-updated); bots get random, different agents inside each team (human picks own agent). Owner/admin role must be set in Supabase with the SQL line in server/SETUP.md (naming the account 'owner' alone does nothing).

## v1.41.1
DONE: FIND MATCH is a small pill with timer + CANCEL (lobby stays usable), MATCH FOUND banner + sound 5s before the match; hard bots weaker (react 0.62s, 54% hit, mostly body shots); skin display name Goya -> Grotto (ids unchanged: goya_arenful); first-person weapons brighter; ULT removed from the buy menu; sidearm column scrolls on its own; player card smaller.
NOT DONE (user list): friends drawer (usernames only, online status, add by username) + SQL, two-step verification, mobile-only aim settings, aimbot-style assist research, in-match full settings, agent select 100s + lock-in dots, ban/AFK penalty system, graphics quality picker for weapon art (2K/4K..), tablets/iPhone layouts, 'play again', maps.

## v1.41.1
DONE: walk mode auto/button (Settings > Controls; auto = push the stick gently, walk button hidden); Auto fire aim-assist option; Unrated/Swiftplay/Competitive never start bot matches (offline -> 'NO INTERNET', no players -> message after 45s); melee removed from the buy menu; accessories/charms tabs removed from Collection and Shop; dead players vanish from the team strip; AR/EN button removed from the lobby.
NOT DONE: request/sell exploit fix + visible REQ/SELL buttons, floor drops, Grotto skin on every rifle + knife skin, finisher animation (giant flower), player cards set, first-launch language picker, two-step verification / Gmail rules, ban + AFK penalty system, friends drawer, new bigger maps, tutorial rewrite, agent kits rework, sniper lag, in-match full settings, photo mode / image quality picker, minimap damage indicator.

## v1.41.1
DONE: weapons given by a teammate (request) refund 0 when sold (actor.giftedPrimary/giftedSidearm); REQ/SELL buttons larger (24px tall, 10px font).

## v1.41.1
DONE: Grotto finisher = giant flower rises, closes and sinks (overlay, plays when the last enemy dies to the Grotto-skinned Arenful); first launch lets you pick English/Arabic then Easy/Normal.
NOT DONE: player cards set, Grotto skin on all rifles/knife, 100+ languages (game ships EN + AR), two-step verification, bans/AFK, friends drawer, new maps, agent kits rework.

## v1.41.1
DONE: 8 original vector player cards (Dawn, Tide, Summit, Circuit, Orbit, Shard, Grove, Frost); tap your card in the lobby to pick one (save.equippedPlayerCard). Career opens from the top-bar icon only.

## v1.41.1
DONE: friends by username only (server tables + RPCs send_friend_request / respond_friend_request / remove_friend / list_friends in server/supabase.sql, tested on local PostgreSQL), lobby drawer ONLINE FRIENDS with + add, accept/decline, online dot (heartbeat every 60s), collapsible. USER MUST RE-RUN server/supabase.sql in Supabase SQL Editor.

## v1.41.1
FIXED: getWeaponConfig() always returned skinId 'default_black', so equipped skins (Grotto = goya_arenful) were never built in 3D. It now reads save.equippedSkins[weaponId]. Verified: weaponMesh builds with glow materials.

## v1.41.3
DONE: sniper scope lowers render pixel ratio to 70% while scoped and restores it after (applyScopeRenderScale) to reduce lag on weak phones. Store tab renamed Grotto Store, refill date 2027/2/1, Instagram link (v1.41.2).
