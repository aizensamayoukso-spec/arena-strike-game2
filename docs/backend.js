// Arena Strike - Firebase Backend Module (v1.3.1)
// Loads Firebase modular SDK (app, auth, database) lazily via dynamic import() ONLY when online
// and accounts are used. Starts and plays fully OFFLINE even if Firebase CDN files cannot load.
// Zero Analytics, zero Cloud Functions, zero passwords stored locally.
(function (globalScope) {
  'use strict';

  const BACKEND_STORAGE_KEY = 'arena_strike_backend_v2';
  const LEGACY_STORAGE_KEY = 'arena_strike_backend_v1';
  const FIREBASE_VERSION = '11.10.0';
  const FIREBASE_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
  const HIDDEN_EMAIL_DOMAIN = 'arenastrike.app';
  const GRACE_PERIOD_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
  const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;
  const GMAIL_RE = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyB2Mwg05oHjZ3uIscAsDNzOQYawHNOw87o',
    authDomain: 'name-f9d3f.firebaseapp.com',
    databaseURL: 'https://name-f9d3f-default-rtdb.firebaseio.com',
    projectId: 'name-f9d3f',
    storageBucket: 'name-f9d3f.firebasestorage.app',
    messagingSenderId: '222483346399',
    appId: '1:222483346399:web:6c96970dbdb18f8a780a6a'
  };

  let fb = null; // { appMod, authMod, dbMod, app, auth, db }
  let fbInitPromise = null;
  let authListenerBound = false;
  let pushTimer = null;
  let peerTransport = null;
  const authListeners = new Set();

  // Remove legacy v1 local mock store (which contained old passHash/nickname data).
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(LEGACY_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch (_) {}

  function readStore() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(BACKEND_STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        const sess = parsed.session && typeof parsed.session === 'object' ? parsed.session : null;
        return {
          session: sess ? sanitizeSession(sess) : null,
          friends: Array.isArray(parsed.friends) ? parsed.friends : [],
          rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
          invites: Array.isArray(parsed.invites) ? parsed.invites : []
        };
      }
    } catch (_) {}
    return { session: null, friends: [], rooms: [], invites: [] };
  }

  function writeStore(store) {
    try {
      if (typeof localStorage !== 'undefined') {
        const safe = {
          session: store.session ? sanitizeSession(store.session) : null,
          friends: Array.isArray(store.friends) ? store.friends : [],
          rooms: Array.isArray(store.rooms) ? store.rooms : [],
          invites: Array.isArray(store.invites) ? store.invites : []
        };
        localStorage.setItem(BACKEND_STORAGE_KEY, JSON.stringify(safe));
      }
    } catch (_) {}
  }

  function sanitizeSession(s) {
    // Explicit allowlist guarantees no password or sensitive token is ever persisted here.
    return {
      uid: String(s.uid || ''),
      username: String(s.username || ''),
      usernameLower: String(s.usernameLower || normalizeUsernameLower(s.username)),
      loginEmail: String(s.loginEmail || ''),
      pendingGmail: String(s.pendingGmail || ''),
      emailVerified: Boolean(s.emailVerified),
      createdAt: Number(s.createdAt) || 0,
      updatedAt: Number(s.updatedAt) || 0,
      signedInAt: Number(s.signedInAt) || 0,
      friendCode: String(s.friendCode || ''),
      role: (s.role === 'owner' || s.role === 'admin') ? s.role : 'player'
    };
  }

  function notifyAuthListeners() {
    const sess = readStore().session;
    const vstate = getVerificationState(sess);
    authListeners.forEach((fn) => {
      try { fn(sess, vstate); } catch (_) {}
    });
  }

  function onAuthChange(cb) {
    if (typeof cb !== 'function') return () => {};
    authListeners.add(cb);
    return () => authListeners.delete(cb);
  }

  function isOnline() {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

  function normalizeUsernameLower(raw) {
    return String(raw || '').trim().toLowerCase();
  }

  function hiddenEmailFor(usernameLower) {
    return `${usernameLower}@${HIDDEN_EMAIL_DOMAIN}`;
  }

  function validateUsername(raw) {
    const clean = String(raw || '').trim();
    if (!clean) return { ok: false, error: 'username_required' };
    if (clean.length < 3 || clean.length > 16) return { ok: false, error: 'username_length' };
    if (!USERNAME_RE.test(clean)) return { ok: false, error: 'username_chars' };
    return { ok: true, username: clean, usernameLower: clean.toLowerCase() };
  }

  function isGmailAddress(email) {
    const e = String(email || '').trim().toLowerCase();
    return GMAIL_RE.test(e) && e.length <= 120;
  }

  function isValidGmail(raw) {
    const clean = String(raw || '').trim().toLowerCase();
    if (!clean) return { ok: false, error: 'gmail_required' };
    if (!isGmailAddress(clean)) return { ok: false, error: 'gmail_invalid' };
    return { ok: true, gmail: clean };
  }

  function maskEmail(email) {
    const e = String(email || '');
    const at = e.indexOf('@');
    if (at <= 0) return e;
    const local = e.slice(0, at);
    const domain = e.slice(at);
    if (local.length <= 2) return local[0] + '*' + domain;
    return local[0] + '***' + local[local.length - 1] + domain;
  }

  function makeFriendCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'AS-';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function mapFirebaseError(err) {
    const code = String((err && err.code) || '');
    if (code === 'auth/network-request-failed' || !isOnline()) return 'offline';
    if (code === 'auth/email-already-in-use') return 'username_taken';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'invalid_credentials';
    if (code === 'auth/weak-password') return 'weak_password';
    if (code === 'auth/invalid-email') return 'gmail_invalid';
    if (code === 'auth/requires-recent-login') return 'requires_recent_login';
    if (code === 'auth/user-token-expired') return 'session_expired_relogin';
    if (code === 'auth/too-many-requests') return 'too_many_requests';
    if (code === 'auth/operation-not-allowed') return 'operation_not_allowed';
    if (code === 'timeout' || code === 'deadline-exceeded') return 'timeout';
    if (code.includes('permission-denied') || String(err && err.message || '').toLowerCase().includes('permission_denied')) return 'permission_denied';
    return code || 'unknown_error';
  }

  function withTimeout(promise, ms = 10000, errCode = 'timeout') {
    let timer = null;
    return Promise.race([
      Promise.resolve(promise),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(Object.assign(new Error('Request timed out'), { code: errCode }));
        }, ms);
      })
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }

  function getSession() {
    return readStore().session;
  }

  function saveSession(partial) {
    const store = readStore();
    store.session = partial ? sanitizeSession({ ...(store.session || {}), ...partial }) : null;
    writeStore(store);
    notifyAuthListeners();
    return store.session;
  }

  function getVerificationState(sessionOverride) {
    const sess = sessionOverride !== undefined ? sessionOverride : readStore().session;
    if (!sess || !sess.uid) {
      return {
        hasAccount: false,
        isGmailLinked: false,
        isVerified: false,
        loginEmail: '',
        pendingGmail: '',
        createdAt: 0,
        daysLeft: 0,
        msLeft: 0,
        expired: false,
        urgency: 'none'
      };
    }
    const isGmailLinked = isGmailAddress(sess.loginEmail);
    const isVerified = isGmailLinked && Boolean(sess.emailVerified);
    const createdAt = Number(sess.createdAt) || Date.now();
    const deadline = createdAt + GRACE_PERIOD_MS;
    const msLeft = Math.max(0, deadline - Date.now());
    const daysLeft = Math.ceil(msLeft / 86400000);
    const expired = !isVerified && msLeft <= 0;
    let urgency = 'none';
    if (!isVerified) {
      if (expired) urgency = 'blocked';
      else if (daysLeft <= 6) urgency = 'urgent';
      else if (daysLeft <= 14) urgency = 'warn';
      else urgency = 'info';
    }
    return {
      hasAccount: true,
      isGmailLinked,
      isVerified,
      loginEmail: sess.loginEmail || '',
      pendingGmail: sess.pendingGmail || '',
      createdAt,
      daysLeft,
      msLeft,
      expired,
      urgency
    };
  }

  async function ensureFirebase() {
    if (fb) return fb;
    if (!isOnline()) throw Object.assign(new Error('Offline'), { code: 'auth/network-request-failed' });
    if (fbInitPromise) return fbInitPromise;
    fbInitPromise = (async () => {
      const [appMod, authMod, dbMod] = await withTimeout(Promise.all([
        import(`${FIREBASE_CDN}/firebase-app.js`),
        import(`${FIREBASE_CDN}/firebase-auth.js`),
        import(`${FIREBASE_CDN}/firebase-database.js`)
      ]), 10000, 'timeout');
      const app = appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      try {
        await authMod.setPersistence(auth, authMod.browserLocalPersistence);
      } catch (_) {}
      const db = dbMod.getDatabase(app);
      fb = { appMod, authMod, dbMod, app, auth, db };

      if (!authListenerBound) {
        authListenerBound = true;
        authMod.onAuthStateChanged(auth, (user) => {
          const cur = readStore().session;
          if (!user || !cur || cur.uid !== user.uid) return;
          const nextEmail = String(user.email || cur.loginEmail || '');
          const nextVerified = Boolean(user.emailVerified);
          const pendingCleared = isGmailAddress(nextEmail) && nextEmail.toLowerCase() === String(cur.pendingGmail || '').toLowerCase();
          if (nextEmail !== cur.loginEmail || nextVerified !== cur.emailVerified || pendingCleared) {
            saveSession({
              loginEmail: nextEmail,
              emailVerified: nextVerified,
              pendingGmail: pendingCleared ? '' : cur.pendingGmail
            });
          }
        });
      }
      return fb;
    })().catch((err) => {
      fbInitPromise = null;
      throw err;
    });
    return fbInitPromise;
  }

  async function waitForAuthReady() {
    const inst = await ensureFirebase();
    if (inst.auth.currentUser) return inst.auth.currentUser;
    if (typeof inst.auth.authStateReady === 'function') {
      await inst.auth.authStateReady();
      return inst.auth.currentUser;
    }
    return new Promise((resolve) => {
      const unsub = inst.authMod.onAuthStateChanged(inst.auth, (u) => {
        unsub();
        resolve(u);
      });
    });
  }

  function extractCloudProfile(localProfile, username, usernameLower, loginEmail, emailVerified, pendingGmail, friendCode, createdAtVal, updatedAtVal) {
    const lp = localProfile && typeof localProfile === 'object' ? localProfile : {};
    const out = {
      username,
      usernameLower,
      loginEmail,
      pendingGmail: pendingGmail || '',
      emailVerified: Boolean(emailVerified),
      friendCode: friendCode || makeFriendCode(),
      updatedAt: Number(updatedAtVal) || Date.now(),
      ruleset: lp.ruleset === 'pro' ? 'pro' : 'normal',
      language: lp.language === 'ar' ? 'ar' : 'en',
      equippedPrimary: String(lp.equippedPrimary || 'arenful'),
      equippedSidearm: String(lp.equippedSidearm || 'pop'),
      character: lp.character && typeof lp.character === 'object' ? lp.character : {},
      weaponConfigs: lp.weaponConfigs && typeof lp.weaponConfigs === 'object' ? lp.weaponConfigs : {},
      hudLayout: lp.hudLayout && typeof lp.hudLayout === 'object' ? lp.hudLayout : {},
      settings: lp.settings && typeof lp.settings === 'object' ? lp.settings : {},
      ranks: lp.ranks && typeof lp.ranks === 'object' ? lp.ranks : {},
      stats: lp.stats && typeof lp.stats === 'object' ? lp.stats : {}
    };
    if (createdAtVal !== undefined) out.createdAt = createdAtVal;
    return out;
  }

  async function lookupUsernameEntry(usernameLower) {
    const inst = await ensureFirebase();
    const snap = await withTimeout(inst.dbMod.get(inst.dbMod.ref(inst.db, `usernames/${usernameLower}`)), 8000, 'timeout');
    return snap.exists() ? snap.val() : null;
  }

  async function signUp(opts = {}) {
    const v = validateUsername(opts.username);
    if (!v.ok) return v;
    const password = String(opts.password || '');
    if (password.length < 6) return { ok: false, error: 'weak_password' };
    if (!isOnline()) return { ok: false, error: 'offline' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    // Pre-check username availability
    try {
      const existing = await lookupUsernameEntry(v.usernameLower);
      if (existing) return { ok: false, error: 'username_taken' };
    } catch (_) {
      // If lookup fails due to rules/network, Auth + RTDB rule still enforce uniqueness below.
    }

    const hiddenEmail = hiddenEmailFor(v.usernameLower);
    let userCred;
    try {
      userCred = await withTimeout(inst.authMod.createUserWithEmailAndPassword(inst.auth, hiddenEmail, password), 12000, 'timeout');
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    const user = userCred.user;
    const friendCode = makeFriendCode();

    // 1. Claim unique username index FIRST (rules require this before writing /users/{uid}).
    try {
      await withTimeout(inst.dbMod.set(inst.dbMod.ref(inst.db, `usernames/${v.usernameLower}`), {
        uid: user.uid,
        loginEmail: hiddenEmail
      }), 10000, 'timeout');
    } catch (err) {
      try { await withTimeout(inst.authMod.deleteUser(user), 5000, 'timeout'); } catch (_) {}
      const mapped = mapFirebaseError(err);
      return { ok: false, error: mapped === 'permission_denied' ? 'username_taken' : mapped };
    }

    // 2. Write profile with server timestamp for immutable createdAt.
    const nowLocal = Date.now();
    const profilePayload = extractCloudProfile(
      opts.profile,
      v.username,
      v.usernameLower,
      hiddenEmail,
      false,
      '',
      friendCode,
      inst.dbMod.serverTimestamp(),
      nowLocal
    );

    try {
      await withTimeout(inst.dbMod.set(inst.dbMod.ref(inst.db, `users/${user.uid}`), profilePayload), 10000, 'timeout');
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    // Read back exact server createdAt
    let createdAt = nowLocal;
    try {
      const snap = await withTimeout(inst.dbMod.get(inst.dbMod.ref(inst.db, `users/${user.uid}/createdAt`)), 5000, 'timeout');
      if (snap.exists()) createdAt = Number(snap.val()) || nowLocal;
    } catch (_) {}

    const session = saveSession({
      uid: user.uid,
      username: v.username,
      usernameLower: v.usernameLower,
      loginEmail: hiddenEmail,
      pendingGmail: '',
      emailVerified: false,
      createdAt,
      updatedAt: nowLocal,
      signedInAt: nowLocal,
      friendCode,
      role: 'player'
    });

    return { ok: true, user: session, createdAt, updatedAt: nowLocal };
  }

  async function syncEmailIndexIfNeeded(inst, user, usernameLower, prevEmail) {
    const authEmail = String(user.email || '');
    if (!authEmail || !usernameLower) return authEmail;
    if (authEmail !== prevEmail) {
      try {
        await inst.dbMod.set(inst.dbMod.ref(inst.db, `usernames/${usernameLower}`), {
          uid: user.uid,
          loginEmail: authEmail
        });
      } catch (_) {}
    }
    return authEmail;
  }

  async function signIn(opts = {}) {
    const v = validateUsername(opts.username);
    if (!v.ok) return v;
    const password = String(opts.password || '');
    if (!password) return { ok: false, error: 'invalid_credentials' };
    if (!isOnline()) return { ok: false, error: 'offline' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    // Look up the account's current Firebase login email from /usernames/{usernameLower}
    let loginEmail = hiddenEmailFor(v.usernameLower);
    try {
      const entry = await lookupUsernameEntry(v.usernameLower);
      if (entry && entry.loginEmail) {
        loginEmail = String(entry.loginEmail);
      }
    } catch (_) {}

    let userCred;
    try {
      userCred = await withTimeout(inst.authMod.signInWithEmailAndPassword(inst.auth, loginEmail, password), 12000, 'timeout');
    } catch (err) {
      // If user recently confirmed a Gmail change before signing in, retry once with cached pendingGmail.
      const prevSess = readStore().session;
      const candidate = prevSess && prevSess.usernameLower === v.usernameLower ? prevSess.pendingGmail : '';
      if (candidate && candidate !== loginEmail && mapFirebaseError(err) === 'invalid_credentials') {
        try {
          userCred = await withTimeout(inst.authMod.signInWithEmailAndPassword(inst.auth, candidate, password), 12000, 'timeout');
          loginEmail = candidate;
        } catch (err2) {
          return { ok: false, error: mapFirebaseError(err2) };
        }
      } else {
        return { ok: false, error: mapFirebaseError(err) };
      }
    }

    const user = userCred.user;
    try {
      await withTimeout(inst.authMod.reload(user), 6000, 'timeout');
      await withTimeout(user.getIdToken(true), 6000, 'timeout');
    } catch (_) {}

    const authEmail = String(user.email || loginEmail);
    const emailVerified = Boolean(user.emailVerified);
    await syncEmailIndexIfNeeded(inst, user, v.usernameLower, loginEmail);

    // Fetch cloud profile and resolve conflict by newer updatedAt
    let cloud = null;
    try {
      const snap = await withTimeout(inst.dbMod.get(inst.dbMod.ref(inst.db, `users/${user.uid}`)), 8000, 'timeout');
      if (snap.exists()) cloud = snap.val();
    } catch (_) {}

    const lp = opts.localProfile && typeof opts.localProfile === 'object' ? opts.localProfile : {};
    const localUpdated = Number(lp.updatedAt) || 0;
    const cloudUpdated = Number(cloud && cloud.updatedAt) || 0;
    const useCloud = Boolean(cloud && cloudUpdated >= localUpdated);
    const createdAt = Number(cloud && cloud.createdAt) || Date.now();
    const friendCode = (cloud && cloud.friendCode) || makeFriendCode();
    const pendingCleared = isGmailAddress(authEmail) && cloud && cloud.pendingGmail && authEmail.toLowerCase() === String(cloud.pendingGmail).toLowerCase();
    const pendingGmail = pendingCleared ? '' : String((cloud && cloud.pendingGmail) || '');
    const actualUsername = String((cloud && cloud.username) || v.username);

    // Keep emailVerified & loginEmail synced in /users/{uid} (skip gracefully if blocked after 30 days).
    const mergedUpdated = useCloud ? cloudUpdated : Math.max(localUpdated, Date.now());
    const session = saveSession({
      uid: user.uid,
      username: actualUsername,
      usernameLower: v.usernameLower,
      loginEmail: authEmail,
      pendingGmail,
      emailVerified,
      createdAt,
      updatedAt: mergedUpdated,
      signedInAt: Date.now(),
      friendCode
    });

    if (cloud && (cloud.loginEmail !== authEmail || Boolean(cloud.emailVerified) !== emailVerified || pendingCleared)) {
      try {
        await inst.dbMod.update(inst.dbMod.ref(inst.db, `users/${user.uid}`), {
          loginEmail: authEmail,
          emailVerified,
          pendingGmail
        });
      } catch (_) {}
    }

    if (!useCloud && opts.localProfile) {
      await pushProfile(opts.localProfile).catch(() => {});
    }

    return {
      ok: true,
      user: session,
      profileToApply: useCloud ? cloud : null,
      useCloud
    };
  }

  async function signOut() {
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (fb && fb.auth) {
      try { await fb.authMod.signOut(fb.auth); } catch (_) {}
    } else if (isOnline()) {
      try {
        const inst = await ensureFirebase();
        await inst.authMod.signOut(inst.auth);
      } catch (_) {}
    }
    saveSession(null);
    return { ok: true };
  }

  async function resetPassword(opts = {}) {
    const v = validateUsername(opts.username);
    if (!v.ok) return v;
    if (!isOnline()) return { ok: false, error: 'offline' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    let entry = null;
    try {
      entry = await lookupUsernameEntry(v.usernameLower);
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    if (!entry || !entry.loginEmail) return { ok: false, error: 'account_not_found' };
    const loginEmail = String(entry.loginEmail);
    if (!isGmailAddress(loginEmail)) {
      return { ok: false, error: 'no_recovery_email' };
    }

    try {
      await inst.authMod.sendPasswordResetEmail(inst.auth, loginEmail);
      return { ok: true, sentToHint: maskEmail(loginEmail) };
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }
  }

  async function linkOrChangeGmail(opts = {}) {
    const g = isValidGmail(opts.gmail);
    if (!g.ok) return g;
    const currentPassword = String(opts.currentPassword || '');
    if (!currentPassword) return { ok: false, error: 'password_required' };
    if (!isOnline()) return { ok: false, error: 'offline' };

    const cur = readStore().session;
    if (!cur || !cur.uid) return { ok: false, error: 'not_signed_in' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    const user = await waitForAuthReady();
    if (!user || user.uid !== cur.uid) return { ok: false, error: 'session_expired_relogin' };

    if (String(user.email || '').toLowerCase() === g.gmail && user.emailVerified) {
      return { ok: true, alreadyVerified: true, gmail: g.gmail };
    }

    try {
      const cred = inst.authMod.EmailAuthProvider.credential(user.email, currentPassword);
      await inst.authMod.reauthenticateWithCredential(user, cred);
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    try {
      await inst.authMod.verifyBeforeUpdateEmail(user, g.gmail);
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    // Store pending Gmail locally (and best-effort in cloud if still within grace period / verified)
    saveSession({ pendingGmail: g.gmail });
    try {
      await inst.dbMod.update(inst.dbMod.ref(inst.db, `users/${user.uid}`), {
        pendingGmail: g.gmail
      });
    } catch (_) {}

    return { ok: true, verificationSent: true, gmail: g.gmail };
  }

  async function resendVerificationEmail(opts = {}) {
    if (!isOnline()) return { ok: false, error: 'offline' };
    const cur = readStore().session;
    if (!cur || !cur.uid) return { ok: false, error: 'not_signed_in' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    const user = await waitForAuthReady();
    if (!user || user.uid !== cur.uid) return { ok: false, error: 'session_expired_relogin' };

    const pending = String(cur.pendingGmail || '').trim().toLowerCase();
    const authEmail = String(user.email || '').trim().toLowerCase();

    if (pending && isGmailAddress(pending) && pending !== authEmail) {
      if (opts.currentPassword) {
        try {
          const cred = inst.authMod.EmailAuthProvider.credential(user.email, String(opts.currentPassword));
          await inst.authMod.reauthenticateWithCredential(user, cred);
        } catch (err) {
          return { ok: false, error: mapFirebaseError(err) };
        }
      }
      try {
        await inst.authMod.verifyBeforeUpdateEmail(user, pending);
        return { ok: true, verificationSent: true, gmail: pending };
      } catch (err) {
        return { ok: false, error: mapFirebaseError(err) };
      }
    }

    if (isGmailAddress(authEmail) && !user.emailVerified) {
      try {
        await inst.authMod.sendEmailVerification(user);
        return { ok: true, verificationSent: true, gmail: authEmail };
      } catch (err) {
        return { ok: false, error: mapFirebaseError(err) };
      }
    }

    return { ok: false, error: isGmailAddress(authEmail) ? 'already_verified' : 'gmail_required' };
  }

  async function refreshVerificationStatus() {
    if (!isOnline()) return { ok: false, error: 'offline', verification: getVerificationState() };
    const cur = readStore().session;
    if (!cur || !cur.uid) return { ok: false, error: 'not_signed_in', verification: getVerificationState() };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err), verification: getVerificationState() };
    }

    const user = await waitForAuthReady();
    if (!user || user.uid !== cur.uid) return { ok: false, error: 'session_expired_relogin', verification: getVerificationState() };

    try {
      await inst.authMod.reload(user);
      await user.getIdToken(true);
    } catch (err) {
      const code = mapFirebaseError(err);
      if (code === 'session_expired_relogin') {
        return { ok: false, error: 'session_expired_relogin', verification: getVerificationState() };
      }
      return { ok: false, error: code, verification: getVerificationState() };
    }

    const prevEmail = cur.loginEmail || '';
    const authEmail = String(user.email || prevEmail);
    const emailVerified = Boolean(user.emailVerified);
    const pendingCleared = isGmailAddress(authEmail) && cur.pendingGmail && authEmail.toLowerCase() === String(cur.pendingGmail).toLowerCase();
    const pendingGmail = pendingCleared ? '' : (cur.pendingGmail || '');

    await syncEmailIndexIfNeeded(inst, user, cur.usernameLower, prevEmail);

    const updatedSession = saveSession({
      loginEmail: authEmail,
      emailVerified,
      pendingGmail
    });

    try {
      await inst.dbMod.update(inst.dbMod.ref(inst.db, `users/${user.uid}`), {
        loginEmail: authEmail,
        emailVerified,
        pendingGmail
      });
    } catch (_) {}

    return { ok: true, user: updatedSession, verification: getVerificationState(updatedSession) };
  }

  async function pushProfile(localProfile) {
    const cur = readStore().session;
    if (!cur || !cur.uid || !isOnline()) return { ok: false, error: 'offline' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    const user = await waitForAuthReady();
    if (!user || user.uid !== cur.uid) return { ok: false, error: 'not_signed_in' };

    const updatedAt = Math.max(Number(localProfile && localProfile.updatedAt) || 0, Date.now());
    const payload = extractCloudProfile(
      localProfile,
      cur.username,
      cur.usernameLower,
      String(user.email || cur.loginEmail || ''),
      Boolean(user.emailVerified),
      cur.pendingGmail || '',
      cur.friendCode || makeFriendCode(),
      undefined, // Never touch createdAt on subsequent updates!
      updatedAt
    );

    try {
      await inst.dbMod.update(inst.dbMod.ref(inst.db, `users/${user.uid}`), payload);
      saveSession({ updatedAt });
      return { ok: true, updatedAt };
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }
  }

  function scheduleProfilePush(localProfile) {
    const cur = readStore().session;
    if (!cur || !cur.uid || !isOnline()) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushProfile(localProfile).catch(() => {});
    }, 1500);
  }

  async function syncProfile(localProfile) {
    const cur = readStore().session;
    if (!cur || !cur.uid || !isOnline()) return { ok: false, error: 'offline' };

    let inst;
    try {
      inst = await ensureFirebase();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    const user = await waitForAuthReady();
    if (!user || user.uid !== cur.uid) return { ok: false, error: 'not_signed_in' };

    let cloud = null;
    try {
      const snap = await inst.dbMod.get(inst.dbMod.ref(inst.db, `users/${user.uid}`));
      if (snap.exists()) cloud = snap.val();
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }

    if (!cloud) {
      return pushProfile(localProfile);
    }

    const localUpdated = Number(localProfile && localProfile.updatedAt) || 0;
    const cloudUpdated = Number(cloud.updatedAt) || 0;
    const createdAt = Number(cloud.createdAt) || cur.createdAt || Date.now();
    saveSession({
      createdAt,
      username: String(cloud.username || cur.username),
      loginEmail: String(user.email || cur.loginEmail || ''),
      emailVerified: Boolean(user.emailVerified),
      pendingGmail: String(cloud.pendingGmail || cur.pendingGmail || ''),
      friendCode: String(cloud.friendCode || cur.friendCode || '')
    });

    if (cloudUpdated > localUpdated) {
      saveSession({ updatedAt: cloudUpdated });
      return { ok: true, applied: 'cloud', profile: cloud };
    }
    if (localUpdated > cloudUpdated) {
      const res = await pushProfile(localProfile);
      return { ok: res.ok, applied: 'local', updatedAt: res.updatedAt, error: res.error };
    }
    return { ok: true, applied: 'in_sync' };
  }

  async function resumeSessionIfOnline(getLocalProfile, applyCloudProfile) {
    const cur = readStore().session;
    if (!cur || !cur.uid || !isOnline()) return;
    try {
      await refreshVerificationStatus();
      const local = typeof getLocalProfile === 'function' ? getLocalProfile() : null;
      const syncRes = await syncProfile(local);
      if (syncRes && syncRes.ok && syncRes.applied === 'cloud' && syncRes.profile && typeof applyCloudProfile === 'function') {
        applyCloudProfile(syncRes.profile);
      }
    } catch (_) {}
  }

  // Friends & Room directory helpers (preserved from existing app)
  async function addFriend(opts = {}) {
    const rawCode = typeof opts === 'string' ? opts : (opts.codeOrId || opts.id || opts.code);
    const clean = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean) return { ok: false, error: 'invalid_friend_code' };
    const name = String((typeof opts === 'object' && opts.name) || clean).trim().slice(0, 16) || clean;
    const store = readStore();
    const exists = store.friends.find((f) => f.id === clean);
    if (exists) return { ok: true, friend: exists, duplicate: true };
    const friend = {
      id: clean,
      name,
      rank: String((typeof opts === 'object' && opts.rank) || 'Unranked').slice(0, 24),
      note: String((typeof opts === 'object' && opts.note) || '').slice(0, 120),
      addedAt: Date.now(),
      status: 'offline'
    };
    store.friends.push(friend);
    writeStore(store);
    return { ok: true, friend };
  }

  async function setFriendNote(friendId, note) {
    const clean = String(friendId || '').trim().toUpperCase();
    const store = readStore();
    const f = store.friends.find((x) => x.id === clean);
    if (!f) return { ok: false, error: 'not_found' };
    f.note = String(note || '').trim().slice(0, 120);
    writeStore(store);
    return { ok: true, friend: f };
  }

  async function removeFriend(friendId) {
    const clean = String(friendId || '').trim().toUpperCase();
    const store = readStore();
    store.friends = store.friends.filter((x) => x.id !== clean);
    writeStore(store);
    return { ok: true };
  }

  async function listFriends() {
    return readStore().friends.slice();
  }

  async function inviteFriend(friendId, payload = {}) {
    const clean = String(friendId || '').trim().toUpperCase();
    if (!clean) return { ok: false, error: 'invalid_friend_code' };
    const store = readStore();
    const invite = {
      friendId: clean,
      kind: payload.kind === 'room' ? 'room' : 'party',
      code: String(payload.code || '').toUpperCase(),
      url: String(payload.url || ''),
      sentAt: Date.now()
    };
    store.invites = [invite, ...store.invites.slice(0, 19)];
    writeStore(store);
    if (peerTransport && typeof peerTransport.sendInvite === 'function') {
      try { await peerTransport.sendInvite(invite); } catch (_) {}
    }
    return { ok: true, invite };
  }

  function setRoomTransport(transport) {
    peerTransport = transport || null;
  }

  async function listRooms() {
    if (peerTransport && typeof peerTransport.listRooms === 'function') {
      try {
        const rooms = await peerTransport.listRooms();
        if (Array.isArray(rooms)) {
          const store = readStore();
          store.rooms = rooms.slice(0, 50);
          writeStore(store);
          return rooms;
        }
      } catch (_) {}
    }
    const now = Date.now();
    return readStore().rooms.filter((r) => r && (!r.expiresAt || r.expiresAt > now));
  }

  async function createRoom(roomOpts = {}) {
    const room = {
      code: String(roomOpts.code || '').trim().toUpperCase(),
      name: String(roomOpts.name || 'Arena Strike Room').slice(0, 22),
      mode: roomOpts.mode === 'sniper_shooter' ? 'sniper_shooter' : 'arena_strike',
      ruleset: roomOpts.ruleset === 'pro' ? 'pro' : 'normal',
      oneShot: Boolean(roomOpts.oneShot),
      mapId: String(roomOpts.mapId || 'yard'),
      maxPlayers: Math.min(10, Math.max(2, Number(roomOpts.maxPlayers) || 10)),
      playerCount: Math.min(10, Math.max(1, Number(roomOpts.playerCount) || 1)),
      isPublic: Boolean(roomOpts.isPublic),
      isPrivate: Boolean(roomOpts.isPrivate ?? (roomOpts.isPublic === false)),
      hostPeerId: String(roomOpts.hostPeerId || ''),
      createdAt: Date.now(),
      expiresAt: Date.now() + 30000
    };

    if (peerTransport && typeof peerTransport.createRoom === 'function') {
      const res = await peerTransport.createRoom(room);
      if (res && res.code) room.code = res.code;
      if (res && res.hostId) room.hostPeerId = res.hostId;
      if (res && res.roomConfig) Object.assign(room, res.roomConfig);
      return { ok: true, room, transportResult: res };
    }

    const store = readStore();
    if (!room.code) room.code = makeFriendCode().replace('AS-', '');
    store.rooms = [room, ...store.rooms.filter((r) => r.code !== room.code)].slice(0, 50);
    writeStore(store);
    return { ok: true, room };
  }

  function sanitizeVoiceKey(raw) {
    return String(raw || '').trim().replace(/[.#$[\]/\s]/g, '_').slice(0, 64);
  }

  const activeVoiceListeners = new Map();

  async function voiceSignalJoin(roomCode, peerId, onSignal) {
    const room = sanitizeVoiceKey(roomCode);
    const peer = sanitizeVoiceKey(peerId);
    if (!room || !peer || !isOnline()) {
      return { ok: false, offline: !isOnline(), error: 'Offline' };
    }
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      const peerRef = dbMod.ref(db, `voice/${room}/peers/${peer}`);
      const inboxRef = dbMod.ref(db, `voice/${room}/inbox/${peer}`);
      try {
        await dbMod.set(peerRef, { joinedAt: Date.now() });
        if (typeof dbMod.onDisconnect === 'function') {
          dbMod.onDisconnect(peerRef).remove().catch(() => {});
          dbMod.onDisconnect(inboxRef).remove().catch(() => {});
        }
      } catch (_) {}

      const key = `${room}::${peer}`;
      const prev = activeVoiceListeners.get(key);
      if (prev) {
        try { prev(); } catch (_) {}
      }

      const handler = (snap) => {
        const val = snap && typeof snap.val === 'function' ? snap.val() : null;
        if (val && typeof onSignal === 'function') {
          try { onSignal(val); } catch (_) {}
        }
        try {
          if (snap && snap.ref && typeof dbMod.remove === 'function') {
            dbMod.remove(snap.ref).catch(() => {});
          }
        } catch (_) {}
      };

      const unsub = dbMod.onChildAdded(inboxRef, handler);
      const stopFn = () => {
        try {
          if (typeof unsub === 'function') unsub();
          else if (typeof dbMod.off === 'function') dbMod.off(inboxRef, 'child_added', handler);
        } catch (_) {}
      };
      activeVoiceListeners.set(key, stopFn);
      return { ok: true, unsub: stopFn };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Voice signaling unavailable' };
    }
  }

  async function voiceSignalSend(roomCode, fromPeerId, toPeerId, payload) {
    const room = sanitizeVoiceKey(roomCode);
    const from = sanitizeVoiceKey(fromPeerId);
    const to = sanitizeVoiceKey(toPeerId);
    if (!room || !from || !to || !isOnline()) return { ok: false, offline: !isOnline() };
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      const inboxRef = dbMod.ref(db, `voice/${room}/inbox/${to}`);
      const msgRef = dbMod.push(inboxRef);
      await dbMod.set(msgRef, { from, payload, ts: Date.now() });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Signal send failed' };
    }
  }

  async function voiceSignalLeave(roomCode, peerId) {
    const room = sanitizeVoiceKey(roomCode);
    const peer = sanitizeVoiceKey(peerId);
    const key = `${room}::${peer}`;
    const prev = activeVoiceListeners.get(key);
    if (prev) {
      try { prev(); } catch (_) {}
      activeVoiceListeners.delete(key);
    }
    if (!room || !peer || !isOnline() || !fb) return { ok: true };
    try {
      const { dbMod, db } = fb;
      await Promise.allSettled([
        dbMod.remove(dbMod.ref(db, `voice/${room}/peers/${peer}`)),
        dbMod.remove(dbMod.ref(db, `voice/${room}/inbox/${peer}`))
      ]);
      return { ok: true };
    } catch (_) {
      return { ok: false };
    }
  }

  // Task 18: Sharded region+time-bucket lobbies (Spark-plan friendly, small paths, no heavy listeners)
  function getRegionBucketKey(region = 'auto', nowMs = Date.now()) {
    const cleanReg = String(region || 'auto').toLowerCase().replace(/[^a-z]/g, '') || 'auto';
    const bucket = Math.floor(nowMs / (30 * 60 * 1000)); // 30-min rolling bucket
    return `${cleanReg}_${bucket}`;
  }

  async function registerShardedRoom(roomOpts = {}) {
    if (!isOnline()) return { ok: false, offline: true };
    const code = sanitizeVoiceKey(roomOpts.code || '').toUpperCase().slice(0, 8);
    if (!code) return { ok: false, error: 'invalid_code' };
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      const bucket = getRegionBucketKey(roomOpts.region || 'auto');
      const ref = dbMod.ref(db, `lobbies/${bucket}/${code}`);
      const payload = {
        c: code,
        n: String(roomOpts.name || 'Room').slice(0, 22),
        m: String(roomOpts.mode || 'arena_strike').slice(0, 20),
        r: roomOpts.ranked ? 1 : 0,
        map: String(roomOpts.mapId || 'yard').slice(0, 16),
        p: Math.min(10, Math.max(1, Number(roomOpts.playerCount) || 1)),
        mp: Math.min(10, Math.max(2, Number(roomOpts.maxPlayers) || 10)),
        h: String(roomOpts.hostPeerId || '').slice(0, 64),
        reg: String(roomOpts.region || 'auto').slice(0, 8),
        ping: Math.max(0, Math.round(Number(roomOpts.hostPing) || 0)),
        ts: Date.now()
      };
      await dbMod.set(ref, payload);
      if (typeof dbMod.onDisconnect === 'function') {
        dbMod.onDisconnect(ref).remove().catch(() => {});
      }
      return { ok: true, bucket, code };
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }
  }

  async function cleanupShardedRoom(region, code) {
    if (!isOnline() || !fb || !code) return { ok: false };
    try {
      const { dbMod, db } = fb;
      const safeCode = sanitizeVoiceKey(code).toUpperCase().slice(0, 8);
      await Promise.allSettled([
        dbMod.remove(dbMod.ref(db, `lobbies/${getRegionBucketKey(region, Date.now())}/${safeCode}`)),
        dbMod.remove(dbMod.ref(db, `lobbies/${getRegionBucketKey(region, Date.now() - 30 * 60 * 1000)}/${safeCode}`))
      ]);
      return { ok: true };
    } catch (_) {
      return { ok: false };
    }
  }

  async function listShardedRooms(region = 'auto') {
    if (!isOnline()) return [];
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      const now = Date.now();
      const buckets = [getRegionBucketKey(region, now), getRegionBucketKey(region, now - 30 * 60 * 1000)];
      const results = [];
      for (const b of buckets) {
        const snap = await dbMod.get(dbMod.ref(db, `lobbies/${b}`));
        if (!snap.exists()) continue;
        const val = snap.val() || {};
        Object.values(val).forEach((entry) => {
          if (!entry || !entry.c) return;
          if (now - (Number(entry.ts) || 0) > 10 * 60 * 1000) return; // stale cutoff 10 min
          results.push({
            code: entry.c,
            name: entry.n || 'Room',
            mode: entry.m || 'arena_strike',
            ranked: Boolean(entry.r),
            mapId: entry.map || 'yard',
            playerCount: Number(entry.p) || 1,
            maxPlayers: Number(entry.mp) || 10,
            hostPeerId: entry.h || '',
            region: entry.reg || region,
            hostPing: Number(entry.ping) || 0
          });
        });
      }
      return results.slice(0, 25);
    } catch (_) {
      return [];
    }
  }

  // Task 18: Rate-limited player report submission & moderation sync
  let lastReportTs = 0;
  async function submitReport(report = {}) {
    const now = Date.now();
    if (now - lastReportTs < 8000) return { ok: false, error: 'rate_limited' };
    lastReportTs = now;
    const cur = readStore().session;
    const entry = {
      reporterUid: (cur && cur.uid) || 'anon',
      reporterName: String((cur && cur.username) || report.reporterName || 'Player').slice(0, 20),
      targetName: String(report.targetName || 'Unknown').slice(0, 24),
      targetId: String(report.targetId || '').slice(0, 64),
      reason: String(report.reason || 'other').slice(0, 24),
      details: String(report.details || '').slice(0, 140),
      mode: String(report.mode || '').slice(0, 24),
      roomCode: String(report.roomCode || '').slice(0, 12),
      ts: now
    };
    if (!isOnline()) return { ok: true, queuedOffline: true, entry };
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      const dayKey = new Date(now).toISOString().slice(0, 10);
      const rRef = dbMod.push(dbMod.ref(db, `reports/${dayKey}`));
      await dbMod.set(rRef, entry);
      return { ok: true, id: rRef.key };
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }
  }

  async function recordModerationPenalty(penalty = {}) {
    const cur = readStore().session;
    if (!cur || !cur.uid || !isOnline()) return { ok: false, offline: !isOnline() };
    try {
      const inst = await ensureFirebase();
      const { dbMod, db } = inst;
      await dbMod.update(dbMod.ref(db, `users/${cur.uid}/moderation`), {
        kind: String(penalty.kind || 'chat').slice(0, 16),
        level: Number(penalty.level) || 1,
        durationSec: Number(penalty.durationSec) || 0,
        untilMs: Number(penalty.untilMs) || 0,
        reason: String(penalty.reason || '').slice(0, 64),
        updatedAt: Date.now()
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapFirebaseError(err) };
    }
  }

  const api = {
    config: FIREBASE_CONFIG,
    firebaseVersion: FIREBASE_VERSION,
    gracePeriodMs: GRACE_PERIOD_MS,
    isOnline,
    validateUsername,
    isValidGmail,
    isGmailAddress,
    maskEmail,
    signUp,
    signIn,
    signOut,
    resetPassword,
    linkOrChangeGmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    pushProfile,
    scheduleProfilePush,
    syncProfile,
    resumeSessionIfOnline,
    getSession,
    getVerificationState,
    onAuthChange,
    addFriend,
    setFriendNote,
    removeFriend,
    listFriends,
    inviteFriend,
    listRooms,
    createRoom,
    setRoomTransport,
    voiceSignalJoin,
    voiceSignalSend,
    voiceSignalLeave,
    getRegionBucketKey,
    registerShardedRoom,
    cleanupShardedRoom,
    listShardedRooms,
    submitReport,
    recordModerationPenalty
  };

  globalScope.ArenaBackend = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
