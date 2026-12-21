# Arena Strike — Server & Scaling Guide (Free-Tier First)

## Current Architecture (Zero Server Bill)
- **Hosting**: GitHub Pages (static `docs/`).
- **Match traffic**: Peer-to-peer WebRTC (one player hosts; PeerJS / free STUN). Simultaneous matches scale with players with no game-traffic bill.
- **Signaling, accounts & reports**: Firebase Spark plan (lazy-loaded only when online). Lobbies are sharded by region + 30-min bucket (`lobbies/{region}_{bucket}/{code}`) with `onDisconnect().remove()` cleanup.
- **Optional relay hook**: Set `RELAY_URL` in `docs/config.js` (empty by default).

## Honest Free-Tier Limits
- **Firebase Spark**: ~100 simultaneous RTDB connections, 1 GB stored, 10 GB/month download. Cannot enforce true server-authoritative anti-cheat, global dedicated low-ping servers, or tamper-proof currency/bans.
- **WebRTC P2P**: Players behind strict symmetric NAT/firewalls may fail to connect without a TURN relay; the host has inherent latency advantage and can inspect/tamper local state.

## Upgrade Path (Cloudflare Workers + Durable Objects + D1)
1. Create a free Cloudflare account (no card required for basic Workers/D1).
2. Store accounts (hashed passwords), AR/Champion points, ownership, bans, and reports in **D1**.
3. Run a **Worker** API for auth, economy, matchmaking queue, and owner/admin panel actions (server-enforced).
4. Add **Durable Objects** (one room per match) for WebSocket signaling and optional authoritative movement/hit validation (`RELAY_URL`).
5. For ~10,000+ concurrent players: upgrade to Workers Paid ($5+/mo) or deploy regional authoritative game servers (EU, ME/Cairo-adjacent, AS, US) with TURN relays for NAT traversal.

## Accounts, Security & Owner/Admin Panel (Task 33)
- **Never store plaintext passwords locally** (`migrateSaveObj` strips `passHash`/`password` on load).
- **Owner & Admin roles MUST be enforced server-side** (e.g. Cloudflare Workers + D1 or Firebase Admin custom claims), never trusted from client flags or `localStorage`.
- **Owner Panel** (server-verified `role === 'owner'`): search user, ban by account / device ID / IP with duration + reason, unban, grant/deduct AR Points & Champion Points, grant skins/agents, inspect report queue.
- **Admin Role** (server-verified `role === 'admin'`): unlocks cosmetics/agents only; **NO** ban/point panel access.
- **Real-Money Grants**: Displays `"Requires real money, contact the owner on Instagram axistse"` — fulfilled manually through the server-verified Owner Panel.
- **Privacy Notice**: Collect only the minimum fields required for accounts and anti-cheat/bans (username, email if supplied for password reset, hashed password on server, device/IP hash for ban enforcement only).
