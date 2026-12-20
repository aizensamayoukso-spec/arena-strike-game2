# ARENA STRIKE: TASKS (do them in THIS order, one after another; status lives in PROJECT_NOTES.md)

Order: 19, 20, 21, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22, 23, 24, 25, FINAL.
Tasks 1 to 6 are already implemented. Follow the RULES from the start message for every task. Finished tasks are removed from this file between sessions, so every task listed here is still to do unless PROJECT_NOTES.md marks it DONE.

## TASK 19: LOW-END PERFORMANCE FIRST
Target device: Infinix Smart 8 (Android 13 Go edition, MediaTek Helio G36 with 8 weak Cortex-A53 cores, PowerVR GE8320 GPU, 2 GB RAM, 720x1612 screen at 90 Hz). The game freezes and lags a lot on it, and at low quality it looks bad. Find the ROOT CAUSES and fix them; do not just lower settings.
- Add a toggleable performance overlay (FPS, frame time, JS heap, texture memory, draw calls, triangles, audio voices, GC pauses) and use it to profile the menu, loading and a match with bots. List the top causes you find.
- Fix the typical causes: per-frame object allocations (pooling, reusable vectors), garbage-collection spikes, too many draw calls (batching, instancing, merged static geometry), real-time shadows and post-processing, overdraw, huge textures, unlimited particles and decals, too many audio voices, every bot updating AI every frame (stagger), DOM/HUD layout thrash (update only when values change, use transforms), timers/listeners/leaks that grow over time.
- Hard memory budget for 2 GB devices: JS heap under about 250 MB, GPU texture memory under about 150 MB; decode images at reduced size on low tiers; max 512 px textures on the lowest tiers; stream audio or decode on demand and cap simultaneous voices (about 12 on weak devices); load ONE map into memory at a time and free the previous one completely.
- Frame pacing: a steady locked 30 FPS beats 45-60 with stutter. FPS caps 30 / 45 / 60 / 90 / unlimited. Default on weak devices is a stable 30. Use delta time and adaptive resolution (dynamic render scale) to hold the target.
- Presets: add VERY LOW and VERY VERY LOW below Low (tiny render scale, no shadows, no post-processing, minimal particles, simplified low-poly characters, flat-shaded maps) so a 2 GB phone never freezes. Add resolution options from very small (about 360p) up to 2K and above, with an upscale + light sharpen filter so low render scales still look clean.
- Device profile: detect weak/Go-edition devices (deviceMemory, hardwareConcurrency, GPU renderer string, screen size) and default to a safe preset. 'Find my best settings' must pick the highest preset that holds a stable FPS.
- Be honest in your reply: say what quality level this phone can realistically hold.

## TASK 20: GOOD LOOKS ON WEAK PHONES (cheap tricks, no heavy effects)
Goal: the game looks polished and 'high quality' even on weak phones, in the clean low-poly style of mobile shooters such as Bhop Pro.
- Bake lighting into the maps (vertex colors or small lightmaps), baked ambient occlusion in corners, cheap fake shadows (soft blob shadows under characters and props, baked shadows on static geometry). Real-time shadows only on strong devices.
- Clean look: good color grading, cheap soft fog for depth, crisp textures, cheap edge smoothing (FXAA-like), a light sharpen filter, NO blur and NO motion blur.
- Level of detail for characters and props, distance culling, occlusion/portal culling indoors, simple impostors for far objects.
- Quality tiers scale smoothly from Very Very Low to Ultra and every tier looks intentional, not broken. On weak devices the High preset may use the cheap tricks so it looks rich while staying fast.
- Never remove gameplay information (enemy outline, minimap, sounds) at any tier.

## TASK 21: SMART LOADING AND MAP CACHING
- At first launch show a loading screen with a progress bar that downloads and caches ALL maps and their assets to DISK (service worker Cache Storage) according to the network speed: measure the speed, show remaining size and time, allow Pause/Resume and 'Download later'. On slow networks download maps one by one in the background at low priority while the menu is usable, and never block the game from starting. Once cached, play is fully offline and uses almost no data.
- Caching to DISK is not loading into RAM: at match start load only the chosen map into memory and free the previous one. Never hold all maps in RAM.
- Detect failed or partial downloads and repair them; use versioned manifests; when the version changes download only changed files.
- Remove the 'zip' text/button/link on the start screen (the lite zip download) and everything related in the UI; delete docs/arena-strike-lite.zip and its references if nothing else uses it.
- Show clear states: Downloading, Ready offline, Update available.

