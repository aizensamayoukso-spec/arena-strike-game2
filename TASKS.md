# ARENA STRIKE: TASKS (do them in THIS order, one after another; status lives in PROJECT_NOTES.md)

Order: 16, 17, 18, 22, 23, 24, 25, FINAL.
Tasks 1 to 15 and 19 to 21 are already implemented (see PROJECT_NOTES.md). Follow the RULES from the start message for every task. Finished tasks are removed from this file between sessions, so every task listed here is still to do unless PROJECT_NOTES.md marks it DONE.

## TASK 16: WEAPONS, BUY MENU, ECONOMY, SPRAY
- Add many more weapons with ORIGINAL names but familiar roles: pistols (basic, fast silenced, heavy revolver-like, machine pistol), 2 SMGs, shotguns (short and auto), rifles (burst, semi-auto marksman, silenced assault, heavy assault), snipers (4 in total: the existing one, a light bolt sniper, a heavy powerful sniper, one more), 2 machine guns, knife. Each has its own model shape, sound, recoil pattern, fire rate, damage and price. Keep balance sane.
- Armor: 3 shield levels (light, medium, heavy).
- Buy menu like a tactical shooter: clean grid by category. Every weapon shown as an UNCOLORED SILHOUETTE of its shape with price and stats. Tap to buy. If I own it, a SELL button appears and refunds the full price (also weapons kept from earlier rounds). Buying another weapon in the same slot auto-sells the old one with a full refund. Keep the double-money bug fixed.
- Under each weapon a REQUEST button so a teammate can ask another teammate for it. Abilities and shields cannot be requested.
- Tapping a weapon twice plays a smooth, realistic FLEX/inspect animation (later each skin gets its own).
- Spray: place a decal on walls with a key/button. Settings: size, opacity (can be nearly transparent), on/off, picker. Start with ONE spray saying 'EZ'. Cosmetic and cheap.
- Weapon quality follows graphics settings.

## TASK 17: PROFILE, SHOP, AR POINTS, ACCOUNTS
- Currency AR POINTS earned from matches, wins and daily/weekly missions. Shop tab with a weekly rotating store (computed from the date, no server) and permanent items: weapon ACCESSORIES (charms, colors), sprays, titles, banners. Data-driven items so future skins can have their own look and flex animation.
- Multiple accounts on one device: an account switcher; each account has its own profile and settings (no passwords stored locally).
- Username can be changed only after a long cooldown (for example 30 days); enforce in the UI and in the Firebase rules where possible.
- Profile shows rank per mode, stats and a short match history.
- Updating the game must never wipe users, accounts or data (migrations).
- Help / Learn page (also from Settings) explaining abilities, the spike, the economy and the modes.

## TASK 18: ONLINE PLAY, CHAT MODERATION, FAIR PLAY (free Firebase Spark plan, no Cloud Functions, no paid servers)
Be honest: build the best REALISTIC version and say at the end what cannot be guaranteed.
- Matchmaking/lobby with Firebase Realtime Database as signaling and WebRTC (free STUN) peer-to-peer; the match host validates actions. Pick the host with the lowest ping, show ping, reduce latency (client prediction, lag compensation, compact delta messages). Region hint so nearby players match first; Egyptian and Arab players must play comfortably.
- Many players: avoid heavy DB listeners, small paths, clean up old rooms, stay inside Firebase free-plan limits.
- Fair play (best effort): host-side validation (speed, teleport, fire rate, damage limits, impossible shots), rate limits, tamper checks, light obfuscation, and a REPORT button storing reports in the DB. Hacks are forbidden everywhere, including private rooms. Detected cheaters get an escalating ban saved on their profile and enforced by rules and the host.
- Chat moderation: an insult/profanity filter for English and ALL Arabic dialects (Egyptian, Gulf, Levantine, Iraqi, Maghrebi, Sudanese, Yemeni), Franco-Arab (Arabic in Latin letters and numbers like 3, 7, 5) and evasion tricks (spaces, symbols, repeated letters). Offenders: warning, then mute, then a ban from chat/online play with ESCALATING durations: 5 minutes, 30 minutes, 2 hours, 24 hours, 7 days, longer for repeats. Show the remaining ban time.
- Leaving a ranked/unranked match suddenly (not bot rooms) gives escalating queue bans.
- Ranked and Unranked online queues: real players only.
- At the end list what is impossible on the free plan (true server-authoritative anti-cheat, servers around the world) and what to upgrade later.

