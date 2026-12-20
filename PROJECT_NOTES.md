# ARENA STRIKE — PROJECT NOTES

## VERSION
1.20.1

## TASKS
- TASK 19 (Low-end performance first): DONE (v1.9.0)
- TASK 20 (Good looks on weak phones): DONE (v1.10.0)
- TASK 21 (Smart loading and map caching): DONE (v1.11.0)
- TASK 7 (Walls, glass, doors, map design): DONE (v1.12.0)
- TASK 8 (Accuracy modes and bot AI): DONE (v1.13.0)
- TASK 9 (Settings expansion): DONE (v1.14.0)
- TASK 10 (Graphics tiers, loading, low data use): DONE (v1.15.0)
- TASK 11 (Game modes and ranks): DONE (v1.16.0)
- TASK 12 (Spike mode and maps): DONE (v1.17.0)
- TASK 13 (Agent Zey): DONE (v1.18.0)
- TASK 14 (Zey abilities and ability bar): DONE (v1.19.0)
- TASK 15 (Loading, agent select, pre-match, tutorial): DONE (v1.20.0)
- TASK 16 (Weapons, buy menu, economy, spray): NOT STARTED
- TASK 17 (Profile, shop, AR Points, accounts): NOT STARTED
- TASK 18 (Online play, chat moderation, fair play): NOT STARTED
- TASK 22 (Bot movement and UI/settings bugs): NOT STARTED
- TASK 23 (Scope view fix): NOT STARTED
- TASK 24 (Realistic sound and announcer): NOT STARTED
- TASK 25 (Network, friends, server architecture): NOT STARTED
- FINAL TASK (Full QA and polish): NOT STARTED

## IN PROGRESS
- None (ready to start **TASK 16** — Weapons, Buy Menu, Economy, Spray).

## FILE CHANGES (this session)
### ADDED
- `/server.ts` (AI Studio preview Express server serving `docs/` on port 3000)
- `/PROJECT_NOTES.md`
- `/TASKS.md` (copied from `aizensamayoukso-spec/arena-strike-game2` main)
- `/docs/*` (copied from `aizensamayoukso-spec/arena-strike-game2` main, exact structure including binary assets)
- `/docs/assets/tiers/low/manifest.json` (Task 10: Low tier metadata)
- `/docs/assets/tiers/medium/manifest.json` (Task 10: Medium tier metadata)
- `/docs/assets/tiers/high/manifest.json` (Task 10: High tier metadata)
- `/docs/assets/tiers/ultra/manifest.json` (Task 10: Ultra tier metadata)

### CHANGED
- `/metadata.json`
- `/index.html`
- `/package.json`
- `/docs/game.js` (Tasks 19–21, 7–14; Task 15: `showMatchStartSequence` with Loading -> Agent Select `LOCK IN` Zey + 12s auto-lock -> Pre-Match VS screen with portraits & rank icons, `showGuidedTutorial` + `Settings > Help` tab, animated start background off on low presets)
- `/docs/styles.css` (Task 19–21, 10, 12, 14; Task 15: `.menu-anim-bg`, `.prematch-overlay`, `.agent-select-card`, `.vs-grid`, `.vs-player-row`, `.vs-badge`, `.guided-tut-overlay`)
- `/docs/index.html` (Task 21: `#loading-cache-controls` with Pause/Resume & Play Now / Download Later buttons)
- `/docs/sw.js` (version bumped `1.8.0` -> `1.20.0`, removed obsolete `.zip` bypass, added 4 tier manifests to `ASSETS`)
- `/docs/pwa.js` (version bumped `1.8.0` -> `1.20.0`)
- `/docs/version.json` (version bumped `1.8.0` -> `1.20.0`)
- `/docs/assets/manifest.json` (added `"version"` + `"tiers"` index, bumped to `1.20.0`)

### DELETED
- `/docs/arena-strike-lite.zip` (removed per Task 21)

## FILE MAP
- `docs/index.html` — Main HTML shell, loading/cache controls, menu/sub/game/modal screens, SVG sharpen filter
- `docs/styles.css` — All styles including `.hud-perf-detailed`, `.gfx-graded`, `.loading-cache-controls`, `.cache-status-badge`, tier modal & benchmark UI
- `docs/game.js` — Full game engine, UI, bots, maps, weapons, audio, `GAME_MODES`, `SmartCacheManager`, `PerfMonitor`, `HDPackManager`, `TierAssetManager`, 10s benchmark
- `docs/backend.js` — Firebase & WebRTC multiplayer signaling/netcode
- `docs/pwa.js` — PWA install prompt, SW registration, minVersion check (`1.20.0`)
- `docs/sw.js` — Service worker (`1.20.0`), 38/38 ASSETS verified
- `docs/version.json` — Version manifest (`1.20.0`)
- `docs/assets/manifest.json` — Versioned asset manifest (`1.20.0`, 189.29 MB) with `"tiers"` index
- `docs/assets/tiers/{low,medium,high,ultra}/manifest.json` — Quality tier folder manifests (verified against existing files)
- `docs/assets/` — Binary textures (PNG), previews (WebP), audio (WAV)
- `docs/vendor/` — `three.module.min.js`, `peerjs.min.js`

## TOP ROOT CAUSES FOUND & FIXED (TASK 19)
1. `GRAPHICS_PRESETS.low` forced `minLongEdge: 960` with no `very_low`/`very_very_low` tier.
2. `HDPackManager.applyRealTextureToMaterial` decoded full 2048x2048 textures (~21 MB VRAM each with mipmaps) with no downscaling and never freed old maps.
3. `MatchEngine.cleanup()` disposed only `renderer`, leaking world geometry, materials, textures, actor meshes, FX pool, and audio ambience buffers across matches.
4. `FxPool` allocated 40 separate `MeshBasicMaterial` + 16 separate `LineBasicMaterial` + 16 ring materials (~72 extra shader/state switches).
5. Every bot ran full AI every frame with no staggering; `AudioEngine` eagerly decoded 14 WAV files even on weak devices.
6. `GameHud.setPerfText()` mutated DOM every sample even when unchanged.

## HONEST DEVICE ASSESSMENT (Infinix Smart 8 Go — Helio G36 / PowerVR GE8320 / 2 GB RAM)
- Realistically holds a steady **locked 30 FPS** on **Very Very Low** or **Very Low** (360p–480p render scale with light sharpen + dynamic resolution + baked vertex AO + blob shadows on Very Low, capped 256/512px textures, 8–10 audio voices, staggered bot AI). Medium/High at 60–90 FPS is not realistic on PowerVR GE8320.

## KNOWN BUGS
- None known from syntax/asset checks. Runtime playtest verification still recommended for remaining tasks.


## BUGFIX v1.20.1 (match could not start: blank screen)
- `showMatchStartSequence`: `MAPS.find` -> `MAPS[matchCfg.mapId] || MAPS.yard` (MAPS is an object, not an array)
- `MatchEngine.syncWeaponVisual`: `this.hud?.` (called before HUD exists; re-synced after HUD creation)
- `GameHud.buildDom`: `this.config.mode` -> `this.modeInfo.mode`
- CHANGED: docs/game.js, docs/sw.js, docs/pwa.js, docs/version.json, PROJECT_NOTES.md
