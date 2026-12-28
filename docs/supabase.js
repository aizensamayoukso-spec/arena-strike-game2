// Arena Strike - Supabase adapter (accounts, points, shop, bans, owner panel).
// Active only when ARENA_CONFIG.SUPABASE_URL + SUPABASE_KEY are set. The library is loaded lazily from
// vendor/supabase.js (local copy, no CDN) and ONLY when the player is online. Offline play never touches this file.
// Only the PUBLIC publishable key lives in the client. All money/ban/role logic runs on the server (server/supabase.sql).
(function (g) {
  'use strict';
  var CFG = g.ARENA_CONFIG || {};
  var BE = g.ArenaBackend;
  if (!BE || !CFG.SUPABASE_URL || !CFG.SUPABASE_KEY) return;

  var SESS_KEY = 'arena_sb_session_v1';
  var DEV_KEY = 'arena_device_id_v1';
  // Hidden login email = <username>@<domain>. Supabase rejects domains it cannot verify, so we try a list of
  // well-known domains in order (no email is ever sent: "Confirm email" is OFF and password reset is disabled).
  var EMAIL_DOMAINS = [CFG.SUPABASE_EMAIL_DOMAIN, 'gmail.com', 'outlook.com'].filter(function (d, i, a) { return d && a.indexOf(d) === i; });
  var client = null;
  var clientPromise = null;
  var profile = null;
  var listeners = new Set();

  function isOnline() { return typeof navigator === 'undefined' ? true : navigator.onLine !== false; }
  function nowMs() { return Date.now(); }

  function readSess() {
    try {
      var s = JSON.parse(localStorage.getItem(SESS_KEY) || 'null');
      return s && s.uid ? s : null;
    } catch (_) { return null; }
  }
  function verificationState(sess) {
    if (!sess) {
      return { hasAccount: false, isGmailLinked: false, isVerified: false, loginEmail: '', pendingGmail: '', createdAt: 0, daysLeft: 0, msLeft: 0, expired: false, urgency: 'none' };
    }
    // Username + password accounts: no email verification is required.
    return { hasAccount: true, isGmailLinked: true, isVerified: true, loginEmail: '', pendingGmail: '', createdAt: Number(sess.createdAt) || 0, daysLeft: 999, msLeft: 999 * 86400000, expired: false, urgency: 'none' };
  }
  function notify() {
    var s = readSess();
    var vs = verificationState(s);
    listeners.forEach(function (fn) { try { fn(s, vs); } catch (_) {} });
  }
  function writeSess(s) {
    try {
      if (s) localStorage.setItem(SESS_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESS_KEY);
    } catch (_) {}
    notify();
  }

  function deviceId() {
    try {
      var d = localStorage.getItem(DEV_KEY);
      if (d && d.length >= 12) return d;
      var a = new Uint8Array(16);
      (g.crypto || {}).getRandomValues ? g.crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.floor(Math.random() * 256); });
      d = 'd_' + Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      localStorage.setItem(DEV_KEY, d);
      return d;
    } catch (_) { return 'd_unknown'; }
  }

  function loadLib() {
    return new Promise(function (resolve, reject) {
      if (g.supabase && g.supabase.createClient) return resolve(g.supabase);
      var s = document.createElement('script');
      s.src = 'vendor/supabase.js';
      s.onload = function () { (g.supabase && g.supabase.createClient) ? resolve(g.supabase) : reject(new Error('lib_missing')); };
      s.onerror = function () { reject(new Error('lib_load_failed')); };
      document.head.appendChild(s);
    });
  }
  async function getClient() {
    if (client) return client;
    if (!clientPromise) {
      clientPromise = loadLib().then(function (lib) {
        client = lib.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'arena-sb-auth',
            // no cross-tab lock: the browser Navigator Lock can hang sign-up on some phones/webviews
            lock: async function (_name, _timeout, fn) { return await fn(); } }
        });
        return client;
      });
    }
    try { return await clientPromise; } catch (e) { clientPromise = null; throw e; }
  }
  async function rpc(name, args) {
    var c = await getClient();
    var r = await withTimeout(c.rpc(name, args || {}), 20000);
    if (r.error) throw r.error;
    return r.data;
  }

  function withTimeout(promise, ms) {
    var t;
    var timeout = new Promise(function (_, rej) { t = setTimeout(function () { rej(new Error('timeout')); }, ms); });
    return Promise.race([promise, timeout]).then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; });
  }

  function mapErr(e) {
    var m = String((e && (e.message || e.error_description || e.error)) || e || '').toLowerCase();
    if (m === 'timeout') return 'timeout';
    if (!isOnline() || m.indexOf('failed to fetch') >= 0 || m.indexOf('networkerror') >= 0 || m.indexOf('lib_load_failed') >= 0) return 'offline';
    if (m.indexOf('invalid login') >= 0 || m.indexOf('invalid_credentials') >= 0) return 'invalid_credentials';
    if (m.indexOf('already registered') >= 0 || m.indexOf('already been registered') >= 0 || m.indexOf('username taken') >= 0 || m.indexOf('user_already_exists') >= 0) return 'username_taken';
    if (m.indexOf('password should be') >= 0 || m.indexOf('weak_password') >= 0) return 'weak_password';
    if (m.indexOf('banned') >= 0) return 'banned';
    if (m.indexOf('rate limit') >= 0 || m.indexOf('too many') >= 0 || m.indexOf('over_request_rate_limit') >= 0) return 'too_many_requests';
    if (m.indexOf('not allowed') >= 0 || m.indexOf('permission') >= 0) return 'permission_denied';
    if (m.indexOf('email address') >= 0 && m.indexOf('invalid') >= 0) return 'email_domain_invalid';
    if (m.indexOf('signups not allowed') >= 0 || m.indexOf('email_provider_disabled') >= 0) return 'operation_not_allowed';
    return (e && (e.message || e.code)) ? String(e.message || e.code).slice(0, 120) : 'unknown_error';
  }

  function sessFromProfile(p, prev) {
    return {
      uid: p.id,
      username: p.username,
      usernameLower: String(p.username).toLowerCase(),
      loginEmail: '',
      emailVerified: true,
      createdAt: p.created_at ? Date.parse(p.created_at) || (prev && prev.createdAt) || nowMs() : ((prev && prev.createdAt) || nowMs()),
      role: p.role || 'player',
      isOwner: !!p.is_owner,
      unlockAll: !!p.unlock_all
    };
  }

  function applyProfile(p) {
    if (!p) return;
    profile = p;
    var prev = readSess();
    writeSess(sessFromProfile(p, prev));
    try { if (typeof g.ArenaSBApply === 'function') g.ArenaSBApply(p); } catch (_) {}
    try { g.dispatchEvent(new CustomEvent('arena-profile-updated', { detail: { role: p.role } })); } catch (_) {}
  }

  function fireBanned(info) {
    try { g.dispatchEvent(new CustomEvent('arena-banned', { detail: info || {} })); } catch (_) {}
  }

  async function doSignOut() {
    try { if (client) await client.auth.signOut(); } catch (_) {}
    profile = null;
    writeSess(null);
    return { ok: true };
  }

  async function signUp(opts) {
    opts = opts || {};
    var v = BE.validateUsername(opts.username);
    if (!v.ok) return v;
    var password = String(opts.password || '');
    if (password.length < 6) return { ok: false, error: 'weak_password' };
    if (!isOnline()) return { ok: false, error: 'offline' };
    try {
      var c = await withTimeout(getClient(), 20000);
      var ban = await rpc('check_ban', { p_device: deviceId() });
      if (ban && ban.banned) return { ok: false, error: 'banned', reason: ban.reason || '', until: ban.until || null };
      var r = null;
      for (var di = 0; di < EMAIL_DOMAINS.length; di++) {
        r = await withTimeout(c.auth.signUp({ email: v.usernameLower + '@' + EMAIL_DOMAINS[di], password: password }), 20000);
        if (!r.error || mapErr(r.error) !== 'email_domain_invalid') break;
      }
      if (r.error) return { ok: false, error: mapErr(r.error) };
      if (!r.data || !r.data.session) return { ok: false, error: 'email_confirm_on' };
      var p = await rpc('create_profile', { p_username: v.username, p_device: deviceId() });
      var created = nowMs();
      applyProfile(p);
      var s = readSess();
      return { ok: true, user: s, createdAt: s ? s.createdAt : created, updatedAt: created };
    } catch (e) {
      return { ok: false, error: mapErr(e) };
    }
  }

  async function signIn(opts) {
    opts = opts || {};
    var v = BE.validateUsername(opts.username);
    if (!v.ok) return v;
    var password = String(opts.password || '');
    if (!password) return { ok: false, error: 'invalid_credentials' };
    if (!isOnline()) return { ok: false, error: 'offline' };
    try {
      var c = await getClient();
      var ban0 = await rpc('check_ban', { p_device: deviceId() });
      if (ban0 && ban0.banned) return { ok: false, error: 'banned', reason: ban0.reason || '', until: ban0.until || null };
      var r = null;
      for (var dj = 0; dj < EMAIL_DOMAINS.length; dj++) {
        r = await withTimeout(c.auth.signInWithPassword({ email: v.usernameLower + '@' + EMAIL_DOMAINS[dj], password: password }), 20000);
        var code = r.error ? mapErr(r.error) : '';
        if (!r.error || (code !== 'invalid_credentials' && code !== 'email_domain_invalid')) break;
      }
      if (r.error) return { ok: false, error: mapErr(r.error) };
      var t = await rpc('touch_profile', { p_device: deviceId() });
      if (t && t.banned) {
        await doSignOut();
        return { ok: false, error: 'banned', reason: t.reason || '', until: t.until || null };
      }
      var p = await rpc('my_profile');
      if (!p) p = await rpc('create_profile', { p_username: v.username, p_device: deviceId() });
      applyProfile(p);
      return { ok: true, user: readSess(), profileToApply: null, useCloud: false };
    } catch (e) {
      return { ok: false, error: mapErr(e) };
    }
  }

  // Re-check ban + refresh points/owned items from the server. Safe to call often; does nothing offline.
  async function refreshProfile() {
    var sess = readSess();
    if (!sess || !isOnline()) return { ok: false, error: 'offline' };
    try {
      var c = await getClient();
      var got = await c.auth.getSession();
      if (!got.data || !got.data.session) { writeSess(null); return { ok: false, error: 'expired' }; }
      var t = await rpc('touch_profile', { p_device: deviceId() });
      if (t && t.banned) {
        await doSignOut();
        fireBanned({ reason: t.reason || '', until: t.until || null });
        return { ok: false, error: 'banned' };
      }
      var p = await rpc('my_profile');
      if (p) applyProfile(p);
      return { ok: true, profile: p };
    } catch (e) {
      return { ok: false, error: mapErr(e) };
    }
  }

  async function safeProfileCall(name, args) {
    if (!readSess()) return { ok: false, error: 'not_signed_in' };
    if (!isOnline()) return { ok: false, error: 'offline' };
    try {
      var p = await rpc(name, args);
      if (p) applyProfile(p);
      return { ok: true, profile: p };
    } catch (e) {
      return { ok: false, error: mapErr(e) };
    }
  }

  async function adminCall(name, args) {
    var s = readSess();
    if (!s || !s.isOwner) return { ok: false, error: 'permission_denied' };
    if (!isOnline()) return { ok: false, error: 'offline' };
    try {
      return { ok: true, data: await rpc(name, args) };
    } catch (e) {
      return { ok: false, error: mapErr(e) };
    }
  }

  async function adminLike(name, args) {
    if (!readSess()) return { ok: false, error: 'not_signed_in' };
    if (!isOnline()) return { ok: false, error: 'offline' };
    try { return { ok: true, data: await rpc(name, args) }; } catch (e) { return { ok: false, error: mapErr(e) }; }
  }

  var api = {
    isActive: function () { return !!readSess(); },
    isOwner: function () { var s = readSess(); return !!(s && s.isOwner); },
    getProfile: function () { return profile; },
    deviceId: deviceId,
    refreshProfile: refreshProfile,
    submitMatch: function (ar) { return safeProfileCall('submit_match', { p_ar: Math.max(0, Math.floor(Number(ar) || 0)) }); },
    claimRankCp: function (rank) { return safeProfileCall('claim_rank_cp', { p_rank: String(rank || '') }); },
    buyItem: function (itemId) { return safeProfileCall('buy_item', { p_item: String(itemId || '') }); },
    reportPlayer: async function (target, reason) {
      if (!readSess() || !isOnline()) return { ok: false, error: 'offline' };
      try { await rpc('report_player', { p_target: String(target || ''), p_reason: String(reason || '') }); return { ok: true }; }
      catch (e) { return { ok: false, error: mapErr(e) }; }
    },
    friends: {
      list: async function () {
        if (!readSess() || !isOnline()) return { ok: false, error: 'offline', data: [] };
        try { return { ok: true, data: (await rpc('list_friends')) || [] }; } catch (e) { return { ok: false, error: mapErr(e), data: [] }; }
      },
      add: function (u) { return adminLike('send_friend_request', { p_username: String(u || '').trim() }); },
      respond: function (u, accept) { return adminLike('respond_friend_request', { p_username: String(u || ''), p_accept: !!accept }); },
      remove: function (u) { return adminLike('remove_friend', { p_username: String(u || '') }); }
    },
    admin: {
      findUser: function (q) { return adminCall('admin_find_user', { p_query: String(q || '') }); },
      addPoints: function (u, ar, cp) { return adminCall('admin_add_points', { p_username: u, p_ar: Math.floor(Number(ar) || 0), p_cp: Math.floor(Number(cp) || 0) }); },
      grantItem: function (u, item) { return adminCall('admin_grant_item', { p_username: u, p_item: item }); },
      ban: function (u, reason, hours, banDevice, banIp) {
        return adminCall('admin_ban', { p_username: u, p_reason: String(reason || ''), p_hours: Math.floor(Number(hours) || 0) || null, p_ban_device: !!banDevice, p_ban_ip: !!banIp });
      },
      unban: function (u) { return adminCall('admin_unban', { p_username: u }); },
      listBans: function () { return adminCall('admin_list_bans', {}); },
      listReports: function () { return adminCall('admin_list_reports', {}); },
      setRole: function (u, role) { return adminCall('admin_set_role', { p_username: u, p_role: role }); }
    }
  };
  g.ArenaSupabase = api;

  // ---- take over the account functions the game already calls ----
  BE.signUp = signUp;
  BE.signIn = signIn;
  BE.signOut = doSignOut;
  BE.getSession = function () { return readSess(); };
  BE.getVerificationState = function (override) { return verificationState(override !== undefined ? override : readSess()); };
  BE.onAuthChange = function (cb) {
    if (typeof cb !== 'function') return function () {};
    listeners.add(cb);
    return function () { listeners.delete(cb); };
  };
  BE.resumeSessionIfOnline = async function () { await refreshProfile(); };
  BE.refreshVerificationStatus = async function () { return { ok: true }; };
  BE.resendVerificationEmail = async function () { return { ok: false, error: 'not_needed' }; };
  BE.linkOrChangeGmail = async function () { return { ok: false, error: 'operation_not_allowed' }; };
  BE.resetPassword = async function () { return { ok: false, error: 'no_recovery_email' }; };
  BE.pushProfile = async function () { return { ok: true }; };
  BE.scheduleProfilePush = function () {};
  BE.syncProfile = async function () { return { ok: true, applied: 'none' }; };
  var oldReport = BE.submitReport;
  BE.submitReport = async function (o) {
    o = o || {};
    var res = await api.reportPlayer(o.targetName || o.targetId, o.reason);
    if (!res.ok && typeof oldReport === 'function') { try { return await oldReport(o); } catch (_) {} }
    return res;
  };

  // heartbeat: keeps "online" status for friends fresh and re-checks bans every minute while the app is open
  setInterval(function () {
    if (!readSess() || !isOnline() || (typeof document !== 'undefined' && document.hidden)) return;
    rpc('touch_profile', { p_device: deviceId() }).then(function (r) {
      if (r && r.banned) { doSignOut().then(function () { fireBanned({ reason: r.reason || '', until: r.until || null }); }); }
    }).catch(function () {});
  }, 60000);

  // when the app comes back online, re-check ban + refresh points
  try { g.addEventListener('online', function () { refreshProfile(); }); } catch (_) {}
})(window);
