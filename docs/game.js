// Arena Strike - Single-File Game Bundle (Phases 0-6)
(function () {
  "use strict";

// Bot difficulty settings (edit these numbers to tune bot skill per tier)
const BOT_DIFFICULTY = {
  easy: {
    reactSec: 1.55,        // Slow reaction delay (1.55s) so beginners can move & aim comfortably
    missRate: 0.84,        // ~84% of shots miss
    headshotChance: 0.03,  // Rare 3% headshot rate
    turnSpeedRad: 1.9,     // Slow turning speed
    damageMult: 0.45,      // Reduced damage (x0.45)
    sightRange: 22,        // Max vision distance 22m
    burstMin: 1,           // 1-2 shots per burst
    burstMax: 2,
    burstPauseMin: 1.5,    // Long pauses between bursts
    burstPauseMax: 2.3,
    aimErrorRad: 0.25,     // Wide miss scatter
    moveMissBonus: 0.12,
    strafeMissBonus: 0.08,
    jumpMissBonus: 0.14,
    loseTrackChance: 0.28,
    loseTrackSec: 1.2,
    speedMult: 0.72
  },
  normal: {
    reactSec: 1.10,        // Fair casual reaction time (1.1s) — no instant spawn kills
    missRate: 0.68,        // ~68% miss rate on casual normal
    headshotChance: 0.08,  // 8% headshot rate
    turnSpeedRad: 2.9,     // Smooth casual turning
    damageMult: 0.65,      // Moderate damage (x0.65)
    sightRange: 34,        // 34m sight range
    burstMin: 2,
    burstMax: 3,
    burstPauseMin: 1.0,    // Clear breathing room between bursts
    burstPauseMax: 1.8,
    aimErrorRad: 0.19,
    moveMissBonus: 0.11,
    strafeMissBonus: 0.08,
    jumpMissBonus: 0.13,
    loseTrackChance: 0.20,
    loseTrackSec: 0.9,
    speedMult: 0.85
  },
  hard: {
    reactSec: 0.30,        // Sharp tactical reaction (0.3s)
    missRate: 0.20,        // 80% accuracy
    headshotChance: 0.26,  // 26% headshot rate
    turnSpeedRad: 6.5,     // Fast target tracking
    damageMult: 1.0,       // Full damage
    sightRange: 62,
    burstMin: 3,
    burstMax: 5,
    burstPauseMin: 0.35,
    burstPauseMax: 0.70,
    aimErrorRad: 0.08,
    moveMissBonus: 0.07,
    strafeMissBonus: 0.05,
    jumpMissBonus: 0.08,
    loseTrackChance: 0.06,
    loseTrackSec: 0.45,
    speedMult: 1.0
  },
  extreme: {
    reactSec: 0.16,        // Near-instant pro reflex (0.16s)
    missRate: 0.08,        // 92% accuracy
    headshotChance: 0.36,  // High 36% headshot threat
    turnSpeedRad: 9.0,     // Very fast flick speed
    damageMult: 1.05,      // Full+ damage
    sightRange: 75,
    burstMin: 3,
    burstMax: 6,
    burstPauseMin: 0.22,
    burstPauseMax: 0.48,
    aimErrorRad: 0.05,
    moveMissBonus: 0.05,
    strafeMissBonus: 0.03,
    jumpMissBonus: 0.05,
    loseTrackChance: 0.02,
    loseTrackSec: 0.3,
    speedMult: 1.05
  }
};

// Tactical spray patterns & recoil recovery per firearm (easy to edit in one place).
// Each pattern entry is [pitchDeg, yawDeg] per shot; once bullets exceed the list,
// sway widens progressively. recoverySpeed controls smooth return to holding aim.
const RECOIL_PATTERNS = {
  pop: {
    recoverySpeed: 10.5,
    pistolRamp: true,
    pattern: [
      [0.35, 0.00], [0.55, 0.04], [1.10, -0.10], [1.55, 0.16], [2.15, -0.22],
      [2.55, 0.28], [2.75, -0.32], [2.90, 0.35]
    ]
  },
  blink: {
    recoverySpeed: 11.5,
    pistolRamp: true,
    pattern: [
      [0.28, 0.00], [0.45, -0.05], [0.95, 0.10], [1.35, -0.15], [1.90, 0.20],
      [2.25, -0.24], [2.45, 0.28], [2.60, -0.30]
    ]
  },
  hornet: {
    recoverySpeed: 10.0,
    pistolRamp: true,
    pattern: [
      [0.32, 0.00], [0.55, 0.06], [1.05, -0.12], [1.50, 0.18], [2.05, -0.24],
      [2.40, 0.28], [2.65, -0.32]
    ]
  },
  thunder: {
    recoverySpeed: 7.2,
    pistolRamp: true,
    pattern: [
      [1.20, 0.00], [1.95, 0.12], [3.20, -0.28], [4.10, 0.42], [4.80, -0.55], [5.20, 0.65]
    ]
  },
  zip: {
    recoverySpeed: 11.0,
    pattern: [
      [0.75, 0.04], [0.85, 0.08], [0.95, 0.10], [1.05, 0.06], [1.10, -0.08],
      [1.05, -0.22], [0.90, -0.65], [0.85, 0.78], [0.80, 0.92], [0.75, -0.95],
      [0.70, -0.85], [0.65, 0.95]
    ]
  },
  buzz: {
    recoverySpeed: 10.5,
    pattern: [
      [0.82, 0.05], [0.92, 0.08], [1.05, 0.12], [1.12, -0.06], [1.15, -0.16],
      [1.08, -0.30], [0.92, 0.75], [0.88, 0.92], [0.82, -0.95], [0.76, -0.88],
      [0.72, 1.02], [0.68, 0.90]
    ]
  },
  boom: {
    recoverySpeed: 7.5,
    pattern: [[3.6, 0.15], [3.9, -0.35], [4.2, 0.45]]
  },
  pump: {
    recoverySpeed: 8.5,
    pattern: [[2.4, 0.1], [2.7, -0.25], [2.9, 0.45], [3.0, -0.65], [2.8, 0.75]]
  },
  arenful: {
    recoverySpeed: 9.2,
    pattern: [
      // First 5-6 bullets climb mostly upward with a slight sideways drift
      [1.35, 0.08], [1.55, 0.12], [1.75, 0.16], [1.85, 0.14], [1.90, -0.18], [1.75, -0.32],
      // Hard-to-control horizontal + diagonal spray sweep after shot 6
      [1.15, -1.15], [0.95, -1.45], [0.80, 1.40], [0.75, 1.65], [0.70, 1.50], [0.65, -1.60],
      [0.60, -1.75], [0.65, 1.70], [0.70, 1.45], [0.60, -1.55]
    ]
  },
  falcon: {
    recoverySpeed: 8.5,
    pattern: [[2.6, 0.08], [2.9, -0.14]]
  },
  skyline: {
    recoverySpeed: 5.5,
    pattern: [[4.8, 0.12], [5.1, -0.22]]
  },
  titan: {
    recoverySpeed: 4.2,
    pattern: [[6.4, 0.18], [6.8, -0.28]]
  },
  rumble: {
    recoverySpeed: 8.0,
    pattern: [
      [1.10, 0.06], [1.25, 0.10], [1.38, 0.14], [1.45, -0.12], [1.40, -0.24], [1.28, -0.38],
      [0.90, 1.05], [0.85, 1.25], [0.80, -1.30], [0.75, -1.40], [0.70, 1.35]
    ]
  },
  tank: {
    recoverySpeed: 8.2,
    pattern: [
      [1.05, 0.05], [1.20, 0.09], [1.32, 0.13], [1.40, -0.10], [1.35, -0.22], [1.25, -0.34],
      [0.88, 1.00], [0.82, 1.22], [0.78, -1.28], [0.72, -1.36], [0.68, 1.32]
    ]
  }
};

// Graphics presets & supported FPS options (0 = Unlimited)
const GRAPHICS_PRESETS = {
  low: {
    id: 'low',
    renderScale: 0.70,
    minLongEdge: 960,
    maxLongEdge: 1280,
    textureQuality: 'low',
    shadows: 'off',
    antialias: false,
    viewDistance: 120,
    particles: 'low',
    effects: 'low',
    weaponModelQuality: 'low'
  },
  medium: {
    id: 'medium',
    renderScale: 0.90,
    minLongEdge: 1500,
    maxLongEdge: 1920,
    textureQuality: 'medium',
    shadows: 'blob',
    antialias: true,
    viewDistance: 170,
    particles: 'medium',
    effects: 'medium',
    weaponModelQuality: 'medium'
  },
  high: {
    id: 'high',
    renderScale: 1.00,
    minLongEdge: 1500,
    maxLongEdge: 2560,
    textureQuality: 'high',
    shadows: 'blob',
    antialias: true,
    viewDistance: 220,
    particles: 'high',
    effects: 'high',
    weaponModelQuality: 'high'
  },
  ultra: {
    id: 'ultra',
    renderScale: 1.35,
    minLongEdge: 1920,
    maxLongEdge: 2560,
    textureQuality: 'ultra',
    shadows: 'soft',
    antialias: true,
    viewDistance: 260,
    particles: 'high',
    effects: 'high',
    weaponModelQuality: 'high'
  }
};

const FPS_CAPS = [30, 60, 90, 120, 0]; // 0 = Unlimited
let detectedDisplayMaxHz = 60;
let deviceDetectionInfo = null;
let deviceBenchmarkRunning = false;

function detectMaxRefreshRate() {
  if (typeof window === 'undefined' || !window.requestAnimationFrame) return Promise.resolve(60);
  return new Promise((resolve) => {
    const times = [];
    let rafId = 0;
    const sample = (ts) => {
      times.push(ts);
      if (times.length < 24) {
        rafId = requestAnimationFrame(sample);
        return;
      }
      cancelAnimationFrame(rafId);
      const deltas = [];
      for (let i = 1; i < times.length; i++) {
        const d = times[i] - times[i - 1];
        if (d > 2 && d < 50) deltas.push(d);
      }
      if (deltas.length === 0) {
        detectedDisplayMaxHz = 60;
        resolve(60);
        return;
      }
      deltas.sort((a, b) => a - b);
      const medianMs = deltas[Math.floor(deltas.length * 0.35)];
      const rawHz = 1000 / Math.max(4, medianMs);
      let cap = 60;
      if (rawHz >= 134) cap = 144;
      else if (rawHz >= 110) cap = 120;
      else if (rawHz >= 82) cap = 90;
      detectedDisplayMaxHz = cap;
      resolve(cap);
    };
    rafId = requestAnimationFrame(sample);
  });
}

function getWebGLRendererString() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return String(gl.getParameter(gl.RENDERER) || '');
  } catch (_) {
    return '';
  }
}

function runSilentBenchmark(durationMs = 3000) {
  return new Promise((resolve) => {
    const start = performance.now();
    const frameTimes = [];
    let last = start;
    let ops = 0;

    // Lightweight offscreen 2D canvas fill + trig loop (yields every frame so UI never freezes).
    let ctx = null;
    try {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 144;
      ctx = c.getContext('2d');
    } catch (_) {}

    const tick = (now) => {
      const elapsed = now - start;
      frameTimes.push(now - last);
      last = now;

      let acc = 0;
      for (let i = 0; i < 6000; i++) {
        acc += Math.sin(i * 0.013 + elapsed * 0.001) * Math.cos(i * 0.017);
      }
      if (ctx) {
        ctx.fillStyle = (ops & 1) ? '#1e293b' : '#334155';
        ctx.fillRect(0, 0, 256, 144);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(Math.abs(Math.floor(acc)) % 200, 32, 48, 48);
      }
      ops++;

      if (elapsed < durationMs && frameTimes.length < 400) {
        requestAnimationFrame(tick);
      } else {
        const clean = frameTimes.slice(2).filter((t) => t > 0 && t < 200);
        const avgMs = clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : 16.7;
        const sorted = clean.slice().sort((a, b) => a - b);
        const p95Ms = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : avgMs;
        const score = Math.round(Math.min(200, (1000 / Math.max(4, avgMs)) + ops * 0.15));
        resolve({ avgMs: Number(avgMs.toFixed(1)), p95Ms: Number(p95Ms.toFixed(1)), frames: ops, score });
      }
    };
    requestAnimationFrame(tick);
  });
}

async function detectDeviceAndRecommend(withBenchmark = true) {
  if (deviceBenchmarkRunning && deviceDetectionInfo) return deviceDetectionInfo;
  deviceBenchmarkRunning = true;
  try {
    let model = '';
    if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
      try {
        const he = await navigator.userAgentData.getHighEntropyValues(['model', 'platform']);
        model = String(he.model || '').trim();
      } catch (_) {}
    }
    const cores = Number(navigator.hardwareConcurrency) || 4;
    const mem = Number(navigator.deviceMemory) || 4;
    const gpu = getWebGLRendererString();
    const dpr = Math.max(1, Number(window.devicePixelRatio) || 1);
    const screenW = Math.round((window.screen?.width || window.innerWidth || 1280) * dpr);
    const screenH = Math.round((window.screen?.height || window.innerHeight || 720) * dpr);
    const hz = await detectMaxRefreshRate();
    const bench = withBenchmark ? await runSilentBenchmark(3000) : { avgMs: 16.7, p95Ms: 16.7, frames: 60, score: 80 };

    // Hardware + GPU + benchmark heuristic
    const glLow = gpu.toLowerCase();
    let score = 0;
    if (cores >= 8) score += 28;
    else if (cores >= 6) score += 20;
    else if (cores >= 4) score += 12;
    else score += 4;

    if (mem >= 8) score += 28;
    else if (mem >= 6) score += 20;
    else if (mem >= 4) score += 14;
    else score += 4;

    if (/rtx|gtx 16|gtx 10[78]|radeon rx|apple m[1-9]|apple gpu|adreno \(tm\) 7|adreno 7|immortalis|mali-g7[789]|mali-g71|mali-g72|xclipse/i.test(glLow)) score += 32;
    else if (/adreno \(tm\) 6|adreno 6|mali-g7|mali-g6|iris|intel arc|radeon|gtx|mx[345]/i.test(glLow)) score += 20;
    else if (/swiftshader|llvmpipe|adreno \(tm\) 5|adreno 5|mali-g5|mali-t|powervr/i.test(glLow)) score += 6;
    else score += 14;

    if (bench.avgMs <= 11.5) score += 18;
    else if (bench.avgMs <= 18.5) score += 12;
    else if (bench.avgMs <= 26) score += 6;

    let preset = 'medium';
    if (score >= 82) preset = 'ultra';
    else if (score >= 60) preset = 'high';
    else if (score >= 38) preset = 'medium';
    else preset = 'low';

    const recommendedFps = hz >= 120 && preset !== 'low' ? 120
      : hz >= 90 && preset !== 'low' ? 90
      : preset === 'low' ? 30
      : 60;

    const shortGpu = gpu
      .replace(/ANGLE\s*\([^,]*,\s*/i, '')
      .replace(/\s*Direct3D.*$/i, '')
      .replace(/\s*OpenGL.*$/i, '')
      .replace(/\)$/, '')
      .trim()
      .slice(0, 32);

    const parts = [];
    if (model) parts.push(model);
    if (shortGpu) parts.push(shortGpu);
    parts.push(`${cores} cores`);
    if (navigator.deviceMemory) parts.push(`${mem} GB`);
    parts.push(`${Math.max(screenW, screenH)}×${Math.min(screenW, screenH)}`);
    parts.push(`${hz} Hz`);

    deviceDetectionInfo = {
      label: parts.join(' · '),
      model,
      gpu: shortGpu || gpu,
      cores,
      mem,
      screenW,
      screenH,
      hz,
      bench,
      score,
      preset,
      recommendedFps
    };
    return deviceDetectionInfo;
  } finally {
    deviceBenchmarkRunning = false;
  }
}

// ===== src/data/weapons.js =====
// Single source of truth for all Arena Strike weapons, armor, and economy.
// All weapon names, models, and stats are original.

const ECONOMY = {
  START_MONEY: 900,
  WIN_REWARD: 2400,
  LOSS_REWARD: 1600,
  LOSS_STREAK_STEP: 300,
  LOSS_STREAK_MAX: 900,
  KILL_REWARD: 150,
  SNIPER_KILL_BONUS: 100,
  SHOTGUN_KILL_BONUS: 200,
  MONEY_CAP: 9000
};

const ARMOR = {
  light: { id: 'light', nameKey: 'armor_light', price: 400, amount: 25, absorb: 0.6 },
  heavy: { id: 'heavy', nameKey: 'armor_heavy', price: 900, amount: 50, absorb: 0.6 }
};

const WEAPON_CATEGORIES = [
  'sidearm', 'smg', 'shotgun', 'rifle', 'sniper', 'mg', 'melee'
];

const WEAPONS = {
  pop: {
    id: 'pop', name: 'Classic', category: 'sidearm', slot: 2,
    price: 0, fireMode: 'semi', magSize: 12, reserve: 48,
    damage: { head: 90, body: 26, leg: 21 },
    fireInterval: 0.20, reloadTime: 1.6, moveSpeedMult: 1.0,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0.35, run: 3.5, air: 6.5 },
    falloff: { start: 22, end: 50, minMult: 0.65 },
    silhouette: 'pistol_compact'
  },
  blink: {
    id: 'blink', name: 'Blink', category: 'sidearm', slot: 2,
    price: 400, fireMode: 'semi', magSize: 15, reserve: 60,
    damage: { head: 80, body: 22, leg: 18 },
    fireInterval: 0.13, reloadTime: 1.5, moveSpeedMult: 1.0,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0.35, run: 3.2, air: 6.0 },
    falloff: { start: 20, end: 45, minMult: 0.6 },
    silhouette: 'pistol_sleek'
  },
  hornet: {
    id: 'hornet', name: 'Hornet', category: 'sidearm', slot: 2,
    price: 500, fireMode: 'burst3', magSize: 18, reserve: 54,
    damage: { head: 70, body: 20, leg: 16 },
    fireInterval: 0.36, burstGap: 0.06, reloadTime: 1.7, moveSpeedMult: 1.0,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.1, walk: 0.45, run: 4.0, air: 7.0 },
    falloff: { start: 18, end: 42, minMult: 0.58 },
    silhouette: 'pistol_short'
  },
  thunder: {
    id: 'thunder', name: 'Thunder', category: 'sidearm', slot: 2,
    price: 800, fireMode: 'semi', magSize: 7, reserve: 28,
    damage: { head: 190, body: 70, leg: 55 },
    fireInterval: 0.46, reloadTime: 2.0, moveSpeedMult: 0.96,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0.5, run: 5.0, air: 8.5 },
    falloff: { start: 30, end: 65, minMult: 0.72 },
    silhouette: 'pistol_heavy'
  },
  zip: {
    id: 'zip', name: 'Zip', category: 'smg', slot: 1,
    price: 900, fireMode: 'auto', magSize: 30, reserve: 90,
    damage: { head: 70, body: 22, leg: 18 },
    fireInterval: 0.08, reloadTime: 2.0, moveSpeedMult: 0.98,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.25, walk: 0.5, run: 6.0, air: 7.5 },
    falloff: { start: 16, end: 38, minMult: 0.52 },
    silhouette: 'smg_compact'
  },
  buzz: {
    id: 'buzz', name: 'Buzz', category: 'smg', slot: 1,
    price: 1500, fireMode: 'auto', magSize: 35, reserve: 105,
    damage: { head: 75, body: 24, leg: 19 },
    fireInterval: 0.075, reloadTime: 2.1, moveSpeedMult: 0.97,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.2, walk: 0.45, run: 5.8, air: 7.2 },
    falloff: { start: 18, end: 42, minMult: 0.56 },
    silhouette: 'smg_tactical'
  },
  boom: {
    id: 'boom', name: 'Boom', category: 'shotgun', slot: 1,
    price: 850, fireMode: 'pump', magSize: 6, reserve: 24,
    pellets: 7,
    damage: { head: 22, body: 15, leg: 12 }, // ~105 body close (7x15)
    fireInterval: 0.85, reloadTime: 2.4, moveSpeedMult: 0.95,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 200,
    spread: { still: 2.4, walk: 2.6, run: 3.5, air: 4.5 },
    falloff: { start: 7, end: 18, minMult: 0.2 },
    silhouette: 'shotgun_pump'
  },
  pump: {
    id: 'pump', name: 'Pump', category: 'shotgun', slot: 1,
    price: 1750, fireMode: 'auto', magSize: 8, reserve: 32,
    pellets: 6,
    damage: { head: 22, body: 15, leg: 12 }, // ~90 body close (6x15)
    fireInterval: 0.34, reloadTime: 2.5, moveSpeedMult: 0.93,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 200,
    spread: { still: 2.8, walk: 3.0, run: 4.0, air: 5.0 },
    falloff: { start: 8, end: 20, minMult: 0.22 },
    silhouette: 'shotgun_drum'
  },
  arenful: {
    id: 'arenful', name: 'Arenful', category: 'rifle', slot: 1,
    price: 2900, fireMode: 'auto', magSize: 25, reserve: 75,
    damage: { head: 250, body: 38, leg: 30 },
    fireInterval: 0.105, reloadTime: 2.3, equipTime: 0.8, moveSpeedMult: 0.90,
    penetration: 0.5, scopeZooms: [1.0, 1.4], killBonus: 0,
    spread: { still: 0, walk: 0.4, run: 4.0, air: 7.0 },
    falloff: { start: 35, end: 75, minMult: 0.8 },
    silhouette: 'rifle_arenful'
  },
  falcon: {
    id: 'falcon', name: 'Falcon', category: 'sniper', slot: 1,
    price: 1800, fireMode: 'bolt', magSize: 5, reserve: 15,
    damage: { head: 220, body: 105, leg: 85 },
    fireInterval: 0.95, reloadTime: 2.1, equipTime: 0.55, moveSpeedMult: 0.93,
    penetration: 0.45, scopeZooms: [1.0, 2.0, 3.5], killBonus: 100,
    spread: { still: 0, walk: 0.3, run: 6.5, air: 10.0 },
    falloff: { start: 70, end: 135, minMult: 0.92 },
    silhouette: 'sniper_light'
  },
  skyline: {
    id: 'skyline', name: 'Skyline', category: 'sniper', slot: 1,
    price: 4300, fireMode: 'bolt', magSize: 5, reserve: 15,
    damage: { head: 350, body: 250, leg: 230 },
    fireInterval: 1.5, reloadTime: 2.9, equipTime: 0.85, moveSpeedMult: 0.80,
    penetration: 0.5, scopeZooms: [1.0, 2.5, 5.0], killBonus: 100,
    spread: { still: 0, walk: 0.4, run: 8.0, air: 12.0 },
    falloff: { start: 85, end: 150, minMult: 0.95 },
    silhouette: 'sniper_mid'
  },
  titan: {
    id: 'titan', name: 'Titan', category: 'sniper', slot: 1,
    price: 5000, fireMode: 'bolt', magSize: 5, reserve: 10,
    damage: { head: 420, body: 295, leg: 260 },
    fireInterval: 1.65, reloadTime: 3.4, equipTime: 1.0, moveSpeedMult: 0.74,
    penetration: 0.75, scopeZooms: [1.0, 3.0, 6.0, 8.0], killBonus: 100,
    spread: { still: 0, walk: 0.55, run: 9.5, air: 13.5 },
    falloff: { start: 110, end: 180, minMult: 0.98 },
    silhouette: 'sniper_heavy'
  },
  rumble: {
    id: 'rumble', name: 'Rumble', category: 'mg', slot: 1,
    price: 2800, fireMode: 'auto', magSize: 60, reserve: 120,
    damage: { head: 120, body: 32, leg: 26 },
    fireInterval: 0.09, reloadTime: 3.3, moveSpeedMult: 0.82,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.3, walk: 0.8, run: 5.2, air: 8.5 },
    falloff: { start: 30, end: 70, minMult: 0.72 },
    silhouette: 'mg_box'
  },
  tank: {
    id: 'tank', name: 'Tank', category: 'mg', slot: 1,
    price: 3700, fireMode: 'auto', magSize: 100, reserve: 200,
    damage: { head: 125, body: 36, leg: 28 },
    fireInterval: 0.085, reloadTime: 3.8, moveSpeedMult: 0.76,
    penetration: 0.5, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.25, walk: 0.8, run: 5.5, air: 9.0 },
    falloff: { start: 35, end: 78, minMult: 0.76 },
    silhouette: 'mg_heavy'
  },
  trusty_blade: {
    id: 'trusty_blade', name: 'Tactical Knife', category: 'melee', slot: 3,
    price: 0, fireMode: 'melee', magSize: 0, reserve: 0,
    damage: { head: 75, body: 50, leg: 40 },
    heavyDamage: { head: 150, body: 75, leg: 60 },
    fireInterval: 0.42, heavyInterval: 0.95, reloadTime: 0, moveSpeedMult: 1.08,
    penetration: 0, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0, run: 0, air: 0 },
    falloff: { start: 2.5, end: 2.8, minMult: 0 },
    silhouette: 'knife'
  }
};

function getShopWeapons() {
  return Object.values(WEAPONS).filter((w) => !w.modeOnly && w.slot !== 3);
}

// ===== src/data/maps.js =====
// Metadata and lightweight visual palettes for all 6 original maps.

const MAP_BUDGET = {
  maxVisibleTris: 15000,
  maxDrawCalls: 60,
  atlasSize: 512
};

const MAPS = {
  yard: {
    id: 'yard', nameKey: 'map_yard', style: 'three_lane', size: { x: 64, z: 48 },
    preview: './assets/previews/yard.webp', previewNight: './assets/previews/yard_night.webp',
    skyType: 'desert_sun', heroCam: [-24, 15, 29], heroLook: [1, 1.8, -1],
    day: { sky: '#5ca9f5', zenith: '#2563eb', mid: '#60a5fa', horizon: '#fed7aa', sun: '#fff7ed', cloud: '#ffffff', ground: '#d6bc97', wall: '#e2cfb4', thin: '#0f766e', accent: '#ea580c', wood: '#b45309', glass: '#38bdf8', hemiSky: '#fff7ed', hemiGnd: '#8c6d4f', sunCol: '#fff3d1', sunInt: 1.05, sunPos: [20, 28, 16], fillCol: '#93c5fd', fillInt: 0.34 },
    night: { sky: '#0c152b', zenith: '#070b1a', mid: '#172554', horizon: '#3b1d2a', sun: '#fde68a', cloud: '#334155', ground: '#2a333f', wall: '#475569', thin: '#0e7490', accent: '#f59e0b', wood: '#78350f', glass: '#0284c7', hemiSky: '#60a5fa', hemiGnd: '#1e293b', sunCol: '#fde68a', sunInt: 0.65, sunPos: [-18, 22, -14], fillCol: '#f59e0b', fillInt: 0.25 }
  },
  maze: {
    id: 'maze', nameKey: 'map_maze', style: 'labyrinth', size: { x: 64, z: 48 },
    preview: './assets/previews/maze.webp', previewNight: './assets/previews/maze_night.webp',
    skyType: 'forest_morning', heroCam: [-26, 17, 26], heroLook: [0, 1.5, 0],
    day: { sky: '#60a5fa', zenith: '#0e7490', mid: '#67e8f9', horizon: '#dcfce7', sun: '#fef9c3', cloud: '#f0fdf4', ground: '#b8ccb0', wall: '#66625c', thin: '#3f6212', accent: '#d97706', wood: '#7c4a1d', glass: '#38bdf8', hemiSky: '#ecfdf5', hemiGnd: '#3f6212', sunCol: '#fef3c7', sunInt: 0.98, sunPos: [14, 30, -18], fillCol: '#86efac', fillInt: 0.32 },
    night: { sky: '#09111e', zenith: '#051513', mid: '#0f2e28', horizon: '#1e3a34', sun: '#a7f3d0', cloud: '#1e293b', ground: '#1f2924', wall: '#334155', thin: '#14532d', accent: '#f59e0b', wood: '#5a3414', glass: '#0ea5e9', hemiSky: '#34d399', hemiGnd: '#052e16', sunCol: '#a7f3d0', sunInt: 0.62, sunPos: [12, 24, 16], fillCol: '#fbbf24', fillInt: 0.22 }
  },
  tower: {
    id: 'tower', nameKey: 'map_tower', style: 'multi_floor', size: { x: 58, z: 58 },
    preview: './assets/previews/tower.webp', previewNight: './assets/previews/tower_night.webp',
    skyType: 'coastal_clouds', heroCam: [-25, 18, -28], heroLook: [0, 3.0, 2],
    day: { sky: '#38bdf8', zenith: '#0369a1', mid: '#38bdf8', horizon: '#e0f2fe', sun: '#fefce8', cloud: '#f8fafc', ground: '#cbd5e1', wall: '#475569', thin: '#1d4ed8', accent: '#f59e0b', wood: '#9a5b1e', glass: '#7dd3fc', hemiSky: '#e0f2fe', hemiGnd: '#475569', sunCol: '#fffbeb', sunInt: 1.08, sunPos: [-22, 32, 14], fillCol: '#60a5fa', fillInt: 0.36 },
    night: { sky: '#070b1a', zenith: '#020617', mid: '#0c1e3e', horizon: '#1e3a8a', sun: '#bae6fd', cloud: '#1e293b', ground: '#1e293b', wall: '#334155', thin: '#1e40af', accent: '#fbbf24', wood: '#6b3e14', glass: '#38bdf8', hemiSky: '#38bdf8', hemiGnd: '#0f172a', sunCol: '#bae6fd', sunInt: 0.72, sunPos: [20, 28, -10], fillCol: '#f59e0b', fillInt: 0.28 }
  },
  triangle: {
    id: 'triangle', nameKey: 'map_triangle', style: 'triangle_arena', size: { x: 66, z: 58 },
    preview: './assets/previews/triangle.webp', previewNight: './assets/previews/triangle_night.webp',
    skyType: 'pastel_coral', heroCam: [-23, 18, 29], heroLook: [0, 1.8, 3],
    day: { sky: '#7dd3fc', zenith: '#0f766e', mid: '#5eead4', horizon: '#ffedd5', sun: '#fffbeb', cloud: '#fff7ed', ground: '#e5e7eb', wall: '#0d9488', thin: '#f43f5e', accent: '#fbbf24', wood: '#d97706', glass: '#22d3ee', hemiSky: '#ccfbf1', hemiGnd: '#94a3b8', sunCol: '#ffedd5', sunInt: 1.0, sunPos: [24, 24, -12], fillCol: '#fda4af', fillInt: 0.36 },
    night: { sky: '#0b1024', zenith: '#090f24', mid: '#134e4a', horizon: '#4c1d3d', sun: '#fbcfe8', cloud: '#1e293b', ground: '#1e293b', wall: '#115e59', thin: '#be123c', accent: '#f59e0b', wood: '#9a3412', glass: '#06b6d4', hemiSky: '#2dd4bf', hemiGnd: '#1e1b4b', sunCol: '#fbcfe8', sunInt: 0.65, sunPos: [-16, 20, 18], fillCol: '#fb7185', fillInt: 0.30 }
  },
  candy_neon: {
    id: 'candy_neon', nameKey: 'map_candy_neon', style: 'candy_neon', size: { x: 62, z: 48 },
    preview: './assets/previews/candy_neon.webp', previewNight: './assets/previews/candy_neon_night.webp',
    skyType: 'synth_sunset', heroCam: [-25, 14, 27], heroLook: [0, 1.8, 0],
    day: { sky: '#a855f7', zenith: '#6d28d9', mid: '#ec4899', horizon: '#fde047', sun: '#fef08a', cloud: '#fbcfe8', ground: '#f9d7e7', wall: '#db2777', thin: '#06b6d4', accent: '#facc15', wood: '#10b981', glass: '#67e8f9', hemiSky: '#fbcfe8', hemiGnd: '#7e22ce', sunCol: '#fef08a', sunInt: 0.96, sunPos: [0, 22, -26], fillCol: '#22d3ee', fillInt: 0.44 },
    night: { sky: '#14072b', zenith: '#120329', mid: '#3b0764', horizon: '#831843', sun: '#22d3ee', cloud: '#581c87', ground: '#2e1065', wall: '#be185d', thin: '#0891b2', accent: '#fde047', wood: '#059669', glass: '#22d3ee', hemiSky: '#e879f9', hemiGnd: '#1e1b4b', sunCol: '#22d3ee', sunInt: 0.72, sunPos: [16, 18, -20], fillCol: '#f43f5e', fillInt: 0.38 }
  },
  glass_hall: {
    id: 'glass_hall', nameKey: 'map_glass_hall', style: 'glass_atrium', size: { x: 62, z: 48 },
    preview: './assets/previews/glass_hall.webp', previewNight: './assets/previews/glass_hall_night.webp',
    skyType: 'alpine_peaks', heroCam: [-24, 13, 26], heroLook: [0, 1.5, 0],
    day: { sky: '#bae6fd', zenith: '#1d4ed8', mid: '#93c5fd', horizon: '#f1f5f9', sun: '#f8fafc', cloud: '#ffffff', ground: '#e2e8f0', wall: '#64748b', thin: '#4f46e5', accent: '#06b6d4', wood: '#0284c7', glass: '#7dd3fc', frosted: '#94a3b8', hemiSky: '#f8fafc', hemiGnd: '#64748b', sunCol: '#f0f9ff', sunInt: 1.06, sunPos: [-16, 30, 20], fillCol: '#818cf8', fillInt: 0.30 },
    night: { sky: '#081226', zenith: '#020617', mid: '#1e1b4b', horizon: '#334155', sun: '#e0f2fe', cloud: '#475569', ground: '#1e293b', wall: '#475569', thin: '#4338ca', accent: '#22d3ee', wood: '#0369a1', glass: '#67e8f9', frosted: '#475569', hemiSky: '#818cf8', hemiGnd: '#0f172a', sunCol: '#e0f2fe', sunInt: 0.70, sunPos: [14, 24, -18], fillCol: '#22d3ee', fillInt: 0.28 }
  },
  corridor: {
    id: 'corridor', nameKey: 'map_corridor', style: 'long_corridor', size: { x: 84, z: 30 },
    preview: './assets/previews/corridor.webp', previewNight: './assets/previews/corridor_night.webp',
    skyType: 'volcanic_dusk', heroCam: [-37, 11, 14], heroLook: [12, 1.8, -1],
    day: { sky: '#93c5fd', zenith: '#450a0a', mid: '#b91c1c', horizon: '#fb923c', sun: '#fed7aa', cloud: '#7c2d12', ground: '#cbd5e1', wall: '#334155', thin: '#be123c', accent: '#f59e0b', wood: '#92400e', glass: '#38bdf8', frosted: '#94a3b8', hemiSky: '#fed7aa', hemiGnd: '#334155', sunCol: '#fb923c', sunInt: 1.05, sunPos: [28, 18, 12], fillCol: '#ef4444', fillInt: 0.34 },
    night: { sky: '#090d1a', zenith: '#09070e', mid: '#2d0f18', horizon: '#7c2d12', sun: '#fb923c', cloud: '#1f2937', ground: '#1e2433', wall: '#1e293b', thin: '#9f1239', accent: '#fbbf24', wood: '#78350f', glass: '#0ea5e9', frosted: '#475569', hemiSky: '#fb923c', hemiGnd: '#1e1b24', sunCol: '#fbbf24', sunInt: 0.68, sunPos: [-28, 18, -10], fillCol: '#e11d48', fillInt: 0.28 }
  },
  neon_vault: {
    id: 'neon_vault', nameKey: 'map_neon_vault', style: 'vault_arena', size: { x: 64, z: 50 },
    preview: './assets/previews/neon_vault.webp', previewNight: './assets/previews/neon_vault_night.webp',
    skyType: 'cyber_aurora', heroCam: [-25, 14, 27], heroLook: [0, 1.7, 0],
    day: { sky: '#818cf8', zenith: '#1e1b4b', mid: '#4f46e5', horizon: '#38bdf8', sun: '#a5f3fc', cloud: '#312e81', ground: '#dbeafe', wall: '#3730a3', thin: '#0d9488', accent: '#f97316', wood: '#b45309', glass: '#22d3ee', frosted: '#64748b', hemiSky: '#a5b4fc', hemiGnd: '#1e1b4b', sunCol: '#67e8f9', sunInt: 0.94, sunPos: [-20, 26, -16], fillCol: '#f97316', fillInt: 0.40 },
    night: { sky: '#090720', zenith: '#050214', mid: '#1e1b4b', horizon: '#0f766e', sun: '#67e8f9', cloud: '#1e293b', ground: '#1e1b4b', wall: '#312e81', thin: '#0f766e', accent: '#fb923c', wood: '#78350f', glass: '#06b6d4', frosted: '#334155', hemiSky: '#2dd4bf', hemiGnd: '#0c0a2a', sunCol: '#38bdf8', sunInt: 0.72, sunPos: [20, 22, 16], fillCol: '#fb923c', fillInt: 0.34 }
  },
  bunker_split: {
    id: 'bunker_split', nameKey: 'map_bunker_split', style: 'split_bunker', size: { x: 66, z: 50 },
    preview: './assets/previews/bunker_split.webp', previewNight: './assets/previews/bunker_split_night.webp',
    skyType: 'canyon_mesa', heroCam: [-26, 15, 28], heroLook: [0, 1.8, 0],
    day: { sky: '#7dd3fc', zenith: '#334155', mid: '#f59e0b', horizon: '#fde68a', sun: '#fffbeb', cloud: '#fed7aa', ground: '#dfd0b8', wall: '#78716c', thin: '#1d4ed8', accent: '#eab308', wood: '#c2410c', glass: '#38bdf8', frosted: '#9ca3af', hemiSky: '#fde68a', hemiGnd: '#57534e', sunCol: '#fef3c7', sunInt: 1.05, sunPos: [26, 20, 18], fillCol: '#60a5fa', fillInt: 0.30 },
    night: { sky: '#0c1222', zenith: '#0c1222', mid: '#3b2416', horizon: '#78350f', sun: '#fde68a', cloud: '#292524', ground: '#292524', wall: '#44403c', thin: '#1e40af', accent: '#facc15', wood: '#9a3412', glass: '#0284c7', frosted: '#4b5563', hemiSky: '#f59e0b', hemiGnd: '#1c1917', sunCol: '#fde68a', sunInt: 0.64, sunPos: [-22, 18, -14], fillCol: '#3b82f6', fillInt: 0.28 }
  },
  sky_bridge: {
    id: 'sky_bridge', nameKey: 'map_sky_bridge', style: 'elevated_bridge', size: { x: 64, z: 46 },
    preview: './assets/previews/sky_bridge.webp', previewNight: './assets/previews/sky_bridge_night.webp',
    skyType: 'cloud_city', heroCam: [-24, 15, 25], heroLook: [0, 2.2, 0],
    day: { sky: '#38bdf8', zenith: '#0284c7', mid: '#38bdf8', horizon: '#bae6fd', sun: '#fefce8', cloud: '#ffffff', ground: '#e2e8f0', wall: '#475569', thin: '#16a34a', accent: '#f59e0b', wood: '#0284c7', glass: '#67e8f9', frosted: '#94a3b8', hemiSky: '#e0f2fe', hemiGnd: '#38bdf8', sunCol: '#fefce8', sunInt: 1.12, sunPos: [18, 34, -12], fillCol: '#4ade80', fillInt: 0.28 },
    night: { sky: '#050b18', zenith: '#020617', mid: '#0f172a', horizon: '#0284c7', sun: '#e0f2fe', cloud: '#1e3a5f', ground: '#0f172a', wall: '#334155', thin: '#15803d', accent: '#fbbf24', wood: '#0369a1', glass: '#22d3ee', frosted: '#475569', hemiSky: '#38bdf8', hemiGnd: '#0f172a', sunCol: '#e0f2fe', sunInt: 0.72, sunPos: [-16, 26, 18], fillCol: '#22c55e', fillInt: 0.24 }
  }
};

function getMapList() {
  return Object.values(MAPS);
}

// ===== src/data/ranks.js =====
// Original Arena Strike rank tiers, fair Stone/Pro/Private rating math, and SVG badge helper.

const PRIVATE_DAILY_CAP = 5;

const RANK_TIERS = [
  { id: 'stone',    nameKey: 'rank_stone',    color: '#78716c', divisions: 3, minRating: 0 },
  { id: 'copper',   nameKey: 'rank_copper',   color: '#c27849', divisions: 3, minRating: 300 },
  { id: 'silver',   nameKey: 'rank_silver',   color: '#cbd5e1', divisions: 3, minRating: 600 },
  { id: 'gold',     nameKey: 'rank_gold',     color: '#facc15', divisions: 3, minRating: 900 },
  { id: 'crystal',  nameKey: 'rank_crystal',  color: '#38bdf8', divisions: 3, minRating: 1200 },
  { id: 'sapphire', nameKey: 'rank_sapphire', color: '#3b82f6', divisions: 3, minRating: 1500 },
  { id: 'mythic',   nameKey: 'rank_mythic',   color: '#c084fc', divisions: 3, minRating: 1800 },
  { id: 'legend',   nameKey: 'rank_legend',   color: '#f97316', divisions: 3, minRating: 2100 },
  { id: 'apex',     nameKey: 'rank_apex',     color: '#f43f5e', divisions: 1, minRating: 2400 }
];

const ROMAN = ['I', 'II', 'III'];

function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function getRankInfo(rankState) {
  const rating = Math.max(0, rankState && typeof rankState.rating === 'number' ? rankState.rating : 50);
  let tier = RANK_TIERS[0];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (rating >= RANK_TIERS[i].minRating) tier = RANK_TIERS[i];
  }
  if (tier.divisions === 1) {
    return {
      tier,
      division: '',
      shortCode: 'APX',
      progress: 1,
      rating
    };
  }
  const offset = Math.max(0, rating - tier.minRating);
  const divIdx = Math.min(2, Math.floor((offset / 300) * 3));
  const divStart = tier.minRating + divIdx * 100;
  return {
    tier,
    division: ROMAN[divIdx],
    shortCode: `${tier.id.slice(0, 2).toUpperCase()}${divIdx + 1}`,
    progress: Math.min(1, Math.max(0, (rating - divStart) / 100)),
    rating
  };
}

function applyMatchRating(rankState, optsOrWon, legacyKills = 0) {
  const opts = typeof optsOrWon === 'object' && optsOrWon !== null
    ? optsOrWon
    : { won: Boolean(optsOrWon), kills: legacyKills };
  const won = Boolean(opts.won);
  const kills = Math.max(0, Number(opts.kills) || 0);
  const deaths = Math.max(0, Number(opts.deaths) || 0);
  const headshots = Math.max(0, Number(opts.headshots) || 0);
  const assists = Math.max(0, Number(opts.assists) || 0);
  const roundDiff = Math.max(0, Number(opts.roundDiff) || 0);
  const ruleset = opts.ruleset === 'pro' ? 'pro' : 'normal';
  const isPrivate = Boolean(opts.isPrivate);
  const today = opts.todayStr || getTodayDateKey();

  const curRating = rankState && typeof rankState.rating === 'number' ? rankState.rating : 50;
  const beforeInfo = getRankInfo({ rating: curRating });
  const prevDaily = rankState && rankState.privateDaily && rankState.privateDaily.date === today
    ? { date: today, count: Number(rankState.privateDaily.count) || 0 }
    : { date: today, count: 0 };

  const next = {
    rating: curRating,
    placementsPlayed: ((rankState && rankState.placementsPlayed) || 0) + 1,
    privateDaily: { ...prevDaily }
  };

  // Fair rank curve: Stone I / low ranks climb faster on big wins & lose much less on defeats
  const isStone1 = curRating < 100;
  const isStone = curRating < 300;
  const isCopper = curRating < 600;
  const winScale = isStone1 ? 1.65 : isStone ? 1.35 : isCopper ? 1.15 : 1.0;
  const lossScale = isStone1 ? 0.35 : isStone ? 0.55 : isCopper ? 0.78 : 1.0;

  const kd = kills / Math.max(1, deaths);
  const perfBonus = Math.min(20, Math.round(
    kills * 0.7 +
    assists * 0.5 +
    headshots * 0.55 +
    (kd >= 1.8 ? 6 : kd >= 1.2 ? 3 : 0) +
    Math.min(8, roundDiff * 1.3)
  ));

  let delta = won
    ? Math.round((24 + perfBonus) * winScale)
    : -Math.max(4, Math.round((22 - Math.min(10, Math.round(perfBonus * 0.45))) * lossScale));

  const rulesetMult = ruleset === 'pro' ? 1.3 : 1.0;
  delta = Math.round(delta * rulesetMult);

  let privateCapReached = false;
  if (isPrivate) {
    if (next.privateDaily.count >= PRIVATE_DAILY_CAP) {
      delta = 0;
      privateCapReached = true;
    } else {
      delta = delta >= 0 ? Math.max(1, Math.round(delta * 0.5)) : Math.min(-1, Math.round(delta * 0.5));
      next.privateDaily.count += 1;
    }
  }

  next.rating = Math.max(0, next.rating + delta);
  const afterInfo = getRankInfo(next);
  const rankedUp = (
    afterInfo.tier.minRating > beforeInfo.tier.minRating ||
    (afterInfo.tier.id === beforeInfo.tier.id && ROMAN.indexOf(afterInfo.division) > ROMAN.indexOf(beforeInfo.division))
  );

  return {
    next,
    delta,
    beforeInfo,
    afterInfo,
    rankedUp,
    isPrivate,
    privateCapReached,
    privateCount: next.privateDaily.count,
    privateCap: PRIVATE_DAILY_CAP,
    rulesetMult
  };
}

function renderRankBadgeSvg(rankInfo, size = 32) {
  const col = rankInfo.tier.color;
  return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
    <polygon points="18,2 33,10 30,28 18,34 6,28 3,10" fill="${col}" stroke="#0f172a" stroke-width="2"/>
    <text x="18" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">${rankInfo.shortCode}</text>
  </svg>`;
}

// ===== src/data/skins.js =====
// Default matte black weapon finish + weapon accessories & character customization catalog.

const SKIN_PRESETS = [
  { id: 'default_black', name: 'Matte Black', base: '#111114', accent: '#3f3f46', pattern: 'solid', finish: 'matte', effect: 'none', rarity: '#94a3b8' }
];

const ACCESSORY_OPTIONS = {
  sight: ['iron', 'reflex', 'holo', 'tactical'],
  barrel: ['standard', 'short', 'long', 'suppressor', 'compensator'],
  magazine: ['standard', 'extended', 'drum_look'],
  grip: ['none', 'angled', 'vertical'],
  charm: ['none', 'star', 'heart', 'duck', 'cube', 'planet'],
  sticker: ['none', 'bolt', 'flame', 'star', 'target']
};

const CHARACTER_OPTIONS = {
  bodies: ['boy', 'girl'],
  skinTones: ['#f4d1b8', '#e5b899', '#d8a47f', '#b57c56', '#8b5a3c', '#5c3a24'],
  faces: [0, 1, 2, 3],
  hairStyles: [0, 1, 2, 3, 4, 5, 6, 7],
  hairColors: ['#111827', '#451a03', '#b45309', '#facc15', '#dc2626', '#cbd5e1', '#38bdf8', '#a855f7'],
  outfits: ['hoodie', 'jacket', 'tracksuit', 'army_uniform', 'tactical_vest', 'suit'],
  outfitColors: ['#334155', '#1e293b', '#365314', '#7c2d12', '#1d4ed8', '#6d28d9', '#be123c', '#0f766e'],
  caps: ['none', 'cap', 'army_cap', 'beanie'],
  helmets: ['none', 'tactical', 'heavy'],
  glasses: ['none', 'visor', 'round', 'tactical'],
  mask: ['none', 'half', 'balaclava', 'bandana'],
  shoes: ['#111827', '#475569', '#991b1b', '#f8fafc', '#ca8a04'],
  backpack: ['none', 'compact', 'tactical', 'jetpack_look'],
  auras: ['none', 'fire', 'ice', 'lightning', 'rainbow', 'stars']
};

const KILL_MARKER_SHAPES = [
  'star_burst', 'skull', 'crosshair', 'diamond', 'crown',
  'bolt', 'flame', 'snowflake', 'heart', 'ring'
];

const KILL_MARKER_SOUNDS = ['crisp', 'chime', 'synth', 'heavy', 'bell'];

function getWeaponConfig(save, weaponId) {
  const existing = (save.weaponConfigs && save.weaponConfigs[weaponId]) || {};
  return {
    skinId: 'default_black',
    customBase: '#111114',
    customAccent: weaponId === 'arenful' ? '#f97316' : '#3f3f46',
    pattern: 'solid',
    finish: 'matte',
    useCustom: false,
    sight: existing.sight || 'iron',
    barrel: existing.barrel || 'standard',
    magazine: existing.magazine || 'standard',
    grip: existing.grip || 'none',
    charm: existing.charm || 'none',
    sticker: existing.sticker || 'none',
    tracerColor: existing.tracerColor || '#fde047',
    muzzleColor: existing.muzzleColor || '#fb923c',
    killCounter: Boolean(existing.killCounter),
    sensMult: existing.sensMult ?? 1.0,
    scopeSensMult: existing.scopeSensMult ?? 1.0,
    crosshairOverride: existing.crosshairOverride || 'default',
    viewModelPos: existing.viewModelPos || 'right'
  };
}

// ===== src/data/translations.js =====
// Complete English (LTR) and Arabic (RTL) dictionary and rotating tips.

const TIPS = [
  { en: 'Reload only when you are behind cover.', ar: 'أعد التلقيم فقط عندما تكون خلف ساتر.' },
  { en: 'Headshots with Arenful & Skyline deal massive instant kills.', ar: 'إصابات الرأس بسلاح أرنفول وسكايلاين تقضي فورًا.' },
  { en: 'Tap WALK once to move completely silently.', ar: 'اضغط زر المشي مرة واحدة للتحرك بصمت تام.' },
  { en: 'Use Knife HEAVY attack for slow but lethal 150 headshot strikes.', ar: 'استخدم الضربة القوية بالسكين لضربة قاضية بضرر 150.' },
  { en: 'Keep moving and bunnyhop off crates for clean angles.', ar: 'واصل الحركة واقفز بين الصناديق للحصول على زوايا أفضل.' },
  { en: 'Buy armor in the first rounds.', ar: 'اشترِ درعًا في الجولات الأولى.' },
  { en: 'Some shots can go through thin crates and glass.', ar: 'بعض الطلقات تخترق الصناديق والزجاج.' },
  { en: 'Check Stats any time with the small button.', ar: 'تحقق من الإحصائيات في أي وقت عبر الزر الصغير.' },
  { en: 'Watch Mid glass windows and hold Yard A/B lanes.', ar: 'راقب نوافذ الزجاج في المنتصف وسيطر على مسارات A وB.' },
  { en: 'Invite a friend with a private room or party code.', ar: 'ادعُ صديقًا برمز الغرفة الخاصة أو المجموعة.' },
  { en: 'A streak gives bonus HP for a few seconds.', ar: 'سلسلة القتل تمنحك صحة إضافية لبضع ثوانٍ.' },
  { en: 'Tap the screen while spectating to switch between teammates.', ar: 'اضغط الشاشة أثناء المشاهدة للتبديل بين زملائك.' }
];

const STRINGS = {
  en: {
    original_tag: 'ORIGINAL TACTICAL FPS',
    tip_original: 'Tip: smooth 60 FPS tactical & bhop action.',
    rotate_title: 'Rotate to Landscape',
    rotate_desc: 'Arena Strike is played in landscape mode only.',
    load_storage: 'Checking storage...',
    load_audio: 'Preparing audio...',
    load_assets: 'Preparing 3D engine...',
    load_ready: 'Ready!',
    account_title: 'Arena Strike Account',
    account_desc: 'Sign up or sign in with a unique username and password.',
    account_continue: 'Continue',
    tut_skip: 'Skip',
    tut_next: 'Next',
    tut_done: 'Finish',
    tut_1_t: 'Move, Look & Silent Walk',
    tut_1_d: 'Left joystick moves. Drag right half to aim. Tap WALK once to toggle silent footsteps.',
    tut_2_t: 'Fire, Scope & Knife Heavy',
    tut_2_d: 'Hold FIRE while tracking targets. Holding Knife shows HEAVY for slow 150-dmg stabs!',
    tut_3_t: 'Bhop Movement & Manual Reload',
    tut_3_d: 'Fluid bunnyhop jumps across Yard crates & glass. Tap RELOAD behind cover.',
    menu_play: 'PLAY',
    menu_character: 'CHARACTER',
    menu_weapons: 'WEAPONS',
    menu_settings: 'SETTINGS',
    menu_stats: 'STATS',
    install_app: 'Install',
    ios_install_hint: 'iPhone: Share > Add to Home Screen',
    preview_label: '3D Operative',
    back: 'Back',
    close: 'Close',
    confirm: 'Confirm',
    cancel: 'Cancel',
    save_auto: 'Auto-saved',
    // Play & Lobby
    play_title: 'Select Mode',
    mode_sniper: 'SNIPER SHOOTER',
    mode_sniper_desc: '10-player Free-For-All, 3 min, 1.5s Skyline cooldown, +50 streak HP.',
    mode_arena: 'ARENA STRIKE',
    mode_arena_desc: '5 vs 5 tactical elimination rounds, buy phase & economy.',
    single_player: 'Single Player (Bots)',
    multiplayer: 'Multiplayer (Online)',
    rank_locked: 'Rank Locked (Offline)',
    difficulty: 'Bot Difficulty',
    diff_easy: 'Easy', diff_normal: 'Normal', diff_hard: 'Hard', diff_extreme: 'Extreme',
    bot_count: 'Bots',
    map_label: 'Map',
    queue_type: 'Queue',
    q_ranked: 'Ranked',
    q_unranked: 'Unranked',
    q_short: 'Short Game (7R)',
    oneshot_toggle: 'ONE SHOT Mode',
    solo_queue: 'Find Match',
    create_room: 'Invite Friend (Private)',
    join_room: 'Join',
    enter_code: 'Room or friend code',
    start_match: 'Start Match',
    practice_bots: 'Play with bots',
    waiting_players: 'Waiting for players. Share the code or play with bots.',
    online_unavail: 'Connection failed. Check your internet or play with bots.',
    retry: 'Retry',
    share_code: 'SHARE',
    copy_code: 'COPY',
    copied_code: 'Copied!',
    lobby_title: 'Match Lobby',
    starting_in: 'Starting in',
    // Party, Server Browser & Create Server
    create_party: 'Create Party',
    open_party: 'Open Party',
    party_lobby: 'Party Lobby',
    party_code_label: 'Party Code',
    lobby_code_label: 'Lobby Code',
    party_members: 'Party Members',
    party_leader: 'Leader',
    party_private: 'Private Match (Party)',
    party_public: 'Public Queue Together',
    party_leave: 'Leave Party',
    new_party_code: 'New code',
    status_connected: 'Connected',
    status_reconnecting: 'Reconnecting...',
    party_wait_leader: 'Waiting for party leader to start...',
    party_full: 'Party is full (max 5 players).',
    party_disbanded: 'Party leader left the party.',
    find_server: 'Find Server',
    create_server: 'Create Server',
    server_browser_title: 'Public Servers',
    server_name: 'Server Name',
    visibility_label: 'Visibility',
    vis_public: 'Public',
    vis_private: 'Private',
    max_players: 'Max Players',
    create_btn: 'Create',
    refresh: 'Refresh',
    searching_servers: 'Searching public servers...',
    no_servers_found: 'No public servers found right now.',
    room_not_found: 'Room or friend not found. Check the code.',
    room_full: 'This room is full.',
    joining_label: 'Connecting...',
    players_label: 'Players',
    host_wait_hint: 'Press Start Match whenever your lobby is ready.',
    // HUD & Gameplay
    hud_reload_warn: 'Reload!',
    hud_keep_moving: 'Keep moving!',
    hud_buy_phase: 'BUY PHASE',
    hud_fight_phase: 'FIGHT',
    hud_spectating: 'Spectating',
    hud_tap_switch: 'Tap to switch',
    hud_leave_confirm: 'Leave match?',
    hud_reconnecting: 'Reconnecting...',
    hud_ping_warn: 'High Ping',
    hud_high_ping_bots: 'Bad connection (>400ms). Switch to bots?',
    hud_show_ping: 'Show Ping in Match',
    hud_stats_title: 'Match Scoreboard',
    hud_buy_btn: 'BUY',
    buy_last: 'Buy Last Loadout',
    buy_drop: 'Drop Primary',
    cant_afford: 'Cannot afford',
    armor_light: 'Light Vest (+25)',
    armor_heavy: 'Heavy Vest (+50)',
    team_sun: 'Sun',
    team_moon: 'Moon',
    round_win: 'Round Won',
    round_loss: 'Round Lost',
    match_victory: 'VICTORY',
    match_defeat: 'DEFEAT',
    match_draw: 'DRAW',
    play_again: 'Play Again',
    main_menu: 'Menu',
    // Character & Weapons
    char_title: 'Character Creator',
    char_random: 'Random Look',
    weapons_title: 'Weapons Armory',
    tab_skin: 'Finish',
    tab_acc: 'Accessory',
    tab_wset: 'Settings',
    inspect_btn: 'Inspect',
    test_marker: 'Test Marker',
    skin_default_only: 'Matte Black (Default) — No extra skins enabled right now.',
    banner_ace: 'ACE',
    banner_flawless: 'FLAWLESS',
    // Settings
    settings_title: 'Settings',
    settings_username: 'Username',
    settings_theme: 'Theme',
    settings_day: 'Day', settings_night: 'Night',
    settings_bg: 'Menu Background',
    settings_lang: 'Language',
    settings_hud: 'HUD Scale',
    settings_layout: 'Open HUD Layout Editor',
    settings_replay_tut: 'Replay Tutorial',
    settings_delete: 'Delete My Data',
    settings_delete_confirm: 'Erase all saved settings, cosmetics, and ranks?',
    settings_backup: 'Export / Import Save',
    privacy_link: 'Privacy Info: Saves stay cached on your device for offline play. Optional accounts sync your profile to Firebase; online matches share only your look, skin, and inputs via WebRTC.',
    // Graphics, HD Pack & Pause
    settings_graphics: 'Graphics Preset',
    gfx_low: 'Low', gfx_medium: 'Medium', gfx_high: 'High', gfx_ultra: 'Ultra', gfx_custom: 'Custom',
    settings_fps_cap: 'FPS Limit',
    fps_unlimited: 'Unlimited',
    fps_unsupported: 'Higher than screen refresh rate',
    hd_pack_title: 'Optional HD Graphics Pack',
    hd_pack_desc: 'Downloads high-res procedural PBR textures and courtyard detail into offline cache. Base game stays lightweight.',
    hd_pack_off: 'OFF (Default)',
    hd_pack_on: 'HD Pack Enabled',
    hd_mem_warn: 'Low RAM device detected (<= 3 GB). HD Pack may lower FPS or use extra memory.',
    hd_download: 'Download & Enable HD Pack',
    hd_downloading: 'Building HD Pack...',
    hd_delete: 'Delete HD Pack',
    hd_cached: 'Cached size',
    hd_offline_err: 'Could not prepare HD Pack offline. Using base graphics.',
    pause_title: 'Match Paused',
    pause_resume: 'Resume',
    pause_scoreboard: 'Scoreboard',
    pause_leave: 'Leave Match',
    // Ranks & Maps
    rank_stone: 'Stone', rank_copper: 'Copper', rank_silver: 'Silver',
    rank_gold: 'Gold', rank_crystal: 'Crystal', rank_sapphire: 'Sapphire',
    rank_mythic: 'Mythic', rank_legend: 'Legend', rank_apex: 'Apex',
    map_yard: 'Yard',
    map_maze: 'Maze',
    map_tower: 'Spire Tower',
    map_triangle: 'Prism Arena',
    map_candy_neon: 'Sugar Neon',
    map_glass_hall: 'Glass Atrium',
    map_corridor: 'Long Hall',
    map_neon_vault: 'Neon Vault',
    map_bunker_split: 'Split Bunker',
    map_sky_bridge: 'Sky Bridge',
    settings_region: 'Region',
    reg_auto: 'Auto (Fastest)',
    reg_me: 'Middle East / Egypt',
    reg_eu: 'Europe',
    reg_as: 'Asia',
    reg_us: 'Americas',
    friends_title: 'Friends',
    friend_add: 'Add Friend',
    friend_invite: 'Invite',
    invite_sent: 'Invite copied!',
    ruleset_label: 'Ruleset',
    ruleset_normal: 'Normal (1.0x)',
    ruleset_pro: 'Pro (1.3x)',
    private_rated: 'Private Match (0.5x Rank)',
    private_cap_reached: 'Daily cap reached (5/5 private ranked matches today)'
  },
  ar: {
    original_tag: 'لعبة تصويب تكتيكية أصلية',
    tip_original: 'نصيحة: هذه لعبة أصلية بالكامل.',
    rotate_title: 'أدِر الجهاز للوضع الأفقي',
    rotate_desc: 'تُلعب أرينا سترايك في الوضع الأفقي فقط.',
    load_storage: 'جاري فحص التخزين...',
    load_audio: 'جاري تجهيز الصوت...',
    load_assets: 'جاري تجهيز المحرك ثلاثي الأبعاد...',
    load_ready: 'جاهز!',
    account_title: 'حساب أرينا سترايك',
    account_desc: 'أنشئ حسابًا أو سجّل الدخول باسم مستخدم فريد وكلمة مرور.',
    account_continue: 'متابعة',
    tut_skip: 'تخطي',
    tut_next: 'التالي',
    tut_done: 'إنهاء',
    tut_1_t: 'الحركة، التصويب والمشي الصامت',
    tut_1_d: 'عصا التحكم اليسرى للحركة. اسحب النصف الأيمن للتصويب. اضغط المشي مرة للتبديل للصمت.',
    tut_2_t: 'الإطلاق، المنظار والضربة القوية',
    tut_2_d: 'استمر بالضغط على الإطلاق. عند حمل السكين يظهر زر قوي (HEAVY) بضرر 150 للرأس.',
    tut_3_t: 'حركة Bhop والتلقيم اليدوي',
    tut_3_d: 'اقفز بسلاسة بين الصناديق والزجاج. أعد التلقيم يدويًا خلف الساتر.',
    menu_play: 'العب',
    menu_character: 'الشخصية',
    menu_weapons: 'الأسلحة',
    menu_settings: 'الإعدادات',
    menu_stats: 'الإحصائيات',
    install_app: 'تثبيت',
    ios_install_hint: 'آيفون: مشاركة > إضافة إلى الشاشة الرئيسية',
    preview_label: 'المقاتل ثلاثي الأبعاد',
    back: 'رجوع',
    close: 'إغلاق',
    confirm: 'تأكيد',
    cancel: 'إلغاء',
    save_auto: 'حفظ تلقائي',
    play_title: 'اختر الوضع',
    mode_sniper: 'قناص حر (SNIPER)',
    mode_sniper_desc: '10 لاعبين للجميع، 3 دقائق، 1.5 ثانية بين الطلقات، +50 صحة إضافية.',
    mode_arena: 'أرينا سترايك (5 ضد 5)',
    mode_arena_desc: 'جولات إقصاء تكتيكية، مرحلة شراء واقتصاد.',
    single_player: 'لعب فردي (بوتات)',
    multiplayer: 'متعدد اللاعبين (أونلاين)',
    rank_locked: 'التصنيف مقفل (أوفلاين)',
    difficulty: 'صعوبة البوتات',
    diff_easy: 'سهل', diff_normal: 'عادي', diff_hard: 'صعب', diff_extreme: 'أقصى (Extreme)',
    bot_count: 'عدد البوتات',
    map_label: 'الخريطة',
    queue_type: 'الطابور',
    q_ranked: 'مصنّف',
    q_unranked: 'غير مصنّف',
    q_short: 'مباراة قصيرة (7 جولات)',
    oneshot_toggle: 'وضع طلقة واحدة',
    solo_queue: 'بحث عن مباراة',
    create_room: 'دعوة صديق (غرفة خاصة)',
    join_room: 'دخول',
    enter_code: 'رمز الغرفة أو الصديق',
    start_match: 'بدء المباراة',
    practice_bots: 'العب مع البوتات',
    waiting_players: 'بانتظار اللاعبين. شارك الرمز أو العب مع البوتات.',
    online_unavail: 'فشل الاتصال. تحقق من الشبكة أو العب مع البوتات.',
    retry: 'إعادة المحاولة',
    share_code: 'مشاركة',
    copy_code: 'نسخ',
    copied_code: 'تم النسخ!',
    lobby_title: 'غرفة الانتظار',
    starting_in: 'تبدأ خلال',
    create_party: 'إنشاء مجموعة',
    open_party: 'فتح المجموعة',
    party_lobby: 'لوحة المجموعة',
    party_code_label: 'رمز المجموعة',
    lobby_code_label: 'رمز الغرفة',
    party_members: 'أعضاء المجموعة',
    party_leader: 'القائد',
    party_private: 'مباراة خاصة (للمجموعة)',
    party_public: 'طابور عام معًا',
    party_leave: 'مغادرة المجموعة',
    new_party_code: 'رمز جديد',
    status_connected: 'متصل',
    status_reconnecting: 'جاري إعادة الاتصال...',
    party_wait_leader: 'بانتظار قائد المجموعة لبدء اللعب...',
    party_full: 'المجموعة ممتلئة (الحد الأقصى 5).',
    party_disbanded: 'غادر قائد المجموعة.',
    find_server: 'البحث عن سيرفر',
    create_server: 'إنشاء سيرفر',
    server_browser_title: 'السيرفرات العامة',
    server_name: 'اسم السيرفر',
    visibility_label: 'الخصوصية',
    vis_public: 'عام',
    vis_private: 'خاص',
    max_players: 'أقصى عدد لاعبين',
    create_btn: 'إنشاء',
    refresh: 'تحديث',
    searching_servers: 'جاري البحث عن السيرفرات العامة...',
    no_servers_found: 'لا توجد سيرفرات عامة حاليًا.',
    room_not_found: 'لم يتم العثور على الغرفة أو الصديق. تحقق من الرمز.',
    room_full: 'هذه الغرفة ممتلئة.',
    joining_label: 'جاري الاتصال...',
    players_label: 'اللاعبون',
    host_wait_hint: 'اضغط بدء المباراة عندما تصبح الغرفة جاهزة.',
    hud_reload_warn: 'أعد التلقيم!',
    hud_keep_moving: 'واصل الحركة!',
    hud_buy_phase: 'مرحلة الشراء',
    hud_fight_phase: 'قتال',
    hud_spectating: 'مشاهدة',
    hud_tap_switch: 'اضغط للتبديل',
    hud_leave_confirm: 'مغادرة المباراة؟',
    hud_reconnecting: 'جاري إعادة الاتصال...',
    hud_ping_warn: 'اتصال بطيء',
    hud_high_ping_bots: 'اتصال ضعيف (>400ms). التبديل للبوتات؟',
    hud_show_ping: 'إظهار البنق في المباراة',
    hud_stats_title: 'لوحة النتائج',
    hud_buy_btn: 'شراء',
    buy_last: 'شراء آخر عتاد',
    buy_drop: 'إسقاط السلاح',
    cant_afford: 'رصيد غير كافٍ',
    armor_light: 'درع خفيف (+25)',
    armor_heavy: 'درع ثقيل (+50)',
    team_sun: 'الشمس',
    team_moon: 'القمر',
    round_win: 'فوز الجولة',
    round_loss: 'خسارة الجولة',
    match_victory: 'انتصار',
    match_defeat: 'هزيمة',
    match_draw: 'تعادل',
    play_again: 'العب مجددًا',
    main_menu: 'القائمة',
    char_title: 'تخصيص الشخصية',
    char_random: 'مظهر عشوائي',
    weapons_title: 'ترسانة الأسلحة',
    tab_skin: 'المظهر',
    tab_acc: 'الملحقات',
    tab_wset: 'الإعدادات',
    inspect_btn: 'فحص السلاح',
    test_marker: 'تجربة المؤشر',
    skin_default_only: 'الأسود المطفي (الافتراضي) — بدون ألوان إضافية حاليًا.',
    banner_ace: 'إيس (ACE)',
    banner_flawless: 'جولة مثالية (FLAWLESS)',
    settings_title: 'الإعدادات',
    settings_username: 'اسم المستخدم',
    settings_theme: 'المظهر',
    settings_day: 'نهار', settings_night: 'ليل',
    settings_bg: 'خلفية القائمة',
    settings_lang: 'اللغة',
    settings_hud: 'حجم الواجهة',
    settings_layout: 'محرر تخطيط الأزرار',
    settings_replay_tut: 'إعادة الشرح',
    settings_delete: 'حذف بياناتي',
    settings_delete_confirm: 'مسح جميع الإعدادات والمظهر والتصنيف؟',
    settings_backup: 'تصدير / استيراد الحفظ',
    privacy_link: 'الخصوصية: يتم حفظ بياناتك على جهازك للعب بدون إنترنت. الحساب الاختياري يزامن ملفك مع Firebase؛ اللعب أونلاين يشارك مظهرك وحركتك فقط.',
    settings_graphics: 'جودة الرسوميات',
    gfx_low: 'منخفض', gfx_medium: 'متوسط', gfx_high: 'عالي', gfx_ultra: 'فائق', gfx_custom: 'مخصص',
    settings_fps_cap: 'حد الإطارات (FPS)',
    fps_unlimited: 'بدون حد',
    fps_unsupported: 'أعلى من معدل تحديث الشاشة',
    hd_pack_title: 'حزمة الرسوميات عالية الدقة (اختياري)',
    hd_pack_desc: 'تحمّل خامات عالية الدقة وتفاصيل إضافية إلى التخزين المحلي أوفلاين. اللعبة الأساسية تبقى خفيفة.',
    hd_pack_off: 'موقفة (الافتراضي)',
    hd_pack_on: 'حزمة HD مفعّلة',
    hd_mem_warn: 'تم اكتشاف ذاكرة محدودة (<= 3 جيجابايت). قد تقلل حزمة HD من الأداء.',
    hd_download: 'تحميل وتفعيل حزمة HD',
    hd_downloading: 'جاري تجهيز حزمة HD...',
    hd_delete: 'حذف حزمة HD',
    hd_cached: 'الحجم المخزن',
    hd_offline_err: 'تعذر تجهيز حزمة HD. تم الاستمرار بالرسوميات الأساسية.',
    pause_title: 'إيقاف مؤقت',
    pause_resume: 'متابعة',
    pause_scoreboard: 'لوحة النتائج',
    pause_leave: 'مغادرة المباراة',
    rank_stone: 'حجري', rank_copper: 'نحاسي', rank_silver: 'فضي',
    rank_gold: 'ذهبي', rank_crystal: 'كريستال', rank_sapphire: 'ياقوت',
    rank_mythic: 'أسطوري', rank_legend: 'خرافي', rank_apex: 'القمة',
    map_yard: 'الساحة',
    map_maze: 'المتاهة',
    map_tower: 'البرج',
    map_triangle: 'المثلث',
    map_candy_neon: 'نيون كاندي',
    map_glass_hall: 'القاعة الزجاجية',
    map_corridor: 'الممر الطويل',
    map_neon_vault: 'القبو المضيء',
    map_bunker_split: 'المخبأ المزدوج',
    map_sky_bridge: 'جسر السماء',
    settings_region: 'المنطقة',
    reg_auto: 'تلقائي (الأسرع)',
    reg_me: 'الشرق الأوسط / مصر',
    reg_eu: 'أوروبا',
    reg_as: 'آسيا',
    reg_us: 'الأمريكتان',
    friends_title: 'الأصدقاء',
    friend_add: 'إضافة صديق',
    friend_invite: 'دعوة',
    invite_sent: 'تم نسخ الدعوة!',
    ruleset_label: 'النظام',
    ruleset_normal: 'عادي (1.0x)',
    ruleset_pro: 'احترافي (1.3x)',
    private_rated: 'مباراة خاصة (تصنيف 0.5x)',
    private_cap_reached: 'تم بلوغ الحد اليومي (5/5 مباريات خاصة مصنفة)'
  }
};

function t(key, lang = 'en') {
  const dict = STRINGS[lang] || STRINGS.en;
  return dict[key] ?? STRINGS.en[key] ?? key;
}

function applyLanguage(lang) {
  const safe = lang === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = safe;
  document.documentElement.dir = safe === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, safe);
  });
}

// ===== src/core/storage.js =====
// Auto-saving local storage system with full defaults, HUD layout, and backup export/import.

const SAVE_KEY = 'arena_strike_save_v1';

const DEFAULT_HUD_LAYOUT = {
  joystick:  { x: 12, y: 72, size: 1.0 },
  fire:      { x: 90, y: 68, size: 1.2 },
  fireLeft:  { x: 22, y: 48, size: 1.0 },
  jump:      { x: 80, y: 82, size: 0.95 },
  scope:     { x: 88, y: 44, size: 0.95 },
  reload:    { x: 72, y: 66, size: 0.82 },
  crouch:    { x: 96, y: 90, size: 0.78 },
  walk:      { x: 7,  y: 52, size: 0.82 }
};

const LEFT_HANDED_HUD_LAYOUT = {
  joystick:  { x: 88, y: 72, size: 1.0 },
  fire:      { x: 10, y: 68, size: 1.2 },
  fireLeft:  { x: 78, y: 48, size: 1.0 },
  jump:      { x: 20, y: 82, size: 0.95 },
  scope:     { x: 12, y: 44, size: 0.95 },
  reload:    { x: 28, y: 66, size: 0.82 },
  crouch:    { x: 4,  y: 90, size: 0.78 },
  walk:      { x: 93, y: 52, size: 0.82 }
};

function makeAccountId() {
  return 'AS-' + Math.random().toString(36).slice(2, 10).toUpperCase();
}

function createDefaultSave() {
  return {
    version: 1,
    accountId: makeAccountId(),
    firstRunDone: false,
    offlineGuest: false,
    username: '',
    createdAt: 0,
    updatedAt: 0,
    ruleset: 'normal',
    language: 'en',
    equippedPrimary: 'arenful',
    equippedSidearm: 'pop',
    seenTips: {},
    character: {
      body: 'boy',
      skinTone: '#d8a47f',
      face: 0,
      hairStyle: 1,
      hairColor: '#1f2937',
      outfit: 'tactical_vest',
      outfitColor: '#334155',
      cap: 'none',
      helmet: 'none',
      glasses: 'none',
      mask: 'none',
      shoes: '#111827',
      backpack: 'none',
      aura: 'none'
    },
    weaponConfigs: {},
    hudLayout: JSON.parse(JSON.stringify(DEFAULT_HUD_LAYOUT)),
    settings: {
      theme: 'day',
      menuBg: 'sunny_field',
      hudScale: 100,
      leftHanded: false,
      doubleFire: false,
      floatingJoystick: false,
      invertY: false,
      gyroEnabled: false,
      sensHip: 1.0,
      sensScope1: 0.7,
      sensScope2: 0.45,
      sensAds: 0.75,
      sensGyro: 1.0,
      fpsTarget: 60,
      graphicsQuality: 'high',
      adaptiveQuality: false,
      sharpen: false,
      showFps: false,
      detectedDevice: null,
      customGfx: {
        renderScale: 1.0,
        textureQuality: 'high',
        shadows: 'blob',
        antialias: true,
        viewDistance: 220,
        particles: 'high',
        effects: 'high',
        weaponModelQuality: 'high'
      },
      hdPackEnabled: false,
      reducedEffects: false,
      showFpsPing: false,
      showPing: true,
      minimap: {
        enabled: true,
        size: 136,
        position: 'top-left'
      },
      voiceEnabled: true,
      region: 'auto',
      volMaster: 0.85,
      volMusic: 0.5,
      volEffects: 0.9,
      volVoice: 0.8,
      volFootsteps: 0.9,
      haptics: true,
      fillWithBots: false,
      damageNumbers: true,
      killMarker: {
        shape: 'star_burst',
        color: '#f59e0b',
        size: 1.0,
        anim: 'pop',
        sound: 'crisp'
      },
      crosshair: createDefaultCrosshair(),
      crosshairProfiles: [{ id: 'default', name: 'Default', data: createDefaultCrosshair() }],
      activeCrosshairId: 'default'
    },
    ranks: {
      arena: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } },
      sniper: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } }
    },
    stats: {
      kills: 0,
      deaths: 0,
      assists: 0,
      headshots: 0,
      damage: 0,
      bestStreak: 0,
      matches: 0,
      wins: 0
    }
  };
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') return target;
  for (const key of Object.keys(source)) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val) && target[key] && typeof target[key] === 'object') {
      deepMerge(target[key], val);
    } else if (val !== undefined) {
      target[key] = val;
    }
  }
  return target;
}

let cachedSave = null;

const VALORANT_CROSSHAIR_COLORS = [
  { id: 0, name: 'White', hex: '#ffffff' },
  { id: 1, name: 'Green', hex: '#00ff00' },
  { id: 2, name: 'Yellow Green', hex: '#7fff00' },
  { id: 3, name: 'Green Yellow', hex: '#dfff00' },
  { id: 4, name: 'Yellow', hex: '#ffff00' },
  { id: 5, name: 'Cyan', hex: '#00ffff' },
  { id: 6, name: 'Pink', hex: '#ff00ff' },
  { id: 7, name: 'Red', hex: '#ff0000' }
];

function chClamp(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function chNormHex(hex, fallback = '#00ff00') {
  const raw = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toLowerCase()}`;
  if (/^[0-9a-fA-F]{8}$/.test(raw)) return `#${raw.slice(0, 6).toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toLowerCase();
  }
  return fallback;
}

function createDefaultCrosshair() {
  return {
    colorPreset: 1,
    color: '#00ff00',
    outlines: { enabled: true, opacity: 0.5, thickness: 1 },
    centerDot: { enabled: false, opacity: 1.0, thickness: 2 },
    inner: { enabled: true, opacity: 0.85, length: 6, thickness: 2, offset: 3, moveError: false, fireError: false },
    outer: { enabled: true, opacity: 0.35, length: 2, thickness: 2, offset: 10, moveError: true, fireError: true },
    scoped: {
      mode: 'custom', // 'same' | 'custom' | 'off'
      colorPreset: 7,
      color: '#ff0000',
      outlines: { enabled: true, opacity: 0.5, thickness: 1 },
      centerDot: { enabled: true, opacity: 1.0, thickness: 2 },
      inner: { enabled: false, opacity: 0.8, length: 4, thickness: 2, offset: 2 }
    }
  };
}

function normalizeCrosshair(raw) {
  const d = createDefaultCrosshair();
  if (!raw || typeof raw !== 'object') return d;
  // Migrate legacy simple crosshair shape { style, color, size, gap, dot, outline }
  if (!raw.inner && ('size' in raw || 'gap' in raw || 'style' in raw)) {
    const isDot = raw.style === 'dot';
    d.color = chNormHex(raw.color, '#00ff00');
    const found = VALORANT_CROSSHAIR_COLORS.find((c) => c.hex === d.color);
    d.colorPreset = found ? found.id : 8;
    d.outlines.enabled = raw.outline !== false;
    d.centerDot.enabled = isDot || Boolean(raw.dot);
    d.inner.enabled = !isDot;
    d.inner.length = chClamp(raw.size, 0, 20, 6);
    d.inner.offset = chClamp(raw.gap, 0, 20, 3);
    d.outer.enabled = false;
    return d;
  }
  const preset = chClamp(Math.round(raw.colorPreset ?? d.colorPreset), 0, 8, d.colorPreset);
  const color = preset >= 0 && preset <= 7 && VALORANT_CROSSHAIR_COLORS[preset]
    ? (raw.color ? chNormHex(raw.color, VALORANT_CROSSHAIR_COLORS[preset].hex) : VALORANT_CROSSHAIR_COLORS[preset].hex)
    : chNormHex(raw.color, d.color);

  const out = raw.outlines || {};
  const dot = raw.centerDot || {};
  const inn = raw.inner || {};
  const oul = raw.outer || {};
  const sc = raw.scoped || {};
  const scOut = sc.outlines || {};
  const scDot = sc.centerDot || {};
  const scInn = sc.inner || {};
  const scPreset = chClamp(Math.round(sc.colorPreset ?? d.scoped.colorPreset), 0, 8, d.scoped.colorPreset);
  const scColor = chNormHex(sc.color, VALORANT_CROSSHAIR_COLORS[scPreset]?.hex || d.scoped.color);
  const scMode = (sc.mode === 'same' || sc.mode === 'custom' || sc.mode === 'off') ? sc.mode : d.scoped.mode;

  return {
    colorPreset: preset,
    color,
    outlines: {
      enabled: out.enabled !== undefined ? Boolean(out.enabled) : d.outlines.enabled,
      opacity: chClamp(out.opacity, 0, 1, d.outlines.opacity),
      thickness: Math.round(chClamp(out.thickness, 1, 6, d.outlines.thickness))
    },
    centerDot: {
      enabled: dot.enabled !== undefined ? Boolean(dot.enabled) : d.centerDot.enabled,
      opacity: chClamp(dot.opacity, 0, 1, d.centerDot.opacity),
      thickness: Math.round(chClamp(dot.thickness, 1, 6, d.centerDot.thickness))
    },
    inner: {
      enabled: inn.enabled !== undefined ? Boolean(inn.enabled) : d.inner.enabled,
      opacity: chClamp(inn.opacity, 0, 1, d.inner.opacity),
      length: Math.round(chClamp(inn.length, 0, 20, d.inner.length)),
      thickness: Math.round(chClamp(inn.thickness, 0, 10, d.inner.thickness)),
      offset: Math.round(chClamp(inn.offset, 0, 20, d.inner.offset)),
      moveError: Boolean(inn.moveError),
      fireError: Boolean(inn.fireError)
    },
    outer: {
      enabled: oul.enabled !== undefined ? Boolean(oul.enabled) : d.outer.enabled,
      opacity: chClamp(oul.opacity, 0, 1, d.outer.opacity),
      length: Math.round(chClamp(oul.length, 0, 10, d.outer.length)),
      thickness: Math.round(chClamp(oul.thickness, 0, 10, d.outer.thickness)),
      offset: Math.round(chClamp(oul.offset, 0, 40, d.outer.offset)),
      moveError: oul.moveError !== undefined ? Boolean(oul.moveError) : d.outer.moveError,
      fireError: oul.fireError !== undefined ? Boolean(oul.fireError) : d.outer.fireError
    },
    scoped: {
      mode: scMode,
      colorPreset: scPreset,
      color: scColor,
      outlines: {
        enabled: scOut.enabled !== undefined ? Boolean(scOut.enabled) : d.scoped.outlines.enabled,
        opacity: chClamp(scOut.opacity, 0, 1, d.scoped.outlines.opacity),
        thickness: Math.round(chClamp(scOut.thickness, 1, 6, d.scoped.outlines.thickness))
      },
      centerDot: {
        enabled: scDot.enabled !== undefined ? Boolean(scDot.enabled) : d.scoped.centerDot.enabled,
        opacity: chClamp(scDot.opacity, 0, 1, d.scoped.centerDot.opacity),
        thickness: Math.round(chClamp(scDot.thickness, 1, 6, d.scoped.centerDot.thickness))
      },
      inner: {
        enabled: scInn.enabled !== undefined ? Boolean(scInn.enabled) : d.scoped.inner.enabled,
        opacity: chClamp(scInn.opacity, 0, 1, d.scoped.inner.opacity),
        length: Math.round(chClamp(scInn.length, 0, 20, d.scoped.inner.length)),
        thickness: Math.round(chClamp(scInn.thickness, 0, 10, d.scoped.inner.thickness)),
        offset: Math.round(chClamp(scInn.offset, 0, 20, d.scoped.inner.offset))
      }
    }
  };
}

function cloneCrosshair(ch) {
  return normalizeCrosshair(JSON.parse(JSON.stringify(ch || createDefaultCrosshair())));
}

function exportValorantCode(chRaw) {
  const ch = normalizeCrosshair(chRaw);
  const f = (n) => Number(Number(n).toFixed(3)).toString();
  const parts = ['0', 'P'];
  parts.push('c', String(ch.colorPreset));
  if (ch.colorPreset === 8) {
    parts.push('u', ch.color.replace('#', '').toUpperCase() + 'FF');
  }
  parts.push('h', ch.outlines.enabled ? '1' : '0');
  if (ch.outlines.enabled) {
    parts.push('t', String(ch.outlines.thickness), 'o', f(ch.outlines.opacity));
  }
  parts.push('d', ch.centerDot.enabled ? '1' : '0');
  if (ch.centerDot.enabled) {
    parts.push('z', String(ch.centerDot.thickness), 'a', f(ch.centerDot.opacity));
  }
  parts.push(
    '0b', ch.inner.enabled ? '1' : '0',
    '0l', String(ch.inner.length),
    '0t', String(ch.inner.thickness),
    '0o', String(ch.inner.offset),
    '0a', f(ch.inner.opacity),
    '0m', ch.inner.moveError ? '1' : '0',
    '0f', ch.inner.fireError ? '1' : '0',
    '1b', ch.outer.enabled ? '1' : '0',
    '1l', String(ch.outer.length),
    '1t', String(ch.outer.thickness),
    '1o', String(ch.outer.offset),
    '1a', f(ch.outer.opacity),
    '1m', ch.outer.moveError ? '1' : '0',
    '1f', ch.outer.fireError ? '1' : '0'
  );
  // Export separate scoped section when customized
  if (ch.scoped && ch.scoped.mode === 'custom') {
    const sc = ch.scoped;
    parts.push('S', 'c', String(sc.colorPreset));
    if (sc.colorPreset === 8) parts.push('u', sc.color.replace('#', '').toUpperCase() + 'FF');
    parts.push('h', sc.outlines.enabled ? '1' : '0');
    parts.push('t', String(sc.outlines.thickness), 'o', f(sc.outlines.opacity));
    parts.push('d', sc.centerDot.enabled ? '1' : '0');
    parts.push('z', String(sc.centerDot.thickness), 'a', f(sc.centerDot.opacity));
    parts.push(
      '0b', sc.inner.enabled ? '1' : '0',
      '0l', String(sc.inner.length),
      '0t', String(sc.inner.thickness),
      '0o', String(sc.inner.offset),
      '0a', f(sc.inner.opacity)
    );
  }
  return parts.join(';');
}

function importValorantCode(codeStr) {
  const raw = String(codeStr || '').trim();
  if (!raw) return { ok: false, error: 'Please paste a crosshair code first.' };
  if (!raw.includes(';')) return { ok: false, error: 'Invalid code format. Expected semicolon-separated values starting with "0;".' };
  const tokens = raw.split(';').map((t) => t.trim()).filter((t) => t.length > 0);
  if (tokens.length < 3 || (tokens[0] !== '0' && tokens[0] !== '1')) {
    return { ok: false, error: 'Invalid code header. Valorant codes must start with "0;".' };
  }

  const ch = createDefaultCrosshair();
  // Valorant omits keys equal to defaults (e.g. outlines on=1, dot off=0, inner/outer on=1)
  ch.colorPreset = 0;
  ch.color = '#ffffff';
  ch.outlines = { enabled: true, opacity: 0.5, thickness: 1 };
  ch.centerDot = { enabled: false, opacity: 1, thickness: 2 };
  ch.inner = { enabled: true, opacity: 0.8, length: 6, thickness: 2, offset: 3, moveError: true, fireError: true };
  ch.outer = { enabled: true, opacity: 0.35, length: 2, thickness: 2, offset: 10, moveError: true, fireError: true };

  const KNOWN_KEYS = new Set(['c','u','h','t','o','d','z','a','0b','0l','0t','0o','0a','0m','0f','1b','1l','1t','1o','1a','1m','1f','0g','0v','1g','1v','f','m','s','b']);
  let section = 'P';
  let sawSection = false;
  let sawKnown = false;
  let sawScoped = false;

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === 'P' || tok === 'A' || tok === 'S') {
      section = tok;
      sawSection = true;
      if (section === 'S') sawScoped = true;
      continue;
    }
    const key = tok;
    const val = tokens[i + 1];
    if (val === undefined) break;
    i++; // consume value

    if (KNOWN_KEYS.has(key)) sawKnown = true;
    const num = Number(val);

    if (section === 'P') {
      if (key === 'c' && Number.isFinite(num)) {
        const p = Math.round(chClamp(num, 0, 8, 0));
        ch.colorPreset = p;
        if (p < 8 && VALORANT_CROSSHAIR_COLORS[p]) ch.color = VALORANT_CROSSHAIR_COLORS[p].hex;
      } else if (key === 'u' && /^[0-9a-fA-F]{6,8}$/.test(val)) {
        ch.colorPreset = 8;
        ch.color = chNormHex(val, ch.color);
      } else if (key === 'h') ch.outlines.enabled = val !== '0';
      else if (key === 't' && Number.isFinite(num)) ch.outlines.thickness = Math.round(chClamp(num, 1, 6, 1));
      else if (key === 'o' && Number.isFinite(num)) ch.outlines.opacity = chClamp(num, 0, 1, 0.5);
      else if (key === 'd') ch.centerDot.enabled = val !== '0';
      else if (key === 'z' && Number.isFinite(num)) ch.centerDot.thickness = Math.round(chClamp(num, 1, 6, 2));
      else if (key === 'a' && Number.isFinite(num)) ch.centerDot.opacity = chClamp(num, 0, 1, 1);
      else if (key === '0b') ch.inner.enabled = val !== '0';
      else if (key === '0l' && Number.isFinite(num)) ch.inner.length = Math.round(chClamp(num, 0, 20, 6));
      else if (key === '0t' && Number.isFinite(num)) ch.inner.thickness = Math.round(chClamp(num, 0, 10, 2));
      else if (key === '0o' && Number.isFinite(num)) ch.inner.offset = Math.round(chClamp(num, 0, 20, 3));
      else if (key === '0a' && Number.isFinite(num)) ch.inner.opacity = chClamp(num, 0, 1, 0.8);
      else if (key === '0m') ch.inner.moveError = val !== '0';
      else if (key === '0f') ch.inner.fireError = val !== '0';
      else if (key === '1b') ch.outer.enabled = val !== '0';
      else if (key === '1l' && Number.isFinite(num)) ch.outer.length = Math.round(chClamp(num, 0, 10, 2));
      else if (key === '1t' && Number.isFinite(num)) ch.outer.thickness = Math.round(chClamp(num, 0, 10, 2));
      else if (key === '1o' && Number.isFinite(num)) ch.outer.offset = Math.round(chClamp(num, 0, 40, 10));
      else if (key === '1a' && Number.isFinite(num)) ch.outer.opacity = chClamp(num, 0, 1, 0.35);
      else if (key === '1m') ch.outer.moveError = val !== '0';
      else if (key === '1f') ch.outer.fireError = val !== '0';
      else if (key === 'f' && val === '0') ch.inner.fireError = false;
    } else if (section === 'S') {
      ch.scoped.mode = 'custom';
      if (key === 'c' && Number.isFinite(num)) {
        const p = Math.round(chClamp(num, 0, 8, 7));
        ch.scoped.colorPreset = p;
        if (p < 8 && VALORANT_CROSSHAIR_COLORS[p]) ch.scoped.color = VALORANT_CROSSHAIR_COLORS[p].hex;
      } else if (key === 'u' && /^[0-9a-fA-F]{6,8}$/.test(val)) {
        ch.scoped.colorPreset = 8;
        ch.scoped.color = chNormHex(val, ch.scoped.color);
      } else if (key === 'h') ch.scoped.outlines.enabled = val !== '0';
      else if (key === 't' && Number.isFinite(num)) ch.scoped.outlines.thickness = Math.round(chClamp(num, 1, 6, 1));
      else if (key === 'o' && Number.isFinite(num)) ch.scoped.outlines.opacity = chClamp(num, 0, 1, 0.5);
      else if (key === 'd') ch.scoped.centerDot.enabled = val !== '0';
      else if (key === 'z' && Number.isFinite(num)) ch.scoped.centerDot.thickness = Math.round(chClamp(num, 1, 6, 2));
      else if (key === 'a' && Number.isFinite(num)) ch.scoped.centerDot.opacity = chClamp(num, 0, 1, 1);
      else if (key === '0b') ch.scoped.inner.enabled = val !== '0';
      else if (key === '0l' && Number.isFinite(num)) ch.scoped.inner.length = Math.round(chClamp(num, 0, 20, 4));
      else if (key === '0t' && Number.isFinite(num)) ch.scoped.inner.thickness = Math.round(chClamp(num, 0, 10, 2));
      else if (key === '0o' && Number.isFinite(num)) ch.scoped.inner.offset = Math.round(chClamp(num, 0, 20, 2));
      else if (key === '0a' && Number.isFinite(num)) ch.scoped.inner.opacity = chClamp(num, 0, 1, 0.8);
    }
    // Unknown sections (like 'A' ADS or future Valorant flags) are safely ignored!
  }

  if (!sawSection && !sawKnown) {
    return { ok: false, error: 'No recognizable crosshair fields found in code.' };
  }
  if (!sawScoped) {
    // Keep clean scoped dot default if code didn't specify an S section
    ch.scoped.mode = 'custom';
  }
  return { ok: true, crosshair: normalizeCrosshair(ch) };
}

function renderCrosshairToCanvas(canvas, chRaw, opts = {}) {
  if (!canvas) return;
  const ch = normalizeCrosshair(chRaw);
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const cssW = opts.width || canvas.clientWidth || 180;
  const cssH = opts.height || canvas.clientHeight || 180;
  const bw = Math.round(cssW * dpr);
  const bh = Math.round(cssH * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, cssW, cssH);
  }

  const cx = cssW / 2;
  const cy = cssH / 2;

  const isScoped = Boolean(opts.scoped);
  if (isScoped && ch.scoped.mode === 'off') return;

  const active = isScoped && ch.scoped.mode === 'custom'
    ? {
        color: ch.scoped.color,
        outlines: ch.scoped.outlines,
        centerDot: ch.scoped.centerDot,
        inner: { ...ch.scoped.inner, moveError: false, fireError: false },
        outer: { enabled: false, opacity: 0, length: 0, thickness: 0, offset: 0, moveError: false, fireError: false }
      }
    : ch;

  const moveErr = Math.max(0, Number(opts.moveErrorPx) || 0);
  const fireErr = Math.max(0, Number(opts.fireErrorPx) || 0);
  const outOn = active.outlines.enabled && active.outlines.thickness > 0 && active.outlines.opacity > 0;
  const outT = active.outlines.thickness;
  const outA = active.outlines.opacity;

  const drawRectSharp = (x, y, w, h, color, alpha) => {
    if (w <= 0 || h <= 0 || alpha <= 0) return;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    if (outOn) {
      ctx.globalAlpha = outA * alpha;
      ctx.fillStyle = '#000000';
      ctx.fillRect(rx - outT, ry - outT, rw + outT * 2, rh + outT * 2);
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(rx, ry, rw, rh);
  };

  const drawCrossSet = (set, color) => {
    if (!set || !set.enabled || set.length <= 0 || set.thickness <= 0 || set.opacity <= 0) return;
    const gap = Math.round(set.offset + (set.moveError ? moveErr : 0) + (set.fireError ? fireErr : 0));
    const len = set.length;
    const th = set.thickness;
    const halfTh = th / 2;
    // Top, Bottom, Left, Right — snapped tightly to exact center
    drawRectSharp(cx - halfTh, cy - gap - len, th, len, color, set.opacity);
    drawRectSharp(cx - halfTh, cy + gap, th, len, color, set.opacity);
    drawRectSharp(cx - gap - len, cy - halfTh, len, th, color, set.opacity);
    drawRectSharp(cx + gap, cy - halfTh, len, th, color, set.opacity);
  };

  // Optional scope lens ring preview in Settings
  if (opts.showScopeRing) {
    const r = Math.min(cssW, cssH) * 0.42;
    ctx.save();
    ctx.strokeStyle = '#090c12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
    ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.stroke();
    ctx.restore();
  }

  drawCrossSet(active.outer, active.color);
  drawCrossSet(active.inner, active.color);

  if (active.centerDot.enabled && active.centerDot.thickness > 0 && active.centerDot.opacity > 0) {
    const dt = active.centerDot.thickness;
    drawRectSharp(cx - dt / 2, cy - dt / 2, dt, dt, active.color, active.centerDot.opacity);
  }
  ctx.globalAlpha = 1;
}

function migrateSaveObj(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if ('nickname' in obj) {
    if (!obj.username && typeof obj.nickname === 'string' && obj.nickname.trim()) {
      obj.username = obj.nickname.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16);
    }
    delete obj.nickname;
  }
  if ('passHash' in obj) delete obj.passHash;
  if ('password' in obj) delete obj.password;
  if (obj.hudLayout && 'scanner' in obj.hudLayout) delete obj.hudLayout.scanner;
  if (obj.settings) {
    if (obj.settings.graphicsQuality === 'auto') obj.settings.graphicsQuality = 'high';
    if (obj.settings.fpsTarget === 144) obj.settings.fpsTarget = 0;
    obj.settings.crosshair = normalizeCrosshair(obj.settings.crosshair);
    if (!Array.isArray(obj.settings.crosshairProfiles) || obj.settings.crosshairProfiles.length === 0) {
      obj.settings.crosshairProfiles = [{ id: 'default', name: 'Default', data: cloneCrosshair(obj.settings.crosshair) }];
      obj.settings.activeCrosshairId = 'default';
    } else {
      obj.settings.crosshairProfiles = obj.settings.crosshairProfiles
        .filter((p) => p && typeof p === 'object' && p.id)
        .slice(0, 20)
        .map((p) => ({
          id: String(p.id).slice(0, 32),
          name: String(p.name || 'Profile').trim().slice(0, 24) || 'Profile',
          data: normalizeCrosshair(p.data)
        }));
      if (obj.settings.crosshairProfiles.length === 0) {
        obj.settings.crosshairProfiles = [{ id: 'default', name: 'Default', data: cloneCrosshair(obj.settings.crosshair) }];
      }
      if (!obj.settings.crosshairProfiles.some((p) => p.id === obj.settings.activeCrosshairId)) {
        obj.settings.activeCrosshairId = obj.settings.crosshairProfiles[0].id;
      }
    }
    const mm = obj.settings.minimap;
    const validPos = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
    obj.settings.minimap = {
      enabled: mm && typeof mm.enabled === 'boolean' ? mm.enabled : true,
      size: Math.max(96, Math.min(200, Math.round(Number(mm && mm.size) || 136))),
      position: mm && validPos.includes(mm.position) ? mm.position : 'top-left'
    };
    if (typeof obj.settings.voiceEnabled !== 'boolean') {
      obj.settings.voiceEnabled = true;
    }
  }
  return obj;
}

function loadSave() {
  if (cachedSave) return cachedSave;
  const base = createDefaultSave();
  let migrated = false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && ('nickname' in parsed || 'passHash' in parsed || 'password' in parsed)) {
        migrated = true;
      }
      migrateSaveObj(parsed);
      deepMerge(base, parsed);
    }
  } catch (err) {
    console.warn('Save parse failed:', err);
  }
  migrateSaveObj(base);
  if (base.ruleset !== 'pro' && base.ruleset !== 'normal') base.ruleset = 'normal';
  if (base.character && 'headwear' in base.character) {
    if (base.character.headwear === 'helmet' && base.character.helmet === 'none') base.character.helmet = 'tactical';
    else if (base.character.headwear && base.character.headwear !== 'none' && base.character.cap === 'none') base.character.cap = base.character.headwear;
    delete base.character.headwear;
  }
  ['arena', 'sniper'].forEach((rk) => {
    const r = base.ranks && base.ranks[rk];
    if (r && r.rating === 450 && !r.placementsPlayed) r.rating = 50;
  });
  if (base.settings && 'perfMode' in base.settings) delete base.settings.perfMode;
  if (!WEAPONS[base.equippedPrimary]) base.equippedPrimary = 'arenful';
  if (!WEAPONS[base.equippedSidearm]) base.equippedSidearm = 'pop';
  cachedSave = base;
  if (migrated) writeSave(cachedSave);
  return cachedSave;
}

function writeSave(saveObj = cachedSave) {
  cachedSave = migrateSaveObj(saveObj || createDefaultSave());
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(cachedSave));
    return true;
  } catch (_) {
    return false;
  }
}

function updateSave(mutator, opts = {}) {
  const save = loadSave();
  mutator(save);
  migrateSaveObj(save);
  if (!opts || !opts.keepTimestamp) {
    save.updatedAt = Date.now();
  }
  writeSave(save);
  if (!opts || !opts.skipSync) {
    if (window.ArenaBackend && typeof window.ArenaBackend.scheduleProfilePush === 'function') {
      window.ArenaBackend.scheduleProfilePush(save);
    }
  }
  return save;
}

function applyCloudProfileToSave(cloud) {
  if (!cloud || typeof cloud !== 'object') return loadSave();
  const safe = { ...cloud };
  migrateSaveObj(safe);
  delete safe.loginEmail;
  delete safe.pendingGmail;
  delete safe.emailVerified;
  delete safe.usernameLower;
  delete safe.friendCode;
  return updateSave((s) => {
    if (safe.username) s.username = String(safe.username).slice(0, 16);
    if (Number(safe.createdAt)) s.createdAt = Number(safe.createdAt);
    if (Number(safe.updatedAt)) s.updatedAt = Number(safe.updatedAt);
    if (safe.ruleset === 'pro' || safe.ruleset === 'normal') s.ruleset = safe.ruleset;
    if (safe.language === 'ar' || safe.language === 'en') s.language = safe.language;
    if (safe.equippedPrimary && WEAPONS[safe.equippedPrimary]) s.equippedPrimary = safe.equippedPrimary;
    if (safe.equippedSidearm && WEAPONS[safe.equippedSidearm]) s.equippedSidearm = safe.equippedSidearm;
    if (safe.character && typeof safe.character === 'object') deepMerge(s.character, safe.character);
    if (safe.weaponConfigs && typeof safe.weaponConfigs === 'object') deepMerge(s.weaponConfigs, safe.weaponConfigs);
    if (safe.hudLayout && typeof safe.hudLayout === 'object') deepMerge(s.hudLayout, safe.hudLayout);
    if (safe.settings && typeof safe.settings === 'object') deepMerge(s.settings, safe.settings);
    if (safe.ranks && typeof safe.ranks === 'object') deepMerge(s.ranks, safe.ranks);
    if (safe.stats && typeof safe.stats === 'object') deepMerge(s.stats, safe.stats);
    s.offlineGuest = false;
  }, { skipSync: true, keepTimestamp: true });
}

function exportSaveJson() {
  return JSON.stringify(loadSave(), null, 2);
}

function importSaveJson(rawText) {
  try {
    const parsed = migrateSaveObj(JSON.parse(rawText));
    const merged = deepMerge(createDefaultSave(), parsed);
    writeSave(merged);
    return true;
  } catch (_) {
    return false;
  }
}

function resetAllData() {
  try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  cachedSave = createDefaultSave();
  return cachedSave;
}

function testStorage() {
  const probeKey = '__as_probe__';
  try {
    localStorage.setItem(probeKey, '1');
    const ok = localStorage.getItem(probeKey) === '1';
    localStorage.removeItem(probeKey);
    return ok;
  } catch (_) {
    return false;
  }
}

// ===== src/core/viewport.js =====
// Landscape-only enforcement, immersive fullscreen helper, safe scaling, and haptics.

function isLandscape() {
  return window.innerWidth >= window.innerHeight;
}

function applyHudScale(hudScalePct = 100) {
  const clamped = Math.max(70, Math.min(150, Number(hudScalePct) || 100));
  const hFactor = Math.max(0.75, Math.min(1.25, window.innerHeight / 420));
  const scale = (clamped / 100) * hFactor;
  document.documentElement.style.setProperty('--ui-scale', scale.toFixed(3));
}

const BG_CLASSES = ['bg-sunny_field', 'bg-city_dusk', 'bg-space', 'bg-beach', 'bg-snow', 'bg-neon'];

function applyTheme(theme = 'day', menuBg = 'sunny_field') {
  document.body.classList.toggle('theme-night', theme === 'night');
  document.body.classList.toggle('theme-day', theme !== 'night');
  BG_CLASSES.forEach((c) => document.body.classList.remove(c));
  document.body.classList.add(`bg-${menuBg || 'sunny_field'}`);
}

function vibratePulse(ms, enabled = true) {
  if (!enabled) return;
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (_) {}
}

async function requestLandscapeFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    }
    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock('landscape').catch(() => {});
    }
  } catch (_) {}
}

function initViewport(getHudScale) {
  const overlay = document.getElementById('rotate-overlay');
  const sync = () => {
    const land = isLandscape();
    if (overlay) overlay.classList.toggle('hidden', land);
    applyHudScale(getHudScale());
  };

  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
  });

  const onFirstTouch = () => {
    requestLandscapeFullscreen();
    window.removeEventListener('pointerdown', onFirstTouch);
  };
  window.addEventListener('pointerdown', onFirstTouch, { passive: true });

  sync();
  return sync;
}

// ===== src/core/audio.js =====
// Lightweight procedural WebAudio synthesizer with 3D stereo panning, wall muffling, and randomized layering.

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuf = null;
    this.activeVoices = 0;
    this.maxVoices = 12;
    this.vols = { master: 0.85, music: 0.5, effects: 0.9, voice: 0.8, footsteps: 0.9 };
    this.bufferCache = new Map();
    this.ambSource = null;
    this.ambGain = null;
    this.loadingBuffers = new Set();
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.buildNoiseBuffer();
      }
    }
    return this.ctx;
  }

  buildNoiseBuffer() {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  async loadBuffer(url) {
    if (this.bufferCache.has(url)) return this.bufferCache.get(url);
    if (this.loadingBuffers.has(url)) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    this.loadingBuffers.add(url);
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      this.bufferCache.set(url, decoded);
      return decoded;
    } catch (_) {
      return null;
    } finally {
      this.loadingBuffers.delete(url);
    }
  }

  async startMapAmbience(mapId, enabled = true) {
    this.stopAmbience();
    if (!enabled || this.vols.music <= 0.01) return;
    const buf = await this.loadBuffer(`./assets/audio/amb_${mapId}.wav`);
    const ctx = this.ensureContext();
    if (!buf || !ctx) return;
    try {
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = ctx.createGain();
      g.gain.value = 0.22 * this.vols.master * this.vols.music;
      src.connect(g);
      g.connect(ctx.destination);
      src.start();
      this.ambSource = src;
      this.ambGain = g;
    } catch (_) {}
  }

  stopAmbience() {
    if (this.ambSource) {
      try { this.ambSource.stop(); } catch (_) {}
      this.ambSource = null;
    }
    this.ambGain = null;
  }

  preloadWeaponSfx(enabled = true) {
    if (!enabled) return;
    ['rifle','arenful','sniper','shotgun','smg','pistol','thunder','mg','melee_light','melee_heavy','glass','reload','kill','headshot'].forEach((k) => {
      this.loadBuffer(`./assets/audio/sfx_${k}.wav`);
    });
  }

  attachUnlock() {
    const unlock = () => {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  setVolumes(s) {
    if (!s) return;
    this.vols.master = s.volMaster ?? 0.85;
    this.vols.music = s.volMusic ?? 0.5;
    this.vols.effects = s.volEffects ?? 0.9;
    this.vols.voice = s.volVoice ?? 0.8;
    this.vols.footsteps = s.volFootsteps ?? 0.9;
    if (this.ambGain) this.ambGain.gain.value = 0.22 * this.vols.master * this.vols.music;
  }

  async runSelfTest() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      const b = ctx.createBuffer(1, 256, ctx.sampleRate || 44100);
      return b.length === 256;
    } catch (_) {
      return false;
    }
  }

  canSpawnVoice() {
    const ctx = this.ensureContext();
    return Boolean(ctx && ctx.state === 'running' && this.activeVoices < this.maxVoices);
  }

  connectChain(gainNode, pan = 0, muffled = false) {
    const ctx = this.ctx;
    let tail = gainNode;
    if (muffled) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      tail.connect(lp);
      tail = lp;
    }
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      tail.connect(panner);
      tail = panner;
    }
    tail.connect(ctx.destination);
  }

  playClick(pitch = 1.0) {
    if (!this.canSpawnVoice()) return;
    const v = 0.08 * this.vols.master * this.vols.effects;
    if (v <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const jit = 0.93 + Math.random() * 0.14;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 * pitch * jit, now);
    osc.frequency.exponentialRampToValueAtTime(220 * pitch * jit, now + 0.045);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playDryClick() {
    if (!this.canSpawnVoice()) return;
    const v = 0.14 * this.vols.master * this.vols.effects;
    if (v <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400 + Math.random() * 140, now);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playShot(weaponIdOrCat = 'rifle', dist = 0, pan = 0, muffled = false) {
    if (!this.canSpawnVoice() || !this.noiseBuf) return;
    const atten = dist <= 1 ? 1 : Math.max(0, Math.pow(Math.max(0, 1 - dist / 85), 1.28));
    const baseVol = 0.30 * this.vols.master * this.vols.effects * atten;
    if (baseVol <= 0.004) return;

    const PROFILES = {
      // Sidearms (pistols)
      sidearm:      { wav: 'pistol',      wavRate: 1.00, dur: 0.13, rate: 1.15, freq: 1150, q: 1.2,  oscType: 'triangle', fStart: 250, fEnd: 62, oscDur: 0.075, oscGain: 0.70, gain: 0.88 },
      pop:          { wav: 'pistol',      wavRate: 1.06, dur: 0.12, rate: 1.22, freq: 1280, q: 1.3,  oscType: 'triangle', fStart: 270, fEnd: 68, oscDur: 0.07,  oscGain: 0.65, gain: 0.86 },
      blink:        { wav: 'pistol',      wavRate: 1.28, dur: 0.10, rate: 1.48, freq: 1560, q: 1.5,  oscType: 'sine',     fStart: 320, fEnd: 88, oscDur: 0.06,  oscGain: 0.55, gain: 0.80 },
      hornet:       { wav: 'pistol',      wavRate: 1.18, dur: 0.11, rate: 1.36, freq: 1410, q: 1.4,  oscType: 'triangle', fStart: 292, fEnd: 74, oscDur: 0.065, oscGain: 0.60, gain: 0.84 },
      thunder:      { wav: 'thunder',     wavRate: 1.00, dur: 0.27, rate: 0.76, freq: 660,  q: 0.85, oscType: 'sawtooth', fStart: 198, fEnd: 40, oscDur: 0.16,  oscGain: 0.98, gain: 1.16, subBoom: true },
      // SMGs
      smg:          { wav: 'smg',         wavRate: 1.00, dur: 0.10, rate: 1.42, freq: 1480, q: 1.3,  oscType: 'triangle', fStart: 300, fEnd: 80, oscDur: 0.05,  oscGain: 0.55, gain: 0.78 },
      zip:          { wav: 'smg',         wavRate: 1.14, dur: 0.09, rate: 1.58, freq: 1650, q: 1.4,  oscType: 'triangle', fStart: 332, fEnd: 94, oscDur: 0.045, oscGain: 0.52, gain: 0.75 },
      buzz:         { wav: 'smg',         wavRate: 0.92, dur: 0.11, rate: 1.30, freq: 1310, q: 1.2,  oscType: 'sawtooth', fStart: 262, fEnd: 68, oscDur: 0.058, oscGain: 0.60, gain: 0.84 },
      // Shotguns
      shotgun:      { wav: 'shotgun',     wavRate: 1.00, dur: 0.29, rate: 0.70, freq: 480,  q: 0.7,  oscType: 'sine',     fStart: 155, fEnd: 34, oscDur: 0.17,  oscGain: 1.02, gain: 1.16, subBoom: true },
      boom:         { wav: 'shotgun',     wavRate: 0.92, dur: 0.32, rate: 0.64, freq: 430,  q: 0.62, oscType: 'sine',     fStart: 142, fEnd: 28, oscDur: 0.19,  oscGain: 1.08, gain: 1.22, subBoom: true },
      pump:         { wav: 'shotgun',     wavRate: 1.10, dur: 0.24, rate: 0.78, freq: 580,  q: 0.78, oscType: 'triangle', fStart: 178, fEnd: 38, oscDur: 0.14,  oscGain: 0.92, gain: 1.08 },
      // Rifles
      rifle:        { wav: 'rifle',       wavRate: 1.00, dur: 0.17, rate: 1.04, freq: 980,  q: 1.05, oscType: 'sawtooth', fStart: 225, fEnd: 46, oscDur: 0.10,  oscGain: 0.85, gain: 0.98 },
      arenful:      { wav: 'arenful',     wavRate: 1.00, dur: 0.19, rate: 1.01, freq: 930,  q: 1.15, oscType: 'sawtooth', fStart: 238, fEnd: 44, oscDur: 0.12,  oscGain: 0.98, gain: 1.14 },
      // Snipers: Falcon (crisp scout), Skyline (heavy tactical), Titan (massive Operator-like cannon)
      falcon:       { wav: 'sniper',      wavRate: 1.28, dur: 0.30, rate: 0.78, freq: 540,  q: 0.72, oscType: 'sawtooth', fStart: 182, fEnd: 34, oscDur: 0.18,  oscGain: 1.02, gain: 1.16, tail: 0.28 },
      sniper:       { wav: 'sniper',      wavRate: 1.00, dur: 0.44, rate: 0.58, freq: 350,  q: 0.58, oscType: 'sawtooth', fStart: 132, fEnd: 24, oscDur: 0.25,  oscGain: 1.18, gain: 1.28, subBoom: true, tail: 0.42 },
      skyline:      { wav: 'sniper',      wavRate: 0.94, dur: 0.48, rate: 0.52, freq: 300,  q: 0.54, oscType: 'sawtooth', fStart: 118, fEnd: 21, oscDur: 0.29,  oscGain: 1.26, gain: 1.36, subBoom: true, tail: 0.48 },
      titan:        { wav: 'sniper',      wavRate: 0.72, dur: 0.72, rate: 0.38, freq: 215,  q: 0.44, oscType: 'sawtooth', fStart: 98,  fEnd: 18, oscDur: 0.40,  oscGain: 1.45, gain: 1.62, subBoom: true, tail: 0.78, operatorCannon: true },
      // Machine guns
      mg:           { wav: 'mg',          wavRate: 1.00, dur: 0.17, rate: 0.88, freq: 720,  q: 0.85, oscType: 'square',   fStart: 175, fEnd: 44, oscDur: 0.095, oscGain: 0.78, gain: 0.98 },
      rumble:       { wav: 'mg',          wavRate: 1.06, dur: 0.165,rate: 0.93, freq: 780,  q: 0.90, oscType: 'square',   fStart: 184, fEnd: 48, oscDur: 0.09,  oscGain: 0.75, gain: 0.96 },
      tank:         { wav: 'mg',          wavRate: 0.86, dur: 0.20, rate: 0.79, freq: 610,  q: 0.76, oscType: 'sawtooth', fStart: 154, fEnd: 36, oscDur: 0.115, oscGain: 0.88, gain: 1.08, subBoom: true },
      // Melee / Knife light & heavy slash
      melee:        { wav: 'melee_light', wavRate: 1.00, isMelee: true, dur: 0.14, freq: 2400, fStart: 1450, fEnd: 520, gain: 0.76 },
      trusty_blade: { wav: 'melee_light', wavRate: 1.00, isMelee: true, dur: 0.14, freq: 2400, fStart: 1450, fEnd: 520, gain: 0.76 },
      knife_heavy:  { wav: 'melee_heavy', wavRate: 1.00, isMelee: true, dur: 0.24, freq: 1500, fStart: 920,  fEnd: 260, gain: 1.02 }
    };

    const p = PROFILES[weaponIdOrCat] || PROFILES.rifle;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.12;
    const vol = Math.min(p.operatorCannon ? 0.68 : 0.48, baseVol * (p.gain || 1));

    // Play cached 48 kHz CC0 WAV buffer when available, layered with dynamic synthesis below
    const wavBuf = p.wav ? this.bufferCache.get(`./assets/audio/sfx_${p.wav}.wav`) : null;
    if (wavBuf) {
      const ws = ctx.createBufferSource();
      ws.buffer = wavBuf;
      ws.playbackRate.value = (p.wavRate || 1.0) * jit;
      const wg = ctx.createGain();
      wg.gain.value = Math.min(0.85, vol * (p.operatorCannon ? 1.45 : 1.05));
      ws.connect(wg);
      this.connectChain(wg, pan, muffled);
      this.activeVoices++;
      ws.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      ws.start(now);
    }

    if (p.isMelee) {
      if (wavBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.playbackRate.value = (weaponIdOrCat === 'knife_heavy' ? 1.15 : 1.75) * jit;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = weaponIdOrCat === 'knife_heavy' ? 1.3 : 1.9;
      bp.frequency.setValueAtTime(p.freq * jit, now);
      bp.frequency.exponentialRampToValueAtTime(weaponIdOrCat === 'knife_heavy' ? 380 : 680, now + p.dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
      src.connect(bp); bp.connect(g);
      this.connectChain(g, pan, muffled);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = weaponIdOrCat === 'knife_heavy' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(p.fStart * jit, now);
      osc.frequency.exponentialRampToValueAtTime(p.fEnd, now + p.dur * 0.85);
      og.gain.setValueAtTime(vol * 0.34, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + p.dur * 0.9);
      osc.connect(og);
      this.connectChain(og, pan, muffled);

      this.activeVoices += 2;
      src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      src.start(now); src.stop(now + p.dur + 0.01);
      osc.start(now); osc.stop(now + p.dur);
      return;
    }

    // Gun noise burst layer (or extra crack/echo punch when layered over WAV)
    const synthScale = wavBuf ? (p.operatorCannon ? 0.85 : 0.42) : 1.0;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = p.rate * jit;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = p.q;
    bp.frequency.value = p.freq * jit;

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * synthScale, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + p.dur);

    src.connect(bp); bp.connect(g);
    this.connectChain(g, pan, muffled);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = p.oscType || 'sine';
    osc.frequency.setValueAtTime(p.fStart * jit, now);
    osc.frequency.exponentialRampToValueAtTime(p.fEnd, now + p.oscDur);
    og.gain.setValueAtTime(vol * p.oscGain * synthScale, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + p.oscDur + 0.005);
    osc.connect(og);
    this.connectChain(og, pan, muffled);

    this.activeVoices += 2;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now); src.stop(now + p.dur + 0.01);
    osc.start(now); osc.stop(now + p.oscDur + 0.015);

    // Extra deep chest-thump sub-bass & crack echo for Operator-style heavy snipers / shotguns
    if (p.subBoom) {
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(p.operatorCannon ? 92 : 76, now);
      sub.frequency.exponentialRampToValueAtTime(22, now + (p.operatorCannon ? 0.44 : 0.24));
      sg.gain.setValueAtTime(vol * (p.operatorCannon ? 0.92 : 0.50), now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + (p.operatorCannon ? 0.48 : 0.26));
      sub.connect(sg);
      this.connectChain(sg, pan, muffled);
      this.activeVoices++;
      sub.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      sub.start(now); sub.stop(now + (p.operatorCannon ? 0.5 : 0.28));
    }

    if (p.operatorCannon) {
      // Crisp supersonic crack transient + distant canyon echo tail
      const crack = ctx.createBufferSource();
      crack.buffer = this.noiseBuf;
      crack.playbackRate.value = 1.65 * jit;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(vol * 0.72, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      crack.connect(hp); hp.connect(cg);
      this.connectChain(cg, pan, muffled);

      const echo = ctx.createBufferSource();
      echo.buffer = this.noiseBuf;
      echo.playbackRate.value = 0.42;
      const elp = ctx.createBiquadFilter();
      elp.type = 'lowpass';
      elp.frequency.setValueAtTime(920, now + 0.10);
      elp.frequency.exponentialRampToValueAtTime(210, now + 0.85);
      const eg = ctx.createGain();
      eg.gain.setValueAtTime(0.001, now);
      eg.gain.linearRampToValueAtTime(vol * 0.42, now + 0.11);
      eg.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
      echo.connect(elp); elp.connect(eg);
      this.connectChain(eg, pan, muffled);

      this.activeVoices += 2;
      crack.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      echo.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      crack.start(now); crack.stop(now + 0.095);
      echo.start(now); echo.stop(now + 0.90);
    }
  }

  playEquip(weaponId = 'rifle') {
    if (!this.canSpawnVoice()) return;
    const v = 0.14 * this.vols.master * this.vols.effects;
    if (v <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const w = WEAPONS[weaponId];
    const cat = w ? w.category : 'rifle';

    const playTone = (type, f1, f2, t0, dur, gain) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now + t0);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + t0 + dur);
      g.gain.setValueAtTime(0.001, now + t0);
      g.gain.linearRampToValueAtTime(gain, now + t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + t0 + dur);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + t0); osc.stop(now + t0 + dur + 0.01);
    };

    if (cat === 'melee') {
      // Crisp metallic blade unsheathe "shing"
      playTone('triangle', 1650, 2900, 0, 0.11, v * 0.72);
      playTone('sine', 2400, 1480, 0.04, 0.14, v * 0.45);
    } else if (weaponId === 'titan') {
      // Heavy steel bolt thud + deep latch clack
      playTone('sawtooth', 160, 72, 0, 0.12, v * 1.15);
      playTone('triangle', 320, 520, 0.12, 0.09, v * 0.9);
      playTone('square', 460, 190, 0.24, 0.08, v * 0.85);
    } else if (weaponId === 'skyline' || weaponId === 'falcon') {
      const hi = weaponId === 'falcon' ? 1.25 : 0.95;
      playTone('triangle', 260 * hi, 480 * hi, 0, 0.08, v * 0.9);
      playTone('sawtooth', 540 * hi, 310 * hi, 0.10, 0.09, v * 0.7);
    } else if (cat === 'shotgun') {
      // Chunky pump slide clack
      playTone('sawtooth', 240, 140, 0, 0.075, v * 1.0);
      playTone('triangle', 420, 260, 0.09, 0.08, v * 0.95);
    } else if (cat === 'mg') {
      // Heavy belt rattle & bolt catch
      playTone('square', 220, 110, 0, 0.09, v * 0.85);
      playTone('sawtooth', 390, 220, 0.11, 0.09, v * 0.8);
    } else if (cat === 'sidearm') {
      // Quick light slide snap
      const pitch = weaponId === 'thunder' ? 0.72 : weaponId === 'blink' ? 1.25 : weaponId === 'hornet' ? 1.12 : 1.0;
      playTone('triangle', 760 * pitch, 1180 * pitch, 0, 0.055, v * 0.85);
      playTone('sine', 1240 * pitch, 640 * pitch, 0.05, 0.05, v * 0.55);
    } else if (cat === 'smg') {
      const pitch = weaponId === 'zip' ? 1.2 : 0.96;
      playTone('triangle', 680 * pitch, 980 * pitch, 0, 0.055, v * 0.85);
      playTone('square', 460 * pitch, 720 * pitch, 0.06, 0.05, v * 0.6);
    } else {
      // Rifle bolt snap & shoulder seat
      playTone('sawtooth', 340, 210, 0, 0.065, v * 0.8);
      playTone('triangle', 620, 960, 0.075, 0.07, v * 0.9);
    }
  }

  playSwitch(weaponId = null) {
    if (weaponId) return this.playEquip(weaponId);
    this.playEquip('sidearm');
  }

  playReload(weaponId = 'rifle') {
    if (!this.canSpawnVoice()) return;
    const v = 0.14 * this.vols.master * this.vols.effects;
    if (v <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const w = WEAPONS[weaponId];
    const cat = w ? w.category : 'rifle';

    const stage = (type, f1, f2, t0, dur, gain) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now + t0);
      if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, now + t0 + dur);
      g.gain.setValueAtTime(gain, now + t0);
      g.gain.exponentialRampToValueAtTime(0.001, now + t0 + dur);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + t0); osc.stop(now + t0 + dur + 0.01);
    };

    const rWav = this.bufferCache.get('./assets/audio/sfx_reload.wav');
    if (rWav) {
      const ws = ctx.createBufferSource();
      ws.buffer = rWav;
      ws.playbackRate.value = weaponId === 'titan' ? 0.68 : weaponId === 'skyline' ? 0.84 : weaponId === 'falcon' ? 1.12 : cat === 'sidearm' ? 1.24 : cat === 'smg' ? 1.18 : cat === 'mg' ? 0.78 : 1.0;
      const wg = ctx.createGain();
      wg.gain.value = v * 1.45;
      ws.connect(wg); wg.connect(ctx.destination);
      this.activeVoices++;
      ws.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      ws.start(now);
    }

    if (weaponId === 'titan') {
      stage('sawtooth', 165, 110, 0.0, 0.14, v * 1.25);
      stage('sawtooth', 390, 240, 1.15, 0.14, v * 1.3);
      stage('sawtooth', 520, 760, 2.15, 0.16, v * 1.35);
      stage('triangle', 680, 320, 2.45, 0.14, v * 1.15);
    } else if (weaponId === 'skyline') {
      stage('sawtooth', 220, 145, 0.0, 0.11, v * 1.05);
      stage('triangle', 480, 300, 0.92, 0.11, v * 1.18);
      stage('sawtooth', 720, 440, 1.88, 0.18, v * 1.25);
    } else if (weaponId === 'falcon') {
      stage('triangle', 340, 210, 0.0, 0.09, v * 0.95);
      stage('triangle', 680, 440, 0.72, 0.09, v * 1.1);
      stage('sine', 960, 560, 1.35, 0.12, v * 1.0);
    } else if (weaponId === 'arenful') {
      stage('sawtooth', 340, 230, 0.0, 0.09, v * 0.92);
      stage('triangle', 620, 480, 0.72, 0.10, v * 1.1);
      stage('sawtooth', 920, 560, 1.50, 0.18, v * 1.22);
    } else if (cat === 'shotgun') {
      stage('triangle', 260, 180, 0.0, 0.08, v * 1.0);
      stage('triangle', 310, 220, 0.45, 0.08, v * 0.95);
      stage('sawtooth', 420, 240, 1.45, 0.16, v * 1.2);
    } else if (cat === 'mg') {
      stage('square', 240, 150, 0.0, 0.14, v * 0.95);
      stage('square', 360, 210, 1.10, 0.14, v * 1.05);
      stage('sawtooth', 520, 290, 2.25, 0.20, v * 1.2);
    } else if (cat === 'smg') {
      const p = weaponId === 'zip' ? 1.15 : 0.95;
      stage('triangle', 460 * p, 300 * p, 0.0, 0.07, v * 0.9);
      stage('triangle', 840 * p, 520 * p, 0.72, 0.08, v * 1.05);
      stage('sawtooth', 1020 * p, 680 * p, 1.28, 0.10, v * 1.05);
    } else {
      // Sidearms
      const p = weaponId === 'thunder' ? 0.72 : weaponId === 'blink' ? 1.2 : 1.0;
      stage('triangle', 520 * p, 320 * p, 0.0, 0.06, v * 0.85);
      stage('triangle', 920 * p, 640 * p, 0.56, 0.07, v * 1.05);
      stage('square', 1120 * p, 720 * p, 0.95, 0.08, v * 0.9);
    }
  }

  playBoltCycle(weaponId = 'skyline') {
    if (!this.canSpawnVoice()) return;
    const v = 0.13 * this.vols.master * this.vols.effects;
    if (v <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const mult = weaponId === 'titan' ? 0.68 : weaponId === 'falcon' ? 1.28 : 1.0;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = weaponId === 'titan' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(620 * mult, now);
    osc.frequency.setValueAtTime(840 * mult, now + 0.08);
    osc.frequency.setValueAtTime(510 * mult, now + 0.17);
    g.gain.setValueAtTime(v * (weaponId === 'titan' ? 1.35 : 1.0), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (weaponId === 'titan' ? 0.28 : 0.18));
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + (weaponId === 'titan' ? 0.29 : 0.19));
  }

  playWallImpact(weaponId = 'rifle', dist = 0, pan = 0) {
    if (!this.canSpawnVoice() || !this.noiseBuf) return;
    const atten = dist <= 1 ? 1 : Math.max(0, Math.pow(Math.max(0, 1 - dist / 65), 1.3));
    const v = 0.16 * this.vols.master * this.vols.effects * atten;
    if (v <= 0.003) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const w = WEAPONS[weaponId];
    const cat = w ? w.category : 'rifle';
    const isHeavySniper = weaponId === 'titan' || weaponId === 'skyline';

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = isHeavySniper ? 0.52 : cat === 'shotgun' ? 0.68 : cat === 'sniper' ? 0.72 : cat === 'mg' ? 0.85 : cat === 'rifle' ? 1.02 : cat === 'smg' ? 1.35 : 1.25;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isHeavySniper ? 420 : cat === 'shotgun' ? 580 : cat === 'mg' ? 760 : cat === 'rifle' ? 1150 : cat === 'smg' ? 1680 : 1480;
    bp.Q.value = isHeavySniper ? 0.9 : 1.5;
    const g = ctx.createGain();
    const dur = isHeavySniper ? 0.20 : cat === 'shotgun' ? 0.15 : cat === 'mg' ? 0.11 : 0.085;
    g.gain.setValueAtTime(v * (isHeavySniper ? 1.45 : weaponId === 'thunder' ? 1.2 : 1.0), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp); bp.connect(g);
    this.connectChain(g, pan, false);

    // Concrete chip / ricochet ping
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = isHeavySniper ? 'sawtooth' : 'triangle';
    const pf = isHeavySniper ? 195 : cat === 'rifle' ? 420 : cat === 'sidearm' ? 680 : 540;
    osc.frequency.setValueAtTime(pf * (0.9 + Math.random() * 0.2), now);
    osc.frequency.exponentialRampToValueAtTime(pf * 0.36, now + 0.065);
    og.gain.setValueAtTime(v * (isHeavySniper ? 0.9 : 0.45), now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(og);
    this.connectChain(og, pan, false);

    this.activeVoices += 2;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now); src.stop(now + dur + 0.01);
    osc.start(now); osc.stop(now + 0.075);
  }

  playKnifeWallHit(heavy = false) {
    if (!this.canSpawnVoice() || !this.noiseBuf) return;
    const v = (heavy ? 0.24 : 0.18) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.12;
    // Metallic blade clang + wall chip
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime((heavy ? 1850 : 2280) * jit, now);
    osc1.frequency.exponentialRampToValueAtTime((heavy ? 640 : 920) * jit, now + (heavy ? 0.18 : 0.12));
    g1.gain.setValueAtTime(v, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.20 : 0.14));
    osc1.connect(g1); g1.connect(ctx.destination);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = (heavy ? 0.95 : 1.35) * jit;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = heavy ? 1200 : 1850; bp.Q.value = 2.2;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(v * 0.85, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp); bp.connect(g2); g2.connect(ctx.destination);

    this.activeVoices += 2;
    osc1.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc1.start(now); osc1.stop(now + 0.21);
    src.start(now); src.stop(now + 0.10);
  }

  playWeaponKill(weaponId = 'rifle', isHeadshot = false) {
    if (!this.canSpawnVoice()) return;
    const v = 0.19 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (weaponId === 'arenful') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isHeadshot ? 660 : 540, now);
      osc.frequency.setValueAtTime(isHeadshot ? 990 : 810, now + 0.07);
      g.gain.setValueAtTime(v * 1.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now); osc.stop(now + 0.25);
      return;
    }
    if (weaponId === 'skyline' || weaponId === 'titan' || weaponId === 'falcon') {
      osc.type = 'sawtooth';
      const base = weaponId === 'titan' ? 210 : weaponId === 'falcon' ? 370 : 290;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.16);
      g.gain.setValueAtTime(v * (weaponId === 'titan' ? 1.25 : 1.08), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now); osc.stop(now + 0.25);
    }
  }

  playHit(headshot = false, wallbang = false) {
    if (!this.canSpawnVoice()) return;
    const v = (headshot ? 0.28 : 0.19) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = headshot ? 'sine' : 'triangle';
    const base = headshot ? 1480 : wallbang ? 380 : 880;
    osc.frequency.setValueAtTime(base * (0.96 + Math.random() * 0.08), now);
    if (headshot) osc.frequency.exponentialRampToValueAtTime(2150, now + 0.085);
    else osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.05);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (headshot ? 0.15 : 0.065));
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playShellCasing(weaponId = 'rifle') {
    if (!this.canSpawnVoice()) return;
    const v = 0.065 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const heavy = weaponId === 'titan' || weaponId === 'skyline' || weaponId === 'thunder' || weaponId === 'rumble' || weaponId === 'tank';
    const f1 = (heavy ? 2450 : 3400) * (0.92 + Math.random() * 0.16);
    const f2 = f1 * 1.18;
    [0, 0.065].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? f1 : f2, now + offset);
      g.gain.setValueAtTime(v * (idx === 0 ? 1.0 : 0.52), now + offset);
      g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.036);
      osc.connect(g);
      this.connectChain(g, 0.35, false);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + offset);
      osc.stop(now + offset + 0.04);
    });
  }

  playTagChime(tagIndex = 0, style = 'crisp') {
    if (!this.canSpawnVoice()) return;
    const v = 0.18 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const baseMap = { crisp: 720, chime: 880, synth: 540, heavy: 320, bell: 1040 };
    const freq = (baseMap[style] || 720) + tagIndex * 110;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = style === 'heavy' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.12);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playFootstep(dist = 0, pan = 0, muffled = false, volMult = 1.0) {
    if (!this.canSpawnVoice() || !this.noiseBuf) return;
    const norm = Math.max(0, 1 - dist / 28);
    const atten = dist <= 1.2 ? 1 : Math.pow(norm, 1.45);
    const v = 0.16 * this.vols.master * this.vols.footsteps * atten * volMult;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const jit = 0.9 + Math.random() * 0.2;

    // Crisp stone scuff + boot heel thud (wall-muffled lowpass when behind cover)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = (muffled ? 1.1 : 1.45) * jit;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = muffled ? 0.9 : 1.2;
    bp.frequency.value = (muffled ? 760 : 1380) * jit;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(v * 0.58, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
    src.connect(bp);
    bp.connect(ng);
    this.connectChain(ng, pan, muffled);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(148 * jit, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.058);
    g.gain.setValueAtTime(v * 0.9, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
    osc.connect(g);
    this.connectChain(g, pan, muffled);

    this.activeVoices += 2;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now);
    src.stop(now + 0.062);
    osc.start(now);
    osc.stop(now + 0.066);
  }

  playQuickChatTone(lineIdx = 0) {
    if (!this.canSpawnVoice()) return;
    const v = 0.09 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    // Short distinct non-voice tactical chime motifs per Quick Chat line
    const motifs = [
      [440, 392],          // Nice try
      [523, 659, 784],     // Nice one
      [587, 740, 880],     // Easy
      [523, 523],          // Okay
      [494, 659],          // Yes
      [330, 262],          // No
      [659, 880, 988]      // Oh my god
    ];
    const notes = motifs[Math.abs(lineIdx) % motifs.length];
    const ctx = this.ctx;
    const now = ctx.currentTime;
    for (let i = 0; i < notes.length; i++) {
      const t0 = now + i * 0.072;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(notes[i], t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
      osc.connect(g);
      g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(t0);
      osc.stop(t0 + 0.115);
    }
  }

  playJump(dist = 0, pan = 0, muffled = false) {
    if (!this.canSpawnVoice() || !this.noiseBuf) return;
    const atten = dist <= 1 ? 1 : Math.max(0, 1 - dist / 24);
    const v = 0.11 * this.vols.master * this.vols.footsteps * atten;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = 1.25;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.5;
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(1600, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(g);
    this.connectChain(g, pan, muffled);
    this.activeVoices++;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now);
    src.stop(now + 0.095);
  }

  playLand(dist = 0, pan = 0, muffled = false) {
    this.playFootstep(dist, pan, muffled);
    if (!this.canSpawnVoice()) return;
    const atten = dist <= 1 ? 1 : Math.max(0, 1 - dist / 26);
    const v = 0.14 * this.vols.master * this.vols.footsteps * atten;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, now + 0.03);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.12);
    g.gain.setValueAtTime(0.001, now);
    g.gain.setValueAtTime(v, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    this.connectChain(g, pan, muffled);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.135);
  }

  playGlassBreak(dist = 0, pan = 0, muffled = false) {
    if (!this.canSpawnVoice()) return;
    const atten = dist <= 2 ? 1 : Math.max(0, 1 - dist / 38);
    const v = 0.35 * this.vols.master * this.vols.effects * atten;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.ensureNoiseBuffer();
    const bp = ctx.createBiquadFilter();
    bp.type = 'highpass';
    bp.frequency.setValueAtTime(3200, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(bp);
    bp.connect(g);
    this.connectChain(g, pan, muffled);
    this.activeVoices++;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now);
    src.stop(now + 0.13);

    [1800, 2600, 4100].forEach((freq, idx) => {
      if (!this.canSpawnVoice()) return;
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      const t0 = now + idx * 0.01;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t0 + 0.10);
      og.gain.setValueAtTime(v * 0.4, t0);
      og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.10);
      osc.connect(og);
      this.connectChain(og, pan, muffled);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(t0);
      osc.stop(t0 + 0.10);
    });
  }
}

const audio = new AudioEngine();

// ===== src/core/physics.js =====
// Capsule movement with axis sliding, 0.35m auto-step, ramps, bounds clamp, and hitscan/wall-penetration raycasts.

const PLAYER_RADIUS = 0.35;
const STAND_HEIGHT = 1.8;
const CROUCH_HEIGHT = 1.2;
const AUTO_STEP_MAX = 0.35;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function resolveFloorAndRamps(world, x, z, footY) {
  let floorY = 0;
  for (let i = 0; i < world.floors.length; i++) {
    const f = world.floors[i];
    if (x >= f.minX - PLAYER_RADIUS && x <= f.maxX + PLAYER_RADIUS &&
        z >= f.minZ - PLAYER_RADIUS && z <= f.maxZ + PLAYER_RADIUS) {
      let top = f.topY;
      if (f.rampAxis === 'x') {
        const t = clamp((x - f.minX) / Math.max(0.01, f.maxX - f.minX), 0, 1);
        top = f.y0 + (f.y1 - f.y0) * t;
      } else if (f.rampAxis === 'z') {
        const t = clamp((z - f.minZ) / Math.max(0.01, f.maxZ - f.minZ), 0, 1);
        top = f.y0 + (f.y1 - f.y0) * t;
      }
      if (top <= footY + AUTO_STEP_MAX + 0.2 && top > floorY) {
        floorY = top;
      }
    }
  }
  return floorY;
}

function overlapsBox(x, y, z, h, b) {
  if (b.broken) return false;
  if (y + h <= b.minY || y >= b.maxY) return false;
  if (x + PLAYER_RADIUS <= b.minX || x - PLAYER_RADIUS >= b.maxX) return false;
  if (z + PLAYER_RADIUS <= b.minZ || z - PLAYER_RADIUS >= b.maxZ) return false;
  return true;
}

function movePlayerCapsule(player, dx, dz, dt, world, gravity = 20) {
  if (!Number.isFinite(player.x) || !Number.isFinite(player.y) || !Number.isFinite(player.z)) {
    const sp = world.safeFallback || { x: 0, y: 0.1, z: 0 };
    player.x = sp.x; player.y = sp.y; player.z = sp.z; player.vy = 0;
    return;
  }

  const h = player.crouched ? CROUCH_HEIGHT : STAND_HEIGHT;
  const boxes = world.boxes;
  const bnd = world.bounds;

  // Move X
  player.x += dx;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.broken) continue;
    if (overlapsBox(player.x, player.y, player.z, h, b)) {
      const stepNeeded = b.maxY - player.y;
      if (stepNeeded > 0 && stepNeeded <= AUTO_STEP_MAX && !hasHeadBlock(player.x, b.maxY, player.z, h, boxes)) {
        player.y = b.maxY;
      } else {
        if (dx > 0) player.x = b.minX - PLAYER_RADIUS - 0.001;
        else if (dx < 0) player.x = b.maxX + PLAYER_RADIUS + 0.001;
      }
    }
  }
  player.x = clamp(player.x, bnd.minX + PLAYER_RADIUS, bnd.maxX - PLAYER_RADIUS);

  // Move Z
  player.z += dz;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.broken) continue;
    if (overlapsBox(player.x, player.y, player.z, h, b)) {
      const stepNeeded = b.maxY - player.y;
      if (stepNeeded > 0 && stepNeeded <= AUTO_STEP_MAX && !hasHeadBlock(player.x, b.maxY, player.z, h, boxes)) {
        player.y = b.maxY;
      } else {
        if (dz > 0) player.z = b.minZ - PLAYER_RADIUS - 0.001;
        else if (dz < 0) player.z = b.maxZ + PLAYER_RADIUS + 0.001;
      }
    }
  }
  player.z = clamp(player.z, bnd.minZ + PLAYER_RADIUS, bnd.maxZ - PLAYER_RADIUS);

  // Vertical
  player.vy -= gravity * dt;
  player.y += player.vy * dt;

  const floorY = resolveFloorAndRamps(world, player.x, player.z, player.y);
  let supportY = floorY;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.broken) continue;
    if (player.x + PLAYER_RADIUS > b.minX && player.x - PLAYER_RADIUS < b.maxX &&
        player.z + PLAYER_RADIUS > b.minZ && player.z - PLAYER_RADIUS < b.maxZ) {
      if (player.vy <= 0 && player.y <= b.maxY + 0.05 && player.y >= b.maxY - 0.45 && b.maxY > supportY) {
        supportY = b.maxY;
      } else if (player.vy > 0 && player.y + h > b.minY && player.y < b.minY) {
        player.y = b.minY - h - 0.001;
        player.vy = 0;
      }
    }
  }

  if (player.y <= supportY) {
    player.y = supportY;
    player.vy = 0;
    player.grounded = true;
  } else {
    player.grounded = false;
  }

  player.x = clamp(player.x, bnd.minX + PLAYER_RADIUS, bnd.maxX - PLAYER_RADIUS);
  player.z = clamp(player.z, bnd.minZ + PLAYER_RADIUS, bnd.maxZ - PLAYER_RADIUS);
  if (player.y < -2) {
    const sp = world.safeFallback || { x: 0, y: 0.1, z: 0 };
    player.x = sp.x; player.y = sp.y; player.z = sp.z; player.vy = 0;
  }
}

function hasHeadBlock(x, y, z, h, boxes) {
  for (let i = 0; i < boxes.length; i++) {
    if (overlapsBox(x, y + 0.02, z, h, boxes[i])) return true;
  }
  return false;
}

function rayIntersectAABB(ox, oy, oz, dx, dy, dz, b, maxDist = 200) {
  if (b.broken) return -1;
  let tmin = 0;
  let tmax = maxDist;
  const axes = [
    [ox, dx, b.minX, b.maxX],
    [oy, dy, b.minY, b.maxY],
    [oz, dz, b.minZ, b.maxZ]
  ];
  for (let a = 0; a < 3; a++) {
    const [o, d, minV, maxV] = axes[a];
    if (Math.abs(d) < 1e-7) {
      if (o < minV || o > maxV) return -1;
    } else {
      let t1 = (minV - o) / d;
      let t2 = (maxV - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }
  }
  return tmin >= 0 && tmin <= maxDist ? tmin : -1;
}

function raycastWorld(ox, oy, oz, dx, dy, dz, world, maxDist = 180) {
  let bestThick = maxDist;
  let bestThickBox = null;
  let firstWall = null;
  let passedThin = false;
  const glassHits = [];

  // Find nearest thick wall (blocks bullets), thin wall / opaque wallbang glass (allows penetration), and breakable glass panels
  const boxes = world.boxes;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.broken) continue;
    const t = rayIntersectAABB(ox, oy, oz, dx, dy, dz, b, maxDist);
    if (t > 0.01) {
      if (b.glass) {
        glassHits.push({ dist: t, box: b });
      } else if (b.thin) {
        if (!firstWall || t < firstWall.dist) {
          firstWall = { dist: t, box: b, thin: true, penMult: b.penMult };
        }
        passedThin = true;
      } else if (t < bestThick) {
        bestThick = t;
        bestThickBox = b;
      }
    }
  }

  const hitGlassBoxes = glassHits
    .filter((g) => g.dist < bestThick)
    .sort((a, b) => a.dist - b.dist)
    .map((g) => g.box);

  const validThin = Boolean(passedThin && firstWall && firstWall.dist < bestThick);
  const hitWallBox = validThin ? firstWall.box : (bestThick < maxDist ? bestThickBox : null);
  return {
    maxDist: bestThick,
    hitWallDist: validThin ? firstWall.dist : (bestThick < maxDist ? bestThick : -1),
    hitWallBox,
    hitBuyBarrier: Boolean(hitWallBox && hitWallBox.buyBarrier),
    passedThin: validThin,
    penMult: validThin && typeof firstWall.penMult === 'number' ? firstWall.penMult : undefined,
    hitGlassBoxes
  };
}

function hasLineOfSight(ax, ay, az, bx, by, bz, world) {
  const vx = bx - ax;
  const vy = by - ay;
  const vz = bz - az;
  const dist = Math.hypot(vx, vy, vz);
  if (dist < 0.05) return true;
  const dx = vx / dist;
  const dy = vy / dist;
  const dz = vz / dist;
  for (let i = 0; i < world.boxes.length; i++) {
    const b = world.boxes[i];
    if (b.broken || b.glass) continue; // Glass is see-through until broken
    const t = rayIntersectAABB(ax, ay, az, dx, dy, dz, b, dist - 0.15);
    if (t > 0.05) return false;
  }
  return true;
}

function raycastActorHit(ox, oy, oz, dx, dy, dz, actor, maxDist, headScale = 1.32) {
  if (!actor.alive) return null;
  const h = actor.crouched ? CROUCH_HEIGHT : STAND_HEIGHT;
  const headR = 0.25 * headScale;
  const headY = actor.y + h - 0.16;

  // Generous sphere test for head hitbox
  const hx = actor.x - ox;
  const hy = headY - oy;
  const hz = actor.z - oz;
  const proj = hx * dx + hy * dy + hz * dz;
  if (proj > 0 && proj < maxDist) {
    const cx = ox + dx * proj - actor.x;
    const cy = oy + dy * proj - headY;
    const cz = oz + dz * proj - actor.z;
    if (cx * cx + cy * cy + cz * cz <= headR * headR) {
      return { dist: proj, zone: 'head', actor };
    }
  }

  // Generous cylinder/AABB test for torso & legs
  const bodyBox = {
    minX: actor.x - 0.42, maxX: actor.x + 0.42,
    minY: actor.y,        maxY: actor.y + h - 0.22,
    minZ: actor.z - 0.42, maxZ: actor.z + 0.42
  };
  const bt = rayIntersectAABB(ox, oy, oz, dx, dy, dz, bodyBox, maxDist);
  if (bt > 0) {
    const hitY = oy + dy * bt - actor.y;
    const zone = hitY < h * 0.42 ? 'leg' : 'body';
    return { dist: bt, zone, actor };
  }
  return null;
}

// ===== src/core/perf.js =====
// Graphics presets (Low / Medium / High / Ultra / Custom), >=1500px sharp scaling up to 2K,
// adaptive dynamic resolution, and timestamp-based FPS limiter helper.

function getEffectiveGfxConfig(settings) {
  const st = settings || {};
  const q = st.graphicsQuality || 'high';
  if (q === 'custom' && st.customGfx && typeof st.customGfx === 'object') {
    const c = st.customGfx;
    return {
      id: 'custom',
      renderScale: Math.max(0.5, Math.min(2.0, Number(c.renderScale) || 1.0)),
      minLongEdge: 0,
      maxLongEdge: 2560,
      textureQuality: ['low', 'medium', 'high', 'ultra'].includes(c.textureQuality) ? c.textureQuality : 'high',
      shadows: ['off', 'blob', 'soft'].includes(c.shadows) ? c.shadows : 'blob',
      antialias: c.antialias !== false,
      viewDistance: Math.max(80, Math.min(260, Number(c.viewDistance) || 220)),
      particles: ['off', 'low', 'medium', 'high'].includes(c.particles) ? c.particles : 'high',
      effects: ['low', 'medium', 'high'].includes(c.effects) ? c.effects : 'high',
      weaponModelQuality: ['low', 'medium', 'high'].includes(c.weaponModelQuality) ? c.weaponModelQuality : 'high'
    };
  }
  return GRAPHICS_PRESETS[q] || GRAPHICS_PRESETS.high;
}

class PerfMonitor {
  constructor(renderer, settings, hostEl = null) {
    this.renderer = renderer;
    this.settings = settings;
    this.hostEl = hostEl;
    this.adaptiveFactor = 1.0;
    this.frames = 0;
    this.accumTime = 0;
    this.fps = settings.fpsTarget || 60;
    this.slowStreak = 0;
    this.fastStreak = 0;
    this.bufW = 1500;
    this.bufH = 844;
    this.applyScale();
  }

  getEffectiveGfx() {
    return getEffectiveGfxConfig(this.settings);
  }

  getTargetFrameMs() {
    const target = Number(this.settings.fpsTarget);
    if (!target || target <= 0) return 0; // Unlimited
    return 1000 / Math.max(30, target);
  }

  computeBufferSize() {
    const cssW = Math.max(320, (this.hostEl && this.hostEl.clientWidth) || window.innerWidth || 1280);
    const cssH = Math.max(200, (this.hostEl && this.hostEl.clientHeight) || window.innerHeight || 720);
    const isLandscape = cssW >= cssH;
    const longCss = Math.max(cssW, cssH);
    const shortCss = Math.min(cssW, cssH);
    const nativeDpr = Math.max(1, Number(window.devicePixelRatio) || 1);
    const gfx = this.getEffectiveGfx();
    const adapt = this.settings.adaptiveQuality ? this.adaptiveFactor : 1.0;

    let targetLong;
    if (gfx.id === 'custom') {
      targetLong = Math.round(longCss * nativeDpr * gfx.renderScale * adapt);
      targetLong = Math.max(640, Math.min(2560, targetLong));
    } else {
      const scaledNative = Math.round(longCss * nativeDpr * gfx.renderScale * adapt);
      const minLong = this.settings.adaptiveQuality ? Math.min(gfx.minLongEdge, Math.round(gfx.minLongEdge * adapt)) : gfx.minLongEdge;
      targetLong = Math.max(minLong, Math.min(gfx.maxLongEdge, scaledNative));
    }

    const ratio = targetLong / longCss;
    let bufW = Math.max(480, Math.round((isLandscape ? longCss : shortCss) * ratio));
    let bufH = Math.max(270, Math.round((isLandscape ? shortCss : longCss) * ratio));

    // Clamp to 2K (2560x1440) ceiling preserving aspect ratio
    const maxW = isLandscape ? 2560 : 1440;
    const maxH = isLandscape ? 1440 : 2560;
    if (bufW > maxW || bufH > maxH) {
      const clampScale = Math.min(maxW / bufW, maxH / bufH);
      bufW = Math.round(bufW * clampScale);
      bufH = Math.round(bufH * clampScale);
    }
    return { bufW, bufH, cssW, cssH, scale: targetLong / (longCss * nativeDpr) };
  }

  applyScale() {
    if (!this.renderer) return;
    const { bufW, bufH } = this.computeBufferSize();
    this.bufW = bufW;
    this.bufH = bufH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(bufW, bufH, false);
    if (this.renderer.domElement) {
      this.renderer.domElement.classList.toggle('gfx-sharpen', Boolean(this.settings.sharpen));
    }
  }

  sample(dt) {
    this.frames++;
    this.accumTime += dt;
    if (this.accumTime < 0.75) return false;

    this.fps = Math.round(this.frames / this.accumTime);
    this.frames = 0;
    this.accumTime = 0;

    if (this.settings.adaptiveQuality) {
      const rawTarget = Number(this.settings.fpsTarget);
      const target = rawTarget > 0 ? Math.min(detectedDisplayMaxHz || 60, rawTarget) : (detectedDisplayMaxHz || 60);
      if (this.fps < target * 0.85) {
        this.slowStreak++;
        this.fastStreak = 0;
        if (this.slowStreak >= 2 && this.adaptiveFactor > 0.55) {
          this.adaptiveFactor = Math.max(0.55, Number((this.adaptiveFactor - 0.08).toFixed(2)));
          this.applyScale();
        }
      } else if (this.fps >= target * 0.96 && this.adaptiveFactor < 1.0) {
        this.fastStreak++;
        this.slowStreak = 0;
        if (this.fastStreak >= 3) {
          this.adaptiveFactor = Math.min(1.0, Number((this.adaptiveFactor + 0.05).toFixed(2)));
          this.applyScale();
        }
      } else {
        this.slowStreak = 0;
        this.fastStreak = 0;
      }
    } else if (this.adaptiveFactor !== 1.0) {
      this.adaptiveFactor = 1.0;
      this.applyScale();
    }
    return true;
  }

  getMaxParticles() {
    const p = this.getEffectiveGfx().particles;
    if (this.settings.reducedEffects) return Math.min(12, p === 'off' ? 0 : 12);
    if (p === 'off') return 0;
    if (p === 'low') return 14;
    if (p === 'medium') return 26;
    return 40;
  }

  getEffectsLevel() {
    if (this.settings.reducedEffects) return 'low';
    return this.getEffectiveGfx().effects;
  }
}

// ===== src/core/hdPack.js =====
// Real HD Asset Pack stored in Cache Storage ('arena-strike-hd-v2').
// Lazy-loads per-map seamless 2048x2048 PNG textures & 48kHz stereo WAV audio on demand.
// Weak devices stay on the lightweight built-in Low pack with zero extra downloads.

const HD_CACHE_NAME = 'arena-strike-hd-v2';

const HDPackManager = {
  manifest: null,
  imageCache: new Map(),

  isLowMemoryDevice() {
    const mem = Number(navigator.deviceMemory);
    return Number.isFinite(mem) && mem > 0 && mem <= 3;
  },

  async loadManifest() {
    if (this.manifest) return this.manifest;
    try {
      const res = await fetch('./assets/manifest.json');
      if (!res.ok) return null;
      this.manifest = await res.json();
      return this.manifest;
    } catch (_) {
      return null;
    }
  },

  getAllPackFiles(manifest) {
    if (!manifest) return [];
    return [...(manifest.textures || []), ...(manifest.audio || [])];
  },

  async getStats() {
    try {
      if (!('caches' in window)) return { installed: false, bytes: 0, count: 0, totalMB: 189 };
      const manifest = await this.loadManifest();
      const files = this.getAllPackFiles(manifest);
      const cache = await caches.open(HD_CACHE_NAME);
      const keys = await cache.keys();
      if (keys.length === 0) return { installed: false, bytes: 0, count: 0, totalMB: manifest?.totalMB || 189 };
      let bytes = 0;
      for (let i = 0; i < keys.length; i++) {
        const res = await cache.match(keys[i]);
        if (res) {
          const cl = res.headers.get('content-length');
          if (cl) bytes += Number(cl) || 0;
          else bytes += (await res.clone().arrayBuffer()).byteLength;
        }
      }
      return { installed: files.length > 0 && keys.length >= files.length, bytes, count: keys.length, totalMB: manifest?.totalMB || 189 };
    } catch (_) {
      return { installed: false, bytes: 0, count: 0, totalMB: 189 };
    }
  },

  async download(onProgress) {
    if (!('caches' in window)) throw new Error('Cache API unavailable');
    const manifest = await this.loadManifest();
    const files = this.getAllPackFiles(manifest);
    if (files.length === 0) throw new Error('Asset manifest unavailable');
    const cache = await caches.open(HD_CACHE_NAME);
    let totalBytes = 0;
    for (let i = 0; i < files.length; i++) {
      const url = files[i];
      let res = await cache.match(url);
      if (!res) {
        const fetched = await fetch(url);
        if (!fetched.ok) continue;
        await cache.put(url, fetched.clone());
        res = fetched;
      }
      const cl = res.headers.get('content-length');
      totalBytes += cl ? (Number(cl) || 0) : ((manifest.sizes && manifest.sizes[url]) || 0);
      if (onProgress) onProgress(Math.round(((i + 1) / files.length) * 100), totalBytes);
    }
    return { bytes: totalBytes, count: files.length };
  },

  async deletePack() {
    this.imageCache.clear();
    mapTexCache.clear();
    if ('caches' in window) {
      try { await caches.delete(HD_CACHE_NAME); } catch (_) {}
    }
  },

  async applyRealTextureToMaterial(THREE, url, material, repeatX = 1, repeatY = 1, aniso = 8) {
    if (!THREE || !material || !url) return;
    try {
      let tex = this.imageCache.get(url);
      if (!tex) {
        const res = await fetch(url);
        if (!res.ok) return;
        const blob = await res.blob();
        const bmp = typeof createImageBitmap === 'function' ? await createImageBitmap(blob) : null;
        if (!bmp) return;
        tex = new THREE.CanvasTexture(bmp);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        this.imageCache.set(url, tex);
      }
      tex.repeat.set(repeatX, repeatY);
      tex.anisotropy = aniso;
      tex.needsUpdate = true;
      material.map = tex;
      material.color.set('#ffffff');
      material.needsUpdate = true;
    } catch (_) {}
  },

  async warmMemoryIfEnabled(enabled) {
    if (!enabled) return false;
    await this.loadManifest();
    return true;
  }
};

// ===== src/render/weaponModels.js =====
// Procedural matte-black stylized low-poly weapon models, skin textures (256px), and accessories.

const texCache = new Map();

function resolveSkinColors(cfg) {
  if (!cfg || !cfg.useCustom) {
    const p = SKIN_PRESETS.find((s) => s.id === (cfg?.skinId || 'default_black')) || SKIN_PRESETS[0];
    return { base: p.base, accent: p.accent, pattern: p.pattern, finish: p.finish, effect: p.effect };
  }
  return {
    base: cfg.customBase || '#111114',
    accent: cfg.customAccent || '#f59e0b',
    pattern: cfg.pattern || 'solid',
    finish: cfg.finish || 'matte',
    effect: 'none'
  };
}

function getSkinTexture(THREE, skin) {
  if (!skin || skin.pattern === 'solid') return null;
  const key = `${skin.base}_${skin.accent}_${skin.pattern}`;
  if (texCache.has(key)) return texCache.get(key);

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = skin.base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = skin.accent;
  ctx.strokeStyle = skin.accent;

  if (skin.pattern === 'stripes' || skin.pattern === 'waves') {
    for (let i = -128; i < 256; i += 22) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 10, 0);
      ctx.lineTo(i + 74, 128);
      ctx.lineTo(i + 64, 128);
      ctx.closePath();
      ctx.fill();
    }
  } else if (skin.pattern === 'grid') {
    ctx.lineWidth = 2;
    for (let i = 0; i <= 128; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
    }
  } else if (skin.pattern === 'cracks' || skin.pattern === 'glitch') {
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 23) % 128, 0);
      ctx.lineTo(((i * 41) + 20) % 128, 64);
      ctx.lineTo(((i * 17) + 40) % 128, 128);
      ctx.stroke();
    }
  } else if (skin.pattern === 'pixel' || skin.pattern === 'camo') {
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        if (((x * 3 + y * 5) % 32) === 0) ctx.fillRect(x, y, 16, 16);
      }
    }
  } else {
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc((i * 37) % 120 + 4, (i * 53) % 120 + 4, 3 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  texCache.set(key, tex);
  return tex;
}

function buildWeaponMesh(THREE, weapon, skinCfg = null, quality = 'high') {
  const root = new THREE.Group();
  const isLow = quality === 'low';
  const skin = resolveSkinColors(skinCfg);
  const tex = isLow ? null : getSkinTexture(THREE, skin);

  const isMetal = skin.finish === 'metallic';
  const isGloss = skin.finish === 'glossy';
  const matPrimary = isLow
    ? new THREE.MeshLambertMaterial({ color: skin.base })
    : new THREE.MeshStandardMaterial({
      color: tex ? '#ffffff' : skin.base,
      map: tex,
      roughness: quality === 'high' ? (isGloss ? 0.18 : isMetal ? 0.28 : 0.78) : (isGloss ? 0.25 : isMetal ? 0.35 : 0.82),
      metalness: quality === 'high' ? (isMetal ? 0.82 : 0.22) : (isMetal ? 0.72 : 0.18)
    });
  const matDark = isLow
    ? new THREE.MeshLambertMaterial({ color: '#1b1b20' })
    : new THREE.MeshStandardMaterial({ color: '#1b1b20', roughness: 0.75, metalness: 0.28 });
  const matEdge = isLow
    ? new THREE.MeshLambertMaterial({ color: skin.accent || '#52525b' })
    : new THREE.MeshStandardMaterial({ color: skin.accent || '#52525b', roughness: 0.45, metalness: 0.4 });
  const matGlow = new THREE.MeshBasicMaterial({ color: skin.effect === 'lava' ? '#fb923c' : '#38bdf8' });

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, name = '') => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    if (name) m.name = name;
    root.add(m);
    return m;
  };

  const sil = weapon.silhouette || 'rifle_arenful';

  if (sil === 'knife') {
    // Original Tactical Knife: contoured ribbed grip, pommel ring, steel crossguard, fuller spine, razor silver edge & clip-point tip
    const knifeMat = (color, rough, metal) => isLow
      ? new THREE.MeshLambertMaterial({ color })
      : new THREE.MeshStandardMaterial({ color, roughness: quality === 'high' ? rough : Math.min(0.95, rough + 0.1), metalness: quality === 'high' ? metal : metal * 0.85 });
    const matSteel = knifeMat('#cbd5e1', 0.22, 0.88);
    const matBladeBody = knifeMat('#1e293b', 0.40, 0.65);
    const matGrip = knifeMat('#111827', 0.86, 0.14);
    const matRib = knifeMat('#374151', 0.72, 0.25);
    const matPommel = knifeMat('#64748b', 0.34, 0.78);

    // Sculpted handle + ergonomic grip ribs + angled lanyard pommel
    add(new THREE.BoxGeometry(0.025, 0.036, 0.125), matGrip, 0, -0.005, -0.025);
    [-0.06, -0.035, -0.01, 0.015].forEach((rz) => {
      add(new THREE.BoxGeometry(0.028, 0.038, 0.010), matRib, 0, -0.005, rz);
    });
    add(new THREE.BoxGeometry(0.029, 0.044, 0.022), matPommel, 0, -0.008, -0.095, -0.2);

    // Beveled crossguard (upper + lower finger guard)
    add(new THREE.BoxGeometry(0.044, 0.068, 0.016), matSteel, 0, 0.006, 0.048, -0.14);
    add(new THREE.BoxGeometry(0.036, 0.022, 0.020), matBladeBody, 0, -0.028, 0.052, 0.18);

    // Blade spine, fuller groove, matte flat & razor silver edge bevel
    add(new THREE.BoxGeometry(0.011, 0.032, 0.195), matBladeBody, 0, 0.016, 0.155);
    add(new THREE.BoxGeometry(0.013, 0.007, 0.140), matPommel, 0, 0.020, 0.135); // fuller highlight
    add(new THREE.BoxGeometry(0.005, 0.015, 0.205), matSteel, 0, -0.003, 0.160); // silver razor edge
    add(new THREE.BoxGeometry(0.012, 0.007, 0.075), matGrip, 0, 0.033, 0.105);   // thumb serrations
    // Clip-point piercing tip
    add(new THREE.BoxGeometry(0.009, 0.022, 0.065), matSteel, 0, 0.009, 0.275, 0.42);
    return root;
  }

  if (sil.startsWith('pistol_')) {
    const long = sil === 'pistol_heavy';
    const short = sil === 'pistol_short';
    const len = long ? 0.30 : short ? 0.18 : 0.22;
    add(new THREE.BoxGeometry(0.042, 0.048, len), matPrimary, 0, 0.03, len * 0.25, 0, 0, 0, 'slide');
    add(new THREE.BoxGeometry(0.038, 0.032, len * 0.85), matDark, 0, -0.005, len * 0.2);
    add(new THREE.BoxGeometry(0.034, 0.11, 0.048), matDark, 0, -0.065, -0.02, 0.22, 0, 0);
    add(new THREE.BoxGeometry(0.028, 0.025, 0.04), matEdge, 0, -0.115, -0.03, 0.22, 0, 0, 'mag');
    add(new THREE.BoxGeometry(0.01, 0.012, 0.012), matGlow, 0, 0.06, len * 0.65);
    if (long) add(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 6), matDark, 0, 0.025, len * 0.85, Math.PI / 2);
  } else if (sil.startsWith('smg_')) {
    add(new THREE.BoxGeometry(0.056, 0.09, 0.34), matPrimary, 0, 0.01, 0.08);
    add(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), matDark, 0, 0.02, 0.31, Math.PI / 2);
    add(new THREE.BoxGeometry(0.032, 0.17, 0.038), matEdge, 0, -0.11, 0.11, 0.1, 0, 0, 'mag');
    add(new THREE.BoxGeometry(0.036, 0.10, 0.048), matDark, 0, -0.07, -0.03, 0.2, 0, 0);
    add(new THREE.BoxGeometry(0.036, 0.03, 0.18), matDark, 0, 0.02, -0.16);
  } else if (sil.startsWith('shotgun_')) {
    add(new THREE.BoxGeometry(0.062, 0.095, 0.36), matPrimary, 0, 0, 0.05);
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 7), matDark, 0, 0.03, 0.40, Math.PI / 2);
    add(new THREE.BoxGeometry(0.048, 0.11, 0.22), matDark, 0, -0.02, -0.22, 0.08, 0, 0);
    if (sil === 'shotgun_pump') {
      add(new THREE.BoxGeometry(0.054, 0.045, 0.17), matEdge, 0, -0.02, 0.34, 0, 0, 0, 'pump');
    } else {
      add(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 10), matEdge, 0, -0.09, 0.08, 0, 0, Math.PI / 2, 'mag');
    }
  } else if (sil === 'sniper_light') {
    // Falcon (Marshal-inspired light scout sniper): slim rifle chassis, open stock, sleek compact scout optic
    const matScopeLens = new THREE.MeshBasicMaterial({ color: '#93c5fd' });
    const matSteelTrim = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.7 });
    add(new THREE.BoxGeometry(0.054, 0.082, 0.48), matPrimary, 0, 0.002, 0.10);
    add(new THREE.BoxGeometry(0.044, 0.052, 0.24), matDark, 0, 0.012, 0.42);
    add(new THREE.CylinderGeometry(0.015, 0.016, 0.54, 8), matDark, 0, 0.024, 0.62, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.020, 0.020, 0.055, 8), matSteelTrim, 0, 0.024, 0.90, Math.PI / 2);
    // Sleek slim scout scope with low rings
    add(new THREE.CylinderGeometry(0.017, 0.017, 0.20, 10), matDark, 0, 0.076, 0.09, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.023, 0.019, 0.075, 10), matPrimary, 0, 0.076, 0.20, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.020, 0.020, 0.006, 10), matScopeLens, 0, 0.076, 0.238, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.021, 0.018, 0.055, 10), matPrimary, 0, 0.076, -0.02, Math.PI / 2);
    add(new THREE.BoxGeometry(0.018, 0.026, 0.022), matSteelTrim, 0, 0.052, 0.03);
    add(new THREE.BoxGeometry(0.018, 0.026, 0.022), matSteelTrim, 0, 0.052, 0.15);
    add(new THREE.BoxGeometry(0.048, 0.015, 0.018), matSteelTrim, 0.038, 0.022, 0.03, 0, 0, 0, 'bolt');
    // Light skeleton stock & slim mag
    add(new THREE.BoxGeometry(0.040, 0.040, 0.23), matPrimary, 0, 0.012, -0.22);
    add(new THREE.BoxGeometry(0.038, 0.095, 0.034), matDark, 0, -0.016, -0.33);
    add(new THREE.BoxGeometry(0.032, 0.088, 0.044), matDark, 0, -0.072, -0.08, 0.24);
    add(new THREE.BoxGeometry(0.036, 0.085, 0.085), matDark, 0, -0.068, 0.12, 0, 0, 0, 'mag');
  } else if (sil === 'sniper_mid') {
    // Skyline (balanced tactical bolt sniper): stepped chassis, medium optic w/ amber ring, box brake, bolt & bipod
    const matScopeLens = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const matAmberRing = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.4, metalness: 0.5 });
    add(new THREE.BoxGeometry(0.070, 0.102, 0.50), matPrimary, 0, 0, 0.10);
    add(new THREE.BoxGeometry(0.056, 0.066, 0.22), matDark, 0, 0.01, 0.42);
    add(new THREE.CylinderGeometry(0.020, 0.020, 0.58, 8), matDark, 0, 0.028, 0.62, Math.PI / 2);
    add(new THREE.BoxGeometry(0.052, 0.044, 0.090), matEdge, 0, 0.028, 0.93);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 10), matDark, 0, 0.094, 0.10, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.034, 0.027, 0.095, 10), matPrimary, 0, 0.094, 0.22, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 10), matAmberRing, 0, 0.094, 0.20, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 10), matScopeLens, 0, 0.094, 0.27, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.027, 0.024, 0.068, 10), matPrimary, 0, 0.094, -0.02, Math.PI / 2);
    add(new THREE.BoxGeometry(0.022, 0.032, 0.026), matDark, 0, 0.064, 0.04);
    add(new THREE.BoxGeometry(0.022, 0.032, 0.026), matDark, 0, 0.064, 0.17);
    add(new THREE.BoxGeometry(0.056, 0.018, 0.022), matEdge, 0.048, 0.028, 0.03, 0, 0, 0, 'bolt');
    add(new THREE.BoxGeometry(0.050, 0.054, 0.24), matPrimary, 0, 0.015, -0.22);
    add(new THREE.BoxGeometry(0.046, 0.040, 0.14), matDark, 0, -0.055, -0.27);
    add(new THREE.BoxGeometry(0.044, 0.11, 0.04), matDark, 0, -0.015, -0.34);
    add(new THREE.BoxGeometry(0.036, 0.095, 0.046), matDark, 0, -0.075, -0.08, 0.24);
    add(new THREE.BoxGeometry(0.019, 0.021, 0.19), matEdge, -0.033, -0.042, 0.44);
    add(new THREE.BoxGeometry(0.019, 0.021, 0.19), matEdge, 0.033, -0.042, 0.44);
    add(new THREE.BoxGeometry(0.044, 0.112, 0.102), matDark, 0, -0.080, 0.14, 0, 0, 0, 'mag');
  } else if (sil === 'sniper_heavy') {
    // Titan (Operator-style anti-materiel heavy sniper): massive chassis, fluted heavy barrel, huge stepped sunshade scope w/ turrets
    const matScopeLens = new THREE.MeshBasicMaterial({ color: '#0ea5e9' });
    const matBrass = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.34, metalness: 0.65 });
    const matCrimson = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45, metalness: 0.3 });
    add(new THREE.BoxGeometry(0.084, 0.118, 0.56), matPrimary, 0, 0.002, 0.10);
    add(new THREE.BoxGeometry(0.088, 0.012, 0.44), matCrimson, 0, 0.046, 0.16);
    add(new THREE.BoxGeometry(0.068, 0.078, 0.28), matDark, 0, 0.012, 0.46);
    // Long thick anti-materiel barrel + large dual-chamber muzzle brake
    add(new THREE.CylinderGeometry(0.026, 0.027, 0.72, 10), matDark, 0, 0.030, 0.68, Math.PI / 2);
    add(new THREE.BoxGeometry(0.072, 0.056, 0.125), matEdge, 0, 0.030, 1.05);
    add(new THREE.BoxGeometry(0.078, 0.020, 0.016), matBrass, 0, 0.030, 1.08);
    // Oversized dual-turret Operator scope w/ sunshade hood & rear diopter
    add(new THREE.CylinderGeometry(0.029, 0.029, 0.26, 12), matDark, 0, 0.110, 0.10, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.044, 0.033, 0.13, 12), matPrimary, 0, 0.110, 0.26, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 12), matBrass, 0, 0.110, 0.24, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.038, 0.038, 0.008, 12), matScopeLens, 0, 0.110, 0.326, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.033, 0.028, 0.085, 12), matPrimary, 0, 0.110, -0.04, Math.PI / 2);
    // Elevation & windage turrets
    add(new THREE.CylinderGeometry(0.016, 0.016, 0.028, 8), matBrass, 0, 0.144, 0.10);
    add(new THREE.CylinderGeometry(0.015, 0.015, 0.026, 8), matBrass, 0.036, 0.110, 0.10, 0, 0, Math.PI / 2);
    add(new THREE.BoxGeometry(0.028, 0.040, 0.034), matDark, 0, 0.072, 0.03);
    add(new THREE.BoxGeometry(0.028, 0.040, 0.034), matDark, 0, 0.072, 0.18);
    // Chunky bolt handle, thumbhole stock, folding heavy bipod & oversized box mag
    add(new THREE.BoxGeometry(0.068, 0.022, 0.026), matBrass, 0.056, 0.030, 0.02, 0, 0, 0, 'bolt');
    add(new THREE.BoxGeometry(0.060, 0.068, 0.26), matPrimary, 0, 0.018, -0.24);
    add(new THREE.BoxGeometry(0.056, 0.048, 0.16), matDark, 0, -0.062, -0.29);
    add(new THREE.BoxGeometry(0.054, 0.130, 0.046), matDark, 0, -0.016, -0.37);
    add(new THREE.BoxGeometry(0.040, 0.105, 0.052), matDark, 0, -0.080, -0.08, 0.22);
    add(new THREE.BoxGeometry(0.024, 0.026, 0.23), matEdge, -0.040, -0.046, 0.48);
    add(new THREE.BoxGeometry(0.024, 0.026, 0.23), matEdge, 0.040, -0.046, 0.48);
    add(new THREE.BoxGeometry(0.052, 0.135, 0.125), matDark, 0, -0.092, 0.14, 0, 0, 0, 'mag');
  } else if (sil.startsWith('mg_')) {
    const heavy = sil === 'mg_heavy';
    add(new THREE.BoxGeometry(0.088, 0.13, 0.50), matPrimary, 0, 0.01, 0.10);
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6), matDark, 0, 0.02, 0.52, Math.PI / 2);
    add(new THREE.BoxGeometry(0.11, 0.14, 0.14), matEdge, 0, -0.10, 0.12, 0, 0, 0, 'mag');
    add(new THREE.BoxGeometry(0.055, 0.11, 0.22), matDark, 0, -0.01, -0.24);
    add(new THREE.BoxGeometry(0.025, 0.05, 0.16), matEdge, 0, 0.10, 0.14); // carry handle
    if (heavy) add(new THREE.BoxGeometry(0.12, 0.03, 0.18), matDark, 0, -0.05, 0.42);
  } else {
    // Arenful (Vandal-style rifle) with REAL mounted compact holographic/reflex scope on top rail
    const matOrange = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.42, metalness: 0.3 });
    const matTritium = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const matOpticGlass = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.24 });
    add(new THREE.BoxGeometry(0.064, 0.098, 0.42), matPrimary, 0, 0.008, 0.08);
    add(new THREE.BoxGeometry(0.048, 0.028, 0.34), matDark, 0, 0.062, 0.08); // top picatinny rail
    add(new THREE.BoxGeometry(0.054, 0.072, 0.28), matPrimary, 0, 0.014, 0.39); // angled handguard
    // Thin crisp orange accent stripe & tritium front sight
    add(new THREE.BoxGeometry(0.067, 0.009, 0.36), matOrange, 0, 0.044, 0.15);
    add(new THREE.BoxGeometry(0.010, 0.014, 0.014), matTritium, 0, 0.082, 0.48);
    // Attached holographic reflex scope housing + clear blue-tinted lens window + tiny dot
    add(new THREE.BoxGeometry(0.042, 0.014, 0.072), matDark, 0, 0.080, 0.06); // rail base
    add(new THREE.BoxGeometry(0.007, 0.034, 0.048), matDark, -0.020, 0.102, 0.06); // left hood wall
    add(new THREE.BoxGeometry(0.007, 0.034, 0.048), matDark, 0.020, 0.102, 0.06);  // right hood wall
    add(new THREE.BoxGeometry(0.046, 0.007, 0.048), matOrange, 0, 0.120, 0.06);    // top hood bar
    add(new THREE.BoxGeometry(0.034, 0.030, 0.004), matOpticGlass, 0, 0.102, 0.062);
    add(new THREE.BoxGeometry(0.004, 0.004, 0.004), matTritium, 0, 0.102, 0.065);
    // Long fluted barrel + flash hider
    add(new THREE.CylinderGeometry(0.014, 0.015, 0.38, 6), matDark, 0, 0.022, 0.67, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.020, 0.018, 0.065, 6), matDark, 0, 0.022, 0.87, Math.PI / 2);
    // Charging handle (animated on reload rack)
    add(new THREE.BoxGeometry(0.036, 0.016, 0.032), matOrange, -0.042, 0.042, 0.02, 0, 0, 0, 'bolt');
    // Curved matte polymer magazine
    const magGrp = new THREE.Group();
    magGrp.name = 'mag';
    magGrp.position.set(0, -0.045, 0.13);
    const mTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.095, 0.066), matDark);
    mTop.position.set(0, -0.04, 0.005); mTop.rotation.x = 0.14;
    const mBot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.10, 0.064), matPrimary);
    mBot.position.set(0, -0.12, 0.030); mBot.rotation.x = 0.36;
    const mTip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.066), matOrange);
    mTip.position.set(0, -0.168, 0.048); mTip.rotation.x = 0.36;
    magGrp.add(mTop, mBot, mTip);
    root.add(magGrp);
    // Tapered stock, pistol grip, front post
    add(new THREE.BoxGeometry(0.046, 0.098, 0.24), matDark, 0, -0.014, -0.22);
    add(new THREE.BoxGeometry(0.034, 0.095, 0.046), matDark, 0, -0.082, -0.05, 0.24, 0, 0);
    add(new THREE.BoxGeometry(0.014, 0.022, 0.025), matDark, 0, 0.074, 0.48);
  }

  // Optional cosmetic accessories
  if (skinCfg) {
    if (skinCfg.sight && skinCfg.sight !== 'iron' && !sil.startsWith('sniper_')) {
      add(new THREE.BoxGeometry(0.032, 0.034, 0.055), matEdge, 0, 0.082, 0.07);
      add(new THREE.BoxGeometry(0.012, 0.012, 0.006), matGlow, 0, 0.085, 0.07);
    }
    if (skinCfg.barrel === 'suppressor') {
      add(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 7), matDark, 0, 0.02, sil.startsWith('pistol_') ? 0.28 : 0.64, Math.PI / 2);
    } else if (skinCfg.barrel === 'compensator') {
      add(new THREE.BoxGeometry(0.042, 0.042, 0.07), matEdge, 0, 0.02, sil.startsWith('pistol_') ? 0.24 : 0.58);
    }
    if (skinCfg.grip && skinCfg.grip !== 'none' && !sil.startsWith('pistol_')) {
      add(new THREE.BoxGeometry(0.028, 0.08, 0.032), matEdge, 0, -0.07, 0.28, skinCfg.grip === 'angled' ? 0.45 : 0, 0, 0);
    }
    if (skinCfg.charm && skinCfg.charm !== 'none') {
      const charmColor = skinCfg.charm === 'heart' ? '#ef4444' : skinCfg.charm === 'duck' ? '#facc15' : '#38bdf8';
      add(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: charmColor }), -0.048, -0.03, 0.02, 0.4, 0.5, 0);
    }
  }

  return root;
}

// ===== src/render/characterModel.js =====
// Stylized tactical hero-shooter operative builder (Valorant feel) with angular silhouette,
// articulated body & limbs, expressive layered face, team trim, and idle/run/crouch/shoot/death animations.

let softBlobShadowTex = null;
function getSoftBlobShadowTexture(THREE) {
  if (softBlobShadowTex) return softBlobShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
  g.addColorStop(0.55, 'rgba(2, 6, 23, 0.24)');
  g.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  softBlobShadowTex = new THREE.CanvasTexture(c);
  return softBlobShadowTex;
}

function buildCharacterModel(THREE, charLook, options = {}) {
  const ch = charLook || {};
  const isLow = options.quality === 'low';
  const teamColor = options.team === 'moon' ? '#38bdf8' : '#f59e0b';
  const teamDark = options.team === 'moon' ? '#0c4a6e' : '#78350f';
  const isGirl = ch.body === 'girl';
  const root = new THREE.Group();
  const bodyRoot = new THREE.Group();
  bodyRoot.name = 'bodyRoot';
  root.add(bodyRoot);

  const mkMat = (color, rough = 0.72, metal = 0.12) => isLow
    ? new THREE.MeshLambertMaterial({ color })
    : new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

  const matSkin = mkMat(ch.skinTone || '#dba57e', 0.68, 0.03);
  const matOutfit = mkMat(ch.outfitColor || '#263348', 0.62, 0.14);
  const matPants = mkMat(ch.outfit === 'tracksuit' ? (ch.outfitColor || '#263348') : '#18202c', 0.72, 0.10);
  const matArmor = mkMat('#161b24', 0.42, 0.36);
  const matTrim = mkMat(teamDark, 0.52, 0.25);
  const matShoes = mkMat(ch.shoes || '#0f172a', 0.62, 0.14);
  const matSole = mkMat('#e2e8f0', 0.80, 0.05);
  const matHair = mkMat(ch.hairColor || '#1e293b', 0.76, 0.06);
  const matTeam = new THREE.MeshBasicMaterial({ color: teamColor });

  const addTo = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  };

  // Soft radial blob shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 1.1),
    new THREE.MeshBasicMaterial({ map: getSoftBlobShadowTexture(THREE), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  shadow.name = 'blobShadow';
  root.add(shadow);

  // Articulated legs with upper thigh, angular knee pad, shin guard, and stylized chunky boot
  const makeLeg = (xOff) => {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.88, 0);
    addTo(hip, new THREE.BoxGeometry(0.155, 0.40, 0.17), matPants, 0, -0.19, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.40, 0);
    if (!isLow) addTo(knee, new THREE.BoxGeometry(0.135, 0.11, 0.10), matArmor, 0, 0.0, 0.072);
    addTo(knee, new THREE.BoxGeometry(0.13, 0.36, 0.145), matPants, 0, -0.18, 0);
    // Boot & glowing team heel stripe
    addTo(knee, new THREE.BoxGeometry(0.145, 0.10, 0.25), matShoes, 0, -0.40, 0.042);
    addTo(knee, new THREE.BoxGeometry(0.152, 0.028, 0.26), matSole, 0, -0.452, 0.042);
    if (!isLow) addTo(knee, new THREE.BoxGeometry(0.148, 0.024, 0.05), matTeam, 0, -0.37, -0.07);
    hip.add(knee);
    hip.userData = { knee };
    bodyRoot.add(hip);
    return hip;
  };
  const legL = makeLeg(-0.115);
  const legR = makeLeg(0.115);

  // Pelvis & tactical utility belt with team buckle
  const hipW = isGirl ? 0.35 : 0.38;
  addTo(bodyRoot, new THREE.BoxGeometry(hipW, 0.14, 0.22), matArmor, 0, 0.90, 0);
  if (!isLow) {
    addTo(bodyRoot, new THREE.BoxGeometry(0.08, 0.07, 0.04), matTeam, 0, 0.91, 0.12);
    addTo(bodyRoot, new THREE.BoxGeometry(0.08, 0.11, 0.08), matTrim, -hipW * 0.52, 0.90, 0);
    addTo(bodyRoot, new THREE.BoxGeometry(0.08, 0.11, 0.08), matTrim, hipW * 0.52, 0.90, 0);
  }

  // Upper Torso Group (for idle breathe, run lean, shoot recoil & crouch tilt)
  const torso = new THREE.Group();
  torso.position.set(0, 0.97, 0);
  bodyRoot.add(torso);

  const waistW = isGirl ? 0.29 : 0.33;
  const chestW = isGirl ? 0.42 : 0.48;
  const shX = isGirl ? 0.255 : 0.29;
  // Tapered V-shape athletic silhouette
  addTo(torso, new THREE.BoxGeometry(waistW, 0.20, 0.20), matOutfit, 0, 0.10, 0);
  addTo(torso, new THREE.BoxGeometry(chestW, 0.30, 0.25), matOutfit, 0, 0.33, 0);
  // Stylized armored tactical vest + collar + team chest chevron
  addTo(torso, new THREE.BoxGeometry(chestW + 0.03, 0.26, 0.28), matArmor, 0, 0.31, 0.005);
  addTo(torso, new THREE.BoxGeometry(chestW * 0.72, 0.038, 0.02), matTeam, 0, 0.39, 0.15);
  addTo(torso, new THREE.BoxGeometry(0.24, 0.07, 0.22), matTrim, 0, 0.49, 0);
  if (!isLow) {
    // Magazine pouches & high stylized collar lapels
    addTo(torso, new THREE.BoxGeometry(0.11, 0.10, 0.05), matTrim, -0.10, 0.22, 0.145);
    addTo(torso, new THREE.BoxGeometry(0.11, 0.10, 0.05), matTrim, 0.10, 0.22, 0.145);
    addTo(torso, new THREE.BoxGeometry(0.05, 0.10, 0.16), matTeam, -0.125, 0.51, 0.02, 0, 0, -0.18);
    addTo(torso, new THREE.BoxGeometry(0.05, 0.10, 0.16), matTeam, 0.125, 0.51, 0.02, 0, 0, 0.18);
  }
  // Backpack
  if (ch.backpack && ch.backpack !== 'none') {
    if (ch.backpack === 'jetpack_look') {
      const matJet = mkMat('#64748b', 0.35, 0.55);
      addTo(torso, new THREE.CylinderGeometry(0.055, 0.068, 0.34, 8), matJet, -0.095, 0.28, -0.19);
      addTo(torso, new THREE.CylinderGeometry(0.055, 0.068, 0.34, 8), matJet, 0.095, 0.28, -0.19);
      addTo(torso, new THREE.BoxGeometry(0.25, 0.16, 0.10), matArmor, 0, 0.32, -0.16);
    } else {
      addTo(torso, new THREE.BoxGeometry(0.28, 0.34, 0.13), matArmor, 0, 0.29, -0.18);
      addTo(torso, new THREE.BoxGeometry(0.18, 0.04, 0.02), matTeam, 0, 0.39, -0.25);
    }
  }
  // Neck
  addTo(torso, new THREE.CylinderGeometry(0.056, 0.068, 0.10, 8), matSkin, 0, 0.53, 0.01);

  // Sculpted angular head + expressive face + stylized hair + comms headset
  const head = new THREE.Group();
  head.position.set(0, 0.67, 0.01);
  torso.add(head);

  addTo(head, new THREE.BoxGeometry(0.23, 0.24, 0.23), matSkin, 0, 0.02, 0);
  addTo(head, new THREE.BoxGeometry(0.18, 0.09, 0.17), matSkin, 0, -0.075, 0.03); // angular jaw
  addTo(head, new THREE.BoxGeometry(0.034, 0.05, 0.045), matSkin, 0, 0.0, 0.125); // stylized nose
  if (!isLow) {
    addTo(head, new THREE.BoxGeometry(0.035, 0.068, 0.04), matSkin, -0.125, 0.01, -0.01);
    addTo(head, new THREE.BoxGeometry(0.035, 0.068, 0.04), matSkin, 0.125, 0.01, -0.01);
  }
  // Expressive layered eyes (white sclera + colored iris + sharp brow)
  const matWhite = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  const eyeColor = ch.face === 2 ? '#38bdf8' : ch.face === 3 ? '#f59e0b' : '#0f172a';
  const matEye = new THREE.MeshBasicMaterial({ color: eyeColor });
  const browTilt = ch.face === 1 || ch.face === 3 ? 0.24 : 0.08;
  addTo(head, new THREE.BoxGeometry(0.056, 0.030, 0.014), matWhite, -0.056, 0.032, 0.116);
  addTo(head, new THREE.BoxGeometry(0.056, 0.030, 0.014), matWhite, 0.056, 0.032, 0.116);
  addTo(head, new THREE.BoxGeometry(0.030, 0.028, 0.018), matEye, -0.052, 0.032, 0.119);
  addTo(head, new THREE.BoxGeometry(0.030, 0.028, 0.018), matEye, 0.052, 0.032, 0.119);
  addTo(head, new THREE.BoxGeometry(0.064, 0.020, 0.020), matHair, -0.058, 0.062, 0.118, 0, 0, -browTilt);
  addTo(head, new THREE.BoxGeometry(0.064, 0.020, 0.020), matHair, 0.058, 0.062, 0.118, 0, 0, browTilt);
  addTo(head, new THREE.BoxGeometry(ch.face === 1 ? 0.072 : 0.054, 0.014, 0.015), matArmor, 0, -0.048, 0.115);

  // Hair / Cap / Helmet / Visor / Mask
  const capOn = ch.cap && ch.cap !== 'none';
  const helmOn = ch.helmet && ch.helmet !== 'none';
  if (ch.helmet !== 'heavy') {
    addTo(head, new THREE.BoxGeometry(0.255, 0.11, 0.255), matHair, 0, 0.115, -0.005);
    addTo(head, new THREE.BoxGeometry(0.24, 0.18, 0.10), matHair, 0, 0.04, -0.095);
    if (!capOn && !helmOn) {
      addTo(head, new THREE.BoxGeometry(0.11, 0.08, 0.22), matHair, 0.03, 0.175, 0.03, 0.16, 0, -0.18);
      if (isGirl) addTo(head, new THREE.BoxGeometry(0.22, 0.24, 0.09), matHair, 0, -0.04, -0.125);
    }
  }
  if (capOn) {
    const cMat = mkMat(ch.cap === 'army_cap' ? '#365314' : '#1e293b', 0.72, 0.12);
    addTo(head, new THREE.BoxGeometry(0.26, 0.09, 0.26), cMat, 0, 0.135, 0);
    addTo(head, new THREE.BoxGeometry(0.22, 0.022, 0.14), cMat, 0, 0.105, 0.16, 0.10);
  }
  if (helmOn) {
    const hMat = mkMat(ch.helmet === 'heavy' ? '#1e293b' : '#334155', 0.42, 0.42);
    addTo(head, new THREE.BoxGeometry(0.28, 0.14, 0.28), hMat, 0, 0.125, -0.005);
    addTo(head, new THREE.BoxGeometry(0.16, 0.028, 0.025), matTeam, 0, 0.14, 0.142);
  }
  if (ch.mask && ch.mask !== 'none') {
    const mMat = mkMat(ch.mask === 'bandana' ? '#dc2626' : '#0f172a', 0.72, 0.15);
    addTo(head, new THREE.BoxGeometry(0.245, 0.105, 0.20), mMat, 0, -0.055, 0.035);
  }
  if (ch.glasses && ch.glasses !== 'none') {
    const gCol = ch.glasses === 'visor' ? '#22d3ee' : ch.glasses === 'tactical' ? '#f59e0b' : '#09090b';
    addTo(head, new THREE.BoxGeometry(0.23, 0.052, 0.04), new THREE.MeshBasicMaterial({ color: gCol }), 0, 0.035, 0.125);
  } else if (!isLow) {
    // Sleek comms earpiece + boom mic
    addTo(head, new THREE.BoxGeometry(0.03, 0.07, 0.06), matTeam, -0.135, 0.015, 0.0);
    addTo(head, new THREE.BoxGeometry(0.02, 0.015, 0.12), matArmor, -0.10, -0.03, 0.08, 0, -0.35);
  }

  // Articulated arms with shoulder pauldrons, forearm bracers & team armband
  const makeArm = (side) => {
    const grp = new THREE.Group();
    grp.position.set(side * shX, 0.43, 0.01);
    addTo(grp, new THREE.BoxGeometry(0.14, 0.12, 0.15), matArmor, 0, 0.02, 0); // angular pauldron
    addTo(grp, new THREE.BoxGeometry(0.11, 0.028, 0.155), matTeam, side * 0.025, 0.06, 0);
    addTo(grp, new THREE.BoxGeometry(0.105, 0.26, 0.11), matOutfit, 0, -0.13, 0);
    addTo(grp, new THREE.BoxGeometry(0.095, 0.24, 0.10), isLow ? matOutfit : matArmor, 0, -0.32, 0.07, -0.52);
    addTo(grp, new THREE.BoxGeometry(0.09, 0.085, 0.10), matArmor, 0, -0.43, 0.17, -0.52); // gloved hand
    if (side < 0) addTo(grp, new THREE.BoxGeometry(0.115, 0.055, 0.12), matTeam, 0, -0.12, 0);
    torso.add(grp);
    return grp;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  armL.rotation.set(-0.38, 0.12, 0.06);
  armR.rotation.set(-0.72, -0.08, -0.06);

  // Equipped weapon + muzzle flash cone
  const weaponDef = WEAPONS[options.weaponId || 'arenful'] || WEAPONS.arenful;
  const gun = buildWeaponMesh(THREE, weaponDef, options.weaponConfig || null, isLow ? 'low' : 'medium');
  gun.position.set(0.20, 0.16, 0.34);
  gun.name = 'heldWeapon';
  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 6),
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.92 })
  );
  muzzleFlash.rotation.x = Math.PI / 2;
  muzzleFlash.position.set(0, 0.02, weaponDef.category === 'sniper' ? 1.05 : 0.72);
  muzzleFlash.visible = false;
  gun.add(muzzleFlash);
  torso.add(gun);

  // Optional aura ring
  if (ch.aura && ch.aura !== 'none') {
    const auraMap = { fire: '#f97316', ice: '#38bdf8', lightning: '#facc15', rainbow: '#ec4899', stars: '#c084fc' };
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.54, 16),
      new THREE.MeshBasicMaterial({ color: auraMap[ch.aura] || '#f59e0b', side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    ring.name = 'auraRing';
    root.add(ring);
  }

  root.userData = {
    bodyRoot, torso, head, legL, legR, armL, armR, gun, muzzleFlash, shadow,
    walkPhase: Math.random() * 6.28, idlePhase: Math.random() * 6.28, crouchBlend: 0, deathBlend: 0
  };
  return root;
}

function animateCharacterModel(root, stateOrMoving, speed, dt) {
  if (!root || !root.userData) return;
  const u = root.userData;
  const st = typeof stateOrMoving === 'object' && stateOrMoving !== null
    ? stateOrMoving
    : { moving: Boolean(stateOrMoving), speed: speed || 4.5, crouched: false, shooting: false, dead: false };
  const lerpK = Math.min(1, dt * 12);

  // Death collapse animation
  const targetDeath = st.dead ? 1 : 0;
  u.deathBlend += (targetDeath - u.deathBlend) * Math.min(1, dt * 7.5);
  if (u.bodyRoot) {
    u.bodyRoot.rotation.x = -u.deathBlend * 1.48;
    u.bodyRoot.rotation.z = u.deathBlend * 0.22;
  }
  if (st.dead) {
    if (u.bodyRoot) u.bodyRoot.position.y = u.deathBlend * 0.14;
    if (u.muzzleFlash) u.muzzleFlash.visible = false;
    return;
  }

  // Smooth crouch transition
  const targetCrouch = st.crouched ? 1 : 0;
  u.crouchBlend += (targetCrouch - u.crouchBlend) * lerpK;
  const cb = u.crouchBlend;

  u.idlePhase += dt * 2.2;
  let bobY = Math.sin(u.idlePhase) * 0.015;
  let leanX = cb * 0.22;
  let twistY = 0;

  if (st.moving) {
    u.walkPhase += dt * Math.max(4.5, (st.speed || 4.5) * (st.crouched ? 1.8 : 2.5));
    const s = Math.sin(u.walkPhase);
    const amp = st.crouched ? 0.34 : 0.62;
    u.legL.rotation.x = s * amp - cb * 0.62;
    u.legR.rotation.x = -s * amp - cb * 0.62;
    if (u.legL.userData?.knee) u.legL.userData.knee.rotation.x = Math.max(0, -s * 0.55) + cb * 0.92;
    if (u.legR.userData?.knee) u.legR.userData.knee.rotation.x = Math.max(0, s * 0.55) + cb * 0.92;
    bobY = Math.abs(Math.cos(u.walkPhase)) * (st.crouched ? 0.025 : 0.065);
    leanX += st.crouched ? 0.06 : 0.12;
    twistY = s * 0.08;
    if (u.armL) u.armL.rotation.x = -0.38 - s * 0.28;
  } else {
    const damp = Math.exp(-10 * dt);
    u.legL.rotation.x += (-cb * 0.62 - u.legL.rotation.x) * lerpK;
    u.legR.rotation.x += (-cb * 0.62 - u.legR.rotation.x) * lerpK;
    if (u.legL.userData?.knee) u.legL.userData.knee.rotation.x += (cb * 0.92 - u.legL.userData.knee.rotation.x) * lerpK;
    if (u.legR.userData?.knee) u.legR.userData.knee.rotation.x += (cb * 0.92 - u.legR.userData.knee.rotation.x) * lerpK;
    if (u.armL) u.armL.rotation.x = u.armL.rotation.x * damp + (-0.38) * (1 - damp);
  }

  // Shoot recoil + muzzle flash
  const shootKick = st.shooting ? 1 : 0;
  if (u.muzzleFlash) u.muzzleFlash.visible = Boolean(st.shooting);
  if (u.gun) {
    u.gun.position.z += ((shootKick ? 0.22 : 0.34) - u.gun.position.z) * Math.min(1, dt * 24);
    u.gun.rotation.x += ((shootKick ? -0.18 : 0) - u.gun.rotation.x) * Math.min(1, dt * 22);
  }
  if (u.armR) {
    u.armR.rotation.x += ((-0.72 - shootKick * 0.22) - u.armR.rotation.x) * Math.min(1, dt * 22);
  }
  if (u.bodyRoot) u.bodyRoot.position.y = bobY - cb * 0.36;
  if (u.torso) {
    u.torso.rotation.x = leanX - shootKick * 0.06;
    u.torso.rotation.y = twistY;
  }
  if (u.head) {
    u.head.rotation.y = Math.sin(u.idlePhase * 0.6) * 0.05;
    u.head.rotation.x = -leanX * 0.55;
  }
  const aura = root.getObjectByName('auraRing');
  if (aura) aura.rotation.z += dt * 1.4;
}

// ===== src/render/firstPersonRig.js =====
// First-person gloved hands & sleeves (~600 tris) + animated equipped weapon rig.

class FirstPersonRig {
  constructor(THREE, camera, save) {
    this.THREE = THREE;
    this.camera = camera;
    this.save = save;
    this.root = new THREE.Group();
    this.weaponPivot = new THREE.Group();
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.weaponMesh = null;

    this.bobT = 0;
    this.recoilZ = 0;
    this.recoilPitch = 0;
    this.reloadT = 0;
    this.reloadDur = 0;
    this.swapT = 0;
    this.inspectT = 0;
    this.slashT = 0;
    this.heavySlashT = 0;
    this.boltT = 0;
    this.scopeBlend = 0;
    this.sideOffset = 0.24;
    this.airPitch = 0;
    this.landDip = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.magMesh = null;
    this.magRestY = 0;
    this.magRestZ = 0;
    this.magRestRotX = 0;
    this.boltMesh = null;
    this.boltRestZ = 0;

    this.buildHands();
    this.root.add(this.weaponPivot);
    camera.add(this.root);
  }

  buildHands() {
    const THREE = this.THREE;
    const ch = this.save.character || {};
    const matSleeve = new THREE.MeshStandardMaterial({ color: ch.outfitColor || '#263348', roughness: 0.72, metalness: 0.08 });
    const matTrim = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.5, metalness: 0.25 });
    const matSkin = new THREE.MeshStandardMaterial({ color: ch.skinTone || '#dba57e', roughness: 0.65, metalness: 0.02 });
    const matGlove = new THREE.MeshStandardMaterial({ color: '#141820', roughness: 0.55, metalness: 0.24 });
    const matKnuckle = new THREE.MeshStandardMaterial({ color: '#272f3d', roughness: 0.42, metalness: 0.45 });

    const makeArm = (grp, isLeft) => {
      // Tactical forearm sleeve + cuff trim + wrist + armored fingerless glove + palm + curled gripping fingers & thumb
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.068, 0.34), matSleeve);
      sleeve.position.set(0, -0.008, 0.22);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.072, 0.022), matTrim);
      cuff.position.set(0, -0.006, 0.055);
      const wrist = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.054, 0.048), matSkin);
      wrist.position.set(0, -0.003, 0.026);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.056, 0.082), matGlove);
      palm.position.set(0, 0.0, -0.022);
      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.020, 0.036), matKnuckle);
      knuckle.position.set(0, 0.024, -0.042);
      // Curled finger wrap (closes directly onto grip / knife handle!)
      const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.040, 0.038), matSkin);
      fingers.position.set(isLeft ? 0.016 : -0.016, -0.004, -0.068);
      fingers.rotation.x = 0.35;
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.052), matSkin);
      thumb.position.set(isLeft ? 0.030 : -0.030, 0.026, -0.022);
      thumb.rotation.set(-0.22, isLeft ? -0.35 : 0.35, 0);
      grp.add(sleeve, cuff, wrist, palm, knuckle, fingers, thumb);
    };

    makeArm(this.leftArm, true);
    makeArm(this.rightArm, false);
    this.weaponPivot.add(this.leftArm, this.rightArm);
    this.pose = {
      lPos: [-0.065, -0.048, -0.18], lRot: [0.06, 0.36, -0.08],
      rPos: [0.026, -0.068, -0.01], rRot: [0.08, -0.06, 0.02],
      wPos: [0, 0.004, -0.10], wRot: [0, Math.PI, 0],
      baseX: 0.21, baseY: -0.19, baseZ: -0.25
    };
  }

  getCategoryPose(weaponDef) {
    const cat = weaponDef?.category || 'rifle';
    if (cat === 'melee') {
      // Right hand wraps directly onto knife handle (ZERO floating gap!), left hand balances low-left
      return {
        lPos: [-0.17, -0.13, -0.02], lRot: [0.18, 0.62, -0.24],
        rPos: [0.006, -0.012, 0.038], rRot: [0.14, -0.12, -0.06],
        wPos: [0.0, 0.0, 0.00], wRot: [0.06, Math.PI, 0.08],
        baseX: 0.17, baseY: -0.155, baseZ: -0.225
      };
    }
    if (cat === 'sidearm') {
      // Close two-handed tactical pistol grip (Valorant / BGMI feel)
      return {
        lPos: [-0.032, -0.062, -0.018], lRot: [0.12, 0.48, -0.14],
        rPos: [0.018, -0.062, 0.020], rRot: [0.08, -0.06, 0.04],
        wPos: [0.0, 0.006, -0.032], wRot: [0, Math.PI, 0],
        baseX: 0.17, baseY: -0.17, baseZ: -0.22
      };
    }
    if (cat === 'smg') {
      return {
        lPos: [-0.052, -0.058, -0.14], lRot: [0.08, 0.42, -0.10],
        rPos: [0.022, -0.068, 0.018], rRot: [0.08, -0.06, 0.02],
        wPos: [0.0, 0.004, -0.075], wRot: [0, Math.PI, 0],
        baseX: 0.19, baseY: -0.18, baseZ: -0.23
      };
    }
    if (cat === 'shotgun') {
      return {
        lPos: [-0.048, -0.056, -0.26], lRot: [0.08, 0.28, -0.06],
        rPos: [0.028, -0.072, 0.030], rRot: [0.08, -0.05, 0.02],
        wPos: [0.0, 0.006, -0.085], wRot: [0, Math.PI, 0],
        baseX: 0.21, baseY: -0.185, baseZ: -0.24
      };
    }
    if (cat === 'sniper') {
      const heavy = weaponDef.id === 'titan';
      return {
        lPos: [-0.056, -0.048, heavy ? -0.32 : -0.27], lRot: [0.06, 0.30, -0.06],
        rPos: [0.028, -0.072, 0.038], rRot: [0.08, -0.06, 0.02],
        wPos: [0.0, heavy ? -0.002 : 0.005, heavy ? -0.06 : -0.08], wRot: [0, Math.PI, 0],
        baseX: heavy ? 0.23 : 0.21, baseY: heavy ? -0.20 : -0.19, baseZ: heavy ? -0.245 : -0.25
      };
    }
    if (cat === 'mg') {
      return {
        lPos: [-0.068, -0.072, -0.24], lRot: [0.10, 0.36, -0.08],
        rPos: [0.032, -0.078, 0.030], rRot: [0.08, -0.04, 0.02],
        wPos: [0.0, 0.004, -0.075], wRot: [0, Math.PI, 0],
        baseX: 0.22, baseY: -0.20, baseZ: -0.24
      };
    }
    // Rifle (Arenful) — classic close tactical grip directly under forend & pistol grip
    return {
      lPos: [-0.058, -0.052, -0.25], lRot: [0.06, 0.34, -0.08],
      rPos: [0.026, -0.072, 0.024], rRot: [0.08, -0.06, 0.02],
      wPos: [0.0, 0.005, -0.085], wRot: [0, Math.PI, 0],
      baseX: 0.20, baseY: -0.185, baseZ: -0.24
    };
  }

  setWeapon(weaponDef, weaponCfg, quality = 'high') {
    if (this.weaponMesh) {
      this.weaponPivot.remove(this.weaponMesh);
      this.weaponMesh = null;
    }
    this.weaponDef = weaponDef;
    this.weaponMesh = buildWeaponMesh(this.THREE, weaponDef, weaponCfg, quality);
    this.pose = this.getCategoryPose(weaponDef);
    this.weaponMesh.rotation.set(this.pose.wRot[0], this.pose.wRot[1], this.pose.wRot[2]);
    this.weaponMesh.position.set(this.pose.wPos[0], this.pose.wPos[1], this.pose.wPos[2]);
    this.weaponPivot.add(this.weaponMesh);

    this.leftArm.position.set(this.pose.lPos[0], this.pose.lPos[1], this.pose.lPos[2]);
    this.leftArm.rotation.set(this.pose.lRot[0], this.pose.lRot[1], this.pose.lRot[2]);
    this.rightArm.position.set(this.pose.rPos[0], this.pose.rPos[1], this.pose.rPos[2]);
    this.rightArm.rotation.set(this.pose.rRot[0], this.pose.rRot[1], this.pose.rRot[2]);

    this.magMesh = this.weaponMesh.getObjectByName('mag') || null;
    if (this.magMesh) {
      this.magRestY = this.magMesh.position.y;
      this.magRestZ = this.magMesh.position.z;
      this.magRestRotX = this.magMesh.rotation.x;
    }
    this.boltMesh = this.weaponMesh.getObjectByName('bolt') || null;
    if (this.boltMesh) {
      this.boltRestZ = this.boltMesh.position.z;
    }

    const pos = weaponCfg?.viewModelPos || 'right';
    const mag = Math.abs(this.pose.baseX);
    this.sideOffset = pos === 'left' ? -mag : pos === 'center' ? 0.0 : mag;
    this.swapDur = Math.max(0.18, Math.min(0.45, weaponDef?.equipTime ? weaponDef.equipTime * 0.55 : 0.22));
    this.swapT = this.swapDur;
    this.reloadT = 0;
    this.inspectT = 0;
    this.slashT = 0;
    this.heavySlashT = 0;
    this.boltT = 0;
  }

  triggerFire(isBoltOrPump = false) {
    const isHeavySniper = this.weaponDef?.id === 'titan';
    this.recoilZ = isHeavySniper ? 0.115 : this.weaponDef?.category === 'sniper' ? 0.095 : 0.068;
    this.recoilPitch = isHeavySniper ? 0.19 : this.weaponDef?.category === 'sniper' ? 0.15 : 0.105;
    if (isBoltOrPump) this.boltT = isHeavySniper ? 0.85 : this.weaponDef?.id === 'falcon' ? 0.45 : 0.65;
  }

  triggerReload(duration) {
    if (this.weaponDef && this.weaponDef.fireMode === 'melee') return;
    this.reloadDur = Math.max(0.4, duration);
    this.reloadT = this.reloadDur;
  }

  triggerLand(amount = 0.075) {
    this.landDip = Math.max(this.landDip, amount);
  }

  triggerInspect() {
    this.inspectT = 1.45;
  }

  triggerSlash(heavy = false) {
    if (heavy) this.heavySlashT = 0.65;
    else this.slashT = 0.36;
  }

  update(dt, moveSpeed, scoped, grounded = true, vy = 0, lookDX = 0, lookDY = 0, walking = false) {
    const isRunning = moveSpeed > 3.6 && !walking;
    const isWalking = moveSpeed > 0.35 && !isRunning;
    const rate = !grounded ? 1.6 : isRunning ? 11.5 : isWalking ? 6.4 : 2.1;
    this.bobT += dt * rate;
    const ampX = !grounded ? 0.002 : isRunning ? 0.015 : isWalking ? 0.008 : 0.0022;
    const ampY = !grounded ? 0.002 : isRunning ? 0.013 : isWalking ? 0.005 : 0.0028;

    this.recoilZ = Math.max(0, this.recoilZ - dt * 0.46);
    this.recoilPitch = Math.max(0, this.recoilPitch - dt * 0.78);
    if (this.swapT > 0) this.swapT = Math.max(0, this.swapT - dt);
    if (this.reloadT > 0) this.reloadT = Math.max(0, this.reloadT - dt);
    if (this.inspectT > 0) this.inspectT = Math.max(0, this.inspectT - dt);
    if (this.slashT > 0) this.slashT = Math.max(0, this.slashT - dt);
    if (this.heavySlashT > 0) this.heavySlashT = Math.max(0, this.heavySlashT - dt);
    if (this.boltT > 0) this.boltT = Math.max(0, this.boltT - dt);

    // Smooth sway from camera look delta
    const sxTarget = Math.max(-0.042, Math.min(0.042, -lookDX * 0.0011));
    const syTarget = Math.max(-0.032, Math.min(0.032, -lookDY * 0.0009));
    this.swayX += (sxTarget - this.swayX) * Math.min(1, dt * 10);
    this.swayY += (syTarget - this.swayY) * Math.min(1, dt * 10);

    const targetAirPitch = grounded ? 0 : Math.max(-0.15, Math.min(0.16, -vy * 0.024));
    const targetAirLift = grounded ? 0 : Math.max(-0.032, Math.min(0.040, vy * 0.006));
    this.airPitch += (targetAirPitch - this.airPitch) * Math.min(1, dt * 9);
    this.airLift = (this.airLift || 0) + (targetAirLift - (this.airLift || 0)) * Math.min(1, dt * 9);
    this.landDip = Math.max(0, this.landDip - dt * 0.30);

    const isMelee = this.weaponDef && this.weaponDef.fireMode === 'melee';
    const isSniper = this.weaponDef && this.weaponDef.category === 'sniper';
    const targetScope = scoped ? 1 : 0;
    this.scopeBlend += (targetScope - this.scopeBlend) * Math.min(1, dt * 15);
    // Keep weapon & optic ALWAYS visible for non-sniper ADS (e.g. Arenful reflex scope); only transition behind lens for sniper scope overlay
    this.root.visible = !isSniper || this.scopeBlend < 0.72;

    const p = this.pose;
    const swapFrac = this.swapDur > 0 ? this.swapT / this.swapDur : 0;
    const swapEase = swapFrac * swapFrac;
    const adsLiftY = !isSniper && this.scopeBlend > 0.01 ? 0.078 * this.scopeBlend : 0;
    const adsZ = !isSniper && this.scopeBlend > 0.01 ? 0.095 * this.scopeBlend : 0;
    const sniperEyePull = isSniper && this.scopeBlend > 0.01 ? 0.12 * this.scopeBlend : 0;

    const baseX = this.sideOffset * (1 - this.scopeBlend) + this.swayX * (1 - this.scopeBlend * 0.8);
    const baseY = p.baseY + adsLiftY - swapEase * 0.18 - this.landDip + this.airLift + this.swayY * (1 - this.scopeBlend * 0.8);
    let baseZ = p.baseZ + adsZ + sniperEyePull + this.recoilZ;

    let rotX = this.recoilPitch + this.airPitch - swapEase * 0.38;
    let rotY = -this.swayX * 1.3 + (isMelee ? 0.14 : 0) * (1 - this.scopeBlend);
    let rotZ = -this.swayX * 0.75 + swapEase * (isMelee ? -0.45 : 0.25) - (isRunning ? Math.cos(this.bobT * 0.5) * 0.028 : 0);

    // 3-stage reload animation (strictly skipped for melee knife)
    if (!isMelee && this.reloadT > 0) {
      const f = Math.max(0, Math.min(1, 1 - this.reloadT / this.reloadDur));
      const pr = Math.sin(f * Math.PI);
      const magFrac = f < 0.72 ? Math.sin((f / 0.72) * Math.PI) : 0;
      const rackFrac = f >= 0.72 ? Math.sin(((f - 0.72) / 0.28) * Math.PI) : 0;
      rotX -= pr * 0.32;
      rotZ += pr * 0.26;
      this.leftArm.position.set(
        p.lPos[0] + rackFrac * 0.015,
        p.lPos[1] - magFrac * 0.15 + rackFrac * 0.055,
        p.lPos[2] + magFrac * 0.08 - rackFrac * 0.085
      );
      if (this.magMesh) {
        this.magMesh.position.y = this.magRestY - magFrac * 0.18;
        this.magMesh.position.z = this.magRestZ + magFrac * 0.04;
        this.magMesh.rotation.x = this.magRestRotX + magFrac * 0.30;
      }
      if (this.boltMesh) {
        this.boltMesh.position.z = this.boltRestZ - rackFrac * 0.095;
        this.boltMesh.rotation.z = rackFrac * 0.55;
      }
    } else if (!isMelee && this.boltT > 0) {
      const dur = this.weaponDef?.id === 'titan' ? 0.85 : this.weaponDef?.id === 'falcon' ? 0.45 : 0.65;
      const f = Math.max(0, Math.min(1, 1 - this.boltT / dur));
      const b = Math.sin(f * Math.PI);
      this.leftArm.position.set(p.lPos[0], p.lPos[1] + b * 0.06, p.lPos[2] - b * 0.09);
      rotZ += b * 0.18;
      rotX += b * 0.07;
      if (this.boltMesh) {
        this.boltMesh.position.z = this.boltRestZ - b * 0.09;
        this.boltMesh.rotation.z = b * 0.78;
      }
    } else {
      this.leftArm.position.set(p.lPos[0], p.lPos[1], p.lPos[2]);
      this.leftArm.rotation.set(p.lRot[0], p.lRot[1], p.lRot[2]);
      this.rightArm.position.set(p.rPos[0], p.rPos[1], p.rPos[2]);
      this.rightArm.rotation.set(p.rRot[0], p.rRot[1], p.rRot[2]);
      if (this.magMesh) {
        this.magMesh.position.y = this.magRestY;
        this.magMesh.position.z = this.magRestZ;
        this.magMesh.rotation.x = this.magRestRotX;
      }
      if (this.boltMesh) {
        this.boltMesh.position.z = this.boltRestZ;
        this.boltMesh.rotation.z = 0;
      }
    }

    if (this.inspectT > 0) {
      const f = 1 - this.inspectT / 1.45;
      const ins = Math.sin(f * Math.PI);
      rotY += isMelee ? f * Math.PI * 2 : ins * 0.72;
      rotZ -= ins * 0.36;
      rotX += ins * 0.15;
    }

    if (this.slashT > 0) {
      const sl = Math.sin((this.slashT / 0.36) * Math.PI);
      rotX -= sl * 0.88;
      rotY += sl * 0.62;
      baseZ -= sl * 0.11;
    }

    if (this.heavySlashT > 0) {
      const f = 1 - this.heavySlashT / 0.65;
      if (f < 0.38) {
        const w = Math.sin((f / 0.38) * (Math.PI * 0.5));
        baseZ += w * 0.09;
        rotX += w * 0.48;
        rotZ -= w * 0.30;
      } else {
        const t = (f - 0.38) / 0.62;
        const thrust = Math.sin(t * Math.PI);
        baseZ -= thrust * 0.24;
        rotX -= thrust * 1.05;
        rotY += thrust * 0.22;
      }
    }

    this.weaponPivot.position.set(
      baseX + Math.cos(this.bobT * 0.5) * ampX * (1 - this.scopeBlend * 0.85),
      baseY + Math.sin(this.bobT) * ampY * (1 - this.scopeBlend * 0.85),
      baseZ
    );
    this.weaponPivot.rotation.set(rotX, rotY, rotZ);
  }
}

// ===== src/render/mapBuilder.js =====
// Vibrant Valorant-inspired colorful Yard map with geometry batching (<10 draw calls for 60 FPS on 2 GB phones) & translucent glass panes.

const mapTexCache = new Map();

function makeTileTexture(THREE, key, bg, line, stripe = null, tileDiv = 4) {
  const fullKey = `${key}_base`;
  if (mapTexCache.has(fullKey)) return mapTexCache.get(fullKey);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  const step = Math.round(256 / tileDiv);
  ctx.strokeStyle = line;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  if (stripe) {
    ctx.fillStyle = stripe;
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillRect(0, 232, 256, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  mapTexCache.set(fullKey, tex);
  return tex;
}

function buildUniqueSkyDome(THREE, cfg, theme = 'day') {
  const pal = theme === 'night' ? cfg.night : cfg.day;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, pal.zenith || pal.sky);
  grad.addColorStop(0.45, pal.mid || pal.sky);
  grad.addColorStop(0.72, pal.horizon || pal.sky);
  grad.addColorStop(1, pal.ground || '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Sun / Moon disc unique per map
  const sx = 180 + ((cfg.id.charCodeAt(0) * 67 + cfg.id.length * 41) % 640);
  const sy = theme === 'night' ? 110 : 128;
  const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 92);
  sg.addColorStop(0, pal.sun || '#fffbeb');
  sg.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 92, 0, Math.PI * 2); ctx.fill();

  // Unique sky features per skyType (no two maps share the same sky)
  const st = cfg.skyType || 'desert_sun';
  if (st === 'alpine_peaks') {
    ctx.fillStyle = theme === 'day' ? 'rgba(226,232,240,0.65)' : 'rgba(30,41,59,0.75)';
    ctx.beginPath(); ctx.moveTo(0, 360);
    for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, 260 + Math.abs(Math.sin(x * 0.012)) * 75);
    ctx.lineTo(1024, 360); ctx.closePath(); ctx.fill();
  } else if (st === 'canyon_mesa') {
    ctx.fillStyle = theme === 'day' ? 'rgba(120,65,38,0.55)' : 'rgba(41,24,18,0.75)';
    ctx.fillRect(0, 305, 1024, 65);
    ctx.fillRect(80, 270, 210, 40);
    ctx.fillRect(460, 255, 280, 55);
    ctx.fillRect(820, 280, 160, 30);
  } else if (st === 'coastal_clouds' || st === 'cloud_city' || st === 'forest_morning') {
    ctx.fillStyle = pal.cloud || 'rgba(255,255,255,0.7)';
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 12; i++) {
      const cx = (i * 97 + 30) % 1024;
      const cy = 150 + (i % 4) * 32;
      ctx.beginPath(); ctx.ellipse(cx, cy, 58 + (i % 3) * 20, 16 + (i % 2) * 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (st === 'synth_sunset' || st === 'cyber_aurora') {
    const ag = ctx.createLinearGradient(0, 120, 1024, 240);
    ag.addColorStop(0, 'rgba(34,211,238,0.28)');
    ag.addColorStop(0.5, 'rgba(236,72,153,0.28)');
    ag.addColorStop(1, 'rgba(250,204,21,0.22)');
    ctx.fillStyle = ag;
    ctx.fillRect(0, 145, 1024, 68);
  }
  if (theme === 'night' || st === 'synth_sunset' || st === 'cyber_aurora' || st === 'cloud_city') {
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 110; i++) {
      const px = (i * 193 + 17) % 1024;
      const py = (i * 71 + 11) % 210;
      ctx.fillRect(px, py, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(180, 20, 12),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false })
  );
  dome.name = 'skyDome';
  return dome;
}

function mergeBoxSpecs(THREE, specs) {
  const pos = [];
  const norm = [];
  const uv = [];
  const idx = [];
  let vertOffset = 0;
  for (let s = 0; s < specs.length; s++) {
    const sp = specs[s];
    const g = new THREE.BoxGeometry(sp.w, sp.h, sp.d);
    if (sp.rotX) g.rotateX(sp.rotX);
    if (sp.rotY) g.rotateY(sp.rotY);
    if (sp.rotZ) g.rotateZ(sp.rotZ);
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const u = g.attributes.uv.array;
    const ix = g.index ? g.index.array : null;
    const cy = sp.y + sp.h / 2;
    const uScale = Math.max(1, Math.round(Math.max(sp.w, sp.d) / 4));
    const vScale = Math.max(1, Math.round(sp.h / 2));
    for (let i = 0; i < p.length; i += 3) {
      pos.push(p[i] + sp.x, p[i + 1] + cy, p[i + 2] + sp.z);
      norm.push(n[i], n[i + 1], n[i + 2]);
    }
    for (let i = 0; i < u.length; i += 2) {
      uv.push(u[i] * uScale, u[i + 1] * vScale);
    }
    if (ix) {
      for (let i = 0; i < ix.length; i++) idx.push(ix[i] + vertOffset);
    }
    vertOffset += p.length / 3;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  merged.setIndex(idx);
  return merged;
}

function buildGameMap(THREE, scene, mapId, theme = 'day', _seed = 1337, options = {}) {
  const cfg = MAPS[mapId] || MAPS.yard;
  const pal = theme === 'night' ? cfg.night : cfg.day;
  const hdEnabled = Boolean(options.hdPackEnabled);
  scene.background = new THREE.Color(pal.sky);

  const world = {
    id: cfg.id,
    bounds: { minX: -cfg.size.x / 2, maxX: cfg.size.x / 2, minZ: -cfg.size.z / 2, maxZ: cfg.size.z / 2 },
    boxes: [],
    floors: [],
    glassPanels: [],
    spawnsSun: [],
    spawnsMoon: [],
    spawnsFfa: [],
    safeFallback: { x: 0, y: 0.1, z: 0 },
    group: new THREE.Group()
  };

  const skyDome = buildUniqueSkyDome(THREE, cfg, theme);
  world.group.add(skyDome);
  world.lighting = {
    hemiSky: pal.hemiSky || '#fefefe', hemiGnd: pal.hemiGnd || '#334155',
    sunCol: pal.sunCol || '#fff1d6', sunInt: pal.sunInt || 0.92, sunPos: pal.sunPos || [18, 30, 14],
    fillCol: pal.fillCol || '#93c5fd', fillInt: pal.fillInt || 0.32
  };

  const floorTex = makeTileTexture(THREE, `${cfg.id}_fl_${theme}`, pal.ground, 'rgba(15,23,42,0.14)', null, 4);
  const fRepX = Math.max(8, Math.round(cfg.size.x / 4)), fRepZ = Math.max(8, Math.round(cfg.size.z / 4));
  floorTex.repeat.set(fRepX, fRepZ);
  const wallTex = makeTileTexture(THREE, `${cfg.id}_wl_${theme}`, pal.wall, 'rgba(15,23,42,0.12)', pal.accent, 2);
  const crateTex = makeTileTexture(THREE, `${cfg.id}_cr_${theme}`, pal.thin, 'rgba(255,255,255,0.22)', pal.accent, 2);
  const woodTex = makeTileTexture(THREE, `${cfg.id}_wd_${theme}`, pal.wood || '#b45309', 'rgba(69,26,3,0.24)', null, 3);

  const matGround = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.90, metalness: 0.04 });
  const matWall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82, metalness: 0.08 });
  const matCrate = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.60, metalness: 0.24 });
  const matAccent = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.48, metalness: 0.24 });
  const matBlue = new THREE.MeshStandardMaterial({ color: pal.thin || '#0284c7', roughness: 0.52, metalness: 0.24 });
  const matWood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.05 });

  // Lazily upgrade to real seamless 2048x2048 HD PNG textures when HD Pack is enabled
  if (hdEnabled) {
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_floor.png`, matGround, fRepX / 2, fRepZ / 2);
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_wall.png`, matWall, 1, 1);
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_crate.png`, matCrate, 1, 1);
    HDPackManager.applyRealTextureToMaterial(THREE, './assets/textures/shared_wood.png', matWood, 1, 1);
  }
  const matGlass = new THREE.MeshBasicMaterial({
    color: pal.glass || '#38bdf8',
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  });
  // Opaque unbreakable frosted wallbang glass: solid, cannot see through, cannot break, allows bullet penetration
  const matFrosted = new THREE.MeshStandardMaterial({
    color: pal.frosted || '#94a3b8',
    roughness: 0.26,
    metalness: 0.34,
    emissive: pal.thin || '#1e3a8a',
    emissiveIntensity: 0.14
  });

  // Ground plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(cfg.size.x, cfg.size.z), matGround);
  ground.rotation.x = -Math.PI / 2;
  world.group.add(ground);

  const batches = { wall: [], crate: [], accent: [], blue: [], wood: [], frosted: [] };
  const shadowPads = [];

  const addBox = (x, y, z, w, h, d, thin = false, kind = 'wall', rotY = 0) => {
    if (kind === 'glass') {
      const gMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matGlass);
      gMesh.position.set(x, y + h / 2, z);
      gMesh.renderOrder = 4;
      const glassIdx = world.glassPanels.length;
      world.glassPanels.push(gMesh);
      world.group.add(gMesh);
      world.boxes.push({
        minX: x - w / 2, maxX: x + w / 2,
        minY: y, maxY: y + h,
        minZ: z - d / 2, maxZ: z + d / 2,
        thin: true,
        glass: true,
        broken: false,
        glassIdx
      });
      return;
    }

    const isWallbangGlass = kind === 'wallbang_glass' || kind === 'frosted';
    const bucket = isWallbangGlass ? batches.frosted : (batches[kind] || batches.wall);
    bucket.push({ x, y, z, w, h, d, rotY });
    if (y === 0 && !rotY && (kind === 'crate' || kind === 'wood')) {
      shadowPads.push({ x, z, w: w * 1.24, d: d * 1.24 });
    }
    const box = {
      minX: x - w / 2, maxX: x + w / 2,
      minY: y, maxY: y + h,
      minZ: z - d / 2, maxZ: z + d / 2,
      thin: thin || isWallbangGlass
    };
    if (isWallbangGlass) {
      box.frostedGlass = true;
      box.penMult = 0.55;
    }
    if (rotY) {
      box.rotY = rotY;
      box.cx = x; box.cz = z;
      box.hw = w * 0.5; box.hd = d * 0.5;
      box.cosR = Math.cos(rotY); box.sinR = Math.sin(rotY);
    }
    world.boxes.push(box);
  };

  const addVisualSlopeRamp = (minX, maxX, minZ, maxZ, y0, y1, axis = 'z', kind = 'wood') => {
    world.floors.push({ minX, maxX, minZ, maxZ, topY: Math.max(y0, y1), rampAxis: axis, y0, y1 });
    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;
    const span = axis === 'z' ? spanZ : spanX;
    const dy = y1 - y0;
    const len = Math.hypot(span, dy);
    const angle = Math.atan2(dy, span);
    const midY = (y0 + y1) * 0.5 - 0.12;
    const spec = {
      x: (minX + maxX) * 0.5,
      y: midY,
      z: (minZ + maxZ) * 0.5,
      w: axis === 'z' ? spanX : len,
      h: 0.24,
      d: axis === 'z' ? len : spanZ,
      rotX: axis === 'z' ? -angle : 0,
      rotZ: axis === 'x' ? angle : 0
    };
    (batches[kind] || batches.wood).push(spec);
  };

  const addDeck = (x, y, z, w, d, kind = 'wall') => {
    const h = 0.28;
    addBox(x, y - h - 0.01, z, w, h, d, false, kind);
    world.floors.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, topY: y });
  };

  const bx = cfg.size.x;
  const bz = cfg.size.z;
  // Standard outer enclosure (skipped for Triangle Arena which builds custom 60-degree prism walls)
  if (cfg.id !== 'triangle') {
    addBox(0, 0, -bz / 2 - 0.5, bx + 2, 5.4, 1, false, 'wall');
    addBox(0, 0, bz / 2 + 0.5, bx + 2, 5.4, 1, false, 'wall');
    addBox(-bx / 2 - 0.5, 0, 0, 1, 5.4, bz, false, 'wall');
    addBox(bx / 2 + 0.5, 0, 0, 1, 5.4, bz, false, 'wall');
  }

  if (cfg.id === 'maze') {
    addBox(-19, 0, -13, 1.4, 3.8, 12, false, 'wall');
    addBox(19, 0, 13, 1.4, 3.8, 12, false, 'wall');
    addBox(-9.5, 0, 5.5, 1.4, 3.8, 15, false, 'wall');
    addBox(9.5, 0, -5.5, 1.4, 3.8, 15, false, 'wall');
    addBox(-18.5, 0, 11.5, 11, 3.8, 1.4, false, 'wall');
    addBox(18.5, 0, -11.5, 11, 3.8, 1.4, false, 'wall');
    addBox(-9.5, 3.8, 5.5, 1.8, 0.35, 15.2, false, 'accent');
    addBox(9.5, 3.8, -5.5, 1.8, 0.35, 15.2, false, 'blue');

    addBox(-24, 0, -3, 2.4, 1.5, 2.4, true, 'crate');
    addBox(-24, 0, 5.5, 2.0, 2.1, 1.4, true, 'wood');
    addBox(24, 0, 3, 2.4, 1.5, 2.4, true, 'crate');
    addBox(24, 0, -5.5, 2.0, 2.1, 1.4, true, 'wood');
    addBox(-4.2, 0, -15.5, 2.6, 1.45, 2.0, true, 'wood');
    addBox(4.2, 0, 15.5, 2.6, 1.45, 2.0, true, 'wood');
    addBox(-14, 0, 4.2, 1.8, 1.15, 1.8, true, 'crate');
    addBox(14, 0, -4.2, 1.8, 1.15, 1.8, true, 'crate');
    addBox(-2, 0, -1.5, 1.4, 0.95, 1.4, true, 'wood');
    addBox(2, 0, 1.5, 1.4, 0.95, 1.4, true, 'wood');

    world.spawnsSun = [{ x: -25, y: 0, z: -19 }, { x: -12, y: 0, z: -20 }, { x: 0, y: 0, z: -20 }, { x: 12, y: 0, z: -20 }, { x: 25, y: 0, z: -19 }];
    world.spawnsMoon = [{ x: 25, y: 0, z: 19 }, { x: 12, y: 0, z: 20 }, { x: 0, y: 0, z: 20 }, { x: -12, y: 0, z: 20 }, { x: -25, y: 0, z: 19 }];
  } else if (cfg.id === 'tower') {
    [-12, 12].forEach((px) => {
      [-12, 12].forEach((pz) => {
        addBox(px, 0, pz, 1.7, 5.6, 1.7, false, 'wall');
      });
    });
    addBox(0, 0, 0, 3.2, 1.6, 3.2, true, 'crate');
    addBox(0, 1.6, 0, 1.8, 1.0, 1.8, true, 'accent');

    // Ramps Floor 1 -> Floor 2
    addVisualSlopeRamp(-5.5, 5.5, -20, -10, 0, 2.8, 'z', 'wood');
    addVisualSlopeRamp(-5.5, 5.5, 10, 20, 2.8, 0, 'z', 'wood');

    // Floor 2 Walkable Decks
    addDeck(-12, 2.8, 0, 11, 22, 'wall');
    addDeck(12, 2.8, 0, 11, 22, 'wall');
    addDeck(0, 2.8, -8.5, 13, 3.2, 'accent');
    addDeck(0, 2.8, 8.5, 13, 3.2, 'blue');

    addBox(-13, 2.8, -5, 1.9, 1.2, 1.9, true, 'crate');
    addBox(13, 2.8, 5, 1.9, 1.2, 1.9, true, 'crate');

    // Floor 2 -> Floor 3 Side Ramps + Top Crow's-Nest
    addVisualSlopeRamp(-21, -17.5, -6, 6, 2.8, 5.6, 'z', 'wood');
    addVisualSlopeRamp(17.5, 21, -6, 6, 5.6, 2.8, 'z', 'wood');
    addDeck(0, 5.6, 11, 14, 10, 'blue');
    addDeck(-12, 5.6, 11, 11, 10, 'wall');
    addDeck(12, 5.6, 11, 11, 10, 'wall');
    addBox(-5, 5.6, 11, 2.0, 1.2, 2.0, true, 'crate');
    addBox(5, 5.6, 11, 2.0, 1.2, 2.0, true, 'crate');

    world.spawnsSun = [{ x: -19, y: 0, z: -24 }, { x: -10, y: 0, z: -24 }, { x: 0, y: 0, z: -24 }, { x: 10, y: 0, z: -24 }, { x: 19, y: 0, z: -24 }];
    world.spawnsMoon = [{ x: 19, y: 0, z: 24 }, { x: 10, y: 0, z: 24 }, { x: 0, y: 0, z: 24 }, { x: -10, y: 0, z: 24 }, { x: -19, y: 0, z: 24 }];
  } else if (cfg.id === 'triangle') {
    const ang = Math.PI / 6;
    addBox(-14.5, 0, -1.0, 1.4, 5.4, 56, false, 'wall', -ang);
    addBox(14.5, 0, -1.0, 1.4, 5.4, 56, false, 'wall', ang);
    addBox(0, 0, 23.0, 58, 5.4, 1.4, false, 'wall', 0);
    addBox(-14.5, 5.4, -1.0, 1.7, 0.35, 56, false, 'accent', -ang);
    addBox(14.5, 5.4, -1.0, 1.7, 0.35, 56, false, 'blue', ang);
    addBox(0, 5.4, 23.0, 58, 0.35, 1.7, false, 'accent', 0);

    addBox(0, 0, 0, 3.2, 2.2, 3.2, true, 'crate');
    addBox(0, 0, -3.2, 1.6, 3.2, 1.6, false, 'accent');
    addBox(-5.2, 0, 5.2, 1.6, 3.2, 1.6, false, 'blue');
    addBox(5.2, 0, 5.2, 1.6, 3.2, 1.6, false, 'wall');

    addBox(-6.5, 0, 11.5, 3.2, 1.8, 1.4, true, 'crate', -0.4);
    addBox(6.5, 0, 11.5, 3.2, 1.8, 1.4, true, 'crate', 0.4);
    addBox(0, 0, 15.0, 3.2, 1.45, 2.2, true, 'wood');
    addBox(-4.8, 0, -7.2, 2.0, 1.3, 2.0, true, 'crate');
    addBox(4.8, 0, -7.2, 2.0, 1.3, 2.0, true, 'crate');

    world.spawnsSun = [{ x: -4.2, y: 0, z: -13 }, { x: -2.0, y: 0, z: -14 }, { x: 0, y: 0, z: -14.5 }, { x: 2.0, y: 0, z: -14 }, { x: 4.2, y: 0, z: -13 }];
    world.spawnsMoon = [{ x: -16, y: 0, z: 18.5 }, { x: -8, y: 0, z: 19.2 }, { x: 0, y: 0, z: 19.2 }, { x: 8, y: 0, z: 19.2 }, { x: 16, y: 0, z: 18.5 }];
  } else if (cfg.id === 'candy_neon') {
    addBox(-13.5, 0, 0, 3.6, 3.8, 11, false, 'wall');
    addBox(-13.5, 3.8, 0, 4.0, 0.5, 11.4, false, 'accent');
    addBox(13.5, 0, 0, 3.6, 3.8, 11, false, 'blue');
    addBox(13.5, 3.8, 0, 4.0, 0.5, 11.4, false, 'accent');

    addBox(0, 0, 0, 3.2, 1.6, 3.2, true, 'crate');
    addBox(0, 1.6, 0, 1.6, 1.0, 1.6, true, 'accent');

    addBox(-23, 0, -11, 2.5, 2.0, 2.5, true, 'crate');
    addBox(23, 0, 11, 2.5, 2.0, 2.5, true, 'crate');
    addBox(-19.5, 0, 11.5, 5.2, 2.6, 1.6, false, 'blue');
    addBox(19.5, 0, -11.5, 5.2, 2.6, 1.6, false, 'wall');
    addBox(-11, 0, -15, 2.0, 1.3, 2.0, true, 'wood');
    addBox(11, 0, 15, 2.0, 1.3, 2.0, true, 'wood');

    world.spawnsSun = [{ x: -22, y: 0, z: -20 }, { x: -12, y: 0, z: -20 }, { x: 0, y: 0, z: -20 }, { x: 12, y: 0, z: -20 }, { x: 22, y: 0, z: -20 }];
    world.spawnsMoon = [{ x: 22, y: 0, z: 20 }, { x: 12, y: 0, z: 20 }, { x: 0, y: 0, z: 20 }, { x: -12, y: 0, z: 20 }, { x: -22, y: 0, z: 20 }];
  } else if (cfg.id === 'glass_hall') {
    [-16, -6, 6, 16].forEach((gx) => {
      addBox(gx, 0, -6, 1.1, 3.8, 1.1, false, 'blue');
      addBox(gx, 0, 6, 1.1, 3.8, 1.1, false, 'blue');
    });
    addBox(-11, 0, -6, 8.6, 2.8, 0.22, true, 'glass');
    addBox(0, 0, -6, 10.6, 2.8, 0.22, true, 'glass');
    addBox(11, 0, -6, 8.6, 2.8, 0.22, true, 'glass');
    addBox(-11, 0, 6, 8.6, 2.8, 0.22, true, 'glass');
    addBox(0, 0, 6, 10.6, 2.8, 0.22, true, 'glass');
    addBox(11, 0, 6, 8.6, 2.8, 0.22, true, 'glass');
    addBox(-6, 0, 0, 0.22, 2.8, 10.6, true, 'glass');
    addBox(6, 0, 0, 0.22, 2.8, 10.6, true, 'glass');

    addBox(0, 0, 0, 2.8, 1.4, 2.8, true, 'crate');
    addBox(-16, 0, -14, 5.2, 2.6, 1.6, false, 'wall');
    addBox(16, 0, 14, 5.2, 2.6, 1.6, false, 'wall');
    addBox(14, 0, -14, 2.4, 1.5, 2.4, true, 'wood');
    addBox(-14, 0, 14, 2.4, 1.5, 2.4, true, 'wood');

    world.spawnsSun = [{ x: -22, y: 0, z: -19 }, { x: -12, y: 0, z: -19 }, { x: 0, y: 0, z: -19 }, { x: 12, y: 0, z: -19 }, { x: 22, y: 0, z: -19 }];
    world.spawnsMoon = [{ x: 22, y: 0, z: 19 }, { x: 12, y: 0, z: 19 }, { x: 0, y: 0, z: 19 }, { x: -12, y: 0, z: 19 }, { x: -22, y: 0, z: 19 }];
  } else if (cfg.id === 'corridor') {
    [-26, -10, 10, 26].forEach((px, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      addBox(px, 0, side * 6.5, 3.2, 3.8, 6.2, false, 'wall');
      addBox(px, 3.8, side * 6.5, 3.5, 0.4, 6.5, false, idx % 2 === 0 ? 'accent' : 'blue');
      addBox(px, 0, -side * 10.2, 2.4, 1.6, 2.4, true, 'crate');
    });

    addBox(0, 0, 0, 3.0, 1.5, 3.0, true, 'wood');
    addBox(-6, 0, -3.5, 0.28, 2.3, 4.0, true, 'wallbang_glass');
    addBox(6, 0, 3.5, 0.28, 2.3, 4.0, true, 'wallbang_glass');
    addBox(-31, 0, 0, 2.2, 1.4, 4.4, true, 'crate');
    addBox(31, 0, 0, 2.2, 1.4, 4.4, true, 'crate');

    world.spawnsSun = [{ x: -37, y: 0, z: -9 }, { x: -37, y: 0, z: -4.5 }, { x: -37, y: 0, z: 0 }, { x: -37, y: 0, z: 4.5 }, { x: -37, y: 0, z: 9 }];
    world.spawnsMoon = [{ x: 37, y: 0, z: 9 }, { x: 37, y: 0, z: 4.5 }, { x: 37, y: 0, z: 0 }, { x: 37, y: 0, z: -4.5 }, { x: 37, y: 0, z: -9 }];
  } else if (cfg.id === 'neon_vault') {
    addBox(-12, 0, 0, 3.4, 3.8, 10.5, false, 'wall');
    addBox(12, 0, 0, 3.4, 3.8, 10.5, false, 'wall');
    addBox(-12, 3.8, 0, 3.7, 0.45, 10.8, false, 'accent');
    addBox(12, 3.8, 0, 3.7, 0.45, 10.8, false, 'blue');

    addBox(0, 0, 0, 3.6, 1.4, 3.6, true, 'crate');
    addBox(0, 1.4, 0, 1.8, 0.9, 1.8, true, 'accent');

    addBox(-5.8, 0, -5.0, 4.4, 2.4, 0.28, true, 'wallbang_glass');
    addBox(5.8, 0, 5.0, 4.4, 2.4, 0.28, true, 'wallbang_glass');

    addBox(-22.5, 0, -10.5, 4.8, 2.6, 1.6, false, 'blue');
    addBox(22.5, 0, 10.5, 4.8, 2.6, 1.6, false, 'accent');
    addBox(-22, 0, 10, 2.4, 1.5, 2.4, true, 'wood');
    addBox(22, 0, -10, 2.4, 1.5, 2.4, true, 'wood');
    addBox(0, 0, -13, 2.2, 1.3, 2.2, true, 'crate');
    addBox(0, 0, 13, 2.2, 1.3, 2.2, true, 'crate');

    world.spawnsSun = [{ x: -22, y: 0, z: -20 }, { x: -11, y: 0, z: -20 }, { x: 0, y: 0, z: -20 }, { x: 11, y: 0, z: -20 }, { x: 22, y: 0, z: -20 }];
    world.spawnsMoon = [{ x: 22, y: 0, z: 20 }, { x: 11, y: 0, z: 20 }, { x: 0, y: 0, z: 20 }, { x: -11, y: 0, z: 20 }, { x: -22, y: 0, z: 20 }];
  } else if (cfg.id === 'bunker_split') {
    addBox(-14, 0, -6, 8.5, 3.4, 1.6, false, 'wall');
    addBox(14, 0, 6, 8.5, 3.4, 1.6, false, 'wall');
    addBox(-14, 3.4, -6, 8.8, 0.38, 1.9, false, 'accent');
    addBox(14, 3.4, 6, 8.8, 0.38, 1.9, false, 'blue');
    addBox(-14, 0, 7, 1.6, 3.4, 9.0, false, 'wall');
    addBox(14, 0, -7, 1.6, 3.4, 9.0, false, 'wall');

    addBox(0, 0, -5.0, 5.4, 2.3, 0.28, true, 'wallbang_glass');
    addBox(0, 0, 5.0, 5.4, 2.3, 0.28, true, 'wallbang_glass');

    addBox(0, 0, 0, 2.6, 1.4, 2.6, true, 'crate');
    addBox(-24, 0, 0, 2.6, 1.6, 2.6, true, 'wood');
    addBox(24, 0, 0, 2.6, 1.6, 2.6, true, 'wood');
    addBox(-4, 0, -14, 2.2, 1.4, 2.2, true, 'crate');
    addBox(4, 0, 14, 2.2, 1.4, 2.2, true, 'crate');

    world.spawnsSun = [{ x: -23, y: 0, z: -20 }, { x: -12, y: 0, z: -20 }, { x: 0, y: 0, z: -20 }, { x: 12, y: 0, z: -20 }, { x: 23, y: 0, z: -20 }];
    world.spawnsMoon = [{ x: 23, y: 0, z: 20 }, { x: 12, y: 0, z: 20 }, { x: 0, y: 0, z: 20 }, { x: -12, y: 0, z: 20 }, { x: -23, y: 0, z: 20 }];
  } else if (cfg.id === 'sky_bridge') {
    addVisualSlopeRamp(-5.0, 5.0, -14.5, -6.5, 0, 2.6, 'z', 'wood');
    addVisualSlopeRamp(-5.0, 5.0, 6.5, 14.5, 2.6, 0, 'z', 'wood');
    addDeck(0, 2.6, 0, 14, 13, 'blue');
    addDeck(-14, 2.6, 0, 10, 9, 'accent');
    addDeck(14, 2.6, 0, 10, 9, 'accent');

    addBox(-3.6, 2.6, 0, 2.8, 2.0, 0.28, true, 'wallbang_glass');
    addBox(3.6, 2.6, 0, 2.8, 2.0, 0.28, true, 'wallbang_glass');

    addBox(-20, 0, -10.5, 3.0, 3.0, 2.0, false, 'wall');
    addBox(20, 0, 10.5, 3.0, 3.0, 2.0, false, 'wall');
    addBox(-20, 0, 10, 2.4, 1.5, 2.4, true, 'crate');
    addBox(20, 0, -10, 2.4, 1.5, 2.4, true, 'crate');
    addBox(0, 2.6, 0, 1.8, 1.1, 1.8, true, 'crate');

    world.spawnsSun = [{ x: -22, y: 0, z: -18.5 }, { x: -11, y: 0, z: -18.5 }, { x: 0, y: 0, z: -18.5 }, { x: 11, y: 0, z: -18.5 }, { x: 22, y: 0, z: -18.5 }];
    world.spawnsMoon = [{ x: 22, y: 0, z: 18.5 }, { x: 11, y: 0, z: 18.5 }, { x: 0, y: 0, z: 18.5 }, { x: -11, y: 0, z: 18.5 }, { x: -22, y: 0, z: 18.5 }];
  } else {
    // yard (default 3-lane)
    [-12.5, 12.5].forEach((x, idx) => {
      const siteMat = idx === 0 ? 'accent' : 'blue';
      addBox(x, 0, 0, 4.2, 3.6, 11.0, false, 'wall');
      addBox(x, 3.6, 0, 4.5, 0.55, 11.3, false, siteMat);
      addBox(x - 1.5, 0, -11, 4.5, 2.5, 1.8, false, 'wall');
      addBox(x + 1.5, 0, 11, 4.5, 2.5, 1.8, false, 'wall');
    });

    addBox(0, 0, 0, 3.2, 1.7, 3.2, true, 'crate');
    addBox(0, 1.7, 0, 1.6, 1.1, 1.6, true, 'accent');
    addBox(-22, 0, -15.5, 6.2, 2.8, 1.8, false, 'wall');
    addBox(-22, 2.8, -15.5, 6.4, 0.4, 2.0, false, 'accent');
    addBox(22, 0, 15.5, 6.2, 2.8, 1.8, false, 'wall');
    addBox(22, 2.8, 15.5, 6.4, 0.4, 2.0, false, 'blue');
    addBox(-5, 0, -13.5, 2.2, 1.5, 2.2, true, 'crate');
    addBox(5, 0, 13.5, 2.2, 1.5, 2.2, true, 'crate');
    addBox(-19.5, 0, 9.5, 2.0, 1.2, 2.0, true, 'wood');
    addBox(19.5, 0, -9.5, 2.0, 1.2, 2.0, true, 'wood');

    if (hdEnabled) {
      batches.accent.push({ x: -12.5, y: 2.8, z: -5.6, w: 4.5, h: 0.25, d: 0.35 });
      batches.blue.push({ x: 12.5, y: 2.8, z: 5.6, w: 4.5, h: 0.25, d: 0.35 });
    }

    world.spawnsSun = [{ x: -24, y: 0, z: -20 }, { x: -16, y: 0, z: -20 }, { x: 0, y: 0, z: -20 }, { x: 16, y: 0, z: -20 }, { x: 24, y: 0, z: -20 }];
    world.spawnsMoon = [{ x: 24, y: 0, z: 20 }, { x: 16, y: 0, z: 20 }, { x: 0, y: 0, z: 20 }, { x: -16, y: 0, z: 20 }, { x: -24, y: 0, z: 20 }];
  }

  // Unique non-colliding architectural & thematic props per map (merged into batches -> fast!)
  const p = (x, y, z, w, h, d, k = 'accent') => (batches[k] || batches.wall).push({ x, y, z, w, h, d });
  if (cfg.id === 'yard') {
    p(-12.5, 4.15, -5.0, 0.35, 5.2, 0.35, 'wood'); p(-12.5, 7.6, -5.0, 3.8, 1.8, 0.18, 'accent');
    p(12.5, 4.15, -5.0, 0.35, 5.2, 0.35, 'wood'); p(12.5, 7.6, -5.0, 3.8, 1.8, 0.18, 'blue');
  } else if (cfg.id === 'maze') {
    p(-28, 0, -20, 2.2, 7.2, 2.2, 'wood'); p(-28, 6.2, -20, 6.5, 2.5, 6.5, 'blue');
    p(28, 0, -18, 2.2, 8.0, 2.2, 'wood'); p(28, 7.0, -18, 6.8, 2.6, 6.8, 'blue');
  } else if (cfg.id === 'tower') {
    p(-12, 5.6, 11, 0.9, 10.0, 0.9, 'accent'); p(12, 5.6, 11, 0.9, 10.0, 0.9, 'blue');
    p(0, 13.5, 11, 26.0, 0.6, 0.6, 'wall');
  } else if (cfg.id === 'triangle') {
    p(0, 0, -28, 3.0, 14.0, 3.0, 'accent'); p(-20, 0, -18, 2.4, 9.0, 2.4, 'blue'); p(20, 0, -18, 2.4, 9.0, 2.4, 'wall');
  } else if (cfg.id === 'candy_neon') {
    p(-13, 4.3, -5, 1.0, 6.2, 1.0, 'blue'); p(13, 4.3, -5, 1.0, 6.2, 1.0, 'wall');
    p(0, 9.8, -5, 27.0, 1.1, 1.1, 'accent');
    p(-24, 0, -20, 1.6, 8.5, 1.6, 'wood'); p(-24, 8.2, -20, 4.6, 4.6, 1.4, 'wall');
    p(24, 0, -20, 1.6, 8.5, 1.6, 'wood'); p(24, 8.2, -20, 4.6, 4.6, 1.4, 'blue');
  } else if (cfg.id === 'glass_hall') {
    [-16, 0, 16].forEach((gx) => p(gx, 7.6, 0, 0.9, 0.6, 46, 'wall'));
    [-12, 12].forEach((gz) => p(0, 7.6, gz, 58, 0.6, 0.9, 'accent'));
  } else if (cfg.id === 'corridor') {
    [-26, -10, 10, 26].forEach((px) => p(px, 6.8, 0, 1.2, 0.9, 30, 'wall'));
    p(0, 7.2, -13, 82, 0.7, 0.7, 'accent'); p(0, 7.2, 13, 82, 0.7, 0.7, 'accent');
  } else if (cfg.id === 'neon_vault') {
    p(-12, 4.2, -5, 1.2, 7.0, 1.2, 'blue'); p(12, 4.2, -5, 1.2, 7.0, 1.2, 'blue');
    p(0, 10.5, -5, 25.2, 0.9, 1.2, 'accent');
  } else if (cfg.id === 'bunker_split') {
    p(-26, 0, -19, 3.6, 9.0, 3.6, 'wall'); p(-26, 9.0, -19, 5.0, 0.9, 5.0, 'accent');
    p(26, 0, -19, 1.0, 12.0, 1.0, 'blue');
  } else if (cfg.id === 'sky_bridge') {
    p(-14, 2.6, -4.5, 1.0, 9.5, 1.0, 'wall'); p(14, 2.6, -4.5, 1.0, 9.5, 1.0, 'wall');
    p(0, 11.4, -4.5, 29.0, 0.7, 0.7, 'accent');
  }

  // Soft blob shadows under courtyard crates (zero shadow-map overhead)
  if (shadowPads.length > 0) {
    const padMat = new THREE.MeshBasicMaterial({ map: getSoftBlobShadowTexture(THREE), transparent: true, depthWrite: false, opacity: 0.72 });
    shadowPads.forEach((sp) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.d), padMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(sp.x, 0.015, sp.z);
      world.group.add(m);
    });
  }

  // Flush merged batches -> compact draw calls (< 60 total)
  const matMap = { wall: matWall, crate: matCrate, accent: matAccent, blue: matBlue, wood: matWood, frosted: matFrosted };
  Object.keys(batches).forEach((k) => {
    if (batches[k].length === 0) return;
    const mesh = new THREE.Mesh(mergeBoxSpecs(THREE, batches[k]), matMap[k]);
    world.group.add(mesh);
  });

  world.spawnsFfa = [
    ...world.spawnsSun,
    ...world.spawnsMoon
  ];
  if (cfg.id !== 'corridor' && cfg.id !== 'triangle') {
    world.spawnsFfa.push({ x: -bx * 0.36, y: 0, z: 0 }, { x: bx * 0.36, y: 0, z: 0 });
  } else if (cfg.id === 'corridor') {
    world.spawnsFfa.push({ x: -20, y: 0, z: 0 }, { x: 20, y: 0, z: 0 });
  }
  world.safeFallback = world.spawnsSun[2] || { x: 0, y: 0.1, z: 0 };

  buildBuyBarriers(THREE, world, cfg);

  scene.add(world.group);
  return world;
}

function makeBarrierTexture(THREE, team) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const isSun = team === 'sun';
  const rgb = isSun ? '56, 189, 248' : '251, 146, 60';
  const bright = isSun ? '#bae6fd' : '#fed7aa';

  // Translucent tactical energy base (frosted/tinted enough to feel solid & block enemy peek)
  ctx.fillStyle = `rgba(${rgb}, 0.34)`;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle diagonal scan bands
  ctx.fillStyle = `rgba(${rgb}, 0.16)`;
  for (let i = -256; i < 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i + 12, 0);
    ctx.lineTo(i - 244, 256); ctx.lineTo(i - 256, 256);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp hex/grid energy lattice
  ctx.strokeStyle = `rgba(${rgb}, 0.78)`;
  ctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 32) {
    ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(256, g); ctx.stroke();
  }

  // Diamond cross-accents
  ctx.strokeStyle = bright;
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 32, y + 6);
      ctx.lineTo(x + 58, y + 32);
      ctx.lineTo(x + 32, y + 58);
      ctx.lineTo(x + 6, y + 32);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildBuyBarriers(THREE, world, cfg) {
  const group = new THREE.Group();
  group.visible = false;
  world.buyBarriersGroup = group;
  world.buyBarrierBoxes = [];
  world.group.add(group);

  const bnd = world.bounds;
  if (!bnd || !world.spawnsSun.length || !world.spawnsMoon.length) return;

  const wallH = 5.4;
  const wallT = 0.28;
  const latPad = 3.6;
  const frontPad = 3.8;
  const backPad = 3.2;

  const addBarrierWall = (cx, cz, w, d, team, mat, trimMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), mat);
    mesh.position.set(cx, wallH * 0.5, cz);
    mesh.renderOrder = 6;
    group.add(mesh);

    // Glowing floor edge strip + top cap trim for crisp visual read
    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.12, d + 0.04), trimMat);
    baseTrim.position.set(cx, 0.06, cz);
    baseTrim.renderOrder = 7;
    group.add(baseTrim);

    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.10, d + 0.04), trimMat);
    topTrim.position.set(cx, wallH - 0.05, cz);
    topTrim.renderOrder = 7;
    group.add(topTrim);

    const box = {
      minX: cx - w * 0.5, maxX: cx + w * 0.5,
      minY: 0, maxY: wallH,
      minZ: cz - d * 0.5, maxZ: cz + d * 0.5,
      thin: false,
      glass: false,
      buyBarrier: true,
      team,
      broken: true // Inactive until Arena Strike buy phase enables it
    };
    world.boxes.push(box);
    world.buyBarrierBoxes.push(box);
  };

  const makeTeamMats = (team) => {
    const tex = makeBarrierTexture(THREE, team);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const trimMat = new THREE.MeshBasicMaterial({
      color: team === 'sun' ? '#38bdf8' : '#fb923c',
      transparent: true,
      opacity: 0.92
    });
    return { mat, trimMat };
  };

  const teams = [
    { id: 'sun', spawns: world.spawnsSun },
    { id: 'moon', spawns: world.spawnsMoon }
  ];

  teams.forEach(({ id, spawns }) => {
    const { mat, trimMat } = makeTeamMats(id);
    let sMinX = Infinity, sMaxX = -Infinity, sMinZ = Infinity, sMaxZ = -Infinity, sumX = 0, sumZ = 0;
    spawns.forEach((sp) => {
      if (sp.x < sMinX) sMinX = sp.x;
      if (sp.x > sMaxX) sMaxX = sp.x;
      if (sp.z < sMinZ) sMinZ = sp.z;
      if (sp.z > sMaxZ) sMaxZ = sp.z;
      sumX += sp.x; sumZ += sp.z;
    });
    const avgX = sumX / spawns.length;
    const avgZ = sumZ / spawns.length;

    if (cfg.id === 'corridor') {
      const isNegX = avgX < 0;
      const wallX = isNegX ? Math.min(bnd.maxX - 4, sMaxX + frontPad) : Math.max(bnd.minX + 4, sMinX - frontPad);
      const spanZ = Math.max(4, bnd.maxZ - bnd.minZ);
      addBarrierWall(wallX, (bnd.minZ + bnd.maxZ) * 0.5, wallT, spanZ, id, mat, trimMat);
      return;
    }

    const isNegZ = avgZ < 0;
    const frontZ = isNegZ
      ? Math.min(bnd.maxZ - 4, sMaxZ + frontPad)
      : Math.max(bnd.minZ + 4, sMinZ - frontPad);
    const backZ = isNegZ
      ? Math.max(bnd.minZ + 0.2, sMinZ - backPad)
      : Math.min(bnd.maxZ - 0.2, sMaxZ + backPad);
    const leftX = Math.max(bnd.minX + 0.2, sMinX - latPad);
    const rightX = Math.min(bnd.maxX - 0.2, sMaxX + latPad);
    const spanX = Math.max(3, rightX - leftX);
    const midX = (leftX + rightX) * 0.5;
    const zLo = Math.min(frontZ, backZ);
    const zHi = Math.max(frontZ, backZ);
    const spanZ = Math.max(3, zHi - zLo);
    const midZ = (zLo + zHi) * 0.5;

    // Front wall facing center
    addBarrierWall(midX, frontZ, spanX, wallT, id, mat, trimMat);
    // Side walls if not already hugging outer map enclosure
    if (leftX > bnd.minX + 0.7) {
      addBarrierWall(leftX, midZ, wallT, spanZ, id, mat, trimMat);
    }
    if (rightX < bnd.maxX - 0.7) {
      addBarrierWall(rightX, midZ, wallT, spanZ, id, mat, trimMat);
    }
    // Back wall if spawn sits forward of the outer enclosure (e.g. Triangle Arena)
    const needsBack = isNegZ ? (backZ > bnd.minZ + 0.8) : (backZ < bnd.maxZ - 0.8);
    if (needsBack) {
      addBarrierWall(midX, backZ, spanX, wallT, id, mat, trimMat);
    }
  });
}

// ===== src/render/fxPool.js =====
// Pooled tracers, dust puffs/sparks (max 40), glass shards (max 36), and bullet-hole decals (max 40) to avoid GC spikes.

const MAX_FX_PARTICLES = 40;
const MAX_FX_DECALS = 40;
const MAX_GLASS_SHARDS = 36;

class FxPool {
  constructor(THREE, scene, perfMonitor) {
    this.THREE = THREE;
    this.scene = scene;
    this.perf = perfMonitor;
    this.particles = [];
    this.shards = [];
    this.shardIdx = 0;
    this.tracers = [];
    this.decals = [];
    this.decalIdx = 0;
    this.barrierRings = [];
    this.barrierRingIdx = 0;

    const pGeo = new THREE.BoxGeometry(0.065, 0.065, 0.065);
    for (let i = 0; i < MAX_FX_PARTICLES; i++) {
      const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: '#d6c7b2', transparent: true, opacity: 0.85 }));
      m.visible = false;
      scene.add(m);
      this.particles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
    }

    const sGeo = new THREE.BoxGeometry(0.16, 0.20, 0.03);
    const sMat = new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.78 });
    for (let i = 0; i < MAX_GLASS_SHARDS; i++) {
      const m = new THREE.Mesh(sGeo, sMat);
      m.visible = false;
      scene.add(m);
      this.shards.push({ mesh: m, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, life: 0, maxLife: 0.55 });
    }

    const dGeo = new THREE.PlaneGeometry(0.14, 0.14);
    const dMat = new THREE.MeshBasicMaterial({ color: '#09090b', side: THREE.DoubleSide, depthWrite: false, transparent: true, opacity: 0.88 });
    for (let i = 0; i < MAX_FX_DECALS; i++) {
      const m = new THREE.Mesh(dGeo, dMat);
      m.visible = false;
      scene.add(m);
      this.decals.push(m);
    }

    const rGeo = new THREE.RingGeometry(0.08, 0.15, 20);
    for (let i = 0; i < 16; i++) {
      const rm = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      }));
      rm.visible = false;
      rm.renderOrder = 8;
      scene.add(rm);
      this.barrierRings.push({ mesh: rm, life: 0, maxLife: 0.45, baseScale: 1.0 });
    }

    for (let i = 0; i < 16; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -1)
      ]);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.8 }));
      line.visible = false;
      scene.add(line);
      this.tracers.push({ line, life: 0 });
    }
  }

  spawnTracer(ax, ay, az, bx, by, bz, color = '#fde047') {
    for (let i = 0; i < this.tracers.length; i++) {
      const t = this.tracers[i];
      if (t.life <= 0) {
        const pos = t.line.geometry.attributes.position;
        pos.setXYZ(0, ax, ay, az);
        pos.setXYZ(1, bx, by, bz);
        pos.needsUpdate = true;
        t.line.material.color.set(color || '#fde047');
        t.line.visible = true;
        t.life = 0.08;
        return;
      }
    }
  }

  spawnImpact(x, y, z, color = '#d6c7b2', count = 5) {
    const cap = Math.min(MAX_FX_PARTICLES, this.perf ? this.perf.getMaxParticles() : MAX_FX_PARTICLES);
    if (cap <= 0) return;
    let spawned = 0;
    for (let i = 0; i < cap && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life <= 0) {
        p.mesh.position.set(x, y, z);
        p.mesh.material.color.set(color);
        p.mesh.material.opacity = 0.9;
        p.mesh.scale.setScalar(0.8 + Math.random() * 0.7);
        p.mesh.visible = true;
        p.vx = (Math.random() - 0.5) * 4.2;
        p.vy = 0.8 + Math.random() * 3.0;
        p.vz = (Math.random() - 0.5) * 4.2;
        p.maxLife = 0.26 + Math.random() * 0.16;
        p.life = p.maxLife;
        spawned++;
      }
    }
  }

  spawnGlassShards(box, count = 8) {
    const cap = this.perf ? this.perf.getMaxParticles() : MAX_FX_PARTICLES;
    if (cap <= 0) return;
    const effCount = Math.min(count, Math.max(2, Math.round(cap * 0.3)));
    const cx = box.cx !== undefined ? box.cx : (box.minX + box.maxX) * 0.5;
    const cy = (box.minY + box.maxY) * 0.5;
    const cz = box.cz !== undefined ? box.cz : (box.minZ + box.maxZ) * 0.5;
    const sx = Math.max(0.4, (box.maxX - box.minX) * 0.7);
    const sy = Math.max(0.4, (box.maxY - box.minY) * 0.7);
    const sz = Math.max(0.2, (box.maxZ - box.minZ) * 0.7);
    for (let i = 0; i < effCount; i++) {
      const s = this.shards[this.shardIdx % MAX_GLASS_SHARDS];
      this.shardIdx++;
      s.mesh.position.set(
        cx + (Math.random() - 0.5) * sx,
        cy + (Math.random() - 0.5) * sy,
        cz + (Math.random() - 0.5) * sz
      );
      s.mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      s.mesh.scale.setScalar(0.75 + Math.random() * 0.85);
      s.mesh.visible = true;
      s.vx = (Math.random() - 0.5) * 5.2;
      s.vy = 0.5 + Math.random() * 3.2;
      s.vz = (Math.random() - 0.5) * 5.2;
      s.rx = (Math.random() - 0.5) * 12;
      s.ry = (Math.random() - 0.5) * 12;
      s.maxLife = 0.42 + Math.random() * 0.22;
      s.life = s.maxLife;
    }
  }

  spawnDecal(x, y, z, nx = 0, ny = 0, nz = 1, scale = 1.0) {
    if (this.perf && this.perf.getEffectsLevel() === 'low') return;
    const d = this.decals[this.decalIdx % MAX_FX_DECALS];
    this.decalIdx++;
    d.position.set(x + nx * 0.02, y + ny * 0.02, z + nz * 0.02);
    d.lookAt(x + nx * 2, y + ny * 2, z + nz * 2);
    d.scale.setScalar(Math.max(0.55, Math.min(2.2, scale)));
    d.visible = true;
  }

  spawnBarrierImpact(x, y, z, nx = 0, ny = 0, nz = 1, color = '#38bdf8', scale = 1.0) {
    if (!this.barrierRings || !this.barrierRings.length) return;
    const r = this.barrierRings[this.barrierRingIdx % this.barrierRings.length];
    this.barrierRingIdx++;
    r.mesh.position.set(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03);
    r.mesh.lookAt(x + nx * 2, y + ny * 2, z + nz * 2);
    r.mesh.material.color.set(color);
    r.mesh.material.opacity = 0.95;
    r.baseScale = Math.max(0.6, Math.min(2.4, scale));
    r.mesh.scale.setScalar(r.baseScale * 0.65);
    r.mesh.visible = true;
    r.maxLife = 0.48;
    r.life = r.maxLife;
  }

  clearBarrierImpacts() {
    if (!this.barrierRings) return;
    for (let i = 0; i < this.barrierRings.length; i++) {
      this.barrierRings[i].life = 0;
      this.barrierRings[i].mesh.visible = false;
    }
  }

  update(dt) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 10 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.material.opacity = Math.max(0, (p.life / p.maxLife) * 0.9);
        if (p.life <= 0) p.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      if (s.life > 0) {
        s.life -= dt;
        s.vy -= 12 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y = Math.max(0.05, s.mesh.position.y + s.vy * dt);
        s.mesh.position.z += s.vz * dt;
        s.mesh.rotation.x += s.rx * dt;
        s.mesh.rotation.y += s.ry * dt;
        if (s.life <= 0) s.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.tracers.length; i++) {
      const t = this.tracers[i];
      if (t.life > 0) {
        t.life -= dt;
        if (t.life <= 0) t.line.visible = false;
      }
    }
    if (this.barrierRings) {
      for (let i = 0; i < this.barrierRings.length; i++) {
        const r = this.barrierRings[i];
        if (r.life > 0) {
          r.life -= dt;
          const p = 1 - Math.max(0, r.life / r.maxLife);
          r.mesh.scale.setScalar(r.baseScale * (0.65 + p * 2.1));
          r.mesh.material.opacity = Math.max(0, (1 - p) * 0.92);
          if (r.life <= 0) r.mesh.visible = false;
        }
      }
    }
  }
}

// ===== src/game/combat.js =====
// Unified crisp bhop movement, generous hitboxes, fair spread, damage multipliers, armor, and hitscan resolution.

function getMovementRules(_ruleset) {
  return {
    jumpVel: 6.8,
    jumpCooldown: 0.32,
    airControl: 1.0,
    landSlowTime: 0,
    landSlowMult: 1.0,
    walkMult: 0.62,
    crouchMult: 0.55,
    headHitboxScale: 1.32,
    aimAssist: 0.32
  };
}

function computeSpreadDegrees(weapon, state, _ruleset) {
  if (weapon.fireMode === 'melee') return 0;
  // Smooth crisp accuracy while moving & bunnyhopping; tiny spray bloom only
  return Math.min(1.4, state.sprayCount * 0.11);
}

function applySpreadToDir(dx, dy, dz, spreadDeg) {
  if (spreadDeg <= 0.001) return [dx, dy, dz];
  const rad = (spreadDeg * Math.PI) / 180;
  const rx = (Math.random() - 0.5) * 2 * rad;
  const ry = (Math.random() - 0.5) * 2 * rad;
  const nx = dx + rx;
  const ny = dy + ry;
  const nz = dz - (Math.abs(rx) + Math.abs(ry)) * 0.1;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function computeShotDamage(weapon, zone, dist, passedThin, _ruleset, _mode, oneShot, isHeavy = false, penMult = undefined) {
  if (oneShot) return 999;

  const dmgTable = isHeavy && weapon.heavyDamage ? weapon.heavyDamage : weapon.damage;
  let raw = dmgTable[zone] ?? dmgTable.body;

  // Range falloff
  if (weapon.falloff && dist > weapon.falloff.start) {
    const t = Math.min(1, (dist - weapon.falloff.start) / Math.max(1, weapon.falloff.end - weapon.falloff.start));
    const mult = 1 - t * (1 - weapon.falloff.minMult);
    raw *= mult;
  }

  if (passedThin) {
    raw *= (typeof penMult === 'number' ? penMult : (weapon.penetration ?? 0.5));
  }

  return Math.max(1, Math.round(raw));
}

function applyDamageToTarget(target, dmg, _zone, _mode, _ruleset, _oneShot) {
  if (!target.alive) return { killed: false, applied: 0 };

  let remaining = dmg;

  // Sniper Shooter bonus HP takes damage first
  if (target.bonusHp > 0) {
    const absorb = Math.min(target.bonusHp, remaining);
    target.bonusHp -= absorb;
    remaining -= absorb;
  }

  // Arena Strike armor absorbs 60% until depleted
  if (remaining > 0 && target.armor > 0) {
    const absorbed = Math.min(target.armor, Math.round(remaining * 0.6));
    target.armor -= absorbed;
    remaining -= absorbed;
    if (target.armor <= 0) {
      target.armor = 0;
      target.armorId = null;
    }
  }

  let nextHp = target.hp - remaining;

  target.hp = Math.max(0, nextHp);
  target.lastDamagedAt = performance.now();

  if (target.hp <= 0) {
    target.alive = false;
    return { killed: true, applied: dmg };
  }
  return { killed: false, applied: dmg };
}

function fireHitscanRay(origin, dir, shooter, actors, world, weapon, ruleset, mode, oneShot, isHeavy = false) {
  const maxRange = weapon.fireMode === 'melee' ? (isHeavy ? 2.6 : 2.3) : 180;
  const worldHit = raycastWorld(origin.x, origin.y, origin.z, dir[0], dir[1], dir[2], world, maxRange);
  const headScale = 1.32;

  let best = null;
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    if (a.id === shooter.id || !a.alive) continue;
    if (mode === 'arena_strike' && a.team === shooter.team) continue; // No friendly fire
    const hit = raycastActorHit(origin.x, origin.y, origin.z, dir[0], dir[1], dir[2], a, worldHit.maxDist, headScale);
    if (hit && (!best || hit.dist < best.dist)) {
      best = hit;
    }
  }

  if (best) {
    const passedThin = worldHit.passedThin && worldHit.hitWallDist > 0 && worldHit.hitWallDist < best.dist;
    const dmg = computeShotDamage(weapon, best.zone, best.dist, passedThin, ruleset, mode, oneShot, isHeavy, worldHit.penMult);
    return {
      hitActor: best.actor,
      zone: best.zone,
      dist: best.dist,
      passedThin,
      dmg,
      hitGlassBoxes: worldHit.hitGlassBoxes || [],
      endPos: {
        x: origin.x + dir[0] * best.dist,
        y: origin.y + dir[1] * best.dist,
        z: origin.z + dir[2] * best.dist
      }
    };
  }

  const endD = worldHit.hitWallDist > 0 ? worldHit.hitWallDist : Math.min(80, worldHit.maxDist);
  return {
    hitActor: null,
    dist: endD,
    hitWall: worldHit.hitWallDist > 0,
    hitBuyBarrier: Boolean(worldHit.hitBuyBarrier),
    hitWallBox: worldHit.hitWallBox || null,
    hitGlassBoxes: worldHit.hitGlassBoxes || [],
    endPos: {
      x: origin.x + dir[0] * endD,
      y: origin.y + dir[1] * endD,
      z: origin.z + dir[2] * endD
    }
  };
}

// ===== src/game/hud.js =====
// Multi-touch pointer HUD, customizable crosshair, kill marker SVG, personal kill feed, and closed-by-default Stats panel.

function renderKillMarkerSvg(shape, color = '#f59e0b', size = 48) {
  const shapes = {
    star_burst: `<polygon points="24,2 29,16 44,16 32,25 36,40 24,31 12,40 16,25 4,16 19,16" fill="${color}"/>`,
    skull: `<circle cx="24" cy="20" r="13" fill="${color}"/><rect x="17" y="29" width="14" height="9" rx="2" fill="${color}"/><circle cx="19" cy="19" r="3" fill="#0b1020"/><circle cx="29" cy="19" r="3" fill="#0b1020"/>`,
    crosshair: `<circle cx="24" cy="24" r="14" stroke="${color}" stroke-width="4" fill="none"/><line x1="24" y1="4" x2="24" y2="44" stroke="${color}" stroke-width="3"/><line x1="4" y1="24" x2="44" y2="24" stroke="${color}" stroke-width="3"/>`,
    diamond: `<polygon points="24,3 44,24 24,45 4,24" fill="${color}"/>`,
    crown: `<polygon points="6,36 10,12 18,22 24,8 30,22 38,12 42,36" fill="${color}"/>`,
    bolt: `<polygon points="27,3 11,26 22,26 18,45 37,20 26,20" fill="${color}"/>`,
    flame: `<path d="M24,3 C34,15 39,24 35,35 C32,42 16,42 13,35 C9,25 18,16 24,3 Z" fill="${color}"/>`,
    snowflake: `<g stroke="${color}" stroke-width="3"><line x1="24" y1="4" x2="24" y2="44"/><line x1="7" y1="14" x2="41" y2="34"/><line x1="41" y1="14" x2="7" y2="34"/></g>`,
    heart: `<path d="M24,41 C10,30 6,21 9,14 C12,8 20,9 24,15 C28,9 36,8 39,14 C42,21 38,30 24,41 Z" fill="${color}"/>`,
    ring: `<circle cx="24" cy="24" r="16" stroke="${color}" stroke-width="5" fill="none"/>`
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48">${shapes[shape] || shapes.star_burst}</svg>`;
}

class GameHud {
  constructor(root, save, modeInfo, callbacks) {
    this.root = root;
    this.save = save;
    this.modeInfo = modeInfo; // { mode, ruleset, oneShot }
    this.cb = callbacks;
    this.lang = save.language;
    this.input = {
      moveX: 0, moveY: 0,
      lookDX: 0, lookDY: 0,
      firing: false,
      walking: false
    };
    this.joyPid = null;
    this.lookPid = null;
    this.firePids = new Set();
    this.spectating = false;
    this.joyOrigin = { x: 0, y: 0 };
    this.lastLook = new Map();
    this.statsOpen = false;
    this.buildDom();
    this.bindPointers();
  }

  buildDom() {
    const l = this.save.hudLayout || DEFAULT_HUD_LAYOUT;
    const isArena = this.modeInfo.mode === 'arena_strike';
    const ch = this.save.settings.crosshair;
    const doubleFire = this.save.settings.doubleFire;

    const posStyle = (k, basePx = 56) => {
      const cfg = l[k] || DEFAULT_HUD_LAYOUT[k];
      const sz = Math.round(basePx * (cfg.size || 1));
      return `left:${cfg.x}%;top:${cfg.y}%;width:${sz}px;height:${sz}px;`;
    };

    this.root.innerHTML = `
      <div id="hud-scope-wrap" class="hud-scope-wrap hidden">
        <div id="hud-scope-ring" class="hud-scope-ring">
          <svg id="hud-scope-lines" class="hud-scope-lines" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <!-- Ultra-thin black crosshairs meeting exactly at screen center (100,100) — NO red/orange dot -->
            <line x1="100" y1="0" x2="100" y2="200" stroke="#000000" stroke-width="0.34"/>
            <line x1="0" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.34"/>
            <!-- Slightly thicker horizontal bars on the far left & right edges -->
            <line x1="0" y1="100" x2="34" y2="100" stroke="#000000" stroke-width="1.35"/>
            <line x1="166" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="1.35"/>
            <!-- Tiny subtle tick marks BELOW center line -->
            <line x1="98.6" y1="112" x2="101.4" y2="112" stroke="#000000" stroke-width="0.45"/>
            <line x1="98.9" y1="122" x2="101.1" y2="122" stroke="#000000" stroke-width="0.42"/>
            <line x1="98.6" y1="134" x2="101.4" y2="134" stroke="#000000" stroke-width="0.45"/>
            <line x1="98.9" y1="146" x2="101.1" y2="146" stroke="#000000" stroke-width="0.42"/>
            <line x1="98.2" y1="160" x2="101.8" y2="160" stroke="#000000" stroke-width="0.52"/>
          </svg>
        </div>
        <div id="hud-scope-ctrl" class="hud-scope-ctrl hud-interactive">
          <button id="scope-zoom-down" class="hud-scope-btn" type="button" aria-label="Zoom out">−</button>
          <span id="hud-scope-zoom-label" class="hud-scope-zoom">x2.5</span>
          <input id="scope-zoom-slider" class="hud-scope-slider" type="range" min="1" max="2" step="1" value="1" aria-label="Scope zoom"/>
          <button id="scope-zoom-up" class="hud-scope-btn" type="button" aria-label="Zoom in">+</button>
        </div>
      </div>

      <div id="hud-dmg-dir" class="hud-dmg-dir hidden"></div>
      <div id="hud-hitmarker" class="hud-crosshair hud-hitmarker hidden" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 34 34">
          <line x1="5" y1="5" x2="12" y2="12" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="29" y1="5" x2="22" y2="12" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="5" y1="29" x2="12" y2="22" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="29" y1="29" x2="22" y2="22" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
        </svg>
      </div>

      <canvas id="hud-crosshair" class="hud-crosshair hud-crosshair-canvas" width="180" height="180" aria-hidden="true"></canvas>
      <svg id="hud-reload-fx" class="hud-reload-fx hidden" width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r="21" stroke="rgba(255,255,255,0.18)" stroke-width="3" fill="none"/>
        <circle id="hud-reload-ring" cx="27" cy="27" r="21" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="131.95" stroke-dashoffset="131.95" transform="rotate(-90 27 27)"/>
      </svg>
      <svg id="hud-sniper-cd" class="hud-sniper-cd hidden" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="16" stroke="rgba(255,255,255,0.2)" stroke-width="3" fill="none"/>
        <circle id="hud-sniper-cd-ring" cx="22" cy="22" r="16" stroke="#f59e0b" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="100.53" stroke-dashoffset="0" transform="rotate(-90 22 22)"/>
      </svg>

      <button id="hud-quit" class="hud-quit-btn hud-interactive" aria-label="Quit"><span class="hud-quit-inner">✕</span></button>
      <button id="hud-chat-btn" class="hud-icon-btn hud-chat-btn hud-interactive" aria-label="Chat" title="Chat"><span class="hud-icon-inner">💬</span></button>
      <button id="hud-mic-btn" class="hud-icon-btn hud-mic-btn hud-interactive muted" aria-label="Voice Mic" title="Voice Mic (Tap to Talk)"><span id="hud-mic-glyph" class="hud-icon-inner">🔇</span></button>
      <div id="hud-ping-pill" class="hud-ping-pill hidden">0 ms</div>
      <div id="hud-chat-toasts" class="hud-chat-toasts"></div>
      <div id="hud-chat-panel" class="hud-chat-panel hud-interactive hidden">
        <div class="hud-chat-head">
          <span>Quick Chat</span>
          <button id="hud-chat-close" class="hud-chat-close" aria-label="Close">✕</button>
        </div>
        <div id="hud-quick-grid" class="hud-quick-grid">
          ${QUICK_CHAT_LINES.map((line, i) => `<button data-qchat="${i}" class="hud-quick-btn">${escHtml(line)}</button>`).join('')}
        </div>
        <div class="hud-chat-type-row">
          <button id="hud-chat-type-btn" class="hud-quick-btn hud-type-toggle">⌨ Type</button>
        </div>
        <form id="hud-chat-form" class="hud-chat-form hidden">
          <input id="hud-chat-input" class="hud-chat-input" type="text" maxlength="90" placeholder="Message..." autocomplete="off">
          <button type="submit" class="hud-quick-btn hud-send-btn">Send</button>
        </form>
      </div>
      <canvas id="hud-minimap" class="hud-minimap hidden" width="136" height="136" aria-label="Minimap"></canvas>
      <div id="hud-top-center" class="hud-top-center"></div>
      <button id="hud-pause" class="hud-pause-btn hud-interactive" aria-label="Pause Settings"><span class="hud-stats-inner">⚙</span></button>
      <button id="hud-stats" class="hud-stats-btn hud-interactive" aria-label="Stats"><span class="hud-stats-inner">☰</span></button>

      <div id="hud-slots" class="hud-slots hud-interactive">
        <button data-slot="1" class="hud-slot-btn">1</button>
        <button data-slot="2" class="hud-slot-btn">2 Classic</button>
        <button data-slot="3" class="hud-slot-btn">3 Knife</button>
      </div>

      <div id="hud-killfeed" class="hud-killfeed"></div>
      <div id="hud-banner" class="hud-banner hidden"></div>
      <div id="hud-net-banner" class="hud-net-banner hidden"></div>
      <div id="hud-spectate-bar" class="hud-spectate-bar hud-interactive hidden"></div>

      <div id="hud-vitals" class="hud-vitals">
        <div id="hud-bonus-wrap" class="hidden" style="display:flex;align-items:center;gap:6px;">
          <div class="hud-bar-bg" style="height:6px;"><div id="hud-bonus-fill" class="hud-bonus-fill" style="width:0%"></div></div>
          <span id="hud-bonus-sec" style="font-size:11px;color:#38bdf8;font-weight:800;">10s</span>
        </div>
        <div class="hud-bar-bg"><div id="hud-hp-fill" class="hud-hp-fill" style="width:100%"></div></div>
        <div id="hud-hp-text" style="font-size:12px;font-weight:800;">HP 100</div>
        <div id="hud-armor-wrap" class="${isArena ? '' : 'hidden'}">
          <div class="hud-bar-bg" style="height:5px;"><div id="hud-armor-fill" class="hud-armor-fill" style="width:0%"></div></div>
        </div>
        <div id="hud-money-text" class="${isArena ? '' : 'hidden'}" style="font-size:12px;color:#4ade80;font-weight:800;">$900</div>
      </div>

      <div id="hud-ammo" class="hud-ammo">25 / 75</div>
      <div id="hud-perf" class="hud-perf ${(this.save.settings.showFps || this.save.settings.showFpsPing) ? '' : 'hidden'}">60 FPS</div>

      <button id="hud-buy-btn" class="btn btn-primary hud-interactive hidden" style="position:absolute;top:54px;left:50%;transform:translateX(-50%);">${t('hud_buy_btn', this.lang)}</button>

      <!-- Touch Controls -->
      <div id="ctrl-joy" class="hud-joystick-base hud-interactive" style="left:${(l.joystick || DEFAULT_HUD_LAYOUT.joystick).x}%;top:${(l.joystick || DEFAULT_HUD_LAYOUT.joystick).y}%;">
        <div id="ctrl-joy-knob" class="hud-joystick-knob"></div>
      </div>
      <button id="ctrl-walk" class="hud-ctrl hud-interactive" style="${posStyle('walk', 52)}">WALK</button>
      ${doubleFire ? `<button id="ctrl-fire-l" class="hud-ctrl fire hud-interactive" style="${posStyle('fireLeft', 64)}">FIRE</button>` : ''}
      <button id="ctrl-fire" class="hud-ctrl fire hud-interactive" style="${posStyle('fire', 74)}">
        <span id="ctrl-fire-label">FIRE</span>
      </button>
      <button id="ctrl-jump" class="hud-ctrl hud-interactive" style="${posStyle('jump', 54)}">JUMP</button>
      <button id="ctrl-scope" class="hud-ctrl hud-interactive hidden" style="${posStyle('scope', 54)}">SCOPE</button>
      <button id="ctrl-reload" class="hud-ctrl hud-interactive" style="${posStyle('reload', 50)}">RELOAD</button>
      <button id="ctrl-crouch" class="hud-ctrl hud-interactive" style="${posStyle('crouch', 48)}">CROUCH</button>
    `;

    this.drawCrosshair(ch);
  }

  drawCrosshair(ch, opts = {}) {
    const canvas = document.getElementById('hud-crosshair');
    if (!canvas) return;
    renderCrosshairToCanvas(canvas, ch || this.save.settings.crosshair, {
      width: 180,
      height: 180,
      scoped: Boolean(opts.scoped),
      moveErrorPx: opts.moveErrorPx || 0,
      fireErrorPx: opts.fireErrorPx || 0
    });
  }

  bindPointers() {
    const root = this.root;
    const joy = document.getElementById('ctrl-joy');
    const knob = document.getElementById('ctrl-joy-knob');

    const updateJoy = (cx, cy) => {
      const dx = cx - this.joyOrigin.x;
      const dy = cy - this.joyOrigin.y;
      const maxR = 42;
      const dist = Math.hypot(dx, dy);
      const scale = dist > maxR ? maxR / dist : 1;
      const nx = (dx * scale) / maxR;
      const ny = (dy * scale) / maxR;
      this.input.moveX = nx;
      this.input.moveY = ny;
      knob.style.transform = `translate(calc(-50% + ${dx * scale}px), calc(-50% + ${dy * scale}px))`;
    };

    joy.onpointerdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.joyPid = e.pointerId;
      const r = joy.getBoundingClientRect();
      this.joyOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      updateJoy(e.clientX, e.clientY);
    };

    const bindFire = (btn) => {
      if (!btn) return;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.firePids.add(e.pointerId);
        this.lastLook.set(e.pointerId, { x: e.clientX, y: e.clientY });
        this.input.firing = true;
      };
    };
    bindFire(document.getElementById('ctrl-fire'));
    bindFire(document.getElementById('ctrl-fire-l'));

    const walkBtn = document.getElementById('ctrl-walk');
    if (walkBtn) {
      walkBtn.onpointerdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.input.walking = !this.input.walking;
        walkBtn.classList.toggle('active-toggle', this.input.walking);
      };
    }

    const specBar = document.getElementById('hud-spectate-bar');
    if (specBar) {
      specBar.onclick = (e) => {
        e.stopPropagation();
        if (this.spectating) this.cb.onCycleSpectate?.();
      };
    }

    document.getElementById('ctrl-jump').onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.cb.onJump(); };
    document.getElementById('ctrl-scope').onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.cb.onScope(); };
    document.getElementById('ctrl-reload').onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.cb.onReload(); };
    document.getElementById('ctrl-crouch').onpointerdown = (e) => {
      e.preventDefault(); e.stopPropagation();
      const active = this.cb.onCrouch();
      e.currentTarget.classList.toggle('active-toggle', active);
    };


    root.querySelectorAll('[data-slot]').forEach((b) => {
      b.onpointerdown = (e) => {
        e.preventDefault(); e.stopPropagation();
        const slot = Number(b.getAttribute('data-slot'));
        this.cb.onSlot(slot);
      };
    });

    document.getElementById('hud-quit').onclick = () => this.cb.onQuitRequest();
    document.getElementById('hud-pause').onclick = () => this.cb.onPause?.();
    document.getElementById('hud-stats').onclick = () => this.cb.onToggleStats();
    document.getElementById('hud-buy-btn').onclick = () => this.cb.onOpenBuy();

    const chatBtn = document.getElementById('hud-chat-btn');
    const chatClose = document.getElementById('hud-chat-close');
    const micBtn = document.getElementById('hud-mic-btn');
    const typeBtn = document.getElementById('hud-chat-type-btn');
    const chatForm = document.getElementById('hud-chat-form');
    const chatInput = document.getElementById('hud-chat-input');
    if (chatBtn) chatBtn.onclick = (e) => { e.stopPropagation(); this.toggleChatPanel(); };
    if (chatClose) chatClose.onclick = (e) => { e.stopPropagation(); this.toggleChatPanel(false); };
    if (micBtn) micBtn.onclick = (e) => { e.stopPropagation(); this.cb.onToggleMic?.(); };
    root.querySelectorAll('[data-qchat]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const idx = Number(b.getAttribute('data-qchat'));
        this.cb.onQuickChat?.(idx);
        this.toggleChatPanel(false);
      };
    });
    if (typeBtn && chatForm && chatInput) {
      typeBtn.onclick = (e) => {
        e.stopPropagation();
        const show = chatForm.classList.contains('hidden');
        chatForm.classList.toggle('hidden', !show);
        if (show) setTimeout(() => chatInput.focus(), 20);
      };
      chatForm.onsubmit = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const txt = String(chatInput.value || '').trim().slice(0, 90);
        if (txt) {
          this.cb.onSendChat?.(txt);
          chatInput.value = '';
        }
        chatForm.classList.add('hidden');
        this.toggleChatPanel(false);
      };
    }

    // In-scope adjustable zoom controls (− / slider / +)
    const zDown = document.getElementById('scope-zoom-down');
    const zUp = document.getElementById('scope-zoom-up');
    const zSlider = document.getElementById('scope-zoom-slider');
    const stopP = (e) => { e.stopPropagation(); };
    if (zDown) {
      zDown.onpointerdown = stopP;
      zDown.onclick = (e) => { e.stopPropagation(); this.cb.onAdjustZoom?.(-1); };
    }
    if (zUp) {
      zUp.onpointerdown = stopP;
      zUp.onclick = (e) => { e.stopPropagation(); this.cb.onAdjustZoom?.(1); };
    }
    if (zSlider) {
      zSlider.onpointerdown = stopP;
      zSlider.oninput = (e) => { e.stopPropagation(); this.cb.onSetZoomIndex?.(Number(e.target.value)); };
    }

    // Multi-touch right-half drag look + fire-while-dragging + tap to switch when spectating
    const gameHost = document.getElementById('game-canvas-host');
    const onGlobalDown = (e) => {
      if (e.target.closest && e.target.closest('.hud-interactive')) return;
      if (this.spectating) {
        this.cb.onCycleSpectate?.();
        return;
      }
      if (e.clientX >= window.innerWidth * 0.42 || this.save.settings.leftHanded) {
        if (this.lookPid === null) {
          this.lookPid = e.pointerId;
          this.lastLook.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }
      } else if (this.save.settings.floatingJoystick && this.joyPid === null) {
        this.joyPid = e.pointerId;
        this.joyOrigin = { x: e.clientX, y: e.clientY };
        updateJoy(e.clientX, e.clientY);
      }
    };

    const onGlobalMove = (e) => {
      if (this.spectating) return;
      if (e.pointerId === this.joyPid) {
        updateJoy(e.clientX, e.clientY);
        return;
      }
      if (e.pointerId === this.lookPid || this.firePids.has(e.pointerId)) {
        const prev = this.lastLook.get(e.pointerId);
        if (prev) {
          this.input.lookDX += e.clientX - prev.x;
          this.input.lookDY += e.clientY - prev.y;
        }
        this.lastLook.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
    };

    const onGlobalUp = (e) => {
      if (e.pointerId === this.joyPid) {
        this.joyPid = null;
        this.input.moveX = 0;
        this.input.moveY = 0;
        knob.style.transform = 'translate(-50%, -50%)';
      }
      if (e.pointerId === this.lookPid) this.lookPid = null;
      if (this.firePids.has(e.pointerId)) {
        this.firePids.delete(e.pointerId);
        if (this.firePids.size === 0) this.input.firing = false;
      }
      this.lastLook.delete(e.pointerId);
    };

    const resetAllPointers = () => {
      this.joyPid = null;
      this.lookPid = null;
      this.firePids.clear();
      this.lastLook.clear();
      this.input.moveX = 0;
      this.input.moveY = 0;
      this.input.firing = false;
      knob.style.transform = 'translate(-50%, -50%)';
    };

    gameHost.addEventListener('pointerdown', onGlobalDown);
    window.addEventListener('pointermove', onGlobalMove);
    window.addEventListener('pointerup', onGlobalUp);
    window.addEventListener('pointercancel', onGlobalUp);
    window.addEventListener('blur', resetAllPointers);

    this.cleanupFns = () => {
      gameHost.removeEventListener('pointerdown', onGlobalDown);
      window.removeEventListener('pointermove', onGlobalMove);
      window.removeEventListener('pointerup', onGlobalUp);
      window.removeEventListener('pointercancel', onGlobalUp);
      window.removeEventListener('blur', resetAllPointers);
    };
  }

  consumeLookDelta() {
    const dx = this.input.lookDX;
    const dy = this.input.lookDY;
    this.input.lookDX = 0;
    this.input.lookDY = 0;
    return { dx, dy };
  }

  setSpectateMode(active) {
    if (this.spectating === active) return;
    this.spectating = active;
    const ids = [
      'ctrl-joy', 'ctrl-fire', 'ctrl-fire-l', 'ctrl-jump', 'ctrl-scope',
      'ctrl-reload', 'ctrl-crouch', 'ctrl-walk', 'hud-slots', 'hud-ammo',
      'hud-buy-btn', 'hud-crosshair', 'hud-sniper-cd', 'hud-reload-fx', 'hud-vitals'
    ];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', active);
    });
    const bar = document.getElementById('hud-spectate-bar');
    if (bar) bar.classList.toggle('hidden', !active);
    if (active) {
      this.input.moveX = 0;
      this.input.moveY = 0;
      this.input.firing = false;
      this.firePids.clear();
      this.joyPid = null;
      this.lookPid = null;
    }
  }

  setSpectateTarget(ally) {
    const bar = document.getElementById('hud-spectate-bar');
    if (!bar) return;
    if (!ally) {
      bar.textContent = t('hud_spectating', this.lang);
      return;
    }
    const wId = ally.activeWeaponId || ally.primaryId || ally.sidearmId || 'arenful';
    const wName = (WEAPONS[wId] && WEAPONS[wId].name) || '';
    bar.textContent = `${t('hud_spectating', this.lang)}: ${ally.name} • HP ${Math.max(1, Math.ceil(ally.hp || 100))}${wName ? ' • ' + wName : ''} • ${t('hud_tap_switch', this.lang)}`;
  }

  updateVitals(p, sniperBoltFrac = 1, activeSlot = 1, smashCd = 0) {
    this.setSpectateMode(!p.alive);
    if (!p.alive) return;

    const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    document.getElementById('hud-hp-fill').style.width = `${hpPct}%`;
    document.getElementById('hud-hp-text').textContent = `HP ${Math.ceil(p.hp)}${p.armor > 0 ? ` (+${Math.ceil(p.armor)})` : ''}`;

    const arFill = document.getElementById('hud-armor-fill');
    if (arFill) arFill.style.width = `${Math.min(100, (p.armor / 50) * 100)}%`;

    const bonusWrap = document.getElementById('hud-bonus-wrap');
    if (p.bonusHp > 0 && p.bonusTimer > 0) {
      bonusWrap.classList.remove('hidden');
      document.getElementById('hud-bonus-fill').style.width = `${(p.bonusHp / 50) * 100}%`;
      document.getElementById('hud-bonus-sec').textContent = `${Math.ceil(p.bonusTimer)}s`;
    } else {
      bonusWrap.classList.add('hidden');
    }

    const moneyEl = document.getElementById('hud-money-text');
    if (moneyEl) moneyEl.textContent = `$${p.money}`;

    const w = p.currentWeapon;
    const isMelee = Boolean(w && w.fireMode === 'melee');
    const ammoEl = document.getElementById('hud-ammo');
    const reloadBtn = document.getElementById('ctrl-reload');
    if (ammoEl) {
      ammoEl.classList.toggle('hidden', isMelee);
      if (w && !isMelee) {
        if (p.reloadingT > 0) ammoEl.textContent = 'RELOADING...';
        else if (p.mag === 0) ammoEl.innerHTML = `<span style="color:#ef4444">${t('hud_reload_warn', this.lang)}</span> 0 / ${p.reserve}`;
        else ammoEl.textContent = `${p.mag} / ${p.reserve}`;
      }
    }
    if (reloadBtn) reloadBtn.classList.toggle('hidden', isMelee);

    this.root.querySelectorAll('[data-slot]').forEach((b) => {
      const slot = Number(b.getAttribute('data-slot'));
      b.classList.toggle('active', slot === activeSlot);
      if (slot === 1) {
        b.classList.toggle('hidden', !p.primaryId);
        if (p.primaryId && WEAPONS[p.primaryId]) b.textContent = `1 ${WEAPONS[p.primaryId].name}`;
      } else if (slot === 2) {
        b.classList.toggle('hidden', !p.sidearmId);
        if (p.sidearmId && WEAPONS[p.sidearmId]) b.textContent = `2 ${WEAPONS[p.sidearmId].name}`;
      } else if (slot === 3) {
        b.textContent = '3 Knife';
      }
    });

    // Right-side Scope / SMASH / Knife HEAVY attack button visibility by weapon
    const scopeBtn = document.getElementById('ctrl-scope');
    if (scopeBtn && w) {
      const isSidearm = w.slot === 2;
      const hasScope = Array.isArray(w.scopeZooms) && w.scopeZooms.length > 1;
      if (isSidearm) {
        scopeBtn.classList.remove('hidden', 'heavy-knife');
        scopeBtn.classList.add('smash');
        scopeBtn.classList.toggle('on-cd', smashCd > 0);
        scopeBtn.textContent = smashCd > 0 ? `${smashCd.toFixed(1)}s` : 'SMASH';
      } else if (isMelee) {
        const hCd = p.heavyCd || 0;
        scopeBtn.classList.remove('hidden', 'smash');
        scopeBtn.classList.add('heavy-knife');
        scopeBtn.classList.toggle('on-cd', hCd > 0);
        scopeBtn.textContent = hCd > 0 ? `${hCd.toFixed(1)}s` : 'HEAVY';
      } else if (hasScope) {
        scopeBtn.classList.remove('hidden', 'smash', 'heavy-knife', 'on-cd');
        scopeBtn.textContent = 'SCOPE';
      } else {
        scopeBtn.classList.add('hidden');
        scopeBtn.classList.remove('smash', 'heavy-knife', 'on-cd');
      }
    }

    // Reload progress visual ring
    const relWrap = document.getElementById('hud-reload-fx');
    const relRing = document.getElementById('hud-reload-ring');
    const isReloading = w && w.fireMode !== 'melee' && p.reloadingT > 0;
    if (relWrap && relRing) {
      relWrap.classList.toggle('hidden', !isReloading);
      if (isReloading) {
        const dur = Math.max(0.2, w.reloadTime || 1.5);
        const frac = Math.max(0, Math.min(1, 1 - p.reloadingT / dur));
        relRing.setAttribute('stroke-dashoffset', (131.95 * (1 - frac)).toFixed(2));
      }
    }

    // Sniper fire cooldown ring + fire button countdown (uses exact weapon fireInterval)
    const cdWrap = document.getElementById('hud-sniper-cd');
    const cdRing = document.getElementById('hud-sniper-cd-ring');
    const onSniperCd = w && w.category === 'sniper' && sniperBoltFrac < 1;
    if (cdWrap && cdRing) {
      cdWrap.classList.toggle('hidden', !onSniperCd);
      if (onSniperCd) {
        const circ = 100.53;
        cdRing.setAttribute('stroke-dashoffset', (circ * (1 - sniperBoltFrac)).toFixed(2));
      }
    }

    const fireLabel = document.getElementById('ctrl-fire-label');
    if (fireLabel) {
      const cdDur = w && w.category === 'sniper' ? (w.fireInterval || 1.5) : 1.5;
      fireLabel.textContent = onSniperCd ? `${((1 - sniperBoltFrac) * cdDur).toFixed(1)}s` : 'FIRE';
    }
  }

  updateMatchHeader(text) {
    document.getElementById('hud-top-center').textContent = text;
  }

  setScope(zoom, category = 'rifle', weaponDef = null, scopeIdx = 0) {
    const isSniper = zoom > 1.05 && category === 'sniper';
    const wrap = document.getElementById('hud-scope-wrap');
    if (wrap) {
      wrap.classList.toggle('hidden', !isSniper);
      wrap.dataset.scopeModel = weaponDef?.id || 'skyline';
    }
    const ring = document.getElementById('hud-scope-ring');
    if (isSniper && ring) {
      // Subtle per-sniper thin bezel ring thickness while keeping clear circular Valorant lens
      ring.style.borderWidth = weaponDef?.id === 'titan' ? '9px' : weaponDef?.id === 'falcon' ? '5px' : '7px';
      const zooms = Array.isArray(weaponDef?.scopeZooms) ? weaponDef.scopeZooms : [1.0, zoom];
      const lbl = document.getElementById('hud-scope-zoom-label');
      const slider = document.getElementById('scope-zoom-slider');
      const downBtn = document.getElementById('scope-zoom-down');
      const upBtn = document.getElementById('scope-zoom-up');
      if (lbl) lbl.textContent = `x${Number.isInteger(zoom) ? zoom : zoom.toFixed(1)}`;
      if (slider) {
        slider.min = '1';
        slider.max = String(Math.max(1, zooms.length - 1));
        slider.value = String(Math.max(1, Math.min(zooms.length - 1, scopeIdx)));
      }
      if (downBtn) downBtn.disabled = scopeIdx <= 1;
      if (upBtn) upBtn.disabled = scopeIdx >= zooms.length - 1;
    }
  }

  setBuyVisible(vis) {
    document.getElementById('hud-buy-btn').classList.toggle('hidden', !vis);
  }

  pushPersonalKillFeed(line) {
    const kf = document.getElementById('hud-killfeed');
    const div = document.createElement('div');
    div.className = 'killfeed-line';
    div.textContent = line;
    kf.prepend(div);
    while (kf.children.length > 3) kf.lastChild.remove();
    setTimeout(() => div.remove(), 4200);
  }

  showHitMarker(headshot = false, wallbang = false) {
    const el = document.getElementById('hud-hitmarker');
    if (!el) return;
    el.style.color = headshot ? '#ef4444' : wallbang ? '#38bdf8' : '#ffffff';
    el.classList.remove('hidden', 'pop');
    void el.offsetWidth;
    el.classList.add('pop');
    clearTimeout(this.hmTimer);
    this.hmTimer = setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('pop');
    }, 155);
  }

  showKillBanner(tags = []) {
    const km = this.save.settings.killMarker;
    const b = document.getElementById('hud-banner');
    const hasMajor = tags.includes('ACE') || tags.includes('FLAWLESS') || tags.includes(t('banner_ace', this.lang)) || tags.includes(t('banner_flawless', this.lang));
    const accent = hasMajor ? '#facc15' : km.color;
    const svg = renderKillMarkerSvg(km.shape, accent, Math.round(46 * (km.size || 1)));
    const wing = `<svg width="160" height="18" viewBox="0 0 160 18" aria-hidden="true" style="display:block;margin:0 auto;">
      <polygon points="80,2 146,9 80,16 14,9" fill="rgba(15,23,42,0.84)" stroke="${accent}" stroke-width="1.4"/>
      <polygon points="10,9 26,5 26,13" fill="${accent}"/><polygon points="150,9 134,5 134,13" fill="${accent}"/>
    </svg>`;
    b.innerHTML = `<div class="kill-banner-card">${svg}${wing}<div class="kill-banner-text" style="color:${accent}">${tags.slice(0, 3).join(' • ')}</div></div>`;
    b.classList.remove('hidden');
    clearTimeout(this.kbTimer);
    this.kbTimer = setTimeout(() => b.classList.add('hidden'), hasMajor ? 2400 : 1800);
  }

  showDamageFlash() {
    const el = document.getElementById('hud-dmg-dir');
    el.style.borderColor = 'rgba(239, 68, 68, 0.85)';
    el.classList.remove('hidden');
    clearTimeout(this.dfTimer);
    this.dfTimer = setTimeout(() => el.classList.add('hidden'), 240);
  }

  showDamageNumber(amount, isHead = false) {
    const el = document.createElement('div');
    el.textContent = `-${Math.round(amount)}`;
    el.style.cssText = `position:absolute;left:${50 + (Math.random() - 0.5) * 6}%;top:${43 + (Math.random() - 0.5) * 4}%;transform:translate(-50%,-50%);font-size:${isHead ? 18 : 14}px;font-weight:900;color:${isHead ? '#f87171' : '#facc15'};text-shadow:0 1px 4px #000;pointer-events:none;transition:transform 0.45s ease,opacity 0.45s ease;z-index:26;`;
    this.root.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translate(-50%,-150%)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 480);
  }

  setNetStatus(msg, showBotsBtn = false) {
    const el = document.getElementById('hud-net-banner');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }
    if (showBotsBtn) {
      el.innerHTML = `<span>${escHtml(msg)}</span><button id="hud-net-bots" class="btn btn-primary" style="min-height:40px;padding:4px 12px;">${t('practice_bots', this.lang)}</button>`;
      const b = document.getElementById('hud-net-bots');
      if (b) {
        b.onclick = (e) => {
          e.stopPropagation();
          this.cb.onSwitchToBots?.();
        };
      }
    } else {
      el.textContent = msg;
    }
    el.classList.remove('hidden');
  }

  setPing(pingMs, isOnline) {
    const el = document.getElementById('hud-ping-pill');
    if (!el) return;
    const show = Boolean(isOnline && this.save.settings.showPing !== false);
    el.classList.toggle('hidden', !show);
    if (!show) return;
    const v = Math.max(0, Math.round(pingMs || 0));
    el.textContent = `${v} ms`;
    el.classList.remove('warn', 'bad');
    if (v > 350) el.classList.add('bad');
    else if (v > 140) el.classList.add('warn');
  }

  toggleChatPanel(forceState) {
    const panel = document.getElementById('hud-chat-panel');
    if (!panel) return;
    const open = typeof forceState === 'boolean' ? forceState : panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !open);
    if (!open) {
      const form = document.getElementById('hud-chat-form');
      if (form) form.classList.add('hidden');
    }
  }

  pushChatMessage(sender, text, isQuick = false) {
    const host = document.getElementById('hud-chat-toasts');
    if (!host) return;
    const item = document.createElement('div');
    item.className = `hud-chat-toast${isQuick ? ' quick' : ''}`;
    const who = document.createElement('strong');
    who.textContent = `${String(sender || 'Player').slice(0, 16)}: `;
    const body = document.createElement('span');
    body.textContent = String(text || '').slice(0, 96);
    item.appendChild(who);
    item.appendChild(body);
    host.appendChild(item);
    while (host.children.length > 4) host.removeChild(host.firstChild);
    setTimeout(() => {
      item.classList.add('fade');
      setTimeout(() => { if (item.parentNode) item.parentNode.removeChild(item); }, 320);
    }, 3500);
  }

  setVoiceState({ available, enabled, talking, statusText }) {
    const btn = document.getElementById('hud-mic-btn');
    const glyph = document.getElementById('hud-mic-glyph');
    if (!btn || !glyph) return;
    btn.classList.toggle('disabled', !available || !enabled);
    btn.classList.toggle('talking', Boolean(available && enabled && talking));
    btn.classList.toggle('muted', !talking);
    glyph.textContent = !enabled ? '🚫' : talking ? '🎙' : '🔇';
    btn.title = statusText || (!enabled ? 'Voice disabled in Settings' : !available ? 'Voice: online only' : talking ? 'Tap to mute' : 'Tap to talk');
  }

  updateMinimap(world, localActor, actors, spottedMap, nowMs, isArena) {
    const canvas = document.getElementById('hud-minimap');
    if (!canvas) return;
    const cfg = (this.save.settings && this.save.settings.minimap) || { enabled: true, size: 136, position: 'top-left' };
    if (!cfg.enabled || !world || !world.bounds || !localActor) {
      canvas.classList.add('hidden');
      return;
    }
    canvas.classList.remove('hidden');
    const size = Math.max(96, Math.min(200, Math.round(Number(cfg.size) || 136)));
    const pos = ['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(cfg.position) ? cfg.position : 'top-left';
    canvas.classList.remove('pos-top-left', 'pos-top-right', 'pos-bottom-left', 'pos-bottom-right');
    canvas.classList.add(`pos-${pos}`);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // Rounded dark translucent background
    ctx.fillStyle = 'rgba(10, 16, 30, 0.78)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, size - 1.5, size - 1.5);

    const b = world.bounds;
    const spanX = Math.max(10, b.maxX - b.minX);
    const spanZ = Math.max(10, b.maxZ - b.minZ);
    const pad = 6;
    const scale = (size - pad * 2) / Math.max(spanX, spanZ);
    const offX = pad + ((size - pad * 2) - spanX * scale) * 0.5;
    const offZ = pad + ((size - pad * 2) - spanZ * scale) * 0.5;
    const toX = (wx) => offX + (wx - b.minX) * scale;
    const toY = (wz) => offZ + (wz - b.minZ) * scale;

    // Walls / cover geometry
    const boxes = world.boxes || [];
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      if (box.broken || box.maxY < 0.8) continue;
      if (box.buyBarrier) {
        ctx.fillStyle = box.team === 'moon' ? 'rgba(251, 146, 60, 0.55)' : 'rgba(56, 189, 248, 0.55)';
      } else if (box.glass) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
      } else {
        ctx.fillStyle = box.maxY >= 2.2 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(100, 116, 139, 0.4)';
      }
      ctx.fillRect(toX(box.minX), toY(box.minZ), Math.max(1.5, (box.maxX - box.minX) * scale), Math.max(1.5, (box.maxZ - box.minZ) * scale));
    }

    // Teammates (always visible) & enemies (only while spotted within ~2s Valorant fade)
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.alive || a.isLocal) continue;
      const isAlly = isArena && a.team === localActor.team;
      if (isAlly) {
        const ax = toX(a.x), ay = toY(a.z);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(ax, ay, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const entry = spottedMap && spottedMap.get(a.id);
        if (!entry || nowMs > entry.until) continue;
        const alpha = Math.max(0.25, Math.min(1, (entry.until - nowMs) / 750));
        const ex = toX(entry.x), ey = toY(entry.z);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Local player view cone + chevron
    const lx = toX(localActor.x), ly = toY(localActor.z);
    const fx = -Math.sin(localActor.yaw);
    const fz = -Math.cos(localActor.yaw);
    const ang = Math.atan2(fz, fx);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 18, -0.45, 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(5.5, 0);
    ctx.lineTo(-3.8, -3.6);
    ctx.lineTo(-2.1, 0);
    ctx.lineTo(-3.8, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  setPerfText(text) {
    const el = document.getElementById('hud-perf');
    if (el) el.textContent = text;
  }

  destroy() {
    if (this.cleanupFns) this.cleanupFns();
    this.root.innerHTML = '';
  }
}

// ===== src/game/layoutEditor.js =====
// Interactive HUD Layout Editor: drag & resize every control, Reset, and Left-Handed preset.

const LABELS = {
  joystick: 'MOVE',
  fire: 'FIRE',
  fireLeft: 'FIRE L',
  jump: 'JUMP',
  scope: 'SCOPE',
  reload: 'RELOAD',
  crouch: 'CROUCH',
  walk: 'WALK'
};

function openLayoutEditor(onClose) {
  const modal = document.getElementById('modal-layer');
  const save = loadSave();
  const lang = save.language;
  let selectedKey = 'fire';

  const render = () => {
    const layout = loadSave().hudLayout;
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(7,11,22,0.94);display:flex;flex-direction:column;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 24px;background:rgba(15,23,42,0.95);border-bottom:1px solid var(--panel-border);z-index:3;">
          <div style="display:flex;gap:8px;align-items:center;">
            <button id="le-reset" class="btn">Reset</button>
            <button id="le-left" class="btn">Left-Handed</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span style="font-size:12px">Size (${Math.round((layout[selectedKey]?.size || 1) * 100)}%)</span>
            <input id="le-size" type="range" min="70" max="150" value="${Math.round((layout[selectedKey]?.size || 1) * 100)}">
            <button id="le-done" class="btn btn-primary">${t('close', lang)}</button>
          </div>
        </div>
        <div id="le-canvas" style="position:relative;flex:1;overflow:hidden;">
          ${Object.keys(LABELS).map((k) => {
            const it = layout[k] || DEFAULT_HUD_LAYOUT[k];
            const sz = Math.round(56 * (it.size || 1));
            const active = k === selectedKey ? 'border-color:#f59e0b;background:rgba(245,158,11,0.35);' : '';
            return `<div data-key="${k}" class="hud-ctrl" style="left:${it.x}%;top:${it.y}%;width:${sz}px;height:${sz}px;cursor:grab;${active}">${LABELS[k]}</div>`;
          }).join('')}
        </div>
      </div>
    `;

    const canvas = document.getElementById('le-canvas');
    let dragKey = null;

    canvas.querySelectorAll('[data-key]').forEach((el) => {
      el.onpointerdown = (e) => {
        e.preventDefault();
        dragKey = el.getAttribute('data-key');
        selectedKey = dragKey;
        el.setPointerCapture?.(e.pointerId);
      };
    });

    canvas.onpointermove = (e) => {
      if (!dragKey) return;
      const r = canvas.getBoundingClientRect();
      const px = Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100));
      const py = Math.max(8, Math.min(94, ((e.clientY - r.top) / r.height) * 100));
      updateSave((s) => {
        s.hudLayout[dragKey].x = Math.round(px * 10) / 10;
        s.hudLayout[dragKey].y = Math.round(py * 10) / 10;
      });
      const el = canvas.querySelector(`[data-key="${dragKey}"]`);
      if (el) {
        el.style.left = `${px}%`;
        el.style.top = `${py}%`;
      }
    };

    canvas.onpointerup = () => {
      if (dragKey) {
        dragKey = null;
        render();
      }
    };

    document.getElementById('le-size').oninput = (e) => {
      const val = Number(e.target.value) / 100;
      updateSave((s) => { s.hudLayout[selectedKey].size = val; });
      const el = canvas.querySelector(`[data-key="${selectedKey}"]`);
      if (el) {
        const sz = Math.round(56 * val);
        el.style.width = `${sz}px`;
        el.style.height = `${sz}px`;
      }
    };

    document.getElementById('le-reset').onclick = () => {
      updateSave((s) => {
        s.hudLayout = JSON.parse(JSON.stringify(DEFAULT_HUD_LAYOUT));
        s.settings.leftHanded = false;
      });
      render();
    };

    document.getElementById('le-left').onclick = () => {
      updateSave((s) => {
        s.hudLayout = JSON.parse(JSON.stringify(LEFT_HANDED_HUD_LAYOUT));
        s.settings.leftHanded = true;
      });
      render();
    };

    document.getElementById('le-done').onclick = () => {
      modal.classList.add('hidden');
      if (onClose) onClose();
    };
  };

  render();
}

// ===== src/game/buyMenu.js =====
// Arena Strike Buy Menu: weapon categories, prices, stat bars, armor, Buy Last Loadout, and Drop Primary.

function getActorArmorId(actor) {
  if (!actor || !actor.armor || actor.armor <= 0) return null;
  if (actor.armorId && ARMOR[actor.armorId]) return actor.armorId;
  return actor.armor >= 50 ? 'heavy' : 'light';
}

function getWeaponPurchasePreview(actor, wid) {
  const w = WEAPONS[wid];
  if (!w || w.slot === 3 || w.modeOnly) return { ok: false, reason: 'invalid', refund: 0, netDelta: 0, effectiveMoney: actor ? actor.money : 0 };
  const oldId = w.slot === 1 ? actor.primaryId : actor.sidearmId;
  if (oldId === w.id) return { ok: false, reason: 'already_owned', w, oldW: w, refund: 0, netDelta: 0, effectiveMoney: actor.money };
  const oldW = oldId ? WEAPONS[oldId] : null;
  const refund = oldW ? (oldW.price || 0) : 0;
  const effectiveMoney = actor.money + refund;
  const canAfford = effectiveMoney >= w.price;
  return {
    ok: canAfford,
    reason: canAfford ? 'ok' : 'cant_afford',
    slot: w.slot,
    w,
    oldW,
    refund,
    netDelta: refund - w.price,
    effectiveMoney
  };
}

function purchaseWeaponForActor(actor, wid) {
  const prev = getWeaponPurchasePreview(actor, wid);
  if (!prev.ok) return prev;
  const { w, oldW, refund, netDelta } = prev;
  actor.money = Math.min(ECONOMY.MONEY_CAP, Math.max(0, actor.money + refund - w.price));
  if (w.slot === 1) {
    actor.primaryId = w.id;
    actor.activeSlot = 1;
  } else {
    actor.sidearmId = w.id;
    actor.activeSlot = 2;
  }
  return {
    ok: true,
    slot: w.slot,
    soldName: oldW ? oldW.name : null,
    soldId: oldW ? oldW.id : null,
    soldPrice: refund,
    boughtName: w.name,
    boughtId: w.id,
    boughtPrice: w.price,
    netDelta,
    moneyAfter: actor.money
  };
}

function getArmorPurchasePreview(actor, aid) {
  const ar = ARMOR[aid];
  if (!ar) return { ok: false, reason: 'invalid', refund: 0, netDelta: 0, effectiveMoney: actor ? actor.money : 0 };
  const oldId = getActorArmorId(actor);
  const oldAr = oldId ? ARMOR[oldId] : null;
  // Already wearing full vest of this exact tier
  if (oldId === aid && actor.armor >= ar.amount) {
    return { ok: false, reason: 'already_owned', ar, oldAr, refund: 0, netDelta: 0, effectiveMoney: actor.money };
  }
  // Switching tiers (e.g. light <-> heavy) automatically sells the old armor at FULL price.
  // Repairing the same damaged tier charges full price to avoid free repair exploits.
  const isTierSwitch = Boolean(oldAr && oldId !== aid);
  const refund = isTierSwitch ? (oldAr.price || 0) : 0;
  const effectiveMoney = actor.money + refund;
  const canAfford = effectiveMoney >= ar.price;
  return {
    ok: canAfford,
    reason: canAfford ? 'ok' : 'cant_afford',
    ar,
    oldAr: isTierSwitch ? oldAr : null,
    refund,
    netDelta: refund - ar.price,
    isRepair: Boolean(oldId === aid && actor.armor > 0 && actor.armor < ar.amount),
    effectiveMoney
  };
}

function purchaseArmorForActor(actor, aid) {
  const prev = getArmorPurchasePreview(actor, aid);
  if (!prev.ok) return prev;
  const { ar, oldAr, refund, netDelta, isRepair } = prev;
  actor.money = Math.min(ECONOMY.MONEY_CAP, Math.max(0, actor.money + refund - ar.price));
  actor.armor = ar.amount;
  actor.armorId = ar.id;
  return {
    ok: true,
    slot: 'armor',
    soldId: oldAr ? oldAr.id : null,
    soldName: oldAr ? oldAr.id : null,
    soldPrice: refund,
    boughtId: ar.id,
    boughtName: ar.id,
    boughtPrice: ar.price,
    isRepair,
    netDelta,
    moneyAfter: actor.money
  };
}

function formatPurchaseMsg(res, lang) {
  if (!res || !res.ok) return '';
  const nameOf = (idOrName) => {
    if (idOrName === 'light' || idOrName === 'heavy') return t(ARMOR[idOrName].nameKey, lang);
    return idOrName || '';
  };
  const boughtLabel = nameOf(res.boughtName);
  const netTxt = res.netDelta >= 0 ? `+$${res.netDelta}` : `-$${Math.abs(res.netDelta)}`;
  if (res.soldPrice > 0 && res.soldName) {
    return `Sold ${nameOf(res.soldName)} (+$${res.soldPrice}) → ${boughtLabel} (-$${res.boughtPrice}) • Net ${netTxt}`;
  }
  if (res.soldName && res.soldPrice === 0) {
    return `Swapped ${nameOf(res.soldName)} → ${boughtLabel} (-$${res.boughtPrice})`;
  }
  return `Bought ${boughtLabel} (${res.boughtPrice === 0 ? 'FREE' : '-$' + res.boughtPrice})`;
}

function renderShopWeaponIcon(w, quality = 'high') {
  const sil = w.silhouette || 'rifle_arenful';
  const catColors = {
    sidearm: ['#94a3b8', '#38bdf8'],
    smg: ['#64748b', '#a78bfa'],
    shotgun: ['#78716c', '#f59e0b'],
    rifle: ['#475569', '#22d3ee'],
    sniper: ['#334155', '#f43f5e'],
    mg: ['#52525b', '#fb923c']
  };
  const [base, acc] = catColors[w.category] || ['#64748b', '#38bdf8'];
  let shape = '<rect x="10" y="13" width="46" height="9" rx="2"/><rect x="26" y="21" width="6" height="12" rx="1"/><rect x="4" y="14" width="12" height="7" rx="1"/><rect x="54" y="15" width="18" height="4" rx="1"/>';
  if (sil.startsWith('pistol_')) shape = '<rect x="22" y="11" width="34" height="9" rx="2"/><rect x="24" y="19" width="9" height="14" rx="2"/>';
  else if (sil.startsWith('smg_')) shape = '<rect x="16" y="12" width="34" height="10" rx="2"/><rect x="30" y="21" width="6" height="12" rx="1"/><rect x="48" y="15" width="14" height="4" rx="1"/>';
  else if (sil.startsWith('shotgun_')) shape = '<rect x="8" y="14" width="38" height="8" rx="1"/><rect x="42" y="13" width="28" height="5" rx="1"/><rect x="4" y="16" width="14" height="9" rx="2"/>';
  else if (sil.startsWith('sniper_')) shape = '<rect x="6" y="15" width="42" height="7" rx="1"/><rect x="46" y="16" width="28" height="4" rx="1"/><rect x="22" y="9" width="20" height="5" rx="2"/><rect x="4" y="16" width="12" height="9" rx="1"/>';
  else if (sil.startsWith('mg_')) shape = '<rect x="10" y="12" width="44" height="11" rx="2"/><rect x="28" y="22" width="14" height="11" rx="2"/><rect x="52" y="15" width="20" height="5" rx="1"/>';

  if (quality === 'low') {
    return `<svg width="78" height="36" viewBox="0 0 78 36" class="buy-weapon-icon" aria-hidden="true"><g fill="${base}">${shape}</g></svg>`;
  }
  if (quality === 'medium') {
    return `<svg width="78" height="36" viewBox="0 0 78 36" class="buy-weapon-icon" aria-hidden="true"><g fill="${base}" stroke="#0f172a" stroke-width="1">${shape}</g><rect x="20" y="14" width="18" height="2.5" rx="1" fill="${acc}"/></svg>`;
  }
  const gid = `bg_${w.id}`;
  return `<svg width="78" height="36" viewBox="0 0 78 36" class="buy-weapon-icon" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.32"/><stop offset="50%" stop-color="${base}"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
    <g fill="url(#${gid})" stroke="${acc}" stroke-width="0.9">${shape}</g>
    <rect x="20" y="14" width="22" height="2.5" rx="1" fill="${acc}"/>
    <line x1="12" y1="13" x2="50" y2="13" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1"/>
  </svg>`;
}

function openBuyMenu(player, lang, teammates, callbacks, opts = {}) {
  const modal = document.getElementById('modal-layer');
  let activeCat = 'rifle';
  let feedbackMsg = '';
  let feedbackColor = '#4ade80';
  const weaponQuality = ['low', 'medium', 'high'].includes(opts.weaponQuality) ? opts.weaponQuality : 'high';

  const render = () => {
    modal.classList.remove('hidden');
    const cats = WEAPON_CATEGORIES.filter((c) => c !== 'melee');
    const items = getShopWeapons().filter((w) => w.category === activeCat);
    const curArmorId = getActorArmorId(player);

    modal.innerHTML = `
      <div class="modal-card" style="width:min(780px,94vw);">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <strong style="font-size:19px;color:#4ade80">$${player.money}</strong>
            <span style="font-size:12px;color:var(--muted)">${t('hud_buy_phase', lang)}</span>
            <span class="buy-q-badge">Quality: ${weaponQuality.toUpperCase()}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button id="buy-last" class="btn">${t('buy_last', lang)}</button>
            <button id="buy-drop" class="btn" ${player.primaryId ? '' : 'disabled'}>${t('buy_drop', lang)}</button>
            <button id="buy-close" class="btn btn-primary">${t('close', lang)}</button>
          </div>
        </div>

        <div id="buy-feedback" class="buy-feedback ${feedbackMsg ? '' : 'hidden'}" style="color:${feedbackColor};">${escHtml(feedbackMsg)}</div>

        <div class="tab-row" style="margin:10px 0;">
          ${cats.map((c) => `<button data-cat="${c}" class="btn ${c === activeCat ? 'btn-primary' : ''}">${c.toUpperCase()}</button>`).join('')}
        </div>

        <div class="buy-grid">
          ${items.map((w) => {
            const prev = getWeaponPurchasePreview(player, w.id);
            const owned = prev.reason === 'already_owned';
            const afford = prev.ok;
            const dmgPct = Math.min(100, Math.round((w.damage.head / 250) * 100));
            const rofPct = Math.min(100, Math.round((0.12 / Math.max(0.07, w.fireInterval)) * 60));
            const priceLabel = owned
              ? 'EQUIPPED'
              : (prev.refund > 0
                ? (prev.netDelta >= 0 ? `+$${prev.netDelta} net` : `-$${Math.abs(prev.netDelta)} net`)
                : (w.price === 0 ? 'FREE' : `$${w.price}`));
            const subSwap = (!owned && prev.oldW && prev.refund > 0)
              ? `<div class="buy-refund-note">Sells ${escHtml(prev.oldW.name)} (+$${prev.refund})</div>`
              : (!owned && prev.oldW && w.price === 0 ? `<div class="buy-refund-note">Swaps ${escHtml(prev.oldW.name)}</div>` : '');
            return `
              <button data-wid="${w.id}" class="buy-item ${!afford && !owned ? 'cant-afford' : ''} ${owned ? 'is-owned' : ''}" ${!afford || owned ? 'disabled' : ''}>
                <div class="row-between">
                  <strong>${w.name}</strong>
                  <span style="color:${owned ? '#4ade80' : !afford ? '#ef4444' : prev.netDelta > 0 ? '#4ade80' : '#facc15'};font-weight:800;font-size:12px;">${priceLabel}</span>
                </div>
                <div style="display:flex;justify-content:center;margin:4px 0 2px;">${renderShopWeaponIcon(w, weaponQuality)}</div>
                ${subSwap}
                <div style="font-size:11px;color:var(--muted)">H:${w.damage.head} B:${w.damage.body} • ${w.magSize}</div>
                <div class="stat-mini-bar"><div style="width:${dmgPct}%"></div></div>
                <div class="stat-mini-bar"><div style="width:${rofPct}%;background:#38bdf8"></div></div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="grid-2" style="margin-top:10px;">
          ${Object.values(ARMOR).map((ar) => {
            const prev = getArmorPurchasePreview(player, ar.id);
            const owned = prev.reason === 'already_owned';
            const afford = prev.ok;
            const priceLabel = owned
              ? 'EQUIPPED'
              : (prev.refund > 0
                ? (prev.netDelta >= 0 ? `+$${prev.netDelta} net` : `-$${Math.abs(prev.netDelta)} net`)
                : `$${ar.price}`);
            const subNote = (!owned && prev.oldAr && prev.refund > 0)
              ? `<div class="buy-refund-note">Sells ${escHtml(t(prev.oldAr.nameKey, lang))} (+$${prev.refund})</div>`
              : (prev.isRepair ? `<div class="buy-refund-note">Refills damaged vest (${Math.ceil(player.armor)}/${ar.amount})</div>` : (curArmorId === ar.id ? '' : ''));
            return `
              <button data-armor="${ar.id}" class="buy-item ${!afford && !owned ? 'cant-afford' : ''} ${owned ? 'is-owned' : ''}" ${!afford || owned ? 'disabled' : ''}>
                <div class="row-between">
                  <strong>${t(ar.nameKey, lang)}</strong>
                  <span style="color:${owned ? '#4ade80' : !afford ? '#ef4444' : prev.netDelta > 0 ? '#4ade80' : '#38bdf8'};font-weight:800;">${priceLabel}</span>
                </div>
                ${subNote}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    modal.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => { activeCat = b.getAttribute('data-cat'); audio.playClick(1.0); render(); };
    });

    modal.querySelectorAll('[data-wid]').forEach((b) => {
      b.onclick = () => {
        const wid = b.getAttribute('data-wid');
        const out = callbacks.onBuyWeapon(wid);
        if (out && out.ok) {
          feedbackMsg = formatPurchaseMsg(out, lang);
          feedbackColor = out.netDelta > 0 ? '#4ade80' : '#fde68a';
          audio.playClick(1.2);
          render();
        }
      };
    });

    modal.querySelectorAll('[data-armor]').forEach((b) => {
      b.onclick = () => {
        const aid = b.getAttribute('data-armor');
        const out = callbacks.onBuyArmor(aid);
        if (out && out.ok) {
          feedbackMsg = formatPurchaseMsg(out, lang);
          feedbackColor = out.netDelta > 0 ? '#4ade80' : '#7dd3fc';
          audio.playClick(1.15);
          render();
        }
      };
    });

    document.getElementById('buy-last').onclick = () => {
      const out = callbacks.onBuyLast();
      if (out && (out === true || out.ok)) {
        feedbackMsg = out.msg || 'Equipped last loadout.';
        feedbackColor = '#4ade80';
        audio.playClick(1.2);
        render();
      }
    };

    document.getElementById('buy-drop').onclick = () => {
      if (callbacks.onDropToTeammate(teammates)) {
        feedbackMsg = 'Dropped primary weapon to teammate.';
        feedbackColor = '#38bdf8';
        audio.playClick(0.9);
        render();
      }
    };

    document.getElementById('buy-close').onclick = () => {
      modal.classList.add('hidden');
      callbacks.onClose();
    };
  };

  render();
}

// ===== src/game/bots.js =====
// AI bots for Arena Strike (5v5 economy + cover/peek) and Sniper Shooter (noob1.. FFA).
// Bots never see or shoot through walls before spotting a target via raycast LOS.

function turnTowardAngle(current, target, maxStep) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * maxStep;
}

function findCoverSpot(bot, enemy, world) {
  if (!world || !world.boxes || world.boxes.length === 0) return null;
  const ex = enemy.x - bot.x;
  const ez = enemy.z - bot.z;
  const ed = Math.hypot(ex, ez) || 1;
  const edx = ex / ed;
  const edz = ez / ed;
  let best = null;
  let bestDist = 14;
  for (let i = 0; i < world.boxes.length; i++) {
    const b = world.boxes[i];
    if (b.broken || b.glass || b.rotY || b.maxY < 1.3) continue;
    const cx = (b.minX + b.maxX) * 0.5;
    const cz = (b.minZ + b.maxZ) * 0.5;
    const d = Math.hypot(cx - bot.x, cz - bot.z);
    if (d < 1.5 || d > bestDist) continue;
    // Stand on the side of the obstacle opposite the enemy
    const halfSpan = Math.max(b.maxX - b.minX, b.maxZ - b.minZ) * 0.5 + 0.85;
    const sx = cx - edx * halfSpan;
    const sz = cz - edz * halfSpan;
    if (sx < world.bounds.minX + 1 || sx > world.bounds.maxX - 1 || sz < world.bounds.minZ + 1 || sz > world.bounds.maxZ - 1) continue;
    bestDist = d;
    best = { x: sx, z: sz };
  }
  return best;
}

function botBuyLoadout(bot) {
  if (bot.primaryId && bot.primaryId !== 'pop') {
    purchaseArmorForActor(bot, 'heavy');
    return;
  }
  const prefs = ['titan', 'arenful', 'skyline', 'buzz', 'falcon', 'zip', 'thunder'];
  for (let i = 0; i < prefs.length; i++) {
    const res = purchaseWeaponForActor(bot, prefs[i]);
    if (res.ok) break;
  }
  if (bot.armor < 25) {
    purchaseArmorForActor(bot, 'light');
  }
}

const QUICK_CHAT_LINES = ['Nice try', 'Nice one', 'Easy', 'Okay', 'Yes', 'No', 'Oh my god'];

const VOICE_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:global.stun.twilio.com:3478' }
];

function shouldPlayEnemyFootstep(actor, isEnemy, distToLocal) {
  return Boolean(
    actor &&
    isEnemy &&
    actor.alive &&
    actor.moving &&
    actor.grounded !== false &&
    !actor.crouched &&
    !actor.walking &&
    distToLocal < 28
  );
}

function updateMinimapSpotted(actors, localActor, world, isArena, nowMs, spottedMap, ttlMs = 2000) {
  if (!spottedMap || !localActor || !world) return;
  for (const [id, entry] of spottedMap.entries()) {
    if (!entry || nowMs > entry.until) spottedMap.delete(id);
  }
  const observers = [];
  for (let i = 0; i < actors.length; i++) {
    const o = actors[i];
    if (!o.alive) continue;
    if (o.isLocal || (isArena && o.team === localActor.team)) observers.push(o);
  }
  for (let i = 0; i < actors.length; i++) {
    const e = actors[i];
    if (!e.alive || e.isLocal) continue;
    if (isArena && e.team === localActor.team) continue;
    let seen = false;
    for (let j = 0; j < observers.length; j++) {
      const o = observers[j];
      const d = Math.hypot(e.x - o.x, e.z - o.z);
      if (d <= 65 && hasLineOfSight(o.x, o.y + 1.55, o.z, e.x, e.y + 1.4, e.z, world)) {
        seen = true;
        break;
      }
    }
    if (seen) {
      spottedMap.set(e.id, { x: e.x, z: e.z, until: nowMs + ttlMs });
    }
  }
}

function recordActorPosSample(actor, nowMs, maxSamples = 26) {
  if (!actor) return;
  if (!actor.posHistory) actor.posHistory = [];
  const hist = actor.posHistory;
  const last = hist[hist.length - 1];
  if (last && nowMs - last.t < 18) return;
  hist.push({
    t: nowMs,
    x: actor.x,
    y: actor.y,
    z: actor.z,
    yaw: actor.yaw,
    pitch: actor.pitch || 0,
    crouched: Boolean(actor.crouched)
  });
  while (hist.length > maxSamples) hist.shift();
}

function rewindActorPos(actor, rewindMs, nowMs, maxRewindMs = 250) {
  if (!actor || !actor.posHistory || actor.posHistory.length === 0) return null;
  const clampR = Math.max(0, Math.min(maxRewindMs, Number(rewindMs) || 0));
  const targetT = nowMs - clampR;
  const hist = actor.posHistory;
  if (targetT <= hist[0].t) return { ...hist[0] };
  if (targetT >= hist[hist.length - 1].t) return { ...hist[hist.length - 1] };
  for (let i = hist.length - 1; i > 0; i--) {
    const a = hist[i - 1];
    const b = hist[i];
    if (targetT >= a.t && targetT <= b.t) {
      const span = Math.max(1, b.t - a.t);
      const u = (targetT - a.t) / span;
      return {
        t: targetT,
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        z: a.z + (b.z - a.z) * u,
        yaw: a.yaw,
        pitch: a.pitch,
        crouched: u > 0.5 ? b.crouched : a.crouched
      };
    }
  }
  return { ...hist[hist.length - 1] };
}

function buildDeltaStatePacket(cur, prev, forceKey = false) {
  const q = {
    x: Math.round(cur.x * 100),
    y: Math.round(cur.y * 100),
    z: Math.round(cur.z * 100),
    yw: Math.round(cur.yaw * 100),
    pt: Math.round((cur.pitch || 0) * 100),
    c: cur.crouched ? 1 : 0,
    a: cur.alive ? 1 : 0,
    w: cur.wId,
    hp: Math.round(cur.hp),
    wl: cur.walking ? 1 : 0,
    mv: cur.moving ? 1 : 0
  };
  if (forceKey || !prev) {
    return { packet: { type: 's', k: 1, ...q }, nextPrev: q };
  }
  const delta = { type: 's' };
  let changed = false;
  if (Math.abs(q.x - prev.x) >= 2) { delta.x = q.x; changed = true; }
  if (Math.abs(q.y - prev.y) >= 2) { delta.y = q.y; changed = true; }
  if (Math.abs(q.z - prev.z) >= 2) { delta.z = q.z; changed = true; }
  if (Math.abs(q.yw - prev.yw) >= 2) { delta.yw = q.yw; changed = true; }
  if (Math.abs(q.pt - prev.pt) >= 2) { delta.pt = q.pt; changed = true; }
  if (q.c !== prev.c) { delta.c = q.c; changed = true; }
  if (q.a !== prev.a) { delta.a = q.a; changed = true; }
  if (q.w !== prev.w) { delta.w = q.w; changed = true; }
  if (q.hp !== prev.hp) { delta.hp = q.hp; changed = true; }
  if (q.wl !== prev.wl) { delta.wl = q.wl; changed = true; }
  if (q.mv !== prev.mv) { delta.mv = q.mv; changed = true; }
  return { packet: changed ? delta : null, nextPrev: changed ? q : prev };
}

function applyDeltaStatePacket(actor, msg, nowMs = Date.now()) {
  if (!actor || !msg) return;
  const prevT = actor.netTarget || { x: actor.x, y: actor.y, z: actor.z, yaw: actor.yaw, pitch: actor.pitch || 0, ts: nowMs };
  const nx = typeof msg.x === 'number' ? msg.x / 100 : prevT.x;
  const ny = typeof msg.y === 'number' ? msg.y / 100 : prevT.y;
  const nz = typeof msg.z === 'number' ? msg.z / 100 : prevT.z;
  const nyw = typeof msg.yw === 'number' ? msg.yw / 100 : (typeof msg.yaw === 'number' ? msg.yaw / 100 : prevT.yaw);
  const npt = typeof msg.pt === 'number' ? msg.pt / 100 : (typeof msg.pitch === 'number' ? msg.pitch / 100 : prevT.pitch);
  const dtSec = Math.max(0.025, Math.min(0.4, (nowMs - (prevT.ts || nowMs)) / 1000));
  const vx = Math.max(-10, Math.min(10, (nx - prevT.x) / dtSec));
  const vz = Math.max(-10, Math.min(10, (nz - prevT.z) / dtSec));
  if (!actor.netTarget || Math.hypot(nx - actor.x, nz - actor.z) > 6.0) {
    actor.x = nx; actor.y = ny; actor.z = nz; actor.yaw = nyw; actor.pitch = npt;
  }
  actor.netTarget = { x: nx, y: ny, z: nz, yaw: nyw, pitch: npt, vx, vz, ts: nowMs };
  if (msg.c !== undefined) actor.crouched = Boolean(msg.c);
  if (msg.a !== undefined) actor.alive = Boolean(msg.a);
  if (msg.wl !== undefined || msg.wlk !== undefined) actor.walking = Boolean(msg.wl !== undefined ? msg.wl : msg.wlk);
  if (typeof msg.mv === 'number') actor.moving = Boolean(msg.mv);
  if (msg.w) actor.activeWeaponId = msg.w;
  if (typeof msg.hp === 'number') actor.hp = msg.hp;
}

function probeWallDistance(ox, oy, oz, dx, dz, world, maxDist = 2.6) {
  if (!world || !world.boxes) return maxDist;
  let best = maxDist;
  for (let i = 0; i < world.boxes.length; i++) {
    const b = world.boxes[i];
    if (b.broken || b.glass || b.maxY < oy - 0.15) continue;
    const t = rayIntersectAABB(ox, oy, oz, dx, 0, dz, b, best);
    if (t >= 0 && t < best) best = t;
  }
  return best;
}

function pickOpenDirection(bot, world) {
  let bestAng = bot.ai ? bot.ai.dirAngle + Math.PI : Math.random() * Math.PI * 2;
  let bestClear = -1;
  const start = Math.random() * Math.PI * 2;
  for (let i = 0; i < 8; i++) {
    const ang = start + (i / 8) * Math.PI * 2;
    const clear = probeWallDistance(bot.x, bot.y + 1.0, bot.z, Math.cos(ang), Math.sin(ang), world, 9.0);
    if (clear > bestClear) {
      bestClear = clear;
      bestAng = ang;
    }
  }
  return bestAng;
}

function steerAroundWalls(bot, vx, vz, speed, world) {
  const mag = Math.hypot(vx, vz);
  if (mag < 0.05 || !world) return { vx, vz };
  const baseAng = Math.atan2(vz, vx);
  const fDist = probeWallDistance(bot.x, bot.y + 1.0, bot.z, Math.cos(baseAng), Math.sin(baseAng), world, 2.2);
  if (fDist > 1.75) return { vx, vz };
  const offsets = [0.7, -0.7, 1.35, -1.35, Math.PI * 0.78, -Math.PI * 0.78];
  let bestAng = baseAng;
  let bestClear = fDist;
  for (let i = 0; i < offsets.length; i++) {
    const a = baseAng + offsets[i];
    const c = probeWallDistance(bot.x, bot.y + 1.0, bot.z, Math.cos(a), Math.sin(a), world, 4.5);
    if (c > bestClear + 0.15) {
      bestClear = c;
      bestAng = a;
    }
  }
  return { vx: Math.cos(bestAng) * speed, vz: Math.sin(bestAng) * speed };
}

class VoiceChatManager {
  constructor(config, net, getSettings, onState) {
    this.config = config;
    this.net = net;
    this.getSettings = getSettings;
    this.onState = onState;
    this.stream = null;
    this.talking = false;
    this.joined = false;
    this.pcs = new Map();
    this.audioEls = new Map();
    this.audioHost = null;
    this.myId = (net && net.myId) || '';
    this.roomCode = (config && config.roomCode) || (net && net.roomCode) || '';
    this.destroyed = false;
  }

  getRemotePeerIds() {
    if (!this.config.online || !this.config.players) return [];
    return this.config.players
      .filter((p) => p && !p.isBot && p.id && p.id !== this.myId)
      .map((p) => p.id);
  }

  isAvailable() {
    const st = this.getSettings();
    const hasOnlinePeers = Boolean(this.config.online && this.roomCode && this.getRemotePeerIds().length > 0 && window.ArenaBackend && typeof window.ArenaBackend.voiceSignalJoin === 'function');
    return Boolean(st.voiceEnabled !== false && hasOnlinePeers && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof RTCPeerConnection === 'function');
  }

  emitState(statusText) {
    const st = this.getSettings();
    this.onState?.({
      available: this.isAvailable(),
      enabled: st.voiceEnabled !== false,
      talking: this.talking,
      statusText
    });
  }

  async ensureJoined() {
    if (this.joined || !this.isAvailable()) return false;
    this.joined = true;
    if (!this.audioHost) {
      this.audioHost = document.createElement('div');
      this.audioHost.className = 'hidden';
      document.body.appendChild(this.audioHost);
    }
    const bk = window.ArenaBackend;
    await bk.voiceSignalJoin(this.roomCode, this.myId, (msg) => this.handleSignal(msg));
    const remotes = this.getRemotePeerIds();
    for (let i = 0; i < remotes.length; i++) {
      const pid = remotes[i];
      if (this.myId < pid) {
        await this.ensurePeer(pid, true);
      }
    }
    return true;
  }

  async ensurePeer(remoteId, createOffer) {
    let pc = this.pcs.get(remoteId);
    if (pc) return pc;
    pc = new RTCPeerConnection({ iceServers: VOICE_ICE_SERVERS });
    this.pcs.set(remoteId, pc);

    if (this.stream) {
      this.stream.getTracks().forEach((tr) => pc.addTrack(tr, this.stream));
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate && window.ArenaBackend) {
        window.ArenaBackend.voiceSignalSend(this.roomCode, this.myId, remoteId, { candidate: ev.candidate });
      }
    };

    pc.ontrack = (ev) => {
      const remoteStream = ev.streams && ev.streams[0];
      if (!remoteStream) return;
      let el = this.audioEls.get(remoteId);
      if (!el && this.audioHost) {
        el = document.createElement('audio');
        el.autoplay = true;
        el.playsInline = true;
        this.audioHost.appendChild(el);
        this.audioEls.set(remoteId, el);
      }
      if (el) {
        const st = this.getSettings();
        el.volume = Math.max(0, Math.min(1, (st.volMaster ?? 0.85) * (st.volVoice ?? 0.8)));
        el.srcObject = remoteStream;
      }
    };

    if (createOffer) {
      try {
        const offer = await pc.createOffer({ offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        await window.ArenaBackend.voiceSignalSend(this.roomCode, this.myId, remoteId, { sdp: pc.localDescription });
      } catch (_) {}
    }
    return pc;
  }

  async handleSignal(msg) {
    if (this.destroyed || !msg || !msg.from || !msg.payload) return;
    const pc = await this.ensurePeer(msg.from, false);
    const p = msg.payload;
    try {
      if (p.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(p.sdp));
        if (p.sdp.type === 'offer') {
          const ans = await pc.createAnswer();
          await pc.setLocalDescription(ans);
          await window.ArenaBackend.voiceSignalSend(this.roomCode, this.myId, msg.from, { sdp: pc.localDescription });
        }
      } else if (p.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(p.candidate));
      }
    } catch (_) {}
  }

  async toggleTalk() {
    const st = this.getSettings();
    if (st.voiceEnabled === false) {
      this.emitState('Voice is disabled in Settings');
      return false;
    }
    if (!this.isAvailable()) {
      this.emitState('Voice chat is available online with players');
      return false;
    }
    if (this.talking) {
      this.talking = false;
      if (this.stream) this.stream.getAudioTracks().forEach((t) => { t.enabled = false; });
      this.emitState('Muted (Tap to talk)');
      return false;
    }
    try {
      if (!this.stream) {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        this.pcs.forEach((pc) => {
          this.stream.getTracks().forEach((tr) => {
            try { pc.addTrack(tr, this.stream); } catch (_) {}
          });
        });
      }
      this.stream.getAudioTracks().forEach((t) => { t.enabled = true; });
      this.talking = true;
      await this.ensureJoined();
      this.emitState('Talking (Tap to mute)');
      return true;
    } catch (_) {
      this.talking = false;
      this.emitState('Mic permission denied');
      return false;
    }
  }

  syncVolume() {
    const st = this.getSettings();
    const vol = Math.max(0, Math.min(1, (st.volMaster ?? 0.85) * (st.volVoice ?? 0.8)));
    this.audioEls.forEach((el) => { el.volume = vol; });
    if (st.voiceEnabled === false && this.talking) {
      this.talking = false;
      if (this.stream) this.stream.getAudioTracks().forEach((t) => { t.enabled = false; });
    }
    this.emitState();
  }

  destroy() {
    this.destroyed = true;
    this.talking = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
      this.stream = null;
    }
    this.pcs.forEach((pc) => { try { pc.close(); } catch (_) {} });
    this.pcs.clear();
    this.audioEls.forEach((el) => { try { el.srcObject = null; el.remove(); } catch (_) {} });
    this.audioEls.clear();
    if (this.audioHost) { try { this.audioHost.remove(); } catch (_) {} this.audioHost = null; }
    if (this.joined && this.roomCode && this.myId && window.ArenaBackend && typeof window.ArenaBackend.voiceSignalLeave === 'function') {
      window.ArenaBackend.voiceSignalLeave(this.roomCode, this.myId);
    }
  }
}

function updateBotAI(bot, actors, world, dt, nowMs, config, onFireBot) {
  if (!bot.alive) return;
  const diffKey = config.difficulty === 'expert' ? 'hard' : (config.difficulty || 'normal');
  const dp = BOT_DIFFICULTY[diffKey] || BOT_DIFFICULTY.normal;
  if (!bot.ai) {
    bot.ai = {
      dirAngle: Math.random() * Math.PI * 2,
      strafeTimer: 0,
      strafeSign: Math.random() < 0.5 ? 1 : -1,
      spottedAt: 0,
      targetId: null,
      nextJump: nowMs + 2000,
      burstLeft: 0,
      burstPauseUntil: 0,
      loseTrackUntil: 0,
      coverUntil: 0,
      coverSpot: null,
      lastKnown: null,
      lastEnemyHp: 100,
      lastPos: { x: bot.x, z: bot.z },
      stuckTimer: 0,
      holdUntil: 0,
      holdYaw: bot.yaw,
      tradeTarget: null,
      tradeUntil: 0
    };
  }
  const ai = bot.ai;

  // Stuck detector: never stand still or grind into walls
  const movedDist = Math.hypot(bot.x - (ai.lastPos ? ai.lastPos.x : bot.x), bot.z - (ai.lastPos ? ai.lastPos.z : bot.z));
  ai.lastPos = { x: bot.x, z: bot.z };
  if (!config.freezeInSpawn && movedDist < Math.max(0.015, dt * 0.65) && nowMs > ai.holdUntil) {
    ai.stuckTimer += dt;
    if (ai.stuckTimer > 0.38) {
      ai.stuckTimer = 0;
      ai.dirAngle = pickOpenDirection(bot, world);
      ai.strafeSign = -ai.strafeSign;
      ai.coverSpot = null;
      ai.coverUntil = 0;
    }
  } else {
    ai.stuckTimer = Math.max(0, ai.stuckTimer - dt * 2);
  }

  // Find closest visible enemy (respects spawnProtectUntil & buy barriers)
  let bestEnemy = null;
  let bestDist = dp.sightRange;
  for (let i = 0; i < actors.length; i++) {
    const e = actors[i];
    if (!e.alive || e.id === bot.id) continue;
    if (e.spawnProtectUntil && nowMs < e.spawnProtectUntil) continue;
    if (config.mode === 'arena_strike' && e.team === bot.team) continue;
    const d = Math.hypot(e.x - bot.x, e.z - bot.z);
    if (d <= bestDist && hasLineOfSight(bot.x, bot.y + 1.5, bot.z, e.x, e.y + 1.4, e.z, world)) {
      bestDist = d;
      bestEnemy = e;
    }
  }

  // Occasionally lose track briefly to avoid robotic tracking
  if (bestEnemy && nowMs > ai.loseTrackUntil && Math.random() < dp.loseTrackChance * dt) {
    ai.loseTrackUntil = nowMs + dp.loseTrackSec * 1000;
    ai.coverSpot = findCoverSpot(bot, bestEnemy, world);
    if (ai.coverSpot) ai.coverUntil = nowMs + 1400;
    ai.targetId = null;
  }
  if (nowMs < ai.loseTrackUntil) {
    bestEnemy = null;
  }

  ai.strafeTimer -= dt;
  if (ai.strafeTimer <= 0) {
    ai.strafeTimer = 1.0 + Math.random() * 1.4;
    ai.dirAngle += (Math.random() - 0.5) * 1.8;
    ai.strafeSign = Math.random() < 0.5 ? 1 : -1;
    // Periodically hold an angle near cover instead of blindly sprinting in
    if (!config.freezeInSpawn && !bestEnemy && nowMs > ai.tradeUntil && Math.random() < 0.28) {
      ai.holdUntil = nowMs + 1400 + Math.random() * 1500;
      ai.holdYaw = pickOpenDirection(bot, world);
    }
  }

  // During buy phase bots roam neatly inside their own spawn barrier wall
  let moveSpeed = (config.freezeInSpawn ? 2.8 : 4.4) * dp.speedMult;

  let vx = Math.cos(ai.dirAngle) * moveSpeed;
  let vz = Math.sin(ai.dirAngle) * moveSpeed;

  // Move to cover if currently taking cover (or recently hurt)
  const hurtRecently = nowMs - (bot.lastDamagedAt || 0) < 1600;
  if (hurtRecently && bestEnemy && !ai.coverSpot) {
    ai.coverSpot = findCoverSpot(bot, bestEnemy, world);
    if (ai.coverSpot) ai.coverUntil = nowMs + 1600;
  }

  // Group lightly with nearest alive teammate in 5v5 so bots don't feed one by one
  let nearestAlly = null;
  let nearestAllyDist = Infinity;
  if (!config.freezeInSpawn && config.mode === 'arena_strike') {
    for (let i = 0; i < actors.length; i++) {
      const al = actors[i];
      if (!al.alive || al.id === bot.id || al.team !== bot.team) continue;
      const d = Math.hypot(al.x - bot.x, al.z - bot.z);
      if (d < nearestAllyDist) {
        nearestAllyDist = d;
        nearestAlly = al;
      }
    }
  }

  if (nowMs < ai.coverUntil && ai.coverSpot) {
    const cx = ai.coverSpot.x - bot.x;
    const cz = ai.coverSpot.z - bot.z;
    const cd = Math.hypot(cx, cz);
    if (cd > 0.7) {
      vx = (cx / cd) * moveSpeed;
      vz = (cz / cd) * moveSpeed;
    } else {
      ai.coverUntil = 0;
      ai.coverSpot = null;
      ai.holdUntil = nowMs + 900;
    }
  } else if (bestEnemy) {
    ai.holdUntil = 0;
    const dx = bestEnemy.x - bot.x;
    const dz = bestEnemy.z - bot.z;
    ai.lastKnown = { x: bestEnemy.x, z: bestEnemy.z };

    // Smooth limited turn speed (no instant snap aiming)
    const targetYaw = Math.atan2(-dx, -dz);
    const targetPitch = Math.atan2((bestEnemy.y + 1.08) - (bot.y + 1.5), Math.max(0.5, bestDist));
    const maxStep = dp.turnSpeedRad * dt;
    bot.yaw = turnTowardAngle(bot.yaw, targetYaw, maxStep);
    bot.pitch = turnTowardAngle(bot.pitch, targetPitch, maxStep * 0.8);

    // Strafe sideways & hold smart engagement spacing while fighting
    const strafe = ai.strafeSign * moveSpeed * 0.68;
    vx = (-dz / Math.max(1, bestDist)) * strafe;
    vz = (dx / Math.max(1, bestDist)) * strafe;
    if (bestDist < 8) {
      vx -= (dx / bestDist) * moveSpeed * 0.55;
      vz -= (dz / bestDist) * moveSpeed * 0.55;
    } else if (bot.hp < 45) {
      vx -= (dx / bestDist) * moveSpeed * 0.45;
      vz -= (dz / bestDist) * moveSpeed * 0.45;
    }

    if (ai.targetId !== bestEnemy.id) {
      ai.targetId = bestEnemy.id;
      ai.spottedAt = nowMs;
      ai.burstLeft = dp.burstMin + Math.floor(Math.random() * (dp.burstMax - dp.burstMin + 1));
    }

    // Wait reaction delay + turn alignment + burst cooldown before firing
    let yawErr = Math.abs(targetYaw - bot.yaw);
    while (yawErr > Math.PI) yawErr = Math.abs(yawErr - Math.PI * 2);

    if (!config.freezeInSpawn &&
        nowMs - ai.spottedAt >= dp.reactSec * 1000 &&
        nowMs >= ai.burstPauseUntil &&
        yawErr < 0.35 &&
        bot.fireCd <= 0) {
      const wId = bot.primaryId || bot.sidearmId || 'pop';
      const w = WEAPONS[wId] || WEAPONS.pop;
      bot.fireCd = w.fireInterval * (config.mode === 'sniper_shooter' ? 1.1 : 1.45);

      let missChance = dp.missRate;
      const targetSpd = bestEnemy.speed || 0;
      if (targetSpd > 1.2) missChance += dp.moveMissBonus;
      if (targetSpd > 2.6) missChance += dp.strafeMissBonus;
      if (!bestEnemy.grounded) missChance += dp.jumpMissBonus;
      missChance = Math.min(0.94, Math.max(0.05, missChance));

      const isMiss = Math.random() < missChance;
      const allowHeadshot = !isMiss && Math.random() < dp.headshotChance;
      const aimY = allowHeadshot ? (bestEnemy.y + 1.62) : (bestEnemy.y + 1.05);

      let dirX = dx / Math.max(0.5, bestDist);
      let dirY = (aimY - (bot.y + 1.5)) / Math.max(0.5, bestDist);
      let dirZ = dz / Math.max(0.5, bestDist);

      if (isMiss) {
        const err = dp.aimErrorRad * (0.7 + Math.random() * 0.9);
        const side = Math.random() < 0.5 ? -1 : 1;
        dirX += (-dz / Math.max(0.5, bestDist)) * side * err;
        dirZ += (dx / Math.max(0.5, bestDist)) * side * err;
        dirY += (Math.random() - 0.5) * err * 0.7;
      } else {
        const tiny = 0.014;
        dirX += (Math.random() - 0.5) * tiny;
        dirY += (Math.random() - 0.5) * tiny;
        dirZ += (Math.random() - 0.5) * tiny;
      }

      const len = Math.hypot(dirX, dirY, dirZ) || 1;
      onFireBot(bot, w, [dirX / len, dirY / len, dirZ / len], {
        damageMult: dp.damageMult,
        allowHeadshot
      });

      ai.burstLeft--;
      if (ai.burstLeft <= 0) {
        const pauseSec = dp.burstPauseMin + Math.random() * (dp.burstPauseMax - dp.burstPauseMin);
        ai.burstPauseUntil = nowMs + pauseSec * 1000;
        ai.burstLeft = dp.burstMin + Math.floor(Math.random() * (dp.burstMax - dp.burstMin + 1));
        ai.coverSpot = findCoverSpot(bot, bestEnemy, world);
        if (ai.coverSpot) ai.coverUntil = nowMs + 1200;
      }
    }
  } else if (!config.freezeInSpawn && ai.tradeTarget && nowMs < ai.tradeUntil) {
    // Trade kills: swing toward the killer's last position when a teammate just died nearby
    const tx = ai.tradeTarget.x - bot.x;
    const tz = ai.tradeTarget.z - bot.z;
    const td = Math.hypot(tx, tz);
    if (td > 2.6) {
      vx = (tx / td) * moveSpeed * 0.95;
      vz = (tz / td) * moveSpeed * 0.95;
      bot.yaw = turnTowardAngle(bot.yaw, Math.atan2(-tx, -tz), dp.turnSpeedRad * dt);
      bot.pitch = turnTowardAngle(bot.pitch, 0, dp.turnSpeedRad * dt);
    } else {
      ai.tradeTarget = null;
      ai.tradeUntil = 0;
      ai.holdUntil = nowMs + 1000;
    }
  } else if (!config.freezeInSpawn && nowMs < ai.holdUntil) {
    // Tactically hold an open angle (small micro-strafe rather than sprinting or freezing blindly)
    vx = Math.cos(ai.holdYaw + Math.PI * 0.5) * ai.strafeSign * 0.35;
    vz = Math.sin(ai.holdYaw + Math.PI * 0.5) * ai.strafeSign * 0.35;
    bot.yaw = turnTowardAngle(bot.yaw, Math.atan2(-Math.cos(ai.holdYaw), -Math.sin(ai.holdYaw)), dp.turnSpeedRad * 0.7 * dt);
    bot.pitch = turnTowardAngle(bot.pitch, 0, dp.turnSpeedRad * dt);
  } else {
    ai.targetId = null;
    // Stay reasonably grouped with teammates instead of scattering solo
    if (nearestAlly && nearestAllyDist > 13) {
      const gx = nearestAlly.x - bot.x;
      const gz = nearestAlly.z - bot.z;
      const gd = Math.max(1, nearestAllyDist);
      vx = (gx / gd) * moveSpeed * 0.85;
      vz = (gz / gd) * moveSpeed * 0.85;
    } else if (nearestAlly && nearestAllyDist < 2.2) {
      const sx = bot.x - nearestAlly.x;
      const sz = bot.z - nearestAlly.z;
      const sd = Math.max(0.4, nearestAllyDist);
      vx += (sx / sd) * 1.4;
      vz += (sz / sd) * 1.4;
    }
    const travelYaw = Math.atan2(-vx, -vz);
    bot.yaw = turnTowardAngle(bot.yaw, travelYaw, dp.turnSpeedRad * dt);
    bot.pitch = turnTowardAngle(bot.pitch, 0, dp.turnSpeedRad * dt);
  }

  // Wall-avoidance feelers so bots slide cleanly around walls and barriers
  if (Math.hypot(vx, vz) > 0.6) {
    const steered = steerAroundWalls(bot, vx, vz, moveSpeed, world);
    vx = steered.vx;
    vz = steered.vz;
  }

  // Occasional jump in Sniper Shooter
  if (!config.freezeInSpawn && config.mode === 'sniper_shooter' && bot.grounded && nowMs > ai.nextJump) {
    bot.vy = config.ruleset === 'pro' ? 4.7 : 6.5;
    ai.nextJump = nowMs + 2800 + Math.random() * 2500;
  }

  if (bot.fireCd > 0) bot.fireCd -= dt;
  movePlayerCapsule(bot, vx * dt, vz * dt, dt, world);
  bot.moving = !config.freezeInSpawn && (Math.abs(vx) + Math.abs(vz) > 0.25);
}

// ===== src/net/netInterface.js =====
// Swappable Network Layer Interface so PeerJS can be swapped for a dedicated Node.js server later.

class BaseNetAdapter {
  async connect(_profile) { throw new Error('Not implemented'); }
  async join(_queueOpts) { throw new Error('Not implemented'); }
  async createPrivateRoom(_queueOpts) { throw new Error('Not implemented'); }
  async joinPrivateRoom(_code, _queueOpts) { throw new Error('Not implemented'); }
  leave() {}
  send(_msg, _targetId = null) {}
  onMessage(_cb) { return () => {}; }
  isHost() { return false; }
  getPing() { return 0; }
}

// ===== src/net/peerNet.js =====
// Multi-server PeerJS signaling failover, public STUN + custom TURN config, Auto region detection (Egypt ME/EU priority),
// Permanent Party Manager (session-persistent code, 3s heartbeats, auto-reconnect, New Code), Lowest-Ping Host Election,
// and ArenaBackend room transport integration.

const DIRECTORY_PEER_ID = 'arenastrike-directory-v1';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BEST_SERVER_KEY = 'arena_strike_best_server_v1';

const NET_SERVER_CONFIG = {
  // === PASTE YOUR OWN CUSTOM PEERJS SIGNALING SERVER HERE ===
  // Leave host empty ('') to use the automatic multi-server list below.
  customSignalingServer: {
    host: '',
    port: 443,
    path: '/myapp',
    secure: true,
    region: 'auto'
  },

  // Signaling servers tried in order (default PeerJS cloud first, then regional/fallback endpoints, 4s timeout each)
  signalingServers: [
    { id: 'peerjs-cloud', label: 'PeerJS Cloud (Default)', region: 'global', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: true },
    { id: 'peerjs-me-edge', label: 'Middle East / Egypt Edge', region: 'me', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: false },
    { id: 'peerjs-eu-edge', label: 'Europe Fallback Edge', region: 'eu', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: false },
    { id: 'peerjs-as-edge', label: 'Asia Fallback Edge', region: 'as', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: false },
    { id: 'peerjs-us-edge', label: 'Americas Fallback Edge', region: 'us', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: false },
    { id: 'peerjs-cloud-backup', label: 'PeerJS Cloud Backup (80/443)', region: 'global', host: '0.peerjs.com', port: 443, path: '/', secure: true, isDefault: false }
  ],

  // Free public STUN servers (NAT traversal for phones & mobile data)
  stunServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:stun.nextcloud.org:443' },
    { urls: 'stun:stun.sipgate.net:3478' },
    { urls: 'stun:stun.freeswitch.org:3478' },
    { urls: 'stun:stun.stunprotocol.org:3478' }
  ],

  // === PASTE YOUR TURN SERVER HERE (url/urls, username, credential) ===
  // Fill in urls (e.g. 'turn:your.turn.server:3478'), username, and credential when needed.
  turnServers: [
    { urls: '', username: '', credential: '' }
  ]
};

function generateLobbyCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return out;
}

function buildRtcConfig() {
  const iceServers = [];
  for (let i = 0; i < NET_SERVER_CONFIG.stunServers.length; i++) {
    const s = NET_SERVER_CONFIG.stunServers[i];
    if (s && s.urls) iceServers.push({ urls: s.urls });
  }
  for (let i = 0; i < NET_SERVER_CONFIG.turnServers.length; i++) {
    const t = NET_SERVER_CONFIG.turnServers[i];
    const urls = t && (t.urls || t.url);
    if (urls && String(urls).trim() !== '') {
      const entry = { urls: String(urls).trim() };
      if (t.username) entry.username = String(t.username);
      if (t.credential) entry.credential = String(t.credential);
      iceServers.push(entry);
    }
  }
  return { iceServers, iceCandidatePoolSize: 4 };
}

function detectAutoRegion() {
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    const lang = (typeof navigator !== 'undefined' && (navigator.language || '') || '').toLowerCase();
    const isEgyptOrMe = tz.includes('cairo') || tz.includes('riyadh') || tz.includes('dubai') ||
      tz.includes('qatar') || tz.includes('kuwait') || tz.includes('bahrain') ||
      tz.includes('amman') || tz.includes('beirut') || tz.includes('muscat') ||
      lang === 'ar-eg' || lang === 'ar-sa' || lang === 'ar-ae';
    if (isEgyptOrMe) return { region: 'me', order: ['me', 'eu', 'global', 'as', 'us'] };
    if (tz.startsWith('europe/')) return { region: 'eu', order: ['eu', 'me', 'global', 'us', 'as'] };
    if (tz.startsWith('asia/') || tz.startsWith('australia/') || tz.startsWith('pacific/')) {
      return { region: 'as', order: ['as', 'me', 'global', 'eu', 'us'] };
    }
    if (tz.startsWith('america/')) return { region: 'us', order: ['us', 'global', 'eu', 'me', 'as'] };
  } catch (_) {}
  return { region: 'global', order: ['global', 'me', 'eu', 'as', 'us'] };
}

function readBestServerRecord() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(BEST_SERVER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function rememberBestServer(serverId, latencyMs) {
  try {
    if (typeof localStorage === 'undefined' || !serverId) return;
    localStorage.setItem(BEST_SERVER_KEY, JSON.stringify({
      id: serverId,
      latencyMs: Math.round(latencyMs || 0),
      updatedAt: Date.now()
    }));
  } catch (_) {}
}

function getOrderedSignalingServers(regionPref = null) {
  let pref = regionPref;
  if (!pref) {
    try { pref = loadSave().settings?.region || 'auto'; } catch (_) { pref = 'auto'; }
  }
  const baseList = NET_SERVER_CONFIG.signalingServers.slice();
  const custom = NET_SERVER_CONFIG.customSignalingServer;
  const list = [];

  if (custom && custom.host && String(custom.host).trim() !== '') {
    list.push({
      id: 'custom-user-server',
      label: 'Custom Signaling Server',
      region: custom.region || 'auto',
      host: String(custom.host).trim(),
      port: Number(custom.port) || 443,
      path: String(custom.path || '/'),
      secure: custom.secure !== false,
      isDefault: false
    });
  }

  let order;
  if (pref === 'me') order = ['me', 'eu', 'global', 'as', 'us'];
  else if (pref === 'eu') order = ['eu', 'me', 'global', 'us', 'as'];
  else if (pref === 'as') order = ['as', 'me', 'global', 'eu', 'us'];
  else if (pref === 'us') order = ['us', 'global', 'eu', 'me', 'as'];
  else order = detectAutoRegion().order;

  const rankOf = (srv) => {
    const idx = order.indexOf(srv.region || 'global');
    return idx >= 0 ? idx : order.length;
  };

  // Sort keeping default PeerJS cloud & regional priorities clear
  const sorted = baseList.slice().sort((a, b) => {
    if (pref === 'auto') {
      const ra = rankOf(a);
      const rb = rankOf(b);
      if (ra !== rb) return ra - rb;
    } else {
      const aMatch = a.region === pref ? 0 : 1;
      const bMatch = b.region === pref ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
    }
    if (a.isDefault && !b.isDefault) return -1;
    if (!a.isDefault && b.isDefault) return 1;
    return rankOf(a) - rankOf(b);
  });

  // Put remembered fastest working server for this device first when still fresh (< 7 days)
  const best = readBestServerRecord();
  if (best && best.id && (Date.now() - (best.updatedAt || 0) < 7 * 24 * 3600 * 1000)) {
    const idx = sorted.findIndex((s) => s.id === best.id);
    if (idx > 0) {
      const [hit] = sorted.splice(idx, 1);
      sorted.unshift(hit);
    }
  }

  for (let i = 0; i < sorted.length; i++) list.push(sorted[i]);
  return list;
}

function connectSinglePeerServer(desiredId, srv, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    if (typeof window.Peer !== 'function') {
      reject(new Error('PeerJS missing'));
      return;
    }
    const peerOpts = {
      config: buildRtcConfig(),
      debug: 0
    };
    if (srv && !srv.isDefault && srv.host) {
      peerOpts.host = srv.host;
      if (srv.port) peerOpts.port = srv.port;
      if (srv.path) peerOpts.path = srv.path;
      peerOpts.secure = srv.secure !== false;
    }

    const t0 = performance.now();
    let peer;
    try {
      peer = desiredId ? new window.Peer(desiredId, peerOpts) : new window.Peer(peerOpts);
    } catch (err) {
      reject(err);
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { peer.destroy(); } catch (_) {}
      reject(new Error('timeout'));
    }, timeoutMs);

    peer.on('open', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      peer.__as5ServerId = srv ? srv.id : 'default';
      peer.__as5OpenLatencyMs = Math.max(1, Math.round(performance.now() - t0));
      resolve(peer);
    });
    peer.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { peer.destroy(); } catch (_) {}
      reject(err || new Error('peer-error'));
    });
  });
}

async function createPeerSafe(desiredId = null, perServerTimeoutMs = 4000, opts = {}) {
  if (typeof window.Peer !== 'function') {
    throw new Error('PeerJS missing');
  }
  const servers = opts.servers || getOrderedSignalingServers(opts.region || null);
  let lastErr = new Error('timeout');

  for (let i = 0; i < servers.length; i++) {
    const srv = servers[i];
    try {
      const peer = await connectSinglePeerServer(desiredId, srv, perServerTimeoutMs);
      rememberBestServer(srv.id, peer.__as5OpenLatencyMs || 0);
      return peer;
    } catch (err) {
      lastErr = err;
      // unavailable-id means this signaling server responded and is alive; surface immediately so room/party slot retry doesn't stall
      if (err && err.type === 'unavailable-id') {
        rememberBestServer(srv.id, 50);
        throw err;
      }
    }
  }
  throw lastErr;
}

function openConnFast(peer, targetId, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let conn;
    try {
      conn = peer.connect(targetId, { reliable: true });
    } catch (err) {
      reject(err || new Error('conn-error'));
      return;
    }
    const cleanup = () => {
      clearTimeout(timer);
      if (peer.off) peer.off('error', onPeerErr);
      else if (peer.removeListener) peer.removeListener('error', onPeerErr);
    };
    const fail = (reason) => {
      if (settled) return;
      settled = true;
      cleanup();
      try { conn.close(); } catch (_) {}
      reject(new Error(reason));
    };
    const onPeerErr = (err) => {
      if (err && err.type === 'peer-unavailable') fail('unavailable');
    };
    const timer = setTimeout(() => fail('timeout'), timeoutMs);
    peer.on('error', onPeerErr);
    conn.on('open', () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(conn);
    });
    conn.on('error', () => fail('conn-error'));
  });
}

class PeerDirectory {
  constructor() {
    this.hostPeer = null;
    this.isDirHost = false;
    this.rooms = new Map();
    this.cachedSnapshot = new Map();
    this.pruneTimer = 0;
    this.hbTimer = 0;
    this.regPeer = null;
    this.regConn = null;
    this.activeRoomGetter = null;
    this.claimingPromise = null;
  }

  pruneExpired() {
    const now = Date.now();
    for (const [code, r] of this.rooms.entries()) {
      if (now - r.lastHb > 10000) this.rooms.delete(code);
    }
  }

  getPublicList() {
    this.pruneExpired();
    return Array.from(this.rooms.values()).map((r) => ({
      code: r.code,
      name: r.name,
      mode: r.mode,
      ruleset: r.ruleset,
      oneShot: Boolean(r.oneShot),
      mapId: r.mapId,
      maxPlayers: r.maxPlayers,
      playerCount: r.playerCount,
      hostPeerId: r.hostPeerId
    }));
  }

  async claimDirectory() {
    if (this.isDirHost && this.hostPeer && !this.hostPeer.destroyed) return true;
    if (this.claimingPromise) return this.claimingPromise;

    this.claimingPromise = (async () => {
      try {
        const peer = await createPeerSafe(DIRECTORY_PEER_ID, 4000);
        this.hostPeer = peer;
        this.isDirHost = true;
        const now = Date.now();
        for (const [code, r] of this.cachedSnapshot.entries()) {
          if (now - r.lastHb <= 10000) this.rooms.set(code, { ...r });
        }
        clearInterval(this.pruneTimer);
        this.pruneTimer = setInterval(() => this.pruneExpired(), 4000);

        peer.on('connection', (conn) => {
          conn.on('data', (msg) => {
            try {
              if (!msg || typeof msg !== 'object') return;
              if (msg.type === 'dir_list') {
                conn.send({ type: 'dir_rooms', rooms: this.getPublicList() });
              } else if (msg.type === 'dir_register' && msg.room && msg.room.code) {
                const r = msg.room;
                this.rooms.set(r.code, {
                  code: String(r.code).slice(0, 8),
                  name: String(r.name || 'Room').slice(0, 22),
                  mode: r.mode === 'sniper_shooter' ? 'sniper_shooter' : 'arena_strike',
                  ruleset: r.ruleset === 'pro' ? 'pro' : 'normal',
                  oneShot: Boolean(r.oneShot),
                  mapId: String(r.mapId || 'yard'),
                  maxPlayers: Math.min(10, Math.max(2, Number(r.maxPlayers) || 10)),
                  playerCount: Math.min(10, Math.max(1, Number(r.playerCount) || 1)),
                  hostPeerId: String(r.hostPeerId || ''),
                  lastHb: Date.now()
                });
                conn.send({ type: 'dir_snapshot', rooms: this.getPublicList() });
              } else if (msg.type === 'dir_unregister' && msg.code) {
                this.rooms.delete(msg.code);
              }
            } catch (_) {}
          });
        });

        peer.on('close', () => {
          this.isDirHost = false;
          this.hostPeer = null;
          clearInterval(this.pruneTimer);
        });
        peer.on('error', () => {
          if (peer.destroyed) {
            this.isDirHost = false;
            this.hostPeer = null;
          }
        });
        return true;
      } catch (_) {
        return false;
      } finally {
        this.claimingPromise = null;
      }
    })();

    return this.claimingPromise;
  }

  async fetchPublicRooms() {
    if (this.isDirHost) return this.getPublicList();
    let client = null;
    try {
      client = await createPeerSafe(null, 4000);
      const queryOnce = () => new Promise((resolve, reject) => {
        openConnFast(client, DIRECTORY_PEER_ID, 3500).then((conn) => {
          const timer = setTimeout(() => {
            try { conn.close(); } catch (_) {}
            reject(new Error('timeout'));
          }, 3000);
          conn.on('data', (msg) => {
            if (msg && msg.type === 'dir_rooms' && Array.isArray(msg.rooms)) {
              clearTimeout(timer);
              this.saveSnapshot(msg.rooms);
              try { conn.close(); } catch (_) {}
              resolve(msg.rooms);
            }
          });
          conn.send({ type: 'dir_list' });
        }).catch(reject);
      });

      try {
        return await queryOnce();
      } catch (_) {
        const claimed = await this.claimDirectory();
        if (claimed) return this.getPublicList();
        return await queryOnce();
      }
    } finally {
      if (client) { try { client.destroy(); } catch (_) {} }
    }
  }

  saveSnapshot(rooms) {
    const now = Date.now();
    this.cachedSnapshot.clear();
    rooms.forEach((r) => {
      if (r && r.code) this.cachedSnapshot.set(r.code, { ...r, lastHb: now });
    });
  }

  async pushRoomUpdate() {
    if (!this.activeRoomGetter) return;
    const room = this.activeRoomGetter();
    if (!room) return;

    if (this.isDirHost) {
      this.rooms.set(room.code, { ...room, lastHb: Date.now() });
      return;
    }

    try {
      if (!this.regPeer || this.regPeer.destroyed) {
        this.regPeer = await createPeerSafe(null, 4000);
      }
      if (!this.regConn || !this.regConn.open) {
        this.regConn = await openConnFast(this.regPeer, DIRECTORY_PEER_ID, 3200);
        this.regConn.on('data', (msg) => {
          if (msg && msg.type === 'dir_snapshot' && Array.isArray(msg.rooms)) {
            this.saveSnapshot(msg.rooms);
          }
        });
        this.regConn.on('close', () => {
          this.regConn = null;
          if (this.activeRoomGetter) this.handleDirectoryMissing();
        });
      }
      this.regConn.send({ type: 'dir_register', room });
    } catch (_) {
      this.regConn = null;
      await this.handleDirectoryMissing();
    }
  }

  async handleDirectoryMissing() {
    if (!this.activeRoomGetter) return;
    const claimed = await this.claimDirectory();
    const room = this.activeRoomGetter();
    if (claimed && room) {
      this.rooms.set(room.code, { ...room, lastHb: Date.now() });
      return;
    }
    try {
      if (!this.regPeer || this.regPeer.destroyed) {
        this.regPeer = await createPeerSafe(null, 4000);
      }
      this.regConn = await openConnFast(this.regPeer, DIRECTORY_PEER_ID, 3200);
      this.regConn.on('data', (msg) => {
        if (msg && msg.type === 'dir_snapshot' && Array.isArray(msg.rooms)) {
          this.saveSnapshot(msg.rooms);
        }
      });
      if (room) this.regConn.send({ type: 'dir_register', room });
    } catch (_) {}
  }

  startRoomHeartbeat(roomGetter) {
    this.stopRoomHeartbeat();
    this.activeRoomGetter = roomGetter;
    this.pushRoomUpdate();
    this.hbTimer = setInterval(() => this.pushRoomUpdate(), 3500);
  }

  unregisterRoom(code) {
    this.stopRoomHeartbeat();
    if (!code) return;
    if (this.isDirHost) {
      this.rooms.delete(code);
    } else if (this.regConn && this.regConn.open) {
      try { this.regConn.send({ type: 'dir_unregister', code }); } catch (_) {}
    }
    if (this.regConn) { try { this.regConn.close(); } catch (_) {} this.regConn = null; }
    if (this.regPeer) { try { this.regPeer.destroy(); } catch (_) {} this.regPeer = null; }
  }

  stopRoomHeartbeat() {
    clearInterval(this.hbTimer);
    this.hbTimer = 0;
    this.activeRoomGetter = null;
  }

  releaseIfOwned() {
    this.stopRoomHeartbeat();
    clearInterval(this.pruneTimer);
    if (this.regPeer) { try { this.regPeer.destroy(); } catch (_) {} this.regPeer = null; }
    if (this.hostPeer) { try { this.hostPeer.destroy(); } catch (_) {} this.hostPeer = null; }
    this.isDirHost = false;
  }
}

const peerDirectory = new PeerDirectory();

// Permanent Session Party Manager:
// Keeps ONE permanent sessionCode across matches until user leaves or leader generates a New code.
class PartyManager {
  constructor() {
    this.peer = null;
    this.myId = '';
    this.code = '';
    this.sessionCode = '';
    this.isLeader = false;
    this.maxSize = 5;
    this.members = []; // [{ id, name, look, isLeader, status: 'connected'|'reconnecting', lastHb, disconnectedAt }]
    this.conns = new Map();
    this.listeners = new Set();
    this.hbTimer = 0;
    this.reconnectTimer = 0;
    this.myProfile = null;
    this.lastLeaderHb = 0;
    this.intentionalLeave = false;
  }

  isActive() {
    return Boolean(this.sessionCode && this.code && !this.intentionalLeave && this.members.length > 0);
  }

  onUpdate(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  emit(evt) {
    this.listeners.forEach((fn) => {
      try { fn(evt); } catch (_) {}
    });
  }

  attachLeaderHandlers(peer) {
    peer.on('connection', (conn) => {
      conn.on('data', (msg) => {
        try {
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'party_hello' || msg.type === 'party_rejoin') {
            const matchId = msg.prevId || conn.peer;
            const existing = this.members.find((m) => m.id === matchId || m.id === conn.peer);
            if (!existing && this.members.length >= this.maxSize) {
              try { conn.send({ type: 'party_full' }); } catch (_) {}
              setTimeout(() => { try { conn.close(); } catch (_) {} }, 120);
              return;
            }
            if (msg.prevId && msg.prevId !== conn.peer) {
              this.conns.delete(msg.prevId);
            }
            this.conns.set(conn.peer, conn);
            const now = Date.now();
            this.members = this.members.filter((m) => m.id !== conn.peer && m.id !== msg.prevId);
            this.members.push({
              id: conn.peer,
              name: (msg.profile && msg.profile.name) || existing?.name || 'Friend',
              look: (msg.profile && msg.profile.look) || existing?.look || {},
              isLeader: false,
              status: 'connected',
              lastHb: now,
              disconnectedAt: 0
            });
            this.broadcastRoster();
          } else if (msg.type === 'party_hb_ack') {
            const m = this.members.find((x) => x.id === conn.peer);
            if (m) {
              const prevStatus = m.status;
              m.lastHb = Date.now();
              m.disconnectedAt = 0;
              m.status = 'connected';
              if (prevStatus !== 'connected') this.broadcastRoster();
            }
          } else if (msg.type === 'party_bye') {
            this.conns.delete(conn.peer);
            this.members = this.members.filter((m) => m.id !== conn.peer);
            this.broadcastRoster();
          }
        } catch (_) {}
      });

      const markReconnecting = () => {
        if (this.conns.get(conn.peer) !== conn) return;
        this.conns.delete(conn.peer);
        const m = this.members.find((x) => x.id === conn.peer);
        if (m && !m.isLeader) {
          m.status = 'reconnecting';
          m.disconnectedAt = m.disconnectedAt || Date.now();
          this.broadcastRoster();
        }
      };
      conn.on('close', markReconnecting);
      conn.on('error', markReconnecting);
    });

    peer.on('disconnected', () => {
      if (this.intentionalLeave || !this.peer || this.peer !== peer) return;
      try { peer.reconnect(); } catch (_) {}
    });
  }

  startHeartbeatLoop() {
    clearInterval(this.hbTimer);
    this.hbTimer = setInterval(() => {
      const now = Date.now();
      if (this.isLeader) {
        let changed = false;
        this.conns.forEach((c) => {
          if (c && c.open) {
            try { c.send({ type: 'party_hb', ts: now, code: this.code }); } catch (_) {}
          }
        });
        for (let i = this.members.length - 1; i >= 0; i--) {
          const m = this.members[i];
          if (m.isLeader) {
            m.status = 'connected';
            m.lastHb = now;
            continue;
          }
          const c = this.conns.get(m.id);
          const silentMs = now - (m.lastHb || now);
          if ((!c || !c.open || silentMs > 4500) && m.status !== 'reconnecting') {
            m.status = 'reconnecting';
            m.disconnectedAt = m.disconnectedAt || now;
            changed = true;
          }
          // Only prune after >18s unreachable
          if (m.status === 'reconnecting' && now - (m.disconnectedAt || now) > 18000) {
            this.conns.delete(m.id);
            this.members.splice(i, 1);
            changed = true;
          }
        }
        if (changed) this.broadcastRoster();
      } else {
        const leaderConn = this.getLeaderConn();
        if (leaderConn && leaderConn.open) {
          try { leaderConn.send({ type: 'party_hb_ack', ts: now }); } catch (_) {}
          if (this.lastLeaderHb && now - this.lastLeaderHb > 7500) {
            this.handleLeaderTransientDrop();
          }
        } else if (!this.intentionalLeave && this.code && !this.reconnectTimer) {
          this.handleLeaderTransientDrop();
        }
      }
    }, 3000);
  }

  getLeaderConn() {
    for (const c of this.conns.values()) {
      if (c) return c;
    }
    return null;
  }

  async createParty(profile) {
    this.leaveParty();
    this.intentionalLeave = false;
    this.myProfile = profile || { name: 'Player', look: {} };
    let code = '';
    let peer = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      code = generateLobbyCode(6);
      try {
        peer = await createPeerSafe(`as5-party-${code}`, 4000);
        break;
      } catch (err) {
        if (!err || err.type !== 'unavailable-id' || attempt === 3) throw err;
      }
    }
    this.peer = peer;
    this.myId = peer.id;
    this.code = code;
    this.sessionCode = code;
    this.isLeader = true;
    this.members = [{
      id: peer.id,
      name: this.myProfile?.name || 'Player',
      look: this.myProfile?.look || {},
      isLeader: true,
      status: 'connected',
      lastHb: Date.now(),
      disconnectedAt: 0
    }];

    this.attachLeaderHandlers(peer);
    this.startHeartbeatLoop();
    this.emit({ type: 'party_roster', members: this.getRosterSnapshot(), code: this.code });
    return { code: this.code, members: this.getRosterSnapshot() };
  }

  async newPartyCode() {
    if (!this.isLeader || !this.isActive()) return this.code;
    const oldPeer = this.peer;
    let nextCode = '';
    let nextPeer = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      nextCode = generateLobbyCode(6);
      if (nextCode === this.code) continue;
      try {
        nextPeer = await createPeerSafe(`as5-party-${nextCode}`, 4000);
        break;
      } catch (err) {
        if (!err || err.type !== 'unavailable-id' || attempt === 3) throw err;
      }
    }

    this.attachLeaderHandlers(nextPeer);
    // Notify members on old connections so they move to the new permanent code seamlessly
    this.conns.forEach((c) => {
      if (c && c.open) {
        try { c.send({ type: 'party_rekey', newCode: nextCode }); } catch (_) {}
      }
    });

    this.code = nextCode;
    this.sessionCode = nextCode;
    this.peer = nextPeer;
    this.myId = nextPeer.id;
    const self = this.members.find((m) => m.isLeader);
    if (self) {
      self.id = nextPeer.id;
      self.status = 'connected';
      self.lastHb = Date.now();
    } else {
      this.members.unshift({
        id: nextPeer.id,
        name: this.myProfile?.name || 'Player',
        look: this.myProfile?.look || {},
        isLeader: true,
        status: 'connected',
        lastHb: Date.now(),
        disconnectedAt: 0
      });
    }
    this.members.forEach((m) => {
      if (!m.isLeader) {
        m.status = 'reconnecting';
        m.disconnectedAt = Date.now();
      }
    });

    setTimeout(() => {
      if (oldPeer && oldPeer !== this.peer) {
        try { oldPeer.destroy(); } catch (_) {}
      }
    }, 300);

    this.emit({ type: 'party_roster', members: this.getRosterSnapshot(), code: this.code });
    return this.code;
  }

  getRosterSnapshot() {
    return this.members.map((m) => ({
      id: m.id,
      name: m.name,
      look: m.look,
      isLeader: Boolean(m.isLeader),
      status: m.status || 'connected'
    }));
  }

  broadcastRoster() {
    const snap = this.getRosterSnapshot();
    const msg = { type: 'party_roster', code: this.code, members: snap };
    this.conns.forEach((c) => {
      if (c && c.open) { try { c.send(msg); } catch (_) {} }
    });
    this.emit(msg);
  }

  wireMemberConn(conn, profile, prevId, onJoined, onRejected) {
    this.conns.clear();
    this.conns.set(conn.peer, conn);
    this.lastLeaderHb = Date.now();

    conn.on('data', (msg) => {
      try {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'party_full') {
          if (onRejected) onRejected('party_full');
          return;
        }
        if (msg.type === 'party_disbanded') {
          this.leaveParty(true);
          this.emit({ type: 'party_disbanded' });
          return;
        }
        if (msg.type === 'party_hb') {
          this.lastLeaderHb = Date.now();
          try { conn.send({ type: 'party_hb_ack', ts: msg.ts }); } catch (_) {}
          return;
        }
        if (msg.type === 'party_rekey' && msg.newCode) {
          this.code = String(msg.newCode).toUpperCase();
          this.sessionCode = this.code;
          this.reconnectToLeader(0);
          return;
        }
        if (msg.type === 'party_roster' && Array.isArray(msg.members)) {
          this.members = msg.members;
          if (msg.code) {
            this.code = msg.code;
            this.sessionCode = msg.code;
          }
          if (onJoined) onJoined();
          this.emit({ type: 'party_roster', code: this.code, members: this.members });
        } else if (msg.type === 'party_go') {
          this.emit({ type: 'party_go', payload: msg });
        }
      } catch (_) {}
    });

    const onLost = () => {
      if (this.conns.get(conn.peer) !== conn || this.intentionalLeave) return;
      this.handleLeaderTransientDrop();
    };
    conn.on('close', onLost);
    conn.on('error', onLost);

    const type = prevId ? 'party_rejoin' : 'party_hello';
    conn.send({ type, id: this.myId, prevId: prevId || undefined, profile });
  }

  handleLeaderTransientDrop() {
    if (this.isLeader || this.intentionalLeave || !this.code) return;
    const updated = this.members.map((m) => (
      m.isLeader || m.id === this.myId ? { ...m, status: 'reconnecting' } : m
    ));
    this.members = updated;
    this.emit({ type: 'party_roster', code: this.code, members: this.members });
    this.reconnectToLeader(14000);
  }

  reconnectToLeader(maxWindowMs = 14000) {
    if (this.isLeader || this.intentionalLeave || !this.code) return;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = 0;
    }
    const deadline = Date.now() + Math.max(4000, maxWindowMs);
    const attemptReconnect = async () => {
      this.reconnectTimer = 0;
      if (this.intentionalLeave || this.isLeader || !this.code) return;
      const prevId = this.myId;
      try {
        if (!this.peer || this.peer.destroyed) {
          this.peer = await createPeerSafe(null, 4000);
          this.myId = this.peer.id;
        } else if (this.peer.disconnected) {
          try { this.peer.reconnect(); } catch (_) {}
        }
        const conn = await openConnFast(this.peer, `as5-party-${this.code}`, 4000);
        this.wireMemberConn(conn, this.myProfile || { name: 'Player', look: {} }, prevId, null, null);
        return;
      } catch (_) {}

      if (Date.now() < deadline && !this.intentionalLeave) {
        this.reconnectTimer = setTimeout(attemptReconnect, 2000);
      } else if (!this.intentionalLeave) {
        this.leaveParty(true);
        this.emit({ type: 'party_disbanded' });
      }
    };
    this.reconnectTimer = setTimeout(attemptReconnect, maxWindowMs === 0 ? 180 : 1200);
  }

  async joinParty(rawCode, profile) {
    this.leaveParty();
    const clean = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) throw new Error('room_not_found');
    this.intentionalLeave = false;
    this.myProfile = profile || { name: 'Player', look: {} };

    const peer = await createPeerSafe(null, 4000);
    let conn = null;
    try {
      conn = await openConnFast(peer, `as5-party-${clean}`, 4500);
    } catch (_) {
      try { peer.destroy(); } catch (_) {}
      throw new Error('room_not_found');
    }

    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.leaveParty();
          reject(new Error('room_not_found'));
        }
      }, 6000);

      this.peer = peer;
      this.myId = peer.id;
      this.code = clean;
      this.sessionCode = clean;
      this.isLeader = false;

      peer.on('disconnected', () => {
        if (!this.intentionalLeave && this.peer === peer) {
          try { peer.reconnect(); } catch (_) {}
        }
      });

      this.wireMemberConn(
        conn,
        this.myProfile,
        null,
        () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            this.startHeartbeatLoop();
            resolve({ code: this.code, members: this.members });
          }
        },
        (reason) => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            this.leaveParty();
            reject(new Error(reason));
          }
        }
      );
    });
  }

  launchWithParty(payload) {
    if (!this.isLeader) return;
    const msg = { type: 'party_go', partyId: this.sessionCode || this.code, ...payload };
    this.conns.forEach((c) => {
      if (c && c.open) { try { c.send(msg); } catch (_) {} }
    });
  }

  leaveParty(silent = false) {
    this.intentionalLeave = true;
    clearInterval(this.hbTimer);
    this.hbTimer = 0;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = 0;
    if (!silent) {
      this.conns.forEach((c) => {
        if (c && c.open) {
          try { c.send({ type: this.isLeader ? 'party_disbanded' : 'party_bye' }); } catch (_) {}
        }
      });
    }
    this.conns.forEach((c) => { try { c.close(); } catch (_) {} });
    this.conns.clear();
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
    this.myId = '';
    this.code = '';
    this.sessionCode = '';
    this.isLeader = false;
    this.members = [];
  }
}

const partyMgr = new PartyManager();

class PeerNetAdapter extends BaseNetAdapter {
  constructor() {
    super();
    this.peer = null;
    this.myId = '';
    this.sessionToken = Math.random().toString(36).slice(2, 10);
    this.conns = new Map(); // peerId -> DataConnection
    this.peersMeta = new Map(); // peerId -> { id, name, team, look, partyId, lastHb, rttMs }
    this.msgListeners = new Set();
    this.lobbyListeners = new Set();
    this.hbTimer = 0;
    this.pingMs = 0;
    this.inMatch = false;
    this.myProfile = null;
    this.myPartyId = null;
    this.roomCode = '';
    this.roomConfig = null;
    this.maxPlayers = 10;
    this.hostPeerId = '';
  }

  buildQueueKey(opts) {
    return `${opts.mode}_${opts.ranked ? 'r' : 'u'}_${opts.shortGame ? 's' : 'f'}_${opts.ruleset}_${opts.oneShot ? '1' : '0'}`;
  }

  onMessage(cb) {
    this.msgListeners.add(cb);
    return () => this.msgListeners.delete(cb);
  }

  onLobbyUpdate(cb) {
    this.lobbyListeners.add(cb);
    return () => this.lobbyListeners.delete(cb);
  }

  emitLobby(evt) {
    this.lobbyListeners.forEach((fn) => {
      try { fn(evt); } catch (_) {}
    });
  }

  async connect(profile) {
    this.myProfile = profile;
    if (typeof window.Peer !== 'function') {
      throw new Error('PeerJS missing');
    }
    return true;
  }

  createPeerWithTimeout(desiredId, timeoutMs = 4000) {
    return createPeerSafe(desiredId, timeoutMs);
  }

  async join(queueOpts, partyOpts = {}) {
    this.leave();
    const qKey = this.buildQueueKey(queueOpts);
    const partyId = partyOpts.partyId || null;
    const partySize = partyOpts.partySize || 1;
    let slot = 1;

    while (slot <= 30) {
      const hostId = `as5-${qKey}-${slot}`;
      try {
        const peer = await this.createPeerWithTimeout(hostId, 4000);
        this.roomConfig = { ...queueOpts, maxPlayers: 10 };
        this.maxPlayers = 10;
        this.myPartyId = partyId;
        this.hostPeerId = peer.id;
        this.attachPeer(peer, true, queueOpts, partyId);
        return { role: 'host', peerId: peer.id, hostId: peer.id, queueKey: qKey };
      } catch (err) {
        if (err && err.type === 'unavailable-id') {
          let clientPeer = null;
          try {
            clientPeer = await this.createPeerWithTimeout(null, 4000);
            const status = await this.tryJoinHost(clientPeer, hostId, 4500, partyId, partySize);
            if (status === 'ok') {
              this.myPartyId = partyId;
              this.hostPeerId = hostId;
              this.attachPeer(clientPeer, false, queueOpts, partyId);
              return { role: 'client', peerId: clientPeer.id, hostId, queueKey: qKey };
            }
            try { clientPeer.destroy(); } catch (_) {}
          } catch (_) {
            if (clientPeer) { try { clientPeer.destroy(); } catch (_) {} }
          }
          slot++;
        } else {
          throw err;
        }
      }
    }
    throw new Error('room_full');
  }

  async createPrivateRoom(queueOpts) {
    return this.createServerRoom({
      ...queueOpts,
      name: `${this.myProfile?.name || 'Player'} Room`,
      mapId: queueOpts.mapId || 'yard',
      isPublic: false,
      maxPlayers: 10
    });
  }

  async createServerRoom(serverOpts) {
    this.leave();
    let code = '';
    let peer = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      code = generateLobbyCode(6);
      try {
        peer = await this.createPeerWithTimeout(`as5-room-${code}`, 4000);
        break;
      } catch (err) {
        if (!err || err.type !== 'unavailable-id' || attempt === 3) throw err;
      }
    }

    this.roomCode = code;
    this.maxPlayers = Math.min(10, Math.max(2, Number(serverOpts.maxPlayers) || 10));
    const isPrivate = Boolean(serverOpts.isPrivate ?? (serverOpts.isPublic === false));
    this.roomConfig = {
      code,
      name: String(serverOpts.name || `${this.myProfile?.name || 'Player'} Room`).slice(0, 22),
      mode: serverOpts.mode || 'arena_strike',
      mapId: serverOpts.mapId || 'yard',
      ruleset: serverOpts.ruleset || 'normal',
      ranked: Boolean(serverOpts.ranked),
      shortGame: Boolean(serverOpts.shortGame),
      oneShot: Boolean(serverOpts.oneShot),
      isPublic: !isPrivate && Boolean(serverOpts.isPublic),
      isPrivate,
      maxPlayers: this.maxPlayers
    };
    this.myPartyId = serverOpts.partyId || null;
    this.hostPeerId = peer.id;
    this.attachPeer(peer, true, this.roomConfig, this.myPartyId);

    if (this.roomConfig.isPublic) {
      peerDirectory.startRoomHeartbeat(() => ({
        code: this.roomCode,
        name: this.roomConfig.name,
        mode: this.roomConfig.mode,
        ruleset: this.roomConfig.ruleset,
        oneShot: this.roomConfig.oneShot,
        mapId: this.roomConfig.mapId,
        maxPlayers: this.maxPlayers,
        playerCount: this.getRoster().length,
        hostPeerId: this.myId
      }));
    }

    return { role: 'host', code, peerId: peer.id, hostId: peer.id, roomConfig: this.roomConfig };
  }

  async joinPrivateRoom(code, queueOpts, partyId = null) {
    this.leave();
    const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) throw new Error('room_not_found');
    const hostId = `as5-room-${clean}`;
    return this.joinByHostPeerId(hostId, queueOpts, clean, partyId);
  }

  async joinByHostPeerId(hostId, queueOpts, code = '', partyId = null) {
    this.leave();
    const clientPeer = await this.createPeerWithTimeout(null, 4000);
    const status = await this.tryJoinHost(clientPeer, hostId, 4500, partyId, 1);
    if (status !== 'ok') {
      try { clientPeer.destroy(); } catch (_) {}
      throw new Error(status === 'full' ? 'room_full' : 'room_not_found');
    }
    this.roomCode = code || (this.roomConfig?.code || '');
    this.myPartyId = partyId;
    this.hostPeerId = hostId;
    this.attachPeer(clientPeer, false, this.roomConfig || queueOpts, partyId);
    return {
      role: 'client',
      code: this.roomCode,
      peerId: clientPeer.id,
      hostId,
      roomConfig: this.roomConfig
    };
  }

  tryJoinHost(peer, hostId, timeoutMs, partyId = null, partySize = 1) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (status) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (peer.off) peer.off('error', onPeerErr);
        else if (peer.removeListener) peer.removeListener('error', onPeerErr);
        resolve(status);
      };
      const onPeerErr = (err) => {
        if (err && err.type === 'peer-unavailable') done('unavailable');
      };
      let conn;
      try {
        conn = peer.connect(hostId, { reliable: true });
      } catch (_) {
        done('error');
        return;
      }
      const timer = setTimeout(() => {
        try { conn.close(); } catch (_) {}
        done('timeout');
      }, timeoutMs);

      peer.on('error', onPeerErr);

      conn.on('open', () => {
        this.registerConn(conn);
        conn.send({
          type: 'hello',
          id: peer.id,
          token: this.sessionToken,
          profile: this.myProfile,
          partyId,
          partySize
        });
      });

      conn.on('data', (msg) => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'full') {
          try { conn.close(); } catch (_) {}
          done('full');
        } else if (msg.type === 'roster') {
          if (msg.roomConfig) {
            this.roomConfig = msg.roomConfig;
            this.maxPlayers = msg.roomConfig.maxPlayers || 10;
          }
          done('ok');
        }
      });

      conn.on('error', () => done('error'));
    });
  }

  syncMeshConns() {
    if (!this.peer || this.peer.destroyed || !this.myId) return;
    for (const p of this.peersMeta.values()) {
      if (p.id !== this.myId && !this.conns.has(p.id) && this.myId < p.id) {
        try {
          const c = this.peer.connect(p.id, { reliable: true });
          c.on('open', () => this.registerConn(c));
        } catch (_) {}
      }
    }
  }

  attachPeer(peer, isHostRole, queueOpts, partyId = null) {
    this.peer = peer;
    this.myId = peer.id;
    if (isHostRole || !this.peersMeta.has(this.myId)) {
      this.peersMeta.set(this.myId, {
        id: this.myId,
        name: this.myProfile?.name || 'Player',
        look: this.myProfile?.look || {},
        team: 'sun',
        partyId: partyId || null,
        lastHb: performance.now(),
        rttMs: peer.__as5OpenLatencyMs || 25
      });
    }

    peer.on('connection', (conn) => {
      this.registerConn(conn);
    });

    peer.on('disconnected', () => {
      this.emitLobby({ type: 'reconnecting' });
      try { peer.reconnect(); } catch (_) {}
    });

    peer.on('open', () => {
      this.emitLobby({ type: 'connected' });
    });

    this.hbTimer = setInterval(() => {
      const now = performance.now();
      const ts = Date.now();
      this.send({ type: 'hb_ping', ts, selfRtt: Math.round(this.pingMs || 0) });
      for (const [pid, meta] of this.peersMeta.entries()) {
        if (pid === this.myId) continue;
        if (now - meta.lastHb > 9000 && this.conns.has(pid)) {
          this.handlePeerDrop(pid);
        }
      }
    }, 2000);

    this.syncMeshConns();

    if (isHostRole) {
      this.emitLobby({ type: 'roster', players: this.getRoster(), queueOpts, roomConfig: this.roomConfig });
    }
  }

  electLowestPingHost() {
    const roster = this.getRoster();
    if (roster.length <= 1) return this.myId;
    const localMeta = this.peersMeta.get(this.myId);
    let bestId = this.hostPeerId || this.myId;
    let bestScore = Number.isFinite(localMeta?.rttMs) ? localMeta.rttMs : (this.pingMs || 40);
    if (this.myId !== bestId) bestScore = Infinity;

    for (let i = 0; i < roster.length; i++) {
      const p = roster[i];
      const m = this.peersMeta.get(p.id);
      const rtt = p.id === this.myId
        ? (this.pingMs || m?.rttMs || 30)
        : (Number.isFinite(m?.selfRtt) && m.selfRtt > 0 ? m.selfRtt : (Number.isFinite(m?.rttMs) ? m.rttMs : 999));
      if (rtt < bestScore || (rtt === bestScore && p.id < bestId)) {
        bestScore = rtt;
        bestId = p.id;
      }
    }
    this.hostPeerId = bestId || this.myId;
    return this.hostPeerId;
  }

  registerConn(conn) {
    if (conn.__as5Bound) return;
    conn.__as5Bound = true;

    conn.on('data', (msg) => {
      try {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'hb_ping') {
          const meta = this.peersMeta.get(conn.peer);
          if (meta) {
            meta.lastHb = performance.now();
            if (typeof msg.selfRtt === 'number') meta.selfRtt = msg.selfRtt;
          }
          try { conn.send({ type: 'hb_pong', ts: msg.ts, selfRtt: Math.round(this.pingMs || 0) }); } catch (_) {}
          return;
        }
        if (msg.type === 'hb_pong') {
          const meta = this.peersMeta.get(conn.peer);
          const rtt = msg.ts ? Math.max(1, Math.min(2000, Date.now() - msg.ts)) : 0;
          if (meta) {
            meta.lastHb = performance.now();
            if (rtt > 0) meta.rttMs = meta.rttMs ? Math.round(meta.rttMs * 0.55 + rtt * 0.45) : rtt;
            if (typeof msg.selfRtt === 'number' && msg.selfRtt > 0) meta.selfRtt = msg.selfRtt;
          }
          if (rtt > 0) {
            this.pingMs = this.pingMs ? Math.round(this.pingMs * 0.6 + rtt * 0.4) : rtt;
          }
          return;
        }
        if (msg.type === 'hb') {
          const meta = this.peersMeta.get(conn.peer);
          if (meta) meta.lastHb = performance.now();
          return;
        }
        if (msg.type === 'hello') {
          const limit = this.maxPlayers || 10;
          const needSlots = Math.max(1, Number(msg.partySize) || 1);
          if (this.peersMeta.size + (needSlots - 1) >= limit) {
            try { conn.send({ type: 'full' }); } catch (_) {}
            setTimeout(() => { try { conn.close(); } catch (_) {} }, 150);
            return;
          }

          let team = null;
          if (msg.partyId) {
            const mate = this.getRoster().find((p) => p.partyId === msg.partyId);
            if (mate) {
              const mateTeamCount = this.getRoster().filter((p) => p.team === mate.team).length;
              if (mateTeamCount < 5 || this.roomConfig?.mode === 'sniper_shooter') team = mate.team;
            }
          }
          if (!team) {
            const sunCount = this.getRoster().filter((p) => p.team === 'sun').length;
            const moonCount = this.getRoster().filter((p) => p.team === 'moon').length;
            if (needSlots > 1) {
              if (sunCount + needSlots <= 5 && sunCount <= moonCount) team = 'sun';
              else if (moonCount + needSlots <= 5) team = 'moon';
              else team = sunCount <= moonCount ? 'sun' : 'moon';
            } else {
              team = sunCount <= moonCount ? 'sun' : 'moon';
            }
          }

          this.conns.set(conn.peer, conn);
          this.peersMeta.set(conn.peer, {
            id: conn.peer,
            name: msg.profile?.name || 'Player',
            look: msg.profile?.look || {},
            team,
            partyId: msg.partyId || null,
            lastHb: performance.now(),
            rttMs: 999
          });
          const payload = { type: 'roster', players: this.getRoster(), roomConfig: this.roomConfig };
          this.send(payload);
          this.emitLobby(payload);
          peerDirectory.pushRoomUpdate();
          return;
        }
        if (msg.type === 'roster' && Array.isArray(msg.players)) {
          if (msg.roomConfig) {
            this.roomConfig = msg.roomConfig;
            this.maxPlayers = msg.roomConfig.maxPlayers || 10;
          }
          msg.players.forEach((p) => {
            const prev = this.peersMeta.get(p.id);
            this.peersMeta.set(p.id, { ...p, lastHb: performance.now(), rttMs: prev?.rttMs || 999 });
          });
          this.conns.set(conn.peer, conn);
          this.syncMeshConns();
          this.emitLobby({ type: 'roster', players: this.getRoster(), roomConfig: this.roomConfig });
          return;
        }
        if (msg.type === 'start') {
          this.inMatch = true;
          if (msg.hostPeerId) this.hostPeerId = msg.hostPeerId;
          if (this.roomCode) peerDirectory.unregisterRoom(this.roomCode);
          this.emitLobby({ type: 'start', payload: msg });
          return;
        }
        this.msgListeners.forEach((fn) => fn(conn.peer, msg));
      } catch (_) {}
    });

    conn.on('close', () => this.handlePeerDrop(conn.peer));
    conn.on('error', () => this.handlePeerDrop(conn.peer));
    this.conns.set(conn.peer, conn);
  }

  handlePeerDrop(peerId) {
    this.conns.delete(peerId);
    this.peersMeta.delete(peerId);
    if (peerId === this.hostPeerId) {
      this.electLowestPingHost();
    }
    this.emitLobby({ type: 'roster', players: this.getRoster(), leftId: peerId, roomConfig: this.roomConfig });
    peerDirectory.pushRoomUpdate();
  }

  getRoster() {
    return Array.from(this.peersMeta.values());
  }

  isHost() {
    if (!this.hostPeerId) return true;
    return this.hostPeerId === this.myId;
  }

  getPing() {
    return this.pingMs;
  }

  send(msg, targetId = null) {
    try {
      if (targetId) {
        const c = this.conns.get(targetId);
        if (c && c.open) c.send(msg);
        return;
      }
      this.conns.forEach((c) => {
        if (c && c.open) {
          try { c.send(msg); } catch (_) {}
        }
      });
    } catch (_) {}
  }

  leave() {
    clearInterval(this.hbTimer);
    this.hbTimer = 0;
    if (this.roomCode) peerDirectory.unregisterRoom(this.roomCode);
    this.roomCode = '';
    this.roomConfig = null;
    this.maxPlayers = 10;
    this.myPartyId = null;
    this.hostPeerId = '';
    this.pingMs = 0;
    this.conns.forEach((c) => { try { c.close(); } catch (_) {} });
    this.conns.clear();
    this.peersMeta.clear();
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
    this.inMatch = false;
  }
}

if (typeof window !== 'undefined' && window.ArenaBackend && typeof window.ArenaBackend.setRoomTransport === 'function') {
  window.ArenaBackend.setRoomTransport({
    listRooms: () => peerDirectory.fetchPublicRooms()
  });
}

// ===== src/game/matchEngine.js =====
// Complete Three.js match engine for Arena Strike (5v5) and Sniper Shooter (FFA).

class MatchEngine {
  constructor(config, net, onExit) {
    this.config = config; // { mode, ruleset, mapId, seed, online, ranked, shortGame, oneShot, difficulty, botCount, players }
    this.net = net;
    this.onExit = onExit;
    this.save = loadSave();
    this.lang = this.save.language;
    this.running = false;
    this.rafId = 0;
    this.actors = [];
    this.meshes = new Map();
    this.nameLabels = new Map();
    this.lastLoadout = { primary: null, sidearm: 'pop', armor: null };
    this.matchStats = { kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0, bestStreak: 0, streak: 0 };
    this.lastKillerId = null;
    this.multiKill = { count: 0, timer: 0 };
    this.campTimer = 0;
    this.lastPos = { x: 0, z: 0 };
    this.netSendAccum = 0;
    this.lastSentNetState = null;
    this.lastKeyframeAt = 0;
    this.enemySpottedUntil = new Map();
    this.minimapAccum = 0;
    this.voice = null;
    this.burstLeft = 0;
    this.burstTimer = 0;
    this.pendingSlot = null;
    this.queuedJumpT = 0;
    this.queuedReload = false;
    this.queuedRightAction = false;
    this.reconnecting = false;
    this.highPingSec = 0;
    this.paused = false;
    this.spectateId = null;
    this.spectateWeaponId = null;
    this.gyroHandler = null;
    this.keyHandler = null;
  }

  async start() {
    const THREE = await import('./vendor/three.module.min.js');
    this.THREE = THREE;

    const screen = document.getElementById('screen-game');
    const host = document.getElementById('game-canvas-host');
    const hudRoot = document.getElementById('game-hud');
    screen.classList.remove('hidden');

    const w = Math.max(320, host.clientWidth);
    const h = Math.max(200, host.clientHeight);
    const initGfx = getEffectiveGfxConfig(this.save.settings);
    this.host = host;
    this.currentAA = Boolean(initGfx.antialias);
    this.renderer = new THREE.WebGLRenderer({ antialias: this.currentAA, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = initGfx.shadows === 'soft';
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    host.innerHTML = '';
    host.appendChild(this.renderer.domElement);

    this.perf = new PerfMonitor(this.renderer, this.save.settings, host);
    this.scene = new THREE.Scene();
    this.scene.fog = null; // Explicitly sharp & haze-free
    this.camera = new THREE.PerspectiveCamera(75, w / h, 0.1, initGfx.viewDistance);
    this.scene.add(this.camera);

    const hemi = new THREE.HemisphereLight(0xfefefe, 0x334155, 1.05);
    const dir = new THREE.DirectionalLight(0xfff1d6, 0.92);
    dir.position.set(18, 30, 14);
    dir.castShadow = initGfx.shadows === 'soft';
    dir.shadow.mapSize.width = 1024;
    dir.shadow.mapSize.height = 1024;
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 90;
    const sd = 28;
    dir.shadow.camera.left = -sd; dir.shadow.camera.right = sd;
    dir.shadow.camera.top = sd; dir.shadow.camera.bottom = -sd;
    dir.shadow.bias = -0.0005;
    dir.shadow.normalBias = 0.02;
    this.sunLight = dir;
    const fill = new THREE.DirectionalLight(0x93c5fd, 0.32);
    fill.position.set(-16, 14, -18);
    this.scene.add(hemi, dir, fill);

    const hdWarm = await HDPackManager.warmMemoryIfEnabled(Boolean(this.save.settings.hdPackEnabled));
    this.world = buildGameMap(THREE, this.scene, this.config.mapId || 'yard', this.save.settings.theme, this.config.seed || 1337, {
      hdPackEnabled: Boolean(this.save.settings.hdPackEnabled && hdWarm)
    });
    if (this.world.lighting) {
      const L = this.world.lighting;
      hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGnd);
      dir.color.set(L.sunCol); dir.intensity = L.sunInt;
      dir.position.set(L.sunPos[0], L.sunPos[1], L.sunPos[2]);
      fill.color.set(L.fillCol); fill.intensity = L.fillInt;
    }
    if (this.save.settings.hdPackEnabled) {
      audio.preloadWeaponSfx(true);
      audio.startMapAmbience(this.config.mapId || 'yard', true);
    }
    this.fx = new FxPool(THREE, this.scene, this.perf);
    this.fpRig = new FirstPersonRig(THREE, this.camera, this.save);
    this.applyGraphicsSettingsLive();

    this.initRoundState();
    this.initActors();
    this.setBuyBarriersActive(this.config.mode === 'arena_strike' && this.roundState.phase === 'buy');

    this.hud = new GameHud(hudRoot, this.save, this.config, {
      onJump: () => this.tryJump(true),
      onScope: () => this.handleRightAction(),
      onAdjustZoom: (delta) => this.adjustScopeZoom(delta),
      onSetZoomIndex: (idx) => this.setScopeIndex(idx),
      onReload: () => this.startManualReload(true),
      onCrouch: () => { this.local.crouched = !this.local.crouched; return this.local.crouched; },
      onSlot: (s) => this.switchSlot(s),
      onQuitRequest: () => this.confirmQuit(),
      onPause: () => this.openPauseModal(),
      onToggleStats: () => this.toggleStatsModal(),
      onOpenBuy: () => this.openArenaBuy(),
      onCycleSpectate: () => this.cycleSpectateTarget(),
      onSwitchToBots: () => this.switchToBotsFallback(),
      onQuickChat: (idx) => this.sendQuickChat(idx),
      onSendChat: (text) => this.sendTextChat(text),
      onToggleMic: () => this.toggleVoiceMic()
    });

    this.voice = new VoiceChatManager(
      this.config,
      this.net,
      () => this.save.settings,
      (state) => {
        if (this.hud) this.hud.setVoiceState(state);
        if (state && state.statusText && !state.available) {
          this.hud?.pushChatMessage('Voice', state.statusText, false);
        }
      }
    );
    this.voice.emitState();

    this.syncWeaponVisual();
    this.attachGyro();
    this.attachKeyboard();
    this.bindNetMessages();

    this.onResize = () => {
      const nw = Math.max(320, host.clientWidth);
      const nh = Math.max(200, host.clientHeight);
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      if (this.perf) this.perf.applyScale();
    };
    window.addEventListener('resize', this.onResize);

    this.running = true;
    this.lastFrameTime = performance.now();
    this.lastTickTime = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      this.rafId = requestAnimationFrame(loop);
      const targetMs = this.perf.getTargetFrameMs();
      if (targetMs > 0) {
        const elapsed = now - this.lastFrameTime;
        if (elapsed < targetMs - 0.5) return;
        this.lastFrameTime = now - Math.min(elapsed % targetMs, targetMs);
      } else {
        this.lastFrameTime = now;
      }
      if (this.paused && !this.config.online) {
        this.lastTickTime = now;
        this.renderer.render(this.scene, this.camera);
        return;
      }
      const dt = Math.min(0.08, Math.max(0.0001, (now - this.lastTickTime) / 1000));
      this.lastTickTime = now;
      this.step(dt, now);
      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  applyGraphicsSettingsLive() {
    if (!this.renderer || !this.perf) return;
    const gfx = this.perf.getEffectiveGfx();
    const wantAA = Boolean(gfx.antialias);

    // Swap WebGLRenderer seamlessly mid-match if anti-aliasing toggled
    if (wantAA !== this.currentAA && this.host) {
      const oldCanvas = this.renderer.domElement;
      try { this.renderer.dispose(); } catch (_) {}
      this.currentAA = wantAA;
      this.renderer = new this.THREE.WebGLRenderer({ antialias: wantAA, powerPreference: 'high-performance' });
      this.renderer.toneMapping = this.THREE.NoToneMapping;
      if (oldCanvas && oldCanvas.parentNode === this.host) {
        this.host.replaceChild(this.renderer.domElement, oldCanvas);
      } else {
        this.host.innerHTML = '';
        this.host.appendChild(this.renderer.domElement);
      }
      this.perf.renderer = this.renderer;
    }

    this.scene.fog = null;
    this.renderer.toneMapping = this.THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = gfx.shadows === 'soft';
    this.renderer.shadowMap.type = this.THREE.BasicShadowMap;
    if (this.sunLight) {
      this.sunLight.castShadow = gfx.shadows === 'soft';
    }
    this.perf.settings = this.save.settings;
    this.perf.applyScale();

    // Update view distance live
    if (this.camera && this.camera.far !== gfx.viewDistance) {
      this.camera.far = gfx.viewDistance;
      this.camera.updateProjectionMatrix();
    }

    // Update texture anisotropy for crispness
    const maxAniso = this.renderer.capabilities?.getMaxAnisotropy?.() || 1;
    const aniso = gfx.textureQuality === 'low' ? 1
      : gfx.textureQuality === 'medium' ? Math.min(4, maxAniso)
      : gfx.textureQuality === 'high' ? Math.min(8, maxAniso)
      : maxAniso;
    mapTexCache.forEach((tex) => {
      if (tex && tex.anisotropy !== aniso) {
        tex.anisotropy = aniso;
        tex.needsUpdate = true;
      }
    });

    // Toggle blob shadows & shadow map flags live
    const showBlob = gfx.shadows !== 'off';
    if (this.meshes) {
      this.meshes.forEach((mesh) => {
        if (mesh?.userData?.shadow) mesh.userData.shadow.visible = showBlob;
      });
    }
    if (this.world?.group) {
      const useSoft = gfx.shadows === 'soft';
      this.world.group.traverse((obj) => {
        if (obj.isMesh && obj.material && !obj.material.transparent) {
          const isFlatGround = obj.geometry?.parameters?.height != null && obj.geometry.parameters.height < 0.25 && obj.position.y <= 0.1;
          obj.castShadow = useSoft && !isFlatGround;
          obj.receiveShadow = useSoft;
        }
      });
    }

    // Refresh held weapon model quality seamlessly without resetting scope or HUD
    if (this.fpRig && this.lastWeaponQuality !== gfx.weaponModelQuality) {
      this.lastWeaponQuality = gfx.weaponModelQuality;
      if (this.local?.currentWeapon) {
        this.fpRig.setWeapon(
          this.local.currentWeapon,
          getWeaponConfig(this.save, this.local.currentWeapon.id),
          gfx.weaponModelQuality
        );
      }
    }

    // Toggle FPS counter live
    const perfEl = document.getElementById('hud-perf');
    if (perfEl) perfEl.classList.toggle('hidden', !(this.save.settings.showFps || this.save.settings.showFpsPing));
  }

  initRoundState() {
    const isSniper = this.config.mode === 'sniper_shooter';
    this.roundState = {
      round: 1,
      maxRounds: this.config.shortGame ? 7 : 15,
      winTarget: this.config.shortGame ? 4 : 8,
      overtime: false,
      phase: isSniper ? 'fight' : 'buy',
      timer: isSniper ? 180 : 20,
      sunScore: 0,
      moonScore: 0,
      lossStreakSun: 0,
      lossStreakMoon: 0,
      roundSunDeaths: 0,
      roundMoonDeaths: 0
    };
  }

  initActors() {
    const isSniper = this.config.mode === 'sniper_shooter';
    const maxHp = isSniper ? 150 : 100;
    const sniperPick = (this.config.sniperWeapon && WEAPONS[this.config.sniperWeapon]?.category === 'sniper')
      ? this.config.sniperWeapon
      : (['falcon', 'skyline', 'titan'].includes(this.save.equippedPrimary) ? this.save.equippedPrimary : 'skyline');
    const defaultPrim = isSniper ? sniperPick : null;
    const roster = this.config.players && this.config.players.length > 0
      ? this.config.players
      : this.buildOfflineRoster();

    roster.forEach((p, idx) => {
      const actor = {
        id: p.id,
        name: p.name,
        isLocal: Boolean(p.isLocal),
        isBot: Boolean(p.isBot),
        team: p.team || 'sun',
        look: p.look || this.save.character,
        x: 0, y: 0, z: 0, vy: 0,
        yaw: 0, pitch: 0,
        grounded: true,
        crouched: false,
        alive: true,
        hp: maxHp,
        maxHp,
        bonusHp: 0,
        bonusTimer: 0,
        armor: 0,
        armorId: null,
        money: ECONOMY.START_MONEY,
        primaryId: defaultPrim,
        sidearmId: isSniper ? null : 'pop',
        activeSlot: defaultPrim ? 1 : 2,
        activeWeaponId: defaultPrim || (isSniper ? 'skyline' : 'pop'),
        slotAmmo: {},
        mag: 0,
        reserve: 0,
        reloadingT: 0,
        fireCd: 0,
        boltCooldown: 0,
        smashCd: 0,
        heavyCd: 0,
        jumpCd: 0,
        landRecoverT: 0,
        stopRecoverT: 0,
        sprayCount: 0,
        sprayStep: 0,
        recoilPitch: 0,
        recoilYaw: 0,
        recoilResetWait: 0,
        stepAccum: 0,
        walking: false,
        moving: false,
        scopeIdx: 0,
        streak: 0,
        kills: 0,
        roundKills: 0,
        deaths: 0,
        assists: 0,
        damage: 0,
        damageBy: {},
        lastDamagedAt: 0,
        spawnProtectUntil: 0,
        respawnT: 0,
        netTarget: null
      };
      this.resetActorAmmo(actor);
      this.placeAtSpawn(actor, idx);
      this.actors.push(actor);
      if (actor.isLocal) this.local = actor;
      else this.createRemoteMesh(actor);
    });
  }

  buildOfflineRoster() {
    const list = [{ id: 'local', name: this.save.username || 'Player', isLocal: true, isBot: false, team: 'sun', look: this.save.character }];
    if (this.config.mode === 'sniper_shooter') {
      const count = Math.min(9, Math.max(1, this.config.botCount || 9));
      for (let i = 1; i <= count; i++) {
        list.push({ id: `bot_${i}`, name: `noob${i}`, isBot: true, team: `ffa_${i}`, look: this.randomBotLook(i) });
      }
    } else {
      for (let i = 1; i <= 4; i++) {
        list.push({ id: `sun_bot_${i}`, name: `Ally${i}`, isBot: true, team: 'sun', look: this.randomBotLook(i) });
      }
      for (let i = 1; i <= 5; i++) {
        list.push({ id: `moon_bot_${i}`, name: `noob${i}`, isBot: true, team: 'moon', look: this.randomBotLook(i + 5) });
      }
    }
    return list;
  }

  randomBotLook(seed) {
    const outfits = ['#334155', '#365314', '#7c2d12', '#1d4ed8', '#475569'];
    return {
      body: seed % 3 === 0 ? 'girl' : 'boy',
      skinTone: '#d8a47f',
      hairStyle: seed % 8,
      hairColor: '#1f2937',
      outfit: 'tactical_vest',
      outfitColor: outfits[seed % outfits.length],
      cap: 'none',
      helmet: seed % 2 === 0 ? 'tactical' : 'none',
      glasses: 'none', mask: 'none', shoes: '#111827', backpack: 'none', aura: 'none'
    };
  }

  createRemoteMesh(actor) {
    const wId = actor.primaryId || actor.sidearmId || 'pop';
    const qTier = this.perf ? (this.perf.getEffectiveGfx().weaponModelQuality || 'high') : 'high';
    const mesh = buildCharacterModel(this.THREE, actor.look, {
      team: this.config.mode === 'sniper_shooter' ? 'sun' : actor.team,
      weaponId: wId,
      quality: qTier
    });
    mesh.position.set(actor.x, actor.y, actor.z);
    this.scene.add(mesh);
    this.meshes.set(actor.id, mesh);

    // Floating nameplate element (hidden in Ranked for enemies; LOS-checked in Unranked)
    const lbl = document.createElement('div');
    lbl.style.cssText = 'position:absolute;transform:translate(-50%,-100%);font-size:11px;font-weight:800;padding:2px 6px;border-radius:6px;background:rgba(15,23,42,0.75);pointer-events:none;white-space:nowrap;';
    lbl.textContent = actor.name;
    lbl.classList.add('hidden');
    document.getElementById('game-hud').appendChild(lbl);
    this.nameLabels.set(actor.id, lbl);
  }

  placeAtSpawn(actor, idx = 0) {
    if (this.config.mode === 'sniper_shooter') {
      const list = this.world.spawnsFfa;
      // Safe spawn: pick spawn farthest from alive enemies
      let best = list[idx % list.length];
      let bestMinD = -1;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        let minD = 999;
        for (let j = 0; j < this.actors.length; j++) {
          const other = this.actors[j];
          if (other.id === actor.id || !other.alive) continue;
          const d = Math.hypot(other.x - s.x, other.z - s.z);
          if (d < minD) minD = d;
        }
        if (minD > bestMinD) { bestMinD = minD; best = s; }
      }
      actor.x = best.x; actor.y = best.y + 0.05; actor.z = best.z;
    } else {
      const pool = actor.team === 'sun' ? this.world.spawnsSun : this.world.spawnsMoon;
      const sp = pool[idx % pool.length] || this.world.safeFallback;
      actor.x = sp.x; actor.y = sp.y + 0.05; actor.z = sp.z;
      actor.yaw = actor.team === 'sun' ? Math.PI : 0;
    }
    actor.vy = 0;
    actor.alive = true;
    actor.hp = actor.maxHp;
    actor.bonusHp = 0;
    actor.bonusTimer = 0;
    actor.damageBy = {};
    actor.spawnProtectUntil = performance.now() + 2000;
  }

  getActiveWeapon(actor) {
    if (actor.activeSlot === 1 && actor.primaryId) return WEAPONS[actor.primaryId];
    if (actor.activeSlot === 2 && actor.sidearmId) return WEAPONS[actor.sidearmId];
    return WEAPONS.trusty_blade;
  }

  resetActorAmmo(actor) {
    const pW = actor.primaryId ? WEAPONS[actor.primaryId] : null;
    const sW = actor.sidearmId ? WEAPONS[actor.sidearmId] : null;
    const isSniperMode = this.config.mode === 'sniper_shooter';
    actor.slotAmmo = {
      1: pW ? { mag: pW.magSize, reserve: isSniperMode ? 999 : pW.reserve } : { mag: 0, reserve: 0 },
      2: sW ? { mag: sW.magSize, reserve: sW.reserve } : { mag: 0, reserve: 0 },
      3: { mag: 0, reserve: 0 }
    };
    const w = this.getActiveWeapon(actor);
    const cur = actor.slotAmmo[actor.activeSlot] || { mag: w.magSize, reserve: w.reserve };
    actor.currentWeapon = w;
    actor.mag = cur.mag;
    actor.reserve = cur.reserve;
    actor.reloadingT = 0;
  }

  syncWeaponVisual() {
    const w = this.getActiveWeapon(this.local);
    this.local.currentWeapon = w;
    const cfg = getWeaponConfig(this.save, w.id);
    const wq = this.perf ? this.perf.getEffectiveGfx().weaponModelQuality : 'high';
    this.lastWeaponQuality = wq;
    this.fpRig.setWeapon(w, cfg, wq);
    this.local.scopeIdx = 0;
    this.camera.fov = 75;
    this.camera.updateProjectionMatrix();
    this.hud.setScope(1.0, w.category, w, 0);
    const sniperFrac = w.category === 'sniper' ? Math.max(0, 1 - this.local.boltCooldown / (w.fireInterval || 1.5)) : 1;
    this.hud.updateVitals(this.local, sniperFrac, this.local.activeSlot, this.local.smashCd);
  }

  resetScope() {
    this.local.scopeIdx = 0;
    this.camera.fov = 75;
    this.camera.updateProjectionMatrix();
    this.hud?.setScope(1.0, 'rifle', null, 0);
  }

  switchSlot(slot) {
    const p = this.local;
    if (!p) { this.pendingSlot = slot; return false; }
    if (slot === 1 && !p.primaryId) return false;
    if (slot === 2 && !p.sidearmId) return false;
    if (slot !== 1 && slot !== 2 && slot !== 3) return false;

    if (p.activeSlot === slot) {
      this.fpRig.triggerInspect();
      audio.playClick(1.05);
      return true;
    }

    this.pendingSlot = null;
    if (!p.slotAmmo) p.slotAmmo = {};
    // Preserve current slot ammo instead of refilling on swap
    p.slotAmmo[p.activeSlot] = { mag: p.mag, reserve: p.reserve };

    // Never block weapon switch while moving, firing, or reloading
    p.activeSlot = slot;
    p.reloadingT = 0;
    const w = this.getActiveWeapon(p);
    p.fireCd = w.equipTime || 0;
    p.sprayStep = 0;
    p.sprayCount = 0;
    p.recoilPitch = 0;
    p.recoilYaw = 0;
    p.recoilResetWait = 0;
    this.burstLeft = 0;
    this.queuedReload = false;

    if (!p.slotAmmo[slot]) {
      p.slotAmmo[slot] = { mag: w.magSize, reserve: w.reserve };
    }
    p.currentWeapon = w;
    p.mag = p.slotAmmo[slot].mag;
    p.reserve = p.slotAmmo[slot].reserve;

    this.syncWeaponVisual();
    audio.playEquip(w.id);
    return true;
  }

  handleRightAction() {
    const w = this.getActiveWeapon(this.local);
    if (w && w.slot === 2) {
      this.trySmash(true);
    } else if (w && w.fireMode === 'melee') {
      this.tryHeavyKnife();
    } else {
      this.toggleScope();
    }
  }

  tryHeavyKnife() {
    const p = this.local;
    const w = this.getActiveWeapon(p);
    if (!p.alive || !w || w.fireMode !== 'melee') return false;
    if (p.heavyCd > 0) return false;
    const wCfg = getWeaponConfig(this.save, w.id);
    p.heavyCd = w.heavyInterval || 0.95;
    p.fireCd = 0.55;
    this.fpRig.triggerSlash(true);
    audio.playShot('knife_heavy', 0, 0, false);
    vibratePulse(28, this.save.settings.haptics);
    this.executeShot(w, wCfg, { silent: true, isHeavy: true });
    return true;
  }

  setScopeIndex(idx) {
    const w = this.getActiveWeapon(this.local);
    const zooms = w.scopeZooms || [1.0];
    if (zooms.length <= 1) return;
    const clamped = Math.max(0, Math.min(zooms.length - 1, idx));
    this.local.scopeIdx = clamped;
    const z = zooms[clamped];
    this.camera.fov = Math.max(9, Math.round(75 / z));
    this.camera.updateProjectionMatrix();
    this.hud.setScope(z, w.category, w, clamped);
    audio.playClick(1.0 + clamped * 0.14);
  }

  adjustScopeZoom(delta) {
    const w = this.getActiveWeapon(this.local);
    const zooms = w.scopeZooms || [1.0];
    if (zooms.length <= 1) return;
    const cur = this.local.scopeIdx || 0;
    if (cur <= 0 && delta > 0) {
      this.setScopeIndex(1);
    } else if (cur >= 1) {
      this.setScopeIndex(Math.max(1, Math.min(zooms.length - 1, cur + delta)));
    }
  }

  toggleScope() {
    const w = this.getActiveWeapon(this.local);
    const zooms = w.scopeZooms || [1.0];
    if (zooms.length <= 1) return;
    const next = (this.local.scopeIdx + 1) % zooms.length;
    this.setScopeIndex(next);
  }

  trySmash(allowBuffer = false) {
    const p = this.local;
    const w = this.getActiveWeapon(p);
    if (!p.alive || !w || w.slot !== 2) return false;
    if (p.smashCd > 0) return false;
    if (p.reloadingT > 0) {
      if (allowBuffer) this.queuedRightAction = true;
      return false;
    }
    this.queuedRightAction = false;
    if (p.mag <= 0) {
      p.fireCd = 0.25;
      audio.playDryClick();
      return false;
    }

    const count = Math.min(5, p.mag);
    const wCfg = getWeaponConfig(this.save, w.id);
    p.smashCd = 1.2;
    p.fireCd = 0.28;
    this.burstLeft = 0;

    this.fpRig.triggerFire(false);
    audio.playShot(w.id, 0, 0, false);
    vibratePulse(26, this.save.settings.haptics);

    for (let i = 0; i < count; i++) {
      this.executeShot(w, wCfg, { extraSpread: 6.5, silent: true, noRecoil: i > 0 });
    }
    if (p.slotAmmo) p.slotAmmo[p.activeSlot] = { mag: p.mag, reserve: p.reserve };
    return true;
  }

  tryJump(allowBuffer = false) {
    if (!this.local.alive) return false;
    if (!this.local.grounded || this.local.jumpCd > 0) {
      if (allowBuffer) this.queuedJumpT = 0.14;
      return false;
    }
    this.queuedJumpT = 0;
    const rules = getMovementRules(this.config.ruleset);
    this.local.vy = rules.jumpVel;
    this.local.grounded = false;
    this.local.jumpCd = rules.jumpCooldown;
    audio.playJump(0, 0, false);
    return true;
  }

  startManualReload(allowBuffer = false) {
    const w = this.getActiveWeapon(this.local);
    if (!this.local.alive || w.fireMode === 'melee') return false;
    if (this.local.mag >= w.magSize || this.local.reserve <= 0) return false;
    if (this.local.reloadingT > 0) {
      if (allowBuffer) this.queuedReload = true;
      return false;
    }
    this.queuedReload = false;
    this.burstLeft = 0;
    this.local.reloadingT = w.reloadTime;
    this.fpRig.triggerReload(w.reloadTime);
    audio.playReload(w.id);
    return true;
  }

  attachKeyboard() {
    this.keyHandler = (e) => {
      if (!this.running || e.repeat) return;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (this.paused) this.closePauseModal();
        else this.openPauseModal();
        return;
      }
      if (this.paused) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '1') this.switchSlot(1);
      else if (e.key === '2') this.switchSlot(2);
      else if (e.key === '3') this.switchSlot(3);
      else if (e.key === 'f' || e.key === 'F') this.fpRig.triggerInspect();
      else if (e.key === 'r' || e.key === 'R') this.startManualReload(true);
      else if (e.key === ' ') { e.preventDefault(); this.tryJump(true); }
      else if (e.key === '=' || e.key === '+') this.adjustScopeZoom(1);
      else if (e.key === '-' || e.key === '_') this.adjustScopeZoom(-1);
    };
    this.wheelHandler = (e) => {
      if (!this.running || this.paused) return;
      if ((this.local?.scopeIdx || 0) > 0) {
        this.adjustScopeZoom(e.deltaY < 0 ? 1 : -1);
      }
    };
    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('wheel', this.wheelHandler, { passive: true });
  }

  attachGyro() {
    if (!this.save.settings.gyroEnabled) return;
    this.gyroHandler = (e) => {
      if (!this.running || this.paused) return;
      const gSens = (this.save.settings.sensGyro || 1.0) * 0.002;
      if (e.rotationRate) {
        this.local.yaw += (e.rotationRate.beta || 0) * gSens;
        this.local.pitch = Math.max(-1.45, Math.min(1.45, this.local.pitch + (e.rotationRate.alpha || 0) * gSens));
      }
    };
    window.addEventListener('devicemotion', this.gyroHandler);
  }

  step(dt, nowMs) {
    if (this.paused && !this.config.online) return;
    this.fx.update(dt);
    this.updateTimers(dt, nowMs);
    if (this.local.alive) {
      this.updateLocalPlayer(dt, nowMs);
    } else {
      this.updateDeadCamera(dt);
    }
    this.updateBotsAndRemotes(dt, nowMs);
    this.updateNameplates();
    this.syncHud(dt);
  }

  updateTimers(dt, nowMs) {
    const rs = this.roundState;
    rs.timer -= dt;

    if (this.config.mode === 'sniper_shooter') {
      if (rs.timer <= 0) {
        this.finishMatch();
        return;
      }
      // Regen + bonus HP countdown + respawn
      for (let i = 0; i < this.actors.length; i++) {
        const a = this.actors[i];
        if (!a.alive) {
          a.respawnT -= dt;
          if (a.respawnT <= 0) {
            this.placeAtSpawn(a, i);
            this.resetActorAmmo(a);
            if (a.isLocal) {
              this.spectateId = null;
              this.spectateWeaponId = null;
              this.syncWeaponVisual();
            }
          }
          continue;
        }
        if (a.bonusTimer > 0) {
          a.bonusTimer -= dt;
          if (a.bonusTimer <= 0) { a.bonusHp = 0; a.bonusTimer = 0; }
        }
        if (!this.config.oneShot && a.hp < a.maxHp && nowMs - a.lastDamagedAt > 1000) {
          a.regenAccum = (a.regenAccum || 0) + dt;
          if (a.regenAccum >= 2.0) {
            a.regenAccum = 0;
            a.hp = Math.min(a.maxHp, a.hp + 10);
          }
        }
      }
      this.hud.updateMatchHeader(`${Math.max(0, Math.ceil(rs.timer))}s`);
    } else {
      // Arena Strike Buy / Fight phases
      const isHost = !this.config.online || this.net?.isHost?.();
      this.hud.setBuyVisible(rs.phase === 'buy' && this.local.alive);
      if (rs.phase === 'buy') {
        this.hud.updateMatchHeader(`${t('hud_buy_phase', this.lang)} ${Math.ceil(Math.max(0, rs.timer))}s | ${rs.sunScore} - ${rs.moonScore}`);
        if (rs.timer <= 0 && isHost) {
          rs.phase = 'fight';
          rs.timer = 90;
          this.setBuyBarriersActive(false);
          this.actors.forEach((a) => this.resetActorAmmo(a));
          audio.playClick(1.4);
          this.broadcastRoundState();
        }
      } else {
        this.hud.updateMatchHeader(`${rs.sunScore} | ${Math.ceil(Math.max(0, rs.timer))}s | ${rs.moonScore}`);
        if (isHost) {
          const sunAlive = this.actors.filter((a) => a.team === 'sun' && a.alive);
          const moonAlive = this.actors.filter((a) => a.team === 'moon' && a.alive);
          if (sunAlive.length === 0 || moonAlive.length === 0 || rs.timer <= 0) {
            let winner = 'sun';
            if (sunAlive.length === 0) winner = 'moon';
            else if (moonAlive.length === 0) winner = 'sun';
            else {
              const sunHp = sunAlive.reduce((s, a) => s + a.hp, 0);
              const moonHp = moonAlive.reduce((s, a) => s + a.hp, 0);
              winner = sunHp >= moonHp ? 'sun' : 'moon';
            }
            this.endArenaRound(winner);
          }
        }
      }
    }

    if (this.multiKill.timer > 0) {
      this.multiKill.timer -= dt;
      if (this.multiKill.timer <= 0) this.multiKill.count = 0;
    }
  }

  endArenaRound(winner) {
    const rs = this.roundState;
    const winnerDeaths = winner === 'sun' ? (rs.roundSunDeaths || 0) : (rs.roundMoonDeaths || 0);
    const isFlawless = winnerDeaths === 0;
    if (winner === 'sun') {
      rs.sunScore++;
      rs.lossStreakSun = 0;
      rs.lossStreakMoon = Math.min(ECONOMY.LOSS_STREAK_MAX, rs.lossStreakMoon + ECONOMY.LOSS_STREAK_STEP);
    } else {
      rs.moonScore++;
      rs.lossStreakMoon = 0;
      rs.lossStreakSun = Math.min(ECONOMY.LOSS_STREAK_MAX, rs.lossStreakSun + ECONOMY.LOSS_STREAK_STEP);
    }

    const matchOver = (rs.overtime) ||
      (rs.sunScore >= rs.winTarget || rs.moonScore >= rs.winTarget);
    if (matchOver) {
      this.finishMatch();
      return;
    }

    if (rs.round >= rs.maxRounds && rs.sunScore === rs.moonScore) {
      rs.overtime = true;
    }

    rs.round++;
    rs.roundSunDeaths = 0;
    rs.roundMoonDeaths = 0;
    const halfRound = Math.ceil(rs.maxRounds / 2) + 1;
    const swapSides = rs.round === halfRound;

    const wonLocalRound = this.local && this.local.team === winner;
    this.actors.forEach((a, idx) => {
      if (swapSides) a.team = a.team === 'sun' ? 'moon' : 'sun';
      a.roundKills = 0;
      const won = a.team === winner;
      const streakBonus = a.team === 'sun' ? rs.lossStreakSun : rs.lossStreakMoon;
      const reward = won ? ECONOMY.WIN_REWARD : ECONOMY.LOSS_REWARD + (streakBonus - ECONOMY.LOSS_STREAK_STEP);
      a.money = Math.min(ECONOMY.MONEY_CAP, a.money + Math.max(ECONOMY.LOSS_REWARD, reward));
      if (!a.alive) {
        a.primaryId = null;
        a.sidearmId = 'pop';
        a.armor = 0;
        a.armorId = null;
        a.activeSlot = 2;
      }
      this.placeAtSpawn(a, idx);
      this.resetActorAmmo(a);
      if (a.isBot) botBuyLoadout(a);
    });

    rs.phase = 'buy';
    rs.timer = 20;
    this.setBuyBarriersActive(true);
    this.spectateId = null;
    this.spectateWeaponId = null;
    this.resetGlassPanels();
    if (this.config.online && this.net?.isHost?.()) {
      this.net.send({ type: 'glass_reset' });
    }
    this.syncWeaponVisual();
    this.hud.pushPersonalKillFeed(wonLocalRound ? t('round_win', this.lang) : t('round_loss', this.lang));
    if (isFlawless && wonLocalRound) {
      this.hud.showKillBanner([t('banner_flawless', this.lang)]);
    }
    this.broadcastRoundState();
  }

  setBuyBarriersActive(active) {
    const on = Boolean(active && this.config.mode === 'arena_strike');
    if (this.world?.buyBarriersGroup) {
      this.world.buyBarriersGroup.visible = on;
    }
    if (Array.isArray(this.world?.buyBarrierBoxes)) {
      for (let i = 0; i < this.world.buyBarrierBoxes.length; i++) {
        this.world.buyBarrierBoxes[i].broken = !on;
      }
    }
    if (!on) {
      if (this.fx && typeof this.fx.clearBarrierImpacts === 'function') this.fx.clearBarrierImpacts();
      // Auto-close buy modal when buy phase ends so player isn't stuck in shop
      const modal = document.getElementById('modal-layer');
      if (modal && modal.querySelector('#buy-close')) modal.classList.add('hidden');
    }
  }

  recordDamage(victim, attacker, nowMs = performance.now()) {
    if (!victim || !attacker || victim.id === attacker.id) return;
    if (this.config.mode === 'arena_strike' && victim.team === attacker.team) return;
    if (!victim.damageBy) victim.damageBy = {};
    victim.damageBy[attacker.id] = { team: attacker.team, ts: nowMs };
  }

  getAssisterIds(killer, victim, nowMs = performance.now()) {
    if (!victim || !victim.damageBy || this.config.mode !== 'arena_strike') return [];
    const team = killer ? killer.team : null;
    const out = [];
    const entries = Object.entries(victim.damageBy);
    for (let i = 0; i < entries.length; i++) {
      const [id, info] = entries[i];
      if (killer && id === killer.id) continue;
      if (team && info.team !== team) continue;
      if ((nowMs - info.ts) <= 6000) out.push(id);
    }
    return out;
  }

  breakGlassPanel(box, broadcast = false) {
    if (!box || box.broken) return;
    box.broken = true;
    const mesh = this.world?.glassPanels?.[box.glassIdx];
    if (mesh) mesh.visible = false;
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;
    const cz = (box.minZ + box.maxZ) / 2;
    this.fx.spawnImpact(cx, cy, cz, '#7dd3fc', 12);
    const dist = this.local ? Math.hypot(cx - this.local.x, cz - this.local.z) : 0;
    audio.playGlassBreak(dist, this.computeStereoPan({ x: cx, z: cz }));
    if (broadcast && this.config.online && typeof box.glassIdx === 'number') {
      this.net.send({ type: 'glass', idx: box.glassIdx });
    }
  }

  breakGlassByIdx(idx, broadcast = false) {
    if (!this.world?.boxes) return;
    for (let i = 0; i < this.world.boxes.length; i++) {
      const b = this.world.boxes[i];
      if (b.glassIdx === idx) {
        this.breakGlassPanel(b, broadcast);
        break;
      }
    }
  }

  resetGlassPanels() {
    if (!this.world?.boxes) return;
    for (let i = 0; i < this.world.boxes.length; i++) {
      const b = this.world.boxes[i];
      if (!b.glass) continue;
      b.broken = false;
      const mesh = this.world.glassPanels?.[b.glassIdx];
      if (mesh) mesh.visible = true;
    }
  }

  broadcastRoundState() {
    if (this.config.online && this.net?.isHost?.()) {
      this.net.send({ type: 'round', rs: this.roundState });
    }
  }

  updateLocalPlayer(dt, nowMs) {
    const p = this.local;
    if (this.spectateId) {
      this.spectateId = null;
      this.spectateWeaponId = null;
      this.syncWeaponVisual();
    }
    if (this.pendingSlot !== null) this.switchSlot(this.pendingSlot);
    let w = this.getActiveWeapon(p);
    const rules = getMovementRules(this.config.ruleset);
    let wCfg = getWeaponConfig(this.save, w.id);

    // Look delta + sensitivity + aim assist
    const look = this.paused ? { dx: 0, dy: 0 } : this.hud.consumeLookDelta();
    const zoom = (w.scopeZooms && w.scopeZooms[p.scopeIdx]) || 1.0;
    let sens = (zoom > 2 ? this.save.settings.sensScope2 : zoom > 1 ? this.save.settings.sensScope1 : this.save.settings.sensHip);
    sens *= (wCfg.sensMult || 1.0) * 0.0042;
    if (rules.aimAssist > 0 && this.isAimingNearEnemy()) sens *= (1 - rules.aimAssist);

    const inv = this.save.settings.invertY ? -1 : 1;
    const dYaw = -look.dx * sens;
    const dPitch = -look.dy * sens * inv;
    p.yaw += dYaw;
    p.pitch = Math.max(-1.45, Math.min(1.45, p.pitch + dPitch));
    // Pulling down manually cancels stored upward recoil recovery so aim never over-drops
    if (dPitch < 0 && (p.recoilPitch || 0) > 0) {
      p.recoilPitch = Math.max(0, p.recoilPitch + dPitch);
    }
    if ((p.recoilYaw || 0) !== 0 && Math.sign(dYaw) === -Math.sign(p.recoilYaw)) {
      const rem = Math.max(0, Math.abs(p.recoilYaw) - Math.abs(dYaw));
      p.recoilYaw = rem * Math.sign(p.recoilYaw);
    }

    // Cooldowns & manual reload timer
    if (p.jumpCd > 0) p.jumpCd = Math.max(0, p.jumpCd - dt);
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - dt);
    if (p.boltCooldown > 0) p.boltCooldown = Math.max(0, p.boltCooldown - dt);
    if (p.smashCd > 0) p.smashCd = Math.max(0, p.smashCd - dt);
    if (p.heavyCd > 0) p.heavyCd = Math.max(0, p.heavyCd - dt);
    if (p.landRecoverT > 0) p.landRecoverT = Math.max(0, p.landRecoverT - dt);
    if (p.stopRecoverT > 0) p.stopRecoverT = Math.max(0, p.stopRecoverT - dt);
    if (p.recoilResetWait > 0) p.recoilResetWait = Math.max(0, p.recoilResetWait - dt);
    if (this.queuedJumpT > 0) {
      this.queuedJumpT = Math.max(0, this.queuedJumpT - dt);
      if (p.grounded && p.jumpCd <= 0) this.tryJump(false);
    }

    if (p.reloadingT > 0) {
      p.reloadingT -= dt;
      if (p.reloadingT <= 0) {
        p.reloadingT = 0;
        const need = w.magSize - p.mag;
        const take = Math.min(need, p.reserve);
        p.mag += take;
        p.reserve -= take;
        if (p.slotAmmo) p.slotAmmo[p.activeSlot] = { mag: p.mag, reserve: p.reserve };
        if (this.queuedRightAction && w.slot === 2) this.trySmash(false);
        this.queuedRightAction = false;
      }
    } else if (this.queuedReload) {
      this.startManualReload(false);
    }

    // Movement (players roam freely inside their spawn barrier during buy phase)
    const freezeInSpawn = this.paused;
    let speed = 5.4 * (w.moveSpeedMult || 1.0);
    if (p.crouched) speed *= rules.crouchMult;
    else if (this.hud.input.walking) speed *= rules.walkMult;
    if (p.landRecoverT > 0) speed *= rules.landSlowMult;
    if (!p.grounded) speed *= rules.airControl;
    if (freezeInSpawn) speed = 0;

    const ix = this.paused ? 0 : this.hud.input.moveX;
    const iy = this.paused ? 0 : this.hud.input.moveY;
    const sinY = Math.sin(p.yaw);
    const cosY = Math.cos(p.yaw);
    const fwdX = -sinY, fwdZ = -cosY;
    const rightX = cosY, rightZ = -sinY;

    const moveX = (rightX * ix - fwdX * iy) * speed;
    const moveZ = (rightZ * ix - fwdZ * iy) * speed;
    const curSpd = Math.hypot(moveX, moveZ);

    if (p.prevSpd > 2.5 && curSpd <= 0.4) p.stopRecoverT = 0.15;
    p.prevSpd = curSpd;
    p.speed = curSpd;
    p.walking = this.hud.input.walking;

    const wasGrounded = p.grounded;
    movePlayerCapsule(p, moveX * dt, moveZ * dt, dt, this.world);
    if (!wasGrounded && p.grounded) {
      p.landRecoverT = rules.landSlowTime > 0 ? 0.25 : 0;
      this.fpRig.triggerLand();
      audio.playLand(0, 0, false);
      if (this.queuedJumpT > 0 && p.jumpCd <= 0) this.tryJump(false);
    }

    // Footstep sound (completely silent when 1-tap walking or crouching)
    if (p.grounded && curSpd > 1.2 && !p.crouched && !p.walking) {
      p.stepAccum = (p.stepAccum || 0) + dt * curSpd;
      if (p.stepAccum > 2.2) {
        p.stepAccum = 0;
        audio.playFootstep(0, 0, false, 1.0);
      }
    }

    // Offline Sniper Shooter camping rule
    if (!this.config.online && this.config.mode === 'sniper_shooter' && !this.paused) {
      const moved = Math.hypot(p.x - this.lastPos.x, p.z - this.lastPos.z);
      if (moved < 0.04) {
        this.campTimer += dt;
        if (this.campTimer > 8 && Math.floor(this.campTimer) !== Math.floor(this.campTimer - dt)) {
          this.hud.pushPersonalKillFeed(t('hud_keep_moving', this.lang));
        }
        if (this.campTimer > 12) {
          applyDamageToTarget(p, 25 * dt, 'body', this.config.mode, this.config.ruleset, false);
          if (!p.alive) this.onActorKilled(null, p, ['CAMPING']);
        }
      } else {
        this.campTimer = 0;
        this.lastPos.x = p.x;
        this.lastPos.z = p.z;
      }
    }

    // Burst continuation (3-round burst weapons)
    if (this.burstLeft > 0) {
      this.burstTimer -= dt;
      if (this.burstTimer <= 0 && !freezeInSpawn && p.reloadingT <= 0) {
        if (p.mag > 0) {
          this.executeShot(w, wCfg);
          this.burstLeft--;
          this.burstTimer = 0.065;
        } else {
          this.burstLeft = 0;
        }
      }
    }

    // Firing (NEVER auto-reloads!) & Smooth Tactical Recoil Recovery
    const firingHeld = !freezeInSpawn && this.hud.input.firing;
    if (firingHeld) {
      this.tryLocalFire(w, wCfg);
      if (w.fireMode === 'semi' || w.fireMode === 'bolt' || w.fireMode === 'pump' || w.fireMode === 'burst3') {
        this.hud.input.firing = false;
      }
    } else if (this.burstLeft === 0 && (p.recoilResetWait || 0) <= 0) {
      const rec = RECOIL_PATTERNS[w.id];
      const recRad = ((rec && rec.recoverySpeed) || 9.0) * (Math.PI / 180) * dt;
      if ((p.recoilPitch || 0) > 0.0001) {
        const dropP = Math.min(p.recoilPitch, recRad);
        p.pitch = Math.max(-1.45, p.pitch - dropP);
        p.recoilPitch -= dropP;
      }
      if (Math.abs(p.recoilYaw || 0) > 0.0001) {
        const dropY = Math.min(Math.abs(p.recoilYaw), recRad * 0.75) * Math.sign(p.recoilYaw);
        p.yaw -= dropY;
        p.recoilYaw -= dropY;
      }
      if ((p.recoilPitch || 0) <= 0.002) {
        p.sprayStep = 0;
        p.sprayCount = 0;
      } else if (p.sprayCount > 0) {
        p.sprayCount = Math.max(0, p.sprayCount - dt * 10);
      }
    }

    const eyeH = p.crouched ? 1.0 : 1.62;
    this.camera.position.set(p.x, p.y + eyeH, p.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = p.yaw;
    this.camera.rotation.x = p.pitch;

    this.fpRig.update(dt, curSpd, zoom > 1.05, p.grounded, p.vy, look.dx, look.dy, p.walking);

    // Delta-compressed network state at up to 20 Hz with periodic 400ms keyframe
    if (this.config.online && this.net) {
      recordActorPosSample(p, nowMs);
      this.netSendAccum += dt;
      if (this.netSendAccum >= 0.05) {
        this.netSendAccum = 0;
        const forceKey = (nowMs - (this.lastKeyframeAt || 0)) >= 400;
        const built = buildDeltaStatePacket({
          x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch,
          crouched: p.crouched, alive: p.alive, wId: w.id,
          hp: p.hp, walking: p.walking, moving: curSpd > 0.6
        }, this.lastSentNetState, forceKey);
        if (built.packet) {
          this.lastSentNetState = built.nextPrev;
          if (forceKey) this.lastKeyframeAt = nowMs;
          this.net.send(built.packet);
        }
        if (this.net.isHost()) {
          const bots = this.actors.filter((x) => x.isBot).map((b) => [
            b.id,
            Math.round(b.x * 100),
            Math.round(b.y * 100),
            Math.round(b.z * 100),
            Math.round(b.yaw * 100),
            Math.round((b.pitch || 0) * 100),
            b.alive ? 1 : 0,
            b.moving ? 1 : 0,
            b.primaryId || b.sidearmId || 'pop',
            Math.round(b.hp)
          ]);
          if (bots.length > 0) this.net.send({ type: 'bs', b: bots });
        }
      }
    }
  }

  tryLocalFire(w, wCfg) {
    const p = this.local;
    if (p.reloadingT > 0 || p.fireCd > 0) return;
    if (w.category === 'sniper' && p.boltCooldown > 0) return;

    if (w.fireMode !== 'melee' && p.mag <= 0) {
      p.fireCd = 0.25;
      audio.playDryClick();
      return;
    }

    p.fireCd = w.fireInterval;
    if (w.category === 'sniper') p.boltCooldown = w.fireInterval;
    this.executeShot(w, wCfg);

    if (w.fireMode === 'burst3' && p.mag > 0) {
      this.burstLeft = 2;
      this.burstTimer = 0.065;
    }
  }

  executeShot(w, wCfg, opts = {}) {
    const p = this.local;
    if (w.fireMode !== 'melee') {
      if (p.mag <= 0) return;
      p.mag--;
      if (p.slotAmmo) p.slotAmmo[p.activeSlot] = { mag: p.mag, reserve: p.reserve };
    }

    if (!opts.silent) {
      const isBolt = w.fireMode === 'bolt' || w.fireMode === 'pump';
      this.fpRig.triggerFire(isBolt);
      if (w.fireMode === 'melee') this.fpRig.triggerSlash(Boolean(opts.isHeavy));
      audio.playShot(w.id, 0, 0, false);
      if (isBolt) {
        const boltDelay = w.id === 'titan' ? 480 : w.id === 'falcon' ? 280 : 380;
        setTimeout(() => { if (this.running && !this.paused) audio.playBoltCycle(w.id); }, boltDelay);
      }
      if (w.fireMode !== 'melee') {
        setTimeout(() => { if (this.running && !this.paused) audio.playShellCasing(w.id); }, isBolt ? (w.id === 'titan' ? 560 : 440) : 120);
      }
      vibratePulse(w.id === 'titan' ? 30 : 18, this.save.settings.haptics);
    }

    const pellets = w.pellets || 1;
    const spreadDeg = computeSpreadDegrees(w, p, this.config.ruleset) + (opts.extraSpread || 0);
    const origin = { x: p.x, y: p.y + (p.crouched ? 1.0 : 1.62), z: p.z };

    // Forward vector from camera yaw/pitch
    const cp = Math.cos(p.pitch);
    const fwd = [-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp];

    for (let i = 0; i < pellets; i++) {
      const dir = applySpreadToDir(fwd[0], fwd[1], fwd[2], spreadDeg);
      const res = fireHitscanRay(origin, dir, p, this.actors, this.world, w, this.config.ruleset, this.config.mode, this.config.oneShot, Boolean(opts.isHeavy));

      if (res.hitGlassBoxes && res.hitGlassBoxes.length > 0) {
        res.hitGlassBoxes.forEach((gb) => this.breakGlassPanel(gb, true));
      }

      if (w.fireMode !== 'melee') {
        this.fx.spawnTracer(origin.x, origin.y - 0.08, origin.z, res.endPos.x, res.endPos.y, res.endPos.z, wCfg.tracerColor);
      }

      if (res.hitActor) {
        const dealtDmg = res.dmg;
        this.fx.spawnImpact(res.endPos.x, res.endPos.y, res.endPos.z, '#facc15', 5);
        this.hud.showHitMarker(res.zone === 'head', res.passedThin);
        if (this.save.settings.damageNumbers) this.hud.showDamageNumber(dealtDmg, res.zone === 'head');
        audio.playHit(res.zone === 'head', res.passedThin);
        vibratePulse(24, this.save.settings.haptics);

        if (this.config.online && !res.hitActor.isBot) {
          const rtt = Math.min(250, Math.max(0, Math.round((this.net && this.net.getPing && this.net.getPing()) || 0)));
          this.net.send({
            type: 'hit',
            to: res.hitActor.id,
            dmg: dealtDmg,
            zone: res.zone,
            wId: w.id,
            dist: Math.round(res.dist),
            thin: res.passedThin,
            rtt,
            sx: Math.round(p.x * 100),
            sy: Math.round(p.y * 100),
            sz: Math.round(p.z * 100)
          });
        } else {
          const hitNow = performance.now();
          this.recordDamage(res.hitActor, p, hitNow);
          const out = applyDamageToTarget(res.hitActor, dealtDmg, res.zone, this.config.mode, this.config.ruleset, this.config.oneShot);
          this.matchStats.damage += out.applied;
          p.damage += out.applied;
          if (out.killed) {
            const tags = this.computeKillTags(p, res.hitActor, res, w);
            const assisterIds = this.getAssisterIds(p, res.hitActor, hitNow);
            this.onActorKilled(p, res.hitActor, tags, assisterIds);
            if (this.config.online && res.hitActor.isBot) {
              this.net.send({ type: 'kill', killerId: p.id, victimId: res.hitActor.id, zone: res.zone, assisterIds });
            }
          } else if (this.config.online && res.hitActor.isBot && !this.net.isHost()) {
            this.net.send({ type: 'dmg_tag', victimId: res.hitActor.id });
          }
        }
      } else if (res.hitWall) {
        if (res.hitBuyBarrier) {
          const bCol = (res.hitWallBox && res.hitWallBox.team === 'moon') ? '#fb923c' : '#38bdf8';
          const ringScale = w.fireMode === 'melee' ? (opts.isHeavy ? 1.45 : 1.05) : (w.id === 'titan' ? 1.75 : w.category === 'sniper' ? 1.35 : 0.95);
          this.fx.spawnImpact(res.endPos.x, res.endPos.y, res.endPos.z, bCol, w.fireMode === 'melee' ? 5 : 6);
          if (this.fx.spawnBarrierImpact) {
            this.fx.spawnBarrierImpact(res.endPos.x, res.endPos.y, res.endPos.z, -dir[0], -dir[1], -dir[2], bCol, ringScale);
          }
          if (w.fireMode === 'melee') {
            audio.playKnifeWallHit(Boolean(opts.isHeavy));
          } else if (i === 0) {
            audio.playWallImpact(w.id, Math.min(40, res.dist), 0);
          }
        } else if (w.fireMode === 'melee') {
          this.fx.spawnImpact(res.endPos.x, res.endPos.y, res.endPos.z, '#e2e8f0', 3);
          audio.playKnifeWallHit(Boolean(opts.isHeavy));
        } else {
          const decalScale = w.id === 'titan' ? 1.85 : w.id === 'skyline' ? 1.45 : w.category === 'sniper' ? 1.15 : w.category === 'shotgun' ? 0.85 : w.category === 'mg' ? 1.1 : w.category === 'rifle' ? 1.0 : 0.72;
          this.fx.spawnImpact(res.endPos.x, res.endPos.y, res.endPos.z, '#d6c7b2', w.id === 'titan' ? 7 : 4);
          this.fx.spawnDecal(res.endPos.x, res.endPos.y, res.endPos.z, -dir[0], -dir[1], -dir[2], decalScale);
          if (i === 0) audio.playWallImpact(w.id, Math.min(40, res.dist), 0);
        }
      }
    }

    if (!opts.noRecoil && w.fireMode !== 'melee') {
      const rec = RECOIL_PATTERNS[w.id];
      let kickPitchDeg = 1.0;
      let kickYawDeg = 0;
      if (rec && rec.pattern && rec.pattern.length > 0) {
        const step = p.sprayStep || 0;
        const idx = step < rec.pattern.length
          ? step
          : (rec.pattern.length - 4 + ((step - rec.pattern.length) % 4));
        const pt = rec.pattern[Math.max(0, Math.min(rec.pattern.length - 1, idx))];
        kickPitchDeg = pt[0];
        kickYawDeg = pt[1] + (step >= 6 ? (Math.random() - 0.5) * 0.42 : (Math.random() - 0.5) * 0.08);
      }
      const kickPitch = (kickPitchDeg * Math.PI) / 180;
      const kickYaw = (kickYawDeg * Math.PI) / 180;
      const nextPitch = Math.min(1.45, p.pitch + kickPitch);
      p.recoilPitch = (p.recoilPitch || 0) + (nextPitch - p.pitch);
      p.recoilYaw = (p.recoilYaw || 0) + kickYaw;
      p.pitch = nextPitch;
      p.yaw += kickYaw;
      p.sprayStep = (p.sprayStep || 0) + 1;
      p.sprayCount = p.sprayStep;
      p.recoilResetWait = Math.max(0.11, (w.fireInterval || 0.1) * (w.fireMode === 'semi' ? 2.1 : 1.25));
    }
  }

  computeKillTags(killer, victim, res, weapon) {
    const tags = [];
    if (res.zone === 'head') tags.push('HEADSHOT');
    if (killer.scopeIdx === 0 && weapon.category === 'sniper') tags.push('NO SCOPE');
    if (res.passedThin) tags.push('WALLBANG');
    if (res.dist > 40) tags.push('LONG SHOT');
    if (!killer.grounded) tags.push('JUMP SHOT');
    if (killer.speed > 2.5) tags.push('MOVING SHOT');
    if (this.config.mode === 'sniper_shooter' && this.config.ruleset === 'pro' && res.zone === 'head') tags.push('FINISHER');
    if (victim.id === this.lastKillerId) tags.push('REVENGE');
    this.multiKill.count++;
    this.multiKill.timer = 4.0;
    if (this.multiKill.count === 2) tags.push('DOUBLE');
    if (this.multiKill.count === 3) tags.push('TRIPLE');
    if (this.multiKill.count === 4) tags.push('QUAD');
    const nextRoundKills = (killer.roundKills || 0) + 1;
    if (this.config.mode === 'arena_strike' && nextRoundKills >= 5) {
      tags.unshift(t('banner_ace', this.lang));
    } else if (this.multiKill.count >= 5) {
      tags.unshift(t('banner_ace', this.lang));
    }
    return tags;
  }

  onActorKilled(killer, victim, tags = [], explicitAssisterIds = null) {
    const assisterIds = Array.isArray(explicitAssisterIds)
      ? explicitAssisterIds
      : this.getAssisterIds(killer, victim, performance.now());
    victim.damageBy = {};

    victim.deaths++;
    victim.streak = 0;
    victim.bonusHp = 0;
    victim.bonusTimer = 0;
    victim.deathAnimT = 1.6;
    if (this.config.mode === 'sniper_shooter') victim.respawnT = 3.0;
    if (this.config.mode === 'arena_strike' && this.roundState) {
      if (victim.team === 'sun') this.roundState.roundSunDeaths = (this.roundState.roundSunDeaths || 0) + 1;
      else if (victim.team === 'moon') this.roundState.roundMoonDeaths = (this.roundState.roundMoonDeaths || 0) + 1;
    }

    for (let i = 0; i < assisterIds.length; i++) {
      const aid = assisterIds[i];
      if (killer && aid === killer.id) continue;
      const assister = this.actors.find((a) => a.id === aid);
      if (assister) {
        assister.assists = (assister.assists || 0) + 1;
        if (assister.isLocal) this.matchStats.assists++;
      }
    }

    if (killer) {
      killer.kills++;
      killer.roundKills = (killer.roundKills || 0) + 1;
      killer.streak++;
      if (this.config.mode === 'sniper_shooter' && !this.config.oneShot) {
        killer.bonusHp = 50;
        killer.bonusTimer = Math.min(15, 10 + killer.streak);
      }
      if (this.config.mode === 'arena_strike') {
        const bonus = killer.currentWeapon?.killBonus || 0;
        killer.money = Math.min(ECONOMY.MONEY_CAP, killer.money + ECONOMY.KILL_REWARD + bonus);
      }
    }

    // Alert nearby alive teammates of the victim so bots swing to trade the kill
    if (killer && victim && this.config.mode === 'arena_strike') {
      const nowTrade = performance.now();
      for (let i = 0; i < this.actors.length; i++) {
        const ally = this.actors[i];
        if (!ally.isBot || !ally.alive || ally.team !== victim.team) continue;
        if (Math.hypot(ally.x - victim.x, ally.z - victim.z) <= 22) {
          if (!ally.ai) ally.ai = { dirAngle: ally.yaw, strafeTimer: 0.5, strafeSign: 1, spottedAt: 0, targetId: null, nextJump: nowTrade + 2500, burstLeft: 0, burstPauseUntil: 0, loseTrackUntil: 0, coverUntil: 0, coverSpot: null, lastKnown: null, lastEnemyHp: 100, lastPos: { x: ally.x, z: ally.z }, stuckTimer: 0, holdUntil: 0, holdYaw: ally.yaw, tradeTarget: null, tradeUntil: 0 };
          ally.ai.tradeTarget = { x: killer.x, z: killer.z };
          ally.ai.tradeUntil = nowTrade + 3800;
          ally.ai.holdUntil = 0;
        }
      }
    }

    // Personal kill feed ONLY (never show bot2 killed bot3)
    if (killer && killer.isLocal) {
      this.matchStats.kills++;
      this.matchStats.bestStreak = Math.max(this.matchStats.bestStreak, killer.streak);
      if (tags.includes('HEADSHOT')) this.matchStats.headshots++;
      this.hud.pushPersonalKillFeed(`You > ${victim.name}${tags.length ? ' [' + tags[0] + ']' : ''}`);
      this.hud.showKillBanner(tags);
      audio.playTagChime(tags.length, this.save.settings.killMarker.sound);
      audio.playWeaponKill(killer.currentWeapon?.id, tags.includes('HEADSHOT'));
      vibratePulse([25, 25, 35], this.save.settings.haptics);
    } else if (victim.isLocal) {
      this.matchStats.deaths++;
      this.burstLeft = 0;
      victim.recoilPitch = 0;
      victim.recoilYaw = 0;
      victim.sprayStep = 0;
      this.resetScope();
      this.lastKillerId = killer ? killer.id : null;
      this.hud.pushPersonalKillFeed(`${killer ? killer.name : 'Zone'} > You`);
    }
  }

  sendQuickChat(idx) {
    const safeIdx = Math.max(0, Math.min(QUICK_CHAT_LINES.length - 1, Number(idx) || 0));
    const text = QUICK_CHAT_LINES[safeIdx];
    audio.playQuickChatTone(safeIdx);
    this.hud?.pushChatMessage(this.local ? this.local.name : 'You', text, true);
    if (this.config.online && this.net) {
      this.net.send({ type: 'chat', q: safeIdx, txt: text, sender: this.local?.name || 'Player' });
    }
  }

  sendTextChat(rawText) {
    const text = String(rawText || '').trim().slice(0, 90);
    if (!text) return;
    audio.playClick(1.05);
    this.hud?.pushChatMessage(this.local ? this.local.name : 'You', text, false);
    if (this.config.online && this.net) {
      this.net.send({ type: 'chat', txt: text, sender: this.local?.name || 'Player' });
    }
  }

  toggleVoiceMic() {
    if (!this.voice) return;
    this.voice.toggleTalk();
  }

  isAimingNearEnemy() {
    const p = this.local;
    const cp = Math.cos(p.pitch);
    const fx = -Math.sin(p.yaw) * cp, fy = Math.sin(p.pitch), fz = -Math.cos(p.yaw) * cp;
    for (let i = 0; i < this.actors.length; i++) {
      const e = this.actors[i];
      if (!e.alive || e.isLocal || (this.config.mode === 'arena_strike' && e.team === p.team)) continue;
      const vx = e.x - p.x, vy = (e.y + 1.3) - (p.y + 1.5), vz = e.z - p.z;
      const d = Math.hypot(vx, vy, vz);
      if (d > 45 || d < 0.5) continue;
      const dot = (vx * fx + vy * fy + vz * fz) / d;
      if (dot > 0.992) return true;
    }
    return false;
  }

  getSpectateCandidates() {
    const isArena = this.config.mode === 'arena_strike';
    const allies = this.actors.filter((a) => a.alive && !a.isLocal && (isArena ? a.team === this.local.team : true));
    return allies;
  }

  cycleSpectateTarget() {
    const list = this.getSpectateCandidates();
    if (list.length === 0) { this.spectateId = null; return; }
    const idx = list.findIndex((a) => a.id === this.spectateId);
    const next = list[(idx + 1) % list.length];
    this.spectateId = next.id;
  }

  updateDeadCamera(dt) {
    const list = this.getSpectateCandidates();
    let ally = list.find((a) => a.id === this.spectateId) || list[0] || null;
    if (ally) {
      this.spectateId = ally.id;
      const eyeH = ally.crouched ? 1.0 : 1.62;
      this.camera.position.set(ally.x, ally.y + eyeH, ally.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = ally.yaw;
      this.camera.rotation.x = ally.pitch || 0;

      const wId = ally.activeWeaponId || ally.primaryId || ally.sidearmId || 'arenful';
      if (this.spectateWeaponId !== wId) {
        this.spectateWeaponId = wId;
        const wDef = WEAPONS[wId] || WEAPONS.arenful;
        const wq = this.perf ? this.perf.getEffectiveGfx().weaponModelQuality : 'high';
        this.fpRig.setWeapon(wDef, getWeaponConfig(this.save, wDef.id), wq);
      }
      this.fpRig.update(dt, ally.moving ? 4.2 : 0, false, ally.grounded !== false, 0, 0, 0);
      this.fpRig.root.visible = true;
      this.hud.setSpectateTarget(ally);
    } else {
      this.spectateId = null;
      this.fpRig.root.visible = false;
      this.hud.setSpectateTarget(null);
    }
  }

  computeStereoPan(actor) {
    if (!this.local || !actor) return 0;
    const dx = actor.x - this.local.x;
    const dz = actor.z - this.local.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.2) return 0;
    const rx = Math.cos(this.local.yaw);
    const rz = -Math.sin(this.local.yaw);
    return Math.max(-1, Math.min(1, (dx * rx + dz * rz) / d));
  }

  updateBotsAndRemotes(dt, nowMs) {
    const freeze = this.config.mode === 'arena_strike' && this.roundState.phase === 'buy';
    const isHost = !this.config.online || this.net?.isHost?.();
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (a.isLocal) continue;
      if (a.isBot && isHost) {
        updateBotAI(a, this.actors, this.world, dt, nowMs, {
          mode: this.config.mode,
          ruleset: this.config.ruleset,
          difficulty: this.config.difficulty || 'normal',
          freezeInSpawn: freeze
        }, (bot, w, dir, fireOpts = {}) => {
          const dist = Math.hypot(bot.x - this.local.x, bot.z - this.local.z);
          const muffled = !hasLineOfSight(this.local.x, this.local.y + 1.5, this.local.z, bot.x, bot.y + 1.5, bot.z, this.world);
          bot.shootAnimT = 0.12;
          audio.playShot(w.id, dist, this.computeStereoPan(bot), muffled);
          const res = fireHitscanRay({ x: bot.x, y: bot.y + 1.5, z: bot.z }, dir, bot, this.actors, this.world, w, this.config.ruleset, this.config.mode, this.config.oneShot);
          if (res.hitGlassBoxes && res.hitGlassBoxes.length > 0) {
            res.hitGlassBoxes.forEach((gb) => this.breakGlassPanel(gb, true));
          }
          this.fx.spawnTracer(bot.x, bot.y + 1.4, bot.z, res.endPos.x, res.endPos.y, res.endPos.z, '#fb923c');
          if (res.hitActor) {
            let zone = res.zone;
            let rawDmg = res.dmg;
            if (zone === 'head' && fireOpts.allowHeadshot === false) {
              zone = 'body';
              rawDmg = computeShotDamage(w, 'body', res.dist, res.passedThin, this.config.ruleset, this.config.mode, this.config.oneShot);
            }
            const dmg = this.config.oneShot ? rawDmg : Math.max(1, Math.round(rawDmg * (fireOpts.damageMult ?? 1.0)));
            if (this.config.online && !res.hitActor.isLocal && !res.hitActor.isBot) {
              this.net.send({ type: 'hit', to: res.hitActor.id, fromBot: bot.id, dmg, zone, wId: w.id, dist: Math.round(res.dist), thin: res.passedThin });
            } else {
              this.recordDamage(res.hitActor, bot, nowMs);
              const out = applyDamageToTarget(res.hitActor, dmg, zone, this.config.mode, this.config.ruleset, this.config.oneShot);
              if (res.hitActor.isLocal) this.hud.showDamageFlash();
              if (out.killed) {
                const assisterIds = this.getAssisterIds(bot, res.hitActor, nowMs);
                this.onActorKilled(bot, res.hitActor, zone === 'head' ? ['HEADSHOT'] : [], assisterIds);
                if (this.config.online) this.net.send({ type: 'kill', killerId: bot.id, victimId: res.hitActor.id, zone, assisterIds });
              }
            }
          }
        });
      }

      // Smooth interpolation + short capped velocity extrapolation for remote players & non-host bots
      if (a.netTarget && (!a.isBot || !isHost)) {
        const nt = a.netTarget;
        const ageSec = Math.max(0, Math.min(0.11, (nowMs - (nt.ts || nowMs)) / 1000));
        const tx = nt.x + (nt.vx || 0) * ageSec;
        const tz = nt.z + (nt.vz || 0) * ageSec;
        const jumpDist = Math.hypot(tx - a.x, nt.y - a.y, tz - a.z);
        if (jumpDist > 6.0) {
          a.x = nt.x; a.y = nt.y; a.z = nt.z;
          a.yaw = nt.yaw; a.pitch = nt.pitch;
        } else {
          const alpha = Math.min(1, 1 - Math.exp(-18 * dt));
          a.x += (tx - a.x) * alpha;
          a.y += (nt.y - a.y) * alpha;
          a.z += (tz - a.z) * alpha;
          const dYaw = ((nt.yaw - a.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          a.yaw += dYaw * alpha;
          a.pitch += (nt.pitch - a.pitch) * alpha;
        }
      }
      recordActorPosSample(a, nowMs);

      const distToLocal = Math.hypot(a.x - this.local.x, a.z - this.local.z);
      const isEnemy = this.config.mode !== 'arena_strike' || a.team !== this.local.team;

      // Directional 3D footsteps for ENEMIES ONLY (never teammates); silent when walking or crouching
      if (shouldPlayEnemyFootstep(a, isEnemy, distToLocal)) {
        a.stepAccum = (a.stepAccum || 0) + dt * 4.6;
        if (a.stepAccum > 2.02) {
          a.stepAccum = 0;
          const muffled = !hasLineOfSight(this.local.x, this.local.y + 1.5, this.local.z, a.x, a.y + 1.4, a.z, this.world);
          audio.playFootstep(distToLocal, this.computeStereoPan(a), muffled, 1.2);
        }
      }

      const mesh = this.meshes.get(a.id);
      if (mesh) {
        if (a.shootAnimT > 0) a.shootAnimT = Math.max(0, a.shootAnimT - dt);
        if (!a.alive && a.deathAnimT > 0) a.deathAnimT = Math.max(0, a.deathAnimT - dt);
        const isSpectated = !this.local.alive && a.id === this.spectateId;
        const showDeath = !a.alive && a.deathAnimT > 0 && !isSpectated;
        const hideEnemyBuyPhase = this.config.mode === 'arena_strike' && this.roundState.phase === 'buy' && isEnemy;
        mesh.visible = (a.alive || showDeath) && !isSpectated && !hideEnemyBuyPhase;
        mesh.position.set(a.x, a.y, a.z);
        mesh.rotation.y = a.yaw + Math.PI;
        animateCharacterModel(mesh, {
          moving: a.alive && a.moving,
          speed: a.walking ? 2.6 : 4.8,
          crouched: Boolean(a.crouched),
          shooting: a.shootAnimT > 0,
          dead: !a.alive
        }, 4.5, dt);
      }
    }
  }

  updateNameplates() {
    const p = this.local;
    const isRanked = Boolean(this.config.ranked);
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (a.isLocal) continue;
      const lbl = this.nameLabels.get(a.id);
      if (!lbl) continue;
      const isAlly = this.config.mode === 'arena_strike' && a.team === p.team;
      const isSpectated = !p.alive && a.id === this.spectateId;
      // Ranked hides all enemy names; Unranked shows enemy name ONLY if visible (never through walls)
      if (!a.alive || isSpectated || (isRanked && !isAlly) || (!isAlly && !hasLineOfSight(p.x, p.y + 1.6, p.z, a.x, a.y + 1.5, a.z, this.world))) {
        lbl.classList.add('hidden');
        continue;
      }
      const vec = new this.THREE.Vector3(a.x, a.y + 2.0, a.z).project(this.camera);
      if (vec.z > 1) {
        lbl.classList.add('hidden');
        continue;
      }
      lbl.classList.remove('hidden');
      lbl.style.left = `${(vec.x * 0.5 + 0.5) * 100}%`;
      lbl.style.top = `${(-vec.y * 0.5 + 0.5) * 100}%`;
      lbl.style.color = isAlly ? '#4ade80' : '#f87171';
    }
  }

  syncHud(dt) {
    const p = this.local;
    const w = this.getActiveWeapon(p);
    const sniperFrac = w && w.category === 'sniper' ? Math.max(0, 1 - p.boltCooldown / (w.fireInterval || 1.5)) : 1;
    this.hud.updateVitals(p, sniperFrac, p.activeSlot, p.smashCd);

    // Live DPR-sharp canvas crosshair with dynamic movement, firing, & scoped state
    if (p.alive) {
      const spd = Math.hypot(p.vx || 0, p.vz || 0);
      const airErr = p.grounded ? 0 : 12;
      const moveErr = Math.min(18, spd * 1.45 + airErr);
      const fireErr = Math.min(20, (p.recoilPitch || 0) * 190 + (p.sprayCount || 0) * 2.2);
      const zoom = (w && w.scopeZooms && w.scopeZooms[p.scopeIdx]) || 1.0;
      const isSniperScoped = Boolean(w && w.category === 'sniper' && zoom > 1.05);
      this.hud.drawCrosshair(this.save.settings.crosshair, {
        scoped: isSniperScoped,
        moveErrorPx: moveErr,
        fireErrorPx: fireErr
      });
    }

    const pingVal = this.config.online && this.net?.getPing ? this.net.getPing() : 0;
    this.hud.setPing(pingVal, this.config.online);

    // Minimap awareness: enemies spotted by me OR any teammate linger ~2s (Valorant-style)
    this.minimapAccum = (this.minimapAccum || 0) + dt;
    if (this.minimapAccum >= 0.08) {
      this.minimapAccum = 0;
      const nowMm = performance.now();
      const isArena = this.config.mode === 'arena_strike';
      const hideEnemies = isArena && this.roundState && this.roundState.phase === 'buy';
      if (!hideEnemies) {
        updateMinimapSpotted(this.actors, p, this.world, isArena, nowMm, this.enemySpottedUntil, 2000);
      } else if (this.enemySpottedUntil) {
        this.enemySpottedUntil.clear();
      }
      this.hud.updateMinimap(this.world, p, this.actors, this.enemySpottedUntil, nowMm, isArena);
    }

    if (this.config.online) {
      if (pingVal > 400) this.highPingSec += dt;
      else this.highPingSec = Math.max(0, this.highPingSec - dt * 2);
    } else {
      this.highPingSec = 0;
    }

    if (this.perf.sample(dt)) {
      const ping = this.config.online && this.net?.getPing ? ` | ${pingVal}ms` : '';
      this.hud.setPerfText(`${this.perf.fps} FPS (${this.perf.bufW}×${this.perf.bufH})${ping}`);
      if (this.config.online && !this.reconnecting) {
        if (this.highPingSec >= 5.0) {
          this.hud.setNetStatus(`${t('hud_high_ping_bots', this.lang)} (${pingVal}ms)`, true);
        } else if (pingVal > 150) {
          this.hud.setNetStatus(`${t('hud_ping_warn', this.lang)} (${pingVal}ms)`, false);
        } else {
          this.hud.setNetStatus('', false);
        }
      }
    }
  }

  switchToBotsFallback() {
    this.cleanup();
    this.onExit({ finished: false, switchToBots: true });
  }

  openArenaBuy() {
    if (this.roundState.phase !== 'buy' || !this.local.alive) return;
    const p = this.local;
    const allies = this.actors.filter((a) => a.team === p.team && !a.isLocal);
    const wq = this.perf ? this.perf.getEffectiveGfx().weaponModelQuality : getEffectiveGfxConfig(this.save.settings).weaponModelQuality;
    openBuyMenu(p, this.lang, allies, {
      onBuyWeapon: (wid) => {
        const res = purchaseWeaponForActor(p, wid);
        if (!res.ok) return res;
        if (res.slot === 1) this.lastLoadout.primary = res.boughtId;
        else this.lastLoadout.sidearm = res.boughtId;
        this.resetActorAmmo(p);
        this.syncWeaponVisual();
        this.hud.pushPersonalKillFeed(formatPurchaseMsg(res, this.lang));
        return res;
      },
      onBuyArmor: (aid) => {
        const res = purchaseArmorForActor(p, aid);
        if (!res.ok) return res;
        this.lastLoadout.armor = res.boughtId;
        this.hud.pushPersonalKillFeed(formatPurchaseMsg(res, this.lang));
        return res;
      },
      onBuyLast: () => {
        const msgs = [];
        let bought = false;
        if (this.lastLoadout.primary && p.primaryId !== this.lastLoadout.primary) {
          const r = purchaseWeaponForActor(p, this.lastLoadout.primary);
          if (r.ok) { bought = true; msgs.push(formatPurchaseMsg(r, this.lang)); }
        }
        if (this.lastLoadout.sidearm && p.sidearmId !== this.lastLoadout.sidearm) {
          const r = purchaseWeaponForActor(p, this.lastLoadout.sidearm);
          if (r.ok) { bought = true; msgs.push(formatPurchaseMsg(r, this.lang)); }
        }
        if (this.lastLoadout.armor) {
          const r = purchaseArmorForActor(p, this.lastLoadout.armor);
          if (r.ok) { bought = true; msgs.push(formatPurchaseMsg(r, this.lang)); }
        }
        if (bought) {
          this.resetActorAmmo(p);
          this.syncWeaponVisual();
          const summary = msgs.join(' | ');
          this.hud.pushPersonalKillFeed(summary);
          return { ok: true, msg: summary };
        }
        return { ok: false };
      },
      onDropToTeammate: (mates) => {
        if (!p.primaryId || mates.length === 0) return false;
        const target = mates[0];
        const droppedId = p.primaryId;
        target.primaryId = droppedId;
        target.activeSlot = 1;
        if (this.config.online && !target.isBot) {
          this.net.send({ type: 'drop', to: target.id, wId: droppedId });
        }
        p.primaryId = null;
        p.activeSlot = 2;
        this.resetActorAmmo(p);
        this.syncWeaponVisual();
        return true;
      },
      onClose: () => {}
    }, { weaponQuality: wq });
  }

  closePauseModal() {
    this.paused = false;
    const modal = document.getElementById('modal-layer');
    if (modal) modal.classList.add('hidden');
  }

  openPauseModal() {
    this.paused = true;
    if (this.hud) {
      this.hud.input.moveX = 0;
      this.hud.input.moveY = 0;
      this.hud.input.firing = false;
      this.hud.firePids.clear();
    }
    const modal = document.getElementById('modal-layer');
    modal.classList.remove('hidden');

    const renderPause = () => {
      const s = loadSave();
      const st = s.settings;
      const ch = st.crosshair;
      const eff = getEffectiveGfxConfig(st);
      const fpsVal = Number(st.fpsTarget) || 0;
      const overHz = fpsVal === 0 || fpsVal > detectedDisplayMaxHz;
      modal.innerHTML = `
        <div class="modal-card" style="width:min(640px,94vw);">
          <div class="row-between">
            <h3 style="margin:0">${t('pause_title', this.lang)}</h3>
            <div style="display:flex;gap:8px;align-items:center;">
              <span style="font-size:11px;color:#4ade80">${t('save_auto', this.lang)}</span>
              <button id="pm-resume" class="btn btn-primary">${t('pause_resume', this.lang)}</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
            <div class="setting-row"><span>Hip Sens (<strong id="pm-vhip">${st.sensHip}</strong>)</span><input id="pm-hip" type="range" min="0.3" max="2.5" step="0.05" value="${st.sensHip}"></div>
            <div class="setting-row"><span>Scope 1 / Scope 2</span>
              <div style="display:flex;gap:8px;">
                <input id="pm-sc1" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope1}" title="Scope 1">
                <input id="pm-sc2" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope2}" title="Scope 2">
              </div>
            </div>
            <div class="setting-row"><span>Crosshair Profile</span>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <select id="pm-cprof" class="select-field" style="width:auto;min-height:40px;padding:4px 8px;">
                  ${(st.crosshairProfiles || []).map((cp) => `<option value="${escHtml(cp.id)}" ${st.activeCrosshairId===cp.id?'selected':''}>${escHtml(cp.name)}</option>`).join('')}
                </select>
                <input id="pm-ccol" type="color" value="${ch.color}" title="Color">
              </div>
            </div>
            <div class="setting-row"><span>${t('settings_graphics', this.lang)}</span>
              <div style="display:flex;gap:6px;align-items:center;">
                <select id="pm-gfx" class="select-field" style="width:auto;min-height:40px;padding:4px 8px;">
                  ${['low','medium','high','ultra','custom'].map((q) => `<option value="${q}" ${st.graphicsQuality===q?'selected':''}>${t('gfx_' + q, this.lang)}</option>`).join('')}
                </select>
                <span id="pm-res" style="font-size:11px;color:var(--muted);">${this.perf ? `${this.perf.bufW}×${this.perf.bufH}` : ''}</span>
              </div>
            </div>
            <div class="setting-row">
              <div>
                <div>${t('settings_fps_cap', this.lang)}</div>
                ${overHz ? `<div style="font-size:11px;color:#fbbf24;">Screen is ~${detectedDisplayMaxHz} Hz — it cannot show more than ${detectedDisplayMaxHz} FPS.</div>` : `<div style="font-size:11px;color:var(--muted);">Screen: ${detectedDisplayMaxHz} Hz</div>`}
              </div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                ${FPS_CAPS.map((f) => `<button data-pmfps="${f}" class="btn ${fpsVal===f?'btn-primary':''}" style="min-height:38px;padding:4px 9px;">${f === 0 ? t('fps_unlimited', this.lang) : f}</button>`).join('')}
              </div>
            </div>
            <div class="setting-row">
              <span>Adaptive Quality / Sharpen / FPS Counter</span>
              <div style="display:flex;gap:10px;align-items:center;font-size:12px;">
                <label><input id="pm-adapt" type="checkbox" ${st.adaptiveQuality?'checked':''}> Adapt</label>
                <label><input id="pm-sharp" type="checkbox" ${st.sharpen?'checked':''}> Sharp</label>
                <label><input id="pm-fps" type="checkbox" ${(st.showFps||st.showFpsPing)?'checked':''}> FPS</label>
              </div>
            </div>
            <div class="setting-row"><span>Render Scale (<span id="pm-scale-val">${Math.round(eff.renderScale * 100)}%</span>)</span>
              <input id="pm-scale" type="range" min="0.5" max="2.0" step="0.05" value="${eff.renderScale}">
            </div>
            <div class="setting-row"><span>Shadows / Particles</span>
              <div style="display:flex;gap:6px;">
                <select id="pm-sh" class="select-field" style="width:auto;min-height:38px;padding:4px 6px;">
                  ${['off','blob','soft'].map((x) => `<option value="${x}" ${eff.shadows===x?'selected':''}>Sh: ${x}</option>`).join('')}
                </select>
                <select id="pm-pt" class="select-field" style="width:auto;min-height:38px;padding:4px 6px;">
                  ${['off','low','medium','high'].map((x) => `<option value="${x}" ${eff.particles===x?'selected':''}>Pt: ${x}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="setting-row"><span>Master / FX / Steps</span>
              <div style="display:flex;gap:6px;">
                <input id="pm-vm" type="range" min="0" max="1" step="0.05" value="${st.volMaster}" title="Master">
                <input id="pm-vfx" type="range" min="0" max="1" step="0.05" value="${st.volEffects}" title="Effects">
                <input id="pm-vst" type="range" min="0" max="1" step="0.05" value="${st.volFootsteps}" title="Footsteps">
              </div>
            </div>
          </div>

          <div class="row-between" style="margin-top:12px;">
            <button id="pm-stats" class="btn">${t('pause_scoreboard', this.lang)}</button>
            <button id="pm-leave" class="btn btn-pro active">${t('pause_leave', this.lang)}</button>
          </div>
        </div>
      `;

      const applyLive = (mutator) => {
        this.save = updateSave(mutator);
        audio.setVolumes(this.save.settings);
        if (this.voice) this.voice.syncVolume();
        this.hud.save = this.save;
        const _curW = this.player && this.player.weapon;
        const _curZ = (_curW && _curW.scopeZooms && this.player && _curW.scopeZooms[this.player.scopeIdx]) || 1.0;
        const _isScoped = Boolean(_curW && _curW.category === 'sniper' && _curZ > 1.05);
        this.hud.drawCrosshair(this.save.settings.crosshair, { scoped: _isScoped });
        this.applyGraphicsSettingsLive();
        const resEl = document.getElementById('pm-res');
        if (resEl && this.perf) resEl.textContent = `${this.perf.bufW}×${this.perf.bufH}`;
        const gfxEl = document.getElementById('pm-gfx');
        if (gfxEl) gfxEl.value = this.save.settings.graphicsQuality;
      };

      const ensureCustom = (sv) => {
        if (!sv.settings.customGfx || typeof sv.settings.customGfx !== 'object') {
          sv.settings.customGfx = { ...getEffectiveGfxConfig(sv.settings) };
        }
        if (sv.settings.graphicsQuality !== 'custom') {
          sv.settings.customGfx = { ...getEffectiveGfxConfig(sv.settings) };
          sv.settings.graphicsQuality = 'custom';
        }
      };

      document.getElementById('pm-hip').oninput = (e) => {
        const val = Number(e.target.value);
        document.getElementById('pm-vhip').textContent = val;
        applyLive((sv) => { sv.settings.sensHip = val; });
      };
      document.getElementById('pm-sc1').oninput = (e) => applyLive((sv) => { sv.settings.sensScope1 = Number(e.target.value); });
      document.getElementById('pm-sc2').oninput = (e) => applyLive((sv) => { sv.settings.sensScope2 = Number(e.target.value); });
      const pmCprof = document.getElementById('pm-cprof');
      if (pmCprof) pmCprof.onchange = (e) => {
        const nextId = e.target.value;
        applyLive((sv) => {
          const found = (sv.settings.crosshairProfiles || []).find((cp) => cp.id === nextId);
          if (found) {
            sv.settings.activeCrosshairId = found.id;
            sv.settings.crosshair = cloneCrosshair(found.data);
          }
        });
        renderPause();
      };
      const pmCcol = document.getElementById('pm-ccol');
      if (pmCcol) pmCcol.oninput = (e) => {
        const hex = chNormHex(e.target.value, '#00ff00');
        const presetMatch = VALORANT_CROSSHAIR_COLORS.find((c) => c.hex === hex);
        applyLive((sv) => {
          sv.settings.crosshair.color = hex;
          sv.settings.crosshair.colorPreset = presetMatch ? presetMatch.id : 8;
          const active = (sv.settings.crosshairProfiles || []).find((cp) => cp.id === sv.settings.activeCrosshairId);
          if (active) active.data = cloneCrosshair(sv.settings.crosshair);
        });
      };
      document.getElementById('pm-gfx').onchange = (e) => {
        const next = e.target.value;
        applyLive((sv) => {
          sv.settings.graphicsQuality = next;
          if (next === 'custom' && (!sv.settings.customGfx || typeof sv.settings.customGfx !== 'object')) {
            sv.settings.customGfx = { ...GRAPHICS_PRESETS.high };
          }
        });
        renderPause();
      };
      modal.querySelectorAll('[data-pmfps]').forEach((b) => {
        b.onclick = () => {
          const val = Number(b.getAttribute('data-pmfps'));
          applyLive((sv) => { sv.settings.fpsTarget = val; });
          renderPause();
        };
      });
      document.getElementById('pm-adapt').onchange = (e) => applyLive((sv) => { sv.settings.adaptiveQuality = e.target.checked; });
      document.getElementById('pm-sharp').onchange = (e) => applyLive((sv) => { sv.settings.sharpen = e.target.checked; });
      document.getElementById('pm-fps').onchange = (e) => applyLive((sv) => { sv.settings.showFps = e.target.checked; sv.settings.showFpsPing = e.target.checked; });
      document.getElementById('pm-scale').oninput = (e) => {
        const v = Number(e.target.value);
        const svEl = document.getElementById('pm-scale-val');
        if (svEl) svEl.textContent = `${Math.round(v * 100)}%`;
        applyLive((sv) => { ensureCustom(sv); sv.settings.customGfx.renderScale = v; });
      };
      document.getElementById('pm-sh').onchange = (e) => applyLive((sv) => { ensureCustom(sv); sv.settings.customGfx.shadows = e.target.value; });
      document.getElementById('pm-pt').onchange = (e) => applyLive((sv) => { ensureCustom(sv); sv.settings.customGfx.particles = e.target.value; });
      document.getElementById('pm-vm').oninput = (e) => applyLive((sv) => { sv.settings.volMaster = Number(e.target.value); });
      document.getElementById('pm-vfx').oninput = (e) => applyLive((sv) => { sv.settings.volEffects = Number(e.target.value); });
      document.getElementById('pm-vst').oninput = (e) => applyLive((sv) => { sv.settings.volFootsteps = Number(e.target.value); });

      document.getElementById('pm-resume').onclick = () => { audio.playClick(1.05); this.closePauseModal(); };
      document.getElementById('pm-stats').onclick = () => { this.paused = false; this.toggleStatsModal(); };
      document.getElementById('pm-leave').onclick = () => { this.paused = false; this.confirmQuit(); };
    };

    renderPause();
  }

  toggleStatsModal() {
    const modal = document.getElementById('modal-layer');
    const kd = this.matchStats.deaths === 0 ? this.matchStats.kills : (this.matchStats.kills / this.matchStats.deaths).toFixed(2);
    const hsPct = this.matchStats.kills === 0 ? 0 : Math.round((this.matchStats.headshots / this.matchStats.kills) * 100);
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card">
        <div class="row-between">
          <h3 style="margin:0">${t('hud_stats_title', this.lang)}</h3>
          <button id="st-close" class="btn btn-primary">${t('close', this.lang)}</button>
        </div>
        <div style="display:flex;gap:12px;margin:10px 0;font-size:13px;">
          <span>K: <strong>${this.matchStats.kills}</strong></span>
          <span>D: <strong>${this.matchStats.deaths}</strong></span>
          <span>K/D: <strong>${kd}</strong></span>
          <span>HS%: <strong>${hsPct}%</strong></span>
          <span>DMG: <strong>${Math.round(this.matchStats.damage)}</strong></span>
          <span>Streak: <strong>${this.matchStats.bestStreak}</strong></span>
        </div>
        <div style="max-height:200px;overflow-y:auto;">
          ${this.actors.map((a) => `<div class="setting-row"><span>${a.name} (${a.team})</span><span>${a.kills} / ${a.deaths}</span></div>`).join('')}
        </div>
      </div>
    `;
    document.getElementById('st-close').onclick = () => modal.classList.add('hidden');
  }

  confirmQuit() {
    const modal = document.getElementById('modal-layer');
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card" style="max-width:340px;text-align:center;">
        <h3 style="margin-top:0">${t('hud_leave_confirm', this.lang)}</h3>
        <div class="row-between">
          <button id="q-cancel" class="btn">${t('cancel', this.lang)}</button>
          <button id="q-yes" class="btn btn-pro active">${t('confirm', this.lang)}</button>
        </div>
      </div>
    `;
    document.getElementById('q-cancel').onclick = () => modal.classList.add('hidden');
    document.getElementById('q-yes').onclick = () => {
      modal.classList.add('hidden');
      this.cleanup();
      this.onExit({ finished: false });
    };
  }

  bindNetMessages() {
    if (!this.config.online || !this.net) return;
    this.unsubLobby = this.net.onLobbyUpdate((evt) => {
      if (!this.running) return;
      if (evt.type === 'reconnecting') {
        this.reconnecting = true;
        this.hud.setNetStatus(t('hud_reconnecting', this.lang), false);
      } else if (evt.type === 'connected') {
        this.reconnecting = false;
        this.hud.setNetStatus('', false);
      }
    });
    this.unsubNet = this.net.onMessage((fromId, msg) => {
      if (!this.running || !msg) return;
      try {
        if (msg.type === 's' || msg.type === 'state') {
          const a = this.actors.find((x) => x.id === fromId);
          if (a) applyDeltaStatePacket(a, msg, performance.now());
        } else if (msg.type === 'chat' && msg.txt) {
          const fromActor = this.actors.find((x) => x.id === fromId);
          const sender = String(msg.sender || (fromActor ? fromActor.name : 'Player')).slice(0, 16);
          const isQuick = typeof msg.q === 'number';
          if (isQuick) audio.playQuickChatTone(msg.q);
          this.hud?.pushChatMessage(sender, String(msg.txt).slice(0, 90), isQuick);
        } else if (msg.type === 'bs' && Array.isArray(msg.b)) {
          msg.b.forEach((b) => {
            if (!Array.isArray(b) || b.length < 10) return;
            const a = this.actors.find((x) => x.id === b[0]);
            if (a) {
              const nx = b[1] / 100, ny = b[2] / 100, nz = b[3] / 100;
              const nyw = b[4] / 100, npt = b[5] / 100;
              if (!a.netTarget || Math.hypot(nx - a.x, nz - a.z) > 6.0) {
                a.x = nx; a.y = ny; a.z = nz; a.yaw = nyw; a.pitch = npt;
              }
              a.netTarget = { x: nx, y: ny, z: nz, yaw: nyw, pitch: npt };
              a.alive = Boolean(b[6]); a.moving = Boolean(b[7]);
              if (b[8]) a.activeWeaponId = b[8];
              if (typeof b[9] === 'number') a.hp = b[9];
            }
          });
        } else if (msg.type === 'bot_state' && Array.isArray(msg.bots)) {
          msg.bots.forEach((b) => {
            const a = this.actors.find((x) => x.id === b.id);
            if (a) {
              const nx = b.x / 100, ny = b.y / 100, nz = b.z / 100;
              const nyw = b.yaw / 100, npt = (typeof b.pitch === 'number' ? b.pitch : 0) / 100;
              if (!a.netTarget || Math.hypot(nx - a.x, nz - a.z) > 6.0) {
                a.x = nx; a.y = ny; a.z = nz; a.yaw = nyw; a.pitch = npt;
              }
              a.netTarget = { x: nx, y: ny, z: nz, yaw: nyw, pitch: npt };
              a.alive = Boolean(b.a); a.moving = Boolean(b.m);
              if (b.w) a.activeWeaponId = b.w;
              if (typeof b.hp === 'number') a.hp = b.hp;
            }
          });
        } else if (msg.type === 'hit' && msg.to === this.local.id) {
          // Victim-side validation with bounded lag compensation (~250ms history rewind)
          const shooterId = msg.fromBot || fromId;
          const shooter = this.actors.find((x) => x.id === shooterId);
          const w = WEAPONS[msg.wId];
          if (!shooter || !w || !this.local.alive) return;
          if (this.config.mode === 'arena_strike' && shooter.team === this.local.team) return;
          if (msg.dmg > w.damage.head * 1.1 && !this.config.oneShot) return;
          const hitNow = performance.now();
          if (typeof msg.sx === 'number' && typeof msg.sz === 'number' && typeof msg.rtt === 'number') {
            const rewound = rewindActorPos(this.local, msg.rtt, hitNow, 250);
            const checkPos = rewound || this.local;
            const reportedDist = Math.hypot(checkPos.x - msg.sx / 100, checkPos.z - msg.sz / 100);
            if (Math.abs(reportedDist - (Number(msg.dist) || 0)) > 9 && !this.config.oneShot) return;
          }
          this.recordDamage(this.local, shooter, hitNow);
          const out = applyDamageToTarget(this.local, msg.dmg, msg.zone, this.config.mode, this.config.ruleset, this.config.oneShot);
          this.hud.showDamageFlash();
          if (out.killed) {
            const assisterIds = this.getAssisterIds(shooter, this.local, hitNow);
            this.net.send({ type: 'kill', killerId: shooterId, victimId: this.local.id, zone: msg.zone, assisterIds });
            this.onActorKilled(shooter, this.local, msg.zone === 'head' ? ['HEADSHOT'] : [], assisterIds);
          }
        } else if (msg.type === 'dmg_tag' && msg.victimId) {
          const attacker = this.actors.find((x) => x.id === fromId);
          const victim = this.actors.find((x) => x.id === msg.victimId);
          if (attacker && victim) this.recordDamage(victim, attacker, performance.now());
        } else if (msg.type === 'kill') {
          const k = this.actors.find((x) => x.id === msg.killerId);
          const v = this.actors.find((x) => x.id === msg.victimId);
          if (v && k && !v.isLocal) {
            this.onActorKilled(k, v, msg.zone === 'head' ? ['HEADSHOT'] : [], msg.assisterIds || null);
          }
        } else if (msg.type === 'glass' && typeof msg.idx === 'number') {
          this.breakGlassByIdx(msg.idx, false);
        } else if (msg.type === 'glass_reset') {
          this.resetGlassPanels();
        } else if (msg.type === 'drop' && msg.to === this.local.id && WEAPONS[msg.wId]) {
          this.local.primaryId = msg.wId;
          this.local.activeSlot = 1;
          this.resetActorAmmo(this.local);
          this.syncWeaponVisual();
        } else if (msg.type === 'round' && msg.rs) {
          const prevPhase = this.roundState.phase;
          Object.assign(this.roundState, msg.rs);
          this.setBuyBarriersActive(this.roundState.phase === 'buy');
          if (prevPhase === 'buy' && this.roundState.phase === 'fight') {
            this.actors.forEach((a) => this.resetActorAmmo(a));
            audio.playClick(1.4);
          }
        }
      } catch (_) {}
    });
  }

  finishMatch() {
    const won = this.config.mode === 'sniper_shooter'
      ? this.actors.every((a) => a.id === this.local.id || this.local.kills >= a.kills)
      : (this.local.team === 'sun' ? this.roundState.sunScore > this.roundState.moonScore : this.roundState.moonScore > this.roundState.sunScore);
    const roundDiff = this.config.mode === 'arena_strike'
      ? Math.abs((this.roundState?.sunScore || 0) - (this.roundState?.moonScore || 0))
      : Math.max(0, this.matchStats.kills - this.matchStats.deaths);
    const isPrivate = Boolean(this.config.online && this.config.isPrivate);

    let rankResult = null;
    updateSave((s) => {
      s.stats.kills += this.matchStats.kills;
      s.stats.deaths += this.matchStats.deaths;
      s.stats.assists = (s.stats.assists || 0) + this.matchStats.assists;
      s.stats.headshots += this.matchStats.headshots;
      s.stats.damage += Math.round(this.matchStats.damage);
      s.stats.bestStreak = Math.max(s.stats.bestStreak, this.matchStats.bestStreak);
      s.stats.matches++;
      if (won) s.stats.wins++;

      if (this.config.online && (this.config.ranked || isPrivate)) {
        const key = this.config.mode === 'sniper_shooter' ? 'sniper' : 'arena';
        rankResult = applyMatchRating(s.ranks[key], {
          won,
          kills: this.matchStats.kills,
          deaths: this.matchStats.deaths,
          headshots: this.matchStats.headshots,
          assists: this.matchStats.assists,
          roundDiff,
          ruleset: this.config.ruleset || s.ruleset || 'normal',
          isPrivate
        });
        s.ranks[key] = rankResult.next;
      }
    });

    this.cleanup();
    this.onExit({ finished: true, won, stats: this.matchStats, rankResult });
  }

  cleanup() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    audio.stopAmbience();
    window.removeEventListener('resize', this.onResize);
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.wheelHandler) window.removeEventListener('wheel', this.wheelHandler);
    if (this.gyroHandler) window.removeEventListener('devicemotion', this.gyroHandler);
    if (this.unsubNet) this.unsubNet();
    if (this.unsubLobby) this.unsubLobby();
    if (this.voice) { this.voice.destroy(); this.voice = null; }
    if (this.hud) this.hud.destroy();
    if (this.renderer) this.renderer.dispose();
    document.getElementById('screen-game').classList.add('hidden');
  }
}

// In-game WebGL Map Preview Capture Tool (exports 1280x720 WebP straight from the Three.js renderer)
async function captureAllMapPreviews(theme = 'day', onStatus = null) {
  const THREE = await loadThree();
  const list = getMapList();
  const W = 1280, H = 720;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.NoToneMapping;
  for (let i = 0; i < list.length; i++) {
    const cfg = list[i];
    if (onStatus) onStatus(`Capturing ${cfg.id} (${i + 1}/${list.length})...`);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(58, W / H, 0.2, 420);
    const cp = cfg.heroCam || [-24, 15, 29];
    const lp = cfg.heroLook || [0, 1.8, 0];
    cam.position.set(cp[0], cp[1], cp[2]);
    cam.lookAt(lp[0], lp[1], lp[2]);
    const w = buildGameMap(THREE, scene, cfg.id, theme, 1337, { hdPackEnabled: false });
    const L = w.lighting || {};
    scene.add(new THREE.HemisphereLight(L.hemiSky || '#fff', L.hemiGnd || '#334155', 1.0));
    const dir = new THREE.DirectionalLight(L.sunCol || '#fff', L.sunInt || 1.0);
    const sp = L.sunPos || [20, 28, 16];
    dir.position.set(sp[0], sp[1], sp[2]);
    scene.add(dir);
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL('image/webp', 0.92);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = theme === 'night' ? `${cfg.id}_night.webp` : `${cfg.id}.webp`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    await new Promise((r) => setTimeout(r, 120));
  }
  renderer.dispose();
  if (onStatus) onStatus('Done — all WebP previews exported!');
}
window.captureAllMapPreviews = captureAllMapPreviews;

// ===== src/ui/loading.js =====
// Loading screen: progress bar, rotating tips, storage test, audio check, asset preload.

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runLoadingScreen(lang, onComplete) {
  const screen = document.getElementById('screen-loading');
  const fill = document.getElementById('loading-bar-fill');
  const barWrap = fill?.parentElement;
  const statusEl = document.getElementById('loading-status');
  const pctEl = document.getElementById('loading-percent');
  const tipEl = document.getElementById('loading-tip-rotating');

  screen.classList.remove('hidden');

  let tipIdx = Math.floor(Math.random() * TIPS.length);
  const showTip = () => {
    const item = TIPS[tipIdx % TIPS.length];
    if (tipEl) tipEl.textContent = item[lang] || item.en;
    tipIdx++;
  };
  showTip();
  const tipTimer = setInterval(showTip, 2000);

  const setProgress = (pct, labelKey) => {
    const p = Math.max(0, Math.min(100, pct));
    if (fill) fill.style.width = `${p}%`;
    if (barWrap) barWrap.setAttribute('aria-valuenow', String(p));
    if (pctEl) pctEl.textContent = `${p}%`;
    if (statusEl && labelKey) statusEl.textContent = t(labelKey, lang);
  };

  setProgress(15, 'load_storage');
  const storageOk = testStorage();
  await delay(180);

  setProgress(45, 'load_audio');
  const audioOk = await audio.runSelfTest();
  await delay(180);

  setProgress(75, 'load_assets');
  let threeReady = false;
  try {
    await import('./vendor/three.module.min.js');
    threeReady = true;
  } catch (_) {
    threeReady = false;
  }
  await delay(200);

  setProgress(100, 'load_ready');
  await delay(220);

  clearInterval(tipTimer);
  screen.classList.add('hidden');
  onComplete({ storageOk, audioOk, threeReady });
}

// ===== src/ui/firstRun.js =====
// First-run onboarding: Username + Password account (or Play offline without account) -> 3-screen Tutorial.

function formatAuthError(code, lang) {
  const isAr = lang === 'ar';
  const map = {
    username_required: isAr ? 'أدخل اسم المستخدم.' : 'Please enter a username.',
    username_length: isAr ? 'اسم المستخدم يجب أن يكون بين 3 و 16 حرفًا.' : 'Username must be 3–16 characters.',
    username_chars: isAr ? 'استخدم أحرفًا إنجليزية وأرقامًا و _ فقط.' : 'Use only letters, numbers, and underscores (_).',
    username_taken: isAr ? 'اسم المستخدم محجوز بالفعل.' : 'That username is already taken.',
    invalid_credentials: isAr ? 'اسم المستخدم أو كلمة المرور غير صحيحة.' : 'Incorrect username or password.',
    weak_password: isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : 'Password must be at least 6 characters.',
    password_required: isAr ? 'أدخل كلمة المرور الحالية للتأكيد.' : 'Enter your current password to confirm.',
    gmail_required: isAr ? 'أدخل بريد Gmail أولاً.' : 'Enter a Gmail address first.',
    gmail_invalid: isAr ? 'أدخل بريد Gmail صالح ينتهي بـ @gmail.com.' : 'Enter a valid @gmail.com address.',
    no_recovery_email: isAr ? 'لا يوجد Gmail مرتبط بهذا الحساب، لذلك لا يمكن استعادة كلمة المرور.' : 'No Gmail is linked to this account, so the password cannot be recovered.',
    account_not_found: isAr ? 'لم يتم العثور على هذا المستخدم.' : 'Account not found.',
    offline: isAr ? 'أنت غير متصل بالإنترنت. العب بدون حساب أو حاول لاحقًا.' : 'You are offline. Play offline without an account or try again when online.',
    requires_recent_login: isAr ? 'أدخل كلمة المرور الحالية ثم أعد المحاولة.' : 'Please enter your current password and try again.',
    session_expired_relogin: isAr ? 'تم تحديث بيانات حسابك. سجّل الخروج ثم ادخل مرة أخرى باسم المستخدم وكلمة المرور.' : 'Your account was updated. Please sign out and sign in again with your username and password.',
    too_many_requests: isAr ? 'محاولات كثيرة. انتظر قليلاً ثم حاول.' : 'Too many attempts. Please wait a moment and try again.',
    already_verified: isAr ? 'بريد Gmail مؤكد بالفعل.' : 'Your Gmail is already verified.',
    permission_denied: isAr ? 'تم رفض العملية. تأكد من قواعد Firebase أو تأكيد Gmail.' : 'Action denied by server rules. Verify your Gmail to keep saving.',
    operation_not_allowed: isAr ? 'يرجى تفعيل Email/Password في Firebase Console.' : 'Please enable Email/Password sign-in in Firebase Console.'
  };
  return map[code] || (isAr ? `حدث خطأ: ${code}` : `Error: ${code}`);
}

function getGmailBannerInfo(vstate, lang) {
  if (!vstate || !vstate.hasAccount || vstate.isVerified || vstate.expired) return null;
  const isAr = lang === 'ar';
  const days = vstate.daysLeft;
  const noGmail = !vstate.isGmailLinked && !vstate.pendingGmail;
  const msg = noGmail
    ? (isAr
      ? `لم تضف بريد Gmail بعد (لن تتمكن من استعادة كلمة المرور). متبقي ${days} يومًا قبل إيقاف اللعب.`
      : `No Gmail linked (password cannot be recovered). ${days} day${days === 1 ? '' : 's'} left before verification is required.`)
    : (isAr
      ? `بريد Gmail غير مؤكد بعد. متبقي ${days} يومًا لتأكيد حسابك.`
      : `Gmail not verified yet. ${days} day${days === 1 ? '' : 's'} left to verify your account.`);
  return { urgency: vstate.urgency, msg, action: isAr ? 'فتح الحساب' : 'Open Account' };
}

function showVerifyBlockScreen(onUnblocked) {
  const bk = window.ArenaBackend;
  const modal = document.getElementById('modal-layer');
  if (!bk || !modal) return;
  const lang = loadSave().language;
  const isAr = lang === 'ar';
  let statusMsg = '';
  let statusColor = '#fbbf24';
  let showChangeForm = false;

  const render = () => {
    const sess = bk.getSession();
    const vs = bk.getVerificationState(sess);
    if (!vs.hasAccount || vs.isVerified || !vs.expired) {
      modal.classList.add('hidden');
      if (typeof onUnblocked === 'function') onUnblocked();
      return;
    }
    const emailText = vs.pendingGmail
      ? `${isAr ? 'بانتظار التأكيد:' : 'Pending verification:'} ${escHtml(vs.pendingGmail)}`
      : (vs.isGmailLinked ? escHtml(vs.loginEmail) : (isAr ? 'لا يوجد بريد Gmail مرتبط' : 'No Gmail linked yet'));

    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card verify-block-card">
        <div class="brand-tag" style="color:#f87171;">${isAr ? 'مطلوب تأكيد الحساب' : 'VERIFICATION REQUIRED'}</div>
        <h2 style="margin:6px 0 8px;">${isAr ? 'أكّد بريد Gmail للمتابعة' : 'Verify your Gmail to continue'}</h2>
        <p style="color:var(--muted);font-size:13px;line-height:1.45;margin:0 0 10px;">
          ${isAr
            ? 'انتهت مهلة الشهر الواحد لهذا الحساب. لا يمكنك المتابعة حتى تؤكد بريد Gmail الخاص بك.'
            : 'The 1-month grace period for this account has ended. Please verify your Gmail address to keep playing.'}
        </p>
        <div class="verify-status-box">
          <span>${escHtml(sess.username)}</span>
          <span style="color:#fbbf24;font-weight:800;">${isAr ? 'غير مؤكد' : 'Not verified'}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin:8px 0 12px;">${emailText}</div>
        ${showChangeForm ? `
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            <input id="vb-gmail" type="email" class="input-field" placeholder="name@gmail.com" autocomplete="email" value="${escHtml(vs.pendingGmail || (vs.isGmailLinked ? vs.loginEmail : ''))}">
            <input id="vb-pass" type="password" class="input-field" placeholder="${isAr ? 'كلمة المرور الحالية' : 'Current password'}" autocomplete="current-password">
            <button id="vb-save-gmail" class="btn btn-primary">${isAr ? 'إرسال رابط التأكيد' : 'Send verification link'}</button>
          </div>
        ` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button id="vb-check" class="btn btn-primary">${isAr ? 'لقد أكّدت البريد — تحقق الآن' : 'I verified — Check again'}</button>
          ${(vs.pendingGmail || vs.isGmailLinked) ? `<button id="vb-resend" class="btn">${isAr ? 'إعادة إرسال رسالة التأكيد' : 'Resend verification email'}</button>` : ''}
          <button id="vb-toggle-change" class="btn">${isAr ? 'إضافة / تغيير بريد Gmail' : (vs.isGmailLinked || vs.pendingGmail ? 'Change Gmail' : 'Add Gmail')}</button>
          <button id="vb-signout" class="btn btn-pro active">${isAr ? 'تسجيل الخروج' : 'Sign out'}</button>
        </div>
        ${statusMsg ? `<div style="margin-top:10px;font-size:12px;color:${statusColor};">${escHtml(statusMsg)}</div>` : ''}
      </div>
    `;

    const checkBtn = document.getElementById('vb-check');
    if (checkBtn) checkBtn.onclick = async () => {
      statusMsg = isAr ? 'جاري التحقق...' : 'Checking...';
      statusColor = '#94a3b8';
      render();
      const res = await bk.refreshVerificationStatus();
      if (res.ok && res.verification && res.verification.isVerified) {
        statusMsg = '';
        render();
        return;
      }
      statusColor = res.ok ? '#fbbf24' : '#f87171';
      statusMsg = res.ok
        ? (isAr ? 'لم يتم تأكيد البريد بعد. افتح الرابط في Gmail ثم حاول مرة أخرى.' : 'Not verified yet. Open the link in your Gmail inbox, then tap Check again.')
        : formatAuthError(res.error, lang);
      render();
    };

    const resendBtn = document.getElementById('vb-resend');
    if (resendBtn) resendBtn.onclick = async () => {
      const pw = document.getElementById('vb-pass')?.value || '';
      const res = await bk.resendVerificationEmail({ currentPassword: pw });
      statusColor = res.ok ? '#4ade80' : '#f87171';
      statusMsg = res.ok
        ? (isAr ? `تم إرسال رابط التأكيد إلى ${res.gmail}.` : `Verification email sent to ${res.gmail}.`)
        : formatAuthError(res.error, lang);
      render();
    };

    document.getElementById('vb-toggle-change').onclick = () => {
      showChangeForm = !showChangeForm;
      render();
    };

    const saveGmailBtn = document.getElementById('vb-save-gmail');
    if (saveGmailBtn) saveGmailBtn.onclick = async () => {
      const gmail = document.getElementById('vb-gmail').value;
      const pw = document.getElementById('vb-pass').value;
      document.getElementById('vb-pass').value = '';
      const res = await bk.linkOrChangeGmail({ gmail, currentPassword: pw });
      statusColor = res.ok ? '#4ade80' : '#f87171';
      statusMsg = res.ok
        ? (isAr ? `تم إرسال رابط التأكيد إلى ${res.gmail}. افتح بريدك ثم اضغط تحقق الآن.` : `Verification link sent to ${res.gmail}. Open your Gmail, click the link, then tap Check again.`)
        : formatAuthError(res.error, lang);
      if (res.ok) showChangeForm = false;
      render();
    };

    document.getElementById('vb-signout').onclick = async () => {
      await bk.signOut();
      modal.classList.add('hidden');
      if (typeof onUnblocked === 'function') onUnblocked();
    };
  };

  render();
}

function runFirstRunFlow(onDone, forceTutorialOnly = false) {
  const screen = document.getElementById('screen-firstrun');
  const bk = window.ArenaBackend;
  const save = loadSave();
  const lang = save.language;
  const isAr = lang === 'ar';

  const hasSession = Boolean(bk && bk.getSession());
  let step = (forceTutorialOnly || hasSession || save.offlineGuest) ? 'tutorial' : 'account';
  let authMode = 'signup'; // 'signup' | 'signin' | 'reset'
  let tutPage = 0;
  let statusMsg = '';
  let statusColor = '#fbbf24';
  let busy = false;

  const finishOnboarding = () => {
    updateSave((s) => {
      if (s.ruleset !== 'pro') s.ruleset = 'normal';
      s.firstRunDone = true;
    });
    screen.classList.add('hidden');
    onDone();
  };

  const render = () => {
    screen.classList.remove('hidden');
    if (step === 'account') {
      const online = bk ? bk.isOnline() : false;
      screen.innerHTML = `
        <div class="card-panel" style="max-width:440px;">
          <div class="row-between" style="margin-bottom:6px;">
            <span class="brand-tag">ARENA STRIKE</span>
            <span style="font-size:11px;color:${online ? '#4ade80' : '#fbbf24'};">${online ? (isAr ? 'متصل' : 'Online') : (isAr ? 'بدون إنترنت' : 'Offline')}</span>
          </div>
          <h2 style="margin:4px 0 4px;">${t('account_title', lang)}</h2>
          <p style="color:var(--muted);font-size:13px;margin:0 0 12px;">${t('account_desc', lang)}</p>
          <div class="tab-row" style="margin-bottom:10px;">
            <button id="fr-tab-up" class="btn ${authMode === 'signup' ? 'btn-primary' : ''}" style="flex:1;">${isAr ? 'إنشاء حساب' : 'Create Account'}</button>
            <button id="fr-tab-in" class="btn ${authMode === 'signin' ? 'btn-primary' : ''}" style="flex:1;">${isAr ? 'تسجيل الدخول' : 'Sign In'}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <input id="fr-user" class="input-field" maxlength="16" placeholder="${isAr ? 'اسم المستخدم (3-16)' : 'Username (3–16 chars)'}" autocomplete="username">
            ${authMode === 'reset' ? '' : `<input id="fr-pass" type="password" class="input-field" placeholder="${isAr ? 'كلمة المرور (6+)' : 'Password (6+ chars)'}" autocomplete="${authMode === 'signup' ? 'new-password' : 'current-password'}">`}
            <button id="fr-submit" class="btn btn-primary" ${busy ? 'disabled' : ''}>
              ${authMode === 'signup'
                ? (isAr ? 'إنشاء حساب والمتابعة' : 'Create Account')
                : (authMode === 'signin'
                  ? (isAr ? 'تسجيل الدخول' : 'Sign In')
                  : (isAr ? 'إرسال رابط الاستعادة' : 'Send Reset Email'))}
            </button>
          </div>
          <div class="row-between" style="margin-top:10px;flex-wrap:wrap;gap:6px;">
            ${authMode === 'reset'
              ? `<button id="fr-back-in" class="btn btn-ghost" style="min-height:40px;font-size:12px;">${isAr ? 'رجوع لتسجيل الدخول' : 'Back to Sign In'}</button>`
              : `<button id="fr-forgot" class="btn btn-ghost" style="min-height:40px;font-size:12px;">${isAr ? 'نسيت كلمة المرور؟' : 'Forgot password?'}</button>`}
            <button id="fr-offline" class="btn btn-ghost" style="min-height:40px;font-size:12px;">${isAr ? 'العب بدون حساب (أوفلاين)' : 'Play offline without account'}</button>
          </div>
          ${statusMsg ? `<div id="fr-msg" style="margin-top:10px;font-size:12px;color:${statusColor};line-height:1.4;">${escHtml(statusMsg)}</div>` : ''}
        </div>
      `;

      document.getElementById('fr-tab-up').onclick = () => { authMode = 'signup'; statusMsg = ''; render(); };
      document.getElementById('fr-tab-in').onclick = () => { authMode = 'signin'; statusMsg = ''; render(); };
      const fg = document.getElementById('fr-forgot');
      if (fg) fg.onclick = () => { authMode = 'reset'; statusMsg = ''; render(); };
      const bi = document.getElementById('fr-back-in');
      if (bi) bi.onclick = () => { authMode = 'signin'; statusMsg = ''; render(); };

      document.getElementById('fr-offline').onclick = () => {
        audio.playClick(0.95);
        updateSave((s) => {
          s.offlineGuest = true;
          if (!s.username) s.username = 'Player';
        });
        step = 'tutorial';
        render();
      };

      document.getElementById('fr-submit').onclick = async () => {
        if (!bk || busy) return;
        const username = document.getElementById('fr-user').value.trim();
        const passEl = document.getElementById('fr-pass');
        const password = passEl ? passEl.value : '';
        if (passEl) passEl.value = '';
        busy = true;
        statusColor = '#94a3b8';
        statusMsg = isAr ? 'جاري الاتصال...' : 'Connecting...';
        render();

        if (authMode === 'reset') {
          const res = await bk.resetPassword({ username });
          busy = false;
          statusColor = res.ok ? '#4ade80' : '#f87171';
          statusMsg = res.ok
            ? (isAr ? `تم إرسال رابط إعادة التعيين إلى ${res.sentToHint}.` : `Password reset email sent to ${res.sentToHint}.`)
            : formatAuthError(res.error, lang);
          render();
          return;
        }

        if (authMode === 'signup') {
          const curSave = loadSave();
          const res = await bk.signUp({ username, password, profile: curSave });
          busy = false;
          if (res.ok) {
            updateSave((s) => {
              s.username = res.user.username;
              s.createdAt = res.createdAt;
              s.updatedAt = res.updatedAt;
              s.offlineGuest = false;
            }, { skipSync: true, keepTimestamp: true });
            statusMsg = '';
            step = 'tutorial';
            render();
            return;
          }
          statusColor = '#f87171';
          statusMsg = formatAuthError(res.error, lang);
          render();
          return;
        }

        // signin
        const curSave = loadSave();
        const res = await bk.signIn({ username, password, localProfile: curSave });
        busy = false;
        if (res.ok) {
          if (res.profileToApply) {
            applyCloudProfileToSave(res.profileToApply);
          } else {
            updateSave((s) => {
              s.username = res.user.username;
              s.createdAt = res.user.createdAt;
              s.offlineGuest = false;
            }, { skipSync: true, keepTimestamp: true });
          }
          finishOnboarding();
          return;
        }
        statusColor = '#f87171';
        statusMsg = formatAuthError(res.error, lang);
        render();
      };
      return;
    }

    if (step === 'tutorial') {
      const titles = [t('tut_1_t', lang), t('tut_2_t', lang), t('tut_3_t', lang)];
      const descs = [t('tut_1_d', lang), t('tut_2_d', lang), t('tut_3_d', lang)];
      const isLast = tutPage === 2;
      screen.innerHTML = `
        <div class="card-panel">
          <div class="row-between">
            <span class="brand-tag">${tutPage + 1} / 3</span>
            <button id="tut-skip" class="btn btn-ghost">${t('tut_skip', lang)}</button>
          </div>
          <h2 style="margin-top:10px">${titles[tutPage]}</h2>
          <p style="color:var(--muted);line-height:1.5">${descs[tutPage]}</p>
          <div class="row-between" style="margin-top:18px">
            <div style="display:flex;gap:6px">
              ${[0, 1, 2].map((i) => `<span style="width:10px;height:10px;border-radius:50%;background:${i === tutPage ? 'var(--accent)' : 'var(--panel-border)'}"></span>`).join('')}
            </div>
            <button id="tut-next" class="btn btn-primary">${isLast ? t('tut_done', lang) : t('tut_next', lang)}</button>
          </div>
        </div>
      `;
      document.getElementById('tut-skip').onclick = () => {
        audio.playClick(0.95);
        finishOnboarding();
      };
      document.getElementById('tut-next').onclick = () => {
        audio.playClick(1.1);
        if (isLast) {
          finishOnboarding();
        } else {
          tutPage++;
          render();
        }
      };
    }
  };

  render();
}

// ===== src/ui/menuPreview.js =====
// Shared 3D preview renderer for Main Menu, Character Creator, and Weapons Armory.

class MenuPreview {
  constructor(container, save, mode = 'character') {
    this.container = container;
    this.save = save;
    this.mode = mode; // 'character' | 'weapon'
    this.weaponId = save.equippedPrimary || 'arenful';
    this.rafId = 0;
    this.lastFrame = 0;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.group = null;
    this.disposed = false;
  }

  async start() {
    this.stop();
    this.disposed = false;
    try {
      const THREE = await import('./vendor/three.module.min.js');
      if (this.disposed) return;
      this.THREE = THREE;
      this.initThree(THREE);
    } catch (_) {
      if (!this.disposed) this.initFallback2D();
    }
  }

  initThree(THREE) {
    const w = Math.max(220, this.container.clientWidth);
    const h = Math.max(160, this.container.clientHeight);
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(w, h, false);
    this.container.innerHTML = '';
    this.container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 30);
    if (this.mode === 'weapon') {
      camera.position.set(0.45, 0.22, 0.95);
      camera.lookAt(0, 0, 0.12);
    } else {
      camera.position.set(0, 1.15, 3.0);
      camera.lookAt(0, 0.95, 0);
    }

    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.2));
    const dir = new THREE.DirectionalLight(0xfff4d6, 0.9);
    dir.position.set(2, 4, 3);
    scene.add(dir);

    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.rebuildModel();

    this.onResize = () => {
      if (!this.renderer || !this.container) return;
      const nw = Math.max(200, this.container.clientWidth);
      const nh = Math.max(150, this.container.clientHeight);
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh, false);
    };
    window.addEventListener('resize', this.onResize);

    const frameMs = 1000 / (this.save.settings.fpsTarget || 30);
    const tick = (now) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);
      if (now - this.lastFrame < frameMs) return;
      this.lastFrame = now;
      if (this.group) this.group.rotation.y += 0.016;
      renderer.render(scene, camera);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  rebuildModel(nextSave = this.save, weaponId = this.weaponId) {
    this.save = nextSave;
    this.weaponId = weaponId;
    if (!this.THREE || !this.scene) return;
    if (this.group) this.scene.remove(this.group);

    const effQuality = (this.save && this.save.settings)
      ? (getEffectiveGfxConfig(this.save.settings).weaponModelQuality || 'high')
      : 'high';
    if (this.mode === 'weapon') {
      const wDef = WEAPONS[weaponId] || WEAPONS.arenful;
      this.group = buildWeaponMesh(this.THREE, wDef, getWeaponConfig(this.save, wDef.id), effQuality);
    } else {
      const wid = WEAPONS[this.save.equippedPrimary] ? this.save.equippedPrimary : 'arenful';
      this.group = buildCharacterModel(this.THREE, this.save.character, {
        team: 'sun',
        weaponId: wid,
        weaponConfig: getWeaponConfig(this.save, wid),
        quality: effQuality
      });
    }
    this.scene.add(this.group);
  }

  initFallback2D() {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 240;
    this.container.innerHTML = '';
    this.container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(176, 80, 48, 80);
  }

  stop() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    if (this.onResize) window.removeEventListener('resize', this.onResize);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}

// ===== src/ui/characterScreen.js =====
// Character Creator screen: realistic low-poly body, skin, faces, 8 hair styles, 6 outfits, cap, helmet, glasses, mask, shoes, backpack, auras, Random look.

function showCharacterScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  let preview = null;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const render = () => {
    const s = loadSave();
    const ch = s.character;
    screen.classList.remove('hidden');

    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="ch-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('char_title', lang)}</h2>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:12px;color:#4ade80">${t('save_auto', lang)}</span>
          <button id="ch-random" class="btn btn-primary">${t('char_random', lang)}</button>
        </div>
      </header>
      <div class="sub-body">
        <div class="sub-scroll">
          <div class="setting-row">
            <span>Body</span>
            <div style="display:flex;gap:6px;">
              ${CHARACTER_OPTIONS.bodies.map((b) => `<button data-ch="body" data-val="${b}" class="btn ${ch.body === b ? 'btn-primary' : ''}">${b.toUpperCase()}</button>`).join('')}
            </div>
          </div>

          <div class="setting-row">
            <span>Skin Tone</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${CHARACTER_OPTIONS.skinTones.map((c) => `<button data-ch="skinTone" data-val="${c}" class="btn" style="min-width:48px;background:${c};border-color:${ch.skinTone === c ? '#fff' : 'transparent'}"></button>`).join('')}
            </div>
          </div>

          <div class="setting-row">
            <span>Face</span>
            <div style="display:flex;gap:6px;">
              ${CHARACTER_OPTIONS.faces.map((f) => `<button data-ch="face" data-val="${f}" class="btn ${ch.face === f ? 'btn-primary' : ''}">${f + 1}</button>`).join('')}
            </div>
          </div>

          <div class="setting-row">
            <span>Hair Style</span>
            <select id="ch-hair" class="select-field" style="width:auto;min-width:140px;">
              ${CHARACTER_OPTIONS.hairStyles.map((h) => `<option value="${h}" ${ch.hairStyle === h ? 'selected' : ''}>Style ${h + 1}</option>`).join('')}
            </select>
          </div>

          <div class="setting-row">
            <span>Hair Color</span>
            <input id="ch-hair-col" type="color" value="${ch.hairColor}" style="min-width:48px;min-height:48px;">
          </div>

          <div class="setting-row">
            <span>Outfit</span>
            <select id="ch-outfit" class="select-field" style="width:auto;min-width:150px;">
              ${CHARACTER_OPTIONS.outfits.map((o) => `<option value="${o}" ${ch.outfit === o ? 'selected' : ''}>${o.replace('_', ' ')}</option>`).join('')}
            </select>
          </div>

          <div class="setting-row">
            <span>Outfit Color</span>
            <input id="ch-out-col" type="color" value="${ch.outfitColor}" style="min-width:48px;min-height:48px;">
          </div>

          <div class="setting-row">
            <span>Shoes</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${CHARACTER_OPTIONS.shoes.map((c) => `<button data-ch="shoes" data-val="${c}" class="btn" style="min-width:48px;background:${c};border-color:${ch.shoes === c ? '#facc15' : 'rgba(255,255,255,0.2)'}"></button>`).join('')}
            </div>
          </div>

          <div class="setting-row">
            <span>Cap / Helmet</span>
            <div style="display:flex;gap:6px;">
              <select id="ch-cap" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.caps.map((o) => `<option value="${o}" ${ch.cap === o ? 'selected' : ''}>${o.replace('_', ' ')}</option>`).join('')}
              </select>
              <select id="ch-helmet" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.helmets.map((o) => `<option value="${o}" ${ch.helmet === o ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="setting-row">
            <span>Glasses / Mask</span>
            <div style="display:flex;gap:6px;">
              <select id="ch-glasses" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.glasses.map((o) => `<option value="${o}" ${ch.glasses === o ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
              <select id="ch-mask" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.mask.map((o) => `<option value="${o}" ${ch.mask === o ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="setting-row">
            <span>Backpack / Aura</span>
            <div style="display:flex;gap:6px;">
              <select id="ch-bp" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.backpack.map((o) => `<option value="${o}" ${ch.backpack === o ? 'selected' : ''}>${o.replace('_', ' ')}</option>`).join('')}
              </select>
              <select id="ch-aura" class="select-field" style="width:auto;">
                ${CHARACTER_OPTIONS.auras.map((o) => `<option value="${o}" ${ch.aura === o ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        <div class="sub-preview"><div id="ch-preview-host" style="width:100%;height:100%"></div></div>
      </div>
    `;

    if (preview) preview.stop();
    preview = new MenuPreview(document.getElementById('ch-preview-host'), s, 'character');
    preview.start();

    document.getElementById('ch-back').onclick = () => {
      audio.playClick(0.95);
      if (preview) preview.stop();
      screen.classList.add('hidden');
      onBack();
    };

    document.getElementById('ch-random').onclick = () => {
      audio.playClick(1.15);
      updateSave((sv) => {
        sv.character = {
          body: pick(CHARACTER_OPTIONS.bodies),
          skinTone: pick(CHARACTER_OPTIONS.skinTones),
          face: pick(CHARACTER_OPTIONS.faces),
          hairStyle: pick(CHARACTER_OPTIONS.hairStyles),
          hairColor: pick(CHARACTER_OPTIONS.hairColors),
          outfit: pick(CHARACTER_OPTIONS.outfits),
          outfitColor: pick(CHARACTER_OPTIONS.outfitColors),
          cap: pick(CHARACTER_OPTIONS.caps),
          helmet: pick(CHARACTER_OPTIONS.helmets),
          glasses: pick(CHARACTER_OPTIONS.glasses),
          mask: pick(CHARACTER_OPTIONS.mask),
          shoes: pick(CHARACTER_OPTIONS.shoes),
          backpack: pick(CHARACTER_OPTIONS.backpack),
          aura: pick(CHARACTER_OPTIONS.auras)
        };
      });
      render();
    };

    screen.querySelectorAll('[data-ch]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-ch');
        const raw = btn.getAttribute('data-val');
        const val = key === 'face' ? Number(raw) : raw;
        updateSave((sv) => { sv.character[key] = val; });
        audio.playClick(1.05);
        render();
      };
    });

    const bindSel = (id, key, isNum = false) => {
      document.getElementById(id).onchange = (e) => {
        const val = isNum ? Number(e.target.value) : e.target.value;
        updateSave((sv) => { sv.character[key] = val; });
        preview.rebuildModel(loadSave());
      };
    };
    bindSel('ch-hair', 'hairStyle', true);
    bindSel('ch-hair-col', 'hairColor');
    bindSel('ch-outfit', 'outfit');
    bindSel('ch-out-col', 'outfitColor');
    bindSel('ch-cap', 'cap');
    bindSel('ch-helmet', 'helmet');
    bindSel('ch-glasses', 'glasses');
    bindSel('ch-mask', 'mask');
    bindSel('ch-bp', 'backpack');
    bindSel('ch-aura', 'aura');
  };

  render();
}

// ===== src/ui/weaponsScreen.js =====
// Weapons Armory screen: weapon selector, 3D rotating preview, Skin/Accessory/Settings tabs, and Inspect spin.

function showWeaponsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  const list = Object.values(WEAPONS);
  let selectedId = WEAPONS[save.equippedPrimary] ? save.equippedPrimary : 'arenful';
  let activeTab = 'skin';
  let preview = null;

  const setCfg = (mutator) => {
    updateSave((sv) => {
      if (!sv.weaponConfigs[selectedId]) sv.weaponConfigs[selectedId] = getWeaponConfig(sv, selectedId);
      mutator(sv.weaponConfigs[selectedId]);
    });
    if (preview) preview.rebuildModel(loadSave(), selectedId);
  };

  const render = () => {
    const s = loadSave();
    const w = WEAPONS[selectedId] || WEAPONS.arenful;
    const cfg = getWeaponConfig(s, w.id);
    screen.classList.remove('hidden');

    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="wp-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('weapons_title', lang)}</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button id="wp-equip" class="btn btn-primary">${s.equippedPrimary === w.id || s.equippedSidearm === w.id ? 'EQUIPPED' : 'EQUIP'}</button>
          <button id="wp-inspect" class="btn">${t('inspect_btn', lang)}</button>
        </div>
      </header>
      <div class="sub-body">
        <div class="sub-scroll">
          <select id="wp-select" class="select-field">
            ${list.map((item) => `<option value="${item.id}" ${item.id === selectedId ? 'selected' : ''}>${item.name} (${item.category.toUpperCase()} • H:${item.damage.head} B:${item.damage.body})</option>`).join('')}
          </select>

          <div class="tab-row">
            <button data-tab="skin" class="btn ${activeTab === 'skin' ? 'btn-primary' : ''}">${t('tab_skin', lang)}</button>
            <button data-tab="acc" class="btn ${activeTab === 'acc' ? 'btn-primary' : ''}">${t('tab_acc', lang)}</button>
            <button data-tab="wset" class="btn ${activeTab === 'wset' ? 'btn-primary' : ''}">${t('tab_wset', lang)}</button>
          </div>

          <div id="wp-tab-body"></div>
        </div>
        <div class="sub-preview"><div id="wp-preview-host" style="width:100%;height:100%"></div></div>
      </div>
    `;

    const tabHost = document.getElementById('wp-tab-body');
    if (activeTab === 'skin') {
      const isMelee = w.fireMode === 'melee';
      const equipTxt = w.equipTime ? `${w.equipTime}s` : '0.2s';
      const zoomTxt = (w.scopeZooms && w.scopeZooms.length > 1) ? w.scopeZooms.slice(1).map((z) => `x${z}`).join(' / ') : '—';
      tabHost.innerHTML = `
        <div class="panel" style="margin-bottom:8px;">
          <div style="font-weight:800;color:#f8fafc;margin-bottom:4px;">${w.id === 'arenful' ? 'Matte Black + Orange Trim' : 'Matte Black'}</div>
          <div style="font-size:12px;color:var(--muted);">${t('skin_default_only', lang)}</div>
        </div>
        <div class="grid-2" style="font-size:12px;">
          <div class="setting-row"><span>Price</span><strong>${w.price === 0 ? 'FREE' : '$' + w.price}</strong></div>
          <div class="setting-row"><span>Fire Mode</span><strong>${w.fireMode.toUpperCase()}</strong></div>
          <div class="setting-row"><span>Damage (H/B/L)</span><strong>${w.damage.head} / ${w.damage.body} / ${w.damage.leg}</strong></div>
          ${isMelee
            ? `<div class="setting-row"><span>Slash / Heavy</span><strong>${w.fireInterval}s / ${w.heavyInterval || 0.95}s</strong></div>`
            : `<div class="setting-row"><span>Ammo</span><strong>${w.magSize} / ${w.reserve}</strong></div>
               <div class="setting-row"><span>Fire / Reload</span><strong>${w.fireInterval}s / ${w.reloadTime}s</strong></div>`}
          <div class="setting-row"><span>Equip / Scope</span><strong>${equipTxt} / ${zoomTxt}</strong></div>
        </div>
      `;
    } else if (activeTab === 'acc') {
      tabHost.innerHTML = `
        ${Object.keys(ACCESSORY_OPTIONS).map((k) => `
          <div class="setting-row">
            <span>${k.toUpperCase()}</span>
            <select data-acc="${k}" class="select-field" style="width:auto;min-width:140px;">
              ${ACCESSORY_OPTIONS[k].map((v) => `<option value="${v}" ${cfg[k] === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
        `).join('')}
        <div class="setting-row"><span>Tracer / Muzzle Color</span><div style="display:flex;gap:6px;"><input id="acc-tr" type="color" value="${cfg.tracerColor}"><input id="acc-mz" type="color" value="${cfg.muzzleColor}"></div></div>
        <div class="setting-row"><span>Kill Counter</span><input id="acc-kc" type="checkbox" ${cfg.killCounter ? 'checked' : ''} style="min-width:24px;min-height:24px;"></div>
      `;
      tabHost.querySelectorAll('[data-acc]').forEach((sel) => {
        sel.onchange = (e) => setCfg((c) => { c[sel.getAttribute('data-acc')] = e.target.value; });
      });
      document.getElementById('acc-tr').onchange = (e) => setCfg((c) => { c.tracerColor = e.target.value; });
      document.getElementById('acc-mz').onchange = (e) => setCfg((c) => { c.muzzleColor = e.target.value; });
      document.getElementById('acc-kc').onchange = (e) => setCfg((c) => { c.killCounter = e.target.checked; });
    } else {
      tabHost.innerHTML = `
        <div class="setting-row"><span>Sens Multiplier (${cfg.sensMult}x)</span><input id="ws-sens" type="range" min="0.4" max="2.0" step="0.05" value="${cfg.sensMult}"></div>
        <div class="setting-row"><span>Scope Sens (${cfg.scopeSensMult}x)</span><input id="ws-sc" type="range" min="0.3" max="2.0" step="0.05" value="${cfg.scopeSensMult}"></div>
        <div class="setting-row"><span>View-Model Position</span>
          <select id="ws-vm" class="select-field" style="width:auto;">
            ${['left', 'center', 'right'].map((p) => `<option value="${p}" ${cfg.viewModelPos === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
      `;
      document.getElementById('ws-sens').oninput = (e) => setCfg((c) => { c.sensMult = Number(e.target.value); });
      document.getElementById('ws-sc').oninput = (e) => setCfg((c) => { c.scopeSensMult = Number(e.target.value); });
      document.getElementById('ws-vm').onchange = (e) => setCfg((c) => { c.viewModelPos = e.target.value; });
    }

    if (preview) preview.stop();
    preview = new MenuPreview(document.getElementById('wp-preview-host'), s, 'weapon');
    preview.weaponId = selectedId;
    preview.start();

    document.getElementById('wp-back').onclick = () => {
      audio.playClick(0.95);
      if (preview) preview.stop();
      screen.classList.add('hidden');
      onBack();
    };
    document.getElementById('wp-select').onchange = (e) => { selectedId = e.target.value; render(); };
    document.getElementById('wp-equip').onclick = () => {
      updateSave((sv) => {
        if (w.slot === 1) sv.equippedPrimary = w.id;
        else if (w.slot === 2) sv.equippedSidearm = w.id;
      });
      audio.playClick(1.2);
      render();
    };
    document.getElementById('wp-inspect').onclick = () => {
      audio.playClick(1.1);
      if (preview && preview.group) preview.group.rotation.y += 1.6;
    };
    screen.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => { activeTab = b.getAttribute('data-tab'); audio.playClick(1.0); render(); };
    });
  };

  render();
}

// ===== src/ui/statsScreen.js =====
// Career Stats & Ranks screen showing Arena & Sniper badges, placement progress, and all 9 original tiers.

function showStatsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  const st = save.stats;
  const arenaRank = getRankInfo(save.ranks.arena);
  const sniperRank = getRankInfo(save.ranks.sniper);
  const assists = st.assists || 0;
  const kd = st.deaths === 0 ? st.kills : (st.kills / st.deaths).toFixed(2);
  const hs = st.kills === 0 ? 0 : Math.round((st.headshots / st.kills) * 100);
  const winRate = st.matches === 0 ? 0 : Math.round((st.wins / st.matches) * 100);

  screen.classList.remove('hidden');
  screen.innerHTML = `
    <header class="sub-topbar">
      <div style="display:flex;align-items:center;gap:10px;">
        <button id="st-back" class="btn">${t('back', lang)}</button>
        <h2 style="margin:0">${t('menu_stats', lang)}</h2>
      </div>
      <span style="font-size:12px;color:var(--muted)">${escHtml(save.username || 'Player')}</span>
    </header>
    <div class="sub-body">
      <div class="sub-scroll">
        <div class="grid-2">
          <div class="ruleset-card" style="min-height:auto;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${renderRankBadgeSvg(arenaRank, 40)}
              <div>
                <div style="font-size:11px;color:var(--muted)">${t('mode_arena', lang)}</div>
                <strong>${t(arenaRank.tier.nameKey, lang)} ${arenaRank.division}</strong>
              </div>
            </div>
            <div class="stat-mini-bar" style="margin-top:8px;"><div style="width:${Math.round(arenaRank.progress * 100)}%"></div></div>
          </div>
          <div class="ruleset-card" style="min-height:auto;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${renderRankBadgeSvg(sniperRank, 40)}
              <div>
                <div style="font-size:11px;color:var(--muted)">${t('mode_sniper', lang)}</div>
                <strong>${t(sniperRank.tier.nameKey, lang)} ${sniperRank.division}</strong>
              </div>
            </div>
            <div class="stat-mini-bar" style="margin-top:8px;"><div style="width:${Math.round(sniperRank.progress * 100)}%"></div></div>
          </div>
        </div>
        <div class="setting-row"><span>Matches / Wins / Win rate</span><strong>${st.matches} / ${st.wins} (${winRate}%)</strong></div>
        <div class="setting-row"><span>Kills / Deaths / Assists / K/D</span><strong>${st.kills} / ${st.deaths} / ${assists} (${kd})</strong></div>
        <div class="setting-row"><span>Headshot %</span><strong>${hs}%</strong></div>
        <div class="setting-row"><span>Total Damage</span><strong>${st.damage}</strong></div>
        <div class="setting-row"><span>Best Streak</span><strong>${st.bestStreak}</strong></div>
      </div>
      <div class="sub-scroll">
        <strong style="font-size:14px">Rank Tiers</strong>
        ${RANK_TIERS.map((r) => `
          <div class="setting-row">
            <span style="display:inline-flex;align-items:center;gap:8px;">
              <span style="width:12px;height:12px;border-radius:4px;background:${r.color};display:inline-block;"></span>
              ${t(r.nameKey, lang)}
            </span>
            <span style="color:var(--muted)">${r.divisions === 1 ? 'Apex' : 'I • II • III'}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('st-back').onclick = () => {
    audio.playClick(0.95);
    screen.classList.add('hidden');
    onBack();
  };
}

// ===== src/ui/settingsScreen.js =====
// Complete Settings Screen: controls, sensitivities, crosshair, layout editor, display, perf, audio, kill marker, backup, language.

function showSettingsScreen(onBack, onReplayTutorial, initialTab = 'controls') {
  const screen = document.getElementById('screen-sub');
  const modal = document.getElementById('modal-layer');
  let activeTab = initialTab || 'controls';
  let accountMsg = '';
  let accountMsgColor = '#fbbf24';
  // Crosshair editor state (preserved across rerenders inside Settings)
  let chSubTab = 'primary'; // 'primary' | 'scoped'
  let chPreviewBg = '#1e293b';
  let chPreviewScope = false;
  let chTestMove = false;
  let chTestFire = false;
  let chRenaming = false;
  let chConfirmDelete = false;
  let chCodeMsg = '';
  let chCodeMsgColor = '#4ade80';
  let chImportDraft = '';
  let chSyncMsg = '';
  let chSyncMsgColor = '#4ade80';

  const setVal = (mutator, rerender = false) => {
    updateSave(mutator);
    audio.setVolumes(loadSave().settings);
    if (rerender) render();
  };

  const render = () => {
    const s = loadSave();
    const st = s.settings;
    const lang = s.language;
    screen.classList.remove('hidden');

    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="set-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('settings_title', lang)}</h2>
        </div>
        <span style="font-size:12px;color:#4ade80">${t('save_auto', lang)}</span>
      </header>
      <div class="sub-body" style="grid-template-columns:1fr;">
        <div class="sub-scroll">
          <div class="tab-row">
            <button data-stab="controls" class="btn ${activeTab === 'controls' ? 'btn-primary' : ''}">Controls</button>
            <button data-stab="crosshair" class="btn ${activeTab === 'crosshair' ? 'btn-primary' : ''}">Crosshair</button>
            <button data-stab="display" class="btn ${activeTab === 'display' ? 'btn-primary' : ''}">Display & Perf</button>
            <button data-stab="audio" class="btn ${activeTab === 'audio' ? 'btn-primary' : ''}">Audio</button>
            <button data-stab="account" class="btn ${activeTab === 'account' ? 'btn-primary' : ''}">Account</button>
          </div>
          <div id="set-body"></div>
        </div>
      </div>
    `;

    const body = document.getElementById('set-body');

    if (activeTab === 'controls') {
      body.innerHTML = `
        <div class="setting-row"><span>Hip Sens (${st.sensHip})</span><input id="s-hip" type="range" min="0.3" max="2.5" step="0.05" value="${st.sensHip}"></div>
        <div class="setting-row"><span>Scope 1 Sens (${st.sensScope1})</span><input id="s-sc1" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope1}"></div>
        <div class="setting-row"><span>Scope 2 Sens (${st.sensScope2})</span><input id="s-sc2" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope2}"></div>
        <div class="setting-row"><span>ADS Sens (${st.sensAds})</span><input id="s-ads" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensAds}"></div>
        <div class="setting-row"><span>Gyroscope Sens (${st.sensGyro})</span><input id="s-gyr" type="range" min="0.2" max="2.5" step="0.05" value="${st.sensGyro}"></div>
        <div class="setting-row"><span>${t('settings_hud', lang)} (${st.hudScale}%)</span><input id="s-hud" type="range" min="70" max="150" value="${st.hudScale}"></div>
        <div class="setting-row"><span>Gyroscope Aim</span><input id="s-gyro-on" type="checkbox" ${st.gyroEnabled ? 'checked' : ''}></div>
        <div class="setting-row"><span>Invert Y</span><input id="s-invy" type="checkbox" ${st.invertY ? 'checked' : ''}></div>
        <div class="setting-row"><span>Double FIRE Button (Left + Right)</span><input id="s-dfire" type="checkbox" ${st.doubleFire ? 'checked' : ''}></div>
        <div class="setting-row"><span>Floating Joystick</span><input id="s-fjoy" type="checkbox" ${st.floatingJoystick ? 'checked' : ''}></div>
        <div class="setting-row"><span>Left-Handed HUD</span><input id="s-lh" type="checkbox" ${st.leftHanded ? 'checked' : ''}></div>
        <div style="margin-top:10px;"><button id="s-layout" class="btn btn-primary">${t('settings_layout', lang)}</button></div>
      `;
      document.getElementById('s-hip').oninput = (e) => setVal((sv) => { sv.settings.sensHip = Number(e.target.value); });
      document.getElementById('s-sc1').oninput = (e) => setVal((sv) => { sv.settings.sensScope1 = Number(e.target.value); });
      document.getElementById('s-sc2').oninput = (e) => setVal((sv) => { sv.settings.sensScope2 = Number(e.target.value); });
      document.getElementById('s-ads').oninput = (e) => setVal((sv) => { sv.settings.sensAds = Number(e.target.value); });
      document.getElementById('s-gyr').oninput = (e) => setVal((sv) => { sv.settings.sensGyro = Number(e.target.value); });
      document.getElementById('s-hud').oninput = (e) => {
        const v = Number(e.target.value);
        setVal((sv) => { sv.settings.hudScale = v; });
        applyHudScale(v);
      };
      document.getElementById('s-gyro-on').onchange = async (e) => {
        if (e.target.checked && typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
          try { await DeviceMotionEvent.requestPermission(); } catch (_) {}
        }
        setVal((sv) => { sv.settings.gyroEnabled = e.target.checked; });
      };
      document.getElementById('s-invy').onchange = (e) => setVal((sv) => { sv.settings.invertY = e.target.checked; });
      document.getElementById('s-dfire').onchange = (e) => setVal((sv) => { sv.settings.doubleFire = e.target.checked; });
      document.getElementById('s-fjoy').onchange = (e) => setVal((sv) => { sv.settings.floatingJoystick = e.target.checked; });
      document.getElementById('s-lh').onchange = (e) => setVal((sv) => { sv.settings.leftHanded = e.target.checked; });
      document.getElementById('s-layout').onclick = () => openLayoutEditor(render);
    } else if (activeTab === 'crosshair') {
      const ch = normalizeCrosshair(st.crosshair);
      const km = st.killMarker;
      const profiles = Array.isArray(st.crosshairProfiles) && st.crosshairProfiles.length
        ? st.crosshairProfiles
        : [{ id: 'default', name: 'Default', data: cloneCrosshair(ch) }];
      const activeProf = profiles.find((p) => p.id === st.activeCrosshairId) || profiles[0];
      const bk = window.ArenaBackend;
      const sess = bk && typeof bk.getSession === 'function' ? bk.getSession() : null;
      const exportStr = exportValorantCode(ch);
      const bgSwatches = [
        { hex: '#121826', label: 'Dark' },
        { hex: '#475569', label: 'Gray' },
        { hex: '#7dd3fc', label: 'Sky' },
        { hex: '#d6be96', label: 'Sand' },
        { hex: '#e2e8f0', label: 'Light' }
      ];

      const renderSwatches = (prefix, selectedPreset, selectedHex) => `
        <div class="ch-swatch-row">
          ${VALORANT_CROSSHAIR_COLORS.map((c) => `
            <button type="button" class="ch-swatch ${selectedPreset === c.id ? 'active' : ''}" data-${prefix}-preset="${c.id}" title="${c.name}" style="background:${c.hex};"></button>
          `).join('')}
          <label class="ch-custom-col" title="Custom color">
            <input id="${prefix}-custom-col" type="color" value="${chNormHex(selectedHex, '#00ff00')}">
            <span>${selectedPreset === 8 ? chNormHex(selectedHex, '#00ff00').toUpperCase() : 'Custom'}</span>
          </label>
        </div>
      `;

      const primaryHtml = `
        <div class="ch-section">
          <div class="ch-section-title">Color</div>
          ${renderSwatches('chp', ch.colorPreset, ch.color)}
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Outlines</div>
          <div class="setting-row"><span>Show Outlines</span><input id="ch-out-en" type="checkbox" ${ch.outlines.enabled ? 'checked' : ''}></div>
          <div class="setting-row"><span>Opacity (<strong id="ch-out-op-v">${ch.outlines.opacity.toFixed(2)}</strong>)</span><input id="ch-out-op" type="range" min="0" max="1" step="0.05" value="${ch.outlines.opacity}"></div>
          <div class="setting-row"><span>Thickness (<strong id="ch-out-th-v">${ch.outlines.thickness}</strong>)</span><input id="ch-out-th" type="range" min="1" max="6" step="1" value="${ch.outlines.thickness}"></div>
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Center Dot</div>
          <div class="setting-row"><span>Show Center Dot</span><input id="ch-dot-en" type="checkbox" ${ch.centerDot.enabled ? 'checked' : ''}></div>
          <div class="setting-row"><span>Opacity (<strong id="ch-dot-op-v">${ch.centerDot.opacity.toFixed(2)}</strong>)</span><input id="ch-dot-op" type="range" min="0" max="1" step="0.05" value="${ch.centerDot.opacity}"></div>
          <div class="setting-row"><span>Thickness (<strong id="ch-dot-th-v">${ch.centerDot.thickness}</strong>)</span><input id="ch-dot-th" type="range" min="1" max="6" step="1" value="${ch.centerDot.thickness}"></div>
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Inner Lines</div>
          <div class="setting-row"><span>Show Inner Lines</span><input id="ch-in-en" type="checkbox" ${ch.inner.enabled ? 'checked' : ''}></div>
          <div class="setting-row"><span>Opacity (<strong id="ch-in-op-v">${ch.inner.opacity.toFixed(2)}</strong>)</span><input id="ch-in-op" type="range" min="0" max="1" step="0.05" value="${ch.inner.opacity}"></div>
          <div class="setting-row"><span>Length (<strong id="ch-in-len-v">${ch.inner.length}</strong>)</span><input id="ch-in-len" type="range" min="0" max="20" step="1" value="${ch.inner.length}"></div>
          <div class="setting-row"><span>Thickness (<strong id="ch-in-th-v">${ch.inner.thickness}</strong>)</span><input id="ch-in-th" type="range" min="0" max="10" step="1" value="${ch.inner.thickness}"></div>
          <div class="setting-row"><span>Offset (<strong id="ch-in-off-v">${ch.inner.offset}</strong>)</span><input id="ch-in-off" type="range" min="0" max="20" step="1" value="${ch.inner.offset}"></div>
          <div class="setting-row"><span>Movement Error / Firing Error</span>
            <div style="display:flex;gap:12px;font-size:12px;">
              <label><input id="ch-in-me" type="checkbox" ${ch.inner.moveError ? 'checked' : ''}> Move</label>
              <label><input id="ch-in-fe" type="checkbox" ${ch.inner.fireError ? 'checked' : ''}> Fire</label>
            </div>
          </div>
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Outer Lines</div>
          <div class="setting-row"><span>Show Outer Lines</span><input id="ch-ou-en" type="checkbox" ${ch.outer.enabled ? 'checked' : ''}></div>
          <div class="setting-row"><span>Opacity (<strong id="ch-ou-op-v">${ch.outer.opacity.toFixed(2)}</strong>)</span><input id="ch-ou-op" type="range" min="0" max="1" step="0.05" value="${ch.outer.opacity}"></div>
          <div class="setting-row"><span>Length (<strong id="ch-ou-len-v">${ch.outer.length}</strong>)</span><input id="ch-ou-len" type="range" min="0" max="10" step="1" value="${ch.outer.length}"></div>
          <div class="setting-row"><span>Thickness (<strong id="ch-ou-th-v">${ch.outer.thickness}</strong>)</span><input id="ch-ou-th" type="range" min="0" max="10" step="1" value="${ch.outer.thickness}"></div>
          <div class="setting-row"><span>Offset (<strong id="ch-ou-off-v">${ch.outer.offset}</strong>)</span><input id="ch-ou-off" type="range" min="0" max="40" step="1" value="${ch.outer.offset}"></div>
          <div class="setting-row"><span>Movement Error / Firing Error</span>
            <div style="display:flex;gap:12px;font-size:12px;">
              <label><input id="ch-ou-me" type="checkbox" ${ch.outer.moveError ? 'checked' : ''}> Move</label>
              <label><input id="ch-ou-fe" type="checkbox" ${ch.outer.fireError ? 'checked' : ''}> Fire</label>
            </div>
          </div>
        </div>
      `;

      const sc = ch.scoped;
      const scopedHtml = `
        <div class="ch-section">
          <div class="ch-section-title">Scoped Mode</div>
          <div class="setting-row"><span>When scoped in sniper</span>
            <select id="chs-mode" class="select-field" style="width:auto;">
              <option value="custom" ${sc.mode === 'custom' ? 'selected' : ''}>Custom Scoped Crosshair</option>
              <option value="same" ${sc.mode === 'same' ? 'selected' : ''}>Same as Primary</option>
              <option value="off" ${sc.mode === 'off' ? 'selected' : ''}>Hidden (Scope Lines Only)</option>
            </select>
          </div>
          ${sc.mode === 'off' ? `<div style="font-size:12px;color:var(--muted);padding-top:4px;">Only the circular sniper lens and ultra-thin black crosshairs will show.</div>` : ''}
          ${sc.mode === 'same' ? `<div style="font-size:12px;color:var(--muted);padding-top:4px;">Your Primary crosshair will render centered inside the sniper scope.</div>` : ''}
        </div>
        ${sc.mode === 'custom' ? `
          <div class="ch-section">
            <div class="ch-section-title">Scoped Color</div>
            ${renderSwatches('chs', sc.colorPreset, sc.color)}
          </div>
          <div class="ch-section">
            <div class="ch-section-title">Scoped Outlines</div>
            <div class="setting-row"><span>Show Outlines</span><input id="chs-out-en" type="checkbox" ${sc.outlines.enabled ? 'checked' : ''}></div>
            <div class="setting-row"><span>Opacity (<strong id="chs-out-op-v">${sc.outlines.opacity.toFixed(2)}</strong>)</span><input id="chs-out-op" type="range" min="0" max="1" step="0.05" value="${sc.outlines.opacity}"></div>
            <div class="setting-row"><span>Thickness (<strong id="chs-out-th-v">${sc.outlines.thickness}</strong>)</span><input id="chs-out-th" type="range" min="1" max="6" step="1" value="${sc.outlines.thickness}"></div>
          </div>
          <div class="ch-section">
            <div class="ch-section-title">Scoped Center Dot</div>
            <div class="setting-row"><span>Show Center Dot</span><input id="chs-dot-en" type="checkbox" ${sc.centerDot.enabled ? 'checked' : ''}></div>
            <div class="setting-row"><span>Opacity (<strong id="chs-dot-op-v">${sc.centerDot.opacity.toFixed(2)}</strong>)</span><input id="chs-dot-op" type="range" min="0" max="1" step="0.05" value="${sc.centerDot.opacity}"></div>
            <div class="setting-row"><span>Thickness (<strong id="chs-dot-th-v">${sc.centerDot.thickness}</strong>)</span><input id="chs-dot-th" type="range" min="1" max="6" step="1" value="${sc.centerDot.thickness}"></div>
          </div>
          <div class="ch-section">
            <div class="ch-section-title">Scoped Inner Lines</div>
            <div class="setting-row"><span>Show Inner Lines</span><input id="chs-in-en" type="checkbox" ${sc.inner.enabled ? 'checked' : ''}></div>
            <div class="setting-row"><span>Opacity (<strong id="chs-in-op-v">${sc.inner.opacity.toFixed(2)}</strong>)</span><input id="chs-in-op" type="range" min="0" max="1" step="0.05" value="${sc.inner.opacity}"></div>
            <div class="setting-row"><span>Length (<strong id="chs-in-len-v">${sc.inner.length}</strong>)</span><input id="chs-in-len" type="range" min="0" max="20" step="1" value="${sc.inner.length}"></div>
            <div class="setting-row"><span>Thickness (<strong id="chs-in-th-v">${sc.inner.thickness}</strong>)</span><input id="chs-in-th" type="range" min="0" max="10" step="1" value="${sc.inner.thickness}"></div>
            <div class="setting-row"><span>Offset (<strong id="chs-in-off-v">${sc.inner.offset}</strong>)</span><input id="chs-in-off" type="range" min="0" max="20" step="1" value="${sc.inner.offset}"></div>
          </div>
        ` : ''}
      `;

      body.innerHTML = `
        <div class="ch-preview-card">
          <canvas id="ch-preview-canvas" width="220" height="160" style="width:220px;height:160px;border-radius:10px;border:1px solid var(--panel-border);display:block;"></canvas>
          <div class="ch-preview-controls">
            <div style="font-size:11px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">Preview Backdrop</div>
            <div class="ch-swatch-row">
              ${bgSwatches.map((b) => `<button type="button" class="ch-swatch ${chPreviewBg === b.hex ? 'active' : ''}" data-chbg="${b.hex}" title="${b.label}" style="background:${b.hex};"></button>`).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
              <button type="button" id="ch-tgl-scope" class="btn ${chPreviewScope ? 'btn-primary' : ''}" style="min-height:36px;padding:4px 10px;font-size:12px;">Preview Scope</button>
              <button type="button" id="ch-tgl-move" class="btn ${chTestMove ? 'btn-primary' : ''}" style="min-height:36px;padding:4px 10px;font-size:12px;">Test Move</button>
              <button type="button" id="ch-tgl-fire" class="btn ${chTestFire ? 'btn-primary' : ''}" style="min-height:36px;padding:4px 10px;font-size:12px;">Test Fire</button>
            </div>
          </div>
        </div>

        <div class="ch-section">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
            <div class="ch-section-title" style="margin:0;">Crosshair Profiles (${profiles.length}/20)</div>
            <div style="display:flex;align-items:center;gap:8px;font-size:11px;">
              <span style="color:${sess ? '#4ade80' : 'var(--muted)'};">${sess ? `Cloud sync: ${escHtml(sess.username)}` : 'Local save (sign in to sync)'}</span>
              ${sess ? `<button type="button" id="ch-sync-btn" class="btn" style="min-height:32px;padding:3px 9px;font-size:11px;">Sync Now</button>` : ''}
            </div>
          </div>
          ${chSyncMsg ? `<div class="ch-msg" style="color:${chSyncMsgColor};margin-bottom:6px;">${escHtml(chSyncMsg)}</div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <select id="ch-prof-sel" class="select-field" style="width:auto;min-width:150px;min-height:40px;">
              ${profiles.map((p) => `<option value="${escHtml(p.id)}" ${p.id === activeProf.id ? 'selected' : ''}>${escHtml(p.name)}</option>`).join('')}
            </select>
            <button type="button" id="ch-prof-new" class="btn" style="min-height:40px;padding:4px 10px;">+ New</button>
            <button type="button" id="ch-prof-dup" class="btn" style="min-height:40px;padding:4px 10px;">Duplicate</button>
            <button type="button" id="ch-prof-ren" class="btn" style="min-height:40px;padding:4px 10px;">Rename</button>
            <button type="button" id="ch-prof-del" class="btn" style="min-height:40px;padding:4px 10px;" ${profiles.length <= 1 ? 'disabled' : ''}>Delete</button>
          </div>
          ${chRenaming ? `
            <div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap;">
              <input id="ch-ren-inp" type="text" maxlength="24" class="select-field" style="width:180px;min-height:38px;" value="${escHtml(activeProf.name)}" placeholder="Profile name">
              <button type="button" id="ch-ren-save" class="btn btn-primary" style="min-height:38px;padding:4px 12px;">Save Name</button>
              <button type="button" id="ch-ren-cancel" class="btn" style="min-height:38px;padding:4px 10px;">Cancel</button>
            </div>
          ` : ''}
          ${chConfirmDelete && profiles.length > 1 ? `
            <div style="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap;font-size:12px;">
              <span style="color:#fca5a5;">Delete "${escHtml(activeProf.name)}"?</span>
              <button type="button" id="ch-del-yes" class="btn btn-pro active" style="min-height:34px;padding:4px 10px;">Confirm Delete</button>
              <button type="button" id="ch-del-no" class="btn" style="min-height:34px;padding:4px 10px;">Cancel</button>
            </div>
          ` : ''}
        </div>

        <div class="ch-subtabs">
          <button type="button" data-chsub="primary" class="btn ${chSubTab === 'primary' ? 'btn-primary' : ''}">Primary</button>
          <button type="button" data-chsub="scoped" class="btn ${chSubTab === 'scoped' ? 'btn-primary' : ''}">Scoped</button>
        </div>

        ${chSubTab === 'primary' ? primaryHtml : scopedHtml}

        <div class="ch-section">
          <div class="ch-section-title">Import / Export Valorant Code</div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px;">
            <input id="ch-export-code" type="text" readonly class="ch-code-input" value="${escHtml(exportStr)}" aria-label="Export crosshair code">
            <button type="button" id="ch-copy-btn" class="btn btn-primary" style="min-height:40px;padding:4px 14px;">Copy</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <input id="ch-import-input" type="text" class="ch-code-input" value="${escHtml(chImportDraft)}" placeholder="Paste Valorant code (e.g. 0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0)" aria-label="Import Valorant crosshair code">
            <button type="button" id="ch-import-btn" class="btn" style="min-height:40px;padding:4px 14px;">Import</button>
          </div>
          <div id="ch-code-msg" class="ch-msg" style="color:${chCodeMsgColor};">${escHtml(chCodeMsg)}</div>
        </div>

        <div class="ch-section">
          <div class="ch-section-title">Kill Marker</div>
          <div class="setting-row"><span>Kill Marker Shape (10)</span>
            <select id="k-shape" class="select-field" style="width:auto;">${KILL_MARKER_SHAPES.map((x) => `<option value="${x}" ${km.shape===x?'selected':''}>${x}</option>`).join('')}</select>
          </div>
          <div class="setting-row"><span>Kill Marker Color & Sound</span><div style="display:flex;gap:8px;">
            <input id="k-col" type="color" value="${km.color}">
            <select id="k-snd" class="select-field" style="width:auto;">${KILL_MARKER_SOUNDS.map((x) => `<option value="${x}" ${km.sound===x?'selected':''}>${x}</option>`).join('')}</select>
          </div></div>
          <div class="setting-row"><span>Kill Marker Size (${km.size}x)</span><input id="k-sz" type="range" min="0.7" max="1.6" step="0.1" value="${km.size}"></div>
          <div style="margin-top:8px;display:flex;align-items:center;gap:12px;">
            <button id="k-test" class="btn btn-primary">${t('test_marker', lang)}</button>
            <span id="k-preview">${renderKillMarkerSvg(km.shape, km.color, 42)}</span>
          </div>
        </div>
      `;

      const refreshPreview = () => {
        const cv = document.getElementById('ch-preview-canvas');
        const cur = normalizeCrosshair(loadSave().settings.crosshair);
        renderCrosshairToCanvas(cv, cur, {
          width: 220,
          height: 160,
          bg: chPreviewBg,
          scoped: chPreviewScope,
          showScopeRing: chPreviewScope,
          moveErrorPx: chTestMove ? 10 : 0,
          fireErrorPx: chTestFire ? 9 : 0
        });
        const expEl = document.getElementById('ch-export-code');
        if (expEl) expEl.value = exportValorantCode(cur);
      };
      refreshPreview();

      const applyCh = (mutator, rerender = false) => {
        setVal((sv) => {
          sv.settings.crosshair = normalizeCrosshair(sv.settings.crosshair);
          mutator(sv.settings.crosshair, sv);
          sv.settings.crosshair = normalizeCrosshair(sv.settings.crosshair);
          const idx = (sv.settings.crosshairProfiles || []).findIndex((p) => p.id === sv.settings.activeCrosshairId);
          if (idx >= 0) {
            sv.settings.crosshairProfiles[idx].data = cloneCrosshair(sv.settings.crosshair);
          }
        }, rerender);
        if (!rerender) refreshPreview();
      };

      const bindNum = (id, labelId, apply, isFloat = false) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.oninput = (e) => {
          const val = Number(e.target.value);
          const lbl = document.getElementById(labelId);
          if (lbl) lbl.textContent = isFloat ? val.toFixed(2) : String(val);
          applyCh((c) => apply(c, val));
        };
      };
      const bindChk = (id, apply) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.onchange = (e) => applyCh((c) => apply(c, e.target.checked));
      };

      // Preview controls
      body.querySelectorAll('[data-chbg]').forEach((b) => {
        b.onclick = () => {
          chPreviewBg = b.getAttribute('data-chbg') || '#1e293b';
          body.querySelectorAll('[data-chbg]').forEach((x) => x.classList.toggle('active', x === b));
          refreshPreview();
        };
      });
      document.getElementById('ch-tgl-scope').onclick = () => { chPreviewScope = !chPreviewScope; render(); };
      document.getElementById('ch-tgl-move').onclick = () => { chTestMove = !chTestMove; render(); };
      document.getElementById('ch-tgl-fire').onclick = () => { chTestFire = !chTestFire; render(); };

      // Sub-tabs
      body.querySelectorAll('[data-chsub]').forEach((b) => {
        b.onclick = () => {
          chSubTab = b.getAttribute('data-chsub') === 'scoped' ? 'scoped' : 'primary';
          chPreviewScope = (chSubTab === 'scoped');
          render();
        };
      });

      // Profile CRUD & Cloud Sync
      const profSel = document.getElementById('ch-prof-sel');
      if (profSel) profSel.onchange = (e) => {
        const nextId = e.target.value;
        chRenaming = false;
        chConfirmDelete = false;
        setVal((sv) => {
          const found = (sv.settings.crosshairProfiles || []).find((p) => p.id === nextId);
          if (found) {
            sv.settings.activeCrosshairId = found.id;
            sv.settings.crosshair = cloneCrosshair(found.data);
          }
        }, true);
      };
      document.getElementById('ch-prof-new').onclick = () => {
        chRenaming = false;
        chConfirmDelete = false;
        setVal((sv) => {
          if (!Array.isArray(sv.settings.crosshairProfiles)) sv.settings.crosshairProfiles = [];
          if (sv.settings.crosshairProfiles.length >= 20) return;
          const id = 'ch_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
          const fresh = createDefaultCrosshair();
          const name = `Profile ${sv.settings.crosshairProfiles.length + 1}`;
          sv.settings.crosshairProfiles.push({ id, name, data: fresh });
          sv.settings.activeCrosshairId = id;
          sv.settings.crosshair = cloneCrosshair(fresh);
        }, true);
      };
      document.getElementById('ch-prof-dup').onclick = () => {
        chRenaming = false;
        chConfirmDelete = false;
        setVal((sv) => {
          if (!Array.isArray(sv.settings.crosshairProfiles) || sv.settings.crosshairProfiles.length >= 20) return;
          const curP = sv.settings.crosshairProfiles.find((p) => p.id === sv.settings.activeCrosshairId);
          const id = 'ch_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
          const baseName = (curP ? curP.name : 'Crosshair').slice(0, 19);
          const copyData = cloneCrosshair(sv.settings.crosshair);
          sv.settings.crosshairProfiles.push({ id, name: `${baseName} Copy`, data: copyData });
          sv.settings.activeCrosshairId = id;
          sv.settings.crosshair = cloneCrosshair(copyData);
        }, true);
      };
      document.getElementById('ch-prof-ren').onclick = () => {
        chConfirmDelete = false;
        chRenaming = !chRenaming;
        render();
        const inp = document.getElementById('ch-ren-inp');
        if (inp) { inp.focus(); inp.select(); }
      };
      const renSave = document.getElementById('ch-ren-save');
      if (renSave) {
        const doRename = () => {
          const val = (document.getElementById('ch-ren-inp')?.value || '').trim().slice(0, 24);
          if (val) {
            setVal((sv) => {
              const p = (sv.settings.crosshairProfiles || []).find((x) => x.id === sv.settings.activeCrosshairId);
              if (p) p.name = val;
            });
          }
          chRenaming = false;
          render();
        };
        renSave.onclick = doRename;
        const renInp = document.getElementById('ch-ren-inp');
        if (renInp) renInp.onkeydown = (ev) => { if (ev.key === 'Enter') doRename(); else if (ev.key === 'Escape') { chRenaming = false; render(); } };
      }
      const renCancel = document.getElementById('ch-ren-cancel');
      if (renCancel) renCancel.onclick = () => { chRenaming = false; render(); };

      document.getElementById('ch-prof-del').onclick = () => {
        if (profiles.length <= 1) return;
        chRenaming = false;
        chConfirmDelete = !chConfirmDelete;
        render();
      };
      const delYes = document.getElementById('ch-del-yes');
      if (delYes) delYes.onclick = () => {
        chConfirmDelete = false;
        setVal((sv) => {
          if (!Array.isArray(sv.settings.crosshairProfiles) || sv.settings.crosshairProfiles.length <= 1) return;
          sv.settings.crosshairProfiles = sv.settings.crosshairProfiles.filter((p) => p.id !== sv.settings.activeCrosshairId);
          const next = sv.settings.crosshairProfiles[0];
          sv.settings.activeCrosshairId = next.id;
          sv.settings.crosshair = cloneCrosshair(next.data);
        }, true);
      };
      const delNo = document.getElementById('ch-del-no');
      if (delNo) delNo.onclick = () => { chConfirmDelete = false; render(); };

      const chSyncBtn = document.getElementById('ch-sync-btn');
      if (chSyncBtn && bk && typeof bk.syncProfile === 'function') {
        chSyncBtn.onclick = async () => {
          chSyncMsg = 'Syncing profiles...';
          chSyncMsgColor = '#94a3b8';
          render();
          try {
            const res = await bk.syncProfile(loadSave());
            if (res && res.ok) {
              if (res.applied === 'cloud' && res.profile) applyCloudProfileToSave(res.profile);
              chSyncMsg = `Synced (${res.applied}).`;
              chSyncMsgColor = '#4ade80';
            } else {
              chSyncMsg = (res && res.error) ? formatAuthError(res.error, lang) : 'Sync failed.';
              chSyncMsgColor = '#f87171';
            }
          } catch (_) {
            chSyncMsg = 'Sync failed (offline?).';
            chSyncMsgColor = '#f87171';
          }
          render();
        };
      }

      // Primary bindings
      body.querySelectorAll('[data-chp-preset]').forEach((b) => {
        b.onclick = () => {
          const id = Number(b.getAttribute('data-chp-preset'));
          const col = VALORANT_CROSSHAIR_COLORS[id];
          if (!col) return;
          applyCh((c) => { c.colorPreset = id; c.color = col.hex; }, true);
        };
      });
      const chpCustom = document.getElementById('chp-custom-col');
      if (chpCustom) chpCustom.oninput = (e) => applyCh((c) => { c.colorPreset = 8; c.color = chNormHex(e.target.value, '#00ff00'); });
      bindChk('ch-out-en', (c, v) => { c.outlines.enabled = v; });
      bindNum('ch-out-op', 'ch-out-op-v', (c, v) => { c.outlines.opacity = v; }, true);
      bindNum('ch-out-th', 'ch-out-th-v', (c, v) => { c.outlines.thickness = v; });
      bindChk('ch-dot-en', (c, v) => { c.centerDot.enabled = v; });
      bindNum('ch-dot-op', 'ch-dot-op-v', (c, v) => { c.centerDot.opacity = v; }, true);
      bindNum('ch-dot-th', 'ch-dot-th-v', (c, v) => { c.centerDot.thickness = v; });
      bindChk('ch-in-en', (c, v) => { c.inner.enabled = v; });
      bindNum('ch-in-op', 'ch-in-op-v', (c, v) => { c.inner.opacity = v; }, true);
      bindNum('ch-in-len', 'ch-in-len-v', (c, v) => { c.inner.length = v; });
      bindNum('ch-in-th', 'ch-in-th-v', (c, v) => { c.inner.thickness = v; });
      bindNum('ch-in-off', 'ch-in-off-v', (c, v) => { c.inner.offset = v; });
      bindChk('ch-in-me', (c, v) => { c.inner.moveError = v; });
      bindChk('ch-in-fe', (c, v) => { c.inner.fireError = v; });
      bindChk('ch-ou-en', (c, v) => { c.outer.enabled = v; });
      bindNum('ch-ou-op', 'ch-ou-op-v', (c, v) => { c.outer.opacity = v; }, true);
      bindNum('ch-ou-len', 'ch-ou-len-v', (c, v) => { c.outer.length = v; });
      bindNum('ch-ou-th', 'ch-ou-th-v', (c, v) => { c.outer.thickness = v; });
      bindNum('ch-ou-off', 'ch-ou-off-v', (c, v) => { c.outer.offset = v; });
      bindChk('ch-ou-me', (c, v) => { c.outer.moveError = v; });
      bindChk('ch-ou-fe', (c, v) => { c.outer.fireError = v; });

      // Scoped bindings
      const chsMode = document.getElementById('chs-mode');
      if (chsMode) chsMode.onchange = (e) => applyCh((c) => { c.scoped.mode = e.target.value; }, true);
      body.querySelectorAll('[data-chs-preset]').forEach((b) => {
        b.onclick = () => {
          const id = Number(b.getAttribute('data-chs-preset'));
          const col = VALORANT_CROSSHAIR_COLORS[id];
          if (!col) return;
          applyCh((c) => { c.scoped.colorPreset = id; c.scoped.color = col.hex; }, true);
        };
      });
      const chsCustom = document.getElementById('chs-custom-col');
      if (chsCustom) chsCustom.oninput = (e) => applyCh((c) => { c.scoped.colorPreset = 8; c.scoped.color = chNormHex(e.target.value, '#ff0000'); });
      bindChk('chs-out-en', (c, v) => { c.scoped.outlines.enabled = v; });
      bindNum('chs-out-op', 'chs-out-op-v', (c, v) => { c.scoped.outlines.opacity = v; }, true);
      bindNum('chs-out-th', 'chs-out-th-v', (c, v) => { c.scoped.outlines.thickness = v; });
      bindChk('chs-dot-en', (c, v) => { c.scoped.centerDot.enabled = v; });
      bindNum('chs-dot-op', 'chs-dot-op-v', (c, v) => { c.scoped.centerDot.opacity = v; }, true);
      bindNum('chs-dot-th', 'chs-dot-th-v', (c, v) => { c.scoped.centerDot.thickness = v; });
      bindChk('chs-in-en', (c, v) => { c.scoped.inner.enabled = v; });
      bindNum('chs-in-op', 'chs-in-op-v', (c, v) => { c.scoped.inner.opacity = v; }, true);
      bindNum('chs-in-len', 'chs-in-len-v', (c, v) => { c.scoped.inner.length = v; });
      bindNum('chs-in-th', 'chs-in-th-v', (c, v) => { c.scoped.inner.thickness = v; });
      bindNum('chs-in-off', 'chs-in-off-v', (c, v) => { c.scoped.inner.offset = v; });

      // Copy / Export & Import Valorant Code
      const copyBtn = document.getElementById('ch-copy-btn');
      if (copyBtn) copyBtn.onclick = async () => {
        const text = document.getElementById('ch-export-code')?.value || exportValorantCode(loadSave().settings.crosshair);
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            copied = true;
          }
        } catch (_) {}
        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (_) {}
        }
        chCodeMsg = copied ? 'Crosshair code copied to clipboard.' : 'Select the code box and copy manually.';
        chCodeMsgColor = copied ? '#4ade80' : '#fbbf24';
        const msgEl = document.getElementById('ch-code-msg');
        if (msgEl) { msgEl.textContent = chCodeMsg; msgEl.style.color = chCodeMsgColor; }
      };
      const impInput = document.getElementById('ch-import-input');
      if (impInput) impInput.oninput = (e) => { chImportDraft = e.target.value; };
      const impBtn = document.getElementById('ch-import-btn');
      if (impBtn) impBtn.onclick = () => {
        const code = (document.getElementById('ch-import-input')?.value || '').trim();
        const res = importValorantCode(code);
        if (!res.ok) {
          chCodeMsg = res.error;
          chCodeMsgColor = '#f87171';
          const msgEl = document.getElementById('ch-code-msg');
          if (msgEl) { msgEl.textContent = chCodeMsg; msgEl.style.color = chCodeMsgColor; }
          return;
        }
        chCodeMsg = 'Crosshair imported successfully!';
        chCodeMsgColor = '#4ade80';
        chImportDraft = '';
        applyCh((_unused, sv) => {
          sv.settings.crosshair = cloneCrosshair(res.crosshair);
        }, true);
      };

      // Kill Marker bindings
      document.getElementById('k-shape').onchange = (e) => setVal((sv) => { sv.settings.killMarker.shape = e.target.value; }, true);
      document.getElementById('k-col').onchange = (e) => setVal((sv) => { sv.settings.killMarker.color = e.target.value; }, true);
      document.getElementById('k-snd').onchange = (e) => setVal((sv) => { sv.settings.killMarker.sound = e.target.value; });
      document.getElementById('k-sz').oninput = (e) => setVal((sv) => { sv.settings.killMarker.size = Number(e.target.value); });
      document.getElementById('k-test').onclick = () => {
        audio.playTagChime(1, loadSave().settings.killMarker.sound);
        const box = document.getElementById('k-preview');
        box.style.transform = 'scale(1.25)';
        setTimeout(() => { box.style.transform = 'scale(1)'; }, 180);
      };
    } else if (activeTab === 'display') {
      const lowMem = HDPackManager.isLowMemoryDevice();
      const det = deviceDetectionInfo || st.detectedDevice;
      const eff = getEffectiveGfxConfig(st);
      const fpsVal = Number(st.fpsTarget) || 0;
      const overHz = fpsVal === 0 || fpsVal > detectedDisplayMaxHz;
      const isAr = lang === 'ar';
      const c = st.customGfx && typeof st.customGfx === 'object' ? st.customGfx : { ...eff };
      body.innerHTML = `
        <div class="setting-row"><span>${t('settings_theme', lang)}</span>
          <div style="display:flex;gap:8px;">
            <button id="d-day" class="btn ${st.theme==='day'?'btn-primary':''}">${t('settings_day', lang)}</button>
            <button id="d-night" class="btn ${st.theme==='night'?'btn-primary':''}">${t('settings_night', lang)}</button>
          </div>
        </div>
        <div class="setting-row"><span>${t('settings_bg', lang)}</span>
          <select id="d-bg" class="select-field" style="width:auto;">
            ${['sunny_field','city_dusk','space','beach','snow','neon'].map((x) => `<option value="${x}" ${st.menuBg===x?'selected':''}>${x.replace('_',' ')}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row"><span>${t('settings_lang', lang)}</span>
          <button id="d-lang" class="btn">${lang === 'ar' ? 'English' : 'العربية (RTL)'}</button>
        </div>

        <div class="gfx-detected-box">
          <div style="flex:1;min-width:180px;">
            <div style="font-weight:800;color:#7dd3fc;">
              ${det ? `${isAr ? 'تم الاكتشاف:' : 'Detected:'} ${escHtml(det.label)}` : (isAr ? 'لم يتم فحص الجهاز بعد' : 'Device detection ready')}
            </div>
            ${det ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">${isAr ? 'الإعداد المقترح:' : 'Recommended:'} <strong>${escHtml(String(det.preset || 'high').toUpperCase())}</strong> · ${det.bench ? `Bench ${det.bench.avgMs} ms (score ${det.score})` : ''}</div>` : ''}
          </div>
          <button id="d-auto-opt" class="btn btn-primary" style="min-height:40px;padding:6px 12px;">${isAr ? 'تحسين تلقائي' : 'Auto-optimize'}</button>
        </div>

        <div class="setting-row"><span>${t('settings_graphics', lang)}</span>
          <select id="d-gfx" class="select-field" style="width:auto;">
            ${['low','medium','high','ultra','custom'].map((q) => `<option value="${q}" ${st.graphicsQuality===q?'selected':''}>${t('gfx_' + q, lang)}</option>`).join('')}
          </select>
        </div>

        ${st.graphicsQuality === 'custom' ? `
          <div class="gfx-custom-panel">
            <div class="setting-row">
              <span>${isAr ? 'مقياس الدقة' : 'Render Scale'} (<strong id="d-scale-val">${Math.round((c.renderScale || 1) * 100)}%</strong>)</span>
              <div style="display:flex;gap:6px;align-items:center;">
                <input id="d-cscale" type="range" min="0.5" max="2.0" step="0.05" value="${c.renderScale || 1.0}">
                <button id="d-scale-native" class="btn" style="min-height:36px;padding:2px 8px;font-size:11px;">Native</button>
                <button id="d-scale-2k" class="btn" style="min-height:36px;padding:2px 8px;font-size:11px;">2K</button>
              </div>
            </div>
            <div class="setting-row"><span>${isAr ? 'جودة الخامات' : 'Texture Quality'}</span>
              <select id="d-ctex" class="select-field" style="width:auto;min-height:38px;padding:4px 8px;">
                ${['low','medium','high','ultra'].map((x) => `<option value="${x}" ${c.textureQuality===x?'selected':''}>${x}</option>`).join('')}
              </select>
            </div>
            <div class="setting-row"><span>${isAr ? 'الظلال' : 'Shadows'}</span>
              <select id="d-csh" class="select-field" style="width:auto;min-height:38px;padding:4px 8px;">
                ${['off','blob','soft'].map((x) => `<option value="${x}" ${c.shadows===x?'selected':''}>${x}</option>`).join('')}
              </select>
            </div>
            <div class="setting-row"><span>${isAr ? 'مانع التعرج' : 'Anti-Aliasing'}</span><input id="d-caa" type="checkbox" ${c.antialias!==false?'checked':''}></div>
            <div class="setting-row"><span>${isAr ? 'مدى الرؤية' : 'View Distance'} (<strong id="d-vd-val">${c.viewDistance || 220}m</strong>)</span>
              <input id="d-cvd" type="range" min="80" max="260" step="10" value="${c.viewDistance || 220}">
            </div>
            <div class="setting-row"><span>${isAr ? 'الجسيمات' : 'Particles'}</span>
              <select id="d-cpt" class="select-field" style="width:auto;min-height:38px;padding:4px 8px;">
                ${['off','low','medium','high'].map((x) => `<option value="${x}" ${c.particles===x?'selected':''}>${x}</option>`).join('')}
              </select>
            </div>
            <div class="setting-row"><span>${isAr ? 'المؤثرات' : 'Effects'}</span>
              <select id="d-ceff" class="select-field" style="width:auto;min-height:38px;padding:4px 8px;">
                ${['low','medium','high'].map((x) => `<option value="${x}" ${c.effects===x?'selected':''}>${x}</option>`).join('')}
              </select>
            </div>
            <div class="setting-row"><span>${isAr ? 'جودة نماذج الأسلحة' : 'Weapon Model Quality'}</span>
              <select id="d-cwp" class="select-field" style="width:auto;min-height:38px;padding:4px 8px;">
                ${['low','medium','high'].map((x) => `<option value="${x}" ${c.weaponModelQuality===x?'selected':''}>${x}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : ''}

        <div class="setting-row">
          <div>
            <div>${t('settings_fps_cap', lang)}</div>
            <div style="font-size:11px;color:${overHz ? '#fbbf24' : 'var(--muted)'};">
              ${overHz
                ? (isAr ? `شاشتك تعمل عند ~${detectedDisplayMaxHz} Hz ولا يمكنها عرض أكثر من ${detectedDisplayMaxHz} FPS.` : `Your screen refreshes at ~${detectedDisplayMaxHz} Hz, so it cannot show more than ${detectedDisplayMaxHz} FPS.`)
                : `Screen refresh: ${detectedDisplayMaxHz} Hz`}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${FPS_CAPS.map((f) => `<button data-dfps="${f}" class="btn ${fpsVal===f?'btn-primary':''}" style="min-height:40px;padding:4px 10px;">${f === 0 ? t('fps_unlimited', lang) : f}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row"><span>${isAr ? 'دقة تكيفية (Adaptive Quality)' : 'Adaptive Quality (Dynamic Res)'}</span><input id="d-adapt" type="checkbox" ${st.adaptiveQuality?'checked':''}></div>
        <div class="setting-row"><span>${isAr ? 'فلتر زيادة الحدة (Sharpen)' : 'Sharpen Filter'}</span><input id="d-sharp" type="checkbox" ${st.sharpen?'checked':''}></div>
        <div class="setting-row"><span>${isAr ? 'إظهار عداد FPS' : 'Show FPS Counter'}</span><input id="d-fpsping" type="checkbox" ${(st.showFps||st.showFpsPing)?'checked':''}></div>
        <div class="setting-row"><span>${t('settings_region', lang)}</span>
          <select id="d-region" class="select-field" style="width:auto;">
            ${['auto','me','eu','as','us'].map((r) => `<option value="${r}" ${(st.region || 'auto')===r?'selected':''}>${t('reg_' + r, lang)}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row"><span>Reduced Effects</span><input id="d-red" type="checkbox" ${st.reducedEffects?'checked':''}></div>
        <div class="setting-row"><span>${t('hud_show_ping', lang)}</span><input id="d-ping" type="checkbox" ${st.showPing !== false?'checked':''}></div>
        <div class="setting-row"><span>Current Ping</span><strong id="d-ping-live" style="color:#4ade80;">${(() => { const p = (typeof net !== 'undefined' && net && net.roomCode && net.getPing) ? net.getPing() : 0; return p > 0 ? `${Math.round(p)} ms` : 'Offline'; })()}</strong></div>
        <div class="setting-row"><span>Minimap Enabled</span><input id="d-mm-on" type="checkbox" ${(!st.minimap || st.minimap.enabled !== false)?'checked':''}></div>
        <div class="setting-row"><span>Minimap Size (<span id="d-mm-sz-val">${(st.minimap && st.minimap.size) || 136}px</span>)</span><input id="d-mm-sz" type="range" min="96" max="200" step="4" value="${(st.minimap && st.minimap.size) || 136}"></div>
        <div class="setting-row"><span>Minimap Position</span>
          <select id="d-mm-pos" class="select-field" style="width:auto;">
            ${['top-left','top-right','bottom-left','bottom-right'].map((pos) => `<option value="${pos}" ${((st.minimap && st.minimap.position) || 'top-left')===pos?'selected':''}>${pos}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row"><span>Damage Numbers</span><input id="d-dmgnum" type="checkbox" ${st.damageNumbers?'checked':''}></div>
        <div class="setting-row"><span>Fill with Bots (Online)</span><input id="d-fill" type="checkbox" ${st.fillWithBots?'checked':''}></div>

        <div class="hd-pack-card">
          <div class="row-between">
            <strong>${isAr ? 'حزمة الأصول (Low / Full HD)' : 'Asset Pack (Low / Full HD 189 MB)'}</strong>
            <span id="hd-status-badge" style="font-size:12px;font-weight:800;color:${st.hdPackEnabled ? '#4ade80' : 'var(--muted)'};">
              ${st.hdPackEnabled ? 'FULL HD ON' : 'LOW PACK (LIGHT)'}
            </span>
          </div>
          <p style="font-size:12px;color:var(--muted);margin:6px 0;">
            ${isAr ? 'خامات 2048×2048 وصوت 48kHz ستيريو لكل خريطة مع تحميل كسول ودعم كامل دون إنترنت.' : 'Seamless 2048×2048 textures + 48kHz stereo WAV audio & per-map ambiences. Lazy-loaded per match or cached offline. Weak devices stay on the built-in Low pack.'}
          </p>
          ${lowMem ? `<p style="font-size:12px;color:#fbbf24;margin:4px 0;">⚠ ${t('hd_mem_warn', lang)}</p>` : ''}
          <div style="font-size:12px;color:#cbd5e1;margin:4px 0;">
            ${t('hd_cached', lang)}: <strong id="hd-size-label">0.00 MB</strong>
          </div>
          <div id="hd-prog-wrap" class="hd-progress-wrap hidden">
            <div id="hd-prog-fill" class="hd-progress-fill" style="width:0%"></div>
          </div>
          <div id="hd-err-msg" class="hidden" style="font-size:12px;color:#f87171;margin-top:4px;"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button id="hd-dl-btn" class="btn btn-primary">${st.hdPackEnabled ? 'Switch to Low Pack' : 'Download Full HD Pack'}</button>
            <button id="hd-del-btn" class="btn btn-pro active" disabled>${t('hd_delete', lang)}</button>
            <button id="btn-cap-previews" class="btn" style="min-height:40px;font-size:11px;">Capture Previews (WebP)</button>
          </div>
          <div id="cap-prev-status" style="font-size:11px;color:#7dd3fc;margin-top:4px;"></div>
        </div>
      `;
      const capBtn = document.getElementById('btn-cap-previews');
      if (capBtn) capBtn.onclick = async () => {
        capBtn.disabled = true;
        const statusEl = document.getElementById('cap-prev-status');
        try {
          await captureAllMapPreviews(loadSave().settings.theme || 'day', (msg) => { if (statusEl) statusEl.textContent = msg; });
        } catch (err) {
          if (statusEl) statusEl.textContent = 'Capture error: ' + (err?.message || err);
        } finally {
          capBtn.disabled = false;
        }
      };
      document.getElementById('d-day').onclick = () => { setVal((sv) => { sv.settings.theme = 'day'; }, true); applyTheme('day', loadSave().settings.menuBg); };
      document.getElementById('d-night').onclick = () => { setVal((sv) => { sv.settings.theme = 'night'; }, true); applyTheme('night', loadSave().settings.menuBg); };
      document.getElementById('d-bg').onchange = (e) => { setVal((sv) => { sv.settings.menuBg = e.target.value; }); applyTheme(loadSave().settings.theme, e.target.value); };
      document.getElementById('d-lang').onclick = () => { setVal((sv) => { sv.language = sv.language === 'ar' ? 'en' : 'ar'; }, true); applyLanguage(loadSave().language); };

      const autoBtn = document.getElementById('d-auto-opt');
      if (autoBtn) autoBtn.onclick = async () => {
        autoBtn.disabled = true;
        autoBtn.textContent = isAr ? 'جاري الفحص (3ث)...' : 'Benchmarking (3s)...';
        const info = await detectDeviceAndRecommend(true);
        setVal((sv) => {
          sv.settings.detectedDevice = info;
          sv.settings.graphicsQuality = info.preset;
          sv.settings.fpsTarget = info.recommendedFps;
          sv.settings.adaptiveQuality = info.preset === 'low' || info.preset === 'medium';
          sv.settings.customGfx = { ...GRAPHICS_PRESETS[info.preset] };
        }, true);
      };

      document.getElementById('d-gfx').onchange = (e) => {
        const next = e.target.value;
        setVal((sv) => {
          if (next === 'custom' && sv.settings.graphicsQuality !== 'custom') {
            sv.settings.customGfx = { ...getEffectiveGfxConfig(sv.settings) };
          }
          sv.settings.graphicsQuality = next;
        }, true);
      };

      const cs = document.getElementById('d-cscale');
      if (cs) cs.oninput = (e) => {
        const v = Number(e.target.value);
        document.getElementById('d-scale-val').textContent = `${Math.round(v * 100)}%`;
        setVal((sv) => { sv.settings.customGfx.renderScale = v; });
      };
      const csn = document.getElementById('d-scale-native');
      if (csn) csn.onclick = () => setVal((sv) => { sv.settings.customGfx.renderScale = 1.0; }, true);
      const cs2k = document.getElementById('d-scale-2k');
      if (cs2k) cs2k.onclick = () => {
        const dpr = Math.max(1, Number(window.devicePixelRatio) || 1);
        const longCss = Math.max(window.innerWidth || 1280, window.innerHeight || 720);
        const scale2k = Math.min(2.0, Math.max(1.0, Number((2560 / (longCss * dpr)).toFixed(2))));
        setVal((sv) => { sv.settings.customGfx.renderScale = scale2k; }, true);
      };
      const ctex = document.getElementById('d-ctex');
      if (ctex) ctex.onchange = (e) => setVal((sv) => { sv.settings.customGfx.textureQuality = e.target.value; });
      const csh = document.getElementById('d-csh');
      if (csh) csh.onchange = (e) => setVal((sv) => { sv.settings.customGfx.shadows = e.target.value; });
      const caa = document.getElementById('d-caa');
      if (caa) caa.onchange = (e) => setVal((sv) => { sv.settings.customGfx.antialias = e.target.checked; });
      const cvd = document.getElementById('d-cvd');
      if (cvd) cvd.oninput = (e) => {
        const v = Number(e.target.value);
        document.getElementById('d-vd-val').textContent = `${v}m`;
        setVal((sv) => { sv.settings.customGfx.viewDistance = v; });
      };
      const cpt = document.getElementById('d-cpt');
      if (cpt) cpt.onchange = (e) => setVal((sv) => { sv.settings.customGfx.particles = e.target.value; });
      const ceff = document.getElementById('d-ceff');
      if (ceff) ceff.onchange = (e) => setVal((sv) => { sv.settings.customGfx.effects = e.target.value; });
      const cwp = document.getElementById('d-cwp');
      if (cwp) cwp.onchange = (e) => setVal((sv) => { sv.settings.customGfx.weaponModelQuality = e.target.value; });

      document.getElementById('d-region').onchange = (e) => setVal((sv) => { sv.settings.region = e.target.value; });
      body.querySelectorAll('[data-dfps]').forEach((b) => {
        b.onclick = () => {
          const v = Number(b.getAttribute('data-dfps'));
          setVal((sv) => { sv.settings.fpsTarget = v; }, true);
        };
      });
      document.getElementById('d-adapt').onchange = (e) => setVal((sv) => { sv.settings.adaptiveQuality = e.target.checked; });
      document.getElementById('d-sharp').onchange = (e) => setVal((sv) => { sv.settings.sharpen = e.target.checked; });
      document.getElementById('d-red').onchange = (e) => setVal((sv) => { sv.settings.reducedEffects = e.target.checked; });
      document.getElementById('d-ping').onchange = (e) => setVal((sv) => { sv.settings.showPing = e.target.checked; });
      document.getElementById('d-mm-on').onchange = (e) => setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), enabled: e.target.checked }; });
      document.getElementById('d-mm-sz').oninput = (e) => {
        const v = Number(e.target.value);
        const lbl = document.getElementById('d-mm-sz-val');
        if (lbl) lbl.textContent = `${v}px`;
        setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), size: v }; });
      };
      document.getElementById('d-mm-pos').onchange = (e) => setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), position: e.target.value }; });
      document.getElementById('d-fpsping').onchange = (e) => setVal((sv) => { sv.settings.showFps = e.target.checked; sv.settings.showFpsPing = e.target.checked; });
      document.getElementById('d-dmgnum').onchange = (e) => setVal((sv) => { sv.settings.damageNumbers = e.target.checked; });
      document.getElementById('d-fill').onchange = (e) => setVal((sv) => { sv.settings.fillWithBots = e.target.checked; });

      const sizeLbl = document.getElementById('hd-size-label');
      const dlBtn = document.getElementById('hd-dl-btn');
      const delBtn = document.getElementById('hd-del-btn');
      const progWrap = document.getElementById('hd-prog-wrap');
      const progFill = document.getElementById('hd-prog-fill');
      const errMsg = document.getElementById('hd-err-msg');
      const badge = document.getElementById('hd-status-badge');

      const refreshHdStats = async () => {
        const info = await HDPackManager.getStats();
        if (!sizeLbl || !delBtn) return;
        sizeLbl.textContent = `${(info.bytes / (1024 * 1024)).toFixed(2)} MB`;
        delBtn.disabled = info.count === 0 && !loadSave().settings.hdPackEnabled;
        if (loadSave().settings.hdPackEnabled && info.installed) {
          badge.textContent = t('hd_pack_on', lang);
          badge.style.color = '#4ade80';
        }
      };
      refreshHdStats();

      dlBtn.onclick = async () => {
        audio.playClick(1.05);
        errMsg.classList.add('hidden');
        if (loadSave().settings.hdPackEnabled) {
          const info = await HDPackManager.getStats();
          if (info.installed) {
            setVal((sv) => { sv.settings.hdPackEnabled = false; }, true);
            return;
          }
        }
        dlBtn.disabled = true;
        dlBtn.textContent = t('hd_downloading', lang);
        progWrap.classList.remove('hidden');
        progFill.style.width = '5%';
        try {
          const res = await HDPackManager.download((pct, bytes) => {
            progFill.style.width = `${pct}%`;
            sizeLbl.textContent = `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
          });
          setVal((sv) => { sv.settings.hdPackEnabled = res.count > 0; }, true);
        } catch (_) {
          setVal((sv) => { sv.settings.hdPackEnabled = false; });
          progWrap.classList.add('hidden');
          dlBtn.disabled = false;
          dlBtn.textContent = t('hd_download', lang);
          errMsg.textContent = t('hd_offline_err', lang);
          errMsg.classList.remove('hidden');
        }
      };

      delBtn.onclick = async () => {
        audio.playClick(0.9);
        await HDPackManager.deletePack();
        setVal((sv) => { sv.settings.hdPackEnabled = false; }, true);
      };
    } else if (activeTab === 'audio') {
      body.innerHTML = `
        <div class="setting-row"><span>Master Volume</span><input id="a-m" type="range" min="0" max="1" step="0.05" value="${st.volMaster}"></div>
        <div class="setting-row"><span>Music Volume</span><input id="a-mu" type="range" min="0" max="1" step="0.05" value="${st.volMusic}"></div>
        <div class="setting-row"><span>Effects Volume</span><input id="a-fx" type="range" min="0" max="1" step="0.05" value="${st.volEffects}"></div>
        <div class="setting-row"><span>Voice Volume</span><input id="a-vo" type="range" min="0" max="1" step="0.05" value="${st.volVoice}"></div>
        <div class="setting-row"><span>Voice Chat (Online Only)</span><input id="a-von" type="checkbox" ${st.voiceEnabled !== false?'checked':''}></div>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 8px;">Uses free WebRTC STUN + Firebase RTDB signaling. Players behind strict NAT/corporate firewalls may fail to connect without a paid TURN server.</p>
        <div class="setting-row"><span>Footsteps Volume</span><input id="a-ft" type="range" min="0" max="1" step="0.05" value="${st.volFootsteps}"></div>
        <div class="setting-row"><span>Haptics (Vibration)</span><input id="a-hap" type="checkbox" ${st.haptics?'checked':''}></div>
      `;
      document.getElementById('a-m').oninput = (e) => setVal((sv) => { sv.settings.volMaster = Number(e.target.value); });
      document.getElementById('a-mu').oninput = (e) => setVal((sv) => { sv.settings.volMusic = Number(e.target.value); });
      document.getElementById('a-fx').oninput = (e) => setVal((sv) => { sv.settings.volEffects = Number(e.target.value); });
      document.getElementById('a-vo').oninput = (e) => setVal((sv) => { sv.settings.volVoice = Number(e.target.value); });
      document.getElementById('a-von').onchange = (e) => setVal((sv) => { sv.settings.voiceEnabled = e.target.checked; });
      document.getElementById('a-ft').oninput = (e) => setVal((sv) => { sv.settings.volFootsteps = Number(e.target.value); });
      document.getElementById('a-hap').onchange = (e) => setVal((sv) => { sv.settings.haptics = e.target.checked; });
    } else {
      const bk = window.ArenaBackend;
      const sess = bk ? bk.getSession() : null;
      const vs = bk ? bk.getVerificationState(sess) : null;
      const isAr = lang === 'ar';
      body.innerHTML = `
        <div class="setting-row">
          <span>${t('settings_username', lang)}</span>
          ${sess
            ? `<strong>${escHtml(sess.username)}</strong>`
            : `<input id="ac-user" class="input-field" style="width:180px;margin:0;" maxlength="16" value="${escHtml(s.username || 'Player')}">`}
        </div>
        ${sess ? `<div class="setting-row"><span>${isAr ? 'رمز الصديق' : 'Friend Code'}</span><code>${escHtml(sess.friendCode || '')}</code></div>` : ''}
        ${bk ? `
          <div class="hd-pack-card" style="margin:6px 0;">
            <div class="row-between">
              <strong>${isAr ? 'حساب Firebase والمزامنة' : 'Firebase Account'}</strong>
              <span style="font-size:12px;color:${sess ? '#4ade80' : 'var(--muted)'};">${sess ? escHtml(sess.username) : (isAr ? 'وضع أوفلاين' : 'Offline Mode')}</span>
            </div>
            ${sess ? `
              <div class="setting-row" style="margin-top:6px;">
                <span>${isAr ? 'حالة Gmail' : 'Gmail Status'}</span>
                <span style="font-weight:800;color:${vs.isVerified ? '#4ade80' : '#fbbf24'};">
                  ${vs.isVerified ? (isAr ? 'مؤكد' : 'Verified') : (isAr ? 'غير مؤكد' : 'Not verified')}
                </span>
              </div>
              ${vs.isGmailLinked ? `<div style="font-size:12px;color:var(--muted);margin:4px 0;">${escHtml(vs.loginEmail)}</div>` : ''}
              ${vs.pendingGmail ? `<div style="font-size:12px;color:#38bdf8;margin:4px 0;">${isAr ? 'بانتظار التأكيد:' : 'Pending verification:'} ${escHtml(vs.pendingGmail)}</div>` : ''}
              ${!vs.isVerified ? `
                <div style="font-size:12px;color:${vs.urgency === 'urgent' || vs.expired ? '#f87171' : '#fbbf24'};margin:6px 0;font-weight:700;">
                  ${vs.expired
                    ? (isAr ? 'انتهت مهلة الشهر الواحد — أكّد Gmail للمتابعة.' : 'Grace period ended — verify your Gmail to continue.')
                    : (isAr ? `متبقي ${vs.daysLeft} يومًا (من أصل 30 يومًا) لتأكيد Gmail.` : `${vs.daysLeft} day${vs.daysLeft === 1 ? '' : 's'} left out of 30 to verify your Gmail.`)}
                </div>
              ` : ''}
              ${(!vs.isGmailLinked && !vs.pendingGmail) ? `
                <div style="font-size:12px;color:#f87171;background:rgba(239,68,68,0.12);border:1px solid rgba(248,113,113,0.4);border-radius:8px;padding:8px;margin:6px 0;">
                  ${isAr ? 'لا يوجد Gmail مرتبط — لن تتمكن من استعادة كلمة المرور إذا نسيتها.' : 'No Gmail linked — your password cannot be recovered if you forget it.'}
                </div>
              ` : ''}
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                <input id="bk-gmail" type="email" class="input-field" placeholder="name@gmail.com" style="flex:1;min-width:170px;margin:0;" value="${escHtml(vs.pendingGmail || (vs.isGmailLinked ? vs.loginEmail : ''))}">
                <input id="bk-curpass" type="password" class="input-field" placeholder="${isAr ? 'كلمة المرور الحالية' : 'Current password'}" style="width:150px;margin:0;" autocomplete="current-password">
                <button id="bk-save-gmail" class="btn btn-primary">${vs.isGmailLinked ? (isAr ? 'تغيير Gmail' : 'Change Gmail') : (isAr ? 'إضافة Gmail' : 'Add Gmail')}</button>
              </div>
              <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                ${!vs.isVerified ? `
                  ${(vs.isGmailLinked || vs.pendingGmail) ? `<button id="bk-resend" class="btn">${isAr ? 'إعادة إرسال التأكيد' : 'Resend Verification'}</button>` : ''}
                  <button id="bk-refresh" class="btn">${isAr ? 'تحديث الحالة' : 'Refresh Status'}</button>
                ` : ''}
                ${vs.isVerified ? `<button id="bk-reset-pw" class="btn">${isAr ? 'إرسال إعادة تعيين كلمة المرور' : 'Send Password Reset'}</button>` : ''}
                <button id="bk-sync" class="btn">${isAr ? 'مزامنة الآن' : 'Sync Cloud Save'}</button>
                <button id="bk-signout" class="btn btn-pro active">${isAr ? 'تسجيل الخروج' : 'Sign Out'}</button>
              </div>
            ` : `
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                <input id="bk-user" class="input-field" maxlength="16" placeholder="${isAr ? 'اسم المستخدم' : 'Username'}" style="width:150px;margin:0;">
                <input id="bk-pass" type="password" class="input-field" placeholder="${isAr ? 'كلمة المرور (6+)' : 'Password (6+)'}" style="width:140px;margin:0;">
                <button id="bk-signin" class="btn btn-primary">${isAr ? 'دخول' : 'Sign In'}</button>
                <button id="bk-signup" class="btn">${isAr ? 'إنشاء حساب' : 'Sign Up'}</button>
                <button id="bk-reset" class="btn">${isAr ? 'استعادة' : 'Reset'}</button>
              </div>
            `}
            <div id="bk-msg" style="font-size:12px;color:${accountMsgColor};margin-top:6px;">${escHtml(accountMsg)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.16);">
              <input id="fr-code" class="input-field" placeholder="Friend Code" style="width:150px;margin:0;text-transform:uppercase;">
              <input id="fr-name" class="input-field" placeholder="${isAr ? 'اسم الصديق' : 'Username'}" style="width:130px;margin:0;">
              <button id="fr-add" class="btn">${t('friend_add', lang)}</button>
            </div>
            <div id="fr-list" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;"></div>
          </div>
        ` : ''}
        <div class="setting-row"><span>${t('settings_backup', lang)}</span>
          <div style="display:flex;gap:8px;">
            <button id="ac-exp" class="btn">Export JSON</button>
            <button id="ac-imp" class="btn">Import JSON</button>
          </div>
        </div>
        <div class="setting-row"><span>Download Project (.ZIP)</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="ac-zip-lite" class="btn btn-primary" style="min-height:36px;font-size:12px;font-weight:700;">📦 Download Code (2.8 MB)</button>
            <button id="ac-zip-full" class="btn" style="min-height:36px;font-size:12px;">Full Project (184 MB)</button>
          </div>
        </div>
        <p style="font-size:12px;color:var(--muted)">${t('privacy_link', lang)}</p>
        <div class="row-between" style="margin-top:12px;">
          <button id="ac-tut" class="btn">${t('settings_replay_tut', lang)}</button>
          <button id="ac-del" class="btn btn-pro active">${t('settings_delete', lang)}</button>
        </div>
      `;
      if (bk) {
        const setMsg = (txt, col = '#fbbf24') => {
          accountMsg = txt;
          accountMsgColor = col;
          const el = document.getElementById('bk-msg');
          if (el) { el.textContent = txt; el.style.color = col; }
        };
        const refreshFriends = async () => {
          const list = await bk.listFriends();
          const host = document.getElementById('fr-list');
          if (!host) return;
          host.innerHTML = list.map((f) => `<span style="padding:4px 8px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid var(--panel-border);font-size:11px;">${escHtml(f.name)} (${escHtml(f.id)})</span>`).join('');
        };
        refreshFriends();

        const so = document.getElementById('bk-signout');
        if (so) so.onclick = async () => {
          await bk.signOut();
          updateSave((sv) => { sv.offlineGuest = true; }, { skipSync: true });
          accountMsg = '';
          render();
        };
        const saveGmailBtn = document.getElementById('bk-save-gmail');
        if (saveGmailBtn) saveGmailBtn.onclick = async () => {
          const gmail = document.getElementById('bk-gmail').value;
          const pw = document.getElementById('bk-curpass').value;
          document.getElementById('bk-curpass').value = '';
          setMsg(isAr ? 'جاري الإرسال...' : 'Sending verification email...', '#94a3b8');
          const res = await bk.linkOrChangeGmail({ gmail, currentPassword: pw });
          if (res.ok) {
            accountMsg = res.alreadyVerified
              ? (isAr ? 'بريد Gmail مؤكد بالفعل.' : 'That Gmail is already verified.')
              : (isAr ? `تم إرسال رابط التأكيد إلى ${res.gmail}.` : `Verification email sent to ${res.gmail}. Open it, then tap Refresh Status.`);
            accountMsgColor = '#4ade80';
            render();
          } else {
            setMsg(formatAuthError(res.error, lang), '#f87171');
          }
        };
        const resendBtn = document.getElementById('bk-resend');
        if (resendBtn) resendBtn.onclick = async () => {
          const pw = document.getElementById('bk-curpass')?.value || '';
          const res = await bk.resendVerificationEmail({ currentPassword: pw });
          setMsg(res.ok ? (isAr ? `تم إعادة الإرسال إلى ${res.gmail}.` : `Verification email sent to ${res.gmail}.`) : formatAuthError(res.error, lang), res.ok ? '#4ade80' : '#f87171');
        };
        const refBtn = document.getElementById('bk-refresh');
        if (refBtn) refBtn.onclick = async () => {
          setMsg(isAr ? 'جاري التحقق...' : 'Checking...', '#94a3b8');
          const res = await bk.refreshVerificationStatus();
          if (res.ok) {
            accountMsg = res.verification.isVerified
              ? (isAr ? 'تم تأكيد Gmail بنجاح!' : 'Gmail verified!')
              : (isAr ? 'لم يتم التأكيد بعد.' : 'Not verified yet.');
            accountMsgColor = res.verification.isVerified ? '#4ade80' : '#fbbf24';
            render();
          } else {
            setMsg(formatAuthError(res.error, lang), '#f87171');
          }
        };
        const resetPwBtn = document.getElementById('bk-reset-pw');
        if (resetPwBtn) resetPwBtn.onclick = async () => {
          const res = await bk.resetPassword({ username: sess.username });
          setMsg(res.ok ? (isAr ? `تم إرسال رابط الاستعادة إلى ${res.sentToHint}.` : `Reset email sent to ${res.sentToHint}.`) : formatAuthError(res.error, lang), res.ok ? '#4ade80' : '#f87171');
        };
        const syncBtn = document.getElementById('bk-sync');
        if (syncBtn) syncBtn.onclick = async () => {
          setMsg(isAr ? 'جاري المزامنة...' : 'Syncing...', '#94a3b8');
          const res = await bk.syncProfile(loadSave());
          if (res.ok) {
            if (res.applied === 'cloud' && res.profile) applyCloudProfileToSave(res.profile);
            accountMsg = isAr ? 'تمت المزامنة.' : `Synced (${res.applied}).`;
            accountMsgColor = '#4ade80';
            render();
          } else {
            setMsg(formatAuthError(res.error, lang), '#f87171');
          }
        };

        const si = document.getElementById('bk-signin');
        if (si) si.onclick = async () => {
          const u = document.getElementById('bk-user').value.trim();
          const p = document.getElementById('bk-pass').value;
          document.getElementById('bk-pass').value = '';
          const res = await bk.signIn({ username: u, password: p, localProfile: loadSave() });
          if (res.ok) {
            if (res.profileToApply) applyCloudProfileToSave(res.profileToApply);
            else updateSave((sv) => { sv.username = res.user.username; sv.createdAt = res.user.createdAt; sv.offlineGuest = false; }, { skipSync: true, keepTimestamp: true });
            accountMsg = isAr ? 'تم تسجيل الدخول.' : 'Signed in!';
            accountMsgColor = '#4ade80';
            render();
          } else setMsg(formatAuthError(res.error, lang), '#f87171');
        };
        const su = document.getElementById('bk-signup');
        if (su) su.onclick = async () => {
          const u = document.getElementById('bk-user').value.trim();
          const p = document.getElementById('bk-pass').value;
          document.getElementById('bk-pass').value = '';
          const res = await bk.signUp({ username: u, password: p, profile: loadSave() });
          if (res.ok) {
            updateSave((sv) => { sv.username = res.user.username; sv.createdAt = res.createdAt; sv.updatedAt = res.updatedAt; sv.offlineGuest = false; }, { skipSync: true, keepTimestamp: true });
            accountMsg = isAr ? 'تم إنشاء الحساب.' : 'Account created!';
            accountMsgColor = '#4ade80';
            render();
          } else setMsg(formatAuthError(res.error, lang), '#f87171');
        };
        const rs = document.getElementById('bk-reset');
        if (rs) rs.onclick = async () => {
          const u = document.getElementById('bk-user').value.trim();
          const res = await bk.resetPassword({ username: u });
          setMsg(res.ok ? (isAr ? `تم إرسال رابط الاستعادة إلى ${res.sentToHint}.` : `Reset email sent to ${res.sentToHint}.`) : formatAuthError(res.error, lang), res.ok ? '#4ade80' : '#f87171');
        };
        document.getElementById('fr-add').onclick = async () => {
          const res = await bk.addFriend({ codeOrId: document.getElementById('fr-code').value, name: document.getElementById('fr-name').value });
          if (res.ok) {
            document.getElementById('fr-code').value = '';
            document.getElementById('fr-name').value = '';
            refreshFriends();
          } else setMsg(res.error, '#f87171');
        };
      }
      const offUser = document.getElementById('ac-user');
      if (offUser) offUser.onchange = (e) => setVal((sv) => {
        sv.username = (e.target.value || 'Player').trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Player';
      });
      document.getElementById('ac-exp').onclick = () => {
        const blob = new Blob([exportSaveJson()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `arena-strike-${(s.username || s.accountId).replace(/[^a-zA-Z0-9_-]/g, '')}.json`;
        a.click();
      };
      document.getElementById('ac-imp').onclick = () => {
        modal.classList.remove('hidden');
        modal.innerHTML = `<div class="modal-card"><h3>Import Save JSON</h3><textarea id="imp-txt" class="input-field" style="min-height:110px;"></textarea><div class="row-between"><button id="imp-c" class="btn">Cancel</button><button id="imp-ok" class="btn btn-primary">Import</button></div></div>`;
        document.getElementById('imp-c').onclick = () => modal.classList.add('hidden');
        document.getElementById('imp-ok').onclick = () => {
          if (importSaveJson(document.getElementById('imp-txt').value)) {
            modal.classList.add('hidden');
            location.reload();
          }
        };
      };
      document.getElementById('ac-tut').onclick = () => { screen.classList.add('hidden'); onReplayTutorial(); };
      const triggerZipDownload = (url, name, btn) => {
        const orig = btn ? btn.textContent : '';
        if (btn) btn.textContent = 'Downloading...';
        fetch(url)
          .then((r) => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.blob();
          })
          .then((b) => {
            const u = URL.createObjectURL(b);
            const a = document.createElement('a');
            a.href = u;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(u), 15000);
            if (btn) { btn.textContent = 'Downloaded!'; setTimeout(() => { if (btn) btn.textContent = orig; }, 2500); }
          })
          .catch(() => {
            if (btn) btn.textContent = orig;
            const a = document.createElement('a');
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          });
      };
      const btnZipLite = document.getElementById('ac-zip-lite');
      if (btnZipLite) btnZipLite.onclick = () => triggerZipDownload('./arena-strike-lite.zip', 'arena-strike-code.zip', btnZipLite);
      const btnZipFull = document.getElementById('ac-zip-full');
      if (btnZipFull) btnZipFull.onclick = () => triggerZipDownload('./arena-strike.zip', 'arena-strike.zip', btnZipFull);
      document.getElementById('ac-del').onclick = () => {
        if (confirm(t('settings_delete_confirm', lang))) { resetAllData(); location.reload(); }
      };
    }

    document.getElementById('set-back').onclick = () => {
      audio.playClick(0.95);
      screen.classList.add('hidden');
      onBack();
    };
    screen.querySelectorAll('[data-stab]').forEach((b) => {
      b.onclick = () => { activeTab = b.getAttribute('data-stab'); audio.playClick(1.0); render(); };
    });
  };

  render();
}

// ===== src/ui/playMenu.js =====
// Play flow: Single Player / Multiplayer -> Party (max 5), Find Server, Create Server, Join by Code, Match Lobby, Countdown, Results.

function buildShareUrl(param, code) {
  try {
    const u = new URL(window.location.href);
    u.search = `?${param}=${encodeURIComponent(code)}`;
    return u.toString();
  } catch (_) {
    return code;
  }
}

function copyTextFallback(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => false);
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return Promise.resolve(true);
  } catch (_) {
    return Promise.resolve(false);
  }
}

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCodeActionsHtml(code, labelText, lang) {
  return `
    <div class="code-box">
      <div style="font-size:11px;color:var(--muted);">${escHtml(labelText)}</div>
      <div class="code-value">${escHtml(code)}</div>
      <div class="code-actions">
        <button id="btn-copy-code" class="btn">${t('copy_code', lang)}</button>
        <button id="btn-share-code" class="btn btn-primary">${t('share_code', lang)}</button>
      </div>
    </div>
  `;
}

function wireCodeButtons(code, param, lang) {
  const copyBtn = document.getElementById('btn-copy-code');
  const shareBtn = document.getElementById('btn-share-code');
  const shareUrl = buildShareUrl(param, code);
  if (copyBtn) {
    copyBtn.onclick = async () => {
      audio.playClick(1.1);
      await copyTextFallback(code);
      copyBtn.textContent = t('copied_code', lang);
      setTimeout(() => { if (copyBtn) copyBtn.textContent = t('copy_code', lang); }, 1500);
    };
  }
  if (shareBtn) {
    shareBtn.onclick = async () => {
      audio.playClick(1.15);
      if (navigator.share) {
        try {
          await navigator.share({ title: 'Arena Strike', text: `Arena Strike (${code})`, url: shareUrl });
          return;
        } catch (_) {}
      }
      await copyTextFallback(shareUrl);
      shareBtn.textContent = t('copied_code', lang);
      setTimeout(() => { if (shareBtn) shareBtn.textContent = t('share_code', lang); }, 1500);
    };
  }
}

function showPlayMenu(onBack, initialInvite = null) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  const maps = getMapList();

  let state = {
    mode: 'arena_strike',
    network: initialInvite ? 'multi' : 'single',
    difficulty: 'normal',
    botCount: 9,
    mapId: 'yard',
    queueType: 'unranked',
    ruleset: save.ruleset === 'pro' ? 'pro' : 'normal',
    oneShot: false
  };

  const renderMapPickerHtml = (selectedId, prefix) => {
    const isNight = loadSave().settings.theme === 'night';
    return `
      <div class="map-picker-grid">
        ${maps.map((m) => {
          const imgSrc = isNight ? (m.previewNight || m.preview) : m.preview;
          return `
            <button type="button" data-map-${prefix}="${m.id}" class="map-chip ${selectedId === m.id ? 'active' : ''}">
              <img class="map-chip-img" src="${imgSrc}" alt="${escHtml(t(m.nameKey, lang))}" loading="lazy" width="1280" height="720" />
              <div class="map-chip-scrim">
                <span class="map-chip-name">${t(m.nameKey, lang)}</span>
                <span class="map-chip-res">HD</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  };

  const renderRulesetPickerHtml = (activeRuleset, prefix) => `
    <div class="setting-row">
      <span>${t('ruleset_label', lang)}</span>
      <div style="display:flex;gap:6px;">
        <button type="button" data-rs-${prefix}="normal" class="btn ${activeRuleset === 'normal' ? 'btn-primary' : ''}">${t('ruleset_normal', lang)}</button>
        <button type="button" data-rs-${prefix}="pro" class="btn ${activeRuleset === 'pro' ? 'btn-pro active' : ''}">${t('ruleset_pro', lang)}</button>
      </div>
    </div>
  `;

  const net = new PeerNetAdapter();
  let unsubParty = null;

  const showErrorCard = (msg, retryFn, fallbackOpts = null) => {
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <div class="card-panel" style="margin:auto;text-align:center;">
        <h3 style="margin-top:0;color:#f87171">${msg}</h3>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
          <button id="err-back" class="btn">${t('back', lang)}</button>
          ${retryFn ? `<button id="err-retry" class="btn btn-primary">${t('retry', lang)}</button>` : ''}
          <button id="err-bots" class="btn">${t('practice_bots', lang)}</button>
        </div>
      </div>
    `;
    document.getElementById('err-back').onclick = () => {
      if (partyMgr.isActive()) openPartyView();
      else renderSetup();
    };
    if (document.getElementById('err-retry')) {
      document.getElementById('err-retry').onclick = retryFn;
    }
    document.getElementById('err-bots').onclick = () => {
      const o = fallbackOpts || { mode: state.mode, ruleset: state.ruleset, oneShot: state.oneShot };
      launchMatch({ ...o, mapId: state.mapId || 'yard', seed: 1337, online: false, ranked: false, difficulty: 'normal', botCount: 9 });
    };
  };

  const launchMatch = (matchCfg) => {
    const bk = window.ArenaBackend;
    if (bk && bk.getVerificationState().expired) {
      showVerifyBlockScreen(() => onBack());
      return;
    }
    screen.classList.add('hidden');
    const engine = new MatchEngine(matchCfg, matchCfg.online ? net : null, (result) => {
      net.leave();
      if (result && result.switchToBots) {
        launchMatch({ ...matchCfg, online: false, ranked: false, difficulty: 'normal', botCount: 9 });
        return;
      }
      if (result && result.finished) showResults(result, () => launchMatch(matchCfg));
      else if (partyMgr.isActive()) openPartyView();
      else onBack();
    });
    engine.start();
  };

  const showResults = (res, onPlayAgain) => {
    screen.classList.remove('hidden');
    const rr = res.rankResult;
    const title = res.won ? t('match_victory', lang) : t('match_defeat', lang);
    const privNote = rr && rr.isPrivate
      ? (rr.privateCapReached ? t('private_cap_reached', lang) : `${t('private_rated', lang)} (${rr.privateCount}/${rr.privateCap})`)
      : '';
    const multLabel = rr ? `${rr.rulesetMult === 1.3 ? t('ruleset_pro', lang) : t('ruleset_normal', lang)}` : '';
    screen.innerHTML = `
      <div class="card-panel" style="margin:auto;text-align:center;">
        <h1 style="margin:0;color:${res.won ? '#4ade80' : '#f87171'}">${title}</h1>
        <p style="color:var(--muted)">Kills: ${res.stats.kills} • Deaths: ${res.stats.deaths} • Headshots: ${res.stats.headshots} • Damage: ${Math.round(res.stats.damage)}</p>
        ${rr ? `
          <div style="display:inline-flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(15,23,42,0.8);border-radius:12px;margin:10px 0;">
            ${renderRankBadgeSvg(rr.afterInfo, 42)}
            <div style="text-align:start;">
              <strong>${t(rr.afterInfo.tier.nameKey, lang)} ${rr.afterInfo.division} (${rr.afterInfo.rating} pts)</strong>
              <div style="font-size:12px;color:${rr.delta > 0 ? '#4ade80' : rr.delta < 0 ? '#f87171' : '#94a3b8'}">${rr.delta >= 0 ? '+' : ''}${rr.delta} Rating • ${multLabel}${rr.rankedUp ? ' • RANK UP!' : ''}</div>
              ${privNote ? `<div style="font-size:11px;color:#fbbf24;margin-top:2px;">${privNote}</div>` : ''}
            </div>
          </div>
        ` : ''}
        <div class="row-between" style="margin-top:16px;">
          <button id="res-menu" class="btn">${partyMgr.isActive() ? t('party_lobby', lang) : t('main_menu', lang)}</button>
          <button id="res-again" class="btn btn-primary">${t('play_again', lang)}</button>
        </div>
      </div>
    `;
    document.getElementById('res-menu').onclick = () => {
      if (partyMgr.isActive()) openPartyView();
      else {
        if (unsubParty) { unsubParty(); unsubParty = null; }
        screen.classList.add('hidden');
        onBack();
      }
    };
    document.getElementById('res-again').onclick = () => {
      if (partyMgr.isActive()) openPartyView();
      else onPlayAgain();
    };
  };

  const attachPartyListener = () => {
    if (unsubParty) unsubParty();
    unsubParty = partyMgr.onUpdate((evt) => {
      if (evt.type === 'party_go' && evt.payload) {
        const pg = evt.payload;
        if (pg.action === 'room' && pg.roomCode) {
          startMatchmaking('join_room', pg.roomCode, pg.queueOpts, partyMgr.sessionCode || partyMgr.code, true);
        } else if (pg.action === 'host' && pg.hostPeerId) {
          startMatchmaking('join_host', pg.hostPeerId, pg.queueOpts, pg.partyId || partyMgr.sessionCode || partyMgr.code, false);
        }
      } else if (evt.type === 'party_disbanded') {
        showErrorCard(t('party_disbanded', lang), null);
      } else if (evt.type === 'party_roster' && document.getElementById('party-members-list')) {
        renderPartyMembersList(evt.members);
        const cv = document.querySelector('#screen-sub .code-value');
        if (cv && evt.code) cv.textContent = evt.code;
      }
    });
  };

  const renderPartyMembersList = (members) => {
    const host = document.getElementById('party-members-list');
    const cnt = document.getElementById('party-count-badge');
    if (cnt) cnt.textContent = `${members.length} / 5`;
    if (!host) return;
    host.innerHTML = members.map((m) => {
      const recon = m.status === 'reconnecting';
      const statusHtml = `<span class="status-badge ${recon ? 'reconnecting' : 'connected'}">${recon ? t('status_reconnecting', lang) : t('status_connected', lang)}</span>`;
      return `
        <div class="party-member">
          <span><strong>${escHtml(m.name)}</strong></span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            ${m.isLeader ? `<span style="font-size:11px;color:#facc15;">★ ${t('party_leader', lang)}</span>` : ''}
            ${statusHtml}
          </span>
        </div>
      `;
    }).join('');
  };

  const openPartyView = async (createIfMissing = false) => {
    attachPartyListener();
    if (createIfMissing && !partyMgr.isActive()) {
      screen.innerHTML = `<div class="card-panel" style="margin:auto;text-align:center;"><h3>${t('party_lobby', lang)}</h3><p>${t('joining_label', lang)}</p></div>`;
      try {
        const fresh = loadSave();
        await partyMgr.createParty({ name: fresh.username || 'Player', look: fresh.character });
      } catch (_) {
        showErrorCard(t('online_unavail', lang), () => openPartyView(true));
        return;
      }
    }

    screen.classList.remove('hidden');
    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="pt-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('party_lobby', lang)}</h2>
        </div>
        <span id="party-count-badge" class="btn btn-primary">${partyMgr.members.length} / 5</span>
      </header>
      <div class="sub-body">
        <div class="sub-scroll">
          ${renderCodeActionsHtml(partyMgr.code, t('party_code_label', lang), lang)}
          ${partyMgr.isLeader ? `<button id="pt-new-code" class="btn">${t('new_party_code', lang)}</button>` : ''}
          <div style="font-weight:800;font-size:13px;">${t('party_members', lang)}</div>
          <div id="party-members-list" class="party-list"></div>
          <div id="pt-friends-box" style="display:flex;gap:6px;flex-wrap:wrap;"></div>
          <button id="pt-leave" class="btn btn-pro active" style="margin-top:auto;">${t('party_leave', lang)}</button>
        </div>
        <div class="sub-scroll">
          <div class="grid-2">
            <button id="pt-m-arena" class="btn ${state.mode==='arena_strike'?'btn-primary':''}">${t('mode_arena', lang)}</button>
            <button id="pt-m-sniper" class="btn ${state.mode==='sniper_shooter'?'btn-primary':''}">${t('mode_sniper', lang)}</button>
          </div>
          ${renderRulesetPickerHtml(state.ruleset, 'pt')}
          <div style="font-size:12px;font-weight:700;color:var(--muted);">${t('map_label', lang)}</div>
          ${renderMapPickerHtml(state.mapId, 'pt')}
          <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span><input id="pt-one" type="checkbox" ${state.oneShot?'checked':''}></div>
          ${partyMgr.isLeader ? `
            <button id="pt-priv" class="btn btn-primary">${t('party_private', lang)}</button>
            <button id="pt-pub" class="btn">${t('party_public', lang)}</button>
          ` : `
            <p style="color:var(--muted);font-size:13px;margin:auto 0;">${t('party_wait_leader', lang)}</p>
          `}
        </div>
      </div>
    `;

    renderPartyMembersList(partyMgr.members);
    wireCodeButtons(partyMgr.code, 'party', lang);

    const newCodeBtn = document.getElementById('pt-new-code');
    if (newCodeBtn) {
      newCodeBtn.onclick = async () => {
        newCodeBtn.disabled = true;
        try {
          await partyMgr.newPartyCode();
          openPartyView(false);
        } catch (_) {
          newCodeBtn.disabled = false;
        }
      };
    }

    if (window.ArenaBackend) {
      window.ArenaBackend.listFriends().then((friends) => {
        const fb = document.getElementById('pt-friends-box');
        if (!fb || !friends || friends.length === 0) return;
        fb.innerHTML = friends.slice(0, 4).map((f) =>
          `<button data-invfr="${escHtml(f.id)}" class="btn" style="min-height:40px;font-size:11px;padding:4px 8px;">${t('friend_invite', lang)}: ${escHtml(f.name)}</button>`
        ).join('');
        fb.querySelectorAll('[data-invfr]').forEach((b) => {
          b.onclick = async () => {
            const fid = b.getAttribute('data-invfr');
            const url = buildShareUrl('party', partyMgr.code);
            await window.ArenaBackend.inviteFriend(fid, { kind: 'party', code: partyMgr.code, url });
            await copyTextFallback(url);
            b.textContent = t('invite_sent', lang);
          };
        });
      }).catch(() => {});
    }

    document.getElementById('pt-back').onclick = () => renderSetup();
    document.getElementById('pt-leave').onclick = () => {
      partyMgr.leaveParty();
      renderSetup();
    };
    document.getElementById('pt-m-arena').onclick = () => { state.mode = 'arena_strike'; openPartyView(); };
    document.getElementById('pt-m-sniper').onclick = () => { state.mode = 'sniper_shooter'; openPartyView(); };
    screen.querySelectorAll('[data-rs-pt]').forEach((b) => {
      b.onclick = () => {
        state.ruleset = b.getAttribute('data-rs-pt');
        updateSave((sv) => { sv.ruleset = state.ruleset; });
        openPartyView();
      };
    });
    screen.querySelectorAll('[data-map-pt]').forEach((b) => {
      b.onclick = () => { state.mapId = b.getAttribute('data-map-pt'); openPartyView(); };
    });
    document.getElementById('pt-one').onchange = (e) => { state.oneShot = e.target.checked; };

    const privBtn = document.getElementById('pt-priv');
    if (privBtn) {
      privBtn.onclick = () => {
        const qOpts = { mode: state.mode, mapId: state.mapId, ranked: false, shortGame: false, ruleset: state.ruleset, oneShot: state.oneShot, isPublic: false, isPrivate: true, maxPlayers: 10, name: `${loadSave().username || 'Party'}'s Party` };
        startMatchmaking('party_private', '', qOpts, partyMgr.sessionCode || partyMgr.code, true);
      };
    }
    const pubBtn = document.getElementById('pt-pub');
    if (pubBtn) {
      pubBtn.onclick = () => {
        const qOpts = { mode: state.mode, ranked: state.queueType === 'ranked', shortGame: state.queueType === 'short', ruleset: state.ruleset, oneShot: state.oneShot };
        startMatchmaking('party_public', '', qOpts, partyMgr.sessionCode || partyMgr.code, false);
      };
    }
  };

  const openFindServerView = async () => {
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="fs-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('server_browser_title', lang)}</h2>
        </div>
        <button id="fs-refresh" class="btn btn-primary">${t('refresh', lang)}</button>
      </header>
      <div class="sub-scroll" style="flex:1;margin-top:10px;" id="fs-list">
        <p style="color:var(--muted)">${t('searching_servers', lang)}</p>
      </div>
    `;
    document.getElementById('fs-back').onclick = renderSetup;
    document.getElementById('fs-refresh').onclick = openFindServerView;

    const listEl = document.getElementById('fs-list');
    try {
      const rooms = window.ArenaBackend
        ? await window.ArenaBackend.listRooms()
        : await peerDirectory.fetchPublicRooms();
      if (!document.getElementById('fs-list')) return;
      if (!rooms || rooms.length === 0) {
        listEl.innerHTML = `
          <div style="text-align:center;margin:auto;">
            <p style="color:var(--muted)">${t('no_servers_found', lang)}</p>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <button id="fs-create" class="btn btn-primary">${t('create_server', lang)}</button>
              <button id="fs-bots" class="btn">${t('practice_bots', lang)}</button>
            </div>
          </div>
        `;
        document.getElementById('fs-create').onclick = openCreateServerView;
        document.getElementById('fs-bots').onclick = () => launchMatch({ mode: state.mode, ruleset: loadSave().ruleset || 'normal', mapId: state.mapId, seed: 1337, online: false, ranked: false, oneShot: state.oneShot, difficulty: 'normal', botCount: 9 });
        return;
      }

      listEl.innerHTML = rooms.map((r, i) => `
        <button data-ridx="${i}" class="server-row">
          <div>
            <strong>${escHtml(r.name)}</strong>
            <div style="font-size:12px;color:var(--muted)">
              ${r.mode === 'sniper_shooter' ? t('mode_sniper', lang) : t('mode_arena', lang)} • ${t('map_' + (r.mapId || 'yard'), lang)}
            </div>
          </div>
          <span class="btn btn-primary" style="min-height:40px;pointer-events:none;">${r.playerCount} / ${r.maxPlayers}</span>
        </button>
      `).join('');

      listEl.querySelectorAll('[data-ridx]').forEach((btn) => {
        btn.onclick = () => {
          const r = rooms[Number(btn.getAttribute('data-ridx'))];
          if (!r) return;
          startMatchmaking('join_host', r.hostPeerId, r, partyMgr.isActive() ? partyMgr.code : null, true, r.code);
        };
      });
    } catch (_) {
      if (!document.getElementById('fs-list')) return;
      showErrorCard(t('online_unavail', lang), openFindServerView);
    }
  };

  const openCreateServerView = () => {
    const fresh = loadSave();
    const srv = {
      name: `${fresh.username || 'Player'} Room`,
      mode: state.mode,
      mapId: state.mapId,
      ruleset: state.ruleset,
      isPublic: true,
      maxPlayers: 10,
      oneShot: state.oneShot
    };

    const drawForm = () => {
      screen.classList.remove('hidden');
      screen.innerHTML = `
        <header class="sub-topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <button id="cs-back" class="btn">${t('back', lang)}</button>
            <h2 style="margin:0">${t('create_server', lang)}</h2>
          </div>
        </header>
        <div class="sub-body">
          <div class="sub-scroll">
            <div class="setting-row"><span>${t('server_name', lang)}</span>
              <input id="cs-name" class="input-field" maxlength="20" value="${escHtml(srv.name)}" style="width:60%;">
            </div>
            <div class="setting-row"><span>${t('play_title', lang)}</span>
              <select id="cs-mode" class="select-field" style="width:auto;">
                <option value="arena_strike" ${srv.mode==='arena_strike'?'selected':''}>${t('mode_arena', lang)}</option>
                <option value="sniper_shooter" ${srv.mode==='sniper_shooter'?'selected':''}>${t('mode_sniper', lang)}</option>
              </select>
            </div>
            ${renderRulesetPickerHtml(srv.ruleset, 'cs')}
            <div style="font-size:12px;font-weight:700;color:var(--muted);">${t('map_label', lang)}</div>
            ${renderMapPickerHtml(srv.mapId, 'cs')}
            <div class="setting-row"><span>${t('visibility_label', lang)}</span>
              <div style="display:flex;gap:6px;">
                <button id="cs-pub" class="btn ${srv.isPublic?'btn-primary':''}">${t('vis_public', lang)}</button>
                <button id="cs-priv" class="btn ${!srv.isPublic?'btn-primary':''}">${t('vis_private', lang)}</button>
              </div>
            </div>
            <div class="setting-row"><span>${t('max_players', lang)} (<span id="cs-max-lbl">${srv.maxPlayers}</span>)</span>
              <input id="cs-max" type="range" min="2" max="10" value="${srv.maxPlayers}">
            </div>
            <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span>
              <input id="cs-one" type="checkbox" ${srv.oneShot?'checked':''}>
            </div>
          </div>
          <div class="sub-scroll">
            <h3 style="margin:0">${escHtml(srv.name)}</h3>
            <p style="color:var(--muted);font-size:13px;">${srv.isPublic ? t('vis_public', lang) : t('vis_private', lang)} • ${srv.ruleset === 'pro' ? t('ruleset_pro', lang) : t('ruleset_normal', lang)} • ${t('map_' + srv.mapId, lang)} • ${srv.maxPlayers} ${t('players_label', lang)}</p>
            <button id="cs-go" class="btn btn-primary" style="margin-top:auto;">${t('create_btn', lang)}</button>
          </div>
        </div>
      `;

      document.getElementById('cs-back').onclick = renderSetup;
      document.getElementById('cs-name').oninput = (e) => { srv.name = e.target.value; };
      document.getElementById('cs-mode').onchange = (e) => { srv.mode = e.target.value; drawForm(); };
      screen.querySelectorAll('[data-rs-cs]').forEach((b) => {
        b.onclick = () => {
          srv.ruleset = b.getAttribute('data-rs-cs');
          state.ruleset = srv.ruleset;
          updateSave((sv) => { sv.ruleset = state.ruleset; });
          drawForm();
        };
      });
      screen.querySelectorAll('[data-map-cs]').forEach((b) => {
        b.onclick = () => { srv.mapId = b.getAttribute('data-map-cs'); drawForm(); };
      });
      document.getElementById('cs-pub').onclick = () => { srv.isPublic = true; drawForm(); };
      document.getElementById('cs-priv').onclick = () => { srv.isPublic = false; drawForm(); };
      document.getElementById('cs-max').oninput = (e) => {
        srv.maxPlayers = Number(e.target.value);
        document.getElementById('cs-max-lbl').textContent = String(srv.maxPlayers);
      };
      document.getElementById('cs-one').onchange = (e) => { srv.oneShot = e.target.checked; };
      document.getElementById('cs-go').onclick = () => {
        startMatchmaking('create_server', '', {
          ...srv,
          isPrivate: !srv.isPublic,
          ranked: false,
          shortGame: false,
          partyId: partyMgr.isActive() ? partyMgr.code : null
        }, partyMgr.isActive() ? partyMgr.code : null, true);
      };
    };

    drawForm();
  };

  const joinByCodeFlow = async (rawCode, hintKind = null) => {
    const clean = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) {
      showErrorCard(t('room_not_found', lang), null);
      return;
    }

    screen.classList.remove('hidden');
    screen.innerHTML = `<div class="card-panel" style="margin:auto;text-align:center;"><h3>${t('lobby_title', lang)}</h3><p>${t('joining_label', lang)} (${escHtml(clean)})</p><button id="jc-cancel" class="btn">${t('cancel', lang)}</button></div>`;
    let cancelled = false;
    document.getElementById('jc-cancel').onclick = () => { cancelled = true; net.leave(); renderSetup(); };

    const freshSave = loadSave();
    const profile = { name: freshSave.username || 'Player', look: freshSave.character };

    if (hintKind === 'party') {
      try {
        await partyMgr.joinParty(clean, profile);
        if (!cancelled) openPartyView(false);
      } catch (err) {
        if (cancelled) return;
        const key = err && err.message === 'party_full' ? 'party_full' : 'room_not_found';
        showErrorCard(t(key, lang), () => joinByCodeFlow(clean, 'party'));
      }
      return;
    }

    // Try room first, and if unreachable (and not explicitly 'room' hint), try party code!
    try {
      await net.connect(profile);
      await startMatchmaking('join_room', clean, { mode: state.mode, ruleset: freshSave.ruleset || 'normal', oneShot: state.oneShot }, null, true, '', true);
    } catch (roomErr) {
      if (cancelled) return;
      if (roomErr && roomErr.message === 'room_full') {
        showErrorCard(t('room_full', lang), () => joinByCodeFlow(clean, hintKind));
        return;
      }
      if (hintKind !== 'room') {
        try {
          await partyMgr.joinParty(clean, profile);
          if (!cancelled) openPartyView(false);
          return;
        } catch (partyErr) {
          if (cancelled) return;
          if (partyErr && partyErr.message === 'party_full') {
            showErrorCard(t('party_full', lang), () => joinByCodeFlow(clean, 'party'));
            return;
          }
        }
      }
      showErrorCard(t('room_not_found', lang), () => joinByCodeFlow(clean, hintKind));
    }
  };

  const renderSetup = () => {
    attachPartyListener();
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="pl-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('play_title', lang)}</h2>
        </div>
      </header>
      <div class="sub-body">
        <div class="sub-scroll">
          <div class="grid-2">
            <button id="m-arena" class="ruleset-card ${state.mode === 'arena_strike' ? 'pro' : ''}" style="min-height:92px;">
              <strong>${t('mode_arena', lang)}</strong>
              <span style="font-size:11px;color:var(--muted)">${t('mode_arena_desc', lang)}</span>
            </button>
            <button id="m-sniper" class="ruleset-card ${state.mode === 'sniper_shooter' ? 'normal' : ''}" style="min-height:92px;">
              <strong>${t('mode_sniper', lang)}</strong>
              <span style="font-size:11px;color:var(--muted)">${t('mode_sniper_desc', lang)}</span>
            </button>
          </div>
          <div class="grid-2">
            <button id="n-single" class="btn ${state.network === 'single' ? 'btn-primary' : ''}">🔒 ${t('single_player', lang)}</button>
            <button id="n-multi" class="btn ${state.network === 'multi' ? 'btn-primary' : ''}">${t('multiplayer', lang)}</button>
          </div>
          <div id="pl-options"></div>
        </div>
        <div class="sub-scroll" id="pl-action-pane"></div>
      </div>
    `;

    const optHost = document.getElementById('pl-options');
    const actHost = document.getElementById('pl-action-pane');

    if (state.network === 'single') {
      optHost.innerHTML = `
        <div style="font-size:12px;color:#facc15;">🔒 ${t('rank_locked', lang)}</div>
        ${renderRulesetPickerHtml(state.ruleset, 'sp')}
        <div class="setting-row"><span>${t('difficulty', lang)}</span>
          <select id="sp-diff" class="select-field" style="width:auto;">
            ${['easy','normal','hard','extreme'].map((d) => `<option value="${d}" ${(state.difficulty===d || (d==='hard' && state.difficulty==='expert'))?'selected':''}>${t('diff_' + d, lang)}</option>`).join('')}
          </select>
        </div>
        <div style="font-size:12px;font-weight:700;color:var(--muted);">${t('map_label', lang)}</div>
        ${renderMapPickerHtml(state.mapId, 'sp')}
        ${state.mode === 'sniper_shooter' ? `
          <div class="setting-row"><span>Sniper Rifle</span>
            <select id="sp-sniper" class="select-field" style="width:auto;">
              <option value="falcon" ${(state.sniperWeapon||'skyline')==='falcon'?'selected':''}>Falcon (Light Scout • x2/x3.5)</option>
              <option value="skyline" ${(state.sniperWeapon||'skyline')==='skyline'?'selected':''}>Skyline (Balanced • x2.5/x5)</option>
              <option value="titan" ${(state.sniperWeapon||'skyline')==='titan'?'selected':''}>Titan (Heavy Cannon • x3/x6/x8)</option>
            </select>
          </div>
          <div class="setting-row"><span>${t('bot_count', lang)} (${state.botCount})</span>
            <input id="sp-bots" type="range" min="1" max="9" value="${state.botCount}">
          </div>
        ` : ''}
        <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span><input id="sp-one" type="checkbox" ${state.oneShot?'checked':''}></div>
      `;
      actHost.innerHTML = `
        <h3 style="margin:0">${state.mode === 'sniper_shooter' ? t('mode_sniper', lang) : t('mode_arena', lang)}</h3>
        <p style="color:var(--muted);font-size:13px">${t('map_label', lang)}: ${t('map_' + state.mapId, lang)} • ${state.ruleset === 'pro' ? t('ruleset_pro', lang) : t('ruleset_normal', lang)}</p>
        <button id="sp-start" class="btn btn-primary" style="margin-top:auto;">${t('start_match', lang)}</button>
      `;
      optHost.querySelectorAll('[data-rs-sp]').forEach((b) => {
        b.onclick = () => {
          state.ruleset = b.getAttribute('data-rs-sp');
          updateSave((sv) => { sv.ruleset = state.ruleset; });
          renderSetup();
        };
      });
      document.getElementById('sp-diff').onchange = (e) => { state.difficulty = e.target.value; };
      optHost.querySelectorAll('[data-map-sp]').forEach((b) => {
        b.onclick = () => { state.mapId = b.getAttribute('data-map-sp'); renderSetup(); };
      });
      const snipEl = document.getElementById('sp-sniper');
      if (snipEl) snipEl.onchange = (e) => { state.sniperWeapon = e.target.value; };
      const botsEl = document.getElementById('sp-bots');
      if (botsEl) botsEl.oninput = (e) => { state.botCount = Number(e.target.value); };
      document.getElementById('sp-one').onchange = (e) => { state.oneShot = e.target.checked; };
      document.getElementById('sp-start').onclick = () => {
        audio.playClick(1.2);
        launchMatch({
          mode: state.mode,
          ruleset: state.ruleset,
          mapId: state.mapId,
          seed: Math.floor(Math.random() * 999999),
          online: false,
          ranked: false,
          oneShot: state.oneShot,
          difficulty: state.difficulty,
          botCount: state.botCount,
          sniperWeapon: state.sniperWeapon || 'skyline'
        });
      };
    } else {
      optHost.innerHTML = `
        <div class="tab-row">
          <button data-q="ranked" class="btn ${state.queueType==='ranked'?'btn-pro active':''}">${t('q_ranked', lang)}</button>
          <button data-q="unranked" class="btn ${state.queueType==='unranked'?'btn-primary':''}">${t('q_unranked', lang)}</button>
          ${state.mode === 'arena_strike' ? `<button data-q="short" class="btn ${state.queueType==='short'?'btn-primary':''}">${t('q_short', lang)}</button>` : ''}
        </div>
        ${renderRulesetPickerHtml(state.ruleset, 'mp')}
        <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span><input id="mp-one" type="checkbox" ${state.oneShot?'checked':''}></div>
        <button id="mp-party" class="btn ${partyMgr.isActive() ? 'btn-primary' : ''}">
          ${partyMgr.isActive() ? `${t('open_party', lang)} (${partyMgr.members.length}/5)` : t('create_party', lang)}
        </button>
      `;
      actHost.innerHTML = `
        <button id="mp-solo" class="btn btn-primary">${t('solo_queue', lang)}</button>
        <div class="grid-2">
          <button id="mp-find-srv" class="btn">${t('find_server', lang)}</button>
          <button id="mp-create-srv" class="btn">${t('create_server', lang)}</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:auto;">
          <input id="mp-code" class="input-field" maxlength="8" placeholder="${t('enter_code', lang)}" style="margin:0;text-transform:uppercase;">
          <button id="mp-join" class="btn">${t('join_room', lang)}</button>
        </div>
      `;
      optHost.querySelectorAll('[data-q]').forEach((b) => {
        b.onclick = () => { state.queueType = b.getAttribute('data-q'); renderSetup(); };
      });
      optHost.querySelectorAll('[data-rs-mp]').forEach((b) => {
        b.onclick = () => {
          state.ruleset = b.getAttribute('data-rs-mp');
          updateSave((sv) => { sv.ruleset = state.ruleset; });
          renderSetup();
        };
      });
      document.getElementById('mp-one').onchange = (e) => { state.oneShot = e.target.checked; };
      document.getElementById('mp-party').onclick = () => openPartyView(!partyMgr.isActive());
      document.getElementById('mp-solo').onclick = () => startMatchmaking('queue');
      document.getElementById('mp-find-srv').onclick = openFindServerView;
      document.getElementById('mp-create-srv').onclick = openCreateServerView;
      document.getElementById('mp-join').onclick = () => joinByCodeFlow(document.getElementById('mp-code').value);
    }

    document.getElementById('pl-back').onclick = () => {
      audio.playClick(0.95);
      if (unsubParty) { unsubParty(); unsubParty = null; }
      screen.classList.add('hidden');
      onBack();
    };
    document.getElementById('m-arena').onclick = () => { state.mode = 'arena_strike'; renderSetup(); };
    document.getElementById('m-sniper').onclick = () => { state.mode = 'sniper_shooter'; if (state.queueType === 'short') state.queueType = 'unranked'; renderSetup(); };
    document.getElementById('n-single').onclick = () => { state.network = 'single'; renderSetup(); };
    document.getElementById('n-multi').onclick = () => { state.network = 'multi'; renderSetup(); };
  };

  const startMatchmaking = async (kind, targetOrCode = '', customOpts = null, partyId = null, manualStart = false, displayCode = '', rethrowOnFail = false) => {
    const freshSave = loadSave();
    const qOpts = customOpts ? {
      ...customOpts,
      ruleset: customOpts.ruleset || state.ruleset
    } : {
      mode: state.mode,
      ranked: state.queueType === 'ranked',
      shortGame: state.queueType === 'short',
      ruleset: state.ruleset,
      oneShot: state.oneShot,
      isPrivate: false
    };

    const showWaitScreen = (html) => {
      screen.classList.remove('hidden');
      screen.innerHTML = `<div class="card-panel" style="margin:auto;text-align:center;">${html}</div>`;
    };

    showWaitScreen(`<h3>${t('lobby_title', lang)}</h3><p>${t('joining_label', lang)}</p><button id="w-cancel" class="btn">${t('cancel', lang)}</button>`);
    document.getElementById('w-cancel').onclick = () => { net.leave(); renderSetup(); };

    try {
      await net.connect({ name: freshSave.username || 'Player', look: freshSave.character });
      let res;
      if (kind === 'create_server' || kind === 'party_private') {
        res = await net.createServerRoom(qOpts);
        if (kind === 'party_private' && partyMgr.isLeader) {
          partyMgr.launchWithParty({ action: 'room', roomCode: res.code, queueOpts: res.roomConfig, partyId: partyMgr.code });
        }
      } else if (kind === 'join_room') {
        res = await net.joinPrivateRoom(targetOrCode, qOpts, partyId);
      } else if (kind === 'join_host') {
        res = await net.joinByHostPeerId(targetOrCode, qOpts, displayCode, partyId);
      } else if (kind === 'party_public') {
        res = await net.join(qOpts, { partyId: partyMgr.code, partySize: partyMgr.members.length });
        if (partyMgr.isLeader && res.hostId) {
          partyMgr.launchWithParty({ action: 'host', hostPeerId: res.hostId, queueOpts: qOpts, partyId: partyMgr.code });
        }
      } else {
        res = await net.join(qOpts);
      }

      const effCfg = { ...qOpts, ...(net.roomConfig || {}), ...(res.roomConfig || {}) };
      const maxP = effCfg.maxPlayers || 10;
      const lobbyCode = res.code || effCfg.code || '';
      let waitSec = 15;
      let startTimer = 0;

      const updateWaitUi = (players) => {
        const count = players.length;
        const codeHtml = lobbyCode ? renderCodeActionsHtml(lobbyCode, t('lobby_code_label', lang), lang) : '';
        const rosterHtml = players.map((pl) => `
          <span style="padding:3px 8px;border-radius:8px;background:rgba(30,41,59,0.9);border:1px solid var(--panel-border);font-size:12px;">
            ${escHtml(pl.name)}${effCfg.mode === 'arena_strike' ? ` (${pl.team === 'sun' ? t('team_sun', lang) : t('team_moon', lang)})` : ''}
          </span>
        `).join('');
        const msg = manualStart
          ? (net.isHost() ? t('host_wait_hint', lang) : t('waiting_players', lang))
          : (count < 2 ? t('waiting_players', lang) : `${t('starting_in', lang)} ${waitSec}s`);

        showWaitScreen(`
          <h3>${escHtml(effCfg.name || t('lobby_title', lang))}</h3>
          <div style="font-size:22px;font-weight:800;margin:4px 0;">${count} / ${maxP}</div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:6px;">${effCfg.mode === 'sniper_shooter' ? t('mode_sniper', lang) : t('mode_arena', lang)} • ${t('map_' + (effCfg.mapId || 'yard'), lang)}</div>
          ${codeHtml}
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:8px 0;">${rosterHtml}</div>
          <p style="color:var(--muted);font-size:13px;">${msg}</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">
            <button id="w-cancel2" class="btn">${t('cancel', lang)}</button>
            <button id="w-bots" class="btn">${t('practice_bots', lang)}</button>
            ${net.isHost() ? `<button id="w-start-now" class="btn btn-primary">${t('start_match', lang)}</button>` : ''}
          </div>
        `);

        if (lobbyCode) wireCodeButtons(lobbyCode, 'room', lang);
        document.getElementById('w-cancel2').onclick = () => {
          clearInterval(startTimer);
          unsub();
          net.leave();
          if (partyMgr.isActive()) openPartyView();
          else renderSetup();
        };
        document.getElementById('w-bots').onclick = () => {
          clearInterval(startTimer);
          unsub();
          net.leave();
          launchMatch({ ...effCfg, mapId: effCfg.mapId || 'yard', seed: 1337, online: false, ranked: false, difficulty: 'normal', botCount: 9 });
        };
        const startNowBtn = document.getElementById('w-start-now');
        if (startNowBtn) {
          startNowBtn.onclick = () => {
            unsub();
            beginMatchAsHost();
          };
        }
      };

      const beginMatchAsHost = () => {
        clearInterval(startTimer);
        if (net.roomCode) peerDirectory.unregisterRoom(net.roomCode);
        const electedHostId = typeof net.electLowestPingHost === 'function' ? net.electLowestPingHost() : net.myId;
        const chosenMap = effCfg.mapId || maps[Math.floor(Math.random() * maps.length)].id;
        const seed = Math.floor(Math.random() * 999999);
        const roster = net.getRoster().map((p) => ({ ...p, isLocal: p.id === net.myId, isBot: false }));
        if (loadSave().settings.fillWithBots && roster.length < maxP) {
          let botIdx = 1;
          while (roster.length < maxP) {
            let team = `ffa_bot_${botIdx}`;
            if (effCfg.mode === 'arena_strike') {
              const sunC = roster.filter((x) => x.team === 'sun').length;
              const moonC = roster.filter((x) => x.team === 'moon').length;
              team = sunC <= moonC ? 'sun' : 'moon';
            }
            roster.push({
              id: `bot_${botIdx}`,
              name: `noob${botIdx}`,
              team,
              isLocal: false,
              isBot: true,
              look: { body: botIdx % 2 ? 'boy' : 'girl', skinTone: '#d8a47f', hairStyle: botIdx % 8, hairColor: '#1f2937', outfit: 'tactical_vest', outfitColor: '#334155', cap: 'none', helmet: 'tactical', glasses: 'none', mask: 'none', shoes: '#111827', backpack: 'none', aura: 'none' }
            });
            botIdx++;
          }
        }
        net.send({ type: 'start', mapId: chosenMap, seed, roster, hostPeerId: electedHostId });
        run3sCountdown({ ...effCfg, mapId: chosenMap, seed, online: true, players: roster });
      };

      const run3sCountdown = (cfg) => {
        clearInterval(startTimer);
        let cd = 3;
        const tickCd = () => {
          showWaitScreen(`<h2>${t('starting_in', lang)} ${cd}...</h2><p>${t('map_' + (cfg.mapId || 'yard'), lang)}</p>`);
          if (cd <= 0) {
            clearInterval(cdTimer);
            launchMatch(cfg);
          }
          cd--;
        };
        tickCd();
        const cdTimer = setInterval(tickCd, 1000);
      };

      const unsub = net.onLobbyUpdate((evt) => {
        if (evt.type === 'roster') {
          updateWaitUi(evt.players);
          if (!manualStart && evt.players.length >= maxP && net.isHost()) {
            unsub();
            beginMatchAsHost();
          }
        } else if (evt.type === 'start') {
          unsub();
          const roster = evt.payload.roster.map((p) => ({ ...p, isLocal: p.id === net.myId }));
          run3sCountdown({ ...effCfg, mapId: evt.payload.mapId, seed: evt.payload.seed, online: true, players: roster });
        }
      });

      updateWaitUi(net.getRoster());
      if (!manualStart) {
        startTimer = setInterval(() => {
          const r = net.getRoster();
          if (r.length >= 2) {
            waitSec--;
            updateWaitUi(r);
            if (waitSec <= 0 && net.isHost()) {
              unsub();
              beginMatchAsHost();
            }
          }
        }, 1000);
      }
    } catch (err) {
      if (rethrowOnFail && err && (err.message === 'room_not_found' || err.message === 'room_full')) {
        throw err;
      }
      const errMsg = err && err.message === 'room_full' ? t('room_full', lang)
        : err && err.message === 'room_not_found' ? t('room_not_found', lang)
        : t('online_unavail', lang);
      showErrorCard(errMsg, () => startMatchmaking(kind, targetOrCode, customOpts, partyId, manualStart, displayCode), qOpts);
    }
  };

  if (initialInvite && initialInvite.code) {
    joinByCodeFlow(initialInvite.code, initialInvite.kind);
  } else {
    renderSetup();
  }
}

// ===== src/ui/mainMenu.js =====
// Main Menu wiring Play, Character, Weapons, Settings, Stats, and Install button.

let activePreview = null;
let pwaInstallReady = false;
let pendingInvite = null;

function consumeUrlInvite() {
  try {
    const sp = new URLSearchParams(window.location.search);
    const party = sp.get('party');
    const room = sp.get('room');
    if (party) {
      window.history?.replaceState?.(null, '', window.location.pathname);
      return { kind: 'party', code: party };
    }
    if (room) {
      window.history?.replaceState?.(null, '', window.location.pathname);
      return { kind: 'room', code: room };
    }
  } catch (_) {}
  return null;
}

window.addEventListener('installable', () => {
  pwaInstallReady = true;
  const btn = document.getElementById('btn-install');
  if (btn) btn.classList.remove('hidden');
});

function isIosSafari() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
}

function showMainMenu(onReplayTutorial) {
  const screen = document.getElementById('screen-menu');
  const save = loadSave();
  const lang = save.language;
  const rank = getRankInfo(save.ranks.arena);

  screen.classList.remove('hidden');
  applyTheme(save.settings.theme, save.settings.menuBg);
  applyHudScale(save.settings.hudScale);
  applyLanguage(lang);

  const bk = window.ArenaBackend;
  const vstate = bk ? bk.getVerificationState() : null;
  const banner = getGmailBannerInfo(vstate, lang);
  const showInstallBtn = pwaInstallReady || typeof window.installApp === 'function';
  const iosHint = isIosSafari() ? `<span class="ios-hint">${t('ios_install_hint', lang)}</span>` : '';

  screen.innerHTML = `
    <header class="menu-topbar">
      <div class="menu-top-left">
        <span class="brand-tag" style="padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid var(--panel-border);">ARENA STRIKE</span>
        <button id="btn-lang" class="btn btn-ghost">${lang === 'ar' ? 'EN' : 'العربية'}</button>
        <button id="btn-dl-zip" class="btn btn-ghost" title="Download Code ZIP" style="font-size:12px;">📥 ZIP</button>
        ${showInstallBtn ? `<button id="btn-install" class="btn btn-primary ${pwaInstallReady ? '' : 'hidden'}">${t('install_app', lang)}</button>` : ''}
        ${iosHint}
      </div>
      <div class="menu-top-right">
        <div class="profile-badge">
          ${renderRankBadgeSvg(rank, 32)}
          <div>
            <div style="font-weight:800;font-size:14px">${escHtml(save.username || 'Player')}</div>
            <div style="font-size:11px;color:var(--muted)">${t(rank.tier.nameKey, lang)} ${rank.division}</div>
          </div>
        </div>
      </div>
    </header>
    ${banner ? `
      <div id="gmail-reminder-banner" class="verify-banner ${banner.urgency}" role="button" tabindex="0">
        <span>${escHtml(banner.msg)}</span>
        <span class="verify-banner-action">${escHtml(banner.action)}</span>
      </div>
    ` : ''}

    <div class="menu-body">
      <nav class="menu-nav">
        <button id="nav-play" class="btn btn-primary">${t('menu_play', lang)}</button>
        <button id="nav-character" class="btn">${t('menu_character', lang)}</button>
        <button id="nav-weapons" class="btn">${t('menu_weapons', lang)}</button>
        <button id="nav-settings" class="btn">${t('menu_settings', lang)}</button>
        <button id="nav-stats" class="btn">${t('menu_stats', lang)}</button>
      </nav>
      <div class="menu-stage">
        <div id="stage-canvas-host" style="width:100%;height:100%"></div>
        <div class="stage-caption">${t('preview_label', lang)} • ${save.equippedPrimary.toUpperCase()}</div>
      </div>
    </div>
  `;

  if (activePreview) activePreview.stop();
  activePreview = new MenuPreview(document.getElementById('stage-canvas-host'), save, 'character');
  activePreview.start();

  const leaveTo = (openFn) => {
    audio.playClick(1.05);
    if (activePreview) activePreview.stop();
    screen.classList.add('hidden');
    openFn(() => showMainMenu(onReplayTutorial), onReplayTutorial);
  };

  const remBanner = document.getElementById('gmail-reminder-banner');
  if (remBanner) {
    remBanner.onclick = () => leaveTo((backFn, repFn) => showSettingsScreen(backFn, repFn, 'account'));
  }

  document.getElementById('btn-lang').onclick = () => {
    audio.playClick(1.0);
    updateSave((s) => { s.language = s.language === 'ar' ? 'en' : 'ar'; });
    showMainMenu(onReplayTutorial);
  };

  const dlZipBtn = document.getElementById('btn-dl-zip');
  if (dlZipBtn) {
    dlZipBtn.onclick = () => {
      audio.playClick(1.0);
      dlZipBtn.textContent = '📥 ...';
      fetch('./arena-strike-lite.zip')
        .then((r) => r.blob())
        .then((b) => {
          const u = URL.createObjectURL(b);
          const a = document.createElement('a');
          a.href = u;
          a.download = 'arena-strike.zip';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(u), 15000);
          dlZipBtn.textContent = '📥 Done!';
          setTimeout(() => { dlZipBtn.textContent = '📥 ZIP'; }, 2000);
        })
        .catch(() => {
          window.location.href = './arena-strike-lite.zip';
          dlZipBtn.textContent = '📥 ZIP';
        });
    };
  }

  const installBtn = document.getElementById('btn-install');
  if (installBtn) {
    installBtn.onclick = () => {
      audio.playClick(1.1);
      if (typeof window.installApp === 'function') window.installApp();
    };
  }

  document.getElementById('nav-play').onclick = () => leaveTo(showPlayMenu);
  document.getElementById('nav-character').onclick = () => leaveTo(showCharacterScreen);
  document.getElementById('nav-weapons').onclick = () => leaveTo(showWeaponsScreen);
  document.getElementById('nav-settings').onclick = () => leaveTo(showSettingsScreen);
  document.getElementById('nav-stats').onclick = () => leaveTo(showStatsScreen);

  if (vstate && vstate.expired) {
    showVerifyBlockScreen(() => showMainMenu(onReplayTutorial));
    return;
  }

  if (pendingInvite) {
    const inv = pendingInvite;
    pendingInvite = null;
    leaveTo((onBackFn) => showPlayMenu(onBackFn, inv));
  }
}

// ===== src/main.js =====
// Arena Strike entry point (Phases 0-6).

function boot() {
  pendingInvite = consumeUrlInvite();
  const save = loadSave();
  applyLanguage(save.language);
  applyTheme(save.settings.theme, save.settings.menuBg);
  audio.attachUnlock();
  audio.setVolumes(save.settings);
  initViewport(() => loadSave().settings.hudScale);
  detectMaxRefreshRate();
  HDPackManager.warmMemoryIfEnabled(Boolean(save.settings.hdPackEnabled));
  if (save.settings.detectedDevice) {
    deviceDetectionInfo = save.settings.detectedDevice;
  } else {
    // Run silent 3-second device detection + benchmark automatically on first boot without blocking startup.
    setTimeout(() => {
      detectDeviceAndRecommend(true).then((info) => {
        updateSave((sv) => {
          if (!sv.settings.detectedDevice) {
            sv.settings.detectedDevice = info;
            sv.settings.graphicsQuality = info.preset;
            sv.settings.fpsTarget = info.recommendedFps;
            sv.settings.adaptiveQuality = info.preset === 'low' || info.preset === 'medium';
            sv.settings.customGfx = { ...GRAPHICS_PRESETS[info.preset] };
          }
        });
      }).catch(() => {});
    }, 800);
  }

  window.addEventListener('beforeunload', () => {
    peerDirectory.releaseIfOwned();
    partyMgr.leaveParty();
  });

  const openMenu = () => {
    showMainMenu(() => {
      runFirstRunFlow(openMenu, true);
    });
    if (window.ArenaBackend && typeof window.ArenaBackend.resumeSessionIfOnline === 'function') {
      window.ArenaBackend.resumeSessionIfOnline(
        () => loadSave(),
        (cloudProfile) => {
          applyCloudProfileToSave(cloudProfile);
          if (!document.getElementById('screen-menu').classList.contains('hidden')) {
            showMainMenu(() => runFirstRunFlow(openMenu, true));
          }
        }
      );
    }
  };

  if (window.ArenaBackend && typeof window.ArenaBackend.onAuthChange === 'function') {
    window.ArenaBackend.onAuthChange((_sess, vs) => {
      if (vs && vs.expired && !document.getElementById('screen-menu').classList.contains('hidden')) {
        showVerifyBlockScreen(openMenu);
      }
    });
  }

  runLoadingScreen(save.language, () => {
    const current = loadSave();
    const hasSession = Boolean(window.ArenaBackend && window.ArenaBackend.getSession());
    if (!current.firstRunDone && !hasSession) {
      runFirstRunFlow(openMenu);
    } else {
      openMenu();
    }
  });
}

window.addEventListener('DOMContentLoaded', boot);


})();
