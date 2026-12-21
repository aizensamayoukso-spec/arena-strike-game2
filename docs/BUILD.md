# Arena Strike — Android APK Packaging Guide

Arena Strike is a static offline-first PWA inside `docs/`.

## Option 1: Trusted Web Activity (Bubblewrap) — Smallest APK (< 5 MB)
1. Deploy `docs/` via GitHub Pages (HTTPS required).
2. Install Bubblewrap: `npm install -g @bubblewrap/cli`
3. Initialize from your live manifest:
   `bubblewrap init --manifest https://<user>.github.io/<repo>/manifest.webmanifest`
4. Build signed APK/AAB:
   `bubblewrap build`
5. Note: textures/audio remain lazily cached in Cache Storage so the initial install stays tiny for 2 GB RAM phones.

## Option 2: Capacitor (Embedded Local Bundle)
1. Copy `docs/` into `www/` of a Capacitor project.
2. Run `npx cap add android && npx cap sync android`.
3. Open Android Studio (`npx cap open android`) and build a release APK.
4. Keep `docs/assets/` compressed to stay comfortably under phone storage limits.