## TASK 7: WALLS, GLASS, DOORS, MAP DESIGN
- Collision: the player must never enter or clip into walls, even while strafing along a wall. Use capsule/AABB collision with sliding along walls. The weapon must not pass through walls: close to a wall it lowers or pulls back.
- Glass: add glass panels. Bullets pass through glass WITHOUT breaking it, so I can shoot an enemy behind it. Glass is see-through and plays a glass impact sound (original CC0).
- Doors: add half-open doors on some maps so a player can hide behind a door and peek or ambush. The door is solid for movement.
- Walls play a weapon-specific impact sound and leave bullet decals.
- Rework every map layout to feel like a real map: lanes, angles, corners, cover, no empty boxes. Keep existing maps but improve them; each visually unique.

## TASK 8: ACCURACY MODES AND BOT AI
- On the Play screen add a choice: NORMAL and EASY.
- NORMAL = tactical shooter accuracy: shooting while running or jumping is very inaccurate; stopping (counter-strafe) restores accuracy quickly; crouching is a bit more accurate; each weapon has its own error values (document them in comments). Spamming makes recoil build fast.
- EASY = forgiving: much smaller movement/jump error, lower recoil, mild aim assist on touch.
- Bots must NOT aimlock or snap to my head: reaction time, aim smoothing, miss chance while moving, harder to hit when strafing or peeking. Bots cannot see through walls or barriers. Difficulty levels change reaction time and accuracy.
- Quick Pro Mode ON/OFF in Settings.

## TASK 9: SETTINGS EXPANSION
- Settings tabs: Video, Graphics, Audio, Controls, Crosshair, Gameplay, Account.
- Viewmodel: weapon position (Center / Right / Left) plus fine X/Y/Z sliders, viewmodel FOV, hands visible on/off.
- Crosshair: keep the full system and add a fine position offset.
- Enemy highlight: enemies get an OUTLINE around their whole body (not a circle on the ground); teammates do not. Colors: Red (default), Purple, Yellow, Cyan, Green, custom; thickness and opacity sliders. Cheap outline pass with a silhouette fallback for weak devices.
- Sensitivity (touch and mouse separate), FOV, invert Y, touch button size/position editor, keyboard and mouse bindings for PC.
- Language: default English. Remove any first-run language choice; keep an English/Arabic switch in Settings only.
- Everything applies live, is saved to the profile and cached locally.

## TASK 10: GRAPHICS TIERS, LOADING, LOW DATA USE
- Textures, models and audio in quality tiers (Low / Medium / High / Ultra) in separate folders. Resolution options up to 2K (2560x1440) and higher up to native/4K on strong devices and PC, with a render-scale slider.
- Changing a quality setting shows a short loading screen and downloads ONLY the missing tier (once), cached in the service worker. Show the download size first and let me cancel.
- Keep automatic device detection (verify and improve). 'Find my best settings' button: a short benchmark (about 10 s, with a loading screen) that applies the best preset holding the target FPS.
- Use RAM generously on strong devices and stay safe on weak ones (watch memory, fall back automatically instead of crashing).
- Sounds stay realistic at EVERY quality level.
- All of it works on PC with keyboard and mouse too.

## TASK 11: GAME MODES AND RANKS
- Play screen: choose a mode. 1) ARENA STRIKE: main tactical mode, big maps, Attackers vs Defenders, spike, sites, economy, abilities (Task 12). 2) ARENA: small maps with stairs, ledges and close fights, abilities ON, short rounds, own rules and own rank. 3) SKIRMISH: team-based, NO abilities, quick rounds. 4) DEATHMATCH: free-for-all, NO abilities, respawn, ends at a kill limit or timer.
- Every mode keeps its OWN rank and stats on the profile. Original rank names and icons. Ranked and Unranked queues where it makes sense.
- Online queues contain ONLY real players: remove 'Play online with bots'. Bots exist only in OFFLINE practice and in private custom rooms.
- NORMAL / EASY from Task 8 stays for offline practice.
- Leaving a match suddenly (except bot rooms) gives an escalating queue penalty.
- Everything keeps working offline vs bots.

