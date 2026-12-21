# ARENA STRIKE: TASKS (do them in THIS order, one after another; status lives in PROJECT_NOTES.md)

Order: 16, 17, 18, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, FINAL.
DESIGN RULE for tasks 26-36: the game should RESEMBLE a modern tactical mobile shooter (Valorant Mobile style: layout, flow, feel, naming style like Unrated / Competitive / Swiftplay / Premier-like) but use ORIGINAL names, art, icons, sounds and map layouts made by us (procedural canvas/SVG/WebAudio or CC0). Do not copy Riot assets, logos, names of agents/maps/skins, or sounds. Generic mode names are fine.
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

## TASK 26: HUD AND CONTROLS (icons, clarity, ping)
- Replace text buttons with icons: FIRE = crosshair/bullet icon (red tint), RELOAD = ammo/magazine icon, JUMP = up-arrow icon, CROUCH, WALK, plus ability buttons shown as icons only (no extra labels); tapping an ability puts it in the hand and I can throw/use it.
- Make the minimap smaller, more detailed (stairs, boxes, sites) and move it so it never covers buttons; buttons larger and clearer, all editable in Settings.
- Ping wheel: tap/hold to mark 'Danger here', 'Going here', 'Enemy seen'; visible to teammates.
- In-match settings menu: invite/add a friend to the party, report a player, mute.
- Show allies' weapons and enemies' money in the scoreboard/buy phase, plus every agent name (like a tactical shooter scoreboard).
- Allies shown through walls with a distinct color/outline; enemies never through walls.

## TASK 27: KILL FEED, KILL EFFECTS, ACE, ANNOUNCER LINES
- Kill feed under/near the minimap: killer on the RIGHT, victim on the LEFT, weapon icon between, headshot icon, highlights my team's entries.
- Original kill effect for normal kills: a BLUE SKULL icon animation. ACE banner in a framed box with team portraits on top, plus a distinct kill/ace sound (original, WebAudio).
- Agents speak short voice-style text lines (subtitles + optional synthesized blips): e.g. 'Nice!' after a teammate ace, 'Defusing!', 'Spike planted'. Lines per agent personality.
- After the match: MVP screen (match MVP / team MVP), score table, rank change.

## TASK 28: WEAPONS, STATS POPUP, ORGANIZED ARMORY
- Add many more weapons grouped like an armory: Sidearms, SMGs, Shotguns, Rifles, Sniper Rifles, Machine Guns, Melee (organized in columns by category, not mixed). Original names; each with DIFFERENT model, fire rate, damage by range, headshot multiplier, recoil, price.
- Long-press any weapon: popup with fire rate, damage at 0-30 m / 30-50 m / 50+ m, magazine, reload time, wall penetration.
- Make Sniper and Shooter-type weapons available; remove clone baseball-bat-like weapons.
- Headshots clearly strong (kill in 1-2 shots with rifles at range) like tactical shooters.
- Team Deathmatch weapon progression: first 5 weapons, then sidearm, ... up to the strongest weapon at the end, with the same timings as the reference style.

