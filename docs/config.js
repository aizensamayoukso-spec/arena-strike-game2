// Arena Strike runtime transport & backend configuration.
// Keep RELAY_URL empty ('') to use free WebRTC P2P + Firebase RTDB signaling.
// Plug in a WebSocket/Durable Objects relay URL later without changing game code.
(function (globalScope) {
  'use strict';
  globalScope.ARENA_CONFIG = {
    RELAY_URL: '',
    // Supabase (public values only: URL + publishable key are SAFE to be in the client; NEVER put the secret key here)
    SUPABASE_URL: 'https://xqpmtpmfiuqnghltwxen.supabase.co',
    SUPABASE_EMAIL_DOMAIN: 'gmail.com',
    SUPABASE_KEY: 'sb_publishable_mTDqGqzc5nv8JVc4IpLL5Q_OHYCCQ6W',
    STUN_SERVERS: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    TICK_RATE_HZ: 24,
    MAX_LAG_COMP_MS: 250
  };
})(typeof window !== 'undefined' ? window : globalThis);