## TASK 22: BOT MOVEMENT AND UI/SETTINGS BUGS
- BUG: changing the number of bots (4, 8 or any value) does not take effect. Find the cause and fix it: the value must be stored, shown correctly and applied to the next match and to a restart. Then audit EVERY setting and menu control (toggles, sliders, dropdowns, bot count, difficulty, map choice, teams, graphics, audio, controls) and fix each one that does not apply, save, show the right value or refresh the UI.
- Bot movement is stupid and crooked: rebuild it. Waypoint graph or navmesh per map with A* pathfinding; bots walk straight along lanes with smooth turning (limited turn rate), no zigzag or jitter, no walking into walls or each other. They stop to shoot, peek corners, take cover, use doors and glass sensibly, reload behind cover, follow roles (hold a site, rotate, push, trade). In spike mode they plant and defuse. Stagger AI updates. Keep the reaction-time and aim rules from Task 8.

## TASK 23: SCOPE VIEW FIX
- When I aim through a scope or sniper nothing may cover the top of the screen and there must be NO glass/lens tint, reflection, vignette or dark overlay across the middle. The view is completely clear and sharp.
- Scope look: a clean circular view with a thin dark ring, ultra thin crosshair lines crossing exactly at the center, no red dot, no big orange dot, no black bars. HUD elements at the top (round info, team status) stay visible.
- Different weapons have different scopes. The scope model is visible on the weapon when not aiming, and aiming uses that weapon's sight picture. Snipers have adjustable zoom: show the current zoom and change it while scoped.
- Test on every weapon with a scope, in every resolution and aspect ratio.

## TASK 24: REALISTIC SOUND AND ANNOUNCER
- More realistic audio everywhere: layered gun sounds (close shot + distant tail), indoor vs outdoor reverb (cheap), distance low-pass, muffling through walls, footsteps per surface, separate sounds for crouch walk, run, jump and land, hit markers, headshot ding, kill confirm, staged reloads, bullet whizz, ability sounds, map ambience. Positional 3D audio with voice limits.
- Quality scales with the device: mono ogg at lower sample rates and fewer voices on weak phones, never removing important gameplay sounds.
- Announcer lines: ACE, TEAM ACE, CLUTCH, FLAWLESS, THRIFTY, SPIKE PLANTED, SPIKE DEFUSED, ROUND WON, ROUND LOST, VICTORY, DEFEAT, and when an enemy gets an ace. Original or CC0 audio; if no recorded voice is available use the browser speech synthesis (deep voice, slightly slower, with a whoosh sting) and make each line replaceable by a real audio file (one folder, one file per line). Announcer volume slider and on/off toggle.
- Small 'juice' sounds: kill-feed pop, round-start sting, buy confirm, low-health heartbeat.

## TASK 25: NETWORK, FRIENDS AND SERVER ARCHITECTURE (free services only; extends Task 18)
- Friends: Create Room with a 6-character code; friends join with it. The owner chooses teams (friends with me or against me), any room size, with or without bots (bots only in private rooms and offline). The lobby shows ping per player.
- One transport interface with swappable backends: WebRTC peer-to-peer now and an optional relay/WebSocket backend plugged in later via RELAY_URL in a config file (empty by default, nothing breaks). Peer-to-peer means every match is hosted by a player, so the number of simultaneous matches grows with players without a server bill.
- Keep Firebase usage tiny: shard lobbies by region and short time buckets, short-lived room records with cleanup, no big listeners, no polling.
- Lowest possible ping: host with the best measured round-trip, show ping and jitter, interpolation + prediction + lag compensation, snapshot compression, 20-30 Hz tick, adaptive send rate, a connection-quality icon, a warning when a match will be laggy.
- Be honest at the end: what this can and cannot do with free services (millions of simultaneous players, dedicated worldwide servers, strong anti-cheat) and the cheapest upgrade path.

## FINAL TASK: FULL QA AND POLISH (no new big features)
- Play-test every system: start screen, loading and caching, login (offline and online), tutorial, every Settings tab and every control actually applying, all graphics presets from Very Very Low to Ultra and the resolution options, FPS caps, agent select, Zey and his abilities, all modes, the spike (plant, defuse, explode, drop, pickup), awards, economy and buy menu (buy, sell, request, shields, no double charge), weapons and scopes (scope view clear), spray, crosshair import/export, minimap, chat/quick chat/voice, sounds and announcer, glass, doors, walls and collision, bots (movement, count setting, difficulty), shop and AR Points, accounts, rooms with friends, offline mode, service worker update.
- Hunt bugs like a tester: console errors, memory growth over a 20 minute session, FPS drops, stuck touch controls, wrong layouts on different screen sizes and rotations, UI that does not refresh after a change, missing assets (404), sounds that overlap or never stop, scope not exiting, getting stuck in geometry, falling out of the map, double-buy, weapon swap and reload glitches, ability glitches, desync.
- Polish: if anything looks or feels bad, ugly, clunky or unfinished (menus, HUD, animations, hit feedback, transitions, colors, tiny buttons on phones) fix it yourself in the spirit of a modern tactical shooter. Keep changes safe and small.
- Verify the total size of docs/ (under about 450 MB), every ASSETS path exists, and the version is the same everywhere.
- Report: bugs found and fixed, what you improved on your own, anything you could not fix and why.