## TASK 12: SPIKE MODE (ARENA STRIKE) AND MAPS
- Attackers vs Defenders, switch sides at half-time, first to 13 rounds, overtime if tied. Timings similar to a tactical shooter: buy phase, round about 1:40, spike fuse about 45 s, plant about 4 s, defuse about 7 s with a half-defuse checkpoint.
- One attacker spawns with the spike (shown in the HUD). The carrier presses the 4th item key to equip it, then holds the plant button inside a site. Planting plays a sound and shows a global 'SPIKE PLANTED' banner for everyone; the countdown beeps speed up. Defenders defuse. If the carrier dies the spike drops and attackers can pick it up.
- Win: eliminate the enemy team, defuse, explosion, or time runs out (defenders win unless the spike was planted).
- Bigger structured maps: some with sites A and B only, some with A, B and C. Every site has angles, hold positions, doors, cover and a clear plant zone. Lanes, mid and rotations, no empty boxes. Use glass and half-open doors from Task 7. Create at least 3 well designed maps (one A/B/C, two A/B), each visually unique. Keep older maps for other modes.
- Minimap: sites A/B/C, spike status, teammates, enemies spotted by teammates for about 2 seconds, callout names.
- Round-end banners: ACE (one player kills all enemies in a round), TEAM ACE, CLUTCH (last alive against 2 or more enemies and wins), FLAWLESS (whole team alive at the win), THRIFTY (win with a much cheaper loadout), ROUND WON / LOST.
- Economy: win/loss bonus, kill rewards, plant bonus, carry-over weapons.
- Works offline: bots plant, defuse, hold sites and rotate.

## TASK 13: AGENT 'ZEY' (look, model, animation)
- Zey is an ORIGINAL character (not a copy of any existing game character). Brief: stylized tactical assassin-tech look, spiky swept-back hair, sharp eyes, clean face with eyebrows, nose and mouth, slim athletic body, a normal left arm and a mechanical robotic RIGHT arm and hand (exposed joints, glowing lines), techwear jacket, boots. Readable shapes (not round blobs), proper proportions, simple rigged parts with idle, run, crouch, shoot and death animations. Detail scales with the preset (LOD).
- Zey is the player model in EVERY mode, including modes with no abilities. Remove the old player skin/character customization screen. Teammates and enemies also use Zey with different accent colors.
- First person: both hands visible (normal left, robotic right) holding every weapon and the knife.
- Agent intro animation made in-engine (no big video): taps his ability bar, drops a gray smoke, throws a flash, pulls his weapon, small idle movement, nice camera angle, short original music sting. Play it on agent select and as a short intro at match start.
- High-quality portraits (full body and headshot) as WebP made from the in-game renderer or procedural art.

## TASK 14: ZEY ABILITIES (Q, E, C, X) AND ABILITY BAR
- Ability bar at the bottom of the HUD: 4 icons Q, E, C, X with charges, cooldowns and ult points. Keys on PC, tap on touch.
- Tapping an ability does NOT fire it blindly: it enters AIM/PLACE mode first (smoke opens the map view), then I confirm or cancel.
- SMOKE (dark gray cloud, soft particles, blocks vision, bots respect it): open the map and tap ANY point within range. Appears after a short delay with its own sound, lasts about 15 s, limited charges, costs credits.
- DASH: dash in the direction of my movement input (left, right, back; forward if no input). Fast and short, whoosh sound. I can shoot during the dash. Short cooldown. No weapon-equip delay.
- FLASH (bouncing flash): thrown, bounces off walls and detonates right after the wall bounce. Blinds anyone looking at it for exactly 3 seconds (white-out and muffled audio). ZERO delay: I can throw it while walking, then instantly pull my weapon back and shoot. Affects teammates in view too.
- ULT (X): needs 8 ult points (kills, assists, plants). It can be activated AFTER I die: I come back to life for 10 seconds. To stay alive after that I must get 1 kill AND 1 assist, or 2 kills; otherwise I die again. If my one kill eliminates the last enemy, the round is won and I stay alive.
- Abilities cost credits and appear in the buy menu in the same style as weapons.
- Abilities are DISABLED in Skirmish and Deathmatch (hide the bar).
- Realistic original sounds and effects that scale with presets. Bots use smoke, flash and dash sensibly and react to them. Works offline.

## TASK 15: LOADING, AGENT SELECT, PRE-MATCH SCREEN, TUTORIAL
- Match start: loading screen, then Agent Select. Zey is the only agent: tap Zey, press LOCK IN. Teammates lock in too; if nobody locks in (or the timer ends) the game locks in automatically.
- The pre-match screen shows: map name and image, MY team and the ENEMY team with player names, agent portraits, agent names and rank icons (nice portrait images, not flat colors). Then a short 'versus' reveal.
- Tutorial: first time I play (and any time from Settings > Help) a guided practice-range TUTORIAL teaches movement, shooting, buying, each of Zey's abilities, what the SPIKE is and how to plant and defuse, the minimap and the ult. Short text plus highlighted UI, skippable, offline.
- Start screen: a nice animated background behind the buttons (original art, cheap to render, off on low presets).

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