## TASK 29: ORIGINAL WEAPON SKIN 'GOYA' FOR THE ARENFUL
- Arenful = assault rifle (like a classic phantom/vandal-class rifle). Skin 'Goya': grey-blue twisting thorn/branch body with a glowing red magazine and red leaves (reference images are in the repo owner's chat: draw an ORIGINAL version procedurally, same mood).
- Applies to the Arenful ONLY. Price 150 Champion Points. Has its own finisher, unique fire sound, unique kill sound and a unique kill effect.
- Make the first-person view model look good even on weak phones (static high-quality sprite/baked look when needed).
- Add an 'accessory' (charm) slot to every skin; charms are original, purchasable, new ones every week.

## TASK 30: AGENTS (original characters, similar roles and ability styles)
- Keep Zey (free; Duelist; dash/flash/smoke style kit, fast and aggressive). Add 4 more agents with similar ROLES to well-known ones but ORIGINAL names/looks/abilities: a fire/flash duelist, a healer/wall-maker sentinel, an incendiary/orbital controller, a recon/drone initiator. Each ability has its own timing/cost; difference between Zey's flash and the fire duelist's flash must be clear (different aim, delay, duration).
- Abilities appear as icon slots at the bottom; tap = equip, tap again = use. Smoke shows money for abilities/utility spent where relevant.
- Agent info screen with role description, ability descriptions on tap, and a mastery/tutorial per agent.
- Unlock: 8000 AR Points each; Zey is free. If nobody on the team owns a non-free agent the game assigns random free/owned agents.
- Agent pick screen: team grid with agent portraits, role tabs, enemy 'locked in' banner, same flow as a tactical shooter.

## TASK 31: HOME, PLAY, MAP POOL, QUEUES, PARTY, CAREER
- Main menu redesigned as a top tab bar: PLAY, Career, Agents, Armory, Shop, Battle pass/Missions, Settings, with AR Points and Champion Points shown at the top.
- Play screen: queue selector (Unrated, Competitive, Swiftplay, Skirmish 2v2 (4 maps + random), Deathmatch, Team Deathmatch, Escalation, Spike Rush-like, Custom, Tutorial, Range). Each queue has its own map pool. Play offline vs bots has NORMAL and EASY (no ranks in Easy, cannot change mode names).
- Map pool screen with maps; tap a map to see stats: most used agent, win rate attack/defense, sites A/B/C. Sites: 3-site maps have A, B, C (no mid-only), 2-site maps have A, B plus Mid.
- Add 'Enter Range' (practice shooting) and Party: friends list at the right with a '+' to invite a friend directly (no 'create party' step), party code, party open/closed, leave party.
- Custom games: up to 9 friends + me, spectators, see each friend's rank, add bots.
- Career: match history (KDA, score, MVP, rank change), agent mastery, competitive hub with rank and replays.
- Weekly missions + progress screen, season/battlepass style page.

## TASK 32: RANKS, COMPETITIVE vs UNRATED, CHAMPION POINTS
- Only COMPETITIVE changes rank. Unrated, Swiftplay, Custom, Bots never change rank.
- Harder ranks: more tiers, each tier has 3 divisions, +1..+30 RR style gain tuned so progress is slow; shield system; promotion/demotion rules; higher ranks need much more; Stone/Champion levels gain less.
- Placement: 5 placement matches the first time.
- Champion Points: +1 only the FIRST time I reach each new rank (no repeats). Tap the points icon to see how to earn: 'Achieve each rank for the first time'. AR Points: tap shows 'Play matches' etc. Impossible to buy all skins just from ranks.
- Real-money option shown as: 'Requires real money, contact the owner on Instagram axistse' (manual grants through the owner Panel).
- Weekly changing AR shop; normal shop sells with Champion Points.

## TASK 33: ACCOUNTS, SECURITY AND OWNER/ADMIN PANEL
- Username + password required (unique usernames, no duplicates). Email is optional; changing the password requires email verification. Data saved per account; a new account starts from zero and goes through the tutorial; existing players get reset once.
- Owner account (username 'owner'-style, set from the server side, not from the client): opens a PANEL screen to search a user, ban by account / device id / IP with duration and reason, give/take AR Points and Champion Points, grant skins/agents, unban, view reports. A second 'admin' account gets all skins/agents unlocked but NO panel.
- All panel actions and all point/purchase logic must be enforced on the SERVER (never trusted from the client). Passwords hashed (never stored in plain text). Collect only the minimum data needed for bans and say so in a privacy note.

## TASK 34: SERVER FOR LARGE PLAYER COUNTS (free tier first, documented)
- Write docs/SERVER.md: how to set up a real backend step by step: Cloudflare Workers + Durable Objects (one room per match, WebSocket, free tier, no card) for realtime matches, D1/KV for accounts/points/bans; fallback Firebase. Explain limits honestly (free tiers cap requests/connections, thousands of simultaneous players will eventually need a paid plan) and how to scale (more rooms, regions).
- Implement the client side: server list (regions), ping display, create/join server, server code. Keep offline play fully working with no server.
- Add anti-cheat basics on the server (movement/speed checks, rate limits, server-side hit validation).
- MATCHMAKING QUEUE: 'Find Match' puts me in a queue per mode (Unrated, Competitive, Swiftplay...) with estimated wait time, elapsed timer and a Cancel button; matches are formed from 10 players (5v5) of similar rank, with a bot-fill option when the queue is slow. Party members queue together.
- LOBBY WHILE WAITING: while in the queue I can keep using the whole menu (agents, armory, shop, career, settings, map pool, range, friends/party); a 'Match found' popup with Accept (with timeout) takes me to agent select.
- FREE-TIER ARCHITECTURE (no credit card): do NOT run game traffic through a server. Use peer-to-peer WebRTC for the match (one player hosts; PeerJS or similar), and a tiny free backend ONLY for accounts, queue and bans. Write in docs/SERVER.md which free no-card service is used (try Cloudflare Workers/D1 first, else Supabase or Firebase Spark), its concurrent-connection limits (honest numbers), and what changes when moving to a paid plan for ~10,000 concurrent players (dedicated authoritative game servers per region).
- Host-cheating mitigation for P2P: server-signed match tokens, report/ban flow, host migration or match void if the host leaves.

## TASK 35: GRAPHICS, PERFORMANCE AND PLATFORM
- Quality tiers up to very detailed on strong devices (4K-capable render scale), decent look on weak phones, character icons always high quality even if 3D is simplified. 'Ultra' maps to Normal/Low cost on weak GPUs; device benchmark picks the best preset.
- Same code runs on PC without touch buttons (keyboard + mouse). Explain in docs/BUILD.md how to wrap the PWA as an APK (Trusted Web Activity / Bubblewrap or Capacitor) and keep the install under what a phone can hold.
- Spawn barrier at round start (blue zone) that cannot be crossed for a few seconds in Competitive, Unrated and Swiftplay (and in Custom/Skirmish).

## TASK 36: MAPS REWORK (original layouts with familiar structure)
- Remove weak/empty maps. Build a new pool of original maps with familiar tactical-shooter structure: 3-site maps (A, B, C), 2-site maps (A, B + Mid), stairs/ramps/doors/glass, lanes, cover. Each map has a distinct theme, callout names and a minimap.
- Breakable doors: after breaking a door I can shoot through it; keep wall penetration rules consistent with weapon stats.
- Use the same rules per mode as a tactical shooter: different maps per queue, random-map option, offline bots can pick the map; online cannot.
- Bots: some hold sites, rotate, use utility; difficulty Easy/Normal/Hard/Extreme: hard shoots body mostly, extreme headshots but no aimbot and no idle staring at walls; bots can sometimes miss or even die from a clutch; teammates' bots visible with a different outline.


## TASK 37: BUG LIST FROM PLAY-TESTING (do FIRST if possible; test on a phone-sized viewport)
1. ABILITIES NOT WORKING: tapping an ability opens its description but the CONFIRM/buy button does nothing, even after many taps (touch events not firing / overlay blocking / handler not bound). Fix so confirm buys/equips the ability, and abilities can be bought from the start of the round and used (tap = equip in hand, tap again = use/throw). Test with touch events AND mouse.
2. LOBBY/MENU INTERACTION: in the whole lobby/menu the UI reacts only to what the camera/pointer is on or looks at (reported as 'lobby only does what it looks at'). Investigate the lobby/menu input and rendering (hit-testing, overlays, pointer-events, 3D preview canvas stealing touches) and make every menu element tappable at all times.
3. MAPS TOO SMALL: enlarge all maps a lot (about 2x-3x footprint), longer lanes, more rooms, stairs/ramps, second floors, more cover and callouts; keep performance on weak phones with culling and merged geometry.
4. SPIKE SOUND: planting the spike must play a sound while planting (looping beeps/hum during the plant, a distinct 'planted' sound at the end, and the usual beeping that speeds up as the timer runs out). Defuse must also have its own sound.
5. START-OF-ROUND AREA: at the start I cannot do anything in the spawn area and cannot see the blue barrier. Make the barrier clearly visible (blue translucent wall), larger (reaching up to a defined limit line near the spawn exit), and use a DOUBLE line (two parallel barrier lines) not a single one. During the barrier time I can still buy, use the buy menu, equip abilities, switch weapons and shoot at walls.
6. Add more tactical-shooter-style features overall (round flow, buy phase, scoreboard, callouts) while keeping everything original.

## TASK 38: CONNECT THE GAME TO SUPABASE (server already written: server/supabase.sql, config in docs/config.js)
- Add docs/supabase.js (lazy-loaded only when online; load @supabase/supabase-js from a pinned CDN version, offline play must keep working).
- Accounts: username+password. Use a hidden email `<username_lower>@arena.local` for supabase.auth.signUp/signInWithPassword (email confirmation is OFF), then rpc create_profile(username, deviceId). Device id = random id saved in localStorage.
- On login/app start: rpc touch_profile(deviceId); if banned -> sign out and show reason + until. Before sign-up/login: rpc check_ban(deviceId).
- Replace local-only points/shop/ranks with server calls: my_profile (AR, CP, owned, role, unlock_all), submit_match(ar) after each match, claim_rank_cp(rank) on first reach, buy_item(itemId) (ids in table items: skin:goya_arenful, agent:pyra, agent:aegis, agent:orbital, agent:pulse - make them match the game ids). role admin/owner => unlock_all.
- OWNER PANEL screen (visible only if my_profile.is_owner): search user (admin_find_user), add/remove AR/CP (admin_add_points), grant item (admin_grant_item), ban with reason + hours (blank = permanent) + checkboxes ban device / ban IP (admin_ban), unban (admin_unban), bans list, reports list. Mobile friendly, red/dark style.
- Report button in match -> report_player. Keep Firebase only for rooms/voice signaling, or remove if no longer needed.

## FINAL TASK: FULL QA AND POLISH (no new big features)
- Play-test every system: start screen, loading and caching, login (offline and online), tutorial, every Settings tab and every control actually applying, all graphics presets from Very Very Low to Ultra and the resolution options, FPS caps, agent select, Zey and his abilities, all modes, the spike (plant, defuse, explode, drop, pickup), awards, economy and buy menu (buy, sell, request, shields, no double charge), weapons and scopes (scope view clear), spray, crosshair import/export, minimap, chat/quick chat/voice, sounds and announcer, glass, doors, walls and collision, bots (movement, count setting, difficulty), shop and AR Points, accounts, rooms with friends, offline mode, service worker update.
- Hunt bugs like a tester: console errors, memory growth over a 20 minute session, FPS drops, stuck touch controls, wrong layouts on different screen sizes and rotations, UI that does not refresh after a change, missing assets (404), sounds that overlap or never stop, scope not exiting, getting stuck in geometry, falling out of the map, double-buy, weapon swap and reload glitches, ability glitches, desync.
- Polish: if anything looks or feels bad, ugly, clunky or unfinished (menus, HUD, animations, hit feedback, transitions, colors, tiny buttons on phones) fix it yourself in the spirit of a modern tactical shooter. Keep changes safe and small.
- Verify the total size of docs/ (under about 450 MB), every ASSETS path exists, and the version is the same everywhere.
- Report: bugs found and fixed, what you improved on your own, anything you could not fix and why.
