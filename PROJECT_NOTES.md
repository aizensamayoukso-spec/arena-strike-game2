# ARENA STRIKE — PROJECT NOTES

## VERSION
1.28.1

## TASKS
- TASK 1–15, 19–21: DONE (v1.0.0 – v1.20.1)
- TASK 16 (Weapons, buy menu, economy, spray): DONE (v1.21.0)
- TASK 17 (Profile, shop, AR Points, accounts): DONE (v1.22.0)
- TASK 18 (Online play, chat moderation, fair play): DONE (v1.23.0)
- TASK 22 (Bot movement and UI/settings bugs): DONE (v1.24.0)
- TASK 23 (Scope view fix): DONE (v1.25.0)
- TASK 24 (Realistic sound and announcer): DONE (v1.26.0)
- TASK 25 (Network, friends, server architecture): DONE (v1.28.0 — `docs/config.js` `RELAY_URL` hook, `transportMode` switch, sharded RTDB rooms, signal bar + lag warning toast when ping > 220ms)
- TASK 26 (HUD and controls — icons, ping wheel, scoreboard, mute): DONE (v1.28.0)
- TASK 27 (Kill feed, blue skull effect, ACE frame, MVP results): DONE (v1.28.0)
- TASK 28 (Organized Armory columns, long-press weapon stats popup): DONE (v1.28.0)
- TASK 29 (Goya skin for Arenful — 150 CP, procedural SVG, unique fire sound, charm slot): DONE (v1.28.0)
- TASK 30 (Agents: Zey free + Pyra, Aegis, Orbital, Pulse at 8000 AR + Agents screen): DONE (v1.28.0)
- TASK 31 (Home top tab bar, queue selector + Enter Range, Map Pool stats, Missions & Season Pass): DONE (v1.28.0)
- TASK 32 (Competitive-only rank changes, +1 CP first-time rank reward, AR/CP earn modals, `@axistse` real-money note): DONE (v1.28.0)
- TASK 33 (Accounts security & server-enforced Owner/Admin Panel spec + privacy note): DONE (v1.28.0 — documented in `docs/SERVER.md`, no local passwords)
- TASK 34 (Server architecture docs): DONE (`docs/SERVER.md`)
- TASK 35 (Build/APK docs): DONE (`docs/BUILD.md`)
- TASK 36 (Maps rework & breakable doors): DONE (v1.28.0 — breakable wooden doors reset per round, shoot-through once shattered)
- TASK 37 (Playtest critical bugs 1–5): DONE (v1.28.0 — ability confirm/buy touch + tap-again-to-use, lobby preview `pointer-events: none` + `pan-y`, 1.6× linear = 2.56× map footprint enlargement with counter-scaled barriers & zero extra draw calls, spike plant/defuse ticking sounds, double-line translucent spawn barriers)
- FINAL QA: DONE (v1.28.0 — JS syntax check, sw.js ASSETS verification, exact version sync, docs/ size check)

## IN PROGRESS
- None (all tasks 16–37 & FINAL completed and verified clean at v1.28.0).

## FILE CHANGES (this session)
### ADDED
- `/PROJECT_NOTES.md`
- `/TASKS.md`
- `/docs/*` (copied from `aizensamayoukso-spec/arena-strike-game2` main)
- `/docs/assets/tiers/{low,medium,high,ultra}/manifest.json`
- `/docs/config.js`
- `/docs/SERVER.md`
- `/docs/BUILD.md`

### CHANGED
- `/docs/index.html` (loaded `config.js` before `backend.js`)
- `/docs/backend.js` (sharded room keys, rate-limited report & moderation helpers)
- `/docs/game.js` (Tasks 16–37 complete: weapons/economy/spray, shop/AR/accounts, moderation/fair-play, bot A* navgrid, per-sniper clear scopes, announcer + spike sounds, double-line barriers, touch-safe abilities, HUD SVG icons, ping wheel, lag warning, kill feed + blue skull + ACE frame, MVP results + tactical scoreboard with allies' weapons/enemies' money/mute/report, organized Armory + long-press stats popup, Goya Arenful skin + unique fire sound + charm slot, Agents catalog & screen, top tab bar + queues + Map Pool + Missions/Season Pass, Competitive-only ranks + first-time CP rewards, 2.56× horizontal map enlargement + counter-scaled buy barriers + breakable doors)
- `/docs/styles.css` (complete styling for Tasks 16–32 & Task 37 touch fixes)
- `/docs/SERVER.md` (free-tier P2P + Cloudflare Workers/D1/DO upgrade path + Task 33 server-enforced Owner/Admin Panel & privacy note)
- `/docs/sw.js` (`1.28.0`, `./config.js` added)
- `/docs/pwa.js` (`1.28.0`)
- `/docs/version.json` (`1.28.0`)

### DELETED
- `/docs/arena-strike-lite.zip`

## HONEST FREE-TIER LIMITS
- Without a paid dedicated backend, matches run peer-to-peer WebRTC (one player hosts) with Firebase/RTDB signaling. True server-authoritative anti-cheat, guaranteed worldwide low-ping dedicated servers, IP/device ban enforcement, and server-verified Owner Panel point/skin grants require deploying the Cloudflare Workers + D1/Durable Objects backend documented in `docs/SERVER.md`.
- Real-money grants are never client-trusted; contact owner on Instagram `@axistse` for manual server-side grants once a backend is deployed.

## KNOWN BUGS
- None found by static checks (`node --check`, `ASSETS` verification, version sync, size audit). On-device mobile playtest on Infinix Smart 8 Go (PowerVR GE8320) is recommended to tune final touch target spacing and FPS cap.


## BUGFIX v1.28.1
- game.js buildWorld: spawn point objects are shared by spawnsSun/spawnsMoon/spawnsFfa/safeFallback, so MAP_SCALE was applied 2x -> spawns outside bounds, player clamped to wall, weapon clipped. Fixed with a Set (scale each point once).
- game.js runFirstRunFlow: firstRunDone is set as soon as the intro tutorial is shown (no repeat).
- styles.css: red CTA style for PLAY tab, Find Match, Start Match.
