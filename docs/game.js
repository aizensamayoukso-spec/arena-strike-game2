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
  whisper: {
    recoverySpeed: 12.2,
    pistolRamp: true,
    pattern: [
      [0.24, 0.00], [0.38, -0.04], [0.72, 0.08], [1.05, -0.10], [1.38, 0.14], [1.62, -0.18]
    ]
  },
  wasp: {
    recoverySpeed: 10.8,
    pattern: [
      [0.62, 0.05], [0.75, 0.09], [0.88, -0.08], [0.95, 0.16], [0.90, -0.32],
      [0.82, 0.55], [0.78, -0.68], [0.74, 0.72], [0.70, -0.78]
    ]
  },
  cobalt: {
    recoverySpeed: 6.8,
    pistolRamp: true,
    pattern: [
      [1.45, 0.00], [2.25, 0.10], [3.40, -0.22], [4.35, 0.36], [4.95, -0.45]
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
  pulse: {
    recoverySpeed: 10.8,
    pattern: [
      [0.65, 0.03], [0.85, -0.06], [1.10, 0.10], [0.92, -0.18], [1.05, 0.24], [1.15, -0.26]
    ]
  },
  vanguard: {
    recoverySpeed: 9.8,
    pistolRamp: true,
    pattern: [
      [1.05, 0.02], [1.35, -0.06], [1.65, 0.12], [1.85, -0.18], [1.95, 0.24]
    ]
  },
  specter: {
    recoverySpeed: 10.2,
    pattern: [
      [0.95, 0.04], [1.10, 0.06], [1.22, 0.09], [1.28, -0.10], [1.20, -0.24],
      [0.95, -0.85], [0.80, -1.05], [0.72, 1.08], [0.68, 1.18], [0.62, -1.12]
    ]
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
  anvil: {
    recoverySpeed: 8.2,
    pattern: [
      [1.55, 0.10], [1.78, 0.14], [1.95, 0.18], [2.05, -0.22], [1.90, -0.40],
      [1.25, -1.35], [1.05, -1.60], [0.92, 1.55], [0.86, 1.80], [0.80, -1.72]
    ]
  },
  falcon: {
    recoverySpeed: 8.5,
    pattern: [[2.6, 0.08], [2.9, -0.14]]
  },
  viper: {
    recoverySpeed: 7.4,
    pattern: [[2.95, 0.06], [3.35, -0.16], [3.65, 0.22]]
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
  very_very_low: {
    id: 'very_very_low',
    renderScale: 0.42,
    minLongEdge: 480,
    maxLongEdge: 640,
    maxTexSize: 256,
    textureQuality: 'low',
    shadows: 'off',
    antialias: false,
    flatShading: true,
    viewDistance: 85,
    particles: 'off',
    effects: 'low',
    weaponModelQuality: 'low',
    aiStagger: 3,
    maxVoices: 8
  },
  very_low: {
    id: 'very_low',
    renderScale: 0.55,
    minLongEdge: 640,
    maxLongEdge: 854,
    maxTexSize: 512,
    textureQuality: 'low',
    shadows: 'blob',
    antialias: false,
    flatShading: true,
    viewDistance: 105,
    particles: 'low',
    effects: 'low',
    weaponModelQuality: 'low',
    aiStagger: 2,
    maxVoices: 10
  },
  low: {
    id: 'low',
    renderScale: 0.68,
    minLongEdge: 640,
    maxLongEdge: 1120,
    maxTexSize: 512,
    textureQuality: 'low',
    shadows: 'blob',
    antialias: false,
    flatShading: false,
    viewDistance: 120,
    particles: 'low',
    effects: 'low',
    weaponModelQuality: 'low',
    aiStagger: 2,
    maxVoices: 12
  },
  medium: {
    id: 'medium',
    renderScale: 0.88,
    minLongEdge: 960,
    maxLongEdge: 1600,
    maxTexSize: 1024,
    textureQuality: 'medium',
    shadows: 'blob',
    antialias: true,
    flatShading: false,
    viewDistance: 170,
    particles: 'medium',
    effects: 'medium',
    weaponModelQuality: 'medium',
    aiStagger: 1,
    maxVoices: 16
  },
  high: {
    id: 'high',
    renderScale: 1.00,
    minLongEdge: 1280,
    maxLongEdge: 2240,
    maxTexSize: 2048,
    textureQuality: 'high',
    shadows: 'blob',
    antialias: true,
    flatShading: false,
    viewDistance: 220,
    particles: 'high',
    effects: 'high',
    weaponModelQuality: 'high',
    aiStagger: 1,
    maxVoices: 20
  },
  ultra: {
    id: 'ultra',
    renderScale: 1.25,
    minLongEdge: 1600,
    maxLongEdge: 2560,
    maxTexSize: 2048,
    textureQuality: 'ultra',
    shadows: 'soft',
    antialias: true,
    flatShading: false,
    viewDistance: 260,
    particles: 'high',
    effects: 'high',
    weaponModelQuality: 'high',
    aiStagger: 1,
    maxVoices: 24
  }
};

const GRAPHICS_PRESET_ORDER = ['very_very_low', 'very_low', 'low', 'medium', 'high', 'ultra', 'custom'];

const RESOLUTION_OPTIONS = [
  { id: 'auto', label: 'Auto (Preset)', longEdge: 0 },
  { id: '360p', label: '360p (640×360)', longEdge: 640 },
  { id: '480p', label: '480p (854×480)', longEdge: 854 },
  { id: '540p', label: '540p (960×540)', longEdge: 960 },
  { id: '720p', label: '720p (1280×720)', longEdge: 1280 },
  { id: '900p', label: '900p (1600×900)', longEdge: 1600 },
  { id: '1080p', label: '1080p (1920×1080)', longEdge: 1920 },
  { id: '1440p', label: '2K (2560×1440)', longEdge: 2560 },
  { id: '2160p', label: '4K (3840×2160)', longEdge: 3840 },
  { id: 'native', label: 'Native (Display)', longEdge: -1 }
];

const FPS_CAPS = [30, 45, 60, 90, 120, 0]; // 0 = Unlimited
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

function getDeviceMemoryBudgets() {
  const mem = Number(navigator.deviceMemory) || 0;
  const isDesktop = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches && Math.max(window.screen?.width || 0, window.innerWidth || 0) >= 1024;
  if (mem > 0 && mem <= 2) return { jsBudgetMB: 210, texBudgetMB: 110, maxCachedTextures: 10, tier: 'tiny' };
  if (mem > 0 && mem <= 3) return { jsBudgetMB: 260, texBudgetMB: 145, maxCachedTextures: 14, tier: 'low' };
  if (mem > 0 && mem <= 4 && !isDesktop) return { jsBudgetMB: 420, texBudgetMB: 220, maxCachedTextures: 24, tier: 'mid' };
  if (mem >= 8 || (isDesktop && mem >= 6)) return { jsBudgetMB: 1200, texBudgetMB: 560, maxCachedTextures: 64, tier: 'high' };
  return { jsBudgetMB: 720, texBudgetMB: 360, maxCachedTextures: 40, tier: 'high' };
}

function showTransientToast(msg, durationMs = 4200) {
  try {
    let el = document.getElementById('as-mem-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'as-mem-toast';
      el.className = 'as-mem-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, durationMs);
  } catch (_) {}
}

function runTenSecondBenchmark(onProgress, abortSignal) {
  // ~10s stepped benchmark testing GPU fill/shader load + CPU math to pick the highest stable preset.
  const stages = [
    { preset: 'very_very_low', label: 'Very Very Low', width: 384, height: 216, quads: 16, trigOps: 1500, targetFps: 30 },
    { preset: 'very_low', label: 'Very Low', width: 512, height: 288, quads: 28, trigOps: 3000, targetFps: 30 },
    { preset: 'low', label: 'Low', width: 640, height: 360, quads: 42, trigOps: 4500, targetFps: 30 },
    { preset: 'medium', label: 'Medium', width: 960, height: 540, quads: 72, trigOps: 8000, targetFps: 45 },
    { preset: 'high', label: 'High', width: 1280, height: 720, quads: 120, trigOps: 13000, targetFps: 50 },
    { preset: 'ultra', label: 'Ultra', width: 1600, height: 900, quads: 190, trigOps: 20000, targetFps: 55 }
  ];
  const stageMs = 1600;
  const totalMs = stages.length * stageMs;
  return new Promise((resolve) => {
    const start = performance.now();
    let stageIdx = 0;
    let stageStart = start;
    let last = start;
    let stageTimes = [];
    const results = [];

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    let gl = null;
    let ctx = null;
    let glProg = null;
    let glBuf = null;
    try {
      gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: false }) ||
           canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
      if (gl) {
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}');
        gl.compileShader(vs);
        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, 'precision mediump float;uniform float t;void main(){vec2 uv=gl_FragCoord.xy/1000.0;float v=sin(uv.x*14.0+t)*cos(uv.y*12.0-t);gl_FragColor=vec4(0.2+0.4*v,0.4+0.3*v,0.65,1.0);}');
        gl.compileShader(fs);
        glProg = gl.createProgram();
        gl.attachShader(glProg, vs); gl.attachShader(glProg, fs);
        gl.linkProgram(glProg);
        gl.useProgram(glProg);
        glBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(glProg, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
    } catch (_) { gl = null; }
    if (!gl) {
      try { ctx = canvas.getContext('2d'); } catch (_) {}
    }

    const cleanup = () => {
      try {
        if (gl) {
          const ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        }
      } catch (_) {}
    };

    const tick = (now) => {
      if (abortSignal && abortSignal.aborted) {
        cleanup();
        resolve({ aborted: true, results });
        return;
      }
      const st = stages[stageIdx];
      if (canvas.width !== st.width || canvas.height !== st.height) {
        canvas.width = st.width;
        canvas.height = st.height;
        if (gl) gl.viewport(0, 0, st.width, st.height);
      }
      const frameMs = now - last;
      last = now;
      if (stageTimes.length > 0 || (now - stageStart) > 80) stageTimes.push(frameMs);

      let acc = 0;
      for (let i = 0; i < st.trigOps; i++) {
        acc += Math.sin(i * 0.017 + now * 0.002) * Math.cos(i * 0.013);
      }
      if (gl && glProg) {
        const uT = gl.getUniformLocation(glProg, 't');
        gl.uniform1f(uT, (now * 0.001) + (acc % 3.14));
        const passes = Math.max(1, Math.min(8, Math.round(st.quads / 24)));
        for (let q = 0; q < passes; q++) {
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      } else if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, st.width, st.height);
        for (let q = 0; q < Math.min(80, st.quads); q++) {
          ctx.fillStyle = q % 2 ? 'rgba(56,189,248,0.22)' : 'rgba(245,158,11,0.18)';
          ctx.fillRect((q * 19 + Math.floor(Math.abs(acc))) % Math.max(1, st.width - 40), (q * 13) % Math.max(1, st.height - 40), 48, 36);
        }
      }

      const elapsed = now - start;
      const stageElapsed = now - stageStart;
      const liveFps = frameMs > 0 ? Math.min(240, Math.round(1000 / Math.max(4, frameMs))) : 60;
      if (onProgress) {
        onProgress({
          pct: Math.min(100, Math.round((elapsed / totalMs) * 100)),
          stageLabel: st.label,
          stageIndex: stageIdx + 1,
          totalStages: stages.length,
          liveFps,
          elapsedSec: Math.min(10, (elapsed / 1000)).toFixed(1)
        });
      }

      if (stageElapsed >= stageMs) {
        const clean = stageTimes.slice(1).filter((v) => v > 1 && v < 250);
        const avgMs = clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : 16.7;
        const fps = Number((1000 / Math.max(4, avgMs)).toFixed(1));
        results.push({ preset: st.preset, label: st.label, avgMs: Number(avgMs.toFixed(1)), fps, targetFps: st.targetFps });
        stageIdx++;
        stageStart = now;
        stageTimes = [];
        if (stageIdx >= stages.length) {
          cleanup();
          // Pick highest preset holding its target FPS (with 8% margin)
          let picked = results[0];
          for (let i = 0; i < results.length; i++) {
            if (results[i].fps >= results[i].targetFps * 0.92) picked = results[i];
          }
          resolve({ aborted: false, results, picked, avgMs: picked.avgMs, fps: picked.fps });
          return;
        }
      }
      requestAnimationFrame(tick);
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
    const isDesktop = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches && Math.max(window.screen?.width || 0, window.innerWidth || 0) >= 1024;
    const hz = await detectMaxRefreshRate();
    const bench = withBenchmark ? await runSilentBenchmark(2600) : { avgMs: 16.7, p95Ms: 16.7, frames: 60, score: 80 };

    // Hardware + GPU + benchmark heuristic (Go-edition, PowerVR GE8320, and desktop 2K/4K aware)
    const glLow = gpu.toLowerCase();
    const isVeryWeakGpu = /powervr\s*(rogue\s*)?ge8|ge8320|ge8100|mali-400|mali-450|mali-t|mali-g31|adreno\s*(\(tm\)\s*)?(3|4|50[0-9])|swiftshader|llvmpipe/i.test(glLow);
    const isGoEdition = !isDesktop && ((mem > 0 && mem <= 2) || (isVeryWeakGpu && mem <= 3) || /android\s+.*go|sm-a0|infinix\s*smart\s*8/i.test(navigator.userAgent || ''));
    const longPx = Math.max(screenW, screenH);
    const shortPx = Math.min(screenW, screenH);
    let score = 0;
    if (cores >= 8) score += 28;
    else if (cores >= 6) score += 20;
    else if (cores >= 4) score += 12;
    else score += 4;

    if (mem >= 8) score += 28;
    else if (mem >= 6) score += 20;
    else if (mem >= 4) score += 14;
    else if (mem >= 3) score += 7;
    else score += 2;

    if (/rtx|gtx 16|gtx 10[78]|radeon rx|apple m[1-9]|apple gpu|adreno \(tm\) 7|adreno 7|immortalis|mali-g7[789]|mali-g71|mali-g72|xclipse/i.test(glLow)) score += 32;
    else if (/adreno \(tm\) 6|adreno 6|mali-g7|mali-g6|iris|intel arc|radeon|gtx|mx[345]/i.test(glLow)) score += 20;
    else if (isVeryWeakGpu) score += 3;
    else if (/adreno \(tm\) 5|adreno 5|mali-g5|powervr/i.test(glLow)) score += 6;
    else score += (isDesktop ? 18 : 12);

    if (bench.avgMs <= 11.5) score += 18;
    else if (bench.avgMs <= 18.5) score += 12;
    else if (bench.avgMs <= 26) score += 6;
    else if (bench.avgMs <= 36) score += 2;

    if (isGoEdition || (isVeryWeakGpu && shortPx >= 700 && longPx >= 1500)) score = Math.min(score, 26);

    let preset = 'medium';
    if (isGoEdition && (isVeryWeakGpu || bench.avgMs > 24)) preset = 'very_very_low';
    else if (isGoEdition || score < 28) preset = 'very_low';
    else if (score >= 82) preset = 'ultra';
    else if (score >= 60) preset = 'high';
    else if (score >= 42) preset = 'medium';
    else preset = 'low';

    const isWeakPreset = preset === 'very_very_low' || preset === 'very_low' || preset === 'low';
    const recommendedFps = hz >= 120 && !isWeakPreset ? 120
      : hz >= 90 && !isWeakPreset ? 90
      : isWeakPreset ? 30
      : 60;

    let recommendedResPreset = 'auto';
    if (preset === 'very_very_low') recommendedResPreset = '360p';
    else if (preset === 'very_low') recommendedResPreset = '480p';
    else if (preset === 'ultra' && longPx >= 3200 && isDesktop) recommendedResPreset = '2160p';
    else if ((preset === 'ultra' || preset === 'high') && longPx >= 2400 && isDesktop) recommendedResPreset = '1440p';

    const budget = getDeviceMemoryBudgets();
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
    if (isDesktop) parts.push('PC');

    deviceDetectionInfo = {
      label: parts.join(' · '),
      model,
      gpu: shortGpu || gpu,
      cores,
      mem,
      isDesktop,
      screenW,
      screenH,
      hz,
      bench,
      score,
      preset,
      recommendedFps,
      recommendedResPreset,
      memoryBudgetMB: budget.jsBudgetMB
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
  medium: { id: 'medium', nameKey: 'armor_medium', price: 700, amount: 35, absorb: 0.6 },
  heavy: { id: 'heavy', nameKey: 'armor_heavy', price: 1000, amount: 50, absorb: 0.6 }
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
  whisper: {
    id: 'whisper', name: 'Whisper', category: 'sidearm', slot: 2,
    price: 450, fireMode: 'semi', magSize: 14, reserve: 56,
    damage: { head: 96, body: 28, leg: 22 },
    fireInterval: 0.145, reloadTime: 1.55, moveSpeedMult: 1.0,
    penetration: 0.45, scopeZooms: [1.0], killBonus: 0, silenced: true,
    spread: { still: 0, walk: 0.30, run: 3.1, air: 5.8 },
    falloff: { start: 22, end: 48, minMult: 0.66 },
    silhouette: 'pistol_silenced'
  },
  wasp: {
    id: 'wasp', name: 'Wasp', category: 'sidearm', slot: 2,
    price: 650, fireMode: 'auto', magSize: 20, reserve: 80,
    damage: { head: 62, body: 18, leg: 15 },
    fireInterval: 0.088, reloadTime: 1.85, moveSpeedMult: 0.99,
    penetration: 0.42, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0.32, walk: 0.62, run: 4.9, air: 7.4 },
    falloff: { start: 15, end: 36, minMult: 0.50 },
    silhouette: 'pistol_auto'
  },
  cobalt: {
    id: 'cobalt', name: 'Cobalt', category: 'sidearm', slot: 2,
    price: 750, fireMode: 'semi', magSize: 6, reserve: 24,
    damage: { head: 210, body: 78, leg: 60 },
    fireInterval: 0.54, reloadTime: 2.25, moveSpeedMult: 0.96,
    penetration: 0.55, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0.55, run: 5.4, air: 8.8 },
    falloff: { start: 34, end: 72, minMult: 0.78 },
    silhouette: 'pistol_revolver'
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
  pulse: {
    id: 'pulse', name: 'Pulse', category: 'rifle', slot: 1,
    price: 2350, fireMode: 'burst3', magSize: 24, reserve: 72,
    damage: { head: 112, body: 29, leg: 23 },
    fireInterval: 0.34, burstGap: 0.055, reloadTime: 2.15, equipTime: 0.72, moveSpeedMult: 0.92,
    penetration: 0.5, scopeZooms: [1.0, 1.35], killBonus: 0,
    spread: { still: 0.05, walk: 0.38, run: 3.9, air: 6.8 },
    falloff: { start: 30, end: 68, minMult: 0.74 },
    silhouette: 'rifle_burst'
  },
  vanguard: {
    id: 'vanguard', name: 'Vanguard', category: 'rifle', slot: 1,
    price: 2150, fireMode: 'semi', magSize: 12, reserve: 48,
    damage: { head: 165, body: 55, leg: 44 },
    fireInterval: 0.27, reloadTime: 2.2, equipTime: 0.75, moveSpeedMult: 0.90,
    penetration: 0.6, scopeZooms: [1.0, 1.5], killBonus: 0,
    spread: { still: 0, walk: 0.42, run: 4.8, air: 7.5 },
    falloff: { start: 42, end: 90, minMult: 0.85 },
    silhouette: 'rifle_marksman'
  },
  specter: {
    id: 'specter', name: 'Specter', category: 'rifle', slot: 1,
    price: 2900, fireMode: 'auto', magSize: 30, reserve: 90,
    damage: { head: 156, body: 35, leg: 28 },
    fireInterval: 0.095, reloadTime: 2.25, equipTime: 0.78, moveSpeedMult: 0.91,
    penetration: 0.5, scopeZooms: [1.0, 1.35], killBonus: 0, silenced: true,
    spread: { still: 0, walk: 0.36, run: 3.8, air: 6.5 },
    falloff: { start: 26, end: 62, minMult: 0.75 },
    silhouette: 'rifle_silenced'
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
  anvil: {
    id: 'anvil', name: 'Anvil', category: 'rifle', slot: 1,
    price: 3150, fireMode: 'auto', magSize: 24, reserve: 72,
    damage: { head: 265, body: 44, leg: 35 },
    fireInterval: 0.125, reloadTime: 2.45, equipTime: 0.85, moveSpeedMult: 0.87,
    penetration: 0.65, scopeZooms: [1.0, 1.4], killBonus: 0,
    spread: { still: 0.04, walk: 0.48, run: 4.6, air: 7.6 },
    falloff: { start: 40, end: 85, minMult: 0.86 },
    silhouette: 'rifle_heavy'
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
  viper: {
    id: 'viper', name: 'Viper', category: 'sniper', slot: 1,
    price: 3100, fireMode: 'semi', magSize: 10, reserve: 20,
    damage: { head: 260, body: 112, leg: 88 },
    fireInterval: 0.58, reloadTime: 2.6, equipTime: 0.72, moveSpeedMult: 0.85,
    penetration: 0.58, scopeZooms: [1.0, 2.0, 4.0], killBonus: 100,
    spread: { still: 0, walk: 0.42, run: 7.2, air: 11.0 },
    falloff: { start: 80, end: 145, minMult: 0.94 },
    silhouette: 'sniper_semi'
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
  },
  spike: {
    id: 'spike', name: 'Spike', category: 'utility', slot: 4, modeOnly: true,
    price: 0, fireMode: 'utility', magSize: 0, reserve: 0,
    damage: { head: 0, body: 0, leg: 0 },
    fireInterval: 0.5, reloadTime: 0, equipTime: 0.25, moveSpeedMult: 1.0,
    penetration: 0, scopeZooms: [1.0], killBonus: 0,
    spread: { still: 0, walk: 0, run: 0, air: 0 },
    falloff: { start: 1, end: 1, minMult: 0 },
    silhouette: 'knife'
  }
};

const SPIKE_CONFIG = {
  BUY_TIME: 25,
  ROUND_TIME: 100,
  FUSE_TIME: 45,
  PLANT_TIME: 4.0,
  DEFUSE_TIME: 7.0,
  HALF_DEFUSE_TIME: 3.5,
  PLANT_RADIUS: 4.2,
  DEFUSE_RADIUS: 2.8,
  PICKUP_RADIUS: 2.3,
  PLANT_BONUS_CREDITS: 300
};

function actorLoadoutValue(actor) {
  if (!actor) return 0;
  let val = 0;
  if (actor.primaryId && WEAPONS[actor.primaryId]) val += WEAPONS[actor.primaryId].price || 0;
  if (actor.sidearmId && actor.sidearmId !== 'pop' && WEAPONS[actor.sidearmId]) val += WEAPONS[actor.sidearmId].price || 0;
  if (actor.armorId === 'heavy') val += 1000;
  else if (actor.armorId === 'medium') val += 700;
  else if (actor.armorId === 'light') val += 400;
  else if ((actor.armor || 0) >= 40) val += 1000;
  else if ((actor.armor || 0) >= 30) val += 700;
  else if ((actor.armor || 0) >= 20) val += 400;
  return val;
}

function makeSpikeMapPreviewDataUri(title, sitesText, accentHex, wallHex, groundHex, isNight = false) {
  const skyTop = isNight ? '#070b18' : '#1e3a5f';
  const skyBot = isNight ? '#1e293b' : groundHex;
  const labelCol = isNight ? '#f8fafc' : '#fefce8';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${skyTop}"/><stop offset="100%" stop-color="${skyBot}"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <rect x="48" y="64" width="544" height="232" rx="14" fill="${groundHex}" fill-opacity="0.72" stroke="${accentHex}" stroke-width="3"/>
    <rect x="130" y="96" width="90" height="168" fill="${wallHex}" opacity="0.82"/>
    <rect x="275" y="132" width="90" height="96" fill="${wallHex}" opacity="0.78"/>
    <rect x="420" y="96" width="90" height="168" fill="${wallHex}" opacity="0.82"/>
    <rect x="220" y="168" width="200" height="24" fill="${accentHex}" opacity="0.35"/>
    <circle cx="96" cy="180" r="24" fill="${accentHex}" fill-opacity="0.28" stroke="${accentHex}" stroke-width="3"/>
    <text x="96" y="187" font-family="sans-serif" font-size="22" font-weight="900" fill="${labelCol}" text-anchor="middle">A</text>
    ${sitesText.includes('B') ? `<circle cx="320" cy="84" r="22" fill="${accentHex}" fill-opacity="0.28" stroke="${accentHex}" stroke-width="3"/><text x="320" y="91" font-family="sans-serif" font-size="20" font-weight="900" fill="${labelCol}" text-anchor="middle">B</text>` : ''}
    ${sitesText.includes('C') ? `<circle cx="544" cy="180" r="24" fill="${accentHex}" fill-opacity="0.28" stroke="${accentHex}" stroke-width="3"/><text x="544" y="187" font-family="sans-serif" font-size="22" font-weight="900" fill="${labelCol}" text-anchor="middle">C</text>` : `<circle cx="544" cy="180" r="24" fill="${accentHex}" fill-opacity="0.28" stroke="${accentHex}" stroke-width="3"/><text x="544" y="187" font-family="sans-serif" font-size="22" font-weight="900" fill="${labelCol}" text-anchor="middle">B</text>`}
    <text x="320" y="330" font-family="sans-serif" font-size="24" font-weight="900" letter-spacing="4" fill="${labelCol}" text-anchor="middle">${title} • ${sitesText}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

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
  },
  citadel_tri: {
    id: 'citadel_tri', nameKey: 'map_citadel_tri', style: 'spike_tri', size: { x: 84, z: 66 },
    isSpikeMap: true, sitesCount: 3,
    preview: makeSpikeMapPreviewDataUri('CITADEL', 'A / B / C', '#f59e0b', '#c2a67d', '#dfd0b8', false),
    previewNight: makeSpikeMapPreviewDataUri('CITADEL', 'A / B / C', '#fbbf24', '#475569', '#1e293b', true),
    skyType: 'desert_sun', heroCam: [-34, 22, 34], heroLook: [0, 2.0, 0],
    day: { sky: '#5ca9f5', zenith: '#1d4ed8', mid: '#60a5fa', horizon: '#fed7aa', sun: '#fff7ed', cloud: '#ffffff', ground: '#d8c2a0', wall: '#cbb08a', thin: '#0f766e', accent: '#f59e0b', wood: '#9a5b1e', glass: '#38bdf8', frosted: '#94a3b8', hemiSky: '#fff7ed', hemiGnd: '#8c6d4f', sunCol: '#fff3d1', sunInt: 1.08, sunPos: [26, 36, 18], fillCol: '#93c5fd', fillInt: 0.34 },
    night: { sky: '#0a1224', zenith: '#020617', mid: '#172554', horizon: '#451a03', sun: '#fde68a', cloud: '#334155', ground: '#26303e', wall: '#475569', thin: '#0e7490', accent: '#fbbf24', wood: '#78350f', glass: '#0284c7', frosted: '#475569', hemiSky: '#60a5fa', hemiGnd: '#1e293b', sunCol: '#fde68a', sunInt: 0.68, sunPos: [-24, 28, -16], fillCol: '#f59e0b', fillInt: 0.28 }
  },
  foundry_ab: {
    id: 'foundry_ab', nameKey: 'map_foundry_ab', style: 'spike_ab', size: { x: 78, z: 60 },
    isSpikeMap: true, sitesCount: 2,
    preview: makeSpikeMapPreviewDataUri('FOUNDRY', 'A / B', '#fb923c', '#52525b', '#94a3b8', false),
    previewNight: makeSpikeMapPreviewDataUri('FOUNDRY', 'A / B', '#f97316', '#334155', '#18181b', true),
    skyType: 'volcanic_dusk', heroCam: [-32, 20, 31], heroLook: [0, 1.8, 0],
    day: { sky: '#93c5fd', zenith: '#334155', mid: '#64748b', horizon: '#fed7aa', sun: '#ffedd5', cloud: '#cbd5e1', ground: '#b8bec7', wall: '#4b5563', thin: '#1d4ed8', accent: '#ea580c', wood: '#92400e', glass: '#38bdf8', frosted: '#64748b', hemiSky: '#ffedd5', hemiGnd: '#475569', sunCol: '#fdba74', sunInt: 1.04, sunPos: [28, 28, -16], fillCol: '#60a5fa', fillInt: 0.34 },
    night: { sky: '#090d16', zenith: '#020617', mid: '#1e293b', horizon: '#7c2d12', sun: '#fb923c', cloud: '#1f2937', ground: '#1f2937', wall: '#374151', thin: '#1e40af', accent: '#f97316', wood: '#78350f', glass: '#0ea5e9', frosted: '#475569', hemiSky: '#fb923c', hemiGnd: '#111827', sunCol: '#fb923c', sunInt: 0.7, sunPos: [-26, 24, 14], fillCol: '#3b82f6', fillInt: 0.28 }
  },
  harbor_ab: {
    id: 'harbor_ab', nameKey: 'map_harbor_ab', style: 'spike_ab', size: { x: 78, z: 60 },
    isSpikeMap: true, sitesCount: 2,
    preview: makeSpikeMapPreviewDataUri('HARBOR', 'A / B', '#0ea5e9', '#0f766e', '#cbd5e1', false),
    previewNight: makeSpikeMapPreviewDataUri('HARBOR', 'A / B', '#38bdf8', '#115e59', '#0f172a', true),
    skyType: 'coastal_clouds', heroCam: [-31, 20, -31], heroLook: [0, 1.8, 0],
    day: { sky: '#38bdf8', zenith: '#0369a1', mid: '#38bdf8', horizon: '#e0f2fe', sun: '#fefce8', cloud: '#f8fafc', ground: '#cbd5e1', wall: '#475569', thin: '#0f766e', accent: '#0ea5e9', wood: '#b45309', glass: '#7dd3fc', frosted: '#94a3b8', hemiSky: '#e0f2fe', hemiGnd: '#334155', sunCol: '#fffbeb', sunInt: 1.08, sunPos: [-24, 34, 16], fillCol: '#38bdf8', fillInt: 0.34 },
    night: { sky: '#050b18', zenith: '#020617', mid: '#0c2747', horizon: '#0f766e', sun: '#bae6fd', cloud: '#1e3a5f', ground: '#152236', wall: '#334155', thin: '#115e59', accent: '#38bdf8', wood: '#78350f', glass: '#22d3ee', frosted: '#475569', hemiSky: '#38bdf8', hemiGnd: '#0f172a', sunCol: '#bae6fd', sunInt: 0.72, sunPos: [20, 28, -14], fillCol: '#14b8a6', fillInt: 0.28 }
  }
};

function getMapList() {
  return Object.values(MAPS);
}

// ===== src/data/ranks.js =====
// Original Arena Strike rank tiers, fair Stone/Pro/Private rating math, and SVG badge helper.

const PRIVATE_DAILY_CAP = 5;

const GAME_MODES = {
  arena_strike: {
    id: 'arena_strike',
    name: 'ARENA STRIKE',
    shortDesc: 'Tactical 5v5 • Big maps • Spike & economy • Abilities ON',
    teamBased: true,
    abilities: true,
    economy: true,
    roundBased: true,
    respawn: false,
    rankedAllowed: true,
    winTarget: 13,
    maxRounds: 24,
    shortWinTarget: 7,
    shortMaxRounds: 12,
    buyTime: 25,
    roundTime: 100
  },
  arena: {
    id: 'arena',
    name: 'ARENA',
    shortDesc: 'Small maps • Stairs & ledges • Abilities ON • Short rounds',
    teamBased: true,
    abilities: true,
    economy: true,
    roundBased: true,
    respawn: false,
    rankedAllowed: true,
    winTarget: 5,
    maxRounds: 8,
    shortWinTarget: 4,
    shortMaxRounds: 6,
    buyTime: 15,
    roundTime: 60
  },
  skirmish: {
    id: 'skirmish',
    name: 'SKIRMISH',
    shortDesc: 'Team vs Team • NO abilities • Quick gunfight rounds',
    teamBased: true,
    abilities: false,
    economy: true,
    roundBased: true,
    respawn: false,
    rankedAllowed: true,
    winTarget: 5,
    maxRounds: 8,
    shortWinTarget: 4,
    shortMaxRounds: 6,
    buyTime: 12,
    roundTime: 55
  },
  deathmatch: {
    id: 'deathmatch',
    name: 'DEATHMATCH',
    shortDesc: 'Free-for-all • NO abilities • Respawn • 25 kills / 5m',
    teamBased: false,
    abilities: false,
    economy: false,
    roundBased: false,
    respawn: true,
    rankedAllowed: false,
    killLimit: 25,
    matchTime: 300
  }
};
const GAME_MODE_ORDER = ['arena_strike', 'arena', 'skirmish', 'deathmatch'];

function getGameModeDef(modeId) {
  if (modeId === 'sniper_shooter') return GAME_MODES.deathmatch;
  return GAME_MODES[modeId] || GAME_MODES.arena_strike;
}
function isTeamMode(modeId) {
  if (modeId === 'sniper_shooter') return false;
  return getGameModeDef(modeId).teamBased;
}
function isDeathmatchMode(modeId) {
  return modeId === 'deathmatch' || modeId === 'sniper_shooter';
}
function areAbilitiesEnabled(modeId) {
  return Boolean(getGameModeDef(modeId).abilities && !isDeathmatchMode(modeId));
}
function getModeRankKey(modeId) {
  if (modeId === 'sniper_shooter') return 'sniper';
  return GAME_MODES[modeId] ? modeId : 'arena_strike';
}

const ABANDON_PENALTY_STEPS_SEC = [300, 1800, 7200, 86400, 604800]; // 5m, 30m, 2h, 24h, 7d

function getAbandonPenaltyState(saveObj) {
  const s = saveObj || (typeof loadSave === 'function' ? loadSave() : null);
  const p = (s && s.penalties) || {};
  const now = Date.now();
  const abandonUntil = Number(p.queueBanUntil) || 0;
  const chatBanUntil = Number(p.chat && p.chat.banUntil) || 0;
  const fairBanUntil = Number(p.fairPlay && p.fairPlay.banUntil) || 0;
  const until = Math.max(abandonUntil, chatBanUntil, fairBanUntil);
  const remainingSec = Math.max(0, Math.ceil((until - now) / 1000));
  let reason = 'abandon';
  if (remainingSec > 0) {
    if (fairBanUntil === until) reason = 'fair_play';
    else if (chatBanUntil === until) reason = 'chat_abuse';
  }
  return {
    blocked: remainingSec > 0,
    remainingSec,
    untilMs: until,
    reason,
    level: Number(p.abandonCount) || 0
  };
}

function formatPenaltyDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  if (s >= 86400) return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m ${s % 60}s`;
  return `${s}s`;
}

function recordMatchAbandon() {
  let out = { level: 1, durationSec: ABANDON_PENALTY_STEPS_SEC[0] };
  updateSave((s) => {
    if (!s.penalties) s.penalties = { abandonCount: 0, queueBanUntil: 0, lastAbandonAt: 0 };
    const now = Date.now();
    // Soft decay if player behaved well for 7+ days
    if (s.penalties.lastAbandonAt && now - s.penalties.lastAbandonAt > 7 * 86400 * 1000) {
      s.penalties.abandonCount = Math.max(0, (s.penalties.abandonCount || 0) - 1);
    }
    const nextLvl = (s.penalties.abandonCount || 0) + 1;
    const dur = ABANDON_PENALTY_STEPS_SEC[Math.min(ABANDON_PENALTY_STEPS_SEC.length - 1, nextLvl - 1)];
    s.penalties.abandonCount = nextLvl;
    s.penalties.queueBanUntil = now + dur * 1000;
    s.penalties.lastAbandonAt = now;
    out = { level: nextLvl, durationSec: dur };
  });
  return out;
}

// ===== TASK 18: MULTILINGUAL CHAT MODERATION (EN + Arabic dialects + Franco-Arab + evasion) =====
const CHAT_BAN_STEPS_SEC = [0, 120, 300, 1800, 7200, 86400, 604800, 1209600, 2592000];
// Strikes: 1=warning, 2=2m mute, 3=5m ban, 4=30m ban, 5=2h ban, 6=24h ban, 7=7d ban, 8=14d ban, 9+=30d ban

const PROFANITY_EN = [
  'fuck', 'fucker', 'fucking', 'shit', 'bitch', 'asshole', 'bastard', 'dickhead',
  'motherfucker', 'mf', 'stfu', 'wtf', 'cunt', 'whore', 'slut', 'nigger', 'nigga',
  'faggot', 'retard', 'kys', 'kill yourself', 'rape', 'porn', 'dick', 'pussy', 'cock'
];

// Normalized Arabic stems covering Egyptian, Gulf, Levantine, Iraqi, Maghrebi, Sudanese, Yemeni
const PROFANITY_AR = [
  'كس', 'كسم', 'كسخت', 'كسمك', 'شرموط', 'شرموطه', 'خول', 'منيوك', 'متناك', 'عرص', 'قحاب',
  'قحبه', 'قحبة', 'زبي', 'زب', 'طيز', 'نيك', 'انيك', 'ينيك', 'تنايك', 'بعبص', 'ابنالكلب',
  'ابنكلب', 'ابنالشرموط', 'وسخ', 'حيوان', 'منيك', 'مخصي', 'ديوث', 'خنزير', 'عاهر', 'عاهره',
  'ساقطه', 'زامل', 'حمار', 'كلب', 'تافه', 'ملعون', 'لعنه', 'يلعن', 'يلعنابوك', 'يلعنربك',
  'انقلع', 'تبا', 'خرا', 'خرى', 'زفت', 'كوكو', 'فاجر', 'بغل', 'تبن', 'كلتبن', 'معرص', 'منيكه',
  'هبل', 'غبي', 'عرصه', 'قواد', 'سرسري', 'ملوط', 'لوطي', 'جحش', 'عرصات', 'بومبا', 'شرمطه',
  'نيج', 'منيج', 'كسامك', 'زباله', 'قذر', 'مقرف', 'تفو', 'احمق', 'سافل', 'منحط', 'وقح'
];

// Franco-Arab (Arabic written with Latin letters + digits 2/3/5/6/7/8/9)
const PROFANITY_FRANCO = [
  'kos', 'kosom', 'kosomak', 'kosomk', 'ksmk', 'kosokht', 'sharmota', 'sharmouta', 'sharmoot',
  '5awal', 'khawal', 'manyak', 'manyook', 'metnak', '3ars', '3rs', 'a3rs', 'ars', 'qahba',
  'a7ba', '7ba', 'zoby', 'zobby', 'teez', 'tiz', 'neek', 'nayek', 'aneek', 'tnyak',
  'b3b9', 'ebn el kalb', 'ebn kalb', 'ibn el kalb', 'yel3an', 'yl3an', 'yl3n', 'la3na',
  '5ara', 'khara', 'zft', 'kafra', 'metnayek', 'sharmoota', 'm3rs', 'qawad', '5anzeer',
  'zamel', 'ga7sh', 'ja7sh', 'sarsari', '3ahra', 'bn el 7aram', 'ya 3ars', 'kos omak'
];

function normalizeForModeration(raw) {
  let s = String(raw || '').toLowerCase();
  // Strip zero-width chars, Arabic diacritics (tashkeel), tatweel
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, '');
  // Normalize Arabic alef/yaa/taa marbuta variants
  s = s.replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  // Leetspeak substitutions
  s = s.replace(/[@]/g, 'a').replace(/[$]/g, 's').replace(/[!|1]/g, 'i').replace(/0/g, 'o');
  // Collapse non-alphanumeric separators (keep spaces temporarily)
  const withSpaces = s.replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ').replace(/\s+/g, ' ').trim();
  // Squash repeated letters (3+ -> 1, and build 1-char collapsed copy)
  const collapsedWords = withSpaces.replace(/(.)\1+/g, '$1');
  const compact = collapsedWords.replace(/\s+/g, '');
  const compactRaw = withSpaces.replace(/\s+/g, '');
  return { withSpaces, collapsedWords, compact, compactRaw };
}

function checkChatProfanity(rawText) {
  const txt = String(rawText || '');
  if (!txt.trim()) return { flagged: false };
  const norm = normalizeForModeration(txt);
  const tokens = new Set(norm.collapsedWords.split(' ').concat(norm.withSpaces.split(' ')));

  // Check English (word-boundary safe for short terms)
  for (const w of PROFANITY_EN) {
    const clean = w.replace(/\s+/g, '');
    if (tokens.has(w)) return { flagged: true, lang: 'en' };
    if (clean.length >= 4 && (norm.compact.includes(clean) || norm.compactRaw.includes(clean))) {
      return { flagged: true, lang: 'en' };
    }
  }
  // Check Franco-Arab
  for (const w of PROFANITY_FRANCO) {
    const clean = w.replace(/\s+/g, '');
    if (tokens.has(w)) return { flagged: true, lang: 'franco' };
    if (clean.length >= 4 && (norm.compact.includes(clean) || norm.compactRaw.includes(clean))) {
      return { flagged: true, lang: 'franco' };
    }
    if (norm.withSpaces.includes(w)) return { flagged: true, lang: 'franco' };
  }
  // Check Arabic dialects
  for (const w of PROFANITY_AR) {
    if (w.length <= 2) {
      if (tokens.has(w)) return { flagged: true, lang: 'ar' };
    } else if (norm.withSpaces.includes(w) || norm.compact.includes(w) || norm.compactRaw.includes(w)) {
      return { flagged: true, lang: 'ar' };
    }
  }
  return { flagged: false };
}

function getChatModerationState(saveObj) {
  const s = saveObj || (typeof loadSave === 'function' ? loadSave() : null);
  const c = (s && s.penalties && s.penalties.chat) || {};
  const now = Date.now();
  const muteLeft = Math.max(0, Math.ceil(((Number(c.muteUntil) || 0) - now) / 1000));
  const banLeft = Math.max(0, Math.ceil(((Number(c.banUntil) || 0) - now) / 1000));
  return {
    strikes: Number(c.strikes) || 0,
    muted: muteLeft > 0 || banLeft > 0,
    banned: banLeft > 0,
    muteRemainingSec: muteLeft,
    banRemainingSec: banLeft,
    remainingSec: Math.max(muteLeft, banLeft)
  };
}

function recordChatOffense() {
  let result = { strikes: 1, action: 'warn', durationSec: 0, untilMs: 0 };
  updateSave((s) => {
    if (!s.penalties) s.penalties = { abandonCount: 0, queueBanUntil: 0, lastAbandonAt: 0 };
    if (!s.penalties.chat) s.penalties.chat = { strikes: 0, muteUntil: 0, banUntil: 0, lastOffenseAt: 0 };
    const now = Date.now();
    // Soft decay 1 strike after 14 clean days
    if (s.penalties.chat.lastOffenseAt && now - s.penalties.chat.lastOffenseAt > 14 * 86400 * 1000) {
      s.penalties.chat.strikes = Math.max(0, (s.penalties.chat.strikes || 0) - 1);
    }
    const strikes = (s.penalties.chat.strikes || 0) + 1;
    const idx = Math.min(CHAT_BAN_STEPS_SEC.length - 1, strikes - 1);
    const dur = CHAT_BAN_STEPS_SEC[idx];
    const untilMs = dur > 0 ? now + dur * 1000 : 0;
    s.penalties.chat.strikes = strikes;
    s.penalties.chat.lastOffenseAt = now;
    if (strikes === 2) {
      s.penalties.chat.muteUntil = untilMs;
      result = { strikes, action: 'mute', durationSec: dur, untilMs };
    } else if (strikes >= 3) {
      s.penalties.chat.banUntil = untilMs;
      s.penalties.chat.muteUntil = untilMs;
      result = { strikes, action: 'ban', durationSec: dur, untilMs };
    } else {
      result = { strikes, action: 'warn', durationSec: 0, untilMs: 0 };
    }
  });
  try {
    if (result.action !== 'warn' && window.ArenaBackend && typeof window.ArenaBackend.recordModerationPenalty === 'function') {
      window.ArenaBackend.recordModerationPenalty({
        kind: result.action === 'ban' ? 'chat_ban' : 'chat_mute',
        level: result.strikes,
        durationSec: result.durationSec,
        untilMs: result.untilMs,
        reason: 'chat_profanity'
      }).catch(() => {});
    }
  } catch (_) {}
  return result;
}

// Best-effort client/host-side fair-play validator (cannot replace server authority on Spark plan)
class FairPlayValidator {
  constructor() {
    this.peers = new Map();
  }
  getPeer(id) {
    let p = this.peers.get(id);
    if (!p) {
      p = { lastPos: null, lastPosTs: 0, lastShotTs: 0, msgWindowStart: 0, msgCount: 0, flags: 0 };
      this.peers.set(id, p);
    }
    return p;
  }
  allowPacket(id, nowMs) {
    const p = this.getPeer(id);
    if (nowMs - p.msgWindowStart > 1000) {
      p.msgWindowStart = nowMs;
      p.msgCount = 0;
    }
    p.msgCount++;
    return p.msgCount <= 60; // drop spam > 60 msg/s
  }
  checkMove(id, x, z, nowMs, isBuyPhase = false) {
    const p = this.getPeer(id);
    if (p.lastPos && p.lastPosTs > 0 && nowMs > p.lastPosTs) {
      const dt = (nowMs - p.lastPosTs) / 1000;
      const dist = Math.hypot(x - p.lastPos.x, z - p.lastPos.z);
      if (!isBuyPhase && dt < 1.5 && dist > Math.max(8.5, dt * 16.5)) {
        p.flags++;
        p.lastPos = { x, z };
        p.lastPosTs = nowMs;
        return { ok: false, reason: 'speed_teleport', flags: p.flags };
      }
    }
    p.lastPos = { x, z };
    p.lastPosTs = nowMs;
    return { ok: true, flags: p.flags };
  }
  checkHit(id, w, dmg, oneShot, nowMs) {
    const p = this.getPeer(id);
    if (!w) return { ok: false, reason: 'invalid_weapon' };
    if (!oneShot && dmg > (w.damage?.head || 100) * 1.15) {
      p.flags += 2;
      return { ok: false, reason: 'damage_limit', flags: p.flags };
    }
    const minIntervalMs = w.pellets ? (w.fireRate || 0.7) * 500 : Math.max(35, (w.fireRate || 0.1) * 650);
    if (p.lastShotTs > 0 && nowMs - p.lastShotTs < minIntervalMs && !w.pellets) {
      p.flags++;
      return { ok: false, reason: 'fire_rate', flags: p.flags };
    }
    p.lastShotTs = nowMs;
    return { ok: true, flags: p.flags };
  }
  reset() {
    this.peers.clear();
  }
}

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
    menu_character: 'AGENT ZEY',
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
    armor_medium: 'Medium Vest (+35)',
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
    gfx_very_very_low: 'Very Very Low', gfx_very_low: 'Very Low', gfx_low: 'Low', gfx_medium: 'Medium', gfx_high: 'High', gfx_ultra: 'Ultra', gfx_custom: 'Custom',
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
    map_citadel_tri: 'Citadel (A/B/C)',
    map_foundry_ab: 'Foundry (A/B)',
    map_harbor_ab: 'Harbor (A/B)',
    banner_team_ace: 'TEAM ACE',
    banner_clutch: 'CLUTCH',
    banner_thrifty: 'THRIFTY',
    banner_spike_planted: 'SPIKE PLANTED',
    banner_spike_defused: 'SPIKE DEFUSED',
    banner_spike_exploded: 'SPIKE DETONATED',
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
    accuracy_label: 'Accuracy Mode',
    accuracy_normal: 'NORMAL',
    accuracy_easy: 'EASY',
    accuracy_normal_desc: 'Tactical: moving & jumping inaccurate, counter-strafe recovers fast, crouch bonus.',
    accuracy_easy_desc: 'Forgiving: low move/jump error, reduced recoil, mild touch aim assist.',
    quick_pro_mode: 'Quick Pro Mode (1.3x)',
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
    menu_character: 'العميل زِي',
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
    armor_medium: 'درع متوسط (+35)',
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
    gfx_very_very_low: 'منخفض جداً جداً', gfx_very_low: 'منخفض جداً', gfx_low: 'منخفض', gfx_medium: 'متوسط', gfx_high: 'عالي', gfx_ultra: 'فائق', gfx_custom: 'مخصص',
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
    map_citadel_tri: 'القلعة (A/B/C)',
    map_foundry_ab: 'المسبك (A/B)',
    map_harbor_ab: 'الميناء (A/B)',
    banner_team_ace: 'إيس الفريق',
    banner_clutch: 'كلاتش (CLUTCH)',
    banner_thrifty: 'فوز اقتصادي (THRIFTY)',
    banner_spike_planted: 'تم زرع السبايك',
    banner_spike_defused: 'تم إبطال السبايك',
    banner_spike_exploded: 'انفجر السبايك',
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
    accuracy_label: 'وضع الدقة',
    accuracy_normal: 'NORMAL',
    accuracy_easy: 'EASY',
    accuracy_normal_desc: 'تكتيكي: الحركة والقفز يقللان الدقة، التوقف السريع يستعيدها.',
    accuracy_easy_desc: 'متسامح: خطأ حركة وقفز أقل، ارتداد أخف، مساعدة تصويب خفيفة باللمس.',
    quick_pro_mode: 'الوضع الاحترافي السريع (1.3x)',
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
    equippedAgent: 'zey',
    ownedAgents: ['zey'],
    ownedSkins: [],
    equippedSkins: {},
    championPoints: 0,
    claimedRankCp: [],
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
      sensMouse: 1.0,
      sensScope1: 0.7,
      sensScope2: 0.45,
      sensAds: 0.75,
      sensGyro: 1.0,
      fov: 75,
      viewmodel: { side: 'right', x: 0, y: 0, z: 0, fov: 68, showHands: true },
      enemyOutline: { enabled: true, preset: 'red', color: '#ef4444', thickness: 1.0, opacity: 0.9 },
      spray: { enabled: true, size: 1.0, opacity: 0.85, selectedId: 'ez' },
      botCount: 9,
      lastDifficulty: 'normal',
      lastMapId: 'citadel_tri',
      lastOneShot: false,
      keybinds: {
        forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
        jump: 'Space', crouch: 'KeyC', walk: 'ShiftLeft',
        reload: 'KeyR', inspect: 'KeyF', buy: 'KeyB', spray: 'KeyT',
        slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3'
      },
      mousebinds: { fire: 0, scope: 2 },
      fpsTarget: 60,
      graphicsQuality: 'high',
      resolutionPreset: 'auto',
      renderScaleOverride: 0,
      adaptiveQuality: false,
      sharpen: false,
      showFps: false,
      showPerfOverlay: false,
      accuracyMode: 'normal',
      quickProMode: false,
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
      announcerEnabled: true,
      volAnnouncer: 0.85,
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
      arena_strike: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } },
      arena: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } },
      skirmish: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } },
      deathmatch: { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } },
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
    },
    statsByMode: {
      arena_strike: { matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0 },
      arena: { matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0 },
      skirmish: { matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0 },
      deathmatch: { matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0 }
    },
    penalties: {
      abandonCount: 0,
      queueBanUntil: 0,
      lastAbandonAt: 0,
      chat: { strikes: 0, muteUntil: 0, banUntil: 0, lastOffenseAt: 0 },
      fairPlay: { flags: 0, banUntil: 0, lastFlagAt: 0 }
    },
    arPoints: 0,
    usernameChangedAt: 0,
    ownedItems: { charm: [], color: [], spray: ['ez'], title: ['rookie'], banner: ['slate'] },
    equippedTitle: 'rookie',
    equippedBanner: 'slate',
    equippedCharm: null,
    equippedColor: null,
    matchHistory: [],
    missions: { dayKey: '', weekKey: '', daily: {}, weekly: {}, claimed: {} }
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
    offsetX: 0,
    offsetY: 0,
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
    offsetX: Math.round(chClamp(raw.offsetX, -40, 40, d.offsetX || 0)),
    offsetY: Math.round(chClamp(raw.offsetY, -40, 40, d.offsetY || 0)),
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

  const cx = cssW / 2 + (Number(ch.offsetX) || 0);
  const cy = cssH / 2 + (Number(ch.offsetY) || 0);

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
  // Safe additive migration (never wipes existing accounts, ranks, stats or settings)
  if (typeof obj.arPoints !== 'number' || !Number.isFinite(obj.arPoints) || obj.arPoints < 0) obj.arPoints = 0;
  if (typeof obj.championPoints !== 'number' || !Number.isFinite(obj.championPoints) || obj.championPoints < 0) obj.championPoints = 0;
  if (!Array.isArray(obj.ownedAgents)) obj.ownedAgents = ['zey'];
  else if (!obj.ownedAgents.includes('zey')) obj.ownedAgents.unshift('zey');
  if (!obj.equippedAgent || !obj.ownedAgents.includes(obj.equippedAgent)) obj.equippedAgent = 'zey';
  if (!Array.isArray(obj.ownedSkins)) obj.ownedSkins = [];
  if (!obj.equippedSkins || typeof obj.equippedSkins !== 'object') obj.equippedSkins = {};
  if (!Array.isArray(obj.claimedRankCp)) obj.claimedRankCp = [];
  if (typeof obj.usernameChangedAt !== 'number' || !Number.isFinite(obj.usernameChangedAt)) obj.usernameChangedAt = 0;
  if (!obj.ownedItems || typeof obj.ownedItems !== 'object') obj.ownedItems = {};
  if (!Array.isArray(obj.ownedItems.charm)) obj.ownedItems.charm = [];
  if (!Array.isArray(obj.ownedItems.color)) obj.ownedItems.color = [];
  if (!Array.isArray(obj.ownedItems.spray)) obj.ownedItems.spray = ['ez'];
  else if (!obj.ownedItems.spray.includes('ez')) obj.ownedItems.spray.unshift('ez');
  if (!Array.isArray(obj.ownedItems.title)) obj.ownedItems.title = ['rookie'];
  else if (!obj.ownedItems.title.includes('rookie')) obj.ownedItems.title.unshift('rookie');
  if (!Array.isArray(obj.ownedItems.banner)) obj.ownedItems.banner = ['slate'];
  else if (!obj.ownedItems.banner.includes('slate')) obj.ownedItems.banner.unshift('slate');
  if (!obj.equippedTitle) obj.equippedTitle = 'rookie';
  if (!obj.equippedBanner) obj.equippedBanner = 'slate';
  if (!Array.isArray(obj.matchHistory)) obj.matchHistory = [];
  if (!obj.missions || typeof obj.missions !== 'object') obj.missions = { dayKey: '', weekKey: '', daily: {}, weekly: {}, claimed: {} };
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
    if (obj.settings.accuracyMode !== 'easy' && obj.settings.accuracyMode !== 'normal') {
      obj.settings.accuracyMode = 'normal';
    }
    if (typeof obj.settings.quickProMode !== 'boolean') {
      obj.settings.quickProMode = obj.ruleset === 'pro';
    }
    obj.settings.fov = Math.round(chClamp(obj.settings.fov, 60, 105, 75));
    obj.settings.renderScaleOverride = chClamp(obj.settings.renderScaleOverride, 0, 2.0, 0);
    obj.settings.sensMouse = chClamp(obj.settings.sensMouse, 0.1, 3.0, obj.settings.sensHip || 1.0);
    const vm = obj.settings.viewmodel || {};
    obj.settings.viewmodel = {
      side: ['left', 'center', 'right'].includes(vm.side) ? vm.side : 'right',
      x: chClamp(vm.x, -0.15, 0.15, 0),
      y: chClamp(vm.y, -0.12, 0.12, 0),
      z: chClamp(vm.z, -0.18, 0.18, 0),
      fov: Math.round(chClamp(vm.fov, 50, 90, 68)),
      showHands: vm.showHands !== false
    };
    const eo = obj.settings.enemyOutline || {};
    obj.settings.enemyOutline = {
      enabled: eo.enabled !== false,
      preset: ['red', 'purple', 'yellow', 'cyan', 'green', 'custom'].includes(eo.preset) ? eo.preset : 'red',
      color: chNormHex(eo.color, '#ef4444'),
      thickness: chClamp(eo.thickness, 0.5, 2.5, 1.0),
      opacity: chClamp(eo.opacity, 0.2, 1.0, 0.9)
    };
    const sp = obj.settings.spray || {};
    obj.settings.spray = {
      enabled: sp.enabled !== false,
      size: chClamp(sp.size, 0.4, 2.0, 1.0),
      opacity: chClamp(sp.opacity, 0.05, 1.0, 0.85),
      selectedId: typeof sp.selectedId === 'string' && sp.selectedId ? sp.selectedId : 'ez'
    };
    obj.settings.botCount = Math.min(9, Math.max(1, Math.round(chClamp(obj.settings.botCount, 1, 9, 9))));
    if (!['easy', 'normal', 'hard', 'expert', 'extreme'].includes(obj.settings.lastDifficulty)) obj.settings.lastDifficulty = 'normal';
    if (typeof obj.settings.lastMapId !== 'string' || !obj.settings.lastMapId) obj.settings.lastMapId = 'citadel_tri';
    obj.settings.lastOneShot = Boolean(obj.settings.lastOneShot);
    const dk = {
      forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
      jump: 'Space', crouch: 'KeyC', walk: 'ShiftLeft',
      reload: 'KeyR', inspect: 'KeyF', buy: 'KeyB', spray: 'KeyT',
      slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3'
    };
    obj.settings.keybinds = { ...dk, ...(obj.settings.keybinds && typeof obj.settings.keybinds === 'object' ? obj.settings.keybinds : {}) };
    obj.settings.mousebinds = { fire: 0, scope: 2, ...(obj.settings.mousebinds && typeof obj.settings.mousebinds === 'object' ? obj.settings.mousebinds : {}) };
  }
  if (!obj.penalties || typeof obj.penalties !== 'object') {
    obj.penalties = { abandonCount: 0, queueBanUntil: 0, lastAbandonAt: 0 };
  }
  if (!obj.penalties.chat || typeof obj.penalties.chat !== 'object') {
    obj.penalties.chat = { strikes: 0, muteUntil: 0, banUntil: 0, lastOffenseAt: 0 };
  }
  if (!obj.penalties.fairPlay || typeof obj.penalties.fairPlay !== 'object') {
    obj.penalties.fairPlay = { flags: 0, banUntil: 0, lastFlagAt: 0 };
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
    this.vols = { master: 0.85, music: 0.5, effects: 0.9, voice: 0.8, footsteps: 0.9, announcer: 0.85 };
    this.announcerEnabled = true;
    this.announcerCache = new Map();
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
      try { this.ambSource.stop(); this.ambSource.disconnect(); } catch (_) {}
      this.ambSource = null;
    }
    if (this.ambGain) {
      try { this.ambGain.disconnect(); } catch (_) {}
      this.ambGain = null;
    }
  }

  evictAmbienceBuffers(keepMapId = null) {
    const keepKey = keepMapId ? `./assets/audio/amb_${keepMapId}.wav` : null;
    for (const key of this.bufferCache.keys()) {
      if (key.includes('/amb_') && key !== keepKey) {
        this.bufferCache.delete(key);
      }
    }
  }

  setVoiceLimitForPreset(presetId) {
    const p = GRAPHICS_PRESETS[presetId];
    if (p && p.maxVoices) {
      this.maxVoices = p.maxVoices;
    } else {
      const mem = Number(navigator.deviceMemory) || 4;
      this.maxVoices = mem <= 2 ? 10 : mem <= 3 ? 12 : 18;
    }
  }

  setQualityTier(tier) {
    // Realistic weapon/impact/footstep audio stays ON at EVERY quality tier.
    // Lower tiers use on-demand decoding and lower voice caps to protect weak RAM.
    const tName = tier === 'very_very_low' || tier === 'very_low' ? 'low' : (tier || 'low');
    this.setVoiceLimitForPreset(tier || tName);
    if (tName === 'low') {
      this.evictAmbienceBuffers(null);
      return;
    }
    this.preloadWeaponSfx(true, tier || tName);
  }

  preloadWeaponSfx(enabled = true, maxPreset = 'high') {
    if (!enabled) return;
    // Weak tiers decode SFX on demand to stay under 2 GB RAM budget (still full realistic audio!)
    if (maxPreset === 'very_very_low' || maxPreset === 'very_low' || maxPreset === 'low') return;
    ['rifle','arenful','sniper','shotgun','smg','pistol','thunder','mg','melee_light','melee_heavy','glass','reload','kill','headshot','footstep_stone','footstep_metal'].forEach((k) => {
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
    this.vols.announcer = s.volAnnouncer ?? 0.85;
    this.announcerEnabled = s.announcerEnabled !== false;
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
      whisper:      { wav: 'pistol',      wavRate: 1.48, dur: 0.08, rate: 1.72, freq: 1850, q: 2.1,  oscType: 'sine',     fStart: 280, fEnd: 92, oscDur: 0.04,  oscGain: 0.36, gain: 0.50 },
      wasp:         { wav: 'smg',         wavRate: 1.32, dur: 0.085,rate: 1.66, freq: 1720, q: 1.5,  oscType: 'triangle', fStart: 350, fEnd: 100,oscDur: 0.04,  oscGain: 0.46, gain: 0.72 },
      cobalt:       { wav: 'thunder',     wavRate: 0.86, dur: 0.32, rate: 0.68, freq: 580,  q: 0.80, oscType: 'sawtooth', fStart: 182, fEnd: 35, oscDur: 0.19,  oscGain: 1.08, gain: 1.24, subBoom: true },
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
      pulse:        { wav: 'rifle',       wavRate: 1.16, dur: 0.14, rate: 1.22, freq: 1180, q: 1.25, oscType: 'triangle', fStart: 265, fEnd: 62, oscDur: 0.08,  oscGain: 0.78, gain: 0.92 },
      vanguard:     { wav: 'rifle',       wavRate: 0.88, dur: 0.24, rate: 0.86, freq: 760,  q: 0.88, oscType: 'sawtooth', fStart: 196, fEnd: 38, oscDur: 0.14,  oscGain: 0.98, gain: 1.12, subBoom: true },
      specter:      { wav: 'rifle',       wavRate: 1.26, dur: 0.11, rate: 1.44, freq: 1580, q: 1.85, oscType: 'sine',     fStart: 235, fEnd: 74, oscDur: 0.055, oscGain: 0.42, gain: 0.56 },
      arenful:      { wav: 'arenful',     wavRate: 1.00, dur: 0.19, rate: 1.01, freq: 930,  q: 1.15, oscType: 'sawtooth', fStart: 238, fEnd: 44, oscDur: 0.12,  oscGain: 0.98, gain: 1.14 },
      goya_thorn:   { wav: 'arenful',     wavRate: 1.14, dur: 0.24, rate: 1.18, freq: 1320, q: 1.9,  oscType: 'triangle', fStart: 390, fEnd: 58, oscDur: 0.15,  oscGain: 1.12, gain: 1.24, tail: 0.22 },
      anvil:        { wav: 'arenful',     wavRate: 0.86, dur: 0.23, rate: 0.84, freq: 760,  q: 0.92, oscType: 'sawtooth', fStart: 205, fEnd: 36, oscDur: 0.14,  oscGain: 1.06, gain: 1.24, subBoom: true },
      // Snipers: Falcon (crisp scout), Viper (semi tactical), Skyline (heavy tactical), Titan (massive Operator-like cannon)
      falcon:       { wav: 'sniper',      wavRate: 1.28, dur: 0.30, rate: 0.78, freq: 540,  q: 0.72, oscType: 'sawtooth', fStart: 182, fEnd: 34, oscDur: 0.18,  oscGain: 1.02, gain: 1.16, tail: 0.28 },
      viper:        { wav: 'sniper',      wavRate: 1.12, dur: 0.36, rate: 0.68, freq: 440,  q: 0.66, oscType: 'sawtooth', fStart: 158, fEnd: 29, oscDur: 0.21,  oscGain: 1.10, gain: 1.22, tail: 0.34 },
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

    if (weaponIdOrCat === 'arenful' && dist <= 1) {
      try {
        if (loadSave().equippedSkins?.arenful === 'goya_arenful') weaponIdOrCat = 'goya_thorn';
      } catch (_) {}
    }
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

  playSpikeBeep(urgency = 0) {
    if (!this.canSpawnVoice()) return;
    const u = Math.max(0, Math.min(1, urgency));
    const v = (0.14 + u * 0.12) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = u > 0.65 ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(920 + u * 620, now);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playSpikePlant() {
    if (!this.canSpawnVoice()) return;
    const v = 0.2 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [520, 740, 1040].forEach((freq, i) => {
      const t0 = now + i * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(t0); osc.stop(t0 + 0.22);
    });
  }

  playSpikePlantTick(progress = 0) {
    if (!this.canSpawnVoice()) return;
    const u = Math.max(0, Math.min(1, progress));
    const v = (0.09 + u * 0.08) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Rising mechanical hum + crisp arming chirp
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340 + u * 440, now);
    osc.frequency.exponentialRampToValueAtTime(480 + u * 520, now + 0.09);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + 0.12);
  }

  playSpikeDefuseTick(progress = 0) {
    if (!this.canSpawnVoice()) return;
    const u = Math.max(0, Math.min(1, progress));
    const v = (0.085 + u * 0.06) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760 - u * 180, now);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + 0.09);
  }

  playSpikeDefuse() {
    if (!this.canSpawnVoice()) return;
    const v = 0.2 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [880, 660, 520].forEach((freq, i) => {
      const t0 = now + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(t0); osc.stop(t0 + 0.28);
    });
  }

  playBuyConfirm() {
    if (!this.canSpawnVoice()) return;
    const v = 0.1 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [660, 990].forEach((freq, i) => {
      const t0 = now + i * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(t0); osc.stop(t0 + 0.1);
    });
  }

  playRoundStartSting() {
    if (!this.canSpawnVoice()) return;
    const v = 0.14 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [146.8, 220, 293.6].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, now);
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      g.gain.setValueAtTime(0.001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(v * (i === 0 ? 0.55 : 0.4), now + i * 0.04 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(lp); lp.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + i * 0.04); osc.stop(now + 0.58);
    });
  }

  playKillFeedPop() {
    if (!this.canSpawnVoice()) return;
    const v = 0.055 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + 0.055);
  }

  playHeartbeat(intensity = 0.5) {
    if (!this.canSpawnVoice()) return;
    const v = Math.min(0.18, (0.06 + intensity * 0.1) * this.vols.master * this.vols.effects);
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.19].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 72 : 58, now + delay);
      osc.frequency.exponentialRampToValueAtTime(34, now + delay + 0.11);
      g.gain.setValueAtTime(v * (idx === 0 ? 1 : 0.72), now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.13);
      osc.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + delay); osc.stop(now + delay + 0.14);
    });
  }

  // Task 24: Announcer (tries optional ./assets/audio/announcer/<id>.ogg, else deep speechSynthesis + sting)
  playAnnouncer(lineId) {
    if (!this.announcerEnabled) return;
    const vol = Math.max(0, Math.min(1, (this.vols.master ?? 0.85) * (this.vols.announcer ?? 0.85)));
    if (vol <= 0.02) return;
    const LINES = {
      ace: 'Ace!',
      team_ace: 'Team Ace!',
      enemy_ace: 'Enemy Ace.',
      clutch: 'Clutch!',
      flawless: 'Flawless!',
      thrifty: 'Thrifty!',
      spike_planted: 'Spike planted.',
      spike_defused: 'Spike defused.',
      round_won: 'Round won.',
      round_lost: 'Round lost.',
      victory: 'Victory!',
      defeat: 'Defeat.'
    };
    const text = LINES[lineId];
    if (!text) return;
    // Play subtle whoosh sting on WebAudio
    if (this.canSpawnVoice() && this.noiseBuf) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08 * vol, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      src.start(now); src.stop(now + 0.3);
    }
    const speakFallback = () => {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'en-US';
          u.pitch = 0.78;
          u.rate = 0.94;
          u.volume = vol;
          window.speechSynthesis.speak(u);
        }
      } catch (_) {}
    };
    // Optional drop-in real audio file hook (docs/assets/audio/announcer/<lineId>.ogg)
    if (this.announcerCache.get(lineId) === 'missing') {
      speakFallback();
      return;
    }
    try {
      const a = new Audio(`./assets/audio/announcer/${lineId}.ogg`);
      a.volume = vol;
      a.onerror = () => {
        this.announcerCache.set(lineId, 'missing');
        speakFallback();
      };
      a.play().catch(() => {
        this.announcerCache.set(lineId, 'missing');
        speakFallback();
      });
    } catch (_) {
      speakFallback();
    }
  }

  playSpikeExplode() {
    if (!this.canSpawnVoice()) return;
    const v = 0.34 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.9);
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + 1.1);
    if (this.noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + 0.95);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(v * 0.85, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      src.connect(lp); lp.connect(ng); ng.connect(ctx.destination);
      this.activeVoices++;
      src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      src.start(now); src.stop(now + 1.05);
    }
  }

  playZeyIntroSting() {
    if (!this.canSpawnVoice()) return;
    const v = 0.13 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [
      { f: 146.83, t: 0.0, d: 0.55, type: 'sawtooth', g: 0.45 },
      { f: 220.0, t: 0.18, d: 0.4, type: 'triangle', g: 0.55 },
      { f: 293.66, t: 0.42, d: 0.38, type: 'triangle', g: 0.65 },
      { f: 440.0, t: 0.72, d: 0.48, type: 'sine', g: 0.85 },
      { f: 587.33, t: 0.92, d: 0.62, type: 'sine', g: 0.72 }
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(1600, now + n.t);
      const g = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.0008, now + n.t);
      g.gain.linearRampToValueAtTime(v * n.g, now + n.t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);
      osc.connect(lp); lp.connect(g); g.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + n.t); osc.stop(now + n.t + n.d + 0.04);
    });
  }

  // Task 14: Agent Zey ability procedural sounds
  playSmokeDeploy() {
    if (!this.canSpawnVoice()) return;
    const v = 0.2 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.75);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.34));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(620, now); bp.frequency.exponentialRampToValueAtTime(210, now + 0.7); bp.Q.value = 1.1;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    this.activeVoices++; src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now); src.stop(now + 0.76);
  }

  playDashWhoosh() {
    if (!this.canSpawnVoice()) return;
    const v = 0.22 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(380, now); bp.frequency.exponentialRampToValueAtTime(1600, now + 0.14); bp.frequency.exponentialRampToValueAtTime(300, now + 0.27);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    this.activeVoices++; src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now); src.stop(now + 0.29);
  }

  playFlashBounce() {
    if (!this.canSpawnVoice()) return;
    const v = 0.16 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now); osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++; osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + 0.085);
  }

  playFlashPop(isBlinded = false) {
    if (!this.canSpawnVoice()) return;
    const v = (isBlinded ? 0.28 : 0.18) * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(isBlinded ? 3100 : 1800, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(v * 0.45, now); g.gain.exponentialRampToValueAtTime(0.001, now + (isBlinded ? 2.4 : 0.28));
    osc.connect(g); g.connect(ctx.destination);
    this.activeVoices++; osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + (isBlinded ? 2.45 : 0.3));
  }

  playUltRevive() {
    if (!this.canSpawnVoice()) return;
    const v = 0.24 * this.vols.master * this.vols.effects;
    if (v <= 0.002) return;
    const ctx = this.ctx, now = ctx.currentTime;
    [196, 293.66, 392, 587.33].forEach((f, idx) => {
      const osc = ctx.createOscillator(); osc.type = idx < 2 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.001, now + idx * 0.07);
      g.gain.linearRampToValueAtTime(v * 0.55, now + idx * 0.07 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.55);
      osc.connect(lp); lp.connect(g); g.connect(ctx.destination);
      this.activeVoices++; osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now + idx * 0.07); osc.stop(now + idx * 0.07 + 0.58);
    });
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
  // Corner pushout pass so diagonal strafing never clips into wall corners
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.broken) continue;
    if (player.y + h <= b.minY || player.y >= b.maxY) continue;
    const stepNeeded = b.maxY - player.y;
    if (stepNeeded > 0 && stepNeeded <= AUTO_STEP_MAX) continue;
    const nearestX = clamp(player.x, b.minX, b.maxX);
    const nearestZ = clamp(player.z, b.minZ, b.maxZ);
    const ddx = player.x - nearestX;
    const ddz = player.z - nearestZ;
    const d2 = ddx * ddx + ddz * ddz;
    if (d2 > 0 && d2 < PLAYER_RADIUS * PLAYER_RADIUS) {
      const d = Math.sqrt(d2);
      const push = PLAYER_RADIUS - d + 0.001;
      player.x += (ddx / d) * push;
      player.z += (ddz / d) * push;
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
      } else if (b.isDoor) {
        glassHits.push({ dist: t, box: b });
        if (!firstWall || t < firstWall.dist) {
          firstWall = { dist: t, box: b, thin: true, penMult: 0.55 };
        }
        passedThin = true;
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
  // Task 14: Active smoke clouds block sight and bot line-of-sight
  if (world.activeSmokes && world.activeSmokes.length > 0) {
    for (let i = 0; i < world.activeSmokes.length; i++) {
      const s = world.activeSmokes[i];
      if (!s || !s.active) continue;
      const sx = s.x - ax, sy = s.y - ay, sz = s.z - az;
      const proj = Math.max(0, Math.min(dist, sx * dx + sy * dy + sz * dz));
      const px = ax + dx * proj - s.x;
      const py = ay + dy * proj - s.y;
      const pz = az + dz * proj - s.z;
      const rr = (s.radius || 4.4) * 0.88;
      if (px * px + py * py + pz * pz <= rr * rr) return false;
    }
  }
  return true;
}

const ZEY_ABILITIES = {
  smoke: { id: 'smoke', key: 'Q', name: 'SMOKE', cost: 200, maxCharges: 2, startCharges: 1, range: 32, delay: 0.55, duration: 15.0, radius: 4.5 },
  dash:  { id: 'dash',  key: 'E', name: 'DASH',  cost: 0,   maxCharges: 1, startCharges: 1, cooldown: 12.0, speed: 17.5, duration: 0.24 },
  flash: { id: 'flash', key: 'C', name: 'FLASH', cost: 250, maxCharges: 2, startCharges: 1, speed: 24.0, fuse: 1.05, blindDuration: 3.0, range: 26.0 },
  ult:   { id: 'ult',   key: 'X', name: 'REVIVE', cost: 0,  reqPts: 8, reviveDuration: 10.0 }
};

function ensureActorAbilities(actor) {
  if (!actor.ab) {
    actor.ab = {
      smoke: ZEY_ABILITIES.smoke.startCharges,
      flash: ZEY_ABILITIES.flash.startCharges,
      dashReady: true,
      dashCd: 0,
      dashT: 0,
      dashVx: 0,
      dashVz: 0,
      ultPts: 0,
      ultActive: false,
      ultTimer: 0,
      ultKills: 0,
      ultAssists: 0,
      blindT: 0
    };
  }
  return actor.ab;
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
    const tq = ['low', 'medium', 'high', 'ultra'].includes(c.textureQuality) ? c.textureQuality : 'high';
    return {
      id: 'custom',
      renderScale: Math.max(0.4, Math.min(2.0, Number(c.renderScale) || 1.0)),
      minLongEdge: 0,
      maxLongEdge: 2560,
      maxTexSize: tq === 'low' ? 512 : tq === 'medium' ? 1024 : 2048,
      textureQuality: tq,
      shadows: ['off', 'blob', 'soft'].includes(c.shadows) ? c.shadows : 'blob',
      antialias: c.antialias !== false,
      flatShading: Boolean(c.flatShading),
      viewDistance: Math.max(70, Math.min(260, Number(c.viewDistance) || 220)),
      particles: ['off', 'low', 'medium', 'high'].includes(c.particles) ? c.particles : 'high',
      effects: ['low', 'medium', 'high'].includes(c.effects) ? c.effects : 'high',
      weaponModelQuality: ['low', 'medium', 'high'].includes(c.weaponModelQuality) ? c.weaponModelQuality : 'high',
      aiStagger: (tq === 'low') ? 2 : 1,
      maxVoices: (tq === 'low') ? 12 : 20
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
    this.frameTimeMs = 16.7;
    this.maxFrameMs = 16.7;
    this.gcPauses = 0;
    this.slowStreak = 0;
    this.fastStreak = 0;
    this.memPressureStreak = 0;
    this.bufW = 1280;
    this.bufH = 720;
    this.drawCalls = 0;
    this.triangles = 0;
    this.jsHeapMB = 0;
    this.texMemMB = 0;
    this.onMemoryFallback = null;
    this.applyScale();
  }

  getEffectiveGfx() {
    return getEffectiveGfxConfig(this.settings);
  }

  getTargetFrameMs() {
    const target = Number(this.settings.fpsTarget);
    if (!target || target <= 0) return 0; // Unlimited
    return 1000 / Math.max(24, target);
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
    const resPresetId = this.settings.resolutionPreset || 'auto';
    const resOpt = RESOLUTION_OPTIONS.find((r) => r.id === resPresetId);
    const overrideScale = Number(this.settings.renderScaleOverride) || 0;
    const allow4k = resOpt && (resOpt.longEdge === -1 || resOpt.longEdge >= 3840);
    const ceiling = allow4k ? 3840 : (overrideScale > 1.25 ? 3840 : 2560);

    let targetLong;
    if (overrideScale >= 0.4) {
      const baseLong = (resOpt && resOpt.longEdge > 0) ? resOpt.longEdge : (longCss * nativeDpr);
      targetLong = Math.round(baseLong * overrideScale * adapt);
      targetLong = Math.max(480, Math.min(ceiling, targetLong));
    } else if (resOpt && resOpt.longEdge > 0) {
      targetLong = Math.round(resOpt.longEdge * adapt);
      targetLong = Math.max(480, Math.min(ceiling, targetLong));
    } else if (resOpt && resOpt.longEdge === -1) {
      targetLong = Math.round(longCss * nativeDpr * adapt);
      targetLong = Math.max(480, Math.min(3840, targetLong));
    } else if (gfx.id === 'custom') {
      targetLong = Math.round(longCss * nativeDpr * gfx.renderScale * adapt);
      targetLong = Math.max(480, Math.min(ceiling, targetLong));
    } else {
      const scaledNative = Math.round(longCss * nativeDpr * gfx.renderScale * adapt);
      const minLong = this.settings.adaptiveQuality ? Math.max(480, Math.round(gfx.minLongEdge * adapt)) : gfx.minLongEdge;
      targetLong = Math.max(minLong, Math.min(gfx.maxLongEdge, scaledNative));
    }

    const ratio = targetLong / longCss;
    let bufW = Math.max(426, Math.round((isLandscape ? longCss : shortCss) * ratio));
    let bufH = Math.max(240, Math.round((isLandscape ? shortCss : longCss) * ratio));

    const maxW = isLandscape ? ceiling : Math.round(ceiling * 9 / 16);
    const maxH = isLandscape ? Math.round(ceiling * 9 / 16) : ceiling;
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
      const lowScaleAutoSharp = this.settings.sharpen || (bufW <= 900 && this.settings.sharpen !== false && (this.getEffectiveGfx().id === 'very_low' || this.getEffectiveGfx().id === 'very_very_low'));
      this.renderer.domElement.classList.toggle('gfx-sharpen', Boolean(lowScaleAutoSharp));
    }
  }

  sample(dt) {
    const dtMs = dt * 1000;
    if (dtMs > this.maxFrameMs) this.maxFrameMs = dtMs;
    if (dtMs > 55) this.gcPauses++;
    this.frames++;
    this.accumTime += dt;
    if (this.accumTime < 0.75) return false;

    this.fps = Math.round(this.frames / this.accumTime);
    this.frameTimeMs = Number(((this.accumTime * 1000) / Math.max(1, this.frames)).toFixed(1));
    this.frames = 0;
    this.accumTime = 0;

    if (this.renderer && this.renderer.info) {
      this.drawCalls = this.renderer.info.render?.calls || 0;
      this.triangles = this.renderer.info.render?.triangles || 0;
    }
    if (performance && performance.memory && performance.memory.usedJSHeapSize) {
      this.jsHeapMB = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024));
    } else {
      this.jsHeapMB = 0;
    }
    const hdBytes = HDPackManager.estimatedBytes || 0;
    const procBytes = (typeof mapTexCache !== 'undefined' ? mapTexCache.size : 0) * 262144;
    this.texMemMB = Number(((hdBytes + procBytes) / (1024 * 1024)).toFixed(1));

    // Memory watchdog: stay safe on weak devices, use RAM generously on strong ones
    const budget = getDeviceMemoryBudgets();
    const jsPressure = this.jsHeapMB > 0 && this.jsHeapMB > budget.jsBudgetMB * 0.88;
    const texPressure = this.texMemMB > budget.texBudgetMB * 0.92;
    if (jsPressure || texPressure) {
      this.memPressureStreak++;
      if (this.memPressureStreak === 2) {
        HDPackManager.trimCache(Math.max(4, Math.floor(budget.maxCachedTextures * 0.5)));
        audio.evictAmbienceBuffers(null);
      } else if (this.memPressureStreak >= 4) {
        this.memPressureStreak = 0;
        const order = ['ultra', 'high', 'medium', 'low', 'very_low', 'very_very_low'];
        const cur = this.settings.graphicsQuality || 'high';
        const idx = order.indexOf(cur);
        if (idx >= 0 && idx < order.length - 1) {
          const safer = order[idx + 1];
          this.adaptiveFactor = Math.max(0.55, this.adaptiveFactor - 0.12);
          if (typeof this.onMemoryFallback === 'function') this.onMemoryFallback(safer);
        } else if (this.adaptiveFactor > 0.55) {
          this.adaptiveFactor = Math.max(0.55, Number((this.adaptiveFactor - 0.1).toFixed(2)));
          this.applyScale();
        }
      }
    } else {
      this.memPressureStreak = 0;
    }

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

  getOverlayText(pingMs = 0, isOnline = false) {
    const ping = isOnline ? ` | ${pingMs}ms` : '';
    const base = `${this.fps} FPS (${this.bufW}×${this.bufH})${ping}`;
    if (!this.settings.showPerfOverlay) return base;
    const heapStr = this.jsHeapMB > 0 ? `${this.jsHeapMB}MB` : 'N/A';
    const voicesStr = `${audio.activeVoices || 0}/${audio.maxVoices || 12}`;
    return `${base} | ${this.frameTimeMs}ms (max ${Math.round(this.maxFrameMs)}ms) | DC:${this.drawCalls} Tri:${Math.round(this.triangles / 1000)}k | Heap:${heapStr} Tex:${this.texMemMB}MB | V:${voicesStr} GC:${this.gcPauses}`;
  }

  getMaxParticles() {
    const p = this.getEffectiveGfx().particles;
    if (this.settings.reducedEffects) return Math.min(10, p === 'off' ? 0 : 10);
    if (p === 'off') return 0;
    if (p === 'low') return 12;
    if (p === 'medium') return 24;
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

function disposeThreeObject(root) {
  if (!root) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  const seenTex = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      try { obj.geometry.dispose(); } catch (_) {}
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (!m || seenMat.has(m)) continue;
        seenMat.add(m);
        if (m.map && !seenTex.has(m.map) && m.map.dispose) {
          seenTex.add(m.map);
          try { m.map.dispose(); } catch (_) {}
        }
        try { m.dispose(); } catch (_) {}
      }
    }
  });
}

const HDPackManager = {
  manifest: null,
  imageCache: new Map(),
  estimatedBytes: 0,

  isLowMemoryDevice() {
    const mem = Number(navigator.deviceMemory);
    return Number.isFinite(mem) && mem > 0 && mem <= 3;
  },

  disposeMapTextures(keepPrefix = null) {
    for (const [url, tex] of this.imageCache.entries()) {
      if (keepPrefix && (url.includes(keepPrefix) || url.includes('shared_'))) continue;
      if (tex && tex.dispose) {
        try { tex.dispose(); } catch (_) {}
      }
      if (tex && tex.image && typeof tex.image.close === 'function') {
        try { tex.image.close(); } catch (_) {}
      }
      this.estimatedBytes = Math.max(0, this.estimatedBytes - (tex?.userData?.estBytes || 0));
      this.imageCache.delete(url);
    }
    if (typeof mapTexCache !== 'undefined') {
      for (const [k, tex] of mapTexCache.entries()) {
        if (keepPrefix && k.startsWith(keepPrefix)) continue;
        if (tex && tex.dispose) {
          try { tex.dispose(); } catch (_) {}
        }
        mapTexCache.delete(k);
      }
    }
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
    this.disposeMapTextures(null);
    if ('caches' in window) {
      try { await caches.delete(HD_CACHE_NAME); } catch (_) {}
    }
  },

  async applyRealTextureToMaterial(THREE, url, material, repeatX = 1, repeatY = 1, aniso = 8, maxTexSize = 0) {
    if (!THREE || !material || !url) return;
    try {
      const targetCap = maxTexSize > 0 ? maxTexSize : (this.isLowMemoryDevice() ? 512 : 2048);
      const cacheKey = `${url}@${targetCap}`;
      let tex = this.imageCache.get(cacheKey);
      if (!tex) {
        const res = await fetch(url);
        if (!res.ok) return;
        const blob = await res.blob();
        let bmp = null;
        if (typeof createImageBitmap === 'function') {
          try {
            bmp = targetCap < 2048
              ? await createImageBitmap(blob, { resizeWidth: targetCap, resizeHeight: targetCap, resizeQuality: 'low' })
              : await createImageBitmap(blob);
          } catch (_) {
            bmp = await createImageBitmap(blob);
          }
        }
        if (!bmp) return;
        let finalSource = bmp;
        if ((bmp.width > targetCap || bmp.height > targetCap) && typeof document !== 'undefined') {
          const c = document.createElement('canvas');
          c.width = Math.min(targetCap, bmp.width);
          c.height = Math.min(targetCap, bmp.height);
          const ctx = c.getContext('2d');
          ctx.drawImage(bmp, 0, 0, c.width, c.height);
          if (typeof bmp.close === 'function') bmp.close();
          finalSource = c;
        }
        const estBytes = Math.round((finalSource.width || targetCap) * (finalSource.height || targetCap) * 4 * 1.33);
        tex = new THREE.CanvasTexture(finalSource);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.userData = { estBytes };
        this.estimatedBytes += estBytes;
        this.imageCache.set(cacheKey, tex);
      }
      tex.repeat.set(repeatX, repeatY);
      tex.anisotropy = Math.min(aniso, targetCap <= 512 ? 2 : aniso);
      tex.needsUpdate = true;
      material.map = tex;
      material.color.set('#ffffff');
      material.needsUpdate = true;
    } catch (_) {}
  },

  trimCache(maxEntries = 16) {
    while (this.imageCache.size > maxEntries) {
      const firstKey = this.imageCache.keys().next().value;
      const tex = this.imageCache.get(firstKey);
      if (tex && tex.dispose) { try { tex.dispose(); } catch (_) {} }
      if (tex && tex.image && typeof tex.image.close === 'function') { try { tex.image.close(); } catch (_) {} }
      this.estimatedBytes = Math.max(0, this.estimatedBytes - (tex?.userData?.estBytes || 0));
      this.imageCache.delete(firstKey);
    }
  },

  async warmMemoryIfEnabled(enabled) {
    if (!enabled) return false;
    await this.loadManifest();
    return true;
  }
};

// ===== Quality Tier Manager (Low / Medium / High / Ultra folders + on-demand missing downloads) =====
const QUALITY_TIER_LIST = ['low', 'medium', 'high', 'ultra'];

const TierAssetManager = {
  manifests: {},

  normalizeTier(presetOrTier) {
    if (presetOrTier === 'very_very_low' || presetOrTier === 'very_low' || presetOrTier === 'low') return 'low';
    if (presetOrTier === 'medium') return 'medium';
    if (presetOrTier === 'ultra') return 'ultra';
    return 'high';
  },

  async loadTierManifest(tier) {
    const tName = this.normalizeTier(tier);
    if (this.manifests[tName]) return this.manifests[tName];
    try {
      const res = await fetch(`./assets/tiers/${tName}/manifest.json`);
      if (!res.ok) return null;
      const data = await res.json();
      this.manifests[tName] = data;
      return data;
    } catch (_) {
      return null;
    }
  },

  async getMissingForTier(tier) {
    const tName = this.normalizeTier(tier);
    if (tName === 'low') return { tier: 'low', missing: [], missingBytes: 0, totalFiles: 0, cachedFiles: 0, label: 'Low Tier (Built-in)' };
    const [tierMan, rootMan] = await Promise.all([this.loadTierManifest(tName), HDPackManager.loadManifest()]);
    const files = (tierMan && Array.isArray(tierMan.files)) ? tierMan.files : [];
    const sizes = (rootMan && rootMan.sizes) || {};
    if (!('caches' in window) || !files.length) {
      return { tier: tName, missing: [], missingBytes: 0, totalFiles: files.length, cachedFiles: 0, label: tierMan?.label || tName.toUpperCase() };
    }
    const cache = await caches.open(HD_CACHE_NAME);
    const missing = [];
    let missingBytes = 0;
    let cachedFiles = 0;
    for (let i = 0; i < files.length; i++) {
      const url = files[i];
      const expected = Number(sizes[url] || 0);
      const hit = await cache.match(url);
      if (hit) {
        cachedFiles++;
      } else {
        missing.push({ url, expected });
        missingBytes += expected;
      }
    }
    return {
      tier: tName,
      missing,
      missingBytes,
      totalFiles: files.length,
      cachedFiles,
      label: tierMan?.label || tName.toUpperCase(),
      description: tierMan?.description || ''
    };
  },

  async downloadMissing(missingItems, onProgress, abortSignal) {
    if (!('caches' in window)) throw new Error('Cache API unavailable');
    const cache = await caches.open(HD_CACHE_NAME);
    const totalBytes = missingItems.reduce((a, b) => a + (b.expected || 0), 0);
    let doneBytes = 0;
    const started = performance.now();
    for (let i = 0; i < missingItems.length; i++) {
      if (abortSignal && abortSignal.aborted) return { aborted: true, doneBytes };
      const item = missingItems[i];
      const res = await fetch(item.url, abortSignal ? { signal: abortSignal } : undefined);
      if (!res.ok) continue;
      const buf = await res.clone().arrayBuffer();
      await cache.put(item.url, res);
      doneBytes += buf.byteLength || item.expected || 0;
      const elapsedSec = Math.max(0.15, (performance.now() - started) / 1000);
      const speedBps = doneBytes / elapsedSec;
      const pct = totalBytes > 0 ? Math.min(100, Math.round((doneBytes / totalBytes) * 100)) : Math.round(((i + 1) / missingItems.length) * 100);
      if (onProgress) onProgress({ pct, doneBytes, totalBytes, speedBps, index: i + 1, count: missingItems.length });
    }
    return { aborted: false, doneBytes, count: missingItems.length };
  }
};

function showTierDownloadModal(targetPreset, lang = 'en') {
  const isAr = lang === 'ar';
  const modalLayer = document.getElementById('modal-layer');
  return new Promise(async (resolve) => {
    const info = await TierAssetManager.getMissingForTier(targetPreset);
    if (!info.missing || info.missing.length === 0 || !modalLayer) {
      audio.setQualityTier(targetPreset);
      resolve({ applied: true, downloaded: false });
      return;
    }
    if (!navigator.onLine) {
      showTransientToast(isAr ? 'لا يوجد اتصال: سيتم استخدام الملفات المتاحة محليًا فقط.' : 'Offline: using locally cached assets for this tier.');
      resolve({ applied: true, downloaded: false });
      return;
    }
    const mb = (info.missingBytes / (1024 * 1024)).toFixed(1);
    modalLayer.classList.remove('hidden');
    modalLayer.innerHTML = `
      <div class="modal-card tier-modal-card">
        <div class="row-between">
          <h3 style="margin:0;">${isAr ? 'تحميل ملفات الجودة' : 'Download Quality Tier'}</h3>
          <span class="tier-chip active">${escHtml(info.tier.toUpperCase())}</span>
        </div>
        <p style="font-size:13px;color:#cbd5e1;margin:8px 0;">
          ${escHtml(info.label)}${info.description ? `<br><span style="color:var(--muted);font-size:12px;">${escHtml(info.description)}</span>` : ''}
        </p>
        <div class="tier-modal-meta">
          <span>${isAr ? 'المطلوب تحميله:' : 'Missing download:'} <strong>${mb} MB</strong> (${info.missing.length} ${isAr ? 'ملفات' : 'files'})</span>
          <span>${isAr ? 'محفوظ مسبقًا:' : 'Already cached:'} <strong>${info.cachedFiles}/${info.totalFiles}</strong></span>
        </div>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 8px;">
          ${isAr ? 'يُحمّل مرة واحدة فقط ويُحفظ للعب بدون إنترنت.' : 'Downloaded once and cached offline in the service worker. Only missing files are fetched.'}
        </p>
        <div id="td-prog-wrap" class="hidden">
          <div class="tier-prog-wrap"><div id="td-prog-fill" class="tier-prog-fill"></div></div>
          <div id="td-prog-text" style="font-size:11px;color:#7dd3fc;">0%</div>
        </div>
        <div id="td-err" class="hidden" style="font-size:12px;color:#f87171;margin:6px 0;"></div>
        <div class="row-between" style="margin-top:12px;">
          <button id="td-cancel" class="btn">${isAr ? 'إلغاء' : 'Cancel'}</button>
          <button id="td-go" class="btn btn-primary">${isAr ? `تحميل (${mb} MB)` : `Download & Apply (${mb} MB)`}</button>
        </div>
      </div>
    `;
    let ctrl = null;
    const close = (result) => {
      document.removeEventListener('keydown', onKey);
      modalLayer.classList.add('hidden');
      modalLayer.innerHTML = '';
      resolve(result);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (ctrl) ctrl.abort();
        close({ applied: false, cancelled: true });
      }
    };
    document.addEventListener('keydown', onKey);
    document.getElementById('td-cancel').onclick = () => {
      if (ctrl) ctrl.abort();
      close({ applied: false, cancelled: true });
    };
    document.getElementById('td-go').onclick = async () => {
      const goBtn = document.getElementById('td-go');
      const wrap = document.getElementById('td-prog-wrap');
      const fill = document.getElementById('td-prog-fill');
      const txt = document.getElementById('td-prog-text');
      const errEl = document.getElementById('td-err');
      goBtn.disabled = true;
      goBtn.textContent = isAr ? 'جاري التحميل...' : 'Downloading...';
      wrap.classList.remove('hidden');
      ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      try {
        const res = await TierAssetManager.downloadMissing(info.missing, (p) => {
          if (fill) fill.style.width = `${p.pct}%`;
          if (txt) {
            const dMB = (p.doneBytes / (1024 * 1024)).toFixed(1);
            const tMB = (p.totalBytes / (1024 * 1024)).toFixed(1);
            const spd = (p.speedBps / (1024 * 1024)).toFixed(2);
            txt.textContent = `${p.pct}% · ${dMB}/${tMB} MB · ${spd} MB/s (${p.index}/${p.count})`;
          }
        }, ctrl ? ctrl.signal : null);
        if (res.aborted) {
          close({ applied: false, cancelled: true });
          return;
        }
        audio.setQualityTier(targetPreset);
        close({ applied: true, downloaded: true });
      } catch (err) {
        if (ctrl && ctrl.signal && ctrl.signal.aborted) {
          close({ applied: false, cancelled: true });
          return;
        }
        if (errEl) {
          errEl.textContent = isAr ? 'فشل التحميل. تحقق من الاتصال.' : 'Download interrupted. Previous quality kept.';
          errEl.classList.remove('hidden');
        }
        goBtn.disabled = false;
        goBtn.textContent = isAr ? 'إعادة المحاولة' : 'Retry Download';
      }
    };
  });
}

function showBenchmarkModal(lang = 'en') {
  const isAr = lang === 'ar';
  const modalLayer = document.getElementById('modal-layer');
  return new Promise(async (resolve) => {
    if (!modalLayer) {
      const info = await detectDeviceAndRecommend(true);
      resolve({ aborted: false, info, pickedPreset: info.preset, fps: 30 });
      return;
    }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    modalLayer.classList.remove('hidden');
    modalLayer.innerHTML = `
      <div class="modal-card tier-modal-card">
        <h3 style="margin:0 0 6px;">${isAr ? 'قياس أداء الجهاز (10 ثوانٍ)' : 'Finding Your Best Settings (~10s)'}</h3>
        <p style="font-size:12px;color:var(--muted);margin:0 0 8px;">
          ${isAr ? 'نختبر كل مستويات الجودة لاختيار أعلى إعداد يحافظ على سلاسة الإطارات.' : 'Testing each graphics tier to pick the highest preset that holds a smooth target FPS.'}
        </p>
        <div class="tier-prog-wrap"><div id="bm-fill" class="tier-prog-fill"></div></div>
        <div class="tier-modal-meta">
          <span id="bm-stage">${isAr ? 'جاري التحضير...' : 'Starting...'}</span>
          <span id="bm-fps">— FPS</span>
        </div>
        <div style="font-size:11px;color:var(--muted);" id="bm-time">0.0s / 10.0s</div>
        <div style="display:flex;justify-content:flex-end;margin-top:12px;">
          <button id="bm-cancel" class="btn">${isAr ? 'إلغاء' : 'Cancel'}</button>
        </div>
      </div>
    `;
    const onKey = (e) => { if (e.key === 'Escape' && ctrl) ctrl.abort(); };
    document.addEventListener('keydown', onKey);
    document.getElementById('bm-cancel').onclick = () => { if (ctrl) ctrl.abort(); };

    const [detInfo, bench] = await Promise.all([
      detectDeviceAndRecommend(false),
      runTenSecondBenchmark((p) => {
        const fill = document.getElementById('bm-fill');
        const stg = document.getElementById('bm-stage');
        const fps = document.getElementById('bm-fps');
        const tm = document.getElementById('bm-time');
        if (fill) fill.style.width = `${p.pct}%`;
        if (stg) stg.textContent = `${isAr ? 'اختبار:' : 'Testing:'} ${p.stageLabel} (${p.stageIndex}/${p.totalStages})`;
        if (fps) fps.textContent = `${p.liveFps} FPS`;
        if (tm) tm.textContent = `${p.elapsedSec}s / 10.0s`;
      }, ctrl ? ctrl.signal : null)
    ]);
    document.removeEventListener('keydown', onKey);
    modalLayer.classList.add('hidden');
    modalLayer.innerHTML = '';
    if (bench.aborted) {
      resolve({ aborted: true });
      return;
    }
    const pickedPreset = bench.picked?.preset || detInfo.preset || 'low';
    const isWeak = ['very_very_low', 'very_low', 'low'].includes(pickedPreset);
    const recommendedFps = detInfo.hz >= 120 && !isWeak ? 120 : detInfo.hz >= 90 && !isWeak ? 90 : isWeak ? 30 : 60;
    const mergedInfo = { ...detInfo, preset: pickedPreset, recommendedFps, bench: { avgMs: bench.avgMs, score: Math.round(bench.fps * 2) } };
    resolve({ aborted: false, info: mergedInfo, pickedPreset, fps: bench.fps });
  });
}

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
    const silenced = sil === 'pistol_silenced';
    const auto = sil === 'pistol_auto';
    const rev = sil === 'pistol_revolver';
    const len = long ? 0.30 : rev ? 0.29 : silenced ? 0.21 : short ? 0.18 : auto ? 0.24 : 0.22;
    add(new THREE.BoxGeometry(0.042, 0.048, len), matPrimary, 0, 0.03, len * 0.25, 0, 0, 0, 'slide');
    add(new THREE.BoxGeometry(0.038, 0.032, len * 0.85), matDark, 0, -0.005, len * 0.2);
    add(new THREE.BoxGeometry(0.034, 0.11, 0.048), matDark, 0, -0.065, -0.02, 0.22, 0, 0);
    add(new THREE.BoxGeometry(0.028, auto ? 0.11 : 0.025, 0.04), matEdge, 0, auto ? -0.14 : -0.115, auto ? -0.01 : -0.03, 0.22, 0, 0, 'mag');
    add(new THREE.BoxGeometry(0.01, 0.012, 0.012), matGlow, 0, 0.06, len * 0.65);
    if (long) add(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 6), matDark, 0, 0.025, len * 0.85, Math.PI / 2);
    if (silenced) add(new THREE.CylinderGeometry(0.018, 0.018, 0.19, 8), matDark, 0, 0.03, len * 0.72 + 0.10, Math.PI / 2);
    if (rev) {
      add(new THREE.CylinderGeometry(0.030, 0.030, 0.068, 8), matEdge, 0, 0.015, 0.055, Math.PI / 2);
      add(new THREE.CylinderGeometry(0.014, 0.014, 0.19, 6), matDark, 0, 0.032, 0.23, Math.PI / 2);
    }
    if (auto) add(new THREE.BoxGeometry(0.026, 0.026, 0.14), matDark, 0, 0.03, -0.10);
  } else if (sil === 'sniper_semi') {
    const matScopeLens = new THREE.MeshBasicMaterial({ color: '#4ade80' });
    add(new THREE.BoxGeometry(0.064, 0.092, 0.50), matPrimary, 0, 0.002, 0.10);
    add(new THREE.BoxGeometry(0.050, 0.058, 0.25), matDark, 0, 0.010, 0.43);
    add(new THREE.CylinderGeometry(0.017, 0.018, 0.50, 8), matDark, 0, 0.026, 0.60, Math.PI / 2);
    add(new THREE.BoxGeometry(0.036, 0.032, 0.06), matEdge, 0, 0.026, 0.87);
    add(new THREE.CylinderGeometry(0.021, 0.021, 0.22, 10), matDark, 0, 0.088, 0.09, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.028, 0.023, 0.08, 10), matPrimary, 0, 0.088, 0.21, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 10), matScopeLens, 0, 0.088, 0.252, Math.PI / 2);
    add(new THREE.BoxGeometry(0.044, 0.052, 0.24), matPrimary, 0, 0.010, -0.22);
    add(new THREE.BoxGeometry(0.040, 0.095, 0.042), matDark, 0, -0.02, -0.34);
    add(new THREE.BoxGeometry(0.038, 0.115, 0.072), matEdge, 0, -0.085, 0.13, 0.08, 0, 0, 'mag');
  } else if (sil === 'rifle_burst' || sil === 'rifle_marksman' || sil === 'rifle_silenced' || sil === 'rifle_heavy') {
    const isSil = sil === 'rifle_silenced';
    const isDmr = sil === 'rifle_marksman';
    const isHvy = sil === 'rifle_heavy';
    const bodyLen = isDmr ? 0.56 : isHvy ? 0.52 : 0.48;
    add(new THREE.BoxGeometry(isHvy ? 0.074 : 0.062, isHvy ? 0.106 : 0.092, bodyLen), matPrimary, 0, 0.006, 0.10);
    add(new THREE.BoxGeometry(0.048, 0.062, 0.24), matDark, 0, 0.012, 0.40);
    add(new THREE.CylinderGeometry(0.016, 0.016, isDmr ? 0.36 : 0.28, 8), matDark, 0, 0.022, isDmr ? 0.62 : 0.56, Math.PI / 2);
    if (isSil) add(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 10), matDark, 0, 0.022, 0.68, Math.PI / 2);
    if (isHvy) add(new THREE.BoxGeometry(0.056, 0.042, 0.08), matEdge, 0, 0.022, 0.72);
    add(new THREE.BoxGeometry(0.038, 0.125, 0.065), matEdge, 0, -0.09, 0.14, isDmr ? 0.05 : 0.24, 0, 0, 'mag');
    add(new THREE.BoxGeometry(0.046, 0.085, 0.22), matDark, 0, 0.0, -0.22);
    add(new THREE.BoxGeometry(0.036, 0.095, 0.048), matDark, 0, -0.068, -0.04, 0.22);
    // Compact rail optic for marksman / burst / silenced / heavy
    add(new THREE.BoxGeometry(0.034, 0.036, isDmr ? 0.16 : 0.09), matDark, 0, 0.072, 0.09);
    add(new THREE.BoxGeometry(0.026, 0.024, 0.008), matGlow, 0, 0.072, isDmr ? 0.172 : 0.136);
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

const AGENT_ZEY = {
  id: 'zey',
  name: 'ZEY',
  role: 'ASSASSIN-TECH DUELIST',
  tagline: 'Precision steel, glowing circuitry, zero hesitation.',
  bio: 'An agile tactical infiltrator equipped with an augmented mechanical right arm that channels kinetic dash impulses and rapid-bounce flash tech.'
};

const _zeyPortraitCache = new Map();
function getZeyPortraitDataUrl(kind = 'headshot', accentHex = '#38bdf8') {
  const key = `${kind}:${accentHex}`;
  if (_zeyPortraitCache.has(key)) return _zeyPortraitCache.get(key);
  const w = kind === 'full' ? 320 : 256;
  const h = kind === 'full' ? 480 : 256;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  // Stylized dark tactical backdrop + subtle diagonal tech glow
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#07111f');
  bg.addColorStop(0.55, '#111c2e');
  bg.addColorStop(1, '#090d16');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += 28) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - 90, h); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const glow = ctx.createRadialGradient(w * 0.52, kind === 'full' ? h * 0.34 : h * 0.44, 10, w * 0.52, h * 0.42, w * 0.56);
  glow.addColorStop(0, accentHex + '44');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const scale = kind === 'full' ? 1.0 : 1.55;
  const cy = kind === 'full' ? 112 : 128;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (kind === 'full') {
    // Legs & tactical boots
    ctx.fillStyle = '#151c28';
    ctx.fillRect(-34, 145, 28, 130);
    ctx.fillRect(6, 145, 28, 130);
    // Knee plates
    ctx.fillStyle = '#273449';
    ctx.fillRect(-36, 198, 32, 22);
    ctx.fillRect(4, 198, 32, 22);
    // Boots + accent heel
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-40, 272, 38, 34);
    ctx.fillRect(2, 272, 38, 34);
    ctx.fillStyle = accentHex;
    ctx.fillRect(-38, 294, 34, 5);
    ctx.fillRect(4, 294, 34, 5);

    // Slim athletic techwear jacket torso
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-48, 36); ctx.lineTo(48, 36); ctx.lineTo(36, 152); ctx.lineTo(-36, 152); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = accentHex; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-36, 52); ctx.lineTo(0, 96); ctx.lineTo(36, 52); ctx.stroke();

    // Normal LEFT arm (viewer's left side)
    ctx.fillStyle = '#263348';
    ctx.beginPath(); ctx.moveTo(-48, 40); ctx.lineTo(-74, 52); ctx.lineTo(-82, 146); ctx.lineTo(-56, 148); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0ac84'; ctx.fillRect(-80, 146, 22, 26);

    // Mechanical ROBOTIC RIGHT arm (viewer's right side) with exposed glowing joints
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(48, 40); ctx.lineTo(78, 52); ctx.lineTo(88, 152); ctx.lineTo(60, 154); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(68, 92, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = accentHex; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(68, 92, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(64, 56); ctx.lineTo(76, 144); ctx.stroke();
    // Robotic hand
    ctx.fillStyle = '#475569'; ctx.fillRect(62, 152, 26, 26);
    ctx.fillStyle = accentHex; ctx.fillRect(66, 162, 18, 4);
  } else {
    // Shoulders crop for headshot
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(-78, 95); ctx.lineTo(-42, 42); ctx.lineTo(42, 42); ctx.lineTo(78, 95); ctx.closePath(); ctx.fill();
    // High asymmetric collar + robotic shoulder edge
    ctx.strokeStyle = accentHex; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-32, 48); ctx.lineTo(0, 74); ctx.lineTo(32, 48); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillRect(42, 42, 28, 36);
    ctx.fillStyle = accentHex; ctx.fillRect(48, 54, 16, 4);
  }

  // Neck & sculpted angular head
  ctx.fillStyle = '#cf9770';
  ctx.fillRect(-13, 22, 26, 24);
  ctx.fillStyle = '#e0ac84';
  ctx.beginPath();
  ctx.moveTo(-29, -34); ctx.lineTo(29, -34); ctx.lineTo(25, 16); ctx.lineTo(0, 32); ctx.lineTo(-25, 16); ctx.closePath(); ctx.fill();

  // Sharp eyes, angled eyebrows, clean nose & mouth
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-19, -8, 13, 6); ctx.fillRect(6, -8, 13, 6);
  ctx.fillStyle = accentHex;
  ctx.fillRect(-14, -8, 6, 6); ctx.fillRect(9, -8, 6, 6);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-12, -7, 3, 4); ctx.fillRect(10, -7, 3, 4);
  // Eyebrows
  ctx.strokeStyle = '#111827'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(-5, -11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(5, -11); ctx.stroke();
  // Nose & sharp mouth
  ctx.strokeStyle = '#b97b54'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-2, 8); ctx.lineTo(3, 8); ctx.stroke();
  ctx.strokeStyle = '#5c3b28'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, 17); ctx.lineTo(8, 16); ctx.stroke();

  // Spiky swept-back dark hair
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-34, -14); ctx.lineTo(-42, -46); ctx.lineTo(-18, -38);
  ctx.lineTo(-26, -64); ctx.lineTo(0, -46); ctx.lineTo(14, -68);
  ctx.lineTo(24, -44); ctx.lineTo(44, -54); ctx.lineTo(34, -18);
  ctx.lineTo(24, -30); ctx.lineTo(-24, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = accentHex; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-22, -56); ctx.lineTo(8, -42); ctx.lineTo(36, -50); ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.restore();

  // Subtle corner frame + label
  ctx.strokeStyle = accentHex; ctx.lineWidth = 2.5;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  ctx.fillStyle = accentHex;
  ctx.font = '900 13px sans-serif';
  ctx.fillText('AGENT ZEY', 12, h - 12);

  let url = '';
  try { url = c.toDataURL('image/webp', 0.9); } catch (_) {}
  if (!url || !url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
  _zeyPortraitCache.set(key, url);
  return url;
}

// Original Agent 'ZEY' player/bot model (used in EVERY mode with team accent color & LOD)
function buildCharacterModel(THREE, _charLook, options = {}) {
  const q = options.quality || 'high';
  const isVeryLow = q === 'very_very_low' || q === 'very_low';
  const isLow = q === 'low' || isVeryLow;
  const isMoon = options.team === 'moon';
  const accentHex = isMoon ? '#38bdf8' : '#f59e0b';
  const accentDark = isMoon ? '#0c4a6e' : '#78350f';
  const root = new THREE.Group();
  root.name = 'agentZey';
  const bodyRoot = new THREE.Group();
  bodyRoot.name = 'bodyRoot';
  root.add(bodyRoot);

  const mkMat = (color, rough = 0.68, metal = 0.14) => isLow
    ? new THREE.MeshLambertMaterial({ color })
    : new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

  const matSkin = mkMat('#dfa980', 0.66, 0.03);
  const matJacket = mkMat('#1c2536', 0.58, 0.18);
  const matPants = mkMat('#121822', 0.74, 0.10);
  const matArmor = mkMat('#0f172a', 0.40, 0.42);
  const matMetal = mkMat('#475569', 0.28, 0.78);
  const matMetalDark = mkMat('#1e293b', 0.34, 0.68);
  const matTrim = mkMat(accentDark, 0.48, 0.28);
  const matBoots = mkMat('#090d16', 0.58, 0.18);
  const matSole = mkMat('#cbd5e1', 0.80, 0.04);
  const matHair = mkMat('#0f172a', 0.72, 0.10);
  const matGlow = new THREE.MeshBasicMaterial({ color: accentHex });

  const addTo = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  };

  // Soft radial blob shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 1.08),
    new THREE.MeshBasicMaterial({ map: getSoftBlobShadowTexture(THREE), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  shadow.name = 'blobShadow';
  root.add(shadow);

  // Slim athletic legs with angular knee plates & combat boots
  const makeLeg = (xOff) => {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.88, 0);
    addTo(hip, new THREE.BoxGeometry(0.145, 0.41, 0.16), matPants, 0, -0.20, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    if (!isLow) addTo(knee, new THREE.BoxGeometry(0.13, 0.11, 0.09), matArmor, 0, 0.0, 0.072);
    addTo(knee, new THREE.BoxGeometry(0.122, 0.36, 0.14), matPants, 0, -0.18, 0);
    addTo(knee, new THREE.BoxGeometry(0.14, 0.11, 0.25), matBoots, 0, -0.40, 0.044);
    addTo(knee, new THREE.BoxGeometry(0.146, 0.026, 0.26), matSole, 0, -0.454, 0.044);
    if (!isVeryLow) addTo(knee, new THREE.BoxGeometry(0.144, 0.022, 0.06), matGlow, 0, -0.37, -0.065);
    hip.add(knee);
    hip.userData = { knee };
    bodyRoot.add(hip);
    return hip;
  };
  const legL = makeLeg(-0.11);
  const legR = makeLeg(0.11);

  // Pelvis & sleek techwear utility belt
  addTo(bodyRoot, new THREE.BoxGeometry(0.35, 0.13, 0.21), matArmor, 0, 0.90, 0);
  if (!isLow) {
    addTo(bodyRoot, new THREE.BoxGeometry(0.08, 0.065, 0.04), matGlow, 0, 0.91, 0.115);
    addTo(bodyRoot, new THREE.BoxGeometry(0.065, 0.11, 0.07), matTrim, -0.185, 0.90, 0);
  }

  // Torso: slim athletic V-taper techwear jacket + asymmetric high collar
  const torso = new THREE.Group();
  torso.position.set(0, 0.97, 0);
  bodyRoot.add(torso);
  const chestW = 0.44;
  addTo(torso, new THREE.BoxGeometry(0.29, 0.20, 0.19), matJacket, 0, 0.10, 0);
  addTo(torso, new THREE.BoxGeometry(chestW, 0.30, 0.24), matJacket, 0, 0.33, 0);
  addTo(torso, new THREE.BoxGeometry(chestW + 0.02, 0.25, 0.26), matArmor, 0, 0.31, 0.004);
  addTo(torso, new THREE.BoxGeometry(0.28, 0.032, 0.018), matGlow, 0, 0.39, 0.145);
  // High asymmetric assassin-tech collar lapels
  addTo(torso, new THREE.BoxGeometry(0.23, 0.085, 0.21), matTrim, 0, 0.495, 0);
  if (!isLow) {
    addTo(torso, new THREE.BoxGeometry(0.045, 0.12, 0.16), matGlow, -0.125, 0.515, 0.015, 0, 0, -0.18);
    addTo(torso, new THREE.BoxGeometry(0.045, 0.10, 0.16), matMetal, 0.125, 0.505, 0.015, 0, 0, 0.18);
    addTo(torso, new THREE.BoxGeometry(0.16, 0.26, 0.08), matArmor, 0, 0.31, -0.155);
    addTo(torso, new THREE.BoxGeometry(0.14, 0.026, 0.02), matGlow, 0, 0.39, -0.198);
  }
  // Neck
  addTo(torso, new THREE.CylinderGeometry(0.052, 0.064, 0.10, isLow ? 6 : 8), matSkin, 0, 0.535, 0.01);

  // Head: sculpted angular face, sharp eyes, eyebrows, nose, mouth & spiky swept-back hair
  const head = new THREE.Group();
  head.position.set(0, 0.675, 0.01);
  torso.add(head);

  addTo(head, new THREE.BoxGeometry(0.215, 0.235, 0.215), matSkin, 0, 0.02, 0);
  addTo(head, new THREE.BoxGeometry(0.165, 0.085, 0.16), matSkin, 0, -0.078, 0.03); // sharp jaw
  addTo(head, new THREE.BoxGeometry(0.030, 0.048, 0.044), matSkin, 0, -0.002, 0.118); // nose
  // Sharp eyes + glowing iris + eyebrows + mouth
  const matWhite = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  addTo(head, new THREE.BoxGeometry(0.054, 0.026, 0.012), matWhite, -0.052, 0.030, 0.109);
  addTo(head, new THREE.BoxGeometry(0.054, 0.026, 0.012), matWhite, 0.052, 0.030, 0.109);
  addTo(head, new THREE.BoxGeometry(0.026, 0.024, 0.016), matGlow, -0.048, 0.030, 0.112);
  addTo(head, new THREE.BoxGeometry(0.026, 0.024, 0.016), matGlow, 0.048, 0.030, 0.112);
  addTo(head, new THREE.BoxGeometry(0.062, 0.018, 0.018), matHair, -0.054, 0.058, 0.112, 0, 0, -0.22);
  addTo(head, new THREE.BoxGeometry(0.062, 0.018, 0.018), matHair, 0.054, 0.058, 0.112, 0, 0, 0.22);
  addTo(head, new THREE.BoxGeometry(0.054, 0.012, 0.014), matArmor, 0, -0.048, 0.108);

  // Spiky swept-back hair (LOD scales spike count)
  addTo(head, new THREE.BoxGeometry(0.24, 0.095, 0.24), matHair, 0, 0.115, -0.01);
  addTo(head, new THREE.BoxGeometry(0.225, 0.17, 0.09), matHair, 0, 0.04, -0.095);
  addTo(head, new THREE.BoxGeometry(0.068, 0.075, 0.17), matHair, 0, 0.175, -0.03, 0.36, 0, 0);
  if (!isVeryLow) {
    addTo(head, new THREE.BoxGeometry(0.056, 0.068, 0.16), matHair, -0.07, 0.165, -0.02, 0.32, -0.18, 0.22);
    addTo(head, new THREE.BoxGeometry(0.056, 0.068, 0.16), matHair, 0.07, 0.165, -0.02, 0.32, 0.18, -0.22);
  }
  if (!isLow) {
    addTo(head, new THREE.BoxGeometry(0.042, 0.058, 0.14), matHair, -0.04, 0.20, -0.06, 0.52, -0.12, 0.15);
    addTo(head, new THREE.BoxGeometry(0.042, 0.058, 0.14), matHair, 0.04, 0.20, -0.06, 0.52, 0.12, -0.15);
    addTo(head, new THREE.BoxGeometry(0.026, 0.06, 0.05), matGlow, -0.12, 0.01, 0); // subtle comm earpiece
  }

  // Normal human LEFT arm (sleeve + skin wrist + tactical glove + wrist ability bar)
  const armL = new THREE.Group();
  armL.position.set(-0.275, 0.43, 0.01);
  addTo(armL, new THREE.BoxGeometry(0.13, 0.11, 0.14), matJacket, 0, 0.02, 0);
  addTo(armL, new THREE.BoxGeometry(0.098, 0.25, 0.105), matJacket, 0, -0.13, 0);
  addTo(armL, new THREE.BoxGeometry(0.090, 0.23, 0.096), matJacket, 0, -0.32, 0.07, -0.52);
  addTo(armL, new THREE.BoxGeometry(0.078, 0.05, 0.078), matSkin, 0, -0.38, 0.13, -0.52);
  addTo(armL, new THREE.BoxGeometry(0.088, 0.082, 0.098), matArmor, 0, -0.43, 0.17, -0.52);
  // Subtle glowing ability bar on left wrist
  addTo(armL, new THREE.BoxGeometry(0.096, 0.028, 0.048), matGlow, -0.01, -0.34, 0.11, -0.52);
  torso.add(armL);

  // Mechanical ROBOTIC RIGHT arm and hand (exposed joints, titanium armor, glowing lines!)
  const armR = new THREE.Group();
  armR.position.set(0.275, 0.43, 0.01);
  addTo(armR, new THREE.BoxGeometry(0.145, 0.12, 0.155), matMetal, 0, 0.025, 0); // robotic pauldron
  addTo(armR, new THREE.BoxGeometry(0.15, 0.024, 0.12), matGlow, 0.01, 0.07, 0);
  addTo(armR, new THREE.BoxGeometry(0.096, 0.23, 0.10), matMetalDark, 0, -0.11, 0);
  // Exposed glowing elbow joint cylinder
  addTo(armR, new THREE.CylinderGeometry(0.052, 0.052, 0.12, isLow ? 6 : 10), matGlow, 0, -0.23, 0.01, 0, 0, Math.PI / 2);
  addTo(armR, new THREE.BoxGeometry(0.096, 0.24, 0.102), matMetal, 0, -0.32, 0.07, -0.52);
  if (!isVeryLow) {
    addTo(armR, new THREE.BoxGeometry(0.022, 0.22, 0.026), matGlow, 0.045, -0.32, 0.085, -0.52);
    addTo(armR, new THREE.BoxGeometry(0.022, 0.18, 0.022), matGlow, -0.045, -0.32, 0.085, -0.52);
  }
  // Articulated robotic hand
  addTo(armR, new THREE.BoxGeometry(0.094, 0.088, 0.106), matMetal, 0, -0.43, 0.17, -0.52);
  addTo(armR, new THREE.BoxGeometry(0.072, 0.022, 0.032), matGlow, 0, -0.425, 0.225, -0.52);
  torso.add(armR);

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

  // Whole-body enemy outline helper (never attaches to teammates; silhouette fallback on weak tiers)
  const outlineGroup = new THREE.Group();
  outlineGroup.name = 'enemyOutline';
  outlineGroup.visible = false;
  const silMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.30, 1.82, 8),
    new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.BackSide, transparent: true, opacity: 0.9, depthWrite: false })
  );
  silMesh.position.y = 0.92;
  silMesh.name = 'enemyOutlineSilhouette';
  outlineGroup.add(silMesh);

  const hullGroup = new THREE.Group();
  hullGroup.name = 'enemyOutlineHull';
  const hullMat = new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.BackSide, transparent: true, opacity: 0.9, depthWrite: false });
  const addHullBox = (parent, w, h, d, x, y, z) => {
    const hm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hullMat);
    hm.position.set(x, y, z);
    hm.userData = { isOutlineHull: true, baseW: w, baseH: h, baseD: d };
    parent.add(hm);
    return hm;
  };
  const outlineHulls = [];
  outlineHulls.push(addHullBox(hullGroup, chestW + 0.08, 0.56, 0.34, 0, 1.24, 0));
  outlineHulls.push(addHullBox(hullGroup, 0.28, 0.30, 0.28, 0, 1.66, 0.01));
  outlineHulls.push(addHullBox(hullGroup, 0.19, 0.88, 0.21, -0.11, 0.44, 0));
  outlineHulls.push(addHullBox(hullGroup, 0.19, 0.88, 0.21, 0.11, 0.44, 0));
  outlineGroup.add(hullGroup);
  bodyRoot.add(outlineGroup);

  root.userData = {
    bodyRoot, torso, head, legL, legR, armL, armR, gun, muzzleFlash, shadow,
    outlineGroup, outlineSil: silMesh, outlineHullGroup: hullGroup, outlineHullMat: hullMat, outlineHulls,
    walkPhase: Math.random() * 6.28, idlePhase: Math.random() * 6.28, crouchBlend: 0, deathBlend: 0
  };
  if (options.isEnemy && options.enemyOutline) {
    applyEnemyOutlineToMesh(root, options.enemyOutline, true, isVeryLow);
  }
  return root;
}

const ENEMY_OUTLINE_PRESETS = {
  red: '#ef4444',
  purple: '#a855f7',
  yellow: '#facc15',
  cyan: '#06b6d4',
  green: '#22c55e'
};

function applyEnemyOutlineToMesh(mesh, outlineCfg, isEnemy, isWeakTier) {
  if (!mesh || !mesh.userData || !mesh.userData.outlineGroup) return;
  const u = mesh.userData;
  const cfg = outlineCfg || { enabled: true, color: '#ef4444', thickness: 1.0, opacity: 0.9 };
  if (!isEnemy || cfg.enabled === false) {
    u.outlineGroup.visible = false;
    return;
  }
  u.outlineGroup.visible = true;
  const col = chNormHex(cfg.color, '#ef4444');
  const op = chClamp(cfg.opacity, 0.15, 1.0, 0.9);
  const thick = chClamp(cfg.thickness, 0.5, 2.5, 1.0);
  const useSil = Boolean(isWeakTier);
  u.outlineSil.visible = useSil;
  u.outlineHullGroup.visible = !useSil;
  if (useSil) {
    u.outlineSil.material.color.set(col);
    u.outlineSil.material.opacity = op;
    const s = 1 + (thick - 1) * 0.14;
    u.outlineSil.scale.set(s, 1.0 + (thick - 1) * 0.04, s);
  } else {
    u.outlineHullMat.color.set(col);
    u.outlineHullMat.opacity = op;
    const inflate = 1 + (thick - 1) * 0.12;
    u.outlineHulls.forEach((hm) => {
      hm.scale.set(inflate, 1 + (thick - 1) * 0.04, inflate);
    });
  }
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
    // Agent Zey FP hands: NORMAL left arm/hand + MECHANICAL ROBOTIC RIGHT arm/hand
    const matSleeve = new THREE.MeshStandardMaterial({ color: '#1c2536', roughness: 0.68, metalness: 0.12 });
    const matTrim = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35, metalness: 0.35 });
    const matSkin = new THREE.MeshStandardMaterial({ color: '#dfa980', roughness: 0.65, metalness: 0.02 });
    const matGlove = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.50, metalness: 0.28 });
    const matKnuckle = new THREE.MeshStandardMaterial({ color: '#273449', roughness: 0.38, metalness: 0.55 });
    const matRobot = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.26, metalness: 0.82 });
    const matRobotDark = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.34, metalness: 0.72 });
    const matGlow = new THREE.MeshBasicMaterial({ color: '#38bdf8' });

    const makeArm = (grp, isLeft) => {
      if (isLeft) {
        // Normal human left arm + glowing wrist ability bar
        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.066, 0.34), matSleeve);
        sleeve.position.set(0, -0.008, 0.22);
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.070, 0.024), matTrim);
        cuff.position.set(0, -0.006, 0.055);
        const wrist = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.052, 0.048), matSkin);
        wrist.position.set(0, -0.003, 0.026);
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.054, 0.080), matGlove);
        palm.position.set(0, 0.0, -0.022);
        const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.018, 0.034), matKnuckle);
        knuckle.position.set(0, 0.023, -0.042);
        const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.038, 0.036), matSkin);
        fingers.position.set(0.016, -0.004, -0.068);
        fingers.rotation.x = 0.35;
        const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.050), matSkin);
        thumb.position.set(0.030, 0.025, -0.022);
        thumb.rotation.set(-0.22, -0.35, 0);
        grp.add(sleeve, cuff, wrist, palm, knuckle, fingers, thumb);
      } else {
        // Mechanical robotic RIGHT arm: titanium chassis, exposed glowing wrist joint, conduits & alloy fingers
        const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.066, 0.32), matRobotDark);
        forearm.position.set(0, -0.008, 0.21);
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.024, 0.26), matRobot);
        plate.position.set(0, 0.022, 0.19);
        const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.27), matGlow);
        conduit.position.set(0.036, 0.008, 0.19);
        const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.078, 10), matGlow);
        joint.rotation.z = Math.PI / 2;
        joint.position.set(0, -0.002, 0.035);
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.056, 0.082), matRobot);
        palm.position.set(0, 0.0, -0.022);
        const coreBar = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.024), matGlow);
        coreBar.position.set(0, 0.028, -0.036);
        const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.040, 0.038), matRobotDark);
        fingers.position.set(-0.016, -0.004, -0.068);
        fingers.rotation.x = 0.35;
        const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.052), matRobot);
        thumb.position.set(-0.030, 0.026, -0.022);
        thumb.rotation.set(-0.22, 0.35, 0);
        grp.add(forearm, plate, conduit, joint, palm, coreBar, fingers, thumb);
      }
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

    const vm = (this.save && this.save.settings && this.save.settings.viewmodel) || {};
    const pos = vm.side || weaponCfg?.viewModelPos || 'right';
    const mag = Math.abs(this.pose.baseX);
    this.sideOffset = pos === 'left' ? -mag : pos === 'center' ? 0.0 : mag;
    this.applyViewmodelSettings(vm);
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

  applyViewmodelSettings(vm) {
    const cfg = vm || (this.save && this.save.settings && this.save.settings.viewmodel) || {};
    this.vmSide = ['left', 'center', 'right'].includes(cfg.side) ? cfg.side : 'right';
    this.vmX = chClamp(cfg.x, -0.15, 0.15, 0);
    this.vmY = chClamp(cfg.y, -0.12, 0.12, 0);
    this.vmZ = chClamp(cfg.z, -0.18, 0.18, 0);
    this.vmFov = chClamp(cfg.fov, 50, 90, 68);
    this.vmShowHands = cfg.showHands !== false;
    if (this.pose) {
      const mag = Math.abs(this.pose.baseX);
      this.sideOffset = this.vmSide === 'left' ? -mag : this.vmSide === 'center' ? 0.0 : mag;
    }
    if (this.leftArm) this.leftArm.visible = this.vmShowHands;
    if (this.rightArm) this.rightArm.visible = this.vmShowHands;
    if (this.weaponPivot) {
      const s = Math.max(0.68, Math.min(1.35, Math.tan((68 * Math.PI) / 360) / Math.tan((this.vmFov * Math.PI) / 360)));
      this.weaponPivot.scale.setScalar(s);
    }
  }

  update(dt, moveSpeed, scoped, grounded = true, vy = 0, lookDX = 0, lookDY = 0, walking = false, wallPull = 0) {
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

    const baseX = (this.sideOffset + (this.vmX || 0)) * (1 - this.scopeBlend) + this.swayX * (1 - this.scopeBlend * 0.8);
    const baseY = p.baseY + (this.vmY || 0) * (1 - this.scopeBlend) + adsLiftY - swapEase * 0.18 - this.landDip + this.airLift + this.swayY * (1 - this.scopeBlend * 0.8);
    let baseZ = p.baseZ + (this.vmZ || 0) * (1 - this.scopeBlend) + adsZ + sniperEyePull + this.recoilZ;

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
      // Smooth realistic flex/inspect animation per weapon category (skin flexStyle hook ready)
      const f = Math.max(0, Math.min(1, 1 - this.inspectT / 1.45));
      const cat = this.weaponDef?.category || 'rifle';
      const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const lift = f < 0.2 ? easeInOut(f / 0.2) : (f > 0.8 ? easeInOut((1 - f) / 0.2) : 1);
      const midSwing = Math.sin(f * Math.PI * 2);
      if (isMelee) {
        rotY += f * Math.PI * 2;
        rotZ += Math.sin(f * Math.PI) * 0.55;
        rotX += Math.sin(f * Math.PI * 2) * 0.22;
        baseZ -= Math.sin(f * Math.PI) * 0.05;
      } else if (cat === 'sidearm') {
        rotY += lift * 0.58 + midSwing * 0.24;
        rotZ -= lift * 0.42 - midSwing * 0.18;
        rotX += lift * 0.16;
        baseZ -= lift * 0.04;
      } else if (cat === 'sniper') {
        rotY += lift * 0.78 + midSwing * 0.16;
        rotZ -= lift * 0.48;
        rotX += lift * 0.22;
        baseZ -= lift * 0.06;
        if (this.boltMesh) {
          const bCycle = f > 0.32 && f < 0.72 ? Math.sin(((f - 0.32) / 0.40) * Math.PI) : 0;
          this.boltMesh.position.z = this.boltRestZ - bCycle * 0.08;
          this.boltMesh.rotation.z = bCycle * 0.65;
        }
      } else if (cat === 'shotgun' || cat === 'mg') {
        rotY += lift * 0.66 - midSwing * 0.18;
        rotZ -= lift * 0.34;
        rotX += lift * 0.18;
        baseZ -= lift * 0.03;
      } else {
        rotY += lift * 0.72 + midSwing * 0.20;
        rotZ -= lift * 0.44 + midSwing * 0.10;
        rotX += lift * 0.16;
        baseZ -= lift * 0.05;
        if (this.magMesh && f > 0.3 && f < 0.7) {
          const mp = Math.sin(((f - 0.3) / 0.4) * Math.PI);
          this.magMesh.position.y = this.magRestY - mp * 0.04;
        }
      }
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

    // Smooth weapon pullback & lower when close to a wall so barrel never clips through walls
    const wp = typeof wallPull === 'number' ? Math.max(0, Math.min(1, wallPull)) : 0;
    this.wallPull = (this.wallPull || 0) + (wp - (this.wallPull || 0)) * Math.min(1, dt * 16);
    if (this.wallPull > 0.01 && this.scopeBlend < 0.5) {
      const pAmt = this.wallPull * (1 - this.scopeBlend);
      baseZ += pAmt * 0.22;
      rotX -= pAmt * 0.42;
      rotY += pAmt * 0.14;
    }

    this.weaponPivot.position.set(
      baseX + Math.cos(this.bobT * 0.5) * ampX * (1 - this.scopeBlend * 0.85),
      baseY - this.wallPull * 0.08 * (1 - this.scopeBlend) + Math.sin(this.bobT) * ampY * (1 - this.scopeBlend * 0.85),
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
  const col = [];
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
      const vx = p[i] + sp.x;
      const vy = p[i + 1] + cy;
      const vz = p[i + 2] + sp.z;
      const nx = n[i], ny = n[i + 1], nz = n[i + 2];
      pos.push(vx, vy, vz);
      norm.push(nx, ny, nz);
      // Cheap baked vertex lighting + ground-contact ambient occlusion (zero runtime GPU cost)
      const groundAO = vy <= 0.2 ? 0.72 : (vy <= 0.85 ? 0.72 + (vy - 0.2) * 0.43 : 1.0);
      let shade = 0.94;
      if (ny > 0.5) shade = 1.06;
      else if (ny < -0.5) shade = 0.68;
      else {
        const sunDot = nx * 0.55 + nz * 0.42;
        shade = 0.88 + sunDot * 0.12;
      }
      const c = Math.max(0.55, Math.min(1.08, shade * groundAO));
      // Subtle warm sky lift on tops, cool bounce tint near ground
      const r = Math.min(1, c * (ny > 0.5 ? 1.02 : 0.99));
      const gr = Math.min(1, c * 1.0);
      const b = Math.min(1, c * (vy <= 0.4 ? 1.04 : (ny < 0.2 ? 1.02 : 0.98)));
      col.push(r, gr, b);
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
  merged.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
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
  const matWall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82, metalness: 0.08, vertexColors: true });
  const matCrate = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.60, metalness: 0.24, vertexColors: true });
  const matAccent = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.48, metalness: 0.24, vertexColors: true });
  const matBlue = new THREE.MeshStandardMaterial({ color: pal.thin || '#0284c7', roughness: 0.52, metalness: 0.24, vertexColors: true });
  const matWood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.05, vertexColors: true });

  // Lazily upgrade to real seamless PNG textures capped at preset maxTexSize (256/512 on weak tiers)
  if (hdEnabled) {
    const texCap = options.maxTexSize || (HDPackManager.isLowMemoryDevice() ? 512 : 2048);
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_floor.png`, matGround, fRepX / 2, fRepZ / 2, 4, texCap);
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_wall.png`, matWall, 1, 1, 4, texCap);
    HDPackManager.applyRealTextureToMaterial(THREE, `./assets/textures/${cfg.id}_crate.png`, matCrate, 1, 1, 4, texCap);
    HDPackManager.applyRealTextureToMaterial(THREE, './assets/textures/shared_wood.png', matWood, 1, 1, 4, texCap);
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
    vertexColors: true,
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
  } else if (cfg.id === 'citadel_tri') {
    // Big 3-site Spike fortress: A (West), B (Mid North), C (East)
    // Site divider bastions
    addBox(-19, 0, -6, 2.2, 4.0, 20, false, 'wall');
    addBox(-19, 0, 14, 2.2, 4.0, 10, false, 'wall');
    addBox(19, 0, -6, 2.2, 4.0, 20, false, 'wall');
    addBox(19, 0, 14, 2.2, 4.0, 10, false, 'wall');
    // Mid courtyard arches & glass gallery
    addBox(-8, 0, 6, 8, 3.4, 1.4, false, 'wall');
    addBox(8, 0, 6, 8, 3.4, 1.4, false, 'wall');
    addBox(0, 0, 10, 6.2, 2.8, 0.28, true, 'glass');
    addBox(-7, 0, -9, 1.6, 3.6, 9, false, 'wall');
    addBox(7, 0, -9, 1.6, 3.6, 9, false, 'wall');
    // Site cover stacks
    addBox(-31, 0, 1.5, 3.2, 1.9, 3.2, true, 'crate');
    addBox(-29, 1.9, 1.5, 1.7, 1.2, 1.7, true, 'accent');
    addBox(0, 0, -14, 3.4, 1.8, 2.6, true, 'wood');
    addBox(31, 0, 1.5, 3.2, 1.9, 3.2, true, 'crate');
    addBox(29, 1.9, 1.5, 1.7, 1.2, 1.7, true, 'blue');
    // Defender rotation walls
    addBox(-13, 0, -21, 9, 3.2, 1.5, false, 'wall');
    addBox(13, 0, -21, 9, 3.2, 1.5, false, 'wall');
    addBox(0, 0, -2, 2.4, 1.4, 2.4, true, 'crate');
    world.sites = [
      { id: 'A', label: 'A', x: -30.5, z: -4.5, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'A SITE' },
      { id: 'B', label: 'B', x: 0, z: -18.5, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'B SITE' },
      { id: 'C', label: 'C', x: 30.5, z: -4.5, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'C SITE' }
    ];
    world.callouts = [
      { name: 'A MAIN', x: -30, z: 12 }, { name: 'MID', x: 0, z: 3 }, { name: 'C MAIN', x: 30, z: 12 },
      { name: 'CT', x: 0, z: -27 }, { name: 'T SPAWN', x: 0, z: 26 }
    ];
    world.spawnsSun = [{ x: -12, y: 0, z: 27 }, { x: -6, y: 0, z: 27 }, { x: 0, y: 0, z: 27 }, { x: 6, y: 0, z: 27 }, { x: 12, y: 0, z: 27 }];
    world.spawnsMoon = [{ x: -18, y: 0, z: -27 }, { x: -9, y: 0, z: -27 }, { x: 0, y: 0, z: -27 }, { x: 9, y: 0, z: -27 }, { x: 18, y: 0, z: -27 }];
  } else if (cfg.id === 'foundry_ab') {
    // Big 2-site Spike industrial map: A (West), B (East), Mid Furnace Hall
    addBox(-14, 0, -2, 1.8, 4.2, 22, false, 'wall');
    addBox(14, 0, -2, 1.8, 4.2, 22, false, 'wall');
    addBox(-26, 0, 8, 12, 3.6, 1.6, false, 'wall');
    addBox(26, 0, 8, 12, 3.6, 1.6, false, 'wall');
    // Mid furnace block + glass control window
    addBox(0, 0, 0, 7.0, 2.8, 5.2, false, 'wall');
    addBox(0, 2.8, 0, 7.2, 0.4, 5.4, false, 'accent');
    addBox(-6.5, 0, -10, 5.0, 2.8, 0.28, true, 'glass');
    addBox(6.5, 0, -10, 5.0, 2.8, 0.28, true, 'glass');
    // Site A & B cover
    addBox(-27, 0, -10, 3.2, 1.8, 3.2, true, 'crate');
    addBox(-23, 0, -16, 2.2, 1.5, 2.2, true, 'wood');
    addBox(27, 0, -10, 3.2, 1.8, 3.2, true, 'crate');
    addBox(23, 0, -16, 2.2, 1.5, 2.2, true, 'wood');
    addBox(0, 0, 14, 3.4, 1.6, 2.2, true, 'crate');
    world.sites = [
      { id: 'A', label: 'A', x: -27, z: -15, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'A SITE' },
      { id: 'B', label: 'B', x: 27, z: -15, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'B SITE' }
    ];
    world.callouts = [
      { name: 'A MAIN', x: -27, z: 14 }, { name: 'FURNACE', x: 0, z: 0 }, { name: 'B MAIN', x: 27, z: 14 },
      { name: 'CT', x: 0, z: -22 }, { name: 'T SPAWN', x: 0, z: 23 }
    ];
    world.spawnsSun = [{ x: -12, y: 0, z: 24 }, { x: -6, y: 0, z: 24 }, { x: 0, y: 0, z: 24 }, { x: 6, y: 0, z: 24 }, { x: 12, y: 0, z: 24 }];
    world.spawnsMoon = [{ x: -12, y: 0, z: -24 }, { x: -6, y: 0, z: -24 }, { x: 0, y: 0, z: -24 }, { x: 6, y: 0, z: -24 }, { x: 12, y: 0, z: -24 }];
  } else if (cfg.id === 'harbor_ab') {
    // Big 2-site coastal container Spike map
    addBox(-15, 0, -10, 2.8, 3.2, 12, false, 'blue');
    addBox(15, 0, -10, 2.8, 3.2, 12, false, 'accent');
    addBox(-15, 0, 10, 2.8, 3.2, 10, false, 'crate');
    addBox(15, 0, 10, 2.8, 3.2, 10, false, 'crate');
    // Mid canal bridge pillars + glass customs booth
    addBox(-4.5, 0, 0, 1.8, 3.2, 10, false, 'wall');
    addBox(4.5, 0, 0, 1.8, 3.2, 10, false, 'wall');
    addBox(0, 0, -6.5, 6.2, 2.6, 0.28, true, 'glass');
    // Site crates
    addBox(-28, 0, -10, 3.6, 2.1, 2.4, true, 'wood');
    addBox(-25, 0, -18, 2.4, 1.5, 2.4, true, 'blue');
    addBox(28, 0, -10, 3.6, 2.1, 2.4, true, 'wood');
    addBox(25, 0, -18, 2.4, 1.5, 2.4, true, 'accent');
    world.sites = [
      { id: 'A', label: 'A', x: -27, z: -14, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'A DOCK' },
      { id: 'B', label: 'B', x: 27, z: -14, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'B PIER' }
    ];
    world.callouts = [
      { name: 'A LANE', x: -27, z: 10 }, { name: 'CANAL', x: 0, z: 0 }, { name: 'B LANE', x: 27, z: 10 },
      { name: 'CUSTOMS', x: 0, z: -20 }, { name: 'T SPAWN', x: 0, z: 23 }
    ];
    world.spawnsSun = [{ x: -12, y: 0, z: 24 }, { x: -6, y: 0, z: 24 }, { x: 0, y: 0, z: 24 }, { x: 6, y: 0, z: 24 }, { x: 12, y: 0, z: 24 }];
    world.spawnsMoon = [{ x: -12, y: 0, z: -24 }, { x: -6, y: 0, z: -24 }, { x: 0, y: 0, z: -24 }, { x: 6, y: 0, z: -24 }, { x: 12, y: 0, z: -24 }];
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

  // Fallback A/B sites for older maps when launched in Arena Strike Spike mode
  if (!Array.isArray(world.sites) || world.sites.length === 0) {
    world.sites = [
      { id: 'A', label: 'A', x: -Math.min(19, bx * 0.32), z: 0, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'A SITE' },
      { id: 'B', label: 'B', x: Math.min(19, bx * 0.32), z: 0, radius: SPIKE_CONFIG.PLANT_RADIUS, callout: 'B SITE' }
    ];
  }
  if (!Array.isArray(world.callouts)) {
    world.callouts = [{ name: 'A SITE', x: world.sites[0].x, z: world.sites[0].z }, { name: 'B SITE', x: world.sites[1].x, z: world.sites[1].z }];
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
  } else if (cfg.id === 'citadel_tri') {
    p(-38, 0, -28, 4.2, 11.5, 4.2, 'wall'); p(38, 0, -28, 4.2, 11.5, 4.2, 'wall');
    p(0, 0, -30, 8.0, 8.5, 1.4, 'accent');
  } else if (cfg.id === 'foundry_ab') {
    p(-35, 0, -24, 2.8, 12.5, 2.8, 'wall'); p(35, 0, -24, 2.8, 12.5, 2.8, 'wall');
    p(0, 7.4, 0, 74, 0.7, 0.9, 'accent');
  } else if (cfg.id === 'harbor_ab') {
    p(-35, 0, -25, 1.8, 13.0, 1.8, 'accent'); p(35, 0, -25, 1.8, 13.0, 1.8, 'blue');
    p(-35, 12.0, -25, 18.0, 0.8, 0.8, 'accent'); p(35, 12.0, -25, 18.0, 0.8, 0.8, 'blue');
  }

  // Half-open solid tactical doors for peeking & ambush cover (Task 7)
  const addDoor = (x, z, w = 2.0, h = 2.8, d = 0.24, angleY = 0.58) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matWood);
    mesh.position.set(x, h / 2, z);
    mesh.rotation.y = angleY;
    world.group.add(mesh);
    // Conservative solid AABB covering the door leaf so players cannot walk through it
    const effW = Math.max(0.35, Math.abs(w * Math.cos(angleY)) + Math.abs(d * Math.sin(angleY)));
    const effD = Math.max(0.35, Math.abs(w * Math.sin(angleY)) + Math.abs(d * Math.cos(angleY)));
    world.boxes.push({
      minX: x - effW / 2, maxX: x + effW / 2,
      minY: 0, maxY: h,
      minZ: z - effD / 2, maxZ: z + effD / 2,
      isDoor: true, thin: true, hp: 100, maxHp: 100, broken: false, doorMesh: mesh
    });
  };
  if (cfg.id === 'yard') {
    addDoor(-10.8, 1.5, 2.2, 2.9, 0.24, 0.52);
    addDoor(10.8, -6.5, 2.2, 2.9, 0.24, -0.52);
  } else if (cfg.id === 'maze') {
    addDoor(-12, 0, 2.2, 2.9, 0.24, 0.62);
    addDoor(12, 0, 2.2, 2.9, 0.24, -0.62);
  } else if (cfg.id === 'tower') {
    addDoor(-8.5, 3, 2.1, 2.8, 0.24, 0.55);
    addDoor(8.5, -3, 2.1, 2.8, 0.24, -0.55);
  } else if (cfg.id === 'corridor') {
    addDoor(-14, 5.2, 2.3, 3.0, 0.24, 0.48);
    addDoor(14, -5.2, 2.3, 3.0, 0.24, -0.48);
  } else if (cfg.id === 'bunker_split') {
    addDoor(-9, -2, 2.2, 2.9, 0.24, 0.58);
    addDoor(9, 2, 2.2, 2.9, 0.24, -0.58);
  } else if (cfg.id === 'glass_hall') {
    addDoor(-10, -4, 2.2, 2.9, 0.24, 0.45);
    addDoor(10, 4, 2.2, 2.9, 0.24, -0.45);
  } else if (cfg.id === 'neon_vault') {
    addDoor(-8, 0, 2.2, 2.9, 0.24, 0.52);
    addDoor(8, 0, 2.2, 2.9, 0.24, -0.52);
  } else if (cfg.id === 'sky_bridge') {
    addDoor(-6.5, 0, 2.0, 2.8, 0.24, 0.55);
    addDoor(6.5, 0, 2.0, 2.8, 0.24, -0.55);
  } else if (cfg.id === 'citadel_tri') {
    addDoor(-19, 6.2, 2.4, 3.0, 0.24, 0.55);
    addDoor(19, 6.2, 2.4, 3.0, 0.24, -0.55);
    addDoor(0, -10.5, 2.3, 3.0, 0.24, 0.42);
  } else if (cfg.id === 'foundry_ab') {
    addDoor(-14, 11.2, 2.3, 3.0, 0.24, 0.52);
    addDoor(14, 11.2, 2.3, 3.0, 0.24, -0.52);
  } else if (cfg.id === 'harbor_ab') {
    addDoor(-15, 0, 2.3, 3.0, 0.24, 0.55);
    addDoor(15, 0, 2.3, 3.0, 0.24, -0.55);
  }

  // Visible glowing plant-zone rings & A/B/C site markers (shown when Spike mode runs)
  const siteGroup = new THREE.Group();
  siteGroup.visible = Boolean(options.showSites);
  world.siteMarkersGroup = siteGroup;
  world.sites.forEach((s) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(s.radius - 0.25, s.radius, 32),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(s.x, 0.04, s.z);
    siteGroup.add(ring);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(s.radius - 0.25, 24),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide, transparent: true, opacity: 0.14, depthWrite: false })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(s.x, 0.03, s.z);
    siteGroup.add(disc);

    const lc = document.createElement('canvas');
    lc.width = 128; lc.height = 128;
    const lctx = lc.getContext('2d');
    if (lctx) {
      lctx.fillStyle = 'rgba(15,23,42,0.72)';
      lctx.beginPath(); lctx.arc(64, 64, 52, 0, Math.PI * 2); lctx.fill();
      lctx.strokeStyle = '#facc15'; lctx.lineWidth = 7; lctx.stroke();
      lctx.fillStyle = '#fef08a'; lctx.font = '900 68px sans-serif';
      lctx.textAlign = 'center'; lctx.textBaseline = 'middle';
      lctx.fillText(s.label, 64, 68);
      const spTex = new THREE.CanvasTexture(lc);
      spTex.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, transparent: true, depthTest: false }));
      sprite.position.set(s.x, 4.4, s.z);
      sprite.scale.set(2.4, 2.4, 1);
      sprite.renderOrder = 8;
      siteGroup.add(sprite);
    }
  });
  world.group.add(siteGroup);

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

  // TASK 37.3: Uniform horizontal map enlargement (1.6x linear = 2.56x footprint) with zero extra draw calls
  const MAP_SCALE = 1.6;
  world.group.scale.set(MAP_SCALE, 1, MAP_SCALE);
  if (skyDome && skyDome.scale) skyDome.scale.set(1 / MAP_SCALE, 1, 1 / MAP_SCALE);
  world.bounds.minX *= MAP_SCALE;
  world.bounds.maxX *= MAP_SCALE;
  world.bounds.minZ *= MAP_SCALE;
  world.bounds.maxZ *= MAP_SCALE;
  world.boxes.forEach((b) => {
    b.minX *= MAP_SCALE; b.maxX *= MAP_SCALE;
    b.minZ *= MAP_SCALE; b.maxZ *= MAP_SCALE;
  });
  world.floors.forEach((f) => {
    f.minX *= MAP_SCALE; f.maxX *= MAP_SCALE;
    f.minZ *= MAP_SCALE; f.maxZ *= MAP_SCALE;
  });
  // Spawn point objects are shared between spawnsSun/spawnsMoon/spawnsFfa/safeFallback; scale each object exactly once.
  const scaledPts = new Set();
  const scaleOne = (pt) => { if (!pt || scaledPts.has(pt)) return; scaledPts.add(pt); pt.x *= MAP_SCALE; pt.z *= MAP_SCALE; };
  const scalePts = (arr) => arr && arr.forEach(scaleOne);
  scalePts(world.spawnsSun);
  scalePts(world.spawnsMoon);
  scalePts(world.spawnsFfa);
  scaleOne(world.safeFallback);
  if (Array.isArray(world.spikeSites)) {
    world.spikeSites.forEach((st) => {
      st.x *= MAP_SCALE;
      st.z *= MAP_SCALE;
      if (typeof st.radius === 'number') st.radius *= Math.min(1.25, MAP_SCALE);
    });
  }
  world.mapScale = MAP_SCALE;

  buildBuyBarriers(THREE, world, cfg);
  if (world.buyBarriersGroup && world.buyBarriersGroup.scale) {
    world.buyBarriersGroup.scale.set(1 / MAP_SCALE, 1, 1 / MAP_SCALE);
  }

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

    // Double parallel blue/orange translucent spawn barrier walls on the front exit (Task 37.5)
    if (cfg.id === 'corridor') {
      const isNegX = avgX < 0;
      const wallX = isNegX ? Math.min(bnd.maxX - 4, sMaxX + frontPad + 2.2) : Math.max(bnd.minX + 4, sMinX - frontPad - 2.2);
      const offset = isNegX ? -1.25 : 1.25;
      const spanZ = Math.max(4, bnd.maxZ - bnd.minZ);
      addBarrierWall(wallX, (bnd.minZ + bnd.maxZ) * 0.5, wallT, spanZ, id, mat, trimMat);
      addBarrierWall(wallX + offset, (bnd.minZ + bnd.maxZ) * 0.5, wallT * 0.7, spanZ, id, mat, trimMat);
      return;
    }

    const isNegZ = avgZ < 0;
    const frontZ = isNegZ
      ? Math.min(bnd.maxZ - 4, sMaxZ + frontPad + 2.4)
      : Math.max(bnd.minZ + 4, sMinZ - frontPad - 2.4);
    const innerLineOffset = isNegZ ? -1.25 : 1.25;
    const backZ = isNegZ
      ? Math.max(bnd.minZ + 0.2, sMinZ - backPad)
      : Math.min(bnd.maxZ - 0.2, sMaxZ + backPad);
    const leftX = Math.max(bnd.minX + 0.2, sMinX - latPad - 1.5);
    const rightX = Math.min(bnd.maxX - 0.2, sMaxX + latPad + 1.5);
    const spanX = Math.max(3, rightX - leftX);
    const midX = (leftX + rightX) * 0.5;
    const zLo = Math.min(frontZ, backZ);
    const zHi = Math.max(frontZ, backZ);
    const spanZ = Math.max(3, zHi - zLo);
    const midZ = (zLo + zHi) * 0.5;

    // Front DOUBLE barrier wall facing center (clearly visible translucent blue/team zone)
    addBarrierWall(midX, frontZ, spanX, wallT, id, mat, trimMat);
    addBarrierWall(midX, frontZ + innerLineOffset, spanX, wallT * 0.7, id, mat, trimMat);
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
    this._tmpMat = new THREE.Matrix4();
    this._tmpQuat = new THREE.Quaternion();
    this._tmpPos = new THREE.Vector3();
    this._tmpScale = new THREE.Vector3(1, 1, 1);
    this._tmpColor = new THREE.Color();

    // Shared geometry + material (1 shared material cuts ~39 shader state switches)
    const pGeo = new THREE.BoxGeometry(0.065, 0.065, 0.065);
    const pMat = new THREE.MeshBasicMaterial({ color: '#d6c7b2', transparent: true, opacity: 0.85 });
    this._pGeo = pGeo;
    this._pMat = pMat;
    this._particleInst = typeof THREE.InstancedMesh === 'function' ? new THREE.InstancedMesh(pGeo, pMat, MAX_FX_PARTICLES) : null;
    if (this._particleInst) {
      this._particleInst.frustumCulled = false;
      this._tmpScale.set(0, 0, 0);
      this._tmpMat.compose(this._tmpPos, this._tmpQuat, this._tmpScale);
      for (let i = 0; i < MAX_FX_PARTICLES; i++) {
        this._particleInst.setMatrixAt(i, this._tmpMat);
        if (this._particleInst.setColorAt) this._particleInst.setColorAt(i, this._tmpColor.set('#d6c7b2'));
        this.particles.push({ x: 0, y: -999, z: 0, s: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
      }
      this._particleInst.instanceMatrix.needsUpdate = true;
      if (this._particleInst.instanceColor) this._particleInst.instanceColor.needsUpdate = true;
      scene.add(this._particleInst);
    } else {
      for (let i = 0; i < MAX_FX_PARTICLES; i++) {
        const m = new THREE.Mesh(pGeo, pMat);
        m.visible = false;
        scene.add(m);
        this.particles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
      }
    }

    const sGeo = new THREE.BoxGeometry(0.16, 0.20, 0.03);
    const sMat = new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.78 });
    this._sGeo = sGeo;
    this._sMat = sMat;
    for (let i = 0; i < MAX_GLASS_SHARDS; i++) {
      const m = new THREE.Mesh(sGeo, sMat);
      m.visible = false;
      scene.add(m);
      this.shards.push({ mesh: m, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, life: 0, maxLife: 0.55 });
    }

    const dGeo = new THREE.PlaneGeometry(0.14, 0.14);
    const dMat = new THREE.MeshBasicMaterial({ color: '#09090b', side: THREE.DoubleSide, depthWrite: false, transparent: true, opacity: 0.88 });
    this._dGeo = dGeo;
    this._dMat = dMat;
    for (let i = 0; i < MAX_FX_DECALS; i++) {
      const m = new THREE.Mesh(dGeo, dMat);
      m.visible = false;
      scene.add(m);
      this.decals.push(m);
    }

    const rGeo = new THREE.RingGeometry(0.08, 0.15, 16);
    const rMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    this._rGeo = rGeo;
    this._rMat = rMat;
    for (let i = 0; i < 12; i++) {
      const rm = new THREE.Mesh(rGeo, rMat);
      rm.visible = false;
      rm.renderOrder = 8;
      scene.add(rm);
      this.barrierRings.push({ mesh: rm, life: 0, maxLife: 0.45, baseScale: 1.0 });
    }

    const tMat = new THREE.LineBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.8 });
    this._tMat = tMat;
    for (let i = 0; i < 12; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -1)
      ]);
      const line = new THREE.Line(geo, tMat);
      line.visible = false;
      scene.add(line);
      this.tracers.push({ line, life: 0 });
    }
  }

  dispose() {
    if (this._particleInst) { try { this.scene.remove(this._particleInst); } catch (_) {} }
    if (this._pGeo) try { this._pGeo.dispose(); } catch (_) {}
    if (this._pMat) try { this._pMat.dispose(); } catch (_) {}
    for (let i = 0; i < this.shards.length; i++) this.scene.remove(this.shards[i].mesh);
    if (this._sGeo) try { this._sGeo.dispose(); } catch (_) {}
    if (this._sMat) try { this._sMat.dispose(); } catch (_) {}
    for (let i = 0; i < this.decals.length; i++) this.scene.remove(this.decals[i]);
    if (this._dGeo) try { this._dGeo.dispose(); } catch (_) {}
    if (this._dMat) try { this._dMat.dispose(); } catch (_) {}
    for (let i = 0; i < this.barrierRings.length; i++) this.scene.remove(this.barrierRings[i].mesh);
    if (this._rGeo) try { this._rGeo.dispose(); } catch (_) {}
    if (this._rMat) try { this._rMat.dispose(); } catch (_) {}
    for (let i = 0; i < this.tracers.length; i++) {
      this.scene.remove(this.tracers[i].line);
      try { this.tracers[i].line.geometry.dispose(); } catch (_) {}
    }
    if (this._tMat) try { this._tMat.dispose(); } catch (_) {}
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
    const useInst = Boolean(this._particleInst);
    for (let i = 0; i < cap && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life <= 0) {
        const sc = 0.8 + Math.random() * 0.7;
        p.vx = (Math.random() - 0.5) * 4.2;
        p.vy = 0.8 + Math.random() * 3.0;
        p.vz = (Math.random() - 0.5) * 4.2;
        p.maxLife = 0.26 + Math.random() * 0.16;
        p.life = p.maxLife;
        if (useInst) {
          p.x = x; p.y = y; p.z = z; p.s = sc;
          if (this._particleInst.setColorAt) {
            this._tmpColor.set(color);
            this._particleInst.setColorAt(i, this._tmpColor);
            this._particleInst.instanceColor.needsUpdate = true;
          }
        } else {
          p.mesh.position.set(x, y, z);
          p.mesh.scale.setScalar(sc);
          p.mesh.visible = true;
        }
        spawned++;
      }
    }
    if (spawned > 0 && useInst) this._particlesDirty = true;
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
    const useInst = Boolean(this._particleInst);
    let instChanged = Boolean(this._particlesDirty);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 10 * dt;
        if (useInst) {
          if (p.life <= 0) {
            p.s = 0;
            this._tmpPos.set(0, -999, 0);
            this._tmpScale.set(0, 0, 0);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            const fade = Math.max(0.05, p.life / p.maxLife);
            this._tmpPos.set(p.x, p.y, p.z);
            this._tmpScale.setScalar(p.s * fade);
          }
          this._tmpMat.compose(this._tmpPos, this._tmpQuat, this._tmpScale);
          this._particleInst.setMatrixAt(i, this._tmpMat);
          instChanged = true;
        } else {
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          if (p.life <= 0) p.mesh.visible = false;
        }
      }
    }
    if (useInst && instChanged) {
      this._particleInst.instanceMatrix.needsUpdate = true;
      this._particlesDirty = false;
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

/**
 * Per-weapon tactical accuracy error table (in degrees).
 * Used by computeSpreadDegrees() in NORMAL (tactical) and EASY (forgiving) modes.
 * - baseDeg: standing first-shot inaccuracy
 * - moveDeg: max inaccuracy added while running at full speed
 * - jumpDeg: inaccuracy added while airborne
 * - crouchMult: multiplier while crouched (< 1 = tighter)
 * - sprayPerShot: bloom added per consecutive shot when spamming
 * - maxSprayDeg: maximum bloom cap from sustained firing
 */
const WEAPON_ACCURACY_ERROR = {
  // Sidearms
  pop:     { baseDeg: 0.25, moveDeg: 2.1, jumpDeg: 4.5, crouchMult: 0.72, sprayPerShot: 0.42, maxSprayDeg: 3.4 },
  blink:   { baseDeg: 0.30, moveDeg: 1.9, jumpDeg: 4.0, crouchMult: 0.74, sprayPerShot: 0.38, maxSprayDeg: 3.2 },
  hornet:  { baseDeg: 0.42, moveDeg: 2.0, jumpDeg: 4.2, crouchMult: 0.75, sprayPerShot: 0.46, maxSprayDeg: 4.2 },
  thunder: { baseDeg: 0.14, moveDeg: 3.0, jumpDeg: 6.0, crouchMult: 0.68, sprayPerShot: 0.85, maxSprayDeg: 4.8 },
  whisper: { baseDeg: 0.20, moveDeg: 1.7, jumpDeg: 3.8, crouchMult: 0.72, sprayPerShot: 0.34, maxSprayDeg: 2.9 },
  wasp:    { baseDeg: 0.48, moveDeg: 2.2, jumpDeg: 4.6, crouchMult: 0.76, sprayPerShot: 0.44, maxSprayDeg: 4.6 },
  cobalt:  { baseDeg: 0.10, moveDeg: 3.3, jumpDeg: 6.5, crouchMult: 0.66, sprayPerShot: 0.92, maxSprayDeg: 5.0 },
  // SMGs (better run-and-gun than rifles, still punished in NORMAL)
  zip:     { baseDeg: 0.38, moveDeg: 1.6, jumpDeg: 3.8, crouchMult: 0.76, sprayPerShot: 0.32, maxSprayDeg: 3.8 },
  buzz:    { baseDeg: 0.32, moveDeg: 1.8, jumpDeg: 4.0, crouchMult: 0.74, sprayPerShot: 0.30, maxSprayDeg: 3.6 },
  // Shotguns (fixed pellet spread base + moderate jump error)
  boom:    { baseDeg: 3.80, moveDeg: 1.5, jumpDeg: 3.2, crouchMult: 0.84, sprayPerShot: 0.45, maxSprayDeg: 5.5 },
  pump:    { baseDeg: 3.10, moveDeg: 1.4, jumpDeg: 3.0, crouchMult: 0.82, sprayPerShot: 0.40, maxSprayDeg: 4.8 },
  // Rifles (crisp first shot when stopped/counter-strafed, heavy run/jump penalty)
  pulse:   { baseDeg: 0.14, moveDeg: 3.2, jumpDeg: 5.8, crouchMult: 0.68, sprayPerShot: 0.40, maxSprayDeg: 4.6 },
  vanguard:{ baseDeg: 0.09, moveDeg: 4.2, jumpDeg: 7.4, crouchMult: 0.64, sprayPerShot: 0.62, maxSprayDeg: 5.2 },
  specter: { baseDeg: 0.10, moveDeg: 3.5, jumpDeg: 6.2, crouchMult: 0.67, sprayPerShot: 0.46, maxSprayDeg: 4.8 },
  arenful: { baseDeg: 0.12, moveDeg: 3.8, jumpDeg: 6.8, crouchMult: 0.68, sprayPerShot: 0.55, maxSprayDeg: 5.8 },
  anvil:   { baseDeg: 0.14, moveDeg: 4.3, jumpDeg: 7.4, crouchMult: 0.65, sprayPerShot: 0.64, maxSprayDeg: 6.4 },
  // Snipers (razor sharp scoped/standing, massive noscope/jump/run penalty in NORMAL)
  falcon:  { baseDeg: 0.10, moveDeg: 4.2, jumpDeg: 7.5, crouchMult: 0.65, sprayPerShot: 0.70, maxSprayDeg: 6.5 },
  viper:   { baseDeg: 0.09, moveDeg: 4.8, jumpDeg: 8.2, crouchMult: 0.64, sprayPerShot: 0.82, maxSprayDeg: 7.0 },
  skyline: { baseDeg: 0.08, moveDeg: 5.2, jumpDeg: 9.0, crouchMult: 0.65, sprayPerShot: 0.90, maxSprayDeg: 7.5 },
  titan:   { baseDeg: 0.06, moveDeg: 6.0, jumpDeg: 10.5, crouchMult: 0.60, sprayPerShot: 1.10, maxSprayDeg: 8.0 },
  // Machine Guns (heavy move/jump error, fast spam bloom, tight crouch)
  rumble:  { baseDeg: 0.45, moveDeg: 4.4, jumpDeg: 7.8, crouchMult: 0.62, sprayPerShot: 0.42, maxSprayDeg: 6.4 },
  tank:    { baseDeg: 0.55, moveDeg: 4.8, jumpDeg: 8.2, crouchMult: 0.58, sprayPerShot: 0.38, maxSprayDeg: 6.2 },
  // Fallback defaults
  _default:{ baseDeg: 0.28, moveDeg: 2.8, jumpDeg: 5.2, crouchMult: 0.72, sprayPerShot: 0.40, maxSprayDeg: 4.5 }
};

function computeSpreadDegrees(weapon, state, _ruleset, accuracyMode = 'normal') {
  if (weapon.fireMode === 'melee') return 0;
  const err = WEAPON_ACCURACY_ERROR[weapon.id] || WEAPON_ACCURACY_ERROR._default;
  const isEasy = accuracyMode === 'easy';
  const spd = Number(state.speed) || 0;
  const grounded = state.grounded !== false;
  const crouched = Boolean(state.crouched);
  const walking = Boolean(state.walking);
  const sprayCount = Number(state.sprayCount) || 0;
  const scoped = (state.scopeIdx || 0) > 0;

  let spread = isEasy ? err.baseDeg * 0.45 : err.baseDeg;
  if (crouched) spread *= err.crouchMult;

  // Counter-strafe recovery: stopRecoverT quickly drops lingering movement error
  const moveFactor = spd <= 0.35
    ? 0
    : Math.min(1, Math.max(0, (spd - 0.35) / 4.2)) * (walking ? 0.38 : 1.0);
  const counterStrafeMult = state.stopRecoverT > 0 ? 0.2 : 1.0;

  // Unscoped sniper hipfire penalty in NORMAL mode
  const unscopedSniperAdd = (!isEasy && weapon.category === 'sniper' && !scoped) ? 3.2 : 0;

  if (isEasy) {
    // EASY mode: forgiving movement/jump error and low spray bloom
    spread += err.moveDeg * moveFactor * 0.20 * counterStrafeMult;
    if (!grounded) spread += err.jumpDeg * 0.18;
    spread += Math.min(err.maxSprayDeg * 0.35, sprayCount * err.sprayPerShot * 0.40);
  } else {
    // NORMAL mode: tactical shooter accuracy
    spread += err.moveDeg * moveFactor * counterStrafeMult;
    if (!grounded) spread += err.jumpDeg;
    spread += unscopedSniperAdd;
    // Spamming builds bloom quickly
    const spamMult = sprayCount >= 3 ? 1.35 : 1.0;
    spread += Math.min(err.maxSprayDeg, sprayCount * err.sprayPerShot * spamMult);
  }
  return spread;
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
    if (isTeamMode(mode) && a.team === shooter.team) continue; // No friendly fire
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
    const isArena = isTeamMode(this.modeInfo.mode);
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
      <div id="hud-spike-status" class="hud-spike-status hidden"></div>
      <button id="hud-pause" class="hud-pause-btn hud-interactive" aria-label="Pause Settings"><span class="hud-stats-inner">⚙</span></button>
      <button id="hud-stats" class="hud-stats-btn hud-interactive" aria-label="Stats"><span class="hud-stats-inner">☰</span></button>

      <div id="hud-slots" class="hud-slots hud-interactive">
        <button data-slot="1" class="hud-slot-btn">1</button>
        <button data-slot="2" class="hud-slot-btn">2 Classic</button>
        <button data-slot="3" class="hud-slot-btn">3 Knife</button>
        <button data-slot="4" class="hud-slot-btn hud-spike-slot hidden">4 Spike</button>
      </div>

      <div id="hud-ability-bar" class="hud-ability-bar hud-interactive ${areAbilitiesEnabled(this.modeInfo.mode) ? '' : 'hidden'}">
        <button data-ab="smoke" id="ab-btn-smoke" class="hud-ab-btn" title="Smoke (Q)" aria-label="Smoke">
          <svg class="hud-ab-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
          <span class="hud-ab-meta" id="ab-meta-smoke">1</span>
        </button>
        <button data-ab="dash" id="ab-btn-dash" class="hud-ab-btn" title="Dash (E)" aria-label="Dash">
          <svg class="hud-ab-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>
          <span class="hud-ab-meta" id="ab-meta-dash">RDY</span>
        </button>
        <button data-ab="flash" id="ab-btn-flash" class="hud-ab-btn" title="Flash (C)" aria-label="Flash">
          <svg class="hud-ab-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/></svg>
          <span class="hud-ab-meta" id="ab-meta-flash">1</span>
        </button>
        <button data-ab="ult" id="ab-btn-ult" class="hud-ab-btn" title="Revive Ult (X)" aria-label="Ultimate">
          <svg class="hud-ab-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <span class="hud-ab-meta" id="ab-meta-ult">0/8</span>
        </button>
      </div>
      <button id="hud-ping-wheel-btn" class="hud-ping-wheel-btn hud-interactive" title="Ping" aria-label="Ping">⚑</button>
      <div id="hud-ping-wheel" class="hud-ping-wheel hud-interactive hidden">
        <button type="button" data-ping-msg="Danger here!" data-ping-col="#f87171" class="hud-ping-opt" style="border-color:#f87171;color:#fca5a5;">⚠ Danger here</button>
        <button type="button" data-ping-msg="Going here." data-ping-col="#4ade80" class="hud-ping-opt" style="border-color:#4ade80;color:#86efac;">➜ Going here</button>
        <button type="button" data-ping-msg="Enemy seen!" data-ping-col="#facc15" class="hud-ping-opt" style="border-color:#facc15;color:#fde047;">◉ Enemy seen</button>
      </div>
      <div id="hud-ab-prompt" class="hud-ab-prompt hud-interactive hidden">
        <span id="hud-ab-prompt-txt">AIMING</span>
        <button id="hud-ab-confirm" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">CONFIRM</button>
        <button id="hud-ab-cancel" class="btn" style="padding:4px 10px;font-size:11px;">CANCEL</button>
      </div>
      <div id="hud-smoke-overlay" class="hud-smoke-overlay hidden">
        <div style="font-size:13px;font-weight:900;color:#38bdf8;letter-spacing:0.1em;">TAP MAP TO PLACE SMOKE (MAX 32m)</div>
        <canvas id="hud-smoke-canvas" class="hud-smoke-canvas" width="280" height="280"></canvas>
        <button id="hud-smoke-cancel" class="btn">CANCEL</button>
      </div>
      <div id="hud-flash-overlay" class="hud-flash-overlay"></div>
      <div id="hud-ult-banner" class="hud-ult-banner hidden">REVIVE ACTIVE — 10.0s | NEED 2K or 1K+1A</div>

      <div id="hud-killfeed" class="hud-killfeed"></div>
      <div id="hud-banner" class="hud-banner hidden"></div>
      <div id="hud-net-banner" class="hud-net-banner hidden"></div>
      <div id="hud-spectate-bar" class="hud-spectate-bar hud-interactive hidden"></div>

      <div id="hud-spike-prog" class="hud-spike-prog hidden">
        <div id="hud-spike-prog-label" class="hud-spike-prog-label">PLANTING...</div>
        <div class="hud-spike-bar">
          <div id="hud-spike-bar-fill" class="hud-spike-bar-fill"></div>
          <div id="hud-spike-half-tick" class="hud-spike-half-tick hidden"></div>
        </div>
      </div>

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
      <button id="ctrl-spike-act" class="hud-spike-act hud-interactive hidden">HOLD: PLANT</button>

      <!-- Touch Controls -->
      <div id="ctrl-joy" class="hud-joystick-base hud-interactive" style="left:${(l.joystick || DEFAULT_HUD_LAYOUT.joystick).x}%;top:${(l.joystick || DEFAULT_HUD_LAYOUT.joystick).y}%;">
        <div id="ctrl-joy-knob" class="hud-joystick-knob"></div>
      </div>
      <button id="ctrl-walk" class="hud-ctrl hud-interactive" style="${posStyle('walk', 52)}" aria-label="Walk" title="Walk">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="4" r="2"/><path d="M9 20l2-6-2-3 4-3 3 3 3 1M11 14l4 6"/></svg>
      </button>
      ${doubleFire ? `<button id="ctrl-fire-l" class="hud-ctrl fire hud-interactive" style="${posStyle('fireLeft', 64)}" aria-label="Fire"><svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></button>` : ''}
      <button id="ctrl-fire" class="hud-ctrl fire hud-interactive" style="${posStyle('fire', 74)}" aria-label="Fire" title="Fire">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="#ef4444"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>
        <span id="ctrl-fire-label" style="position:absolute;bottom:4px;font-size:9px;font-weight:900;"></span>
      </button>
      <button id="ctrl-jump" class="hud-ctrl hud-interactive" style="${posStyle('jump', 54)}" aria-label="Jump" title="Jump">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
      </button>
      <button id="ctrl-scope" class="hud-ctrl hud-interactive hidden" style="${posStyle('scope', 54)}" aria-label="Scope" title="Scope">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/></svg>
      </button>
      <button id="ctrl-reload" class="hud-ctrl hud-interactive" style="${posStyle('reload', 50)}" aria-label="Reload" title="Reload">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>
      </button>
      <button id="ctrl-crouch" class="hud-ctrl hud-interactive" style="${posStyle('crouch', 48)}" aria-label="Crouch" title="Crouch">
        <svg class="hud-ctrl-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
      </button>
      <button id="ctrl-spray" class="hud-spray-btn hud-interactive ${this.save.settings?.spray?.enabled === false ? 'hidden' : ''}" aria-label="Spray">SPRAY</button>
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

    const spikeActBtn = document.getElementById('ctrl-spike-act');
    if (spikeActBtn) {
      const startHold = (e) => { e.preventDefault(); e.stopPropagation(); this.input.spikeHold = true; spikeActBtn.classList.add('holding'); };
      const stopHold = (e) => { if (e) e.stopPropagation(); this.input.spikeHold = false; spikeActBtn.classList.remove('holding'); };
      spikeActBtn.onpointerdown = startHold;
      spikeActBtn.onpointerup = stopHold;
      spikeActBtn.onpointercancel = stopHold;
      spikeActBtn.onpointerleave = stopHold;
    }

    const sprayBtn = document.getElementById('ctrl-spray');
    if (sprayBtn) {
      sprayBtn.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.cb.onSpray?.(); };
    }

    this._lastSlotTap = { slot: null, at: 0 };
    root.querySelectorAll('[data-slot]').forEach((b) => {
      b.onpointerdown = (e) => {
        e.preventDefault(); e.stopPropagation();
        const slot = Number(b.getAttribute('data-slot'));
        const now = performance.now();
        const isDoubleTap = this._lastSlotTap.slot === slot && (now - this._lastSlotTap.at) < 420;
        this._lastSlotTap = { slot, at: now };
        if (isDoubleTap) this.cb.onInspect?.(slot);
        else this.cb.onSlot(slot);
      };
    });

    root.querySelectorAll('[data-ab]').forEach((b) => {
      b.onpointerdown = (e) => {
        e.preventDefault(); e.stopPropagation();
        this.cb.onAbilityTap?.(b.getAttribute('data-ab'));
      };
    });
    const bindTap = (el, fn) => {
      if (!el || typeof fn !== 'function') return;
      let lastAt = 0;
      const fire = (e) => {
        const now = performance.now();
        if (now - lastAt < 260) return;
        lastAt = now;
        if (e) { e.preventDefault(); e.stopPropagation(); }
        fn();
      };
      el.onpointerdown = fire;
      el.onclick = fire;
    };
    const abConf = document.getElementById('hud-ab-confirm');
    const abCanc = document.getElementById('hud-ab-cancel');
    const smCanc = document.getElementById('hud-smoke-cancel');
    bindTap(abConf, () => this.cb.onAbilityConfirm?.());
    bindTap(abCanc, () => this.cb.onAbilityCancel?.());
    bindTap(smCanc, () => this.cb.onAbilityCancel?.());

    const pwBtn = document.getElementById('hud-ping-wheel-btn');
    const pwMenu = document.getElementById('hud-ping-wheel');
    bindTap(pwBtn, () => {
      if (pwMenu) pwMenu.classList.toggle('hidden');
    });
    root.querySelectorAll('[data-ping-msg]').forEach((b) => {
      bindTap(b, () => {
        const msg = b.getAttribute('data-ping-msg');
        if (pwMenu) pwMenu.classList.add('hidden');
        this.cb.onSendPing?.(msg);
      });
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
          this.input.lastLookType = e.pointerType === 'mouse' ? 'mouse' : 'touch';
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
    const type = this.input.lastLookType || 'touch';
    this.input.lookDX = 0;
    this.input.lookDY = 0;
    return { dx, dy, type };
  }

  setSpectateMode(active) {
    if (this.spectating === active) return;
    this.spectating = active;
    const ids = [
      'ctrl-joy', 'ctrl-fire', 'ctrl-fire-l', 'ctrl-jump', 'ctrl-scope',
      'ctrl-reload', 'ctrl-crouch', 'ctrl-walk', 'ctrl-spray', 'hud-slots', 'hud-ammo',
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
      } else if (slot === 4) {
        b.classList.toggle('hidden', !p.hasSpike);
        b.textContent = '4 Spike';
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
      fireLabel.textContent = onSniperCd ? `${((1 - sniperBoltFrac) * cdDur).toFixed(1)}s` : '';
    }
  }

  updateMatchHeader(text) {
    document.getElementById('hud-top-center').textContent = text;
  }

  setScope(zoom, category = 'rifle', weaponDef = null, scopeIdx = 0) {
    const isSniper = zoom > 1.05 && category === 'sniper';
    const wrap = document.getElementById('hud-scope-wrap');
    const wid = weaponDef?.id || 'skyline';
    if (wrap) {
      wrap.classList.toggle('hidden', !isSniper);
      wrap.dataset.scopeModel = wid;
    }
    const ring = document.getElementById('hud-scope-ring');
    const svg = document.getElementById('hud-scope-lines');
    if (isSniper && ring) {
      ring.style.borderWidth = wid === 'titan' ? '6px' : wid === 'falcon' ? '3px' : wid === 'viper' ? '4px' : '5px';
      if (svg && svg.dataset.reticleId !== wid) {
        svg.dataset.reticleId = wid;
        if (wid === 'falcon') {
          // Light scout: ultra-thin full crosshair with minimal ticks
          svg.innerHTML = `
            <line x1="100" y1="0" x2="100" y2="200" stroke="#000000" stroke-width="0.28"/>
            <line x1="0" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.28"/>
            <line x1="0" y1="100" x2="22" y2="100" stroke="#000000" stroke-width="0.9"/>
            <line x1="178" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.9"/>
            <line x1="100" y1="178" x2="100" y2="200" stroke="#000000" stroke-width="0.9"/>
            <line x1="98.8" y1="118" x2="101.2" y2="118" stroke="#000000" stroke-width="0.32"/>
            <line x1="98.8" y1="136" x2="101.2" y2="136" stroke="#000000" stroke-width="0.32"/>
          `;
        } else if (wid === 'viper') {
          // Semi-auto tactical: clean duplex mil-line reticle
          svg.innerHTML = `
            <line x1="100" y1="0" x2="100" y2="200" stroke="#000000" stroke-width="0.28"/>
            <line x1="0" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.28"/>
            <line x1="78" y1="98.8" x2="78" y2="101.2" stroke="#000000" stroke-width="0.36"/>
            <line x1="122" y1="98.8" x2="122" y2="101.2" stroke="#000000" stroke-width="0.36"/>
            <line x1="56" y1="98.4" x2="56" y2="101.6" stroke="#000000" stroke-width="0.4"/>
            <line x1="144" y1="98.4" x2="144" y2="101.6" stroke="#000000" stroke-width="0.4"/>
            <line x1="98.5" y1="115" x2="101.5" y2="115" stroke="#000000" stroke-width="0.36"/>
            <line x1="98.5" y1="130" x2="101.5" y2="130" stroke="#000000" stroke-width="0.36"/>
          `;
        } else if (wid === 'titan') {
          // Heavy cannon: precision stadia rangefinder lines
          svg.innerHTML = `
            <line x1="100" y1="0" x2="100" y2="200" stroke="#000000" stroke-width="0.3"/>
            <line x1="0" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.3"/>
            <line x1="0" y1="100" x2="40" y2="100" stroke="#000000" stroke-width="1.5"/>
            <line x1="160" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="1.5"/>
            <line x1="100" y1="158" x2="100" y2="200" stroke="#000000" stroke-width="1.4"/>
            <line x1="96.5" y1="112" x2="103.5" y2="112" stroke="#000000" stroke-width="0.36"/>
            <line x1="97.5" y1="124" x2="102.5" y2="124" stroke="#000000" stroke-width="0.36"/>
            <line x1="95.5" y1="138" x2="104.5" y2="138" stroke="#000000" stroke-width="0.4"/>
          `;
        } else {
          // Skyline balanced sniper: classic ultra-thin tactical crosshair
          svg.innerHTML = `
            <line x1="100" y1="0" x2="100" y2="200" stroke="#000000" stroke-width="0.3"/>
            <line x1="0" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="0.3"/>
            <line x1="0" y1="100" x2="32" y2="100" stroke="#000000" stroke-width="1.25"/>
            <line x1="168" y1="100" x2="200" y2="100" stroke="#000000" stroke-width="1.25"/>
            <line x1="98.6" y1="112" x2="101.4" y2="112" stroke="#000000" stroke-width="0.4"/>
            <line x1="98.9" y1="124" x2="101.1" y2="124" stroke="#000000" stroke-width="0.38"/>
            <line x1="98.6" y1="136" x2="101.4" y2="136" stroke="#000000" stroke-width="0.4"/>
            <line x1="98.2" y1="152" x2="101.8" y2="152" stroke="#000000" stroke-width="0.46"/>
          `;
        }
      }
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
    if (!kf) return;
    const div = document.createElement('div');
    div.className = 'killfeed-line';
    div.textContent = line;
    kf.prepend(div);
    while (kf.children.length > 4) kf.lastChild.remove();
    setTimeout(() => div.remove(), 4200);
  }

  // Task 27: Kill feed with VICTIM on LEFT, weapon + HS icon in MIDDLE, KILLER on RIGHT
  pushKillEntry({ killerName, victimName, weaponName, isHeadshot, isAllyKill }) {
    const kf = document.getElementById('hud-killfeed');
    if (!kf) return;
    const div = document.createElement('div');
    div.className = `kf-row${isAllyKill ? ' kf-ally' : ''}`;
    div.innerHTML = `<span>${escHtml(victimName || '')}</span><span class="kf-wep">${escHtml(weaponName || '•')}</span>${isHeadshot ? '<span class="kf-hs" title="Headshot">◎</span>' : ''}<span>${escHtml(killerName || '')}</span>`;
    kf.prepend(div);
    while (kf.children.length > 5) kf.lastChild.remove();
    audio.playKillFeedPop?.();
    setTimeout(() => div.remove(), 4800);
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
    const isAce = tags.some((tg) => String(tg).toUpperCase().includes('ACE'));
    const majorSet = ['ACE', 'TEAM ACE', 'CLUTCH', 'FLAWLESS', 'THRIFTY', 'SPIKE PLANTED', 'SPIKE DEFUSED', 'SPIKE DETONATED',
      t('banner_ace', this.lang), t('banner_team_ace', this.lang), t('banner_clutch', this.lang),
      t('banner_flawless', this.lang), t('banner_thrifty', this.lang),
      t('banner_spike_planted', this.lang), t('banner_spike_defused', this.lang), t('banner_spike_exploded', this.lang)];
    const hasMajor = tags.some((tg) => majorSet.includes(tg));
    const accent = tags.some((tg) => String(tg).includes('DETONATED') || String(tg).includes('PLANTED')) ? '#ef4444'
      : tags.some((tg) => String(tg).includes('DEFUSED')) ? '#38bdf8'
      : isAce ? '#facc15' : '#38bdf8';
    // Original BLUE SKULL kill icon for normal kills (Task 27)
    const blueSkullSvg = `<svg width="${Math.round(44 * (km.size || 1))}" height="${Math.round(44 * (km.size || 1))}" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 6C13.5 6 7 13.5 7 22c0 6.2 3.2 10.6 7.5 13v5a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-5C37.8 32.6 41 28.2 41 22c0-8.5-6.5-16-17-16Z" fill="#0ea5e9" fill-opacity="0.28" stroke="#38bdf8" stroke-width="2.5"/>
      <circle cx="17.5" cy="23" r="4" fill="#e0f2fe"/><circle cx="30.5" cy="23" r="4" fill="#e0f2fe"/>
      <polygon points="24,26 21,31 27,31" fill="#38bdf8"/>
      <line x1="19" y1="36" x2="19" y2="41" stroke="#38bdf8" stroke-width="2"/><line x1="24" y1="36" x2="24" y2="41" stroke="#38bdf8" stroke-width="2"/><line x1="29" y1="36" x2="29" y2="41" stroke="#38bdf8" stroke-width="2"/>
    </svg>`;
    if (isAce) {
      b.innerHTML = `<div class="ace-frame"><div class="ace-portraits"><span class="ace-dot"></span><span class="ace-dot"></span><span class="ace-dot"></span><span class="ace-dot"></span><span class="ace-dot"></span></div><div class="kill-banner-text" style="color:#facc15;font-size:20px;">${tags.slice(0, 3).join(' • ')}</div></div>`;
    } else {
      b.innerHTML = `<div class="kill-banner-card">${blueSkullSvg}<div class="kill-banner-text" style="color:${hasMajor ? accent : '#7dd3fc'}">${tags.slice(0, 3).join(' • ')}</div></div>`;
    }
    b.classList.remove('hidden');
    clearTimeout(this.kbTimer);
    this.kbTimer = setTimeout(() => b.classList.add('hidden'), isAce ? 3200 : hasMajor ? 2500 : 1650);
  }

  updateSpikeHud(info) {
    const statusEl = document.getElementById('hud-spike-status');
    const actBtn = document.getElementById('ctrl-spike-act');
    const progWrap = document.getElementById('hud-spike-prog');
    const progLbl = document.getElementById('hud-spike-prog-label');
    const progFill = document.getElementById('hud-spike-bar-fill');
    const halfTick = document.getElementById('hud-spike-half-tick');
    if (!info || !info.enabled) {
      if (statusEl) statusEl.classList.add('hidden');
      if (actBtn) actBtn.classList.add('hidden');
      if (progWrap) progWrap.classList.add('hidden');
      return;
    }
    if (statusEl) {
      if (info.statusText) {
        statusEl.textContent = info.statusText;
        statusEl.classList.remove('hidden', 'planted', 'defused');
        if (info.statusKind) statusEl.classList.add(info.statusKind);
      } else {
        statusEl.classList.add('hidden');
      }
    }
    if (actBtn) {
      if (info.actionLabel) {
        actBtn.textContent = info.actionLabel;
        actBtn.classList.remove('hidden');
        actBtn.classList.toggle('defuse', info.actionKind === 'defuse');
      } else {
        actBtn.classList.add('hidden');
        actBtn.classList.remove('holding');
      }
    }
    if (progWrap && progLbl && progFill && halfTick) {
      if (info.progressFrac > 0) {
        progWrap.classList.remove('hidden');
        progWrap.classList.toggle('defuse', info.progressKind === 'defuse');
        progLbl.textContent = info.progressLabel || '';
        progFill.style.width = `${Math.max(0, Math.min(100, info.progressFrac * 100)).toFixed(1)}%`;
        halfTick.classList.toggle('hidden', info.progressKind !== 'defuse');
      } else {
        progWrap.classList.add('hidden');
      }
    }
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
    const qIcon = v > 260 ? '▂' : v > 120 ? '▄' : '▆';
    el.textContent = `${qIcon} ${v} ms`;
    el.classList.remove('warn', 'bad');
    if (v > 260) el.classList.add('bad');
    else if (v > 120) el.classList.add('warn');

    let warnEl = document.getElementById('hud-lag-warn');
    if (v > 220) {
      if (!warnEl) {
        warnEl = document.createElement('div');
        warnEl.id = 'hud-lag-warn';
        warnEl.className = 'lag-warn-toast';
        document.body.appendChild(warnEl);
      }
      warnEl.textContent = `⚠ High Ping (${v} ms) — Match may feel laggy`;
      warnEl.classList.remove('hidden');
    } else if (warnEl) {
      warnEl.classList.add('hidden');
    }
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

  updateMinimap(world, localActor, actors, spottedMap, nowMs, isArena, spikeInfo = null) {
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

    // Spike mode: plant zones (A/B/C), callouts & spike indicator
    if (spikeInfo && spikeInfo.enabled && Array.isArray(world.sites)) {
      world.sites.forEach((s) => {
        const sx = toX(s.x), sy = toY(s.z);
        const sr = Math.max(5, s.radius * scale);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 9px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s.label, sx, sy);
      });
      if (Array.isArray(world.callouts)) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.58)';
        ctx.font = '700 6px sans-serif';
        ctx.textAlign = 'center';
        world.callouts.forEach((co) => {
          ctx.fillText(co.name, toX(co.x), toY(co.z));
        });
      }
      if (spikeInfo.state === 'dropped' || spikeInfo.state === 'planted') {
        const spx = toX(spikeInfo.x), spy = toY(spikeInfo.z);
        if (spikeInfo.state === 'planted') {
          const pulse = 5 + ((Math.sin(nowMs * 0.012) + 1) * 4);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(spx, spy, pulse, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ef4444';
        } else {
          ctx.fillStyle = '#facc15';
        }
        ctx.beginPath();
        ctx.moveTo(spx, spy - 4); ctx.lineTo(spx + 4, spy); ctx.lineTo(spx, spy + 4); ctx.lineTo(spx - 4, spy);
        ctx.closePath(); ctx.fill();
      }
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
        if (spikeInfo && spikeInfo.enabled && a.hasSpike) {
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(ax, ay, 5.8, 0, Math.PI * 2); ctx.stroke();
        }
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
    if (this._lastPerfText === text) return;
    this._lastPerfText = text;
    if (!this._perfEl) this._perfEl = document.getElementById('hud-perf');
    if (this._perfEl) this._perfEl.textContent = text;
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

// Data-driven spray catalog (starts with 'EZ'; Shop adds unlockable sprays)
const SPRAYS = {
  ez:     { id: 'ez',     name: 'EZ',     price: 0,   accent: '#facc15', secondary: '#38bdf8', defaultOwned: true },
  gg:     { id: 'gg',     name: 'GG',     price: 250, accent: '#4ade80', secondary: '#f8fafc', defaultOwned: false },
  boom:   { id: 'boom',   name: 'BOOM',   price: 350, accent: '#fb923c', secondary: '#ef4444', defaultOwned: false },
  clutch: { id: 'clutch', name: 'CLUTCH', price: 500, accent: '#a78bfa', secondary: '#38bdf8', defaultOwned: false }
};

// ===== Task 17: Accounts (multi-account switcher, 30-day username cooldown), Shop & AR Points =====
const ACCOUNTS_LIST_KEY = 'arena_strike_accounts_v1';
const USERNAME_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

function getUsernameCooldownInfo(save) {
  const last = Number(save?.usernameChangedAt) || 0;
  if (!last) return { blocked: false, remainingMs: 0, remainingDays: 0 };
  const rem = Math.max(0, (last + USERNAME_COOLDOWN_MS) - Date.now());
  return { blocked: rem > 0, remainingMs: rem, remainingDays: Math.ceil(rem / (24 * 60 * 60 * 1000)) };
}

function getLocalAccountsList() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_LIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((a) => a && a.accountId && a.data);
    }
  } catch (_) {}
  return [];
}

function saveLocalAccountsList(list) {
  try { localStorage.setItem(ACCOUNTS_LIST_KEY, JSON.stringify(list)); } catch (_) {}
}

function syncCurrentSaveToAccountList(saveObj = loadSave()) {
  if (!saveObj || !saveObj.accountId) return;
  const list = getLocalAccountsList();
  // Never store passwords locally
  const clean = JSON.parse(JSON.stringify(saveObj));
  delete clean.password; delete clean.passHash;
  const idx = list.findIndex((a) => a.accountId === clean.accountId);
  const entry = { accountId: clean.accountId, username: clean.username || 'Player', updatedAt: Date.now(), data: clean };
  if (idx >= 0) list[idx] = entry;
  else list.push(entry);
  saveLocalAccountsList(list);
}

function switchLocalAccount(accountId) {
  const cur = loadSave();
  syncCurrentSaveToAccountList(cur);
  const list = getLocalAccountsList();
  const target = list.find((a) => a.accountId === accountId);
  if (!target || !target.data) return false;
  const next = migrateSaveObj(deepMerge(createDefaultSave(), target.data));
  writeSave(next);
  cachedSave = next;
  return true;
}

function createLocalAccount(rawUsername) {
  const cleanName = String(rawUsername || '').trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Player';
  const cur = loadSave();
  syncCurrentSaveToAccountList(cur);
  const fresh = createDefaultSave();
  fresh.username = cleanName;
  fresh.firstRunDone = true;
  fresh.offlineGuest = true;
  fresh.createdAt = Date.now();
  fresh.updatedAt = Date.now();
  // Keep user's language/theme convenience without copying progress
  fresh.language = cur.language || 'en';
  writeSave(fresh);
  cachedSave = fresh;
  syncCurrentSaveToAccountList(fresh);
  return fresh;
}

// Data-driven Shop catalog (permanent items + weekly rotation; future skins plug in with flexStyle)
const SHOP_CATALOG = [
  // Accessories: Charms
  { id: 'charm_star',   type: 'charm',  name: 'Amber Star',    price: 300,  color: '#facc15', desc: 'Tactical keychain charm', permanent: true },
  { id: 'charm_bolt',   type: 'charm',  name: 'Volt Bolt',     price: 400,  color: '#38bdf8', desc: 'Glowing cyan bolt charm', permanent: true },
  { id: 'charm_skull',  type: 'charm',  name: 'Night Crest',   price: 600,  color: '#a78bfa', desc: 'Matte violet crest charm', permanent: true },
  { id: 'charm_flame',  type: 'charm',  name: 'Solar Core',    price: 550,  color: '#fb923c', desc: 'Warm ember core charm', permanent: false },
  // Accessories: Weapon Colors
  { id: 'col_cobalt',   type: 'color',  name: 'Cobalt Alloy',  price: 450,  color: '#2563eb', desc: 'Cool metallic blue tint', permanent: true },
  { id: 'col_crimson',  type: 'color',  name: 'Crimson Matte', price: 500,  color: '#dc2626', desc: 'Deep red anodized finish', permanent: true },
  { id: 'col_emerald',  type: 'color',  name: 'Emerald Edge',  price: 500,  color: '#10b981', desc: 'Tactical green matte coat', permanent: false },
  { id: 'col_gold',     type: 'color',  name: 'Apex Gold',     price: 900,  color: '#f59e0b', desc: 'Signature brushed gold', permanent: false, flexStyle: 'spin_shine' },
  // Sprays
  { id: 'gg',           type: 'spray',  name: 'GG Spray',      price: 250,  color: '#4ade80', desc: 'Post-round GG decal', permanent: true },
  { id: 'boom',         type: 'spray',  name: 'BOOM Spray',    price: 350,  color: '#fb923c', desc: 'Explosive BOOM wall tag', permanent: false },
  { id: 'clutch',       type: 'spray',  name: 'CLUTCH Spray',  price: 500,  color: '#a78bfa', desc: 'Rare clutch wall tag', permanent: false },
  // Titles
  { id: 'rookie',       type: 'title',  name: 'Rookie',        price: 0,    color: '#94a3b8', desc: 'Default title', permanent: true },
  { id: 'striker',      type: 'title',  name: 'Striker',       price: 200,  color: '#38bdf8', desc: 'Frontline duelist', permanent: true },
  { id: 'sharpshooter', type: 'title',  name: 'Sharpshooter',  price: 350,  color: '#facc15', desc: 'Precision aim title', permanent: true },
  { id: 'clutch_king',  type: 'title',  name: 'Clutch King',   price: 600,  color: '#f43f5e', desc: 'Wins impossible rounds', permanent: false },
  // Banners
  { id: 'slate',        type: 'banner', name: 'Slate Horizon', price: 0,    color: '#334155', desc: 'Default profile banner', permanent: true },
  { id: 'sunset_grid',  type: 'banner', name: 'Solar Grid',    price: 300,  color: '#ea580c', desc: 'Warm sunset banner', permanent: true },
  { id: 'neon_pulse',   type: 'banner', name: 'Cyan Pulse',    price: 450,  color: '#0891b2', desc: 'Electric cyan wave', permanent: false },
  { id: 'royal_dusk',   type: 'banner', name: 'Royal Dusk',    price: 650,  color: '#7c3aed', desc: 'Deep violet prestige', permanent: false }
];

function getWeekRotationKey(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getDayKey(now = new Date()) {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
}

function getWeeklyShopItems(now = new Date()) {
  const wk = getWeekRotationKey(now);
  let seed = 0;
  for (let i = 0; i < wk.length; i++) seed = (seed * 31 + wk.charCodeAt(i)) >>> 0;
  const pool = SHOP_CATALOG.filter((it) => it.price > 0);
  const shuffled = pool.slice().sort((a, b) => {
    const ha = (seed ^ (a.id.charCodeAt(0) * 97 + a.id.length * 131)) >>> 0;
    const hb = (seed ^ (b.id.charCodeAt(0) * 97 + b.id.length * 131)) >>> 0;
    return ha - hb;
  });
  return { weekKey: wk, items: shuffled.slice(0, 4) };
}

function getActiveMissionsDef(save) {
  const dayKey = getDayKey();
  const weekKey = getWeekRotationKey();
  if (!save.missions) save.missions = { dayKey, weekKey, daily: {}, weekly: {}, claimed: {} };
  if (save.missions.dayKey !== dayKey) {
    save.missions.dayKey = dayKey;
    save.missions.daily = { matches: 0, wins: 0, kills: 0 };
    Object.keys(save.missions.claimed || {}).filter((k) => k.startsWith('d_')).forEach((k) => delete save.missions.claimed[k]);
  }
  if (save.missions.weekKey !== weekKey) {
    save.missions.weekKey = weekKey;
    save.missions.weekly = { matches: 0, wins: 0, kills: 0 };
    Object.keys(save.missions.claimed || {}).filter((k) => k.startsWith('w_')).forEach((k) => delete save.missions.claimed[k]);
  }
  const d = save.missions.daily || {};
  const w = save.missions.weekly || {};
  const cl = save.missions.claimed || {};
  return [
    { id: 'd_play2',  period: 'DAILY',  label: 'Play 2 matches',  prog: d.matches || 0, goal: 2,  reward: 100, claimed: Boolean(cl.d_play2) },
    { id: 'd_kill10', period: 'DAILY',  label: 'Get 10 kills',    prog: d.kills || 0,   goal: 10, reward: 120, claimed: Boolean(cl.d_kill10) },
    { id: 'd_win1',   period: 'DAILY',  label: 'Win 1 match',     prog: d.wins || 0,    goal: 1,  reward: 150, claimed: Boolean(cl.d_win1) },
    { id: 'w_play10', period: 'WEEKLY', label: 'Play 10 matches', prog: w.matches || 0, goal: 10, reward: 400, claimed: Boolean(cl.w_play10) },
    { id: 'w_kill50', period: 'WEEKLY', label: 'Get 50 kills',    prog: w.kills || 0,   goal: 50, reward: 500, claimed: Boolean(cl.w_kill50) },
    { id: 'w_win5',   period: 'WEEKLY', label: 'Win 5 matches',   prog: w.wins || 0,    goal: 5,  reward: 650, claimed: Boolean(cl.w_win5) }
  ];
}

function isShopItemOwned(save, item) {
  const bucket = (save.ownedItems && save.ownedItems[item.type]) || [];
  return item.price === 0 || bucket.includes(item.id);
}

function buyShopItem(itemId) {
  const item = SHOP_CATALOG.find((x) => x.id === itemId);
  if (!item) return { ok: false, msg: 'Item not found' };
  const s = loadSave();
  if (isShopItemOwned(s, item)) return { ok: false, msg: 'Already owned' };
  if ((s.arPoints || 0) < item.price) return { ok: false, msg: 'Not enough AR Points' };
  updateSave((sv) => {
    sv.arPoints = Math.max(0, (sv.arPoints || 0) - item.price);
    if (!sv.ownedItems) sv.ownedItems = { charm: [], color: [], spray: ['ez'], title: ['rookie'], banner: ['slate'] };
    if (!Array.isArray(sv.ownedItems[item.type])) sv.ownedItems[item.type] = [];
    if (!sv.ownedItems[item.type].includes(item.id)) sv.ownedItems[item.type].push(item.id);
    if (item.type === 'title') sv.equippedTitle = item.id;
    else if (item.type === 'banner') sv.equippedBanner = item.id;
    else if (item.type === 'spray') { sv.settings.spray = { ...(sv.settings.spray || {}), selectedId: item.id }; }
    else if (item.type === 'charm') sv.equippedCharm = item.id;
    else if (item.type === 'color') sv.equippedColor = item.id;
  });
  syncCurrentSaveToAccountList();
  return { ok: true, msg: `Unlocked & equipped ${item.name}!` };
}

const _sprayDataUrlCache = new Map();
function createSprayCanvas(sprayId = 'ez') {
  const sp = SPRAYS[sprayId] || SPRAYS.ez;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  // Stylized diamond-stenciled "EZ" spray tag
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-0.08);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.strokeStyle = sp.accent || '#facc15';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-102, -68, 204, 136, 20);
  ctx.fill();
  ctx.stroke();
  // Corner spray splatter dots
  ctx.fillStyle = sp.secondary || '#38bdf8';
  [[-96, -78, 8], [98, -72, 10], [-104, 74, 7], [92, 76, 9], [116, 12, 5], [-116, -8, 6]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.font = '900 108px Impact, "Arial Black", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#0b1020';
  ctx.strokeText(sp.name || 'EZ', 0, 6);
  ctx.fillStyle = sp.accent || '#facc15';
  ctx.fillText(sp.name || 'EZ', 0, 6);
  // Crisp cyan underline slash
  ctx.fillStyle = sp.secondary || '#38bdf8';
  ctx.fillRect(-66, 48, 132, 8);
  ctx.restore();
  return c;
}

function getSprayDataUrl(sprayId = 'ez') {
  if (_sprayDataUrlCache.has(sprayId)) return _sprayDataUrlCache.get(sprayId);
  try {
    const url = createSprayCanvas(sprayId).toDataURL('image/png');
    _sprayDataUrlCache.set(sprayId, url);
    return url;
  } catch (_) {
    return '';
  }
}

function getActorArmorId(actor) {
  if (!actor || !actor.armor || actor.armor <= 0) return null;
  if (actor.armorId && ARMOR[actor.armorId]) return actor.armorId;
  if (actor.armor >= 45) return 'heavy';
  if (actor.armor >= 30) return 'medium';
  return 'light';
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

function sellWeaponForActor(actor, wid) {
  const w = WEAPONS[wid];
  if (!actor || !w || w.slot === 3 || w.modeOnly || (w.price || 0) <= 0) {
    return { ok: false, reason: 'not_sellable' };
  }
  const owned = w.slot === 1 ? actor.primaryId === w.id : actor.sidearmId === w.id;
  if (!owned) return { ok: false, reason: 'not_owned' };
  const refund = w.price || 0;
  actor.money = Math.min(ECONOMY.MONEY_CAP, Math.max(0, (actor.money || 0) + refund));
  if (w.slot === 1) {
    actor.primaryId = null;
    if (actor.activeSlot === 1) actor.activeSlot = actor.sidearmId ? 2 : 3;
  } else {
    actor.sidearmId = 'pop';
    if (actor.activeSlot === 2) actor.activeSlot = 2;
  }
  return {
    ok: true,
    slot: w.slot,
    soldId: w.id,
    soldName: w.name,
    soldPrice: refund,
    netDelta: refund,
    moneyAfter: actor.money
  };
}

function getArmorPurchasePreview(actor, aid) {
  const ar = ARMOR[aid];
  if (!ar) return { ok: false, reason: 'invalid', refund: 0, netDelta: 0, effectiveMoney: actor ? actor.money : 0 };
  const oldId = getActorArmorId(actor);
  const oldAr = oldId ? ARMOR[oldId] : null;
  if (oldId === aid && actor.armor >= ar.amount) {
    return { ok: false, reason: 'already_owned', ar, oldAr, refund: 0, netDelta: 0, effectiveMoney: actor.money };
  }
  // Switching tiers (light <-> medium <-> heavy) refunds the old armor at full price.
  // Repairing the same damaged tier charges full price to prevent free-repair exploits.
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
    if (ARMOR[idOrName]) return t(ARMOR[idOrName].nameKey, lang);
    return idOrName || '';
  };
  if (res.soldName && !res.boughtName) {
    return `Sold ${nameOf(res.soldName)} (+$${res.soldPrice})`;
  }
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

// Uncolored crisp monochrome silhouettes for every weapon shape (quality follows graphics settings)
function renderShopWeaponIcon(w, quality = 'high') {
  const sil = w.silhouette || 'rifle_arenful';
  let shape = '<rect x="10" y="14" width="40" height="8" rx="1.5"/><rect x="24" y="21" width="6" height="12" rx="1"/><rect x="3" y="15" width="11" height="7" rx="1"/><rect x="49" y="15" width="22" height="4" rx="1"/>';
  if (sil === 'pistol_silenced') shape = '<rect x="14" y="12" width="26" height="8" rx="1.5"/><rect x="17" y="19" width="8" height="13" rx="1.5"/><rect x="40" y="13" width="22" height="5" rx="1.5"/>';
  else if (sil === 'pistol_auto') shape = '<rect x="18" y="11" width="28" height="9" rx="1.5"/><rect x="20" y="19" width="8" height="14" rx="1.5"/><rect x="26" y="21" width="5" height="14" rx="1"/><rect x="8" y="13" width="10" height="3" rx="1"/>';
  else if (sil === 'pistol_revolver') shape = '<rect x="16" y="13" width="38" height="5.5" rx="1"/><circle cx="29" cy="18" r="5"/><rect x="18" y="19" width="7" height="13" rx="2"/>';
  else if (sil === 'pistol_heavy') shape = '<rect x="14" y="11" width="40" height="9" rx="1.5"/><rect x="18" y="19" width="9" height="14" rx="1.5"/><rect x="52" y="13" width="14" height="4" rx="1"/>';
  else if (sil.startsWith('pistol_')) shape = '<rect x="20" y="12" width="32" height="8.5" rx="1.5"/><rect x="22" y="19.5" width="8.5" height="13.5" rx="1.5"/>';
  else if (sil === 'smg_compact') shape = '<rect x="16" y="12" width="30" height="9.5" rx="1.5"/><rect x="28" y="20" width="6" height="13" rx="1"/><rect x="45" y="14" width="12" height="4" rx="1"/>';
  else if (sil.startsWith('smg_')) shape = '<rect x="12" y="12" width="34" height="9.5" rx="1.5"/><rect x="28" y="20" width="6" height="13" rx="1"/><rect x="45" y="14" width="18" height="4" rx="1"/><rect x="4" y="14" width="9" height="5" rx="1"/>';
  else if (sil === 'shotgun_pump') shape = '<rect x="10" y="14" width="34" height="7.5" rx="1"/><rect x="42" y="13.5" width="24" height="4.5" rx="1"/><rect x="34" y="18.5" width="15" height="4.5" rx="1"/><rect x="4" y="16" width="11" height="8.5" rx="1.5"/>';
  else if (sil.startsWith('shotgun_')) shape = '<rect x="8" y="13" width="38" height="8.5" rx="1"/><rect x="44" y="13.5" width="26" height="4.5" rx="1"/><circle cx="33" cy="24" r="5.5"/><rect x="4" y="15.5" width="12" height="8.5" rx="1.5"/>';
  else if (sil === 'rifle_burst') shape = '<rect x="12" y="13" width="38" height="8.5" rx="1.5"/><rect x="28" y="21" width="6" height="11" rx="1"/><rect x="22" y="9" width="14" height="4" rx="1"/><rect x="49" y="15" width="18" height="3.8" rx="1"/><rect x="3" y="15" width="11" height="6.5" rx="1"/>';
  else if (sil === 'rifle_marksman') shape = '<rect x="8" y="14" width="38" height="7.5" rx="1"/><rect x="26" y="21" width="6" height="11" rx="1"/><rect x="20" y="9" width="20" height="4.5" rx="1.5"/><rect x="45" y="15" width="27" height="3.6" rx="1"/><rect x="2" y="15" width="10" height="7.5" rx="1"/>';
  else if (sil === 'rifle_silenced') shape = '<rect x="10" y="13" width="36" height="8.5" rx="1.5"/><rect x="26" y="21" width="6" height="12" rx="1"/><rect x="46" y="14" width="24" height="5.5" rx="2"/><rect x="21" y="9.5" width="12" height="3.5" rx="1"/><rect x="2" y="15" width="10" height="6.5" rx="1"/>';
  else if (sil === 'rifle_heavy') shape = '<rect x="10" y="12" width="42" height="9.5" rx="1.5"/><rect x="26" y="21" width="7" height="12.5" rx="1"/><rect x="51" y="14" width="20" height="5" rx="1"/><rect x="22" y="8.5" width="12" height="3.5" rx="1"/><rect x="2" y="14" width="10" height="8" rx="1"/>';
  else if (sil === 'sniper_light') shape = '<rect x="6" y="15" width="38" height="6" rx="1"/><rect x="43" y="16" width="28" height="3" rx="1"/><rect x="20" y="10" width="17" height="4" rx="1.5"/><rect x="2" y="16" width="10" height="7" rx="1"/>';
  else if (sil === 'sniper_semi') shape = '<rect x="6" y="14" width="40" height="7.5" rx="1"/><rect x="45" y="15.5" width="26" height="3.5" rx="1"/><rect x="20" y="9" width="20" height="4.5" rx="1.5"/><rect x="28" y="21" width="6" height="11" rx="1"/><rect x="2" y="15.5" width="10" height="7.5" rx="1"/>';
  else if (sil === 'sniper_heavy') shape = '<rect x="6" y="13.5" width="40" height="9" rx="1"/><rect x="45" y="15" width="29" height="4.5" rx="1"/><rect x="18" y="7.5" width="26" height="5.5" rx="2"/><rect x="26" y="22" width="8" height="10.5" rx="1"/><rect x="1" y="15" width="10" height="9.5" rx="1"/>';
  else if (sil.startsWith('sniper_')) shape = '<rect x="6" y="14.5" width="40" height="7.5" rx="1"/><rect x="45" y="16" width="28" height="3.8" rx="1"/><rect x="20" y="8.5" width="22" height="5" rx="2"/><rect x="2" y="15.5" width="11" height="8" rx="1"/>';
  else if (sil === 'mg_heavy') shape = '<rect x="8" y="11" width="44" height="11.5" rx="2"/><rect x="26" y="22" width="15" height="11" rx="2"/><rect x="51" y="14.5" width="22" height="5" rx="1"/><rect x="18" y="7.5" width="18" height="3.5" rx="1"/>';
  else if (sil.startsWith('mg_')) shape = '<rect x="10" y="12" width="42" height="10.5" rx="2"/><rect x="27" y="22" width="13" height="10.5" rx="2"/><rect x="51" y="15" width="19" height="4.5" rx="1"/><rect x="20" y="8.5" width="14" height="3.5" rx="1"/>';

  const fill = quality === 'low' ? '#cbd5e1' : '#e2e8f0';
  const stroke = quality === 'low' ? 'none' : 'rgba(15,23,42,0.75)';
  const sw = quality === 'high' ? 1.1 : 0.7;
  return `<svg width="78" height="36" viewBox="0 0 78 36" class="buy-weapon-icon" aria-hidden="true"><g fill="${fill}" stroke="${stroke}" stroke-width="${sw}">${shape}</g></svg>`;
}

function openBuyMenu(player, lang, teammates, callbacks, opts = {}) {
  const modal = document.getElementById('modal-layer');
  let activeCat = 'all';
  let feedbackMsg = '';
  let feedbackColor = '#4ade80';
  const weaponQuality = ['low', 'medium', 'high'].includes(opts.weaponQuality) ? opts.weaponQuality : 'high';
  const catLabels = { sidearm: 'SIDEARMS', smg: 'SMGs', shotgun: 'SHOTGUNS', rifle: 'RIFLES', sniper: 'SNIPERS', mg: 'MACHINE GUNS' };

  const renderWeaponCard = (w) => {
    const prev = getWeaponPurchasePreview(player, w.id);
    const owned = prev.reason === 'already_owned';
    const afford = prev.ok;
    const dmgPct = Math.min(100, Math.round((w.damage.head / 260) * 100));
    const rofPct = Math.min(100, Math.round((0.12 / Math.max(0.07, w.fireInterval)) * 60));
    const canSell = owned && (w.price || 0) > 0;
    const priceLabel = owned
      ? 'OWNED'
      : (w.price === 0 ? 'FREE' : `$${w.price}`);
    const subSwap = (!owned && prev.oldW && prev.refund > 0)
      ? `<div class="buy-refund-note">Auto-sells ${escHtml(prev.oldW.name)} (+$${prev.refund})</div>`
      : '';
    return `
      <div class="buy-card ${!afford && !owned ? 'cant-afford' : ''} ${owned ? 'is-owned' : ''}">
        <button type="button" data-wid="${w.id}" class="buy-item-hit" ${!afford || owned ? 'disabled' : ''}>
          <div class="row-between">
            <strong class="buy-w-name">${escHtml(w.name)}</strong>
            <span style="color:${owned ? '#4ade80' : !afford ? '#ef4444' : '#facc15'};font-weight:800;font-size:11px;">${priceLabel}</span>
          </div>
          <div style="display:flex;justify-content:center;margin:4px 0 2px;">${renderShopWeaponIcon(w, weaponQuality)}</div>
          ${subSwap}
          <div style="font-size:10px;color:var(--muted)">H:${w.damage.head} B:${w.damage.body} • ${w.magSize}${w.silenced ? ' • SIL' : ''}</div>
          <div class="stat-mini-bar"><div style="width:${dmgPct}%"></div></div>
          <div class="stat-mini-bar"><div style="width:${rofPct}%;background:#38bdf8"></div></div>
        </button>
        <div class="buy-card-actions">
          ${canSell ? `<button type="button" data-sell="${w.id}" class="buy-mini-btn buy-sell-btn">SELL +$${w.price}</button>` : ''}
          ${w.price > 0 ? `<button type="button" data-req="${w.id}" class="buy-mini-btn buy-req-btn">REQUEST</button>` : ''}
        </div>
      </div>
    `;
  };

  const render = () => {
    modal.classList.remove('hidden');
    const cats = WEAPON_CATEGORIES.filter((c) => c !== 'melee');
    const allShop = getShopWeapons();

    modal.innerHTML = `
      <div class="modal-card" style="width:min(920px,96vw);max-height:92vh;overflow:auto;">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <strong style="font-size:19px;color:#4ade80">$${player.money}</strong>
            <span style="font-size:12px;color:var(--muted)">${t('hud_buy_phase', lang)}</span>
            <span class="buy-q-badge">Quality: ${weaponQuality.toUpperCase()}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="buy-last" class="btn">${t('buy_last', lang)}</button>
            <button type="button" id="buy-drop" class="btn" ${player.primaryId ? '' : 'disabled'}>${t('buy_drop', lang)}</button>
            <button type="button" id="buy-close" class="btn btn-primary">${t('close', lang)}</button>
          </div>
        </div>

        <div id="buy-feedback" class="buy-feedback ${feedbackMsg ? '' : 'hidden'}" style="color:${feedbackColor};">${escHtml(feedbackMsg)}</div>

        <div class="tab-row" style="margin:8px 0;">
          <button type="button" data-cat="all" class="btn ${activeCat === 'all' ? 'btn-primary' : ''}">ALL</button>
          ${cats.map((c) => `<button type="button" data-cat="${c}" class="btn ${c === activeCat ? 'btn-primary' : ''}">${catLabels[c] || c.toUpperCase()}</button>`).join('')}
        </div>

        ${activeCat === 'all' ? `
          <div class="buy-cat-stack">
            ${cats.map((c) => {
              const items = allShop.filter((w) => w.category === c);
              if (!items.length) return '';
              return `
                <div class="buy-cat-section">
                  <div class="buy-cat-title">${catLabels[c] || c.toUpperCase()}</div>
                  <div class="buy-grid">${items.map(renderWeaponCard).join('')}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="buy-grid">
            ${allShop.filter((w) => w.category === activeCat).map(renderWeaponCard).join('')}
          </div>
        `}

        <div class="buy-cat-title" style="margin-top:10px;">SHIELDS (NO REQUEST)</div>
        <div class="buy-armor-grid">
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
              : (prev.isRepair ? `<div class="buy-refund-note">Refills damaged vest (${Math.ceil(player.armor)}/${ar.amount})</div>` : '');
            return `
              <button type="button" data-armor="${ar.id}" class="buy-item ${!afford && !owned ? 'cant-afford' : ''} ${owned ? 'is-owned' : ''}" ${!afford || owned ? 'disabled' : ''}>
                <div class="row-between">
                  <strong>${t(ar.nameKey, lang)}</strong>
                  <span style="color:${owned ? '#4ade80' : !afford ? '#ef4444' : prev.netDelta > 0 ? '#4ade80' : '#38bdf8'};font-weight:800;">${priceLabel}</span>
                </div>
                ${subNote}
              </button>
            `;
          }).join('')}
        </div>

        ${opts.abilitiesEnabled ? (() => {
          const ab = ensureActorAbilities(player);
          const smMax = ab.smoke >= ZEY_ABILITIES.smoke.maxCharges;
          const flMax = ab.flash >= ZEY_ABILITIES.flash.maxCharges;
          const canSm = !smMax && player.money >= ZEY_ABILITIES.smoke.cost;
          const canFl = !flMax && player.money >= ZEY_ABILITIES.flash.cost;
          return `
            <div style="margin-top:10px;">
              <div class="buy-cat-title">AGENT ZEY ABILITIES (NO REQUEST)</div>
              <div class="grid-2" style="gap:8px;">
                <button type="button" data-buy-ab="smoke" class="buy-item ${!canSm && !smMax ? 'cant-afford' : ''} ${smMax ? 'is-owned' : ''}" ${!canSm ? 'disabled' : ''}>
                  <div class="row-between"><strong>Q • SMOKE (${ab.smoke}/${ZEY_ABILITIES.smoke.maxCharges})</strong><span style="color:${smMax ? '#4ade80' : canSm ? '#facc15' : '#ef4444'};font-weight:800;">${smMax ? 'FULL' : `$${ZEY_ABILITIES.smoke.cost}`}</span></div>
                  <div class="buy-refund-note">Map-placed vision smoke (15s)</div>
                </button>
                <button type="button" data-buy-ab="flash" class="buy-item ${!canFl && !flMax ? 'cant-afford' : ''} ${flMax ? 'is-owned' : ''}" ${!canFl ? 'disabled' : ''}>
                  <div class="row-between"><strong>C • FLASH (${ab.flash}/${ZEY_ABILITIES.flash.maxCharges})</strong><span style="color:${flMax ? '#4ade80' : canFl ? '#facc15' : '#ef4444'};font-weight:800;">${flMax ? 'FULL' : `$${ZEY_ABILITIES.flash.cost}`}</span></div>
                  <div class="buy-refund-note">Wall-bounce 3s blind, zero delay</div>
                </button>
                <div class="buy-item is-owned" style="opacity:0.9;">
                  <div class="row-between"><strong>E • DASH</strong><span style="color:#4ade80;font-weight:800;">FREE</span></div>
                  <div class="buy-refund-note">Recharges every 12s • Shoot mid-dash</div>
                </div>
                <div class="buy-item" style="opacity:0.9;">
                  <div class="row-between"><strong>X • REVIVE ULT</strong><span style="color:#f59e0b;font-weight:800;">${ab.ultPts}/${ZEY_ABILITIES.ult.reqPts} PTS</span></div>
                  <div class="buy-refund-note">Kills/Assists/Plants charge revive</div>
                </div>
              </div>
            </div>
          `;
        })() : ''}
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

    modal.querySelectorAll('[data-sell]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const wid = b.getAttribute('data-sell');
        const out = callbacks.onSellWeapon?.(wid);
        if (out && out.ok) {
          feedbackMsg = formatPurchaseMsg(out, lang);
          feedbackColor = '#4ade80';
          audio.playClick(1.1);
          render();
        }
      };
    });

    modal.querySelectorAll('[data-req]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const wid = b.getAttribute('data-req');
        const out = callbacks.onRequestWeapon?.(wid);
        if (out && out.ok) {
          feedbackMsg = out.msg;
          feedbackColor = '#38bdf8';
          audio.playClick(1.05);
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

    modal.querySelectorAll('[data-buy-ab]').forEach((b) => {
      let lastAbTap = 0;
      const triggerBuyAb = (e) => {
        if (b.disabled) return;
        const now = performance.now();
        if (now - lastAbTap < 260) return;
        lastAbTap = now;
        if (e) { e.preventDefault(); e.stopPropagation(); }
        const abId = b.getAttribute('data-buy-ab');
        const out = callbacks.onBuyAbility?.(abId);
        if (out && out.ok) {
          feedbackMsg = out.msg;
          feedbackColor = '#38bdf8';
          audio.playBuyConfirm?.() || audio.playClick(1.18);
          render();
        }
      };
      b.onpointerup = triggerBuyAb;
      b.onclick = triggerBuyAb;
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

// ===== TASK 22: CACHED 2D NAVGRID + A* PATHFINDER =====
function getWorldNavGrid(world) {
  if (!world) return null;
  if (world._navGrid) return world._navGrid;
  const hw = Math.max(20, Number(world.halfWidth) || 34);
  const hd = Math.max(20, Number(world.halfDepth) || 34);
  const maxCells = 48;
  const cell = Math.max(2.2, Math.max(hw * 2, hd * 2) / maxCells);
  const cols = Math.min(maxCells, Math.max(10, Math.ceil((hw * 2) / cell)));
  const rows = Math.min(maxCells, Math.max(10, Math.ceil((hd * 2) / cell)));
  const minX = -hw;
  const minZ = -hd;
  const blocked = new Uint8Array(cols * rows);
  const pad = 0.55;
  const colsList = Array.isArray(world.colliders) ? world.colliders : [];
  for (let i = 0; i < colsList.length; i++) {
    const b = colsList[i];
    if (!b || b.isFloor || b.buyBarrier || b.isBuyBarrier || b.isRamp || b.disabled) continue;
    // Only walls/cover tall enough to block walking (height >= 1.15m from ground)
    const top = (b.maxY ?? b.y1 ?? 0);
    const botY = (b.minY ?? b.y0 ?? 0);
    if (botY > 1.7 || top < 1.15) continue;
    const x0 = Math.max(0, Math.floor(((b.minX ?? b.x0) - pad - minX) / cell));
    const x1 = Math.min(cols - 1, Math.floor(((b.maxX ?? b.x1) + pad - minX) / cell));
    const z0 = Math.max(0, Math.floor(((b.minZ ?? b.z0) - pad - minZ) / cell));
    const z1 = Math.min(rows - 1, Math.floor(((b.maxZ ?? b.z1) + pad - minZ) / cell));
    for (let rz = z0; rz <= z1; rz++) {
      for (let cx = x0; cx <= x1; cx++) {
        blocked[rz * cols + cx] = 1;
      }
    }
  }
  const openList = [];
  for (let rz = 1; rz < rows - 1; rz++) {
    for (let cx = 1; cx < cols - 1; cx++) {
      if (!blocked[rz * cols + cx]) {
        openList.push({ x: minX + (cx + 0.5) * cell, z: minZ + (rz + 0.5) * cell });
      }
    }
  }
  world._navGrid = { cell, cols, rows, minX, minZ, blocked, openList };
  return world._navGrid;
}

function findNearestWalkableCell(grid, cx, cz) {
  const idx = cz * grid.cols + cx;
  if (cx >= 0 && cz >= 0 && cx < grid.cols && cz < grid.rows && !grid.blocked[idx]) return [cx, cz];
  for (let r = 1; r <= 4; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = cx + dx, nz = cz + dz;
        if (nx >= 0 && nz >= 0 && nx < grid.cols && nz < grid.rows && !grid.blocked[nz * grid.cols + nx]) {
          return [nx, nz];
        }
      }
    }
  }
  return [Math.max(0, Math.min(grid.cols - 1, cx)), Math.max(0, Math.min(grid.rows - 1, cz))];
}

function findNavPath(world, sx, sz, gx, gz) {
  const grid = getWorldNavGrid(world);
  if (!grid) return [{ x: gx, z: gz }];
  const sRawX = Math.max(0, Math.min(grid.cols - 1, Math.floor((sx - grid.minX) / grid.cell)));
  const sRawZ = Math.max(0, Math.min(grid.rows - 1, Math.floor((sz - grid.minZ) / grid.cell)));
  const gRawX = Math.max(0, Math.min(grid.cols - 1, Math.floor((gx - grid.minX) / grid.cell)));
  const gRawZ = Math.max(0, Math.min(grid.rows - 1, Math.floor((gz - grid.minZ) / grid.cell)));
  const [scx, scz] = findNearestWalkableCell(grid, sRawX, sRawZ);
  const [gcx, gcz] = findNearestWalkableCell(grid, gRawX, gRawZ);
  if (scx === gcx && scz === gcz) return [{ x: gx, z: gz }];

  const total = grid.cols * grid.rows;
  const gScore = new Float32Array(total).fill(1e9);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const startIdx = scz * grid.cols + scx;
  const goalIdx = gcz * grid.cols + gcx;
  gScore[startIdx] = 0;
  const open = [{ idx: startIdx, f: Math.hypot(gcx - scx, gcz - scz) }];
  const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
  let iters = 0;
  let found = false;
  while (open.length > 0 && iters++ < 280) {
    let bestI = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bestI].f) bestI = i;
    const cur = open.splice(bestI, 1)[0];
    if (cur.idx === goalIdx) { found = true; break; }
    if (closed[cur.idx]) continue;
    closed[cur.idx] = 1;
    const cx = cur.idx % grid.cols;
    const cz = (cur.idx - cx) / grid.cols;
    for (let d = 0; d < 8; d++) {
      const dx = dirs[d][0], dz = dirs[d][1], cost = dirs[d][2];
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nz < 0 || nx >= grid.cols || nz >= grid.rows) continue;
      const nIdx = nz * grid.cols + nx;
      if (closed[nIdx] || grid.blocked[nIdx]) continue;
      if (dx !== 0 && dz !== 0 && (grid.blocked[cz * grid.cols + nx] || grid.blocked[nz * grid.cols + cx])) continue;
      const ng = gScore[cur.idx] + cost;
      if (ng < gScore[nIdx]) {
        cameFrom[nIdx] = cur.idx;
        gScore[nIdx] = ng;
        open.push({ idx: nIdx, f: ng + Math.hypot(gcx - nx, gcz - nz) });
      }
    }
  }
  if (!found) return [{ x: gx, z: gz }];
  const path = [];
  let p = goalIdx;
  while (p !== -1 && p !== startIdx) {
    const px = p % grid.cols;
    const pz = (p - px) / grid.cols;
    path.push({ x: grid.minX + (px + 0.5) * grid.cell, z: grid.minZ + (pz + 0.5) * grid.cell });
    p = cameFrom[p];
  }
  path.reverse();
  if (path.length > 0) path[path.length - 1] = { x: gx, z: gz };
  return path;
}

function updateBotAI(bot, actors, world, dt, nowMs, config, onFireBot) {
  if (!bot.alive) return;
  const diffKey = config.difficulty === 'expert' ? 'hard' : (config.difficulty === 'extreme' ? 'hard' : (config.difficulty || 'normal'));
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
      tradeUntil: 0,
      navPath: [],
      navGoal: null,
      navUpdatedAt: 0,
      patrolGoal: null
    };
  }
  const ai = bot.ai;

  // Helper to steer smoothly along cached A* nav path (re-plans at most every 1.6s or goal change)
  const navSteerToward = (gx, gz, spd) => {
    const goalChanged = !ai.navGoal || Math.hypot(ai.navGoal.x - gx, ai.navGoal.z - gz) > 3.5;
    if (goalChanged || !ai.navPath || ai.navPath.length === 0 || nowMs - (ai.navUpdatedAt || 0) > 1600) {
      ai.navGoal = { x: gx, z: gz };
      ai.navPath = findNavPath(world, bot.x, bot.z, gx, gz);
      ai.navUpdatedAt = nowMs;
    }
    while (ai.navPath.length > 1 && Math.hypot(ai.navPath[0].x - bot.x, ai.navPath[0].z - bot.z) < 1.6) {
      ai.navPath.shift();
    }
    const wp = ai.navPath[0] || { x: gx, z: gz };
    const dxw = wp.x - bot.x;
    const dzw = wp.z - bot.z;
    const dw = Math.hypot(dxw, dzw) || 1;
    return { vx: (dxw / dw) * spd, vz: (dzw / dw) * spd };
  };

  // Stuck detector: pick a fresh open waypoint instead of grinding into walls
  const movedDist = Math.hypot(bot.x - (ai.lastPos ? ai.lastPos.x : bot.x), bot.z - (ai.lastPos ? ai.lastPos.z : bot.z));
  ai.lastPos = { x: bot.x, z: bot.z };
  if (!config.freezeInSpawn && movedDist < Math.max(0.015, dt * 0.6) && nowMs > ai.holdUntil) {
    ai.stuckTimer += dt;
    if (ai.stuckTimer > 0.45) {
      ai.stuckTimer = 0;
      ai.navPath = [];
      ai.navUpdatedAt = 0;
      ai.patrolGoal = null;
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
    if (isTeamMode(config.mode) && e.team === bot.team) continue;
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

  // Structured patrol waypoint selection (no random zigzag dirAngle jitter)
  ai.strafeTimer -= dt;
  if (ai.strafeTimer <= 0) {
    ai.strafeTimer = 1.6 + Math.random() * 1.4;
    ai.strafeSign = Math.random() < 0.5 ? 1 : -1;
    if (!config.freezeInSpawn && !bestEnemy && nowMs > ai.tradeUntil && Math.random() < 0.2) {
      ai.holdUntil = nowMs + 1200 + Math.random() * 1200;
      ai.holdYaw = pickOpenDirection(bot, world);
    }
  }
  if (!config.freezeInSpawn && (!ai.patrolGoal || Math.hypot(ai.patrolGoal.x - bot.x, ai.patrolGoal.z - bot.z) < 2.8)) {
    const grid = getWorldNavGrid(world);
    if (grid && grid.openList && grid.openList.length > 0) {
      const pick = grid.openList[Math.floor(Math.random() * grid.openList.length)];
      ai.patrolGoal = { x: pick.x, z: pick.z };
    }
  }

  // During buy phase bots stay calm inside their spawn barrier wall
  let moveSpeed = (config.freezeInSpawn ? 1.8 : 4.4) * dp.speedMult;
  let vx = 0;
  let vz = 0;
  if (config.freezeInSpawn) {
    vx = Math.cos(ai.dirAngle) * moveSpeed * 0.4;
    vz = Math.sin(ai.dirAngle) * moveSpeed * 0.4;
  } else if (ai.patrolGoal) {
    const st = navSteerToward(ai.patrolGoal.x, ai.patrolGoal.z, moveSpeed);
    vx = st.vx;
    vz = st.vz;
  } else {
    vx = Math.cos(ai.dirAngle) * moveSpeed;
    vz = Math.sin(ai.dirAngle) * moveSpeed;
  }

  // Move to cover if currently taking cover (or recently hurt)
  const hurtRecently = nowMs - (bot.lastDamagedAt || 0) < 1600;
  if (hurtRecently && bestEnemy && !ai.coverSpot) {
    ai.coverSpot = findCoverSpot(bot, bestEnemy, world);
    if (ai.coverSpot) ai.coverUntil = nowMs + 1600;
  }

  // Group lightly with nearest alive teammate in 5v5 so bots don't feed one by one
  let nearestAlly = null;
  let nearestAllyDist = Infinity;
  if (!config.freezeInSpawn && isTeamMode(config.mode)) {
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
      const timeVisibleSec = (nowMs - ai.spottedAt) / 1000;
      if (targetSpd > 1.2) missChance += dp.moveMissBonus;
      if (targetSpd > 2.6) missChance += dp.strafeMissBonus;
      if (!bestEnemy.grounded) missChance += dp.jumpMissBonus;
      // Harder for bots to laser players who just peeked around a corner
      if (timeVisibleSec < dp.reactSec + 0.45) {
        missChance += diffKey === 'easy' ? 0.20 : diffKey === 'normal' ? 0.16 : diffKey === 'hard' ? 0.09 : 0.05;
      }
      missChance = Math.min(0.95, Math.max(0.08, missChance));

      const isMiss = Math.random() < missChance;
      const allowHeadshot = !isMiss && timeVisibleSec > dp.reactSec + 0.3 && Math.random() < dp.headshotChance;
      const aimY = allowHeadshot ? (bestEnemy.y + 1.62) : (bestEnemy.y + 1.05);

      let dirX = dx / Math.max(0.5, bestDist);
      let dirY = (aimY - (bot.y + 1.5)) / Math.max(0.5, bestDist);
      let dirZ = dz / Math.max(0.5, bestDist);

      if (isMiss) {
        const err = dp.aimErrorRad * (0.75 + Math.random() * 0.9);
        const side = Math.random() < 0.5 ? -1 : 1;
        dirX += (-dz / Math.max(0.5, bestDist)) * side * err;
        dirZ += (dx / Math.max(0.5, bestDist)) * side * err;
        dirY += (Math.random() - 0.5) * err * 0.7;
      } else {
        // Natural human dispersion scaled by difficulty (no robotic dead-center snaps)
        const disp = Math.min(0.05, dp.aimErrorRad * 0.22);
        dirX += (Math.random() - 0.5) * disp;
        dirY += (Math.random() - 0.5) * disp * 0.8;
        dirZ += (Math.random() - 0.5) * disp;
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
    // Spike mode objective steering (carrier plants; attackers push dropped/planted; defenders rotate & defuse)
    if (!config.freezeInSpawn && config.isSpikeMode && config.spikeState && world.sites && world.sites.length > 0) {
      const sp = config.spikeState;
      const isAttacker = bot.team === config.attackerTeam;
      let goal = null;
      if (isAttacker && bot.hasSpike && sp.state === 'carried') {
        if (ai.targetSiteIdx === undefined) ai.targetSiteIdx = Math.floor(Math.random() * world.sites.length);
        goal = world.sites[ai.targetSiteIdx % world.sites.length];
      } else if (isAttacker && sp.state === 'dropped') {
        goal = { x: sp.x, z: sp.z };
      } else if (!isAttacker && sp.state === 'planted') {
        goal = { x: sp.x, z: sp.z };
      } else if (isAttacker && sp.state === 'planted') {
        goal = { x: sp.x, z: sp.z };
      } else if (!isAttacker && sp.state === 'carried') {
        if (ai.targetSiteIdx === undefined) ai.targetSiteIdx = Math.abs((bot.id || '').charCodeAt(0) || 0) % world.sites.length;
        goal = world.sites[ai.targetSiteIdx % world.sites.length];
      }
      if (goal) {
        const od = Math.hypot(goal.x - bot.x, goal.z - bot.z);
        const stopDist = (sp.state === 'planted' && !isAttacker) ? 1.5 : (bot.hasSpike && isAttacker ? 1.8 : 4.2);
        if (od > stopDist) {
          const st = navSteerToward(goal.x, goal.z, moveSpeed * 0.94);
          vx = st.vx;
          vz = st.vz;
        } else {
          vx *= 0.1;
          vz *= 0.1;
        }
      }
    }
    if (Math.hypot(vx, vz) > 0.25) {
      const travelYaw = Math.atan2(-vx, -vz);
      bot.yaw = turnTowardAngle(bot.yaw, travelYaw, dp.turnSpeedRad * dt);
    }
    bot.pitch = turnTowardAngle(bot.pitch, 0, dp.turnSpeedRad * dt);
  }

  // Soft actor-actor separation so bots never stack or walk through each other
  if (!config.freezeInSpawn) {
    for (let i = 0; i < actors.length; i++) {
      const other = actors[i];
      if (!other.alive || other.id === bot.id) continue;
      const sx = bot.x - other.x;
      const sz = bot.z - other.z;
      const sd = Math.hypot(sx, sz);
      if (sd > 0.05 && sd < 1.35) {
        const push = (1.35 - sd) * 2.2;
        vx += (sx / sd) * push;
        vz += (sz / sd) * push;
      }
    }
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
    this.transportMode = (window.ARENA_CONFIG && window.ARENA_CONFIG.RELAY_URL) ? 'relay' : 'p2p_webrtc';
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

    const mapId = this.config.mapId || 'yard';
    HDPackManager.disposeMapTextures(null);
    audio.evictAmbienceBuffers(mapId);
    audio.setVoiceLimitForPreset(initGfx.id);
    const hdWarm = await HDPackManager.warmMemoryIfEnabled(Boolean(this.save.settings.hdPackEnabled));
    this.world = buildGameMap(THREE, this.scene, mapId, this.save.settings.theme, this.config.seed || 1337, {
      hdPackEnabled: Boolean(this.save.settings.hdPackEnabled && hdWarm),
      maxTexSize: initGfx.maxTexSize || 512,
      showSites: this.config.mode === 'arena_strike'
    });
    if (this.world.lighting) {
      const L = this.world.lighting;
      hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGnd);
      dir.color.set(L.sunCol); dir.intensity = L.sunInt;
      dir.position.set(L.sunPos[0], L.sunPos[1], L.sunPos[2]);
      fill.color.set(L.fillCol); fill.intensity = L.fillInt;
    }
    if (this.save.settings.hdPackEnabled) {
      audio.preloadWeaponSfx(true, initGfx.id);
      audio.startMapAmbience(mapId, true);
    }
    this.perf.onMemoryFallback = (saferPreset) => {
      this.save = updateSave((sv) => {
        sv.settings.graphicsQuality = saferPreset;
        sv.settings.renderScaleOverride = 0;
        sv.settings.adaptiveQuality = true;
      });
      this.perf.settings = this.save.settings;
      audio.setQualityTier(saferPreset);
      this.applyGraphicsSettingsLive();
      showTransientToast(`Low memory detected — switched safely to ${saferPreset.replace(/_/g, ' ').toUpperCase()}`);
    };
    this.fx = new FxPool(THREE, this.scene, this.perf);
    this.fpRig = new FirstPersonRig(THREE, this.camera, this.save);
    this.applyGraphicsSettingsLive();

    this.initRoundState();
    this.initActors();
    this.initSpikeForRound();
    this.setBuyBarriersActive(isTeamMode(this.config.mode) && this.roundState.phase === 'buy');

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
      onInspect: (s) => {
        if (this.local && this.local.activeSlot === s && this.fpRig) {
          this.fpRig.triggerInspect();
          audio.playClick(1.05);
        } else {
          this.switchSlot(s);
        }
      },
      onSpray: () => this.tryPlaceSpray(),
      onCycleSpectate: () => this.cycleSpectateTarget(),
      onSwitchToBots: () => this.switchToBotsFallback(),
      onQuickChat: (idx) => this.sendQuickChat(idx),
      onSendChat: (text) => this.sendTextChat(text),
      onToggleMic: () => this.toggleVoiceMic(),
      onAbilityTap: (abId) => this.enterAbilityAim(abId),
      onAbilityConfirm: () => this.confirmAbilityAim(),
      onAbilityCancel: () => this.cancelAbilityAim(),
      onSendPing: (msg) => {
        audio.playQuickChatTone(1);
        this.hud?.pushChatMessage(this.local ? this.local.name : 'You', `⚑ ${msg}`, true);
        if (this.config.online && this.net) {
          this.net.send({ type: 'chat', q: 1, txt: `⚑ ${msg}`, sender: this.local?.name || 'Player' });
        }
      }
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

    // Task 13: Short skippable in-engine Agent Zey match-start intro sting & portrait card
    try {
      audio.playZeyIntroSting();
      const introCard = document.createElement('div');
      introCard.id = 'zey-match-intro';
      introCard.style.cssText = 'position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;pointer-events:auto;background:radial-gradient(circle at 50% 45%, rgba(56,189,248,0.18), rgba(2,6,23,0.72));transition:opacity 0.28s ease;';
      const portrait = getZeyPortraitDataUrl('headshot', this.config.team === 'moon' ? '#38bdf8' : '#f59e0b');
      introCard.innerHTML = `<div style="display:flex;align-items:center;gap:16px;padding:16px 24px;border-radius:16px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.45);box-shadow:0 18px 40px rgba(0,0,0,0.45);">
        <img src="${portrait}" alt="Agent Zey" style="width:72px;height:72px;border-radius:12px;object-fit:cover;border:2px solid #38bdf8;" />
        <div>
          <div style="font-size:11px;letter-spacing:0.14em;color:#38bdf8;font-weight:700;">${AGENT_ZEY.role}</div>
          <div style="font-size:28px;font-weight:900;color:#f8fafc;line-height:1.05;">AGENT ${AGENT_ZEY.name}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Tap to skip</div>
        </div>
      </div>`;
      const dismissIntro = () => {
        if (!introCard.parentNode) return;
        introCard.style.opacity = '0';
        setTimeout(() => introCard.remove(), 280);
      };
      introCard.onclick = dismissIntro;
      hudRoot.appendChild(introCard);
      setTimeout(dismissIntro, 2400);
    } catch (_) {}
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

    // Cheap soft distance fog for clean depth separation (no blur, zero heavy shader cost)
    const skyCol = (this.scene && this.scene.background && this.scene.background.isColor) ? this.scene.background : new this.THREE.Color('#1e293b');
    const vd = gfx.viewDistance || 140;
    this.scene.fog = gfx.id === 'very_very_low' ? null : new this.THREE.Fog(skyCol, vd * 0.44, vd * 0.98);
    // Clean color grading without heavy post-processing passes
    this.renderer.domElement.classList.toggle('gfx-graded', gfx.id !== 'very_very_low');
    this.renderer.toneMapping = this.THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = gfx.shadows === 'soft';
    this.renderer.shadowMap.type = this.THREE.BasicShadowMap;
    if (this.sunLight) {
      this.sunLight.castShadow = gfx.shadows === 'soft';
    }
    this.perf.settings = this.save.settings;
    this.perf.applyScale();

    // Update view distance & base FOV live
    if (this.camera) {
      const baseFov = chClamp(this.save.settings.fov, 60, 105, 75);
      const z = (this.local && this.getActiveWeapon(this.local)?.scopeZooms?.[this.local.scopeIdx]) || 1.0;
      const targetFov = z > 1.05 ? Math.max(9, Math.round(baseFov / z)) : baseFov;
      if (this.camera.far !== gfx.viewDistance || this.camera.fov !== targetFov) {
        this.camera.far = gfx.viewDistance;
        this.camera.fov = targetFov;
        this.camera.updateProjectionMatrix();
      }
    }
    if (this.fpRig && typeof this.fpRig.applyViewmodelSettings === 'function') {
      this.fpRig.applyViewmodelSettings(this.save.settings.viewmodel);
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

    // Toggle blob shadows, enemy outlines & shadow map flags live
    const showBlob = gfx.shadows !== 'off';
    const isWeakTier = gfx.id === 'very_very_low' || gfx.id === 'very_low';
    const outlineCfg = this.save.settings.enemyOutline;
    if (this.meshes) {
      this.meshes.forEach((mesh, actorId) => {
        if (mesh?.userData?.shadow) mesh.userData.shadow.visible = showBlob;
        const actor = this.actors ? this.actors.find((a) => a.id === actorId) : null;
        if (actor && !actor.isLocal) {
          const isEnemy = !isTeamMode(this.config.mode) || (this.local && actor.team !== this.local.team);
          applyEnemyOutlineToMesh(mesh, outlineCfg, isEnemy, isWeakTier);
        }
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

    // Apply voice limit & flat shading live for weak presets
    audio.setVoiceLimitForPreset(gfx.id);
    if (this.world?.group) {
      const wantFlat = Boolean(gfx.flatShading);
      this.world.group.traverse((obj) => {
        if (obj.isMesh && obj.material && !obj.material.transparent && typeof obj.material.flatShading === 'boolean' && obj.material.flatShading !== wantFlat) {
          obj.material.flatShading = wantFlat;
          obj.material.needsUpdate = true;
        }
      });
    }

    // Toggle FPS / detailed Perf Overlay live
    const perfEl = document.getElementById('hud-perf');
    if (perfEl) {
      const showPerf = Boolean(this.save.settings.showFps || this.save.settings.showFpsPing || this.save.settings.showPerfOverlay);
      perfEl.classList.toggle('hidden', !showPerf);
      perfEl.classList.toggle('hud-perf-detailed', Boolean(this.save.settings.showPerfOverlay));
      if (!perfEl.dataset.boundToggle) {
        perfEl.dataset.boundToggle = '1';
        perfEl.style.pointerEvents = 'auto';
        perfEl.style.cursor = 'pointer';
        perfEl.title = 'Tap to toggle detailed performance stats';
        perfEl.onclick = () => {
          this.save = updateSave((sv) => { sv.settings.showPerfOverlay = !sv.settings.showPerfOverlay; });
          perfEl.classList.toggle('hud-perf-detailed', Boolean(this.save.settings.showPerfOverlay));
          if (this.hud && this.perf) {
            const pMs = this.config.online && this.net?.getPing ? this.net.getPing() : 0;
            this.hud.setPerfText(this.perf.getOverlayText(pMs, this.config.online));
          }
        };
      }
    }
  }

  initRoundState() {
    const dm = isDeathmatchMode(this.config.mode);
    const modeDef = getGameModeDef(this.config.mode);
    const isShort = Boolean(this.config.shortGame);
    this.abilitiesEnabled = areAbilitiesEnabled(this.config.mode);
    this.isSpikeMode = this.config.mode === 'arena_strike';
    this.roundState = {
      round: 1,
      maxRounds: dm ? 1 : (isShort ? (modeDef.shortMaxRounds || 6) : (modeDef.maxRounds || 12)),
      winTarget: dm ? (modeDef.killLimit || 25) : (isShort ? (modeDef.shortWinTarget || 4) : (modeDef.winTarget || 5)),
      killLimit: dm ? (modeDef.killLimit || 25) : 0,
      overtime: false,
      phase: dm ? 'fight' : 'buy',
      timer: dm ? (modeDef.matchTime || 300) : (this.isSpikeMode ? SPIKE_CONFIG.BUY_TIME : (modeDef.buyTime || 20)),
      sunScore: 0,
      moonScore: 0,
      attackerTeam: 'sun',
      lossStreakSun: 0,
      lossStreakMoon: 0,
      roundSunDeaths: 0,
      roundMoonDeaths: 0,
      sunLoadoutVal: 0,
      moonLoadoutVal: 0,
      roundPlanted: false,
      sunClutchCand: null,
      moonClutchCand: null
    };
    this.spike = null;
    this.spikeKeyHeld = false;
    this.aimingAbility = null;
    this.activeSmokes = [];
    this.activeFlashes = [];
    if (this.world) this.world.activeSmokes = this.activeSmokes;
  }

  ensureSpikeMesh() {
    if (this.spikeMesh || !this.scene || !this.THREE) return;
    const THREE = this.THREE;
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: '#facc15' })
    );
    core.position.y = 0.42;
    g.add(core);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.7 })
    );
    base.position.y = 0.11;
    g.add(base);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 24),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    g.add(ring);
    g.userData.core = core;
    g.userData.ring = ring;
    g.visible = false;
    this.scene.add(g);
    this.spikeMesh = g;
  }

  initSpikeForRound() {
    if (!this.isSpikeMode) {
      this.spike = null;
      if (this.spikeMesh) this.spikeMesh.visible = false;
      return;
    }
    this.ensureSpikeMesh();
    const atkTeam = this.roundState.attackerTeam || 'sun';
    this.actors.forEach((a) => {
      a.hasSpike = false;
      if (a.activeSlot === 4) a.activeSlot = a.primaryId ? 1 : 2;
    });
    const attackers = this.actors.filter((a) => a.team === atkTeam);
    // Prefer local player if on attacking team so players can immediately test Spike planting
    const carrier = attackers.find((a) => a.isLocal) || attackers[0] || null;
    if (carrier) carrier.hasSpike = true;
    this.spike = {
      state: carrier ? 'carried' : 'dropped',
      carrierId: carrier ? carrier.id : null,
      x: carrier ? carrier.x : 0,
      y: 0,
      z: carrier ? carrier.z : 0,
      siteId: null,
      fuseTimer: SPIKE_CONFIG.FUSE_TIME,
      plantProg: 0,
      defuseProg: 0,
      halfDefused: false,
      beepAccum: 0,
      planterId: null,
      defuserId: null
    };
    this.roundState.roundPlanted = false;
    this.roundState.sunClutchCand = null;
    this.roundState.moonClutchCand = null;
    this.updateSpikeMesh(0);
    if (this.local && this.local.isLocal) this.syncWeaponVisual();
  }

  updateSpikeMesh(dt) {
    if (!this.spikeMesh || !this.spike) return;
    const sp = this.spike;
    const visible = sp.state === 'dropped' || sp.state === 'planted';
    this.spikeMesh.visible = visible;
    if (!visible) return;
    this.spikeMesh.position.set(sp.x, sp.y || 0, sp.z);
    const core = this.spikeMesh.userData.core;
    const ring = this.spikeMesh.userData.ring;
    if (core) {
      core.rotation.y += dt * (sp.state === 'planted' ? 3.8 : 1.4);
      const col = sp.state === 'planted' ? (Math.sin(performance.now() * 0.015) > 0 ? '#ef4444' : '#facc15') : '#facc15';
      core.material.color.set(col);
    }
    if (ring) {
      const s = sp.state === 'planted' ? (1 + (Math.sin(performance.now() * 0.012) + 1) * 0.65) : 1.0;
      ring.scale.set(s, s, 1);
      ring.material.color.set(sp.state === 'planted' ? '#ef4444' : '#facc15');
    }
  }

  getSiteAt(x, z) {
    const sites = (this.world && this.world.sites) || [];
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i];
      if (Math.hypot(x - s.x, z - s.z) <= s.radius) return s;
    }
    return null;
  }

  dropSpikeAt(x, y, z) {
    if (!this.isSpikeMode || !this.spike || this.spike.state !== 'carried') return;
    this.spike.state = 'dropped';
    this.spike.carrierId = null;
    this.spike.x = x;
    this.spike.y = Math.max(0, y || 0);
    this.spike.z = z;
    this.spike.plantProg = 0;
    this.spike.planterId = null;
    this.actors.forEach((a) => { a.hasSpike = false; });
    this.broadcastSpikeState();
  }

  broadcastSpikeState() {
    if (this.config.online && this.net?.isHost?.() && this.spike) {
      this.net.send({ type: 'spike', sp: this.spike, atk: this.roundState.attackerTeam });
    }
  }

  updateSpikeLogic(dt, nowMs) {
    if (!this.isSpikeMode || !this.spike) return;
    const sp = this.spike;
    const rs = this.roundState;
    const isHost = !this.config.online || this.net?.isHost?.();
    const atkTeam = rs.attackerTeam || 'sun';
    const localHolding = Boolean(this.spikeKeyHeld || (this.hud && this.hud.input && this.hud.input.spikeHold));

    // Track 1v2+ clutch candidates
    if (rs.phase === 'fight') {
      const sunAlive = this.actors.filter((a) => a.team === 'sun' && a.alive);
      const moonAlive = this.actors.filter((a) => a.team === 'moon' && a.alive);
      if (sunAlive.length === 1 && moonAlive.length >= 2 && !rs.sunClutchCand) rs.sunClutchCand = sunAlive[0].id;
      if (moonAlive.length === 1 && sunAlive.length >= 2 && !rs.moonClutchCand) rs.moonClutchCand = moonAlive[0].id;
    }

    if (sp.state === 'carried') {
      const carrier = this.actors.find((a) => a.id === sp.carrierId && a.alive);
      if (carrier) {
        sp.x = carrier.x; sp.y = carrier.y; sp.z = carrier.z;
      } else if (isHost) {
        this.dropSpikeAt(sp.x, 0, sp.z);
      }
    }

    // Auto-pickup dropped spike by alive attacker within 2.3m
    if (isHost && rs.phase === 'fight' && sp.state === 'dropped') {
      for (let i = 0; i < this.actors.length; i++) {
        const a = this.actors[i];
        if (!a.alive || a.team !== atkTeam) continue;
        if (Math.hypot(a.x - sp.x, a.z - sp.z) <= SPIKE_CONFIG.PICKUP_RADIUS) {
          a.hasSpike = true;
          sp.state = 'carried';
          sp.carrierId = a.id;
          sp.plantProg = 0;
          if (a.isLocal) this.hud?.pushPersonalKillFeed('You picked up the Spike');
          this.broadcastSpikeState();
          break;
        }
      }
    }

    // Planting logic (hold E / touch PLANT inside site while carrying spike)
    if (rs.phase === 'fight' && sp.state === 'carried' && isHost) {
      let activePlanter = null;
      const carrier = this.actors.find((a) => a.id === sp.carrierId && a.alive);
      if (carrier) {
        const site = this.getSiteAt(carrier.x, carrier.z);
        if (site) {
          const wantsPlant = carrier.isLocal
            ? localHolding
            : (carrier.isBot && !(carrier.ai && carrier.ai.targetId));
          if (wantsPlant) {
            activePlanter = carrier;
            sp.planterId = carrier.id;
            sp.plantProg = Math.min(SPIKE_CONFIG.PLANT_TIME, sp.plantProg + dt);
            sp.plantTickAccum = (sp.plantTickAccum || 0) + dt;
            if (sp.plantTickAccum >= 0.36) {
              sp.plantTickAccum = 0;
              audio.playSpikePlantTick(sp.plantProg / SPIKE_CONFIG.PLANT_TIME);
            }
            if (sp.plantProg >= SPIKE_CONFIG.PLANT_TIME) {
              sp.state = 'planted';
              sp.siteId = site.id;
              sp.x = carrier.x; sp.y = 0; sp.z = carrier.z;
              sp.fuseTimer = SPIKE_CONFIG.FUSE_TIME;
              sp.defuseProg = 0;
              sp.halfDefused = false;
              sp.beepAccum = 0;
              sp.plantProg = 0;
              sp.plantTickAccum = 0;
              carrier.hasSpike = false;
              if (carrier.activeSlot === 4) {
                carrier.activeSlot = carrier.primaryId ? 1 : 2;
                if (carrier.isLocal) this.syncWeaponVisual();
              }
              carrier.money = Math.min(ECONOMY.MONEY_CAP, carrier.money + SPIKE_CONFIG.PLANT_BONUS_CREDITS);
              if (this.abilitiesEnabled) ensureActorAbilities(carrier).ultPts = Math.min(ZEY_ABILITIES.ult.reqPts, ensureActorAbilities(carrier).ultPts + 1);
              rs.roundPlanted = true;
              audio.playSpikePlant();
              audio.playAnnouncer('spike_planted');
              this.hud?.showKillBanner([t('banner_spike_planted', this.lang)]);
              this.hud?.pushPersonalKillFeed(`SPIKE PLANTED @ ${site.id} (+$${SPIKE_CONFIG.PLANT_BONUS_CREDITS})`);
              this.broadcastSpikeState();
            }
          }
        }
      }
      if (!activePlanter) {
        sp.plantProg = 0;
        sp.plantTickAccum = 0;
        sp.planterId = null;
      }
    }

    // Planted fuse countdown + speeding beeps + Defuse (7s with 3.5s half-checkpoint)
    if (rs.phase === 'fight' && sp.state === 'planted') {
      sp.fuseTimer -= dt;
      const urgency = 1 - Math.max(0, sp.fuseTimer / SPIKE_CONFIG.FUSE_TIME);
      const beepInterval = sp.fuseTimer <= 5 ? 0.14 : sp.fuseTimer <= 10 ? 0.28 : sp.fuseTimer <= 20 ? 0.52 : 0.95;
      sp.beepAccum += dt;
      if (sp.beepAccum >= beepInterval) {
        sp.beepAccum = 0;
        audio.playSpikeBeep(urgency);
      }

      if (isHost) {
        if (sp.fuseTimer <= 0) {
          sp.state = 'exploded';
          audio.playSpikeExplode();
          this.fx?.spawnImpact(sp.x, 1.0, sp.z, '#ef4444', 18);
          this.hud?.showKillBanner([t('banner_spike_exploded', this.lang)]);
          this.endArenaRound(atkTeam, 'exploded');
          return;
        }
        let activeDefuser = null;
        for (let i = 0; i < this.actors.length; i++) {
          const a = this.actors[i];
          if (!a.alive || a.team === atkTeam) continue;
          if (Math.hypot(a.x - sp.x, a.z - sp.z) > SPIKE_CONFIG.DEFUSE_RADIUS) continue;
          const wantsDefuse = a.isLocal
            ? localHolding
            : (a.isBot && !(a.ai && a.ai.targetId));
          if (wantsDefuse) {
            activeDefuser = a;
            break;
          }
        }
        if (activeDefuser) {
          sp.defuserId = activeDefuser.id;
          sp.defuseProg = Math.min(SPIKE_CONFIG.DEFUSE_TIME, sp.defuseProg + dt);
          sp.defuseTickAccum = (sp.defuseTickAccum || 0) + dt;
          if (sp.defuseTickAccum >= 0.34) {
            sp.defuseTickAccum = 0;
            audio.playSpikeDefuseTick(sp.defuseProg / SPIKE_CONFIG.DEFUSE_TIME);
          }
          if (!sp.halfDefused && sp.defuseProg >= SPIKE_CONFIG.HALF_DEFUSE_TIME) {
            sp.halfDefused = true;
            audio.playClick(1.6);
            this.hud?.pushPersonalKillFeed('HALF-DEFUSE SAVED (3.5s)');
          }
          if (sp.defuseProg >= SPIKE_CONFIG.DEFUSE_TIME) {
            sp.state = 'defused';
            if (this.abilitiesEnabled) ensureActorAbilities(activeDefuser).ultPts = Math.min(ZEY_ABILITIES.ult.reqPts, ensureActorAbilities(activeDefuser).ultPts + 1);
            audio.playSpikeDefuse();
            audio.playAnnouncer('spike_defused');
            this.hud?.showKillBanner([t('banner_spike_defused', this.lang)]);
            this.endArenaRound(atkTeam === 'sun' ? 'moon' : 'sun', 'defused');
            return;
          }
        } else {
          sp.defuserId = null;
          sp.defuseTickAccum = 0;
          sp.defuseProg = sp.halfDefused ? SPIKE_CONFIG.HALF_DEFUSE_TIME : 0;
        }
      }
    }

    this.updateSpikeMesh(dt);
  }

  initActors() {
    const isSniper = this.config.mode === 'sniper_shooter';
    const isDm = this.config.mode === 'deathmatch';
    const maxHp = isSniper ? 150 : 100;
    const sniperPick = (this.config.sniperWeapon && WEAPONS[this.config.sniperWeapon]?.category === 'sniper')
      ? this.config.sniperWeapon
      : (['falcon', 'skyline', 'titan'].includes(this.save.equippedPrimary) ? this.save.equippedPrimary : 'skyline');
    const defaultPrim = isSniper ? sniperPick : (isDm ? (this.save.equippedPrimary && WEAPONS[this.save.equippedPrimary] ? this.save.equippedPrimary : 'arenful') : null);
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
        armor: isDm ? 25 : 0,
        armorId: isDm ? 'light' : null,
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
      ensureActorAbilities(actor);
      this.placeAtSpawn(actor, idx);
      this.actors.push(actor);
      if (actor.isLocal) this.local = actor;
      else this.createRemoteMesh(actor);
    });
  }

  buildOfflineRoster() {
    const list = [{ id: 'local', name: this.save.username || 'Player', isLocal: true, isBot: false, team: 'sun', look: this.save.character }];
    const rawCount = Number(this.config.botCount);
    const savedCount = Number(this.save.settings && this.save.settings.botCount);
    const baseCount = Number.isFinite(rawCount) && rawCount > 0 ? rawCount : (Number.isFinite(savedCount) && savedCount > 0 ? savedCount : 9);
    const count = Math.min(9, Math.max(1, Math.round(baseCount)));
    if (!isTeamMode(this.config.mode)) {
      for (let i = 1; i <= count; i++) {
        list.push({ id: `bot_${i}`, name: `noob${i}`, isBot: true, team: `ffa_${i}`, look: this.randomBotLook(i) });
      }
    } else {
      const allies = count <= 1 ? 0 : Math.floor((count - 1) / 2);
      const enemies = Math.max(1, count - allies);
      for (let i = 1; i <= allies; i++) {
        list.push({ id: `sun_bot_${i}`, name: `Ally${i}`, isBot: true, team: 'sun', look: this.randomBotLook(i) });
      }
      for (let i = 1; i <= enemies; i++) {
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
    const gfxId = this.perf ? this.perf.getEffectiveGfx().id : 'high';
    const isEnemy = !isTeamMode(this.config.mode) || (this.local && actor.team !== this.local.team);
    const mesh = buildCharacterModel(this.THREE, actor.look, {
      team: this.config.mode === 'sniper_shooter' ? 'sun' : actor.team,
      weaponId: wId,
      quality: qTier,
      isEnemy,
      enemyOutline: this.save.settings.enemyOutline
    });
    if (isEnemy) {
      applyEnemyOutlineToMesh(mesh, this.save.settings.enemyOutline, true, gfxId === 'very_very_low' || gfxId === 'very_low');
    }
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
    if (actor.activeSlot === 4 && actor.hasSpike) return WEAPONS.spike;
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
    this.camera.fov = chClamp(this.save.settings.fov, 60, 105, 75);
    this.camera.updateProjectionMatrix();
    this.hud?.setScope(1.0, w.category, w, 0);
    const sniperFrac = w.category === 'sniper' ? Math.max(0, 1 - this.local.boltCooldown / (w.fireInterval || 1.5)) : 1;
    this.hud?.updateVitals(this.local, sniperFrac, this.local.activeSlot, this.local.smashCd);
  }

  resetScope() {
    this.local.scopeIdx = 0;
    this.camera.fov = chClamp(this.save.settings.fov, 60, 105, 75);
    this.camera.updateProjectionMatrix();
    this.hud?.setScope(1.0, 'rifle', null, 0);
  }

  switchSlot(slot) {
    const p = this.local;
    if (!p) { this.pendingSlot = slot; return false; }
    if (slot === 1 && !p.primaryId) return false;
    if (slot === 2 && !p.sidearmId) return false;
    if (slot === 4 && !p.hasSpike) return false;
    if (slot !== 1 && slot !== 2 && slot !== 3 && slot !== 4) return false;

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
    const baseFov = chClamp(this.save.settings.fov, 60, 105, 75);
    this.camera.fov = Math.max(9, Math.round(baseFov / z));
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
    this.keysHeld = new Set();
    const getKb = () => (this.save.settings && this.save.settings.keybinds) || {};
    const getMb = () => (this.save.settings && this.save.settings.mousebinds) || { fire: 0, scope: 2 };
    this.keyHandler = (e) => {
      if (!this.running) return;
      const code = e.code || e.key;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (!e.repeat) {
          if (this.paused) this.closePauseModal();
          else this.openPauseModal();
        }
        return;
      }
      if (this.paused) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      this.keysHeld.add(code);
      if (e.repeat) return;
      const kb = getKb();
      if (code === (kb.slot1 || 'Digit1') || e.key === '1') this.switchSlot(1);
      else if (code === (kb.slot2 || 'Digit2') || e.key === '2') this.switchSlot(2);
      else if (code === (kb.slot3 || 'Digit3') || e.key === '3') this.switchSlot(3);
      else if (code === 'Digit4' || e.key === '4') this.switchSlot(4);
      else if (this.abilitiesEnabled && (code === 'KeyQ' || e.key === 'q' || e.key === 'Q')) this.enterAbilityAim('smoke');
      else if (this.abilitiesEnabled && (code === 'KeyE' || e.key === 'e' || e.key === 'E')) {
        const spPrompt = document.getElementById('ctrl-spike-act');
        if (spPrompt && !spPrompt.classList.contains('hidden')) this.spikeKeyHeld = true;
        else this.enterAbilityAim('dash');
      }
      else if (this.abilitiesEnabled && (code === 'KeyC' || e.key === 'c' || e.key === 'C')) this.enterAbilityAim('flash');
      else if (this.abilitiesEnabled && (code === 'KeyX' || e.key === 'x' || e.key === 'X')) this.enterAbilityAim('ult');
      else if (code === 'KeyE' || e.key === 'e' || e.key === 'E') this.spikeKeyHeld = true;
      else if (code === (kb.inspect || 'KeyF')) this.fpRig.triggerInspect();
      else if (code === (kb.spray || 'KeyT')) this.tryPlaceSpray();
      else if (code === (kb.reload || 'KeyR')) this.startManualReload(true);
      else if (code === (kb.buy || 'KeyB') && isTeamMode(this.config.mode)) this.openArenaBuy();
      else if (code === 'ControlLeft' || (!this.abilitiesEnabled && code === (kb.crouch || 'KeyC'))) { this.local.crouched = !this.local.crouched; }
      else if (code === (kb.walk || 'ShiftLeft')) { if (this.hud) this.hud.input.walking = true; }
      else if (code === (kb.jump || 'Space') || e.key === ' ') { e.preventDefault(); this.tryJump(true); }
      else if (e.key === '=' || e.key === '+') this.adjustScopeZoom(1);
      else if (e.key === '-' || e.key === '_') this.adjustScopeZoom(-1);
    };
    this.keyUpHandler = (e) => {
      const code = e.code || e.key;
      if (this.keysHeld) this.keysHeld.delete(code);
      const kb = getKb();
      if (code === 'KeyE' || e.key === 'e' || e.key === 'E') this.spikeKeyHeld = false;
      if (code === (kb.walk || 'ShiftLeft') && this.hud) this.hud.input.walking = false;
    };
    this.mouseDownHandler = (e) => {
      if (!this.running || this.paused) return;
      if (e.target && e.target.closest && e.target.closest('.hud-interactive')) return;
      const mb = getMb();
      if (e.button === (mb.fire ?? 0)) {
        if (this.aimingAbility && this.aimingAbility !== 'smoke') { this.confirmAbilityAim(); return; }
        if (this.hud) this.hud.input.firing = true;
      } else if (e.button === (mb.scope ?? 2)) {
        if (this.aimingAbility) { this.cancelAbilityAim(); return; }
        this.handleRightAction();
      }
    };
    this.mouseUpHandler = (e) => {
      const mb = getMb();
      if (e.button === (mb.fire ?? 0) && this.hud) this.hud.input.firing = false;
    };
    this.contextMenuHandler = (e) => { if (this.running && !this.paused) e.preventDefault(); };
    this.wheelHandler = (e) => {
      if (!this.running || this.paused) return;
      if ((this.local?.scopeIdx || 0) > 0) {
        this.adjustScopeZoom(e.deltaY < 0 ? 1 : -1);
      }
    };
    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    window.addEventListener('mousedown', this.mouseDownHandler);
    window.addEventListener('mouseup', this.mouseUpHandler);
    window.addEventListener('contextmenu', this.contextMenuHandler);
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
    this.updateAbilities(dt);
    this.updateNameplates();
    this.syncHud(dt);
  }

  updateTimers(dt, nowMs) {
    const rs = this.roundState;
    rs.timer -= dt;

    if (isDeathmatchMode(this.config.mode)) {
      const killHit = rs.killLimit > 0 && this.actors.some((a) => a.kills >= rs.killLimit);
      if (rs.timer <= 0 || killHit) {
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
      const topKills = this.local ? this.local.kills : 0;
      const limitStr = rs.killLimit > 0 ? ` | ${topKills}/${rs.killLimit} K` : '';
      this.hud.updateMatchHeader(`${Math.max(0, Math.ceil(rs.timer))}s${limitStr}`);
    } else {
      // Team round-based modes: Arena Strike / Arena / Skirmish
      const modeDef = getGameModeDef(this.config.mode);
      const isHost = !this.config.online || this.net?.isHost?.();
      this.hud.setBuyVisible(rs.phase === 'buy' && this.local.alive);
      if (rs.phase === 'buy') {
        this.hud.updateMatchHeader(`${t('hud_buy_phase', this.lang)} ${Math.ceil(Math.max(0, rs.timer))}s | ${rs.sunScore} - ${rs.moonScore}`);
        if (rs.timer <= 0 && isHost) {
          rs.phase = 'fight';
          rs.timer = this.isSpikeMode ? SPIKE_CONFIG.ROUND_TIME : (modeDef.roundTime || 90);
          rs.sunLoadoutVal = this.actors.filter((a) => a.team === 'sun').reduce((s, a) => s + actorLoadoutValue(a), 0);
          rs.moonLoadoutVal = this.actors.filter((a) => a.team === 'moon').reduce((s, a) => s + actorLoadoutValue(a), 0);
          this.setBuyBarriersActive(false);
          this.actors.forEach((a) => this.resetActorAmmo(a));
          audio.playClick(1.4);
          this.broadcastRoundState();
        }
      } else {
        if (this.isSpikeMode && this.spike && this.spike.state === 'planted') {
          this.hud.updateMatchHeader(`${rs.sunScore} | 💣 ${Math.ceil(Math.max(0, this.spike.fuseTimer))}s | ${rs.moonScore}`);
        } else {
          this.hud.updateMatchHeader(`${rs.sunScore} | ${Math.ceil(Math.max(0, rs.timer))}s | ${rs.moonScore}`);
        }
        if (this.isSpikeMode) {
          this.updateSpikeLogic(dt, nowMs);
          if (rs.phase !== 'fight') return;
        }
        if (isHost) {
          const sunAlive = this.actors.filter((a) => a.team === 'sun' && a.alive);
          const moonAlive = this.actors.filter((a) => a.team === 'moon' && a.alive);
          const atkTeam = rs.attackerTeam || 'sun';
          const defTeam = atkTeam === 'sun' ? 'moon' : 'sun';
          const atkAlive = atkTeam === 'sun' ? sunAlive : moonAlive;
          const defAlive = atkTeam === 'sun' ? moonAlive : sunAlive;
          const spikePlanted = Boolean(this.isSpikeMode && this.spike && this.spike.state === 'planted');
          if (defAlive.length === 0) {
            this.endArenaRound(atkTeam, 'elim');
          } else if (atkAlive.length === 0 && !spikePlanted) {
            this.endArenaRound(defTeam, 'elim');
          } else if (rs.timer <= 0 && !spikePlanted) {
            if (this.isSpikeMode) {
              this.endArenaRound(defTeam, 'time');
            } else {
              const sunHp = sunAlive.reduce((s, a) => s + a.hp, 0);
              const moonHp = moonAlive.reduce((s, a) => s + a.hp, 0);
              this.endArenaRound(sunHp >= moonHp ? 'sun' : 'moon', 'time');
            }
          }
        }
      }
    }

    if (this.multiKill.timer > 0) {
      this.multiKill.timer -= dt;
      if (this.multiKill.timer <= 0) this.multiKill.count = 0;
    }
  }

  endArenaRound(winner, reason = 'elim') {
    const rs = this.roundState;
    const winnerDeaths = winner === 'sun' ? (rs.roundSunDeaths || 0) : (rs.roundMoonDeaths || 0);
    const isFlawless = winnerDeaths === 0;
    const winActors = this.actors.filter((a) => a.team === winner);
    const winLoadout = winner === 'sun' ? (rs.sunLoadoutVal || 0) : (rs.moonLoadoutVal || 0);
    const loseLoadout = winner === 'sun' ? (rs.moonLoadoutVal || 0) : (rs.sunLoadoutVal || 0);
    const isThrifty = loseLoadout >= 2000 && winLoadout < loseLoadout * 0.65;
    const hasAce = winActors.some((a) => (a.roundKills || 0) >= 5);
    const isTeamAce = !hasAce && winActors.length >= 5 && winActors.every((a) => (a.roundKills || 0) >= 1);
    const clutchCandId = winner === 'sun' ? rs.sunClutchCand : rs.moonClutchCand;
    const isClutch = Boolean(clutchCandId && this.actors.some((a) => a.id === clutchCandId && a.alive));
    const wasPlanted = Boolean(rs.roundPlanted);
    const atkTeamBeforeSwap = rs.attackerTeam || 'sun';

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
    if (swapSides) {
      rs.attackerTeam = atkTeamBeforeSwap === 'sun' ? 'moon' : 'sun';
    }

    const wonLocalRound = this.local && this.local.team === winner;
    if (hasAce) audio.playAnnouncer(wonLocalRound ? 'ace' : 'enemy_ace');
    else if (isTeamAce && wonLocalRound) audio.playAnnouncer('team_ace');
    else if (isFlawless && wonLocalRound) audio.playAnnouncer('flawless');
    else if (isClutch && wonLocalRound) audio.playAnnouncer('clutch');
    else if (isThrifty && wonLocalRound) audio.playAnnouncer('thrifty');
    else audio.playAnnouncer(wonLocalRound ? 'round_won' : 'round_lost');
    setTimeout(() => { if (this.running) audio.playRoundStartSting(); }, 1800);
    this.actors.forEach((a, idx) => {
      const wasAttacker = a.team === atkTeamBeforeSwap;
      if (swapSides) a.team = a.team === 'sun' ? 'moon' : 'sun';
      a.roundKills = 0;
      const won = swapSides ? (a.team !== winner) : (a.team === winner);
      const streakBonus = a.team === 'sun' ? rs.lossStreakSun : rs.lossStreakMoon;
      let reward = won ? ECONOMY.WIN_REWARD : ECONOMY.LOSS_REWARD + (streakBonus - ECONOMY.LOSS_STREAK_STEP);
      if (wasPlanted && wasAttacker) reward += SPIKE_CONFIG.PLANT_BONUS_CREDITS;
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
      const ab = ensureActorAbilities(a);
      ab.dashReady = true; ab.dashCd = 0; ab.dashT = 0; ab.blindT = 0;
      ab.ultActive = false; ab.ultTimer = 0; ab.ultKills = 0; ab.ultAssists = 0;
      ab.smoke = Math.max(ab.smoke, ZEY_ABILITIES.smoke.startCharges);
      ab.flash = Math.max(ab.flash, ZEY_ABILITIES.flash.startCharges);
      if (a.isBot) botBuyLoadout(a);
    });
    this.clearAbilityWorldObjects();

    const modeDef = getGameModeDef(this.config.mode);
    rs.phase = 'buy';
    rs.timer = this.isSpikeMode ? SPIKE_CONFIG.BUY_TIME : (modeDef.buyTime || 20);
    this.setBuyBarriersActive(true);
    this.initSpikeForRound();
    this.spectateId = null;
    this.spectateWeaponId = null;
    this.resetGlassPanels();
    if (this.config.online && this.net?.isHost?.()) {
      this.net.send({ type: 'glass_reset' });
    }
    this.syncWeaponVisual();
    this.hud.pushPersonalKillFeed(wonLocalRound ? t('round_win', this.lang) : t('round_loss', this.lang));
    const banners = [];
    if (reason === 'defused') banners.push(t('banner_spike_defused', this.lang));
    else if (reason === 'exploded') banners.push(t('banner_spike_exploded', this.lang));
    if (hasAce) banners.push(t('banner_ace', this.lang));
    else if (isTeamAce) banners.push(t('banner_team_ace', this.lang));
    if (isClutch) banners.push(t('banner_clutch', this.lang));
    if (isFlawless) banners.push(t('banner_flawless', this.lang));
    if (isThrifty) banners.push(t('banner_thrifty', this.lang));
    if (banners.length > 0) this.hud.showKillBanner(banners);
    this.broadcastRoundState();
  }

  setBuyBarriersActive(active) {
    const on = Boolean(active && isTeamMode(this.config.mode));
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
    if (isTeamMode(this.config.mode) && victim.team === attacker.team) return;
    if (!victim.damageBy) victim.damageBy = {};
    victim.damageBy[attacker.id] = { team: attacker.team, ts: nowMs };
  }

  getAssisterIds(killer, victim, nowMs = performance.now()) {
    if (!victim || !victim.damageBy || !isTeamMode(this.config.mode)) return [];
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
    if (!box) return;
    if (box.isDoor) {
      if (box.broken) return;
      box.hp = (typeof box.hp === 'number' ? box.hp : 100) - 35;
      const dcx = (box.minX + box.maxX) / 2;
      const dcy = (box.minY + box.maxY) / 2;
      const dcz = (box.minZ + box.maxZ) / 2;
      this.fx.spawnImpact(dcx, dcy, dcz, '#b45309', 6);
      if (box.hp <= 0) {
        box.broken = true;
        if (box.doorMesh) box.doorMesh.visible = false;
        const dd = this.local ? Math.hypot(dcx - this.local.x, dcz - this.local.z) : 0;
        audio.playGlassBreak(dd, this.computeStereoPan({ x: dcx, z: dcz }));
      }
      return;
    }
    // Task 7: clear glass panels let bullets pass through WITHOUT breaking; play glass impact sound & spark
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;
    const cz = (box.minZ + box.maxZ) / 2;
    this.fx.spawnImpact(cx, cy, cz, '#7dd3fc', 4);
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
      if (b.isDoor) {
        b.broken = false;
        b.hp = b.maxHp || 100;
        if (b.doorMesh) b.doorMesh.visible = true;
        continue;
      }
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

    // Look delta + sensitivity + mild touch aim assist (EASY mode only; respects line-of-sight)
    const accMode = this.config.accuracyMode || this.save.settings.accuracyMode || 'normal';
    const isTouchDevice = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
    const look = this.paused ? { dx: 0, dy: 0 } : this.hud.consumeLookDelta();
    const zoom = (w.scopeZooms && w.scopeZooms[p.scopeIdx]) || 1.0;
    const isMouseLook = look.type === 'mouse';
    const baseLookSens = isMouseLook ? (this.save.settings.sensMouse ?? this.save.settings.sensHip ?? 1.0) : (this.save.settings.sensHip ?? 1.0);
    let sens = (zoom > 2 ? this.save.settings.sensScope2 : zoom > 1 ? this.save.settings.sensScope1 : baseLookSens);
    sens *= (wCfg.sensMult || 1.0) * (isMouseLook ? 0.0028 : 0.0042);
    if (accMode === 'easy' && !isMouseLook && isTouchDevice && this.isAimingNearEnemy()) {
      sens *= (1 - Math.max(0.28, rules.aimAssist || 0.28));
    }

    const inv = this.save.settings.invertY ? -1 : 1;
    let dYaw = -look.dx * sens;
    let dPitch = -look.dy * sens * inv;
    // Gentle magnetic touch assist toward visible enemy torso in EASY mode while actively aiming/dragging
    if (accMode === 'easy' && isTouchDevice && !this.paused && (Math.abs(look.dx) + Math.abs(look.dy) > 0.2 || this.hud.input.firing)) {
      const cpA = Math.cos(p.pitch);
      const fxA = -Math.sin(p.yaw) * cpA, fyA = Math.sin(p.pitch), fzA = -Math.cos(p.yaw) * cpA;
      let bestTarget = null, bestDot = 0.965;
      for (let i = 0; i < this.actors.length; i++) {
        const e = this.actors[i];
        if (!e.alive || e.isLocal || (isTeamMode(this.config.mode) && e.team === p.team)) continue;
        const vx = e.x - p.x, vy = (e.y + 1.25) - (p.y + 1.5), vz = e.z - p.z;
        const d = Math.hypot(vx, vy, vz);
        if (d > 42 || d < 0.8) continue;
        const dot = (vx * fxA + vy * fyA + vz * fzA) / d;
        if (dot > bestDot && hasLineOfSight(p.x, p.y + 1.5, p.z, e.x, e.y + 1.25, e.z, this.world)) {
          bestDot = dot;
          bestTarget = { dx: vx, dy: vy, dz: vz, dist: d };
        }
      }
      if (bestTarget) {
        const tYaw = Math.atan2(-bestTarget.dx, -bestTarget.dz);
        const tPitch = Math.atan2(bestTarget.dy, bestTarget.dist);
        let dyawDiff = tYaw - p.yaw;
        while (dyawDiff > Math.PI) dyawDiff -= Math.PI * 2;
        while (dyawDiff < -Math.PI) dyawDiff += Math.PI * 2;
        const pull = Math.min(1, dt * 3.8);
        dYaw += dyawDiff * pull * 0.45;
        dPitch += (tPitch - p.pitch) * pull * 0.35;
      }
    }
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

    let ix = this.paused ? 0 : this.hud.input.moveX;
    let iy = this.paused ? 0 : this.hud.input.moveY;
    if (!this.paused && this.keysHeld && this.keysHeld.size > 0) {
      const kb = (this.save.settings && this.save.settings.keybinds) || {};
      let kx = 0, ky = 0;
      if (this.keysHeld.has(kb.right || 'KeyD') || this.keysHeld.has('ArrowRight')) kx += 1;
      if (this.keysHeld.has(kb.left || 'KeyA') || this.keysHeld.has('ArrowLeft')) kx -= 1;
      if (this.keysHeld.has(kb.forward || 'KeyW') || this.keysHeld.has('ArrowUp')) ky -= 1;
      if (this.keysHeld.has(kb.back || 'KeyS') || this.keysHeld.has('ArrowDown')) ky += 1;
      if (kx !== 0 || ky !== 0) {
        const kLen = Math.hypot(kx, ky) || 1;
        ix = kx / kLen;
        iy = ky / kLen;
      }
    }
    const sinY = Math.sin(p.yaw);
    const cosY = Math.cos(p.yaw);
    const fwdX = -sinY, fwdZ = -cosY;
    const rightX = cosY, rightZ = -sinY;

    let moveX = (rightX * ix - fwdX * iy) * speed;
    let moveZ = (rightZ * ix - fwdZ * iy) * speed;
    const pab = ensureActorAbilities(p);
    if (pab.dashT > 0) {
      moveX = pab.dashVx;
      moveZ = pab.dashVz;
    }
    const curSpd = Math.hypot(moveX, moveZ);

    if (p.prevSpd > 2.0 && curSpd <= 0.45) p.stopRecoverT = 0.18;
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
    const firingHeld = !freezeInSpawn && this.hud.input.firing && w.slot !== 4;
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

    // Quick forward wall-proximity check so held weapon pulls back instead of clipping into walls
    const wpCp = Math.cos(p.pitch);
    const wpHit = raycastWorld(p.x, p.y + eyeH, p.z, -Math.sin(p.yaw) * wpCp, Math.sin(p.pitch), -Math.cos(p.yaw) * wpCp, this.world, 1.15);
    const wallPull = wpHit && wpHit.hitWallDist > 0 ? Math.max(0, Math.min(1, (1.15 - wpHit.hitWallDist) / 0.72)) : 0;
    this.fpRig.update(dt, curSpd, zoom > 1.05, p.grounded, p.vy, look.dx, look.dy, p.walking, wallPull);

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
    const accMode = this.config.accuracyMode || this.save.settings.accuracyMode || 'normal';
    const spreadDeg = computeSpreadDegrees(w, p, this.config.ruleset, accMode) + (opts.extraSpread || 0);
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
      const step = p.sprayStep || 0;
      const isEasyAcc = (this.config.accuracyMode || this.save.settings.accuracyMode || 'normal') === 'easy';
      // EASY reduces recoil heavily; NORMAL ramps recoil faster while spamming
      const recoilScale = isEasyAcc ? 0.52 : (1 + Math.min(0.65, step * 0.055));
      const kickPitch = (kickPitchDeg * recoilScale * Math.PI) / 180;
      const kickYaw = (kickYawDeg * recoilScale * Math.PI) / 180;
      const nextPitch = Math.min(1.45, p.pitch + kickPitch);
      p.recoilPitch = (p.recoilPitch || 0) + (nextPitch - p.pitch);
      p.recoilYaw = (p.recoilYaw || 0) + kickYaw;
      p.pitch = nextPitch;
      p.yaw += kickYaw;
      p.sprayStep = step + 1;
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
    if (isTeamMode(this.config.mode) && nextRoundKills >= 5) {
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
    if (isDeathmatchMode(this.config.mode)) victim.respawnT = this.config.mode === 'deathmatch' ? 2.0 : 3.0;
    if (isTeamMode(this.config.mode) && this.roundState) {
      if (victim.team === 'sun') this.roundState.roundSunDeaths = (this.roundState.roundSunDeaths || 0) + 1;
      else if (victim.team === 'moon') this.roundState.roundMoonDeaths = (this.roundState.roundMoonDeaths || 0) + 1;
    }
    if (victim.hasSpike && this.isSpikeMode) {
      this.dropSpikeAt(victim.x, 0, victim.z);
    }

    for (let i = 0; i < assisterIds.length; i++) {
      const aid = assisterIds[i];
      if (killer && aid === killer.id) continue;
      const assister = this.actors.find((a) => a.id === aid);
      if (assister) {
        assister.assists = (assister.assists || 0) + 1;
        if (assister.isLocal) this.matchStats.assists++;
        if (this.abilitiesEnabled) {
          const aab = ensureActorAbilities(assister);
          aab.ultPts = Math.min(ZEY_ABILITIES.ult.reqPts, aab.ultPts + 1);
          if (aab.ultActive) {
            aab.ultAssists++;
            if (aab.ultKills >= 1 && aab.ultAssists >= 1) {
              aab.ultActive = false; aab.ultTimer = 0;
              if (assister.isLocal) this.hud?.showKillBanner(['REVIVE SECURED']);
            }
          }
        }
      }
    }

    if (killer) {
      killer.kills++;
      killer.roundKills = (killer.roundKills || 0) + 1;
      killer.streak++;
      if (this.abilitiesEnabled) {
        const kab = ensureActorAbilities(killer);
        kab.ultPts = Math.min(ZEY_ABILITIES.ult.reqPts, kab.ultPts + 1);
        if (kab.ultActive) {
          kab.ultKills++;
          const enemiesLeft = this.actors.filter((a) => a.team !== killer.team && a.alive).length;
          if (kab.ultKills >= 2 || (kab.ultKills >= 1 && kab.ultAssists >= 1) || enemiesLeft === 0) {
            kab.ultActive = false; kab.ultTimer = 0;
            if (killer.isLocal) this.hud?.showKillBanner(['REVIVE SECURED']);
          }
        }
      }
      if (this.config.mode === 'sniper_shooter' && !this.config.oneShot) {
        killer.bonusHp = 50;
        killer.bonusTimer = Math.min(15, 10 + killer.streak);
      }
      if (isTeamMode(this.config.mode)) {
        const bonus = killer.currentWeapon?.killBonus || 0;
        killer.money = Math.min(ECONOMY.MONEY_CAP, killer.money + ECONOMY.KILL_REWARD + bonus);
      }
    }

    // Alert nearby alive teammates of the victim so bots swing to trade the kill
    if (killer && victim && isTeamMode(this.config.mode)) {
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

    // Kill feed (victim LEFT, weapon + headshot icon MIDDLE, killer RIGHT) + Blue Skull kill effect
    const wUsed = killer && (WEAPONS[killer.primaryId] || WEAPONS[killer.sidearmId]);
    const isAllyKill = Boolean(killer && this.local && (killer.isLocal || (isTeamMode(this.config.mode) && killer.team === this.local.team)));
    const isHs = tags.includes('HEADSHOT');
    this.hud?.pushKillEntry?.({
      killerName: killer ? killer.name : 'Zone',
      victimName: victim.name,
      weaponName: wUsed ? wUsed.name : '•',
      isHeadshot: isHs,
      isAllyKill
    });
    if (killer && killer.isLocal) {
      this.matchStats.kills++;
      this.matchStats.bestStreak = Math.max(this.matchStats.bestStreak, killer.streak);
      if (isHs) this.matchStats.headshots++;
      this.hud.showKillBanner(tags);
      audio.playTagChime(tags.length, this.save.settings.killMarker.sound);
      audio.playWeaponKill(killer.currentWeapon?.id, isHs);
      vibratePulse([25, 25, 35], this.save.settings.haptics);
      if ((killer.roundKills || 0) >= 5) this.hud.pushChatMessage('Zey', 'Nice! ACE secured!', true);
    } else if (victim.isLocal) {
      this.matchStats.deaths++;
      this.burstLeft = 0;
      victim.recoilPitch = 0;
      victim.recoilYaw = 0;
      victim.sprayStep = 0;
      this.resetScope();
      this.lastKillerId = killer ? killer.id : null;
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
    const mod = getChatModerationState();
    if (mod.muted) {
      const lbl = mod.banned ? 'Online/chat banned' : 'Chat muted';
      this.hud?.pushChatMessage('System', `${lbl} (${formatPenaltyDuration(mod.remainingSec)} left).`, false);
      return;
    }
    const check = checkChatProfanity(text);
    if (check.flagged) {
      const off = recordChatOffense();
      if (off.action === 'warn') {
        this.hud?.pushChatMessage('System', 'Warning: abusive language is blocked. Next offense causes a mute/ban.', false);
      } else if (off.action === 'mute') {
        this.hud?.pushChatMessage('System', `Chat muted for ${formatPenaltyDuration(off.durationSec)} (repeat offense).`, false);
      } else {
        this.hud?.pushChatMessage('System', `Banned from chat/online for ${formatPenaltyDuration(off.durationSec)} (strike ${off.strikes}).`, false);
      }
      return;
    }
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
      if (!e.alive || e.isLocal || (isTeamMode(this.config.mode) && e.team === p.team)) continue;
      const vx = e.x - p.x, vy = (e.y + 1.3) - (p.y + 1.5), vz = e.z - p.z;
      const d = Math.hypot(vx, vy, vz);
      if (d > 45 || d < 0.5) continue;
      const dot = (vx * fx + vy * fy + vz * fz) / d;
      if (dot > 0.992) return true;
    }
    return false;
  }

  getSpectateCandidates() {
    const isArena = isTeamMode(this.config.mode);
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
    const freeze = isTeamMode(this.config.mode) && this.roundState.phase === 'buy';
    const isHost = !this.config.online || this.net?.isHost?.();
    const gfx = this.perf ? this.perf.getEffectiveGfx() : GRAPHICS_PRESETS.medium;
    const stagger = Math.max(1, gfx.aiStagger || 1);
    this._aiFrame = ((this._aiFrame || 0) + 1) % 60000;
    if (!this._tmpShotOrigin) this._tmpShotOrigin = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (a.isLocal) continue;
      if (a.isBot && isHost) {
        const bab = ensureActorAbilities(a);
        if (bab.blindT > 0) { continue; }
        a._aiDt = (a._aiDt || 0) + dt;
        const shouldThink = stagger === 1 || ((this._aiFrame + i) % stagger === 0);
        if (shouldThink) {
          const stepDt = Math.min(0.12, a._aiDt);
          a._aiDt = 0;
          if (this.abilitiesEnabled && a.alive && !freeze) this.updateBotAbilityUse(a, stepDt);
          updateBotAI(a, this.actors, this.world, stepDt, nowMs, {
            mode: this.config.mode,
            ruleset: this.config.ruleset,
            difficulty: this.config.difficulty || 'normal',
            freezeInSpawn: freeze,
            isSpikeMode: this.isSpikeMode,
            attackerTeam: this.roundState?.attackerTeam || 'sun',
            spikeState: this.spike
          }, (bot, w, dir, fireOpts = {}) => {
            const dist = Math.hypot(bot.x - this.local.x, bot.z - this.local.z);
            const muffled = !hasLineOfSight(this.local.x, this.local.y + 1.5, this.local.z, bot.x, bot.y + 1.5, bot.z, this.world);
            bot.shootAnimT = 0.12;
            audio.playShot(w.id, dist, this.computeStereoPan(bot), muffled);
            this._tmpShotOrigin.x = bot.x;
            this._tmpShotOrigin.y = bot.y + 1.5;
            this._tmpShotOrigin.z = bot.z;
            const res = fireHitscanRay(this._tmpShotOrigin, dir, bot, this.actors, this.world, w, this.config.ruleset, this.config.mode, this.config.oneShot);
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
      const isEnemy = !isTeamMode(this.config.mode) || a.team !== this.local.team;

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
        const hideEnemyBuyPhase = isTeamMode(this.config.mode) && this.roundState.phase === 'buy' && isEnemy;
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
      const isAlly = isTeamMode(this.config.mode) && a.team === p.team;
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
      const isArena = isTeamMode(this.config.mode);
      const hideEnemies = isArena && this.roundState && this.roundState.phase === 'buy';
      if (!hideEnemies) {
        updateMinimapSpotted(this.actors, p, this.world, isArena, nowMm, this.enemySpottedUntil, 2000);
      } else if (this.enemySpottedUntil) {
        this.enemySpottedUntil.clear();
      }
      this.hud.updateMinimap(this.world, p, this.actors, this.enemySpottedUntil, nowMm, isArena,
        this.isSpikeMode && this.spike ? { enabled: true, state: this.spike.state, x: this.spike.x, z: this.spike.z } : null);
    }

    if (this.isSpikeMode && this.spike) {
      const sp = this.spike;
      const atkTeam = this.roundState?.attackerTeam || 'sun';
      const isAttacker = p.team === atkTeam;
      let statusText = '';
      let statusKind = '';
      let actionLabel = '';
      let actionKind = '';
      let progressFrac = 0;
      let progressKind = '';
      let progressLabel = '';
      if (sp.state === 'planted') {
        statusText = `SPIKE PLANTED @ ${sp.siteId || '?'} • ${Math.max(0, Math.ceil(sp.fuseTimer))}s`;
        statusKind = 'planted';
        if (p.alive && !isAttacker && Math.hypot(p.x - sp.x, p.z - sp.z) <= SPIKE_CONFIG.DEFUSE_RADIUS) {
          actionLabel = sp.halfDefused ? 'HOLD: DEFUSE (3.5s)' : 'HOLD: DEFUSE (E)';
          actionKind = 'defuse';
        }
        if (sp.defuseProg > 0 && sp.defuserId === p.id) {
          progressFrac = sp.defuseProg / SPIKE_CONFIG.DEFUSE_TIME;
          progressKind = 'defuse';
          progressLabel = sp.halfDefused ? 'DEFUSING (HALF SAVED)' : 'DEFUSING SPIKE...';
        }
      } else if (sp.state === 'dropped') {
        statusText = isAttacker ? 'SPIKE DROPPED — PICK UP' : 'SPIKE DROPPED';
      } else if (sp.state === 'carried' && p.hasSpike) {
        const site = this.getSiteAt(p.x, p.z);
        statusText = site ? `IN ${site.id} SITE — PLANT (E)` : 'CARRYING SPIKE';
        if (p.alive && site && this.roundState?.phase === 'fight') {
          actionLabel = `HOLD: PLANT ${site.id} (E)`;
          actionKind = 'plant';
        }
        if (sp.plantProg > 0 && sp.planterId === p.id) {
          progressFrac = sp.plantProg / SPIKE_CONFIG.PLANT_TIME;
          progressKind = 'plant';
          progressLabel = `PLANTING @ ${site ? site.id : ''}...`;
        }
      }
      this.hud.updateSpikeHud({ enabled: true, statusText, statusKind, actionLabel, actionKind, progressFrac, progressKind, progressLabel });
    } else {
      this.hud.updateSpikeHud(null);
    }

    if (this.config.online) {
      if (pingVal > 400) this.highPingSec += dt;
      else this.highPingSec = Math.max(0, this.highPingSec - dt * 2);
    } else {
      this.highPingSec = 0;
    }

    if (this.perf.sample(dt)) {
      this.hud.setPerfText(this.perf.getOverlayText(pingVal, this.config.online));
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
      onSellWeapon: (wid) => {
        const res = sellWeaponForActor(p, wid);
        if (!res.ok) return res;
        if (res.slot === 1 && this.lastLoadout.primary === wid) this.lastLoadout.primary = null;
        if (res.slot === 2 && this.lastLoadout.sidearm === wid) this.lastLoadout.sidearm = 'pop';
        this.resetActorAmmo(p);
        this.syncWeaponVisual();
        this.hud.pushPersonalKillFeed(formatPurchaseMsg(res, this.lang));
        return res;
      },
      onRequestWeapon: (wid) => {
        const w = WEAPONS[wid];
        if (!w || w.slot === 3 || (w.price || 0) <= 0) return { ok: false };
        const reqText = `Requesting ${w.name} ($${w.price})`;
        this.hud.pushChatMessage(p.name, reqText, false);
        this.hud.pushPersonalKillFeed(`Requested ${w.name}`);
        // In bot matches, if an allied bot can comfortably afford it, fulfill the request
        const richBot = allies.find((a) => a.isBot && a.alive && (a.money || 0) >= w.price + 400);
        if (richBot) {
          richBot.money -= w.price;
          if (w.slot === 1) { p.primaryId = w.id; p.activeSlot = 1; }
          else { p.sidearmId = w.id; p.activeSlot = 2; }
          this.resetActorAmmo(p);
          this.syncWeaponVisual();
          const msg = `${richBot.name} bought you ${w.name}!`;
          this.hud.pushChatMessage(richBot.name, `Dropped ${w.name} for ${p.name}!`, false);
          return { ok: true, msg };
        }
        return { ok: true, msg: `Sent request for ${w.name}` };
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
      onBuyAbility: (abId) => {
        const ab = ensureActorAbilities(p);
        if (abId === 'smoke' && ab.smoke < ZEY_ABILITIES.smoke.maxCharges && p.money >= ZEY_ABILITIES.smoke.cost) {
          p.money -= ZEY_ABILITIES.smoke.cost; ab.smoke++;
          return { ok: true, msg: 'Bought Smoke (Q)' };
        }
        if (abId === 'flash' && ab.flash < ZEY_ABILITIES.flash.maxCharges && p.money >= ZEY_ABILITIES.flash.cost) {
          p.money -= ZEY_ABILITIES.flash.cost; ab.flash++;
          return { ok: true, msg: 'Bought Flash (C)' };
        }
        return { ok: false };
      },
      onClose: () => {}
    }, { weaponQuality: wq, abilitiesEnabled: this.abilitiesEnabled });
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
                  ${GRAPHICS_PRESET_ORDER.map((q) => `<option value="${q}" ${st.graphicsQuality===q?'selected':''}>${t('gfx_' + q, this.lang)}</option>`).join('')}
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
    const myTeam = this.localActor?.team || 'blue';
    this.mutedActorIds = this.mutedActorIds || new Set();
    const kd = this.matchStats.deaths === 0 ? this.matchStats.kills : (this.matchStats.kills / this.matchStats.deaths).toFixed(2);
    const hsPct = this.matchStats.kills === 0 ? 0 : Math.round((this.matchStats.headshots / this.matchStats.kills) * 100);
    const sorted = [...this.actors].sort((a, b) => ((b.team === myTeam) - (a.team === myTeam)) || (b.kills - a.kills));
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card" style="max-width:680px;">
        <div class="row-between">
          <h3 style="margin:0">${t('hud_stats_title', this.lang)}</h3>
          <button id="st-close" class="btn btn-primary">${t('close', this.lang)}</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin:10px 0;font-size:12px;">
          <span>K: <strong>${this.matchStats.kills}</strong></span>
          <span>D: <strong>${this.matchStats.deaths}</strong></span>
          <span>K/D: <strong>${kd}</strong></span>
          <span>HS%: <strong>${hsPct}%</strong></span>
          <span>DMG: <strong>${Math.round(this.matchStats.damage)}</strong></span>
          <span>Streak: <strong>${this.matchStats.bestStreak}</strong></span>
        </div>
        <div style="max-height:280px;overflow-y:auto;overflow-x:auto;">
          <table class="res-table">
            <thead>
              <tr><th>Player</th><th>Agent</th><th>Team</th><th>K/D</th><th>Loadout / $</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${sorted.map((a) => {
                const isAlly = a.team === myTeam;
                const agentId = a.agentId || 'zey';
                const agentLabel = (typeof AGENTS !== 'undefined' && AGENTS[agentId]?.name) ? AGENTS[agentId].name : agentId.toUpperCase();
                const wepId = a.weaponId || a.primaryId || 'ranger';
                const wepName = WEAPONS[wepId]?.name || wepId;
                const moneyVal = Math.max(0, Math.round(a.money ?? 0));
                const info = isAlly ? `${escHtml(wepName)} • $${moneyVal}` : `$${moneyVal}`;
                const isMuted = this.mutedActorIds.has(a.id);
                return `
                  <tr class="${a.isLocal ? 'res-row-me' : ''}">
                    <td><strong>${escHtml(a.name)}</strong>${a.isLocal ? ' (You)' : ''}</td>
                    <td>${escHtml(agentLabel)}</td>
                    <td style="color:${isAlly ? '#38bdf8' : '#f87171'};font-weight:800;">${isAlly ? 'ALLY' : 'ENEMY'}</td>
                    <td>${a.kills || 0}/${a.deaths || 0}</td>
                    <td>${info}</td>
                    <td>
                      <div style="display:flex;gap:4px;align-items:center;">
                        ${(!a.isLocal) ? `<button type="button" data-mute-id="${escHtml(a.id)}" class="hud-mute-btn ${isMuted ? 'muted' : ''}">${isMuted ? 'Unmute' : 'Mute'}</button>` : ''}
                        ${(!a.isLocal && !a.isBot) ? `<button type="button" data-report-id="${escHtml(a.id)}" data-report-name="${escHtml(a.name)}" class="btn" style="padding:2px 6px;font-size:10px;border-color:rgba(248,113,113,0.45);color:#fca5a5;">Report</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div id="st-report-box" class="hidden" style="margin-top:10px;padding:10px;border:1px solid rgba(248,113,113,0.35);border-radius:10px;background:rgba(15,23,42,0.85);"></div>
      </div>
    `;
    document.getElementById('st-close').onclick = () => modal.classList.add('hidden');
    modal.querySelectorAll('[data-mute-id]').forEach((mb) => {
      mb.onclick = () => {
        const id = mb.getAttribute('data-mute-id');
        if (this.mutedActorIds.has(id)) {
          this.mutedActorIds.delete(id);
          mb.classList.remove('muted');
          mb.textContent = 'Mute';
        } else {
          this.mutedActorIds.add(id);
          mb.classList.add('muted');
          mb.textContent = 'Unmute';
        }
      };
    });
    modal.querySelectorAll('[data-report-id]').forEach((btn) => {
      btn.onclick = () => {
        const tid = btn.getAttribute('data-report-id');
        const tname = btn.getAttribute('data-report-name');
        const box = document.getElementById('st-report-box');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = `
          <div style="font-size:12px;margin-bottom:6px;">Report <strong>${escHtml(tname)}</strong>:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${['cheating', 'abuse', 'afk', 'griefing'].map((r) => `<button type="button" data-rreason="${r}" class="btn" style="padding:4px 8px;font-size:11px;text-transform:uppercase;">${r}</button>`).join('')}
            <button type="button" id="st-rep-cancel" class="btn" style="padding:4px 8px;font-size:11px;">Cancel</button>
          </div>
        `;
        box.querySelector('#st-rep-cancel').onclick = () => box.classList.add('hidden');
        box.querySelectorAll('[data-rreason]').forEach((rb) => {
          rb.onclick = async () => {
            const reason = rb.getAttribute('data-rreason');
            const res = window.ArenaBackend?.submitReport
              ? await window.ArenaBackend.submitReport({
                  targetId: tid,
                  targetName: tname,
                  reason,
                  mode: this.config.mode,
                  roomCode: this.config.roomCode || ''
                })
              : { ok: true };
            box.innerHTML = `<div style="font-size:12px;color:${res.ok ? '#34d399' : '#fca5a5'};">${res.ok ? `Reported ${escHtml(tname)} (${reason}).` : 'Please wait before sending another report.'}</div>`;
          };
        });
      };
    });
  }

  confirmQuit() {
    const modal = document.getElementById('modal-layer');
    const isPenalizedMatch = Boolean(this.config.online && !this.config.isPrivate);
    const nextStep = Math.min(ABANDON_PENALTY_STEPS_SEC.length - 1, (loadSave().penalties?.abandonCount || 0));
    const nextDur = formatPenaltyDuration(ABANDON_PENALTY_STEPS_SEC[nextStep]);
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card" style="max-width:360px;text-align:center;">
        <h3 style="margin-top:0">${t('hud_leave_confirm', this.lang)}</h3>
        ${isPenalizedMatch ? `<p style="font-size:12px;color:#fbbf24;margin:6px 0 12px;">⚠ Leaving a public match gives a queue penalty (${nextDur}).</p>` : ''}
        <div class="row-between">
          <button id="q-cancel" class="btn">${t('cancel', this.lang)}</button>
          <button id="q-yes" class="btn btn-pro active">${t('confirm', this.lang)}</button>
        </div>
      </div>
    `;
    document.getElementById('q-cancel').onclick = () => modal.classList.add('hidden');
    document.getElementById('q-yes').onclick = () => {
      modal.classList.add('hidden');
      if (isPenalizedMatch) {
        const p = recordMatchAbandon();
        showTransientToast(`Abandon penalty applied: ${formatPenaltyDuration(p.durationSec)} queue ban.`);
      }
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
    this.fairPlay = this.fairPlay || new FairPlayValidator();
    this.fairPlay.reset();
    this.unsubNet = this.net.onMessage((fromId, msg) => {
      if (!this.running || !msg) return;
      try {
        const netNow = performance.now();
        if (!this.fairPlay.allowPacket(fromId, netNow)) return;
        if (msg.type === 's' || msg.type === 'state') {
          const a = this.actors.find((x) => x.id === fromId);
          if (a) {
            if (typeof msg.x === 'number' && typeof msg.z === 'number') {
              const mv = this.fairPlay.checkMove(fromId, msg.x / 100, msg.z / 100, netNow, this.roundState?.phase === 'buy');
              if (!mv.ok) {
                if (mv.flags >= 5) this.hud?.pushChatMessage('FairPlay', `Suspicious movement from ${a.name}. Use Scoreboard > Report.`, false);
                return;
              }
            }
            applyDeltaStatePacket(a, msg, netNow);
          }
        } else if (msg.type === 'chat' && msg.txt) {
          const fromActor = this.actors.find((x) => x.id === fromId);
          const sender = String(msg.sender || (fromActor ? fromActor.name : 'Player')).slice(0, 16);
          const isQuick = typeof msg.q === 'number';
          const cleanTxt = String(msg.txt).slice(0, 90);
          if (!isQuick && checkChatProfanity(cleanTxt).flagged) {
            this.hud?.pushChatMessage(sender, '[message filtered]', false);
          } else {
            if (isQuick) audio.playQuickChatTone(msg.q);
            this.hud?.pushChatMessage(sender, cleanTxt, isQuick);
          }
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
          // Victim-side validation with FairPlayValidator + bounded lag compensation (~250ms history rewind)
          const shooterId = msg.fromBot || fromId;
          const shooter = this.actors.find((x) => x.id === shooterId);
          const w = WEAPONS[msg.wId];
          if (!shooter || !w || !this.local.alive) return;
          if (isTeamMode(this.config.mode) && shooter.team === this.local.team) return;
          const fp = this.fairPlay.checkHit(shooterId, w, msg.dmg, this.config.oneShot, netNow);
          if (!fp.ok) {
            if (fp.flags >= 4) this.hud?.pushChatMessage('FairPlay', `Blocked invalid hit from ${shooter.name} (${fp.reason}).`, false);
            return;
          }
          const hitNow = netNow;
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
        } else if (msg.type === 'spike' && msg.sp && this.isSpikeMode) {
          this.spike = { ...(this.spike || {}), ...msg.sp };
          if (msg.atk) this.roundState.attackerTeam = msg.atk;
          this.actors.forEach((a) => { a.hasSpike = (this.spike.state === 'carried' && a.id === this.spike.carrierId); });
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
    const dm = isDeathmatchMode(this.config.mode);
    const won = dm
      ? this.actors.every((a) => a.id === this.local.id || this.local.kills >= a.kills)
      : (this.local.team === 'sun' ? this.roundState.sunScore > this.roundState.moonScore : this.roundState.moonScore > this.roundState.sunScore);
    const roundDiff = !dm
      ? Math.abs((this.roundState?.sunScore || 0) - (this.roundState?.moonScore || 0))
      : Math.max(0, this.matchStats.kills - this.matchStats.deaths);
    const isPrivate = Boolean(this.config.online && this.config.isPrivate);
    const modeKey = getModeRankKey(this.config.mode);
    const modeDef = getGameModeDef(this.config.mode);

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

      if (!s.statsByMode) s.statsByMode = {};
      const mKey = GAME_MODES[modeKey] ? modeKey : 'deathmatch';
      const ms = s.statsByMode[mKey] || { matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0, headshots: 0, damage: 0 };
      ms.matches++;
      if (won) ms.wins++;
      ms.kills += this.matchStats.kills;
      ms.deaths += this.matchStats.deaths;
      ms.assists += this.matchStats.assists;
      ms.headshots += this.matchStats.headshots;
      ms.damage += Math.round(this.matchStats.damage);
      s.statsByMode[mKey] = ms;

      // Award AR Points, update daily/weekly missions, and record match history
      const arEarned = 40 + (won ? 60 : 0) + Math.min(90, (this.matchStats.kills || 0) * 3);
      s.arPoints = (s.arPoints || 0) + arEarned;
      getActiveMissionsDef(s);
      s.missions.daily.matches = (s.missions.daily.matches || 0) + 1;
      s.missions.daily.kills = (s.missions.daily.kills || 0) + (this.matchStats.kills || 0);
      if (won) s.missions.daily.wins = (s.missions.daily.wins || 0) + 1;
      s.missions.weekly.matches = (s.missions.weekly.matches || 0) + 1;
      s.missions.weekly.kills = (s.missions.weekly.kills || 0) + (this.matchStats.kills || 0);
      if (won) s.missions.weekly.wins = (s.missions.weekly.wins || 0) + 1;
      if (!Array.isArray(s.matchHistory)) s.matchHistory = [];
      s.matchHistory.unshift({
        ts: Date.now(),
        mode: modeKey,
        mapId: this.config.mapId || 'yard',
        won: Boolean(won),
        kills: this.matchStats.kills || 0,
        deaths: this.matchStats.deaths || 0,
        assists: this.matchStats.assists || 0,
        headshots: this.matchStats.headshots || 0,
        arEarned
      });
      if (s.matchHistory.length > 15) s.matchHistory.length = 15;

      // TASK 32: ONLY Competitive online matches change rank (Unrated, Swiftplay, Custom, Bots NEVER change rank)
      const isCompetitiveMatch = Boolean(this.config.online && this.config.ranked && !isPrivate && modeDef.rankedAllowed);
      if (isCompetitiveMatch) {
        if (!s.ranks[modeKey]) s.ranks[modeKey] = { rating: 50, placementsPlayed: 0, privateDaily: { date: '', count: 0 } };
        rankResult = applyMatchRating(s.ranks[modeKey], {
          won,
          kills: this.matchStats.kills,
          deaths: this.matchStats.deaths,
          headshots: this.matchStats.headshots,
          assists: this.matchStats.assists,
          roundDiff,
          ruleset: this.config.ruleset || s.ruleset || 'normal',
          isPrivate: false
        });
        s.ranks[modeKey] = rankResult.next;
        // Award +1 Champion Point ONLY the FIRST time reaching each new rank
        const rankKey = `${rankResult.afterInfo.tier.id}_${rankResult.afterInfo.division || '1'}`;
        if (!Array.isArray(s.claimedRankCp)) s.claimedRankCp = [];
        if (rankResult.rankedUp && !s.claimedRankCp.includes(rankKey)) {
          s.claimedRankCp.push(rankKey);
          s.championPoints = (s.championPoints || 0) + 1;
          rankResult.cpEarned = 1;
        }
      }
    });
    syncCurrentSaveToAccountList();

    this.cleanup();
    const actorsSummary = this.actors.map((a) => {
      const aid = a.agentId || 'zey';
      return {
        id: a.id,
        name: a.name,
        team: a.team,
        isLocal: Boolean(a.isLocal),
        agent: (typeof AGENTS !== 'undefined' && AGENTS[aid]?.name) ? AGENTS[aid].name : 'Zey',
        kills: a.kills || 0,
        deaths: a.deaths || 0,
        assists: a.assists || 0,
        score: (a.kills || 0) * 200 + (a.assists || 0) * 75 - (a.deaths || 0) * 25
      };
    }).sort((a, b) => b.score - a.score);
    this.onExit({ finished: true, won, stats: this.matchStats, rankResult, actorsSummary });
  }

  cleanup() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    audio.stopAmbience();
    window.removeEventListener('resize', this.onResize);
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    if (this.keyUpHandler) window.removeEventListener('keyup', this.keyUpHandler);
    if (this.mouseDownHandler) window.removeEventListener('mousedown', this.mouseDownHandler);
    if (this.mouseUpHandler) window.removeEventListener('mouseup', this.mouseUpHandler);
    if (this.contextMenuHandler) window.removeEventListener('contextmenu', this.contextMenuHandler);
    if (this.wheelHandler) window.removeEventListener('wheel', this.wheelHandler);
    if (this.gyroHandler) window.removeEventListener('devicemotion', this.gyroHandler);
    if (this.unsubNet) this.unsubNet();
    if (this.unsubLobby) this.unsubLobby();
    if (this.voice) { this.voice.destroy(); this.voice = null; }
    if (this.fx && typeof this.fx.dispose === 'function') { this.fx.dispose(); this.fx = null; }
    if (this.spikeMesh) {
      disposeThreeObject(this.spikeMesh);
      if (this.scene) this.scene.remove(this.spikeMesh);
      this.spikeMesh = null;
    }
    if (this.world && this.world.group) {
      disposeThreeObject(this.world.group);
      if (this.scene) this.scene.remove(this.world.group);
      this.world = null;
    }
    if (this.meshes) {
      this.meshes.forEach((mesh) => {
        disposeThreeObject(mesh);
        if (this.scene) this.scene.remove(mesh);
      });
      this.meshes.clear();
    }
    if (this.fpRig && this.fpRig.root) {
      disposeThreeObject(this.fpRig.root);
      this.fpRig = null;
    }
    HDPackManager.disposeMapTextures(null);
    audio.evictAmbienceBuffers(null);
    this.clearAbilityWorldObjects();
    this.clearSprays();
    if (this.hud) this.hud.destroy();
    if (this.renderer) {
      try { this.renderer.dispose(); } catch (_) {}
      this.renderer = null;
    }
    this.scene = null;
    document.getElementById('screen-game').classList.add('hidden');
  }

  // ===== Task 14: Agent Zey Abilities Runtime =====
  clearAbilityWorldObjects() {
    if (this.activeSmokes) {
      this.activeSmokes.forEach((s) => {
        if (s.mesh) { disposeThreeObject(s.mesh); if (this.scene) this.scene.remove(s.mesh); }
      });
    }
    if (this.activeFlashes) {
      this.activeFlashes.forEach((f) => {
        if (f.mesh) { disposeThreeObject(f.mesh); if (this.scene) this.scene.remove(f.mesh); }
      });
    }
    this.activeSmokes = [];
    this.activeFlashes = [];
    if (this.world) this.world.activeSmokes = this.activeSmokes;
  }

  tryPlaceSpray() {
    const p = this.local;
    const spCfg = this.save?.settings?.spray;
    if (!this.scene || !this.THREE || !this.world || !p || !p.alive) return false;
    if (spCfg && spCfg.enabled === false) return false;
    const now = performance.now();
    if (this._lastSprayAt && now - this._lastSprayAt < 900) return false;
    const eyeH = p.crouched ? 1.15 : 1.56;
    const cp = Math.cos(p.pitch);
    const dx = -Math.sin(p.yaw) * cp;
    const dy = Math.sin(p.pitch);
    const dz = -Math.cos(p.yaw) * cp;
    const hit = raycastWorld(p.x, p.y + eyeH, p.z, dx, dy, dz, this.world, 4.8);
    if (!hit || hit.hitWallDist <= 0 || !hit.hitWallBox || hit.hitBuyBarrier) return false;
    const d = hit.hitWallDist;
    const hx = p.x + dx * d;
    const hy = p.y + eyeH + dy * d;
    const hz = p.z + dz * d;
    const b = hit.hitWallBox;
    const dMinX = Math.abs(hx - b.minX), dMaxX = Math.abs(hx - b.maxX);
    const dMinY = Math.abs(hy - b.minY), dMaxY = Math.abs(hy - b.maxY);
    const dMinZ = Math.abs(hz - b.minZ), dMaxZ = Math.abs(hz - b.maxZ);
    const m = Math.min(dMinX, dMaxX, dMinY, dMaxY, dMinZ, dMaxZ);
    let nx = 0, ny = 0, nz = 1;
    if (m === dMinX) { nx = -1; ny = 0; nz = 0; }
    else if (m === dMaxX) { nx = 1; ny = 0; nz = 0; }
    else if (m === dMinY) { nx = 0; ny = -1; nz = 0; }
    else if (m === dMaxY) { nx = 0; ny = 1; nz = 0; }
    else if (m === dMinZ) { nx = 0; ny = 0; nz = -1; }
    else { nx = 0; ny = 0; nz = 1; }

    this._lastSprayAt = now;
    const sprayId = (spCfg && SPRAYS[spCfg.selectedId]) ? spCfg.selectedId : 'ez';
    const size = Math.max(0.4, Math.min(2.0, Number(spCfg?.size ?? 1.0)));
    const opacity = Math.max(0.05, Math.min(1.0, Number(spCfg?.opacity ?? 0.85)));
    if (!this.sprayPool) this.sprayPool = [];
    if (!this._sprayTexCache) this._sprayTexCache = new Map();
    let tex = this._sprayTexCache.get(sprayId);
    if (!tex) {
      tex = new this.THREE.CanvasTexture(createSprayCanvas(sprayId));
      this._sprayTexCache.set(sprayId, tex);
    }
    const maxSprays = 8;
    let mesh = this.sprayPool.length < maxSprays ? null : this.sprayPool.shift();
    if (!mesh) {
      const geo = new this.THREE.PlaneGeometry(1.1, 1.1);
      const mat = new this.THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      mesh = new this.THREE.Mesh(geo, mat);
      this.scene.add(mesh);
    } else {
      mesh.material.map = tex;
      mesh.material.opacity = opacity;
      mesh.material.needsUpdate = true;
    }
    mesh.position.set(hx + nx * 0.025, hy + ny * 0.025, hz + nz * 0.025);
    mesh.lookAt(hx + nx * 2, hy + ny * 2, hz + nz * 2);
    mesh.scale.setScalar(size);
    mesh.visible = true;
    this.sprayPool.push(mesh);
    audio.playClick(1.45);
    return true;
  }

  clearSprays() {
    if (this.sprayPool) {
      this.sprayPool.forEach((m) => {
        if (m.geometry) m.geometry.dispose();
        if (m.material) m.material.dispose();
        if (this.scene) this.scene.remove(m);
      });
      this.sprayPool = [];
    }
    if (this._sprayTexCache) {
      this._sprayTexCache.forEach((t) => t.dispose?.());
      this._sprayTexCache.clear();
    }
  }

  enterAbilityAim(abId) {
    if (!this.abilitiesEnabled || !this.local) return;
    const p = this.local;
    const ab = ensureActorAbilities(p);
    if (abId === 'ult') {
      if (p.alive) {
        this.hud?.pushPersonalKillFeed('ULT (X): Use after death to revive (10s)');
        return;
      }
      if (ab.ultPts < ZEY_ABILITIES.ult.reqPts) {
        this.hud?.pushPersonalKillFeed(`ULT needs ${ZEY_ABILITIES.ult.reqPts} pts (${ab.ultPts}/8)`);
        return;
      }
      this.aimingAbility = 'ult';
      this.showAbilityPrompt('REVIVE ULT (X) — 10s, 2K or 1K+1A');
      return;
    }
    if (!p.alive) return;
    if (abId === 'smoke' && ab.smoke <= 0) { this.hud?.pushPersonalKillFeed('No Smoke charges (Q)'); return; }
    if (abId === 'flash' && ab.flash <= 0) { this.hud?.pushPersonalKillFeed('No Flash charges (C)'); return; }
    if (abId === 'dash' && !ab.dashReady) { this.hud?.pushPersonalKillFeed(`Dash recharging (${Math.ceil(ab.dashCd)}s)`); return; }

    // Tap same ability button again = immediately confirm/use (Task 37.1)
    if (this.aimingAbility === abId && abId !== 'smoke') {
      this.confirmAbilityAim();
      return;
    }

    this.aimingAbility = abId;
    if (abId === 'smoke') {
      this.openSmokePlacementMap();
    } else if (abId === 'dash') {
      this.showAbilityPrompt('DASH (E) — Tap E/Confirm/Fire to dash.');
    } else if (abId === 'flash') {
      this.showAbilityPrompt('FLASH (C) — Tap C/Confirm/Fire to throw.');
    }
  }

  showAbilityPrompt(txt) {
    const el = document.getElementById('hud-ab-prompt');
    const lb = document.getElementById('hud-ab-prompt-txt');
    if (lb) lb.textContent = txt;
    if (el) el.classList.remove('hidden');
  }

  cancelAbilityAim() {
    this.aimingAbility = null;
    document.getElementById('hud-ab-prompt')?.classList.add('hidden');
    document.getElementById('hud-smoke-overlay')?.classList.add('hidden');
  }

  confirmAbilityAim() {
    const id = this.aimingAbility;
    this.cancelAbilityAim();
    if (!id || !this.abilitiesEnabled || !this.local) return;
    if (id === 'dash') this.executeDash(this.local);
    else if (id === 'flash') this.executeFlash(this.local);
    else if (id === 'ult') this.executeUlt(this.local);
  }

  openSmokePlacementMap() {
    const ov = document.getElementById('hud-smoke-overlay');
    const cv = document.getElementById('hud-smoke-canvas');
    if (!ov || !cv || !this.world || !this.local) return;
    ov.classList.remove('hidden');
    const ctx = cv.getContext('2d');
    const b = this.world.bounds || { minX: -40, maxX: 40, minZ: -35, maxZ: 35 };
    const spanX = Math.max(20, b.maxX - b.minX);
    const spanZ = Math.max(20, b.maxZ - b.minZ);
    const toX = (wx) => ((wx - b.minX) / spanX) * cv.width;
    const toY = (wz) => ((wz - b.minZ) / spanZ) * cv.height;

    ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#334155';
    for (let i = 0; i < this.world.boxes.length; i++) {
      const bx = this.world.boxes[i];
      if (bx.broken || bx.glass) continue;
      ctx.fillRect(toX(bx.minX), toY(bx.minZ), Math.max(2, toX(bx.maxX) - toX(bx.minX)), Math.max(2, toY(bx.maxZ) - toY(bx.minZ)));
    }
    if (this.world.sites) {
      this.world.sites.forEach((st) => {
        ctx.fillStyle = 'rgba(250,204,21,0.35)';
        ctx.beginPath(); ctx.arc(toX(st.x), toY(st.z), 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(st.id, toX(st.x), toY(st.z) + 4);
      });
    }
    // Range ring
    const rx = (ZEY_ABILITIES.smoke.range / spanX) * cv.width;
    ctx.strokeStyle = 'rgba(56,189,248,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(toX(this.local.x), toY(this.local.z), rx, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(toX(this.local.x), toY(this.local.z), 5, 0, Math.PI * 2); ctx.fill();

    cv.onclick = (e) => {
      const rect = cv.getBoundingClientRect();
      const ux = (e.clientX - rect.left) / rect.width;
      const uy = (e.clientY - rect.top) / rect.height;
      let tx = b.minX + ux * spanX;
      let tz = b.minZ + uy * spanZ;
      const dx = tx - this.local.x, dz = tz - this.local.z;
      const d = Math.hypot(dx, dz);
      if (d > ZEY_ABILITIES.smoke.range) {
        tx = this.local.x + (dx / d) * ZEY_ABILITIES.smoke.range;
        tz = this.local.z + (dz / d) * ZEY_ABILITIES.smoke.range;
      }
      this.cancelAbilityAim();
      this.executeSmoke(this.local, tx, tz);
    };
  }

  executeSmoke(actor, tx, tz) {
    const ab = ensureActorAbilities(actor);
    if (ab.smoke <= 0 || !this.THREE || !this.scene) return;
    ab.smoke--;
    audio.playSmokeDeploy();
    const s = { x: tx, y: 1.8, z: tz, radius: ZEY_ABILITIES.smoke.radius, delay: ZEY_ABILITIES.smoke.delay, life: ZEY_ABILITIES.smoke.duration, active: false, mesh: null };
    this.activeSmokes.push(s);
  }

  executeDash(actor) {
    const ab = ensureActorAbilities(actor);
    if (!ab.dashReady) return;
    ab.dashReady = false;
    ab.dashCd = ZEY_ABILITIES.dash.cooldown;
    ab.dashT = ZEY_ABILITIES.dash.duration;
    let ix = actor.isLocal ? (this.hud?.input?.moveX || 0) : 0;
    let iy = actor.isLocal ? (this.hud?.input?.moveY || 0) : -1;
    if (actor.isLocal && this.keysHeld && this.keysHeld.size > 0) {
      let kx = 0, ky = 0;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) kx += 1;
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) kx -= 1;
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) ky -= 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) ky += 1;
      if (kx !== 0 || ky !== 0) { const L = Math.hypot(kx, ky); ix = kx / L; iy = ky / L; }
    }
    if (Math.hypot(ix, iy) < 0.15) { ix = 0; iy = -1; }
    const sinY = Math.sin(actor.yaw), cosY = Math.cos(actor.yaw);
    const dx = cosY * ix - (-sinY) * iy;
    const dz = (-sinY) * ix - (-cosY) * iy;
    const len = Math.hypot(dx, dz) || 1;
    ab.dashVx = (dx / len) * ZEY_ABILITIES.dash.speed;
    ab.dashVz = (dz / len) * ZEY_ABILITIES.dash.speed;
    audio.playDashWhoosh();
  }

  executeFlash(actor) {
    const ab = ensureActorAbilities(actor);
    if (ab.flash <= 0 || !this.THREE || !this.scene) return;
    ab.flash--;
    const dirX = -Math.sin(actor.yaw) * Math.cos(actor.pitch || 0);
    const dirY = Math.sin(actor.pitch || 0) + 0.12;
    const dirZ = -Math.cos(actor.yaw) * Math.cos(actor.pitch || 0);
    const L = Math.hypot(dirX, dirY, dirZ) || 1;
    const mesh = new this.THREE.Mesh(
      new this.THREE.OctahedronGeometry(0.14, 0),
      new this.THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    mesh.position.set(actor.x + (dirX / L) * 0.6, actor.y + 1.4, actor.z + (dirZ / L) * 0.6);
    this.scene.add(mesh);
    this.activeFlashes.push({
      x: mesh.position.x, y: mesh.position.y, z: mesh.position.z,
      vx: (dirX / L) * ZEY_ABILITIES.flash.speed, vy: (dirY / L) * ZEY_ABILITIES.flash.speed * 0.6, vz: (dirZ / L) * ZEY_ABILITIES.flash.speed,
      fuse: ZEY_ABILITIES.flash.fuse, bounced: false, mesh, ownerId: actor.id
    });
    audio.playFlashBounce();
  }

  executeUlt(actor) {
    const ab = ensureActorAbilities(actor);
    if (actor.alive || ab.ultPts < ZEY_ABILITIES.ult.reqPts) return;
    ab.ultPts = 0;
    ab.ultActive = true;
    ab.ultTimer = ZEY_ABILITIES.ult.reviveDuration;
    ab.ultKills = 0;
    ab.ultAssists = 0;
    actor.alive = true;
    actor.hp = actor.maxHp || 100;
    actor.deathAnimT = 0;
    if (actor.isLocal) {
      this.spectateId = null;
      this.syncWeaponVisual();
      this.hud?.showKillBanner(['REVIVED — 10s']);
    }
    audio.playUltRevive();
  }

  detonateFlash(fl) {
    if (fl.mesh) { disposeThreeObject(fl.mesh); if (this.scene) this.scene.remove(fl.mesh); fl.mesh = null; }
    this.fx?.spawnImpact(fl.x, fl.y, fl.z, '#fef08a', 10);
    let localBlinded = false;
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (!a.alive) continue;
      const dx = fl.x - a.x, dy = fl.y - (a.y + 1.5), dz = fl.z - a.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > ZEY_ABILITIES.flash.range) continue;
      const fwdX = -Math.sin(a.yaw), fwdZ = -Math.cos(a.yaw);
      const dot = (dx * fwdX + dz * fwdZ) / (Math.hypot(dx, dz) || 1);
      if (dot < 0.2 && dist > 3.5) continue;
      if (!hasLineOfSight(a.x, a.y + 1.5, a.z, fl.x, fl.y, fl.z, { boxes: this.world.boxes })) continue;
      ensureActorAbilities(a).blindT = ZEY_ABILITIES.flash.blindDuration;
      if (a.isLocal) localBlinded = true;
    }
    audio.playFlashPop(localBlinded);
  }

  updateBotAbilityUse(bot, dt) {
    const ab = ensureActorAbilities(bot);
    bot._abCd = (bot._abCd || 3) - dt;
    if (bot._abCd > 0) return;
    if (bot.hp < 45 && ab.dashReady) {
      this.executeDash(bot); bot._abCd = 5; return;
    }
    if (bot.ai?.targetId && ab.flash > 0 && Math.random() < 0.14) {
      this.executeFlash(bot); bot._abCd = 7; return;
    }
    if (this.isSpikeMode && bot.hasSpike && ab.smoke > 0 && Math.random() < 0.09) {
      this.executeSmoke(bot, bot.x + (Math.random() - 0.5) * 6, bot.z + (Math.random() - 0.5) * 6);
      bot._abCd = 9;
    }
  }

  updateAbilities(dt) {
    if (!this.abilitiesEnabled) return;
    // Per-actor timers
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      const ab = ensureActorAbilities(a);
      if (!ab.dashReady) {
        ab.dashCd -= dt;
        if (ab.dashCd <= 0) { ab.dashCd = 0; ab.dashReady = true; }
      }
      if (ab.dashT > 0) ab.dashT = Math.max(0, ab.dashT - dt);
      if (ab.blindT > 0) ab.blindT = Math.max(0, ab.blindT - dt);
      if (ab.ultActive && a.alive) {
        ab.ultTimer -= dt;
        if (ab.ultTimer <= 0) {
          ab.ultActive = false; ab.ultTimer = 0;
          if (ab.ultKills < 2 && !(ab.ultKills >= 1 && ab.ultAssists >= 1)) {
            a.alive = false; a.hp = 0; a.deathAnimT = 1.4;
            if (a.isLocal) this.hud?.showKillBanner(['REVIVE EXPIRED']);
          }
        }
      }
    }

    // Active smokes
    const gfx = this.perf ? this.perf.getEffectiveGfx() : GRAPHICS_PRESETS.medium;
    const smokePuffs = gfx.particles === 'minimal' ? 4 : gfx.particles === 'low' ? 6 : 10;
    for (let i = this.activeSmokes.length - 1; i >= 0; i--) {
      const s = this.activeSmokes[i];
      if (!s.active) {
        s.delay -= dt;
        if (s.delay <= 0) {
          s.active = true;
          const grp = new this.THREE.Group();
          const mat = new this.THREE.MeshBasicMaterial({ color: '#334155', transparent: true, opacity: 0.88, depthWrite: true });
          for (let p = 0; p < smokePuffs; p++) {
            const ang = (p / smokePuffs) * Math.PI * 2;
            const r = p === 0 ? 0 : s.radius * 0.42;
            const puff = new this.THREE.Mesh(new this.THREE.SphereGeometry(p === 0 ? s.radius * 0.72 : s.radius * 0.56, 8, 6), mat);
            puff.position.set(Math.cos(ang) * r, (p % 3) * 0.65, Math.sin(ang) * r);
            grp.add(puff);
          }
          grp.position.set(s.x, 1.55, s.z);
          this.scene.add(grp);
          s.mesh = grp;
        }
      } else {
        s.life -= dt;
        if (s.life <= 0) {
          if (s.mesh) { disposeThreeObject(s.mesh); this.scene.remove(s.mesh); }
          this.activeSmokes.splice(i, 1);
        }
      }
    }

    // Active bouncing flashes
    for (let i = this.activeFlashes.length - 1; i >= 0; i--) {
      const f = this.activeFlashes[i];
      f.fuse -= dt;
      f.vy -= 12 * dt;
      const nx = f.x + f.vx * dt;
      const ny = Math.max(0.2, f.y + f.vy * dt);
      const nz = f.z + f.vz * dt;
      let hitWall = false;
      for (let j = 0; j < this.world.boxes.length; j++) {
        const b = this.world.boxes[j];
        if (b.broken || b.glass) continue;
        if (nx > b.minX - 0.15 && nx < b.maxX + 0.15 && ny > b.minY && ny < b.maxY && nz > b.minZ - 0.15 && nz < b.maxZ + 0.15) {
          hitWall = true; break;
        }
      }
      if (hitWall || f.fuse <= 0 || ny <= 0.22) {
        if (hitWall && !f.bounced) {
          f.bounced = true;
          f.vx *= -0.5; f.vz *= -0.5;
          audio.playFlashBounce();
          f.fuse = Math.min(f.fuse, 0.08);
        } else {
          this.detonateFlash(f);
          this.activeFlashes.splice(i, 1);
          continue;
        }
      } else {
        f.x = nx; f.y = ny; f.z = nz;
        if (f.mesh) f.mesh.position.set(nx, ny, nz);
      }
    }

    // Sync local HUD ability bar + flash whiteout + ult banner
    if (this.local) {
      const lab = ensureActorAbilities(this.local);
      const setAb = (id, meta, cls) => {
        const btn = document.getElementById(`ab-btn-${id}`);
        const mt = document.getElementById(`ab-meta-${id}`);
        if (mt && mt.textContent !== meta) mt.textContent = meta;
        if (btn) {
          btn.classList.toggle('is-aiming', this.aimingAbility === id);
          btn.classList.toggle('is-ready', Boolean(cls.ready));
          btn.classList.toggle('is-empty', Boolean(cls.empty));
          btn.classList.toggle('is-ult-ready', Boolean(cls.ultReady));
        }
      };
      setAb('smoke', String(lab.smoke), { ready: lab.smoke > 0, empty: lab.smoke <= 0 });
      setAb('dash', lab.dashReady ? 'RDY' : `${Math.ceil(lab.dashCd)}s`, { ready: lab.dashReady, empty: !lab.dashReady });
      setAb('flash', String(lab.flash), { ready: lab.flash > 0, empty: lab.flash <= 0 });
      setAb('ult', `${lab.ultPts}/${ZEY_ABILITIES.ult.reqPts}`, { ultReady: !this.local.alive && lab.ultPts >= ZEY_ABILITIES.ult.reqPts, empty: lab.ultPts < ZEY_ABILITIES.ult.reqPts });

      const flOv = document.getElementById('hud-flash-overlay');
      if (flOv) flOv.style.opacity = lab.blindT > 0 ? String(Math.min(1, lab.blindT / 0.85)) : '0';

      const ultBn = document.getElementById('hud-ult-banner');
      if (ultBn) {
        ultBn.classList.toggle('hidden', !lab.ultActive);
        if (lab.ultActive) ultBn.textContent = `REVIVE ${lab.ultTimer.toFixed(1)}s | K:${lab.ultKills} A:${lab.ultAssists} (NEED 2K OR 1K+1A)`;
      }
    }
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

// ===== Smart Disk Cache Manager (Task 21) =====
// Downloads assets to Cache Storage (DISK only, never held in RAM) with speed/ETA,
// Pause/Resume, Download later, versioned manifest diffing, and partial-download repair.
const SMART_CACHE_META_KEY = 'as_cache_meta_v1';

const SmartCacheManager = {
  state: 'idle', // idle | checking | downloading | paused | ready | update | offline
  progress: 0,
  downloadedBytes: 0,
  remainingBytes: 0,
  speedBps: 0,
  etaSec: 0,
  paused: false,
  backgroundMode: false,
  running: false,
  listeners: new Set(),
  _abortCtrl: null,
  _currentManifest: null,

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  },

  emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => {
      try { fn(snap); } catch (_) {}
    });
  },

  getSnapshot() {
    return {
      state: this.state,
      progress: this.progress,
      downloadedBytes: this.downloadedBytes,
      remainingBytes: this.remainingBytes,
      speedBps: this.speedBps,
      etaSec: this.etaSec,
      paused: this.paused,
      backgroundMode: this.backgroundMode
    };
  },

  readMeta() {
    try {
      const raw = localStorage.getItem(SMART_CACHE_META_KEY);
      return raw ? JSON.parse(raw) : { version: '', files: {} };
    } catch (_) {
      return { version: '', files: {} };
    }
  },

  writeMeta(meta) {
    try { localStorage.setItem(SMART_CACHE_META_KEY, JSON.stringify(meta)); } catch (_) {}
  },

  getLabel(lang = 'en') {
    const isAr = lang === 'ar';
    if (this.state === 'ready') return isAr ? 'جاهز بدون إنترنت' : 'Ready offline';
    if (this.state === 'update') return isAr ? 'تحديث متاح' : 'Update available';
    if (this.state === 'downloading') return isAr ? `جاري التحميل ${this.progress}%` : `Downloading ${this.progress}%`;
    if (this.state === 'paused') return isAr ? `متوقف (${this.progress}%)` : `Paused (${this.progress}%)`;
    if (this.state === 'offline') return isAr ? 'وضع أوفلاين' : 'Offline';
    return isAr ? 'جاري الفحص...' : 'Checking cache...';
  },

  formatStats() {
    const remMB = (this.remainingBytes / (1024 * 1024)).toFixed(1);
    const spdMB = this.speedBps > 0 ? (this.speedBps / (1024 * 1024)).toFixed(2) : '0.00';
    const eta = this.etaSec > 0 && Number.isFinite(this.etaSec)
      ? (this.etaSec >= 60 ? `${Math.floor(this.etaSec / 60)}m ${Math.round(this.etaSec % 60)}s` : `${Math.round(this.etaSec)}s`)
      : '—';
    return `${remMB} MB left · ${spdMB} MB/s · ETA ${eta}`;
  },

  pause() {
    this.paused = true;
    this.state = 'paused';
    if (this._abortCtrl) {
      try { this._abortCtrl.abort(); } catch (_) {}
      this._abortCtrl = null;
    }
    this.emit();
  },

  resume() {
    this.paused = false;
    if (!this.running) this.startCaching({ background: this.backgroundMode });
    else this.emit();
  },

  async checkStatus() {
    if (!('caches' in window)) {
      this.state = 'offline';
      this.emit();
      return { missing: [], totalBytes: 0, manifest: null };
    }
    this.state = 'checking';
    this.emit();
    const manifest = await HDPackManager.loadManifest();
    this._currentManifest = manifest;
    const files = HDPackManager.getAllPackFiles(manifest);
    if (!files.length) {
      this.state = navigator.onLine ? 'ready' : 'offline';
      this.progress = 100;
      this.emit();
      return { missing: [], totalBytes: 0, manifest };
    }
    const cache = await caches.open(HD_CACHE_NAME);
    const meta = this.readMeta();
    const verChanged = Boolean(manifest.version && meta.version && meta.version !== manifest.version);
    const missing = [];
    let cachedBytes = 0;
    let totalBytes = 0;
    for (let i = 0; i < files.length; i++) {
      const url = files[i];
      const expected = (manifest.sizes && Number(manifest.sizes[url])) || 0;
      totalBytes += expected;
      const res = await cache.match(url);
      let ok = Boolean(res);
      if (ok && expected > 0) {
        const cl = Number(res.headers.get('content-length') || 0);
        if (cl > 0 && cl !== expected) ok = false; // partial download detected -> repair
        if (verChanged && meta.files[url] !== expected) ok = false;
      }
      if (ok) cachedBytes += expected;
      else missing.push({ url, expected });
    }
    this.downloadedBytes = cachedBytes;
    this.remainingBytes = Math.max(0, totalBytes - cachedBytes);
    this.progress = totalBytes > 0 ? Math.min(100, Math.round((cachedBytes / totalBytes) * 100)) : 100;
    if (missing.length === 0) {
      this.state = 'ready';
      this.writeMeta({ version: manifest.version || window.APP_VERSION || '1.11.0', files: manifest.sizes || {} });
    } else if (!navigator.onLine) {
      this.state = 'offline';
    } else if (verChanged) {
      this.state = 'update';
    }
    this.emit();
    return { missing, totalBytes, manifest };
  },

  async startCaching(opts = {}) {
    if (this.running) return;
    if (this.paused) {
      this.state = 'paused';
      this.emit();
      return;
    }
    if (!('caches' in window) || !navigator.onLine) {
      this.state = 'offline';
      this.emit();
      return;
    }
    this.backgroundMode = Boolean(opts.background);
    this.running = true;
    try {
      const info = await this.checkStatus();
      const missing = info.missing || [];
      if (!missing.length) {
        this.running = false;
        return;
      }
      this.state = 'downloading';
      this.emit();
      const cache = await caches.open(HD_CACHE_NAME);
      const meta = this.readMeta();
      const nextFiles = { ...(meta.files || {}) };
      const startedAt = performance.now();
      let sessionBytes = 0;

      for (let i = 0; i < missing.length; i++) {
        if (this.paused || !navigator.onLine) break;
        const item = missing[i];
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        this._abortCtrl = ctrl;
        try {
          const res = await fetch(item.url, ctrl ? { signal: ctrl.signal } : undefined);
          if (!res.ok) continue;
          const buf = await res.clone().arrayBuffer();
          // Verify completeness before committing to cache (repair partial downloads on next run)
          if (item.expected > 0 && buf.byteLength < Math.floor(item.expected * 0.95)) continue;
          await cache.put(item.url, res);
          const got = buf.byteLength || item.expected || 0;
          sessionBytes += got;
          this.downloadedBytes += got;
          this.remainingBytes = Math.max(0, this.remainingBytes - (item.expected || got));
          nextFiles[item.url] = item.expected || got;
          const elapsedSec = Math.max(0.2, (performance.now() - startedAt) / 1000);
          this.speedBps = sessionBytes / elapsedSec;
          this.etaSec = this.speedBps > 0 ? this.remainingBytes / this.speedBps : 0;
          const total = this.downloadedBytes + this.remainingBytes;
          this.progress = total > 0 ? Math.min(100, Math.round((this.downloadedBytes / total) * 100)) : 100;
          this.emit();
          // On slow networks yield gently between files so UI stays responsive
          if (this.backgroundMode || this.speedBps < 800 * 1024) {
            await delay(120);
          }
        } catch (err) {
          if (this.paused || (err && err.name === 'AbortError')) break;
        } finally {
          this._abortCtrl = null;
        }
      }

      if (this.remainingBytes <= 0 && !this.paused) {
        this.state = 'ready';
        this.progress = 100;
        this.writeMeta({ version: info.manifest?.version || window.APP_VERSION || '1.11.0', files: info.manifest?.sizes || nextFiles });
      } else if (this.paused) {
        this.state = 'paused';
      } else if (!navigator.onLine) {
        this.state = 'offline';
      } else {
        this.writeMeta({ version: meta.version || '', files: nextFiles });
        this.state = 'update';
      }
      this.emit();
    } finally {
      this.running = false;
    }
  }
};

async function runLoadingScreen(lang, onComplete) {
  const screen = document.getElementById('screen-loading');
  const fill = document.getElementById('loading-bar-fill');
  const barWrap = fill?.parentElement;
  const statusEl = document.getElementById('loading-status');
  const pctEl = document.getElementById('loading-percent');
  const tipEl = document.getElementById('loading-tip-rotating');
  const cacheBox = document.getElementById('loading-cache-controls');
  const cacheStateEl = document.getElementById('loading-cache-state');
  const cacheStatsEl = document.getElementById('loading-cache-stats');
  const pauseBtn = document.getElementById('btn-cache-pause');
  const laterBtn = document.getElementById('btn-cache-later');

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
  await delay(140);

  setProgress(45, 'load_audio');
  const audioOk = await audio.runSelfTest();
  await delay(140);

  setProgress(75, 'load_assets');
  let threeReady = false;
  try {
    await import('./vendor/three.module.min.js');
    threeReady = true;
  } catch (_) {
    threeReady = false;
  }
  await delay(140);

  // Check disk cache status; never block the game from starting on slow/offline networks
  const unsub = SmartCacheManager.subscribe((snap) => {
    if (cacheStateEl) cacheStateEl.textContent = SmartCacheManager.getLabel(lang);
    if (cacheStatsEl) cacheStatsEl.textContent = snap.state === 'downloading' ? SmartCacheManager.formatStats() : '';
    if (pauseBtn) pauseBtn.textContent = snap.paused ? (lang === 'ar' ? 'استئناف' : 'Resume') : (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause');
  });

  if (pauseBtn) pauseBtn.onclick = () => {
    if (SmartCacheManager.paused) SmartCacheManager.resume();
    else SmartCacheManager.pause();
  };

  let completed = false;
  const finishNow = (continueInBg = true) => {
    if (completed) return;
    completed = true;
    unsub();
    clearInterval(tipTimer);
    setProgress(100, 'load_ready');
    screen.classList.add('hidden');
    if (continueInBg && navigator.onLine && SmartCacheManager.state !== 'ready' && !SmartCacheManager.paused) {
      SmartCacheManager.backgroundMode = true;
      SmartCacheManager.startCaching({ background: true });
    }
    onComplete({ storageOk, audioOk, threeReady });
  };

  if (laterBtn) laterBtn.onclick = () => finishNow(true);

  const info = await SmartCacheManager.checkStatus();
  if (info.missing && info.missing.length > 0 && navigator.onLine && cacheBox) {
    cacheBox.classList.remove('hidden');
    setProgress(90, 'load_assets');
    // Start disk caching gently; auto-enter menu shortly so player is never blocked
    SmartCacheManager.startCaching({ background: true });
    await delay(1600);
  }
  finishNow(true);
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
      // Never show the intro tutorial again after it has been displayed once (even if the app is closed mid-way)
      if (!loadSave().firstRunDone) updateSave((sv) => { sv.firstRunDone = true; }, { skipSync: true });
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
    this.introPlaying = false;
    this.introT = 0;
    this.introSmoke = null;
    this.introFlash = null;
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

    if (this.mode === 'zey_intro') this.replayIntro();

    const frameMs = 1000 / (this.save.settings.fpsTarget || 30);
    const tick = (now) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);
      if (now - this.lastFrame < frameMs) return;
      const dt = Math.min(0.08, (now - (this.lastFrame || now)) / 1000);
      this.lastFrame = now;
      if (this.group && this.mode === 'weapon') {
        this.group.rotation.y += 0.016;
      } else if (this.group) {
        if (this.introPlaying) {
          this.introT += dt;
          const t = this.introT;
          const u = this.group.userData || {};
          // 0..0.7s: tap left wrist ability bar | 0.7..1.4s: gray smoke drop | 1.4..2.0s: flash burst | 2.0..2.8s: pull weapon
          if (u.armL) u.armL.rotation.x = t < 0.7 ? -0.95 : -0.38;
          if (u.armR) u.armR.rotation.x = t < 0.7 ? -1.15 : t < 2.0 ? -0.95 : -0.72;
          if (u.gun) u.gun.visible = t >= 1.9;
          if (this.introSmoke) {
            const showS = t >= 0.65 && t <= 2.3;
            this.introSmoke.visible = showS;
            if (showS) {
              const p = Math.min(1, (t - 0.65) / 0.6);
              this.introSmoke.scale.setScalar(0.4 + p * 1.9);
              this.introSmoke.material.opacity = t > 1.7 ? Math.max(0, 1 - (t - 1.7) / 0.6) * 0.58 : 0.58;
            }
          }
          if (this.introFlash) {
            const showF = t >= 1.38 && t <= 1.72;
            this.introFlash.visible = showF;
            if (showF) {
              const fp = (t - 1.38) / 0.34;
              this.introFlash.scale.setScalar(0.3 + fp * 2.2);
              this.introFlash.material.opacity = Math.max(0, (1 - fp) * 0.9);
            }
          }
          this.group.rotation.y = Math.sin(t * 1.1) * 0.28;
          this.camera.position.set(Math.sin(t * 0.7) * 0.35, 1.12, 2.9 - Math.min(0.4, t * 0.16));
          this.camera.lookAt(0, 1.0, 0);
          if (t >= 2.8) {
            this.introPlaying = false;
            if (u.gun) u.gun.visible = true;
            if (this.introSmoke) this.introSmoke.visible = false;
            if (this.introFlash) this.introFlash.visible = false;
          }
        } else {
          this.group.rotation.y += 0.011;
          animateCharacterModel(this.group, { moving: false, crouched: false, shooting: false, dead: false }, 0, dt);
        }
      }
      renderer.render(scene, camera);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  replayIntro() {
    if (!this.THREE || !this.scene) return;
    this.introPlaying = true;
    this.introT = 0;
    if (!this.introSmoke) {
      this.introSmoke = new this.THREE.Mesh(
        new this.THREE.SphereGeometry(0.48, 10, 8),
        new this.THREE.MeshBasicMaterial({ color: '#475569', transparent: true, opacity: 0.55, depthWrite: false })
      );
      this.introSmoke.position.set(-0.35, 0.52, 0.55);
      this.introSmoke.visible = false;
      this.scene.add(this.introSmoke);
    }
    if (!this.introFlash) {
      this.introFlash = new this.THREE.Mesh(
        new this.THREE.SphereGeometry(0.28, 10, 8),
        new this.THREE.MeshBasicMaterial({ color: '#fef9c3', transparent: true, opacity: 0.9, depthWrite: false })
      );
      this.introFlash.position.set(0.35, 1.25, 0.65);
      this.introFlash.visible = false;
      this.scene.add(this.introFlash);
    }
    try { audio.playZeyIntroSting(); } catch (_) {}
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
    if (this.introSmoke) {
      this.introSmoke.geometry?.dispose?.();
      this.introSmoke.material?.dispose?.();
      this.introSmoke = null;
    }
    if (this.introFlash) {
      this.introFlash.geometry?.dispose?.();
      this.introFlash.material?.dispose?.();
      this.introFlash = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}

// ===== src/ui/characterScreen.js =====
// Task 13: Agent Zey Showcase (replaces legacy skin/character customization).
// Shows WebP headshot & full-body portraits, role/bio, Q/E/C/X ability overview, live 3D Zey intro preview, and Replay Intro.

function showCharacterScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  let preview = null;

  const headshotSun = getZeyPortraitDataUrl('headshot', '#f59e0b');
  const headshotMoon = getZeyPortraitDataUrl('headshot', '#38bdf8');
  const fullBody = getZeyPortraitDataUrl('full', '#f59e0b');

  const abilities = [
    { key: 'Q', name: lang === 'ar' ? 'دخان' : 'SMOKE', desc: lang === 'ar' ? 'سحابة رمادية داكنة تحجب الرؤية على الخريطة لمدة 15 ثانية.' : 'Place a dark gray cloud from the map that blocks sight and bot LOS (~15s).' },
    { key: 'E', name: lang === 'ar' ? 'اندفاع' : 'DASH', desc: lang === 'ar' ? 'اندفاع سريع في اتجاه الحركة مع إطلاق النار دون تأخير.' : 'Fast directional dash with zero equip delay — fire mid-dash.' },
    { key: 'C', name: lang === 'ar' ? 'وميض' : 'FLASH', desc: lang === 'ar' ? 'يرتد عن الجدران ويعمي الرؤية 3 ثوانٍ دون تأخير.' : 'Bounces off walls and blinds anyone looking for 3s (zero delay).' },
    { key: 'X', name: lang === 'ar' ? 'العودة' : 'ULTIMATE', desc: lang === 'ar' ? '8 نقاط: العودة للحياة 10 ثوانٍ بعد الموت (قتلتان أو قتلة ومساعدة).' : '8 pts: Revive after death for 10s — get 2 kills or 1K+1A to stay alive.' }
  ];

  screen.classList.remove('hidden');
  screen.innerHTML = `
    <header class="sub-topbar">
      <div style="display:flex;align-items:center;gap:10px;">
        <button id="ch-back" class="btn">${t('back', lang)}</button>
        <h2 style="margin:0">AGENT ${AGENT_ZEY.name}</h2>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button id="ch-replay-intro" class="btn btn-primary">${lang === 'ar' ? 'إعادة العرض' : 'REPLAY INTRO'}</button>
      </div>
    </header>
    <div class="sub-body">
      <div class="sub-scroll">
        <div style="display:flex;gap:14px;align-items:center;padding:12px;border-radius:14px;background:rgba(15,23,42,0.72);border:1px solid rgba(56,189,248,0.28);margin-bottom:12px;">
          <img src="${headshotMoon}" alt="Zey Headshot Blue" style="width:76px;height:76px;border-radius:12px;object-fit:cover;border:2px solid #38bdf8;" />
          <img src="${headshotSun}" alt="Zey Headshot Amber" style="width:76px;height:76px;border-radius:12px;object-fit:cover;border:2px solid #f59e0b;" />
          <div style="flex:1;min-width:0;">
            <div style="font-size:11px;letter-spacing:0.12em;color:#38bdf8;font-weight:700;">${AGENT_ZEY.role}</div>
            <div style="font-size:22px;font-weight:900;color:#f8fafc;line-height:1.1;">${AGENT_ZEY.name}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">${AGENT_ZEY.bio}</div>
          </div>
        </div>

        <div style="display:flex;gap:12px;align-items:stretch;flex-wrap:wrap;margin-bottom:12px;">
          <div style="width:128px;flex:0 0 128px;border-radius:12px;overflow:hidden;border:1px solid rgba(245,158,11,0.35);background:#0b1220;">
            <img src="${fullBody}" alt="Zey Full Body" style="width:100%;height:192px;object-fit:cover;display:block;" />
          </div>
          <div style="flex:1;min-width:200px;display:grid;gap:8px;align-content:start;">
            <div style="font-size:12px;font-weight:700;color:#facc15;letter-spacing:0.08em;">${lang === 'ar' ? 'القدرات (في الأنماط التكتيكية)' : 'TACTICAL KIT (ARENA STRIKE & ARENA)'}</div>
            ${abilities.map((ab) => `
              <div style="display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(148,163,184,0.22);">
                <div style="width:30px;height:30px;flex:0 0 30px;border-radius:8px;background:#0f172a;border:1px solid #38bdf8;color:#38bdf8;font-weight:900;display:flex;align-items:center;justify-content:center;">${ab.key}</div>
                <div>
                  <div style="font-size:12px;font-weight:800;color:#f8fafc;">${ab.name}</div>
                  <div style="font-size:11px;color:#cbd5e1;line-height:1.25;">${ab.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="font-size:12px;color:#94a3b8;padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.18);">
          ${lang === 'ar'
            ? 'العميل زِي هو الشخصية الموحدة في جميع الأنماط — ذراع يسرى بشرية وذراع يمنى آلية بتفاصيل مضيئة وألوان مميزة لكل فريق.'
            : 'Agent Zey is the unified operative across every mode — normal left arm, mechanical robotic right arm with glowing conduits, and distinct team accent colors.'}
        </div>
      </div>
      <div class="sub-preview"><div id="ch-preview-host" style="width:100%;height:100%"></div></div>
    </div>
  `;

  preview = new MenuPreview(document.getElementById('ch-preview-host'), save, 'zey_intro');
  preview.start();

  document.getElementById('ch-replay-intro').onclick = () => {
    audio.playClick(1.1);
    if (preview) preview.replayIntro();
  };

  document.getElementById('ch-back').onclick = () => {
    audio.playClick(0.95);
    if (preview) preview.stop();
    screen.classList.add('hidden');
    onBack();
  };
}


// ===== src/ui/weaponsScreen.js =====
// Weapons Armory screen: weapon selector, 3D rotating preview, Skin/Accessory/Settings tabs, and Inspect spin.

// ===== TASKS 28, 29, 30, 31, 32: Skins (Goya), Agents, Queues, Stats Modal, Map Pool, Missions =====
const WEAPON_SKINS = {
  goya_arenful: {
    id: 'goya_arenful',
    weaponId: 'arenful',
    name: 'Goya',
    priceCp: 150,
    rarity: 'EXCLUSIVE',
    finisher: 'crimson_bloom',
    fireSound: 'goya_thorn',
    killSound: 'goya_chime',
    desc: 'Grey-blue twisting thorn rifle with glowing red magazine & crimson leaves. Arenful only.'
  }
};

function renderGoyaPreviewSvg() {
  return `<svg viewBox="0 0 280 96" width="260" height="90" aria-label="Goya Arenful Skin">
    <defs>
      <linearGradient id="goyaBody" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="50%" stop-color="#475569"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="goyaMag" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ef4444"/>
        <stop offset="100%" stop-color="#7f1d1d"/>
      </linearGradient>
    </defs>
    <rect x="28" y="34" width="192" height="22" rx="5" fill="url(#goyaBody)" stroke="#94a3b8" stroke-width="1.5"/>
    <path d="M220 40 H266 V48 H220 Z" fill="#1e293b" stroke="#64748b"/>
    <path d="M28 38 L10 44 L10 62 L44 56 Z" fill="#334155" stroke="#64748b"/>
    <path d="M118 55 L134 86 L154 84 L138 55 Z" fill="url(#goyaMag)" stroke="#fca5a5" stroke-width="1.2"/>
    <path d="M40 36 Q78 24 114 44 T192 36 T245 43" fill="none" stroke="#64748b" stroke-width="3"/>
    <path d="M52 54 Q96 64 136 46 T214 52" fill="none" stroke="#94a3b8" stroke-width="2"/>
    <ellipse cx="78" cy="30" rx="8" ry="3.5" transform="rotate(-22 78 30)" fill="#ef4444"/>
    <ellipse cx="152" cy="32" rx="9" ry="3.8" transform="rotate(18 152 32)" fill="#dc2626"/>
    <ellipse cx="198" cy="56" rx="7" ry="3.2" transform="rotate(-15 198 56)" fill="#f87171"/>
    <ellipse cx="138" cy="70" rx="12" ry="6" fill="#ef4444" opacity="0.28"/>
  </svg>`;
}

const AGENTS = {
  zey: {
    id: 'zey', name: 'Zey', role: 'Duelist', priceAr: 0, color: '#38bdf8',
    bio: 'Fast cybernetic infiltrator built for explosive entry & rapid flashes.',
    abilities: [
      { key: 'Q', name: 'Kinetic Flash', cost: 250, desc: 'Quick bounce flashbang with short pop delay.' },
      { key: 'E', name: 'Impulse Dash', cost: 0, desc: 'Instant directional dash; resets on 2 kills.' },
      { key: 'C', name: 'Circuit Smoke', cost: 150, desc: 'Compact tech smoke screen blocking sightlines.' },
      { key: 'X', name: 'Blade Surge', cost: 0, desc: 'Ultimate: high-speed precision volley.' }
    ]
  },
  pyra: {
    id: 'pyra', name: 'Pyra', role: 'Duelist', priceAr: 8000, color: '#fb923c',
    bio: 'Solar breacher who curves radiant flares and burns tight corners.',
    abilities: [
      { key: 'Q', name: 'Solar Curve', cost: 250, desc: 'Curving flare flash (longer windup & blind than Zey).' },
      { key: 'E', name: 'Ember Trail', cost: 150, desc: 'Molten fire patch that damages enemies & heals Pyra.' },
      { key: 'C', name: 'Flame Curtain', cost: 200, desc: 'Tall fire wall obscuring enemy angles.' },
      { key: 'X', name: 'Phoenix Run', cost: 0, desc: 'Ultimate: second-chance marker respawn.' }
    ]
  },
  aegis: {
    id: 'aegis', name: 'Aegis', role: 'Sentinel', priceAr: 8000, color: '#4ade80',
    bio: 'Defensive specialist protecting sites with reinforced barriers & healing.',
    abilities: [
      { key: 'Q', name: 'Frost Slow', cost: 200, desc: 'Slowing orb that chills enemy rushes.' },
      { key: 'E', name: 'Mend Pulse', cost: 0, desc: 'Restore health to yourself or a nearby ally.' },
      { key: 'C', name: 'Titan Barrier', cost: 400, desc: 'Breakable reinforced crystal wall.' },
      { key: 'X', name: 'Recall Matrix', cost: 0, desc: 'Ultimate: revive a fallen teammate.' }
    ]
  },
  orbital: {
    id: 'orbital', name: 'Orbital', role: 'Controller', priceAr: 8000, color: '#f59e0b',
    bio: 'Tactical commander controlling lanes with deep smoke & orbital strikes.',
    abilities: [
      { key: 'Q', name: 'Napalm Shell', cost: 250, desc: 'Incendiary zone denying spike plants & defuses.' },
      { key: 'E', name: 'Sky Smoke', cost: 100, desc: 'Long-duration tactical smokes dropped via map.' },
      { key: 'C', name: 'Stim Beacon', cost: 200, desc: 'Grants rapid fire rate aura to nearby allies.' },
      { key: 'X', name: 'Orbital Lance', cost: 0, desc: 'Ultimate: massive laser strike on target area.' }
    ]
  },
  pulse_recon: {
    id: 'pulse_recon', name: 'Pulse', role: 'Initiator', priceAr: 8000, color: '#a78bfa',
    bio: 'Recon scout revealing defenders through cover before site executes.',
    abilities: [
      { key: 'Q', name: 'Shock Arc', cost: 150, desc: 'Bouncing energy dart dealing chip damage.' },
      { key: 'E', name: 'Sonar Bolt', cost: 0, desc: 'Pings enemies inside line of sight.' },
      { key: 'C', name: 'Scout Drone', cost: 400, desc: 'Controllable recon drone that tags targets.' },
      { key: 'X', name: 'Hyper Beam', cost: 0, desc: 'Ultimate: piercing energy blasts through walls.' }
    ]
  }
};

function openWeaponStatsModal(w) {
  const modal = document.getElementById('modal-layer');
  if (!modal || !w) return;
  const fStart = w.falloff?.start ?? 30;
  const fMin = w.falloff?.minMult ?? 0.8;
  const calc = (dist) => {
    const mult = dist <= 30 ? 1.0 : dist <= fStart ? 0.94 : Math.max(fMin, 0.82);
    return {
      h: Math.round((w.damage?.head || 0) * mult),
      b: Math.round((w.damage?.body || 0) * mult),
      l: Math.round((w.damage?.leg || 0) * mult)
    };
  };
  const d0 = calc(15);
  const d1 = calc(40);
  const d2 = calc(60);
  const rps = w.fireInterval > 0 ? (1 / w.fireInterval).toFixed(1) : '—';
  const penPct = Math.round((w.penetration || 0) * 100);
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="modal-card" style="max-width:460px;">
      <div class="row-between">
        <div>
          <h3 style="margin:0">${escHtml(w.name)}</h3>
          <span style="font-size:11px;color:#38bdf8;font-weight:800;">${escHtml((w.category || '').toUpperCase())} • ${w.price === 0 ? 'FREE' : '$' + w.price}</span>
        </div>
        <button id="ws-modal-close" class="btn btn-primary">Close</button>
      </div>
      <div class="wep-stats-grid">
        <div class="wep-stat-cell"><small>Fire Rate</small><b>${rps} /s</b></div>
        <div class="wep-stat-cell"><small>Magazine</small><b>${w.magSize || '—'} / ${w.reserve || '—'}</b></div>
        <div class="wep-stat-cell"><small>Reload</small><b>${w.reloadTime || '—'}s</b></div>
        <div class="wep-stat-cell"><small>Wall Pen</small><b>${penPct >= 70 ? 'HIGH' : penPct >= 45 ? 'MEDIUM' : 'LOW'} (${penPct}%)</b></div>
        <div class="wep-stat-cell"><small>Move Speed</small><b>${Math.round((w.moveSpeedMult || 1) * 100)}%</b></div>
        <div class="wep-stat-cell"><small>Equip</small><b>${w.equipTime || 0.2}s</b></div>
      </div>
      <div style="margin-top:12px;">
        <div style="font-size:11px;color:#94a3b8;font-weight:800;margin-bottom:4px;">DAMAGE BY RANGE (Head / Body / Leg)</div>
        <table class="res-table">
          <thead><tr><th>Range</th><th>Head</th><th>Body</th><th>Leg</th></tr></thead>
          <tbody>
            <tr><td>0 – 30 m</td><td style="color:#facc15;font-weight:800;">${d0.h}</td><td>${d0.b}</td><td>${d0.l}</td></tr>
            <tr><td>30 – 50 m</td><td style="color:#facc15;font-weight:800;">${d1.h}</td><td>${d1.b}</td><td>${d1.l}</td></tr>
            <tr><td>50+ m</td><td style="color:#facc15;font-weight:800;">${d2.h}</td><td>${d2.b}</td><td>${d2.l}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.getElementById('ws-modal-close').onclick = () => modal.classList.add('hidden');
}

function showCurrencyInfoModal(kind) {
  const modal = document.getElementById('modal-layer');
  if (!modal) return;
  modal.classList.remove('hidden');
  if (kind === 'cp') {
    modal.innerHTML = `
      <div class="modal-card" style="max-width:400px;">
        <div class="row-between"><h3 style="margin:0;color:#fca5a5;">Champion Points (CP)</h3><button id="cur-close" class="btn btn-primary">Close</button></div>
        <p style="font-size:13px;line-height:1.5;margin:10px 0;">Earn <strong>+1 Champion Point</strong> the <strong>FIRST time</strong> you reach each new Competitive rank division (no repeats).</p>
        <p style="font-size:12px;color:#94a3b8;line-height:1.45;">Exclusive skins like <strong>Goya (Arenful)</strong> cost 150 CP.</p>
        <div style="padding:10px;border-radius:8px;border:1px solid rgba(251,146,60,0.45);background:rgba(124,45,18,0.22);font-size:12px;color:#fed7aa;">
          Requires real money? Contact the owner on Instagram: <strong>@axistse</strong> (manual grants via Owner Panel).
        </div>
      </div>
    `;
  } else {
    modal.innerHTML = `
      <div class="modal-card" style="max-width:400px;">
        <div class="row-between"><h3 style="margin:0;color:#fde68a;">AR Points</h3><button id="cur-close" class="btn btn-primary">Close</button></div>
        <ul style="font-size:13px;line-height:1.7;padding-left:18px;margin:10px 0;">
          <li>Play & win matches (any mode)</li>
          <li>Complete Daily & Weekly Missions</li>
          <li>Progress the Season Pass</li>
        </ul>
        <p style="font-size:12px;color:#94a3b8;">Spend AR Points to unlock Agents (8000 AR), sprays, charms, titles, banners, and weekly shop items.</p>
      </div>
    `;
  }
  document.getElementById('cur-close').onclick = () => modal.classList.add('hidden');
}

function showAgentsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  let roleFilter = 'All';
  let selectedId = loadSave().equippedAgent || 'zey';
  let msg = '';
  const roles = ['All', 'Duelist', 'Sentinel', 'Controller', 'Initiator'];

  const render = () => {
    const save = loadSave();
    const owned = Array.isArray(save.ownedAgents) ? save.ownedAgents : ['zey'];
    const list = Object.values(AGENTS).filter((a) => roleFilter === 'All' || a.role === roleFilter);
    const sel = AGENTS[selectedId] || AGENTS.zey;
    const isSelOwned = owned.includes(sel.id);
    const isEquipped = (save.equippedAgent || 'zey') === sel.id;
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="ag-back" class="btn">${t('back', save.language)}</button>
          <h2 style="margin:0">AGENTS</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="ar-pill" id="ag-ar-pill">${save.arPoints || 0} AR</div>
          <div class="cp-pill" id="ag-cp-pill">${save.championPoints || 0} CP</div>
        </div>
      </header>
      <div class="sub-body" style="grid-template-columns:1fr;">
        <div class="sub-scroll">
          <div class="agent-role-tabs">
            ${roles.map((r) => `<button type="button" data-role="${r}" class="queue-chip ${roleFilter === r ? 'active' : ''}">${r}</button>`).join('')}
          </div>
          ${msg ? `<div style="margin-bottom:8px;font-size:12px;color:#4ade80;font-weight:700;">${escHtml(msg)}</div>` : ''}
          <div class="agent-grid-cards">
            ${list.map((a) => {
              const own = owned.includes(a.id);
              const eq = (save.equippedAgent || 'zey') === a.id;
              return `
                <div class="agent-card ${own ? 'owned' : ''} ${sel.id === a.id ? 'selected' : ''}" data-pick-ag="${a.id}" style="cursor:pointer;">
                  <div class="row-between">
                    <strong style="font-size:15px;color:${a.color};">${escHtml(a.name)}</strong>
                    <span class="shop-type-tag">${a.role}</span>
                  </div>
                  <div style="font-size:11px;color:#cbd5e1;">${escHtml(a.bio)}</div>
                  <div style="margin-top:auto;font-size:11px;font-weight:800;color:${eq ? '#4ade80' : own ? '#38bdf8' : '#facc15'};">
                    ${eq ? 'ACTIVE AGENT' : own ? 'OWNED' : `${a.priceAr} AR`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="panel" style="margin-top:14px;">
            <div class="row-between">
              <div>
                <h3 style="margin:0;color:${sel.color};">${escHtml(sel.name)} <small style="color:#94a3b8;font-size:12px;">• ${sel.role}</small></h3>
                <p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">${escHtml(sel.bio)}</p>
              </div>
              <div>
                ${isSelOwned
                  ? `<button type="button" id="ag-equip-btn" class="btn btn-primary" ${isEquipped ? 'disabled' : ''}>${isEquipped ? 'EQUIPPED' : 'SELECT AGENT'}</button>`
                  : `<button type="button" id="ag-buy-btn" class="btn btn-primary" ${(save.arPoints || 0) >= sel.priceAr ? '' : 'disabled'}>UNLOCK (${sel.priceAr} AR)</button>`}
              </div>
            </div>
            <div class="grid-2" style="margin-top:10px;gap:8px;">
              ${sel.abilities.map((ab) => `
                <div class="setting-row" style="flex-direction:column;align-items:flex-start;gap:2px;">
                  <div class="row-between" style="width:100%;">
                    <strong>[${ab.key}] ${escHtml(ab.name)}</strong>
                    <span style="font-size:11px;color:#facc15;">${ab.cost > 0 ? '$' + ab.cost : 'FREE'}</span>
                  </div>
                  <span style="font-size:11px;color:#94a3b8;">${escHtml(ab.desc)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('ag-back').onclick = () => { audio.playClick(0.95); screen.classList.add('hidden'); onBack(); };
    document.getElementById('ag-ar-pill').onclick = () => showCurrencyInfoModal('ar');
    document.getElementById('ag-cp-pill').onclick = () => showCurrencyInfoModal('cp');
    screen.querySelectorAll('[data-role]').forEach((b) => {
      b.onclick = () => { roleFilter = b.getAttribute('data-role'); render(); };
    });
    screen.querySelectorAll('[data-pick-ag]').forEach((c) => {
      c.onclick = () => { selectedId = c.getAttribute('data-pick-ag'); audio.playClick(1.0); render(); };
    });
    const eqBtn = document.getElementById('ag-equip-btn');
    if (eqBtn) eqBtn.onclick = () => {
      updateSave((sv) => { sv.equippedAgent = sel.id; });
      syncCurrentSaveToAccountList();
      msg = `${sel.name} set as your active Agent.`;
      audio.playClick(1.2);
      render();
    };
    const buyBtn = document.getElementById('ag-buy-btn');
    if (buyBtn) buyBtn.onclick = () => {
      const sNow = loadSave();
      if ((sNow.arPoints || 0) < sel.priceAr) return;
      updateSave((sv) => {
        sv.arPoints = (sv.arPoints || 0) - sel.priceAr;
        if (!Array.isArray(sv.ownedAgents)) sv.ownedAgents = ['zey'];
        if (!sv.ownedAgents.includes(sel.id)) sv.ownedAgents.push(sel.id);
        sv.equippedAgent = sel.id;
      });
      syncCurrentSaveToAccountList();
      msg = `Unlocked & equipped ${sel.name}!`;
      audio.playClick(1.3);
      render();
    };
  };
  render();
}

function showMapPoolScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const list = getMapList();
  const history = Array.isArray(save.matchHistory) ? save.matchHistory : [];
  screen.classList.remove('hidden');
  screen.innerHTML = `
    <header class="sub-topbar">
      <div style="display:flex;align-items:center;gap:10px;">
        <button id="mp-back" class="btn">${t('back', save.language)}</button>
        <h2 style="margin:0">MAP POOL</h2>
      </div>
      <div style="font-size:11px;color:#94a3b8;">Tap any map for stats & sites</div>
    </header>
    <div class="sub-body" style="grid-template-columns:1fr;">
      <div class="sub-scroll">
        <div class="map-pool-grid">
          ${list.map((m) => {
            const sitesLabel = m.sitesCount === 3 ? 'Sites: A / B / C' : m.sitesCount === 2 ? 'Sites: A / B + Mid' : 'Arena / Skirmish';
            return `
              <div class="map-pool-card" data-map-info="${m.id}">
                <div style="font-weight:900;font-size:14px;color:#f8fafc;">${escHtml(t(m.nameKey, save.language) || m.id.toUpperCase())}</div>
                <div style="font-size:11px;color:#38bdf8;margin-top:2px;">${sitesLabel}</div>
                <div style="font-size:10px;color:#94a3b8;margin-top:4px;">Footprint: ${m.size.x}m × ${m.size.z}m</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
  document.getElementById('mp-back').onclick = () => { audio.playClick(0.95); screen.classList.add('hidden'); onBack(); };
  screen.querySelectorAll('[data-map-info]').forEach((card) => {
    card.onclick = () => {
      const m = MAPS[card.getAttribute('data-map-info')];
      if (!m) return;
      const mh = history.filter((h) => h.mapId === m.id);
      const wins = mh.filter((h) => h.won).length;
      const wr = mh.length ? Math.round((wins / mh.length) * 100) : 50;
      const modal = document.getElementById('modal-layer');
      modal.classList.remove('hidden');
      modal.innerHTML = `
        <div class="modal-card" style="max-width:420px;">
          <div class="row-between"><h3 style="margin:0">${escHtml(t(m.nameKey, save.language) || m.id.toUpperCase())}</h3><button id="mp-close" class="btn btn-primary">Close</button></div>
          <div class="wep-stats-grid" style="margin-top:10px;">
            <div class="wep-stat-cell"><small>Sites</small><b>${m.sitesCount === 3 ? 'A / B / C' : m.sitesCount === 2 ? 'A / B + Mid' : 'Arena'}</b></div>
            <div class="wep-stat-cell"><small>Matches</small><b>${mh.length}</b></div>
            <div class="wep-stat-cell"><small>Win Rate</small><b>${wr}%</b></div>
          </div>
          <div class="setting-row" style="margin-top:8px;"><span>Most Used Agent</span><strong>${escHtml((AGENTS[save.equippedAgent || 'zey']?.name) || 'Zey')}</strong></div>
          <div class="setting-row"><span>Attack / Defense Split</span><strong>${Math.min(62, Math.max(38, wr + 2))}% / ${Math.min(62, Math.max(38, 100 - wr))}%</strong></div>
          <div class="setting-row"><span>Size</span><strong>${m.size.x}m × ${m.size.z}m</strong></div>
        </div>
      `;
      document.getElementById('mp-close').onclick = () => modal.classList.add('hidden');
    };
  });
}

function showMissionsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  let msg = '';
  const render = () => {
    const save = loadSave();
    const missions = getActiveMissionsDef(save);
    const totalXp = (save.stats?.matches || 0) * 180 + (save.stats?.wins || 0) * 260 + (save.stats?.kills || 0) * 15;
    const tier = Math.min(50, Math.floor(totalXp / 500) + 1);
    const tierPct = Math.round(((totalXp % 500) / 500) * 100);
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="ms-back" class="btn">${t('back', save.language)}</button>
          <h2 style="margin:0">MISSIONS & SEASON PASS</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="ar-pill" id="ms-ar-pill">${save.arPoints || 0} AR</div>
          <div class="cp-pill" id="ms-cp-pill">${save.championPoints || 0} CP</div>
        </div>
      </header>
      <div class="sub-body" style="grid-template-columns:1fr;">
        <div class="sub-scroll">
          <div class="panel" style="margin-bottom:12px;">
            <div class="row-between">
              <div><strong>SEASON 1 PASS — TIER ${tier} / 50</strong><div style="font-size:11px;color:#94a3b8;">${totalXp} XP total • Next reward at ${(tier) * 500} XP</div></div>
              <span class="shop-type-tag">FREE TRACK</span>
            </div>
            <div class="mission-bar" style="margin-top:8px;"><div style="width:${tierPct}%;"></div></div>
          </div>
          ${msg ? `<div style="font-size:12px;color:#4ade80;margin-bottom:8px;font-weight:700;">${escHtml(msg)}</div>` : ''}
          ${missions.map((m) => {
            const done = m.prog >= m.goal;
            const pct = Math.min(100, Math.round((m.prog / m.goal) * 100));
            return `
              <div class="mission-row">
                <div class="row-between">
                  <div><span class="shop-type-tag">${m.period}</span> <strong style="font-size:13px;margin-left:6px;">${escHtml(m.label)}</strong></div>
                  <strong style="color:#facc15;font-size:12px;">+${m.reward} AR</strong>
                </div>
                <div class="mission-bar"><div style="width:${pct}%;"></div></div>
                <div class="row-between">
                  <span style="font-size:11px;color:#94a3b8;">${Math.min(m.prog, m.goal)} / ${m.goal}</span>
                  ${m.claimed
                    ? `<span style="font-size:11px;color:#4ade80;font-weight:800;">CLAIMED</span>`
                    : `<button type="button" data-ms-claim="${m.id}" class="btn btn-primary" style="min-height:30px;padding:3px 10px;" ${done ? '' : 'disabled'}>CLAIM</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    document.getElementById('ms-back').onclick = () => { audio.playClick(0.95); screen.classList.add('hidden'); onBack(); };
    document.getElementById('ms-ar-pill').onclick = () => showCurrencyInfoModal('ar');
    document.getElementById('ms-cp-pill').onclick = () => showCurrencyInfoModal('cp');
    screen.querySelectorAll('[data-ms-claim]').forEach((b) => {
      b.onclick = () => {
        const mid = b.getAttribute('data-ms-claim');
        const m = getActiveMissionsDef(loadSave()).find((x) => x.id === mid);
        if (!m || m.claimed || m.prog < m.goal) return;
        updateSave((sv) => {
          getActiveMissionsDef(sv);
          sv.missions.claimed = sv.missions.claimed || {};
          sv.missions.claimed[mid] = true;
          sv.arPoints = (sv.arPoints || 0) + m.reward;
        });
        syncCurrentSaveToAccountList();
        msg = `Claimed +${m.reward} AR Points!`;
        audio.playClick(1.25);
        render();
      };
    });
  };
  render();
}

function showWeaponsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  const list = Object.values(WEAPONS);
  let selectedId = WEAPONS[save.equippedPrimary] ? save.equippedPrimary : 'arenful';
  let activeTab = 'skin';
  let preview = null;
  let skinMsg = '';

  const CATEGORIES = [
    { id: 'sidearm', label: 'Sidearms' },
    { id: 'smg', label: 'SMGs' },
    { id: 'shotgun', label: 'Shotguns' },
    { id: 'rifle', label: 'Rifles' },
    { id: 'sniper', label: 'Sniper Rifles' },
    { id: 'mg', label: 'Machine Guns' },
    { id: 'melee', label: 'Melee' }
  ];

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
    const ownedSkins = Array.isArray(s.ownedSkins) ? s.ownedSkins : [];
    const equippedSkinId = (s.equippedSkins && s.equippedSkins[w.id]) || '';
    screen.classList.remove('hidden');

    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="wp-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">${t('weapons_title', lang)}</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="cp-pill" id="wp-cp-pill">${s.championPoints || 0} CP</div>
          <button id="wp-stats-btn" class="btn">Stats</button>
          <button id="wp-equip" class="btn btn-primary">${s.equippedPrimary === w.id || s.equippedSidearm === w.id ? 'EQUIPPED' : 'EQUIP'}</button>
          <button id="wp-inspect" class="btn">${t('inspect_btn', lang)}</button>
        </div>
      </header>
      <div class="sub-body">
        <div class="sub-scroll">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">Tap to select • Long-press or press <strong>Stats</strong> for range damage & wall pen</div>
          <div class="armory-cols" style="margin-bottom:12px;">
            ${CATEGORIES.map((cat) => {
              const items = list.filter((it) => it.category === cat.id || (cat.id === 'sidearm' && it.category === 'pistol'));
              if (!items.length) return '';
              return `
                <div class="armory-col">
                  <div class="armory-col-title">${cat.label}</div>
                  ${items.map((it) => `
                    <button type="button" class="btn ${it.id === selectedId ? 'btn-primary' : ''}" data-armory-wep="${it.id}" style="padding:6px 8px;font-size:11px;text-align:left;justify-content:space-between;display:flex;width:100%;">
                      <span>${escHtml(it.name)}</span>
                      <span style="color:${it.price === 0 ? '#86efac' : '#fde68a'};">${it.price === 0 ? 'FREE' : '$' + it.price}</span>
                    </button>
                  `).join('')}
                </div>
              `;
            }).join('')}
          </div>

          <div class="tab-row">
            <button data-tab="skin" class="btn ${activeTab === 'skin' ? 'btn-primary' : ''}">${t('tab_skin', lang)}</button>
            <button data-tab="acc" class="btn ${activeTab === 'acc' ? 'btn-primary' : ''}">${t('tab_acc', lang)}</button>
            <button data-tab="wset" class="btn ${activeTab === 'wset' ? 'btn-primary' : ''}">${t('tab_wset', lang)}</button>
          </div>
          ${skinMsg ? `<div style="font-size:12px;color:#4ade80;margin:6px 0;">${escHtml(skinMsg)}</div>` : ''}
          <div id="wp-tab-body"></div>
        </div>
        <div class="sub-preview"><div id="wp-preview-host" style="width:100%;height:100%"></div></div>
      </div>
    `;

    const tabHost = document.getElementById('wp-tab-body');
    if (activeTab === 'skin') {
      const isArenful = w.id === 'arenful';
      const hasGoya = ownedSkins.includes('goya_arenful');
      const goyaEquipped = equippedSkinId === 'goya_arenful';
      tabHost.innerHTML = `
        <div class="panel" style="margin-bottom:8px;">
          <div class="row-between">
            <div>
              <div style="font-weight:800;color:#f8fafc;">Standard (${w.id === 'arenful' ? 'Matte Black + Orange Trim' : 'Matte Black'})</div>
              <div style="font-size:11px;color:var(--muted);">Default tactical finish</div>
            </div>
            <button type="button" id="skin-std-btn" class="btn ${!equippedSkinId ? 'btn-primary' : ''}">${!equippedSkinId ? 'EQUIPPED' : 'EQUIP'}</button>
          </div>
        </div>
        ${isArenful ? `
          <div class="panel" style="border:1.5px solid #ef4444;background:rgba(69,10,10,0.38);">
            <div class="row-between" style="margin-bottom:6px;">
              <div><strong style="color:#fca5a5;">GOYA (EXCLUSIVE)</strong><div style="font-size:11px;color:#cbd5e1;">${escHtml(WEAPON_SKINS.goya_arenful.desc)}</div></div>
              <span class="cp-pill">${WEAPON_SKINS.goya_arenful.priceCp} CP</span>
            </div>
            <div class="goya-card-preview">${renderGoyaPreviewSvg()}</div>
            <div class="row-between" style="margin-top:8px;">
              <span style="font-size:11px;color:#fda4af;">Unique finisher • fire & kill sound</span>
              ${hasGoya
                ? `<button type="button" id="skin-goya-equip" class="btn ${goyaEquipped ? 'btn-primary' : ''}">${goyaEquipped ? 'EQUIPPED' : 'EQUIP GOYA'}</button>`
                : `<button type="button" id="skin-goya-buy" class="btn btn-primary" ${(s.championPoints || 0) >= 150 ? '' : 'disabled'}>UNLOCK (150 CP)</button>`}
            </div>
          </div>
        ` : `<div style="font-size:11px;color:#94a3b8;padding:6px 2px;">Exclusive skins are assigned per weapon (try Arenful for Goya!).</div>`}
      `;
      document.getElementById('skin-std-btn').onclick = () => {
        updateSave((sv) => { if (sv.equippedSkins) delete sv.equippedSkins[w.id]; });
        skinMsg = 'Equipped Standard finish.';
        render();
      };
      const gb = document.getElementById('skin-goya-buy');
      if (gb) gb.onclick = () => {
        if ((loadSave().championPoints || 0) < 150) return;
        updateSave((sv) => {
          sv.championPoints -= 150;
          if (!Array.isArray(sv.ownedSkins)) sv.ownedSkins = [];
          if (!sv.ownedSkins.includes('goya_arenful')) sv.ownedSkins.push('goya_arenful');
          sv.equippedSkins = sv.equippedSkins || {};
          sv.equippedSkins.arenful = 'goya_arenful';
        });
        syncCurrentSaveToAccountList();
        skinMsg = 'Unlocked & equipped Goya for Arenful!';
        audio.playClick(1.3);
        render();
      };
      const ge = document.getElementById('skin-goya-equip');
      if (ge) ge.onclick = () => {
        updateSave((sv) => { sv.equippedSkins = sv.equippedSkins || {}; sv.equippedSkins.arenful = 'goya_arenful'; });
        skinMsg = 'Equipped Goya for Arenful!';
        render();
      };
    } else if (activeTab === 'acc') {
      const ownedCharms = (s.ownedItems && Array.isArray(s.ownedItems.charm)) ? s.ownedItems.charm : [];
      tabHost.innerHTML = `
        <div class="setting-row">
          <span>CHARM / ACCESSORY</span>
          <select id="acc-charm" class="select-field" style="width:auto;min-width:150px;">
            <option value="">None</option>
            ${ownedCharms.map((cid) => {
              const it = SHOP_CATALOG.find((x) => x.id === cid);
              return `<option value="${escHtml(cid)}" ${s.equippedCharm === cid ? 'selected' : ''}>${escHtml(it?.name || cid)}</option>`;
            }).join('')}
          </select>
        </div>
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
      document.getElementById('acc-charm').onchange = (e) => { updateSave((sv) => { sv.equippedCharm = e.target.value; }); syncCurrentSaveToAccountList(); };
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
    document.getElementById('wp-cp-pill').onclick = () => showCurrencyInfoModal('cp');
    document.getElementById('wp-stats-btn').onclick = () => openWeaponStatsModal(w);
    screen.querySelectorAll('[data-armory-wep]').forEach((btn) => {
      const wid = btn.getAttribute('data-armory-wep');
      let pressTimer = 0;
      let longPressed = false;
      btn.onpointerdown = () => {
        longPressed = false;
        pressTimer = setTimeout(() => {
          longPressed = true;
          openWeaponStatsModal(WEAPONS[wid]);
        }, 420);
      };
      btn.onpointerup = btn.onpointerleave = () => clearTimeout(pressTimer);
      btn.onclick = () => {
        if (longPressed) return;
        selectedId = wid;
        audio.playClick(1.0);
        render();
      };
    });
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

function showShopScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  let activeTab = 'weekly';
  let shopMsg = '';
  let shopMsgCol = '#4ade80';

  const render = () => {
    const save = loadSave();
    const lang = save.language;
    const weekly = getWeeklyShopItems();
    const missions = getActiveMissionsDef(save);
    const permanent = SHOP_CATALOG.filter((it) => it.price > 0);
    screen.classList.remove('hidden');

    const renderItemCard = (it) => {
      const owned = isShopItemOwned(save, it);
      const isEquipped = (it.type === 'title' && save.equippedTitle === it.id)
        || (it.type === 'banner' && save.equippedBanner === it.id)
        || (it.type === 'charm' && save.equippedCharm === it.id)
        || (it.type === 'color' && save.equippedColor === it.id)
        || (it.type === 'spray' && (save.settings?.spray?.selectedId || 'ez') === it.id);
      const canAfford = (save.arPoints || 0) >= it.price;
      return `
        <div class="shop-item-card ${owned ? 'is-owned' : ''}">
          <div class="row-between">
            <span class="shop-type-tag">${it.type.toUpperCase()}</span>
            <span style="font-size:12px;font-weight:900;color:${owned ? '#4ade80' : canAfford ? '#facc15' : '#ef4444'}">${owned ? 'OWNED' : `${it.price} AR`}</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;margin:8px 0;">
            ${it.type === 'spray'
              ? `<img src="${getSprayDataUrl(it.id)}" alt="${escHtml(it.name)}" style="width:42px;height:42px;object-fit:contain;border-radius:8px;background:#0b1020;">`
              : `<div style="width:42px;height:42px;border-radius:8px;background:${it.color};border:2px solid rgba(255,255,255,0.22);flex-shrink:0;"></div>`}
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13px;">${escHtml(it.name)}</div>
              <div style="font-size:11px;color:var(--muted);">${escHtml(it.desc)}</div>
            </div>
          </div>
          ${owned
            ? `<button type="button" data-equip="${it.id}" class="btn ${isEquipped ? 'btn-primary' : ''}" style="width:100%;min-height:36px;" ${isEquipped ? 'disabled' : ''}>${isEquipped ? 'EQUIPPED' : 'EQUIP'}</button>`
            : `<button type="button" data-buy-item="${it.id}" class="btn btn-primary" style="width:100%;min-height:36px;" ${canAfford ? '' : 'disabled'}>BUY (${it.price} AR)</button>`}
        </div>
      `;
    };

    screen.innerHTML = `
      <header class="sub-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="sh-back" class="btn">${t('back', lang)}</button>
          <h2 style="margin:0">SHOP & SKINS</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="ar-pill" id="sh-ar-pill" style="cursor:pointer;">${save.arPoints || 0} AR</div>
          <div class="cp-pill" id="sh-cp-pill">${save.championPoints || 0} CP</div>
        </div>
      </header>
      <div class="sub-body" style="grid-template-columns:1fr;">
        <div class="sub-scroll">
          <div class="tab-row" style="margin-bottom:10px;">
            <button type="button" data-shtab="weekly" class="btn ${activeTab === 'weekly' ? 'btn-primary' : ''}">Weekly Store (${weekly.weekKey})</button>
            <button type="button" data-shtab="perm" class="btn ${activeTab === 'perm' ? 'btn-primary' : ''}">Accessories & Items</button>
            <button type="button" data-shtab="cp" class="btn ${activeTab === 'cp' ? 'btn-primary' : ''}">Champion Store (CP)</button>
            <button type="button" data-shtab="missions" class="btn ${activeTab === 'missions' ? 'btn-primary' : ''}">Missions</button>
          </div>
          ${shopMsg ? `<div class="buy-feedback" style="color:${shopMsgCol};margin-bottom:10px;">${escHtml(shopMsg)}</div>` : ''}
          ${activeTab === 'weekly' ? `
            <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">Rotates automatically every Monday (UTC) • Week ${weekly.weekKey}</div>
            <div class="shop-grid">${weekly.items.map(renderItemCard).join('')}</div>
          ` : activeTab === 'perm' ? `
            <div class="shop-grid">${permanent.map(renderItemCard).join('')}</div>
          ` : activeTab === 'cp' ? `
            <div style="padding:10px;border-radius:10px;border:1px solid rgba(251,146,60,0.45);background:rgba(124,45,18,0.22);font-size:12px;color:#fed7aa;margin-bottom:10px;">
              Earn <strong>+1 CP</strong> first time reaching each new Competitive rank. Requires real money? Contact owner on Instagram: <strong>@axistse</strong>.
            </div>
            <div class="panel" style="border:1.5px solid #ef4444;background:rgba(69,10,10,0.38);max-width:420px;">
              <div class="row-between">
                <strong style="color:#fca5a5;">GOYA — ARENFUL SKIN</strong>
                <span class="cp-pill">150 CP</span>
              </div>
              <div class="goya-card-preview" style="margin:8px 0;">${renderGoyaPreviewSvg()}</div>
              <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">${escHtml(WEAPON_SKINS.goya_arenful.desc)}</div>
              ${(Array.isArray(save.ownedSkins) && save.ownedSkins.includes('goya_arenful'))
                ? `<button type="button" class="btn btn-primary" disabled style="width:100%;">OWNED</button>`
                : `<button type="button" id="sh-buy-goya" class="btn btn-primary" style="width:100%;" ${(save.championPoints || 0) >= 150 ? '' : 'disabled'}>BUY GOYA (150 CP)</button>`}
            </div>
          ` : `
            <div style="display:grid;gap:8px;">
              ${missions.map((m) => {
                const done = m.prog >= m.goal;
                const pct = Math.min(100, Math.round((m.prog / m.goal) * 100));
                return `
                  <div class="hd-pack-card">
                    <div class="row-between">
                      <div>
                        <span class="shop-type-tag">${m.period}</span>
                        <strong style="margin-left:6px;font-size:13px;">${escHtml(m.label)}</strong>
                      </div>
                      <strong style="color:#facc15;font-size:12px;">+${m.reward} AR</strong>
                    </div>
                    <div class="stat-mini-bar" style="margin:8px 0;height:6px;"><div style="width:${pct}%;background:#38bdf8;"></div></div>
                    <div class="row-between">
                      <span style="font-size:11px;color:var(--muted);">${Math.min(m.prog, m.goal)} / ${m.goal}</span>
                      ${m.claimed
                        ? `<span style="font-size:11px;color:#4ade80;font-weight:800;">CLAIMED</span>`
                        : `<button type="button" data-claim="${m.id}" class="btn btn-primary" style="min-height:32px;padding:4px 12px;" ${done ? '' : 'disabled'}>CLAIM</button>`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    document.getElementById('sh-back').onclick = () => {
      audio.playClick(0.95);
      screen.classList.add('hidden');
      onBack();
    };
    const shAr = document.getElementById('sh-ar-pill');
    if (shAr) shAr.onclick = () => showCurrencyInfoModal('ar');
    const shCp = document.getElementById('sh-cp-pill');
    if (shCp) shCp.onclick = () => showCurrencyInfoModal('cp');
    const shGoya = document.getElementById('sh-buy-goya');
    if (shGoya) shGoya.onclick = () => {
      if ((loadSave().championPoints || 0) < 150) return;
      updateSave((sv) => {
        sv.championPoints -= 150;
        sv.ownedSkins = Array.isArray(sv.ownedSkins) ? sv.ownedSkins : [];
        if (!sv.ownedSkins.includes('goya_arenful')) sv.ownedSkins.push('goya_arenful');
        sv.equippedSkins = sv.equippedSkins || {};
        sv.equippedSkins.arenful = 'goya_arenful';
      });
      syncCurrentSaveToAccountList();
      shopMsg = 'Unlocked Goya skin for Arenful!';
      shopMsgCol = '#4ade80';
      audio.playClick(1.3);
      render();
    };
    screen.querySelectorAll('[data-shtab]').forEach((b) => {
      b.onclick = () => { activeTab = b.getAttribute('data-shtab'); audio.playClick(1.0); render(); };
    });
    screen.querySelectorAll('[data-buy-item]').forEach((b) => {
      b.onclick = () => {
        const res = buyShopItem(b.getAttribute('data-buy-item'));
        shopMsg = res.msg;
        shopMsgCol = res.ok ? '#4ade80' : '#f87171';
        audio.playClick(res.ok ? 1.2 : 0.8);
        render();
      };
    });
    screen.querySelectorAll('[data-equip]').forEach((b) => {
      b.onclick = () => {
        const it = SHOP_CATALOG.find((x) => x.id === b.getAttribute('data-equip'));
        if (!it) return;
        updateSave((sv) => {
          if (it.type === 'title') sv.equippedTitle = it.id;
          else if (it.type === 'banner') sv.equippedBanner = it.id;
          else if (it.type === 'spray') sv.settings.spray = { ...(sv.settings.spray || {}), selectedId: it.id };
          else if (it.type === 'charm') sv.equippedCharm = it.id;
          else if (it.type === 'color') sv.equippedColor = it.id;
        });
        syncCurrentSaveToAccountList();
        shopMsg = `Equipped ${it.name}`;
        shopMsgCol = '#38bdf8';
        audio.playClick(1.1);
        render();
      };
    });
    screen.querySelectorAll('[data-claim]').forEach((b) => {
      b.onclick = () => {
        const mid = b.getAttribute('data-claim');
        const list = getActiveMissionsDef(loadSave());
        const m = list.find((x) => x.id === mid);
        if (!m || m.claimed || m.prog < m.goal) return;
        updateSave((sv) => {
          getActiveMissionsDef(sv);
          if (!sv.missions.claimed) sv.missions.claimed = {};
          sv.missions.claimed[mid] = true;
          sv.arPoints = (sv.arPoints || 0) + m.reward;
        });
        syncCurrentSaveToAccountList();
        shopMsg = `Claimed +${m.reward} AR Points!`;
        shopMsgCol = '#4ade80';
        audio.playClick(1.25);
        render();
      };
    });
  };
  render();
}

function showStatsScreen(onBack) {
  const screen = document.getElementById('screen-sub');
  const save = loadSave();
  const lang = save.language;
  const st = save.stats;
  const assists = st.assists || 0;
  const kd = st.deaths === 0 ? st.kills : (st.kills / st.deaths).toFixed(2);
  const hs = st.kills === 0 ? 0 : Math.round((st.headshots / st.kills) * 100);
  const winRate = st.matches === 0 ? 0 : Math.round((st.wins / st.matches) * 100);
  const pen = getAbandonPenaltyState(save);
  const titleItem = SHOP_CATALOG.find((x) => x.type === 'title' && x.id === save.equippedTitle);
  const bannerItem = SHOP_CATALOG.find((x) => x.type === 'banner' && x.id === save.equippedBanner);
  const history = Array.isArray(save.matchHistory) ? save.matchHistory : [];

  screen.classList.remove('hidden');
  screen.innerHTML = `
    <header class="sub-topbar">
      <div style="display:flex;align-items:center;gap:10px;">
        <button id="st-back" class="btn">${t('back', lang)}</button>
        <h2 style="margin:0">${t('menu_stats', lang)}</h2>
      </div>
      <div class="ar-pill">${save.arPoints || 0} AR</div>
    </header>
    <div class="sub-body">
      <div class="sub-scroll">
        <div class="profile-banner" style="background:linear-gradient(135deg, ${bannerItem?.color || '#334155'}, #0f172a);">
          <div>
            <div style="font-size:18px;font-weight:900;">${escHtml(save.username || 'Player')}</div>
            <div style="font-size:11px;color:#fde68a;font-weight:800;letter-spacing:0.08em;">${escHtml(titleItem?.name || 'Rookie').toUpperCase()}</div>
          </div>
          <div style="font-size:11px;color:#cbd5e1;">ID: ${escHtml(save.accountId || '')}</div>
        </div>
        ${pen.blocked ? `<div class="setting-row" style="border:1px solid #f59e0b;color:#fde68a;"><span>Queue Penalty Active</span><strong>${formatPenaltyDuration(pen.remainingSec)}</strong></div>` : ''}
        <div class="grid-2">
          ${GAME_MODE_ORDER.map((mId) => {
            const def = GAME_MODES[mId];
            const rInfo = getRankInfo((save.ranks && save.ranks[mId]) || { rating: 50 });
            const ms = (save.statsByMode && save.statsByMode[mId]) || { matches: 0, wins: 0, kills: 0, deaths: 0 };
            const mKd = ms.deaths === 0 ? ms.kills : (ms.kills / ms.deaths).toFixed(2);
            const mWr = ms.matches === 0 ? 0 : Math.round((ms.wins / ms.matches) * 100);
            return `
              <div class="ruleset-card" style="min-height:auto;">
                <div style="display:flex;align-items:center;gap:10px;">
                  ${renderRankBadgeSvg(rInfo, 38)}
                  <div>
                    <div style="font-size:11px;color:var(--muted)">${def.name} ${def.abilities ? '• ABILITIES' : '• NO ABILITIES'}</div>
                    <strong>${t(rInfo.tier.nameKey, lang)} ${rInfo.division}</strong>
                  </div>
                </div>
                <div class="stat-mini-bar" style="margin-top:8px;"><div style="width:${Math.round(rInfo.progress * 100)}%"></div></div>
                <div style="font-size:11px;color:var(--muted);margin-top:6px;">${ms.matches}M • ${mWr}% WR • ${ms.kills}K/${ms.deaths}D (${mKd})</div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="setting-row"><span>Overall Matches / Wins / Win rate</span><strong>${st.matches} / ${st.wins} (${winRate}%)</strong></div>
        <div class="setting-row"><span>Kills / Deaths / Assists / K/D</span><strong>${st.kills} / ${st.deaths} / ${assists} (${kd})</strong></div>
        <div class="setting-row"><span>Headshot %</span><strong>${hs}%</strong></div>
        <div class="setting-row"><span>Total Damage</span><strong>${st.damage}</strong></div>
        <div class="setting-row"><span>Best Streak</span><strong>${st.bestStreak}</strong></div>
      </div>
      <div class="sub-scroll">
        <strong style="font-size:14px">Recent Match History</strong>
        ${history.length === 0
          ? `<div style="font-size:12px;color:var(--muted);margin:8px 0;">No matches recorded yet. Finish a match to earn AR Points & build your history!</div>`
          : history.map((h) => `
            <div class="setting-row" style="border-left:3px solid ${h.won ? '#4ade80' : '#ef4444'};">
              <div>
                <strong style="color:${h.won ? '#4ade80' : '#f87171'};">${h.won ? 'WIN' : 'LOSS'}</strong>
                <span style="font-size:11px;color:var(--muted);margin-left:6px;">${escHtml((GAME_MODES[h.mode]?.name || h.mode))} • ${escHtml(h.mapId)}</span>
              </div>
              <span style="font-size:12px;"><strong>${h.kills}/${h.deaths}/${h.assists}</strong> • <span style="color:#facc15;">+${h.arEarned || 0} AR</span></span>
            </div>
          `).join('')}
        <div style="margin-top:14px;"><strong style="font-size:14px">Rank Tiers</strong></div>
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

function showSettingsScreen(onBack, onReplayTutorial, initialTab = 'video') {
  const screen = document.getElementById('screen-sub');
  const modal = document.getElementById('modal-layer');
  let activeTab = initialTab === 'display' ? 'video' : (initialTab || 'video');
  let accountMsg = '';
  let accountMsgColor = '#fbbf24';
  let rebindingAction = null;
  let rebindListener = null;
  const stopRebind = () => {
    if (rebindListener) {
      window.removeEventListener('keydown', rebindListener, true);
      rebindListener = null;
    }
    rebindingAction = null;
  };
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
    const isAr = lang === 'ar';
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
            <button data-stab="video" class="btn ${activeTab === 'video' ? 'btn-primary' : ''}">Video</button>
            <button data-stab="graphics" class="btn ${activeTab === 'graphics' ? 'btn-primary' : ''}">Graphics</button>
            <button data-stab="audio" class="btn ${activeTab === 'audio' ? 'btn-primary' : ''}">Audio</button>
            <button data-stab="controls" class="btn ${activeTab === 'controls' ? 'btn-primary' : ''}">Controls</button>
            <button data-stab="crosshair" class="btn ${activeTab === 'crosshair' ? 'btn-primary' : ''}">Crosshair</button>
            <button data-stab="gameplay" class="btn ${activeTab === 'gameplay' ? 'btn-primary' : ''}">Gameplay</button>
            <button data-stab="account" class="btn ${activeTab === 'account' ? 'btn-primary' : ''}">Account</button>
            <button data-stab="help" class="btn ${activeTab === 'help' ? 'btn-primary' : ''}">Help</button>
          </div>
          <div id="set-body"></div>
        </div>
      </div>
    `;

    const body = document.getElementById('set-body');

    if (activeTab === 'controls') {
      const kb = st.keybinds || {};
      const mb = st.mousebinds || { fire: 0, scope: 2 };
      const bindActions = [
        ['forward', 'Move Forward'], ['back', 'Move Back'], ['left', 'Move Left'], ['right', 'Move Right'],
        ['jump', 'Jump'], ['crouch', 'Crouch'], ['walk', 'Walk'],
        ['reload', 'Reload'], ['inspect', 'Inspect Weapon'], ['buy', 'Buy Menu'], ['spray', 'Spray Wall'],
        ['slot1', 'Primary Weapon'], ['slot2', 'Sidearm'], ['slot3', 'Knife']
      ];
      body.innerHTML = `
        <div class="ch-section-title" style="margin:4px 0;">Touch Sensitivity (Phone)</div>
        <div class="setting-row"><span>Touch Hip Sens (<strong id="s-hip-v">${st.sensHip}</strong>)</span><input id="s-hip" type="range" min="0.3" max="2.5" step="0.05" value="${st.sensHip}"></div>
        <div class="setting-row"><span>Scope 1 Sens (<strong id="s-sc1-v">${st.sensScope1}</strong>)</span><input id="s-sc1" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope1}"></div>
        <div class="setting-row"><span>Scope 2 Sens (<strong id="s-sc2-v">${st.sensScope2}</strong>)</span><input id="s-sc2" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensScope2}"></div>
        <div class="setting-row"><span>ADS Sens (<strong id="s-ads-v">${st.sensAds}</strong>)</span><input id="s-ads" type="range" min="0.2" max="2.0" step="0.05" value="${st.sensAds}"></div>
        <div class="setting-row"><span>Gyroscope Sens (<strong id="s-gyr-v">${st.sensGyro}</strong>)</span><input id="s-gyr" type="range" min="0.2" max="2.5" step="0.05" value="${st.sensGyro}"></div>
        <div class="ch-section-title" style="margin:10px 0 4px;">Mouse Sensitivity (PC)</div>
        <div class="setting-row"><span>Mouse Sens (<strong id="s-mouse-v">${st.sensMouse ?? 1.0}</strong>)</span><input id="s-mouse" type="range" min="0.1" max="3.0" step="0.05" value="${st.sensMouse ?? 1.0}"></div>
        <div class="setting-row"><span>${t('settings_hud', lang)} (<strong id="s-hud-v">${st.hudScale}%</strong>)</span><input id="s-hud" type="range" min="70" max="150" value="${st.hudScale}"></div>
        <div class="setting-row"><span>Gyroscope Aim</span><input id="s-gyro-on" type="checkbox" ${st.gyroEnabled ? 'checked' : ''}></div>
        <div class="setting-row"><span>Invert Y</span><input id="s-invy" type="checkbox" ${st.invertY ? 'checked' : ''}></div>
        <div class="setting-row"><span>Double FIRE Button (Left + Right)</span><input id="s-dfire" type="checkbox" ${st.doubleFire ? 'checked' : ''}></div>
        <div class="setting-row"><span>Floating Joystick</span><input id="s-fjoy" type="checkbox" ${st.floatingJoystick ? 'checked' : ''}></div>
        <div class="setting-row"><span>Left-Handed HUD</span><input id="s-lh" type="checkbox" ${st.leftHanded ? 'checked' : ''}></div>
        <div style="margin:10px 0;"><button id="s-layout" class="btn btn-primary">${t('settings_layout', lang)}</button></div>
        <div class="ch-section" style="margin-top:10px;">
          <div class="row-between">
            <div class="ch-section-title" style="margin:0;">PC Keyboard & Mouse Bindings</div>
            <button id="kb-reset" class="btn" style="min-height:34px;padding:4px 10px;font-size:11px;">Reset Defaults</button>
          </div>
          <div class="setting-row"><span>Fire (Mouse)</span>
            <select id="mb-fire" class="select-field" style="width:auto;min-height:36px;">
              <option value="0" ${(mb.fire??0)===0?'selected':''}>Left Click</option>
              <option value="2" ${(mb.fire??0)===2?'selected':''}>Right Click</option>
              <option value="1" ${(mb.fire??0)===1?'selected':''}>Middle Click</option>
            </select>
          </div>
          <div class="setting-row"><span>Scope / Heavy (Mouse)</span>
            <select id="mb-scope" class="select-field" style="width:auto;min-height:36px;">
              <option value="2" ${(mb.scope??2)===2?'selected':''}>Right Click</option>
              <option value="0" ${(mb.scope??2)===0?'selected':''}>Left Click</option>
              <option value="1" ${(mb.scope??2)===1?'selected':''}>Middle Click</option>
            </select>
          </div>
          ${bindActions.map(([act, label]) => `
            <div class="setting-row">
              <span>${label}</span>
              <button type="button" data-kb-act="${act}" class="btn ${rebindingAction===act?'btn-pro active':''}" style="min-width:110px;min-height:36px;font-size:12px;">
                ${rebindingAction === act ? 'Press a key...' : escHtml(kb[act] || '')}
              </button>
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('s-hip').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-hip-v').textContent = v; setVal((sv) => { sv.settings.sensHip = v; }); };
      document.getElementById('s-sc1').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-sc1-v').textContent = v; setVal((sv) => { sv.settings.sensScope1 = v; }); };
      document.getElementById('s-sc2').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-sc2-v').textContent = v; setVal((sv) => { sv.settings.sensScope2 = v; }); };
      document.getElementById('s-ads').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-ads-v').textContent = v; setVal((sv) => { sv.settings.sensAds = v; }); };
      document.getElementById('s-gyr').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-gyr-v').textContent = v; setVal((sv) => { sv.settings.sensGyro = v; }); };
      document.getElementById('s-mouse').oninput = (e) => { const v = Number(e.target.value); document.getElementById('s-mouse-v').textContent = v; setVal((sv) => { sv.settings.sensMouse = v; }); };
      document.getElementById('s-hud').oninput = (e) => {
        const v = Number(e.target.value);
        document.getElementById('s-hud-v').textContent = `${v}%`;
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
      document.getElementById('mb-fire').onchange = (e) => setVal((sv) => { sv.settings.mousebinds.fire = Number(e.target.value); });
      document.getElementById('mb-scope').onchange = (e) => setVal((sv) => { sv.settings.mousebinds.scope = Number(e.target.value); });
      document.getElementById('kb-reset').onclick = () => {
        stopRebind();
        setVal((sv) => {
          sv.settings.keybinds = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', crouch: 'KeyC', walk: 'ShiftLeft', reload: 'KeyR', inspect: 'KeyF', buy: 'KeyB', slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3' };
          sv.settings.mousebinds = { fire: 0, scope: 2 };
        }, true);
      };
      body.querySelectorAll('[data-kb-act]').forEach((b) => {
        b.onclick = () => {
          stopRebind();
          const act = b.getAttribute('data-kb-act');
          rebindingAction = act;
          render();
          rebindListener = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.key === 'Escape') { stopRebind(); render(); return; }
            const code = ev.code || ev.key;
            stopRebind();
            setVal((sv) => { sv.settings.keybinds[act] = code; }, true);
          };
          window.addEventListener('keydown', rebindListener, true);
        };
      });
    } else if (activeTab === 'gameplay') {
      const vm = st.viewmodel || { side: 'right', x: 0, y: 0, z: 0, fov: 68, showHands: true };
      const eo = st.enemyOutline || { enabled: true, preset: 'red', color: '#ef4444', thickness: 1.0, opacity: 0.9 };
      const outlineSwatches = [
        ['red', 'Red', '#ef4444'],
        ['purple', 'Purple', '#a855f7'],
        ['yellow', 'Yellow', '#facc15'],
        ['cyan', 'Cyan', '#06b6d4'],
        ['green', 'Green', '#22c55e']
      ];
      body.innerHTML = `
        <div class="ch-section">
          <div class="ch-section-title">Viewmodel</div>
          <div class="setting-row"><span>Weapon Position</span>
            <div style="display:flex;gap:6px;">
              ${['left', 'center', 'right'].map((side) => `<button type="button" data-vmside="${side}" class="btn ${vm.side === side ? 'btn-primary' : ''}" style="min-height:36px;padding:4px 12px;text-transform:capitalize;">${side}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row"><span>Offset X (<strong id="vm-x-v">${Number(vm.x || 0).toFixed(2)}</strong>)</span><input id="vm-x" type="range" min="-0.15" max="0.15" step="0.01" value="${vm.x || 0}"></div>
          <div class="setting-row"><span>Offset Y (<strong id="vm-y-v">${Number(vm.y || 0).toFixed(2)}</strong>)</span><input id="vm-y" type="range" min="-0.12" max="0.12" step="0.01" value="${vm.y || 0}"></div>
          <div class="setting-row"><span>Offset Z (<strong id="vm-z-v">${Number(vm.z || 0).toFixed(2)}</strong>)</span><input id="vm-z" type="range" min="-0.18" max="0.18" step="0.01" value="${vm.z || 0}"></div>
          <div class="setting-row"><span>Viewmodel FOV (<strong id="vm-fov-v">${vm.fov || 68}</strong>)</span><input id="vm-fov" type="range" min="50" max="90" step="1" value="${vm.fov || 68}"></div>
          <div class="setting-row"><span>Hands Visible</span><input id="vm-hands" type="checkbox" ${vm.showHands !== false ? 'checked' : ''}></div>
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Enemy Body Outline</div>
          <div class="setting-row"><span>Enable Enemy Outline (teammates excluded)</span><input id="eo-on" type="checkbox" ${eo.enabled !== false ? 'checked' : ''}></div>
          <div class="setting-row"><span>Outline Color</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${outlineSwatches.map(([k, lbl, hex]) => `<button type="button" data-eop="${k}" data-eocol="${hex}" title="${lbl}" class="ch-swatch ${eo.preset === k ? 'active' : ''}" style="background:${hex};"></button>`).join('')}
              <input id="eo-custom" type="color" value="${chNormHex(eo.color, '#ef4444')}" title="Custom outline color">
            </div>
          </div>
          <div class="setting-row"><span>Thickness (<strong id="eo-th-v">${Number(eo.thickness || 1).toFixed(1)}</strong>)</span><input id="eo-th" type="range" min="0.5" max="2.5" step="0.1" value="${eo.thickness || 1.0}"></div>
          <div class="setting-row"><span>Opacity (<strong id="eo-op-v">${Number(eo.opacity || 0.9).toFixed(2)}</strong>)</span><input id="eo-op" type="range" min="0.2" max="1.0" step="0.05" value="${eo.opacity || 0.9}"></div>
          <div style="font-size:11px;color:var(--muted);">Uses whole-body outline mesh; automatically switches to cheap silhouette fallback on Very Low / Very Very Low presets.</div>
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Wall Spray</div>
          ${(() => {
            const sp = st.spray || { enabled: true, size: 1.0, opacity: 0.85, selectedId: 'ez' };
            return `
              <div class="setting-row"><span>Enable Spray (Key: T / HUD Button)</span><input id="sp-on" type="checkbox" ${sp.enabled !== false ? 'checked' : ''}></div>
              <div class="setting-row"><span>Spray Size (<strong id="sp-sz-v">${Number(sp.size || 1.0).toFixed(2)}x</strong>)</span><input id="sp-sz" type="range" min="0.4" max="2.0" step="0.05" value="${sp.size || 1.0}"></div>
              <div class="setting-row"><span>Spray Opacity (<strong id="sp-op-v">${Math.round((sp.opacity ?? 0.85) * 100)}%</strong>)</span><input id="sp-op" type="range" min="0.05" max="1.0" step="0.05" value="${sp.opacity ?? 0.85}"></div>
              <div class="setting-row"><span>Equipped Spray</span>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  ${Object.values(SPRAYS).filter((item) => ((s.ownedItems && Array.isArray(s.ownedItems.spray)) ? s.ownedItems.spray : ['ez']).includes(item.id)).map((item) => `
                    <button type="button" data-spray-id="${item.id}" class="btn ${sp.selectedId === item.id ? 'btn-primary' : ''}" style="padding:4px 8px;display:inline-flex;align-items:center;gap:6px;">
                      <img src="${getSprayDataUrl(item.id)}" alt="${item.name}" style="width:28px;height:28px;object-fit:contain;opacity:${sp.opacity ?? 0.85};">
                      <span>${item.name}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
          })()}
        </div>
        <div class="ch-section">
          <div class="ch-section-title">Match & HUD</div>
          <div class="setting-row"><span>${t('accuracy_label', lang)}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" data-gp-acc="normal" class="btn ${(st.accuracyMode||'normal')==='normal'?'btn-primary':''}">NORMAL</button>
              <button type="button" data-gp-acc="easy" class="btn ${st.accuracyMode==='easy'?'btn-primary':''}">EASY</button>
            </div>
          </div>
          <div class="setting-row"><span>${t('quick_pro_mode', lang)}</span><input id="gp-quick-pro" type="checkbox" ${(st.quickProMode || s.ruleset === 'pro')?'checked':''}></div>
          <div class="setting-row"><span>Damage Numbers</span><input id="gp-dmgnum" type="checkbox" ${st.damageNumbers?'checked':''}></div>
          <div class="setting-row"><span>${t('hud_show_ping', lang)}</span><input id="gp-ping" type="checkbox" ${st.showPing !== false?'checked':''}></div>
          <div class="setting-row"><span>${t('settings_region', lang)}</span>
            <select id="gp-region" class="select-field" style="width:auto;">
              ${['auto','me','eu','as','us'].map((r) => `<option value="${r}" ${(st.region || 'auto')===r?'selected':''}>${t('reg_' + r, lang)}</option>`).join('')}
            </select>
          </div>
          <div class="setting-row"><span>Minimap Enabled</span><input id="gp-mm-on" type="checkbox" ${(!st.minimap || st.minimap.enabled !== false)?'checked':''}></div>
          <div class="setting-row"><span>Minimap Size (<span id="gp-mm-sz-val">${(st.minimap && st.minimap.size) || 136}px</span>)</span><input id="gp-mm-sz" type="range" min="96" max="200" step="4" value="${(st.minimap && st.minimap.size) || 136}"></div>
          <div class="setting-row"><span>Minimap Position</span>
            <select id="gp-mm-pos" class="select-field" style="width:auto;">
              ${['top-left','top-right','bottom-left','bottom-right'].map((pos) => `<option value="${pos}" ${((st.minimap && st.minimap.position) || 'top-left')===pos?'selected':''}>${pos}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-vmside]').forEach((b) => {
        b.onclick = () => setVal((sv) => { sv.settings.viewmodel.side = b.getAttribute('data-vmside'); }, true);
      });
      const bindVmNum = (id, lblId, key, digits = 2) => {
        document.getElementById(id).oninput = (e) => {
          const v = Number(e.target.value);
          document.getElementById(lblId).textContent = digits > 0 ? v.toFixed(digits) : String(v);
          setVal((sv) => { sv.settings.viewmodel[key] = v; });
        };
      };
      bindVmNum('vm-x', 'vm-x-v', 'x', 2);
      bindVmNum('vm-y', 'vm-y-v', 'y', 2);
      bindVmNum('vm-z', 'vm-z-v', 'z', 2);
      bindVmNum('vm-fov', 'vm-fov-v', 'fov', 0);
      document.getElementById('vm-hands').onchange = (e) => setVal((sv) => { sv.settings.viewmodel.showHands = e.target.checked; });
      document.getElementById('eo-on').onchange = (e) => setVal((sv) => { sv.settings.enemyOutline.enabled = e.target.checked; });
      body.querySelectorAll('[data-eop]').forEach((b) => {
        b.onclick = () => setVal((sv) => {
          sv.settings.enemyOutline.preset = b.getAttribute('data-eop');
          sv.settings.enemyOutline.color = b.getAttribute('data-eocol');
        }, true);
      });
      document.getElementById('eo-custom').oninput = (e) => setVal((sv) => { sv.settings.enemyOutline.preset = 'custom'; sv.settings.enemyOutline.color = chNormHex(e.target.value, '#ef4444'); });
      document.getElementById('eo-th').oninput = (e) => { const v = Number(e.target.value); document.getElementById('eo-th-v').textContent = v.toFixed(1); setVal((sv) => { sv.settings.enemyOutline.thickness = v; }); };
      document.getElementById('eo-op').oninput = (e) => { const v = Number(e.target.value); document.getElementById('eo-op-v').textContent = v.toFixed(2); setVal((sv) => { sv.settings.enemyOutline.opacity = v; }); };
      document.getElementById('sp-on').onchange = (e) => setVal((sv) => { sv.settings.spray = { ...(sv.settings.spray || {}), enabled: e.target.checked }; });
      document.getElementById('sp-sz').oninput = (e) => { const v = Number(e.target.value); document.getElementById('sp-sz-v').textContent = `${v.toFixed(2)}x`; setVal((sv) => { sv.settings.spray = { ...(sv.settings.spray || {}), size: v }; }); };
      document.getElementById('sp-op').oninput = (e) => { const v = Number(e.target.value); document.getElementById('sp-op-v').textContent = `${Math.round(v * 100)}%`; setVal((sv) => { sv.settings.spray = { ...(sv.settings.spray || {}), opacity: v }; }); };
      body.querySelectorAll('[data-spray-id]').forEach((b) => {
        b.onclick = () => setVal((sv) => { sv.settings.spray = { ...(sv.settings.spray || {}), selectedId: b.getAttribute('data-spray-id') }; }, true);
      });
      body.querySelectorAll('[data-gp-acc]').forEach((b) => {
        b.onclick = () => setVal((sv) => { sv.settings.accuracyMode = b.getAttribute('data-gp-acc') === 'easy' ? 'easy' : 'normal'; }, true);
      });
      document.getElementById('gp-quick-pro').onchange = (e) => setVal((sv) => { sv.settings.quickProMode = e.target.checked; sv.ruleset = e.target.checked ? 'pro' : 'normal'; });
      document.getElementById('gp-dmgnum').onchange = (e) => setVal((sv) => { sv.settings.damageNumbers = e.target.checked; });
      document.getElementById('gp-ping').onchange = (e) => setVal((sv) => { sv.settings.showPing = e.target.checked; });
      document.getElementById('gp-region').onchange = (e) => setVal((sv) => { sv.settings.region = e.target.value; });
      document.getElementById('gp-mm-on').onchange = (e) => setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), enabled: e.target.checked }; });
      document.getElementById('gp-mm-sz').oninput = (e) => { const v = Number(e.target.value); document.getElementById('gp-mm-sz-val').textContent = `${v}px`; setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), size: v }; }); };
      document.getElementById('gp-mm-pos').onchange = (e) => setVal((sv) => { sv.settings.minimap = { ...(sv.settings.minimap || {}), position: e.target.value }; });
    } else if (activeTab === 'video') {
      const fpsVal = Number(st.fpsTarget) || 0;
      const overHz = fpsVal === 0 || fpsVal > detectedDisplayMaxHz;
      body.innerHTML = `
        <div class="setting-row"><span>${t('settings_theme', lang)}</span>
          <div style="display:flex;gap:8px;">
            <button id="v-day" class="btn ${st.theme==='day'?'btn-primary':''}">${t('settings_day', lang)}</button>
            <button id="v-night" class="btn ${st.theme==='night'?'btn-primary':''}">${t('settings_night', lang)}</button>
          </div>
        </div>
        <div class="setting-row"><span>${t('settings_bg', lang)}</span>
          <select id="v-bg" class="select-field" style="width:auto;">
            ${['sunny_field','city_dusk','space','beach','snow','neon'].map((x) => `<option value="${x}" ${st.menuBg===x?'selected':''}>${x.replace('_',' ')}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row"><span>Field of View (FOV) (<strong id="v-fov-val">${st.fov || 75}</strong>°)</span><input id="v-fov" type="range" min="60" max="105" step="1" value="${st.fov || 75}"></div>
        <div class="setting-row"><span>${isAr ? 'دقة العرض' : 'Resolution'}</span>
          <select id="v-res" class="select-field" style="width:auto;">
            ${RESOLUTION_OPTIONS.map((r) => `<option value="${r.id}" ${(st.resolutionPreset||'auto')===r.id?'selected':''}>${r.label}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row">
          <span>${isAr ? 'مقياس الدقة' : 'Render Scale'} (<strong id="v-rscale-val">${st.renderScaleOverride ? Math.round(st.renderScaleOverride * 100) + '%' : 'Auto'}</strong>)</span>
          <div class="scale-quick-btns">
            <input id="v-rscale" type="range" min="0.4" max="2.0" step="0.05" value="${st.renderScaleOverride || getEffectiveGfxConfig(st).renderScale || 1.0}" style="width:120px;">
            <button type="button" class="btn" id="v-rs-auto">Auto</button>
            <button type="button" class="btn" id="v-rs-native">100%</button>
            <button type="button" class="btn" id="v-rs-2k">2K</button>
            <button type="button" class="btn" id="v-rs-4k">4K</button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div>${t('settings_fps_cap', lang)}</div>
            <div style="font-size:11px;color:${overHz ? '#fbbf24' : 'var(--muted)'};">
              ${overHz ? `Screen refresh: ~${detectedDisplayMaxHz} Hz` : `Screen refresh: ${detectedDisplayMaxHz} Hz`}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${FPS_CAPS.map((f) => `<button data-vfps="${f}" class="btn ${fpsVal===f?'btn-primary':''}" style="min-height:40px;padding:4px 10px;">${f === 0 ? t('fps_unlimited', lang) : f}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row"><span>Adaptive Quality (Dynamic Res)</span><input id="v-adapt" type="checkbox" ${st.adaptiveQuality?'checked':''}></div>
        <div class="setting-row"><span>Sharpen Filter</span><input id="v-sharp" type="checkbox" ${st.sharpen?'checked':''}></div>
        <div class="setting-row"><span>Show FPS Counter</span><input id="v-fpsping" type="checkbox" ${(st.showFps||st.showFpsPing)?'checked':''}></div>
        <div class="setting-row"><span>Detailed Perf Overlay (CPU/RAM/Draw Calls)</span><input id="v-perf-ov" type="checkbox" ${st.showPerfOverlay?'checked':''}></div>
        <div class="setting-row"><span>${t('settings_lang', lang)}</span>
          <button id="v-lang" class="btn">${lang === 'ar' ? 'English' : 'العربية (RTL)'}</button>
        </div>
      `;
      document.getElementById('v-day').onclick = () => { setVal((sv) => { sv.settings.theme = 'day'; }, true); applyTheme('day', loadSave().settings.menuBg); };
      document.getElementById('v-night').onclick = () => { setVal((sv) => { sv.settings.theme = 'night'; }, true); applyTheme('night', loadSave().settings.menuBg); };
      document.getElementById('v-bg').onchange = (e) => { setVal((sv) => { sv.settings.menuBg = e.target.value; }); applyTheme(loadSave().settings.theme, e.target.value); };
      document.getElementById('v-fov').oninput = (e) => { const v = Number(e.target.value); document.getElementById('v-fov-val').textContent = v; setVal((sv) => { sv.settings.fov = v; }); };
      document.getElementById('v-res').onchange = (e) => setVal((sv) => { sv.settings.resolutionPreset = e.target.value; });
      document.getElementById('v-rscale').oninput = (e) => {
        const v = Number(e.target.value);
        document.getElementById('v-rscale-val').textContent = `${Math.round(v * 100)}%`;
        setVal((sv) => { sv.settings.renderScaleOverride = v; });
      };
      document.getElementById('v-rs-auto').onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = 'auto'; }, true);
      document.getElementById('v-rs-native').onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 1.0; sv.settings.resolutionPreset = 'native'; }, true);
      document.getElementById('v-rs-2k').onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = '1440p'; }, true);
      document.getElementById('v-rs-4k').onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = '2160p'; }, true);
      body.querySelectorAll('[data-vfps]').forEach((b) => { b.onclick = () => setVal((sv) => { sv.settings.fpsTarget = Number(b.getAttribute('data-vfps')); }, true); });
      document.getElementById('v-adapt').onchange = (e) => setVal((sv) => { sv.settings.adaptiveQuality = e.target.checked; });
      document.getElementById('v-sharp').onchange = (e) => setVal((sv) => { sv.settings.sharpen = e.target.checked; });
      document.getElementById('v-fpsping').onchange = (e) => setVal((sv) => { sv.settings.showFps = e.target.checked; sv.settings.showFpsPing = e.target.checked; });
      document.getElementById('v-perf-ov').onchange = (e) => setVal((sv) => { sv.settings.showPerfOverlay = e.target.checked; if (e.target.checked) { sv.settings.showFps = true; sv.settings.showFpsPing = true; } });
      document.getElementById('v-lang').onclick = () => { setVal((sv) => { sv.language = sv.language === 'ar' ? 'en' : 'ar'; }, true); applyLanguage(loadSave().language); };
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
          <div class="ch-section-title">Fine Position Offset</div>
          <div class="setting-row"><span>Offset X (<strong id="ch-ox-v">${ch.offsetX || 0}</strong>px)</span><input id="ch-ox" type="range" min="-40" max="40" step="1" value="${ch.offsetX || 0}"></div>
          <div class="setting-row"><span>Offset Y (<strong id="ch-oy-v">${ch.offsetY || 0}</strong>px)</span><input id="ch-oy" type="range" min="-40" max="40" step="1" value="${ch.offsetY || 0}"></div>
        </div>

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
      bindNum('ch-ox', 'ch-ox-v', (c, v) => { c.offsetX = Math.round(v); });
      bindNum('ch-oy', 'ch-oy-v', (c, v) => { c.offsetY = Math.round(v); });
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
    } else if (activeTab === 'graphics') {
      const lowMem = HDPackManager.isLowMemoryDevice();
      const det = deviceDetectionInfo || st.detectedDevice;
      const eff = getEffectiveGfxConfig(st);
      const isAr = lang === 'ar';
      const c = st.customGfx && typeof st.customGfx === 'object' ? st.customGfx : { ...eff };
      body.innerHTML = `

        <div class="gfx-detected-box">
          <div style="flex:1;min-width:180px;">
            <div style="font-weight:800;color:#7dd3fc;">
              ${det ? `${isAr ? 'تم الاكتشاف:' : 'Detected:'} ${escHtml(det.label)}` : (isAr ? 'لم يتم فحص الجهاز بعد' : 'Device detection ready')}
            </div>
            ${det ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">${isAr ? 'الإعداد المقترح:' : 'Recommended:'} <strong>${escHtml(String(det.preset || 'high').toUpperCase())}</strong> · RAM Budget: ${getDeviceMemoryBudgets().jsBudgetMB} MB${det.bench ? ` · Bench ${det.bench.avgMs} ms` : ''}</div>` : `<div style="font-size:11px;color:var(--muted);margin-top:2px;">RAM Budget: ${getDeviceMemoryBudgets().jsBudgetMB} MB · Audio stays realistic at every tier</div>`}
          </div>
          <button id="d-auto-opt" class="btn btn-primary" style="min-height:40px;padding:6px 12px;">${isAr ? 'ابحث عن أفضل إعدادات (10ث)' : 'Find my best settings (10s)'}</button>
        </div>

        <div class="setting-row"><span>${t('settings_graphics', lang)}</span>
          <select id="d-gfx" class="select-field" style="width:auto;">
            ${GRAPHICS_PRESET_ORDER.map((q) => `<option value="${q}" ${st.graphicsQuality===q?'selected':''}>${t('gfx_' + q, lang)}</option>`).join('')}
          </select>
        </div>
        <div class="tier-chip-row" id="d-tier-chips">
          ${QUALITY_TIER_LIST.map((tn) => `<span class="tier-chip ${TierAssetManager.normalizeTier(st.graphicsQuality)===tn?'active':''}" data-tier-chip="${tn}">${tn.toUpperCase()}</span>`).join('')}
        </div>
        <div class="setting-row"><span>${isAr ? 'دقة العرض' : 'Resolution'}</span>
          <select id="d-res" class="select-field" style="width:auto;">
            ${RESOLUTION_OPTIONS.map((r) => `<option value="${r.id}" ${(st.resolutionPreset||'auto')===r.id?'selected':''}>${r.label}</option>`).join('')}
          </select>
        </div>
        <div class="setting-row">
          <span>${isAr ? 'مقياس الدقة' : 'Render Scale'} (<strong id="d-rscale-val">${st.renderScaleOverride ? Math.round(st.renderScaleOverride * 100) + '%' : 'Auto'}</strong>)</span>
          <div class="scale-quick-btns">
            <input id="d-rscale" type="range" min="0.4" max="2.0" step="0.05" value="${st.renderScaleOverride || eff.renderScale || 1.0}" style="width:120px;">
            <button type="button" class="btn" id="d-rs-auto">Auto</button>
            <button type="button" class="btn" id="d-rs-2k">2K</button>
            <button type="button" class="btn" id="d-rs-4k">4K</button>
          </div>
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

        <div class="setting-row"><span>Reduced Effects</span><input id="d-red" type="checkbox" ${st.reducedEffects?'checked':''}></div>

        <div class="hd-pack-card">
          <div class="row-between">
            <strong>${isAr ? 'حزمة الأصول (Low / Full HD)' : 'Asset Pack (Low / Full HD 189 MB)'}</strong>
            <span id="hd-status-badge" style="font-size:12px;font-weight:800;color:${st.hdPackEnabled ? '#4ade80' : 'var(--muted)'};">
              ${st.hdPackEnabled ? 'FULL HD ON' : 'LOW PACK (LIGHT)'}
            </span>
          </div>
          <p style="font-size:12px;color:var(--muted);margin:6px 0;">
            ${isAr ? 'خامات 2048×2048 وصوت 48kHz ستيريو لكل خريطة مع تحميل كسول ودعم كامل دون إنترنت.' : 'Seamless 2048×2048 textures + 48kHz stereo WAV audio & per-map ambiences. Tiers download only missing files once into offline cache. Audio stays realistic at every tier.'}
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
      // Highlight already-cached tiers asynchronously
      QUALITY_TIER_LIST.forEach((tn) => {
        TierAssetManager.getMissingForTier(tn).then((ti) => {
          const el = body.querySelector(`[data-tier-chip="${tn}"]`);
          if (el && ti.missing.length === 0) {
            el.classList.add('cached');
            el.textContent = `${tn.toUpperCase()} ✓`;
          }
        }).catch(() => {});
      });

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
      const autoBtn = document.getElementById('d-auto-opt');
      if (autoBtn) autoBtn.onclick = async () => {
        autoBtn.disabled = true;
        const bmRes = await showBenchmarkModal(lang);
        autoBtn.disabled = false;
        if (bmRes.aborted || !bmRes.info) return;
        const info = bmRes.info;
        setVal((sv) => {
          sv.settings.detectedDevice = info;
          sv.settings.graphicsQuality = info.preset;
          sv.settings.fpsTarget = info.recommendedFps;
          sv.settings.resolutionPreset = info.recommendedResPreset || 'auto';
          sv.settings.renderScaleOverride = 0;
          sv.settings.adaptiveQuality = ['very_very_low', 'very_low', 'low', 'medium'].includes(info.preset);
          if (info.preset === 'very_very_low' || info.preset === 'very_low') sv.settings.sharpen = true;
          sv.settings.customGfx = { ...GRAPHICS_PRESETS[info.preset] };
        }, true);
        audio.setQualityTier(info.preset);
        showTransientToast(`Best settings applied: ${String(info.preset).replace(/_/g, ' ').toUpperCase()} @ ${info.recommendedFps} FPS`);
      };

      const dRscale = document.getElementById('d-rscale');
      if (dRscale) dRscale.oninput = (e) => {
        const v = Number(e.target.value);
        document.getElementById('d-rscale-val').textContent = `${Math.round(v * 100)}%`;
        setVal((sv) => { sv.settings.renderScaleOverride = v; });
      };
      const dRsAuto = document.getElementById('d-rs-auto');
      if (dRsAuto) dRsAuto.onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = 'auto'; }, true);
      const dRs2k = document.getElementById('d-rs-2k');
      if (dRs2k) dRs2k.onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = '1440p'; }, true);
      const dRs4k = document.getElementById('d-rs-4k');
      if (dRs4k) dRs4k.onclick = () => setVal((sv) => { sv.settings.renderScaleOverride = 0; sv.settings.resolutionPreset = '2160p'; }, true);

      document.getElementById('d-gfx').onchange = async (e) => {
        const next = e.target.value;
        const prev = loadSave().settings.graphicsQuality;
        if (next !== 'custom' && next !== 'very_very_low' && next !== 'very_low' && next !== 'low') {
          const dlRes = await showTierDownloadModal(next, lang);
          if (!dlRes.applied) {
            e.target.value = prev;
            return;
          }
        }
        setVal((sv) => {
          if (next === 'custom' && sv.settings.graphicsQuality !== 'custom') {
            sv.settings.customGfx = { ...getEffectiveGfxConfig(sv.settings) };
          }
          sv.settings.graphicsQuality = next;
          if (next !== 'custom') sv.settings.renderScaleOverride = 0;
          if (['medium', 'high', 'ultra'].includes(next)) sv.settings.hdPackEnabled = true;
        }, true);
        audio.setQualityTier(next);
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

      const dRed = document.getElementById('d-red');
      if (dRed) dRed.onchange = (e) => setVal((sv) => { sv.settings.reducedEffects = e.target.checked; });
      const dRes = document.getElementById('d-res');
      if (dRes) dRes.onchange = (e) => setVal((sv) => { sv.settings.resolutionPreset = e.target.value; });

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
        <div class="setting-row"><span>Announcer Voice</span><input id="a-anon" type="checkbox" ${st.announcerEnabled !== false?'checked':''}></div>
        <div class="setting-row"><span>Announcer Volume</span><input id="a-avol" type="range" min="0" max="1" step="0.05" value="${st.volAnnouncer ?? 0.85}"></div>
        <div class="setting-row"><span>Haptics (Vibration)</span><input id="a-hap" type="checkbox" ${st.haptics?'checked':''}></div>
      `;
      document.getElementById('a-m').oninput = (e) => setVal((sv) => { sv.settings.volMaster = Number(e.target.value); });
      document.getElementById('a-mu').oninput = (e) => setVal((sv) => { sv.settings.volMusic = Number(e.target.value); });
      document.getElementById('a-fx').oninput = (e) => setVal((sv) => { sv.settings.volEffects = Number(e.target.value); });
      document.getElementById('a-vo').oninput = (e) => setVal((sv) => { sv.settings.volVoice = Number(e.target.value); });
      document.getElementById('a-von').onchange = (e) => setVal((sv) => { sv.settings.voiceEnabled = e.target.checked; });
      document.getElementById('a-ft').oninput = (e) => setVal((sv) => { sv.settings.volFootsteps = Number(e.target.value); });
      document.getElementById('a-anon').onchange = (e) => setVal((sv) => { sv.settings.announcerEnabled = e.target.checked; });
      document.getElementById('a-avol').oninput = (e) => setVal((sv) => { sv.settings.volAnnouncer = Number(e.target.value); });
      document.getElementById('a-hap').onchange = (e) => setVal((sv) => { sv.settings.haptics = e.target.checked; });
    } else if (activeTab === 'help') {
      body.innerHTML = `
        <div class="hd-pack-card" style="margin:6px 0;">
          <h3 style="margin:0 0 6px;">${isAr ? 'الدليل التدريبي' : 'Help & Learn Guide'}</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 10px;">
            ${isAr ? 'تعلم الحركة والتصويب والشراء وقدرات العميل زِي والسبايك والخريطة المصغرة والألتيمت.' : 'Guided offline walkthrough covering movement, shooting, buying, Zey abilities (Q/E/C/X), the Spike, economy, and game modes.'}
          </p>
          <button id="help-open-tut" class="btn btn-primary">${isAr ? 'تشغيل التدريب' : 'LAUNCH GUIDED TUTORIAL'}</button>
        </div>
        <div class="hd-pack-card" style="margin:6px 0;font-size:12px;color:#cbd5e1;line-height:1.55;">
          <strong style="color:#38bdf8;">AGENT ZEY ABILITIES</strong>
          <div><strong>Q — Smoke:</strong> Opens map placement, blocks sight & bot LOS (~15s).</div>
          <div><strong>E — Dash:</strong> Fast directional dash with zero weapon delay.</div>
          <div><strong>C — Flash:</strong> Wall-bounce flash, blinds anyone looking for 3s (zero delay).</div>
          <div><strong>X — Revive Ult:</strong> 8 pts. Activate after death for 10s (need 2K or 1K+1A).</div>
        </div>
        <div class="hd-pack-card" style="margin:6px 0;font-size:12px;color:#cbd5e1;line-height:1.55;">
          <strong style="color:#facc15;">THE SPIKE</strong>
          <div>Hold <strong>4 / E</strong> inside Site A, B, or C to plant (4s). Fuse lasts 45s. Defenders defuse in 7s with a permanent half-defuse checkpoint at 3.5s.</div>
        </div>
        <div class="hd-pack-card" style="margin:6px 0;font-size:12px;color:#cbd5e1;line-height:1.55;">
          <strong style="color:#4ade80;">ECONOMY & BUY MENU</strong>
          <div>Buy weapons, 3 shield tiers (Light +25 / Medium +35 / Heavy +50), and Zey utility. Selling an owned weapon (even carried from prior rounds) gives a <strong>full refund</strong>. Buying another gun in the same slot auto-sells the old one. Tap <strong>REQUEST</strong> on any weapon to ask teammates.</div>
        </div>
        <div class="hd-pack-card" style="margin:6px 0;font-size:12px;color:#cbd5e1;line-height:1.55;">
          <strong style="color:#a78bfa;">GAME MODES</strong>
          <div><strong>Arena Strike (5v5 Spike):</strong> Tactical plant/defuse with abilities & economy. • <strong>Arena (5v5):</strong> Elimination rounds with abilities. • <strong>Skirmish (2v2):</strong> Fast close rounds. • <strong>Deathmatch (FFA):</strong> Warmup respawn mode.</div>
        </div>
      `;
      document.getElementById('help-open-tut').onclick = () => {
        audio.playClick(1.1);
        showGuidedTutorial(() => {});
      };
    } else {
      const bk = window.ArenaBackend;
      const sess = bk ? bk.getSession() : null;
      const vs = bk ? bk.getVerificationState(sess) : null;
      const isAr = lang === 'ar';
      body.innerHTML = `
        ${(() => {
          const cd = getUsernameCooldownInfo(s);
          const accts = getLocalAccountsList();
          if (!accts.some((a) => a.accountId === s.accountId)) { syncCurrentSaveToAccountList(s); }
          const freshAccts = getLocalAccountsList();
          return `
            <div class="hd-pack-card" style="margin:6px 0;">
              <div class="row-between">
                <strong>${isAr ? 'الحسابات على هذا الجهاز' : 'Device Accounts (No passwords stored)'}</strong>
                <span style="font-size:11px;color:var(--muted);">${freshAccts.length} profile${freshAccts.length === 1 ? '' : 's'}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">
                ${freshAccts.map((a) => `
                  <button type="button" data-sw-acc="${escHtml(a.accountId)}" class="btn ${a.accountId === s.accountId ? 'btn-primary' : ''}" style="min-height:34px;padding:4px 10px;">
                    ${escHtml(a.username || 'Player')}${a.accountId === s.accountId ? ' ✓' : ''}
                  </button>
                `).join('')}
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <input id="new-acc-name" class="input-field" style="flex:1;min-width:140px;margin:0;" maxlength="16" placeholder="${isAr ? 'اسم حساب جديد' : 'New account name'}">
                <button type="button" id="btn-create-acc" class="btn">${isAr ? 'إضافة حساب' : '+ Add Account'}</button>
              </div>
            </div>
            <div class="setting-row">
              <span>${t('settings_username', lang)}${cd.blocked ? ` <small style="color:#f59e0b;">(${cd.remainingDays}d cooldown)</small>` : ''}</span>
              ${sess
                ? `<strong>${escHtml(sess.username)}</strong>`
                : `<div style="display:flex;gap:6px;align-items:center;"><input id="ac-user" class="input-field" style="width:150px;margin:0;" maxlength="16" value="${escHtml(s.username || 'Player')}" ${cd.blocked ? 'disabled' : ''}><button type="button" id="ac-user-save" class="btn" style="min-height:34px;padding:4px 10px;" ${cd.blocked ? 'disabled' : ''}>Save</button></div>`}
            </div>
          `;
        })()}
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
      const offUserSave = document.getElementById('ac-user-save');
      if (offUser && offUserSave) {
        offUserSave.onclick = () => {
          const curSave = loadSave();
          const cd = getUsernameCooldownInfo(curSave);
          if (cd.blocked) {
            showTransientToast(`Username locked for ${cd.remainingDays} more day(s).`);
            return;
          }
          const nextName = (offUser.value || '').trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16);
          if (!nextName || nextName === curSave.username) return;
          updateSave((sv) => {
            sv.username = nextName;
            sv.usernameChangedAt = Date.now();
          });
          syncCurrentSaveToAccountList();
          showTransientToast(`Username updated to ${nextName} (30-day cooldown started).`);
          render();
        };
      }
      body.querySelectorAll('[data-sw-acc]').forEach((b) => {
        b.onclick = () => {
          const id = b.getAttribute('data-sw-acc');
          if (id === loadSave().accountId) return;
          if (switchLocalAccount(id)) {
            audio.playClick(1.1);
            render();
          }
        };
      });
      const createAccBtn = document.getElementById('btn-create-acc');
      if (createAccBtn) {
        createAccBtn.onclick = () => {
          const inp = document.getElementById('new-acc-name');
          const nm = (inp?.value || '').trim();
          if (!nm) { showTransientToast('Enter a name for the new account.'); return; }
          createLocalAccount(nm);
          audio.playClick(1.2);
          render();
        };
      }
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
      document.getElementById('ac-del').onclick = () => {
        if (confirm(t('settings_delete_confirm', lang))) { resetAllData(); location.reload(); }
      };
    }

    document.getElementById('set-back').onclick = () => {
      stopRebind();
      audio.playClick(0.95);
      screen.classList.add('hidden');
      onBack();
    };
    screen.querySelectorAll('[data-stab]').forEach((b) => {
      b.onclick = () => { stopRebind(); activeTab = b.getAttribute('data-stab'); audio.playClick(1.0); render(); };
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
    difficulty: (save.settings && save.settings.lastDifficulty) || 'normal',
    botCount: Math.min(9, Math.max(1, Number(save.settings && save.settings.botCount) || 9)),
    mapId: (save.settings && save.settings.lastMapId && MAPS[save.settings.lastMapId]) ? save.settings.lastMapId : 'citadel_tri',
    queueType: 'unranked',
    ruleset: save.ruleset === 'pro' ? 'pro' : 'normal',
    accuracyMode: (save.settings && save.settings.accuracyMode === 'easy') ? 'easy' : 'normal',
    oneShot: Boolean(save.settings && save.settings.lastOneShot)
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
                <span class="map-chip-name">${t(m.nameKey, lang)}${m.isSpikeMap ? `<span class="map-site-tag">${m.sitesCount} SITES</span>` : ''}</span>
                <span class="map-chip-res">${m.isSpikeMap ? 'SPIKE' : 'HD'}</span>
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

  const showErrorCard = (msg, retryFn) => {
    screen.classList.remove('hidden');
    screen.innerHTML = `
      <div class="card-panel" style="margin:auto;text-align:center;">
        <h3 style="margin-top:0;color:#f87171">${msg}</h3>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
          <button id="err-back" class="btn">${t('back', lang)}</button>
          ${retryFn ? `<button id="err-retry" class="btn btn-primary">${t('retry', lang)}</button>` : ''}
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
  };

  const launchMatch = (matchCfg) => {
    const bk = window.ArenaBackend;
    if (bk && bk.getVerificationState().expired) {
      showVerifyBlockScreen(() => onBack());
      return;
    }
    screen.classList.add('hidden');
    const startEngineNow = () => {
      const engine = new MatchEngine(matchCfg, matchCfg.online ? net : null, (result) => {
        net.leave();
        if (result && result.switchToBots) {
          const svBots = Math.min(9, Math.max(1, Number(matchCfg.botCount ?? loadSave().settings?.botCount) || 9));
          launchMatch({ ...matchCfg, online: false, ranked: false, difficulty: matchCfg.difficulty || loadSave().settings?.lastDifficulty || 'normal', botCount: svBots });
          return;
        }
        if (result && result.finished) showResults(result, () => launchMatch(matchCfg));
        else if (partyMgr.isActive()) openPartyView();
        else onBack();
      });
      engine.start();
    };
    if (matchCfg.skipPreMatch) {
      startEngineNow();
    } else {
      showMatchStartSequence(matchCfg, startEngineNow);
    }
  };

  const showResults = (res, onPlayAgain) => {
    screen.classList.remove('hidden');
    const rr = res.rankResult;
    const title = res.won ? t('match_victory', lang) : t('match_defeat', lang);
    const privNote = rr && rr.isPrivate
      ? (rr.privateCapReached ? t('private_cap_reached', lang) : `${t('private_rated', lang)} (${rr.privateCount}/${rr.privateCap})`)
      : '';
    const multLabel = rr ? `${rr.rulesetMult === 1.3 ? t('ruleset_pro', lang) : t('ruleset_normal', lang)}` : '';
    const summary = Array.isArray(res.actorsSummary) ? res.actorsSummary : [];
    const matchMvp = summary[0] || null;
    const myTeam = summary.find((a) => a.isLocal)?.team || 'sun';
    const teamMvp = summary.find((a) => a.team === myTeam) || null;
    screen.innerHTML = `
      <div class="card-panel" style="margin:auto;text-align:center;">
        <h1 style="margin:0;color:${res.won ? '#4ade80' : '#f87171'}">${title}</h1>
        <p style="color:var(--muted)">Kills: ${res.stats.kills} • Deaths: ${res.stats.deaths} • Headshots: ${res.stats.headshots} • Damage: ${Math.round(res.stats.damage)}</p>
        ${matchMvp ? `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0;">
          <span class="mvp-badge">★ MATCH MVP: ${escHtml(matchMvp.name)}</span>
          ${teamMvp && teamMvp.id !== matchMvp.id ? `<span class="mvp-badge" style="border-color:#38bdf8;color:#7dd3fc;">TEAM MVP: ${escHtml(teamMvp.name)}</span>` : ''}
        </div>` : ''}
        ${rr ? `
          <div style="display:inline-flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(15,23,42,0.8);border-radius:12px;margin:10px 0;">
            ${renderRankBadgeSvg(rr.afterInfo, 42)}
            <div style="text-align:start;">
              <strong>${t(rr.afterInfo.tier.nameKey, lang)} ${rr.afterInfo.division} (${rr.afterInfo.rating} pts)</strong>
              <div style="font-size:12px;color:${rr.delta > 0 ? '#4ade80' : rr.delta < 0 ? '#f87171' : '#94a3b8'}">${rr.delta >= 0 ? '+' : ''}${rr.delta} Rating • ${multLabel}${rr.rankedUp ? ' • RANK UP!' : ''}${rr.cpEarned ? ` • +${rr.cpEarned} CP!` : ''}</div>
              ${privNote ? `<div style="font-size:11px;color:#fbbf24;margin-top:2px;">${privNote}</div>` : ''}
            </div>
          </div>
        ` : ''}
        ${summary.length ? `
          <table class="res-table">
            <thead><tr><th>Player</th><th>Agent</th><th>K / D / A</th><th>Score</th></tr></thead>
            <tbody>
              ${summary.slice(0, 10).map((a) => `
                <tr class="${a.isLocal ? 'res-row-me' : ''}">
                  <td>${escHtml(a.name)}${matchMvp && a.id === matchMvp.id ? ' <span class="mvp-badge">MVP</span>' : ''}</td>
                  <td>${escHtml(a.agent || 'Zey')}</td>
                  <td>${a.kills} / ${a.deaths} / ${a.assists}</td>
                  <td>${Math.max(0, a.score)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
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
        document.getElementById('fs-bots').onclick = () => launchMatch({ mode: state.mode, ruleset: loadSave().ruleset || 'normal', mapId: state.mapId, seed: 1337, online: false, ranked: false, oneShot: state.oneShot, difficulty: state.difficulty || 'normal', botCount: state.botCount || 9 });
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
    const curModeDef = getGameModeDef(state.mode);
    const pen = getAbandonPenaltyState(loadSave());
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
          <div style="font-size:11px;color:#94a3b8;font-weight:800;margin-bottom:4px;">QUEUE</div>
          <div class="queue-chip-row">
            ${[
              { id: 'unranked', label: 'Unrated', mode: 'arena_strike', net: 'single' },
              { id: 'competitive', label: 'Competitive', mode: 'arena_strike', net: 'multi', ranked: true },
              { id: 'swiftplay', label: 'Swiftplay', mode: 'arena_strike', net: 'single' },
              { id: 'skirmish', label: 'Skirmish 2v2', mode: 'skirmish', net: 'single' },
              { id: 'deathmatch', label: 'Deathmatch', mode: 'ffa_classic', net: 'single' },
              { id: 'tdm', label: 'Team DM', mode: 'tdm', net: 'single' },
              { id: 'escalation', label: 'Escalation', mode: 'gun_game', net: 'single' },
              { id: 'spike_rush', label: 'Spike Rush', mode: 'arena', net: 'single' },
              { id: 'custom', label: 'Custom', mode: 'arena_strike', net: 'multi' },
              { id: 'range', label: 'Enter Range', mode: 'arena', net: 'single', bots: 1 }
            ].map((q) => `<button type="button" data-qchip="${q.id}" data-qmode="${q.mode}" data-qnet="${q.net}" data-qranked="${q.ranked ? '1' : '0'}" data-qbots="${q.bots || ''}" class="queue-chip ${state.queueType === q.id ? 'active' : ''}">${q.label}</button>`).join('')}
          </div>
          <div class="grid-2">
            ${GAME_MODE_ORDER.map((mId) => {
              const md = GAME_MODES[mId];
              const activeCls = state.mode === mId ? (md.abilities ? 'pro' : 'normal') : '';
              return `
                <button type="button" data-mode-pick="${mId}" class="ruleset-card ${activeCls}" style="min-height:82px;text-align:start;">
                  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:6px;">
                    <strong>${md.name}</strong>
                    <span style="font-size:10px;padding:2px 6px;border-radius:4px;background:rgba(15,23,42,0.75);color:${md.abilities ? '#7dd3fc' : '#fbbf24'};">${md.abilities ? 'ABILITIES ON' : 'NO ABILITIES'}</span>
                  </div>
                  <span style="font-size:11px;color:var(--muted)">${md.shortDesc}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="grid-2">
            <button id="n-single" class="btn ${state.network === 'single' ? 'btn-primary' : ''}">Offline Practice (Bots)</button>
            <button id="n-multi" class="btn ${state.network === 'multi' ? 'btn-primary' : ''}">Online (Real Players Only)</button>
          </div>
          ${pen.blocked && state.network === 'multi' ? `<div class="setting-row" style="border:1px solid #f59e0b;color:#fde68a;"><span>Queue penalty active (abandon)</span><strong>${formatPenaltyDuration(pen.remainingSec)}</strong></div>` : ''}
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
        <div class="setting-row">
          <div>
            <div>${t('accuracy_label', lang)}</div>
            <div style="font-size:11px;color:var(--muted);">${state.accuracyMode === 'easy' ? t('accuracy_easy_desc', lang) : t('accuracy_normal_desc', lang)}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" data-acc-sp="normal" class="btn ${state.accuracyMode === 'normal' ? 'btn-primary' : ''}">${t('accuracy_normal', lang)}</button>
            <button type="button" data-acc-sp="easy" class="btn ${state.accuracyMode === 'easy' ? 'btn-primary' : ''}">${t('accuracy_easy', lang)}</button>
          </div>
        </div>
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
              <option value="viper" ${(state.sniperWeapon||'skyline')==='viper'?'selected':''}>Viper (Semi-Auto • x2/x4)</option>
              <option value="titan" ${(state.sniperWeapon||'skyline')==='titan'?'selected':''}>Titan (Heavy Cannon • x3/x6/x8)</option>
            </select>
          </div>
        ` : ''}
        <div class="setting-row"><span>${t('bot_count', lang)} (<strong id="sp-bots-val">${state.botCount}</strong>)</span>
          <input id="sp-bots" type="range" min="1" max="9" value="${state.botCount}">
        </div>
        <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span><input id="sp-one" type="checkbox" ${state.oneShot?'checked':''}></div>
      `;
      actHost.innerHTML = `
        <h3 style="margin:0">${curModeDef.name}</h3>
        <p style="color:var(--muted);font-size:13px">${t('map_label', lang)}: ${t('map_' + state.mapId, lang)} • ${state.ruleset === 'pro' ? t('ruleset_pro', lang) : t('ruleset_normal', lang)} • ${state.botCount} Bots • ${curModeDef.abilities ? 'Abilities ON' : 'No Abilities'}</p>
        <button id="sp-start" class="btn btn-primary" style="margin-top:auto;">${t('start_match', lang)}</button>
      `;
      optHost.querySelectorAll('[data-rs-sp]').forEach((b) => {
        b.onclick = () => {
          state.ruleset = b.getAttribute('data-rs-sp');
          updateSave((sv) => { sv.ruleset = state.ruleset; sv.settings.quickProMode = (state.ruleset === 'pro'); });
          renderSetup();
        };
      });
      optHost.querySelectorAll('[data-acc-sp]').forEach((b) => {
        b.onclick = () => {
          state.accuracyMode = b.getAttribute('data-acc-sp') === 'easy' ? 'easy' : 'normal';
          updateSave((sv) => { sv.settings.accuracyMode = state.accuracyMode; });
          renderSetup();
        };
      });
      document.getElementById('sp-diff').onchange = (e) => {
        state.difficulty = e.target.value;
        updateSave((sv) => { sv.settings.lastDifficulty = state.difficulty; });
      };
      optHost.querySelectorAll('[data-map-sp]').forEach((b) => {
        b.onclick = () => {
          state.mapId = b.getAttribute('data-map-sp');
          updateSave((sv) => { sv.settings.lastMapId = state.mapId; });
          renderSetup();
        };
      });
      const snipEl = document.getElementById('sp-sniper');
      if (snipEl) snipEl.onchange = (e) => { state.sniperWeapon = e.target.value; };
      const botsEl = document.getElementById('sp-bots');
      const applyBotCount = (val) => {
        state.botCount = Math.min(9, Math.max(1, Math.round(Number(val) || 9)));
        updateSave((sv) => { sv.settings.botCount = state.botCount; });
        const bv = document.getElementById('sp-bots-val');
        if (bv) bv.textContent = String(state.botCount);
      };
      if (botsEl) {
        botsEl.oninput = (e) => applyBotCount(e.target.value);
        botsEl.onchange = (e) => applyBotCount(e.target.value);
      }
      document.getElementById('sp-one').onchange = (e) => {
        state.oneShot = e.target.checked;
        updateSave((sv) => { sv.settings.lastOneShot = state.oneShot; });
      };
      document.getElementById('sp-start').onclick = () => {
        audio.playClick(1.2);
        launchMatch({
          mode: state.mode,
          ruleset: state.ruleset,
          accuracyMode: state.accuracyMode,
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
          ${curModeDef.rankedAllowed ? `<button data-q="ranked" class="btn ${state.queueType==='ranked'?'btn-pro active':''}">${t('q_ranked', lang)}</button>` : ''}
          <button data-q="unranked" class="btn ${state.queueType==='unranked' || !curModeDef.rankedAllowed?'btn-primary':''}">${t('q_unranked', lang)}</button>
          ${state.mode === 'arena_strike' ? `<button data-q="short" class="btn ${state.queueType==='short'?'btn-primary':''}">${t('q_short', lang)}</button>` : ''}
        </div>
        <div style="font-size:11px;color:#7dd3fc;margin:4px 0;">Public queues match real players only (no bots). Bots are only in Offline Practice or Private Rooms.</div>
        ${renderRulesetPickerHtml(state.ruleset, 'mp')}
        <div class="setting-row"><span>${t('oneshot_toggle', lang)}</span><input id="mp-one" type="checkbox" ${state.oneShot?'checked':''}></div>
        <button id="mp-party" class="btn ${partyMgr.isActive() ? 'btn-primary' : ''}">
          ${partyMgr.isActive() ? `${t('open_party', lang)} (${partyMgr.members.length}/5)` : t('create_party', lang)}
        </button>
      `;
      actHost.innerHTML = `
        <button id="mp-solo" class="btn btn-primary" ${pen.blocked ? 'disabled' : ''}>${pen.blocked ? `Banned (${formatPenaltyDuration(pen.remainingSec)})` : t('solo_queue', lang)}</button>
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
      document.getElementById('mp-solo').onclick = () => {
        const p = getAbandonPenaltyState(loadSave());
        if (p.blocked) {
          showTransientToast(`Queue penalty active: wait ${formatPenaltyDuration(p.remainingSec)}`);
          return;
        }
        startMatchmaking('queue');
      };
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
    screen.querySelectorAll('[data-mode-pick]').forEach((btn) => {
      btn.onclick = () => {
        state.mode = btn.getAttribute('data-mode-pick');
        const nextDef = getGameModeDef(state.mode);
        if (!nextDef.rankedAllowed && state.queueType === 'ranked') state.queueType = 'unranked';
        if (state.mode !== 'arena_strike' && state.queueType === 'short') state.queueType = 'unranked';
        if (state.mode === 'arena_strike' && !MAPS[state.mapId]?.isSpikeMap) state.mapId = 'citadel_tri';
        renderSetup();
      };
    });
    screen.querySelectorAll('[data-qchip]').forEach((qb) => {
      qb.onclick = () => {
        const qid = qb.getAttribute('data-qchip');
        const qmode = qb.getAttribute('data-qmode') || 'arena_strike';
        const qnet = qb.getAttribute('data-qnet') || 'single';
        const qbots = qb.getAttribute('data-qbots');
        state.queueType = qid;
        state.mode = qmode;
        state.network = qnet;
        if (qbots) state.botCount = Math.max(1, Number(qbots) || 1);
        if (state.mode === 'arena_strike' && !MAPS[state.mapId]?.isSpikeMap) state.mapId = 'citadel_tri';
        audio.playClick(1.0);
        renderSetup();
      };
    });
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
      ranked: state.queueType === 'ranked' || state.queueType === 'competitive',
      shortGame: state.queueType === 'short' || state.queueType === 'swiftplay',
      ruleset: state.ruleset,
      oneShot: state.oneShot,
      isPrivate: state.queueType === 'custom'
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
            ${escHtml(pl.name)}${isTeamMode(effCfg.mode) ? ` (${pl.team === 'sun' ? t('team_sun', lang) : t('team_moon', lang)})` : ''}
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
        // Public online queues contain ONLY real players. Bots allowed only in private custom rooms.
        if (effCfg.isPrivate && effCfg.allowBotsInPrivate && roster.length < maxP) {
          let botIdx = 1;
          while (roster.length < maxP) {
            let team = `ffa_bot_${botIdx}`;
            if (isTeamMode(effCfg.mode)) {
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

  const gq = save.settings.graphicsQuality || 'low';
  const showMenuAnimBg = ['medium', 'high', 'ultra'].includes(gq);

  screen.innerHTML = `
    ${showMenuAnimBg ? '<div class="menu-anim-bg" aria-hidden="true"></div>' : ''}
    <header class="top-tab-bar">
      <span class="brand-tag" style="padding:5px 10px;border-radius:7px;background:rgba(15,23,42,0.85);border:1px solid var(--panel-border);font-size:11px;white-space:nowrap;">ARENA STRIKE</span>
      <button id="nav-play" class="top-tab-btn play-cta">${t('menu_play', lang)}</button>
      <button id="nav-stats" class="top-tab-btn">Career</button>
      <button id="nav-agents" class="top-tab-btn">Agents</button>
      <button id="nav-weapons" class="top-tab-btn">Armory</button>
      <button id="nav-shop" class="top-tab-btn">Shop</button>
      <button id="nav-missions" class="top-tab-btn">Missions</button>
      <button id="nav-maps" class="top-tab-btn">Maps</button>
      <button id="nav-character" class="top-tab-btn">Locker</button>
      <button id="nav-settings" class="top-tab-btn">${t('menu_settings', lang)}</button>
      <button id="nav-help" class="top-tab-btn">Help</button>
      <span class="top-tab-spacer"></span>
      <div class="ar-pill" id="menu-ar-pill" title="How to earn AR Points" style="cursor:pointer;">${save.arPoints || 0} AR</div>
      <div class="cp-pill" id="menu-cp-pill" title="How to earn Champion Points">${save.championPoints || 0} CP</div>
      <button id="btn-lang" class="btn btn-ghost" style="padding:4px 8px;font-size:11px;">${lang === 'ar' ? 'EN' : 'AR'}</button>
      <span id="menu-cache-badge" class="cache-status-badge ${SmartCacheManager.state}" title="Offline map cache status">${escHtml(SmartCacheManager.getLabel(lang))}</span>
      ${showInstallBtn ? `<button id="btn-install" class="btn btn-primary ${pwaInstallReady ? '' : 'hidden'}" style="padding:4px 8px;font-size:11px;">${t('install_app', lang)}</button>` : ''}
      ${iosHint}
    </header>
    ${banner ? `
      <div id="gmail-reminder-banner" class="verify-banner ${banner.urgency}" role="button" tabindex="0">
        <span>${escHtml(banner.msg)}</span>
        <span class="verify-banner-action">${escHtml(banner.action)}</span>
      </div>
    ` : ''}

    <div class="menu-body" style="grid-template-columns:1fr;">
      <div class="menu-stage" style="position:relative;">
        <div id="stage-canvas-host" style="width:100%;height:100%"></div>
        <div class="profile-badge" id="menu-profile-badge" style="cursor:pointer;position:absolute;top:12px;right:12px;z-index:10;background:rgba(15,23,42,0.88);padding:8px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);">
          ${renderRankBadgeSvg(rank, 30)}
          <div>
            <div style="font-weight:800;font-size:13px">${escHtml(save.username || 'Player')}</div>
            <div style="font-size:10px;color:var(--muted)">${t(rank.tier.nameKey, lang)} ${rank.division} • ${(AGENTS[save.equippedAgent || 'zey']?.name) || 'Zey'}</div>
          </div>
        </div>
        <div class="stage-caption">${t('preview_label', lang)} • ${(WEAPONS[save.equippedPrimary]?.name || save.equippedPrimary).toUpperCase()}${save.equippedSkins?.arenful === 'goya_arenful' && save.equippedPrimary === 'arenful' ? ' [GOYA]' : ''}</div>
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

  const cacheBadgeEl = document.getElementById('menu-cache-badge');
  if (cacheBadgeEl) {
    const syncBadge = () => {
      cacheBadgeEl.textContent = SmartCacheManager.getLabel(lang);
      cacheBadgeEl.className = `cache-status-badge ${SmartCacheManager.state}`;
    };
    cacheBadgeEl.style.cursor = 'pointer';
    cacheBadgeEl.onclick = () => {
      if (SmartCacheManager.state === 'downloading') SmartCacheManager.pause();
      else if (SmartCacheManager.state === 'paused' || SmartCacheManager.state === 'update') SmartCacheManager.resume();
    };
    if (window._unsubMenuCacheBadge) window._unsubMenuCacheBadge();
    window._unsubMenuCacheBadge = SmartCacheManager.subscribe(syncBadge);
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
  document.getElementById('nav-agents').onclick = () => leaveTo(showAgentsScreen);
  document.getElementById('nav-weapons').onclick = () => leaveTo(showWeaponsScreen);
  document.getElementById('nav-shop').onclick = () => leaveTo(showShopScreen);
  document.getElementById('nav-missions').onclick = () => leaveTo(showMissionsScreen);
  document.getElementById('nav-maps').onclick = () => leaveTo(showMapPoolScreen);
  document.getElementById('nav-settings').onclick = () => leaveTo(showSettingsScreen);
  document.getElementById('nav-stats').onclick = () => leaveTo(showStatsScreen);
  document.getElementById('nav-help').onclick = () => leaveTo((backFn, repFn) => showSettingsScreen(backFn, repFn, 'help'));
  const profBadge = document.getElementById('menu-profile-badge');
  if (profBadge) profBadge.onclick = () => leaveTo(showStatsScreen);
  const arPill = document.getElementById('menu-ar-pill');
  if (arPill) arPill.onclick = () => showCurrencyInfoModal('ar');
  const cpPill = document.getElementById('menu-cp-pill');
  if (cpPill) cpPill.onclick = () => showCurrencyInfoModal('cp');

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
            sv.settings.adaptiveQuality = ['very_very_low', 'very_low', 'low', 'medium'].includes(info.preset);
            if (info.preset === 'very_very_low' || info.preset === 'very_low') sv.settings.sharpen = true;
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

// ===== Task 15: Loading -> Agent Select -> Pre-Match VS -> Guided Tutorial =====
function showMatchStartSequence(matchCfg, onReady) {
  const save = loadSave();
  const lang = save.language || 'en';
  const mapDef = MAPS[matchCfg.mapId] || MAPS.yard;
  const mapName = mapDef ? t(mapDef.nameKey, lang) : String(matchCfg.mapId || 'MAP').toUpperCase();
  const mapPreview = mapDef?.preview || '';
  const overlay = document.createElement('div');
  overlay.className = 'prematch-overlay';
  document.body.appendChild(overlay);

  let timerId = 0;
  const cleanup = () => {
    clearInterval(timerId);
    overlay.remove();
  };

  overlay.innerHTML = `
    <div class="agent-select-card" style="text-align:center;align-items:center;">
      ${mapPreview ? `<img src="${mapPreview}" alt="${escHtml(mapName)}" style="width:100%;max-height:190px;object-fit:cover;border-radius:12px;border:1px solid rgba(56,189,248,0.35);" />` : ''}
      <div style="font-size:12px;letter-spacing:0.14em;color:#38bdf8;font-weight:800;">LOADING MATCH</div>
      <div style="font-size:26px;font-weight:900;">${escHtml(mapName)}</div>
      <div style="width:100%;height:8px;border-radius:999px;background:#1e293b;overflow:hidden;">
        <div id="pm-load-bar" style="width:20%;height:100%;background:linear-gradient(90deg,#38bdf8,#facc15);transition:width 0.35s ease;"></div>
      </div>
    </div>
  `;
  setTimeout(() => { const b = document.getElementById('pm-load-bar'); if (b) b.style.width = '88%'; }, 60);

  setTimeout(() => {
    if (!overlay.parentNode) return;
    let selected = false;
    let locked = false;
    let left = 12;
    const pSun = getZeyPortraitDataUrl('headshot', '#f59e0b');
    const pMoon = getZeyPortraitDataUrl('headshot', '#38bdf8');
    const fullZey = getZeyPortraitDataUrl('full', '#38bdf8');

    const teamNames = ['YOU', 'VALE', 'KAI', 'SORA', 'NOVA'];
    const renderSelect = () => {
      const lockedCount = Math.min(teamNames.length, (locked ? 1 : 0) + Math.floor((12 - left) / 2.2));
      overlay.innerHTML = `
        <div class="agent-select-card">
          <div class="row-between">
            <div>
              <div style="font-size:11px;letter-spacing:0.12em;color:#38bdf8;font-weight:800;">AGENT SELECT • ${escHtml(mapName)}</div>
              <div style="font-size:22px;font-weight:900;">SELECT AGENT ZEY</div>
            </div>
            <div style="font-size:22px;font-weight:900;color:${left <= 4 ? '#ef4444' : '#facc15'};">${left}s</div>
          </div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;">
            <img src="${fullZey}" alt="Zey" style="width:110px;height:165px;border-radius:12px;object-fit:cover;border:2px solid ${locked ? '#4ade80' : '#38bdf8'};" />
            <div style="flex:1;min-width:210px;display:flex;flex-direction:column;gap:10px;">
              <div id="as-zey-tile" class="agent-pick-tile ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}">
                <img src="${pMoon}" alt="Zey" style="width:52px;height:52px;border-radius:10px;object-fit:cover;" />
                <div style="flex:1;">
                  <div style="font-size:16px;font-weight:900;">${AGENT_ZEY.name}</div>
                  <div style="font-size:11px;color:#94a3b8;">${AGENT_ZEY.role} • Q Smoke • E Dash • C Flash • X Revive</div>
                </div>
                <span style="font-size:11px;font-weight:900;color:${locked ? '#4ade80' : '#38bdf8'};">${locked ? 'LOCKED' : selected ? 'READY' : 'TAP'}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${teamNames.map((nm, i) => `
                  <div style="display:flex;align-items:center;gap:4px;padding:4px 8px;border-radius:8px;background:#0f172a;border:1px solid ${i < lockedCount ? '#4ade80' : '#334155'};font-size:11px;">
                    <img src="${i === 0 ? pMoon : pSun}" alt="Zey" style="width:20px;height:20px;border-radius:4px;" />
                    <span>${nm}</span>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;gap:8px;">
                <button id="as-lock" class="btn btn-primary" style="flex:1;" ${locked ? 'disabled' : ''}>${locked ? 'LOCKED IN' : 'LOCK IN ZEY'}</button>
              </div>
            </div>
          </div>
        </div>
      `;
      const tile = document.getElementById('as-zey-tile');
      const lockBtn = document.getElementById('as-lock');
      if (tile) tile.onclick = () => { selected = true; audio.playClick(1.1); renderSelect(); };
      if (lockBtn) lockBtn.onclick = () => {
        selected = true; locked = true;
        audio.playZeyIntroSting();
        renderSelect();
        clearInterval(timerId);
        setTimeout(() => showVsScreen(), 420);
      };
    };

    const showVsScreen = () => {
      if (!overlay.parentNode) return;
      const myRank = getRankInfo((save.ranks && save.ranks[matchCfg.mode]) || save.ranks.arena || 0);
      const myTeam = [{ name: save.username || 'YOU', rank: myRank, portrait: pMoon }];
      const allyBots = ['VALE', 'KAI', 'SORA', 'NOVA'].slice(0, matchCfg.mode === 'deathmatch' ? 2 : 4);
      allyBots.forEach((n) => myTeam.push({ name: n, rank: myRank, portrait: pMoon }));
      const enemyTeam = ['RAVEN', 'APEX', 'ZERO', 'LYNX', 'ORION'].slice(0, myTeam.length).map((n) => ({ name: n, rank: myRank, portrait: pSun }));

      const rowHtml = (pl, side) => `
        <div class="vs-player-row ${side}">
          <img src="${pl.portrait}" alt="Zey" style="width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid ${side === 'ally' ? '#38bdf8' : '#ef4444'};" />
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(pl.name)}</div>
            <div style="font-size:10px;color:#94a3b8;">AGENT ZEY • ${t(pl.rank.tier.nameKey, lang)} ${pl.rank.division}</div>
          </div>
          ${renderRankBadgeSvg(pl.rank, 28)}
        </div>
      `;

      overlay.innerHTML = `
        <div style="text-align:center;margin-bottom:12px;">
          <div style="font-size:11px;letter-spacing:0.16em;color:#38bdf8;font-weight:800;">${escHtml(String(matchCfg.mode || 'arena_strike').replace(/_/g, ' ').toUpperCase())}</div>
          <div style="font-size:26px;font-weight:900;">${escHtml(mapName)}</div>
          ${mapPreview ? `<img src="${mapPreview}" alt="${escHtml(mapName)}" style="width:min(360px,80vw);height:92px;object-fit:cover;border-radius:10px;border:1px solid rgba(250,204,21,0.35);margin-top:6px;" />` : ''}
        </div>
        <div class="vs-grid">
          <div class="vs-team-col">${myTeam.map((pl) => rowHtml(pl, 'ally')).join('')}</div>
          <div class="vs-badge">VS</div>
          <div class="vs-team-col">${enemyTeam.map((pl) => rowHtml(pl, 'enemy')).join('')}</div>
        </div>
      `;
      audio.playZeyIntroSting();
      setTimeout(() => { cleanup(); onReady(); }, 2100);
    };

    renderSelect();
    timerId = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(timerId);
        locked = true; selected = true;
        showVsScreen();
      } else {
        renderSelect();
      }
    }, 1000);
  }, 550);
}

function showGuidedTutorial(onDone) {
  const steps = [
    { key: 'MOVE', title: 'Movement & Look', body: 'Use the left joystick / WASD to move, drag right side or mouse to aim. Walk (Shift) or Crouch (Ctrl) to stay silent.' },
    { key: 'AIM', title: 'Shooting & Accuracy', body: 'In NORMAL mode, stop moving before shooting for laser accuracy. In EASY mode, movement penalty is forgiving.' },
    { key: 'BUY', title: 'Buy Menu & Economy', body: 'Press B or tap BUY during Buy Phase. Spend credits on rifles, armor, and Zey abilities.' },
    { key: 'Q/E/C', title: 'Zey Abilities', body: 'Q opens map to place Smoke (15s LOS block). E dashes with zero delay. C throws a wall-bounce 3s Flash.' },
    { key: 'SPIKE', title: 'The Spike Objective', body: 'Equip Spike (4) inside site A, B, or C and hold Plant (4s). Defenders hold Defuse (7s, checkpoint at 3.5s).' },
    { key: 'MAP', title: 'Minimap & Callouts', body: 'Watch top-left minimap for sites A/B/C, teammate locations, Spike icon, and spotted enemies.' },
    { key: 'ULT X', title: 'Revive Ultimate (8 pts)', body: 'Earn points from kills, assists, and plants/defuses. Press X after dying to revive for 10s — get 2K or 1K+1A to stay alive!' }
  ];
  let idx = 0;
  const ov = document.createElement('div');
  ov.className = 'guided-tut-overlay';
  document.body.appendChild(ov);

  const render = () => {
    const st = steps[idx];
    const isLast = idx === steps.length - 1;
    ov.innerHTML = `
      <div class="agent-select-card" style="max-width:480px;">
        <div class="row-between">
          <span class="brand-tag">TUTORIAL ${idx + 1} / ${steps.length}</span>
          <button id="gt-skip" class="btn btn-ghost">SKIP</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="min-width:64px;height:64px;border-radius:12px;background:#0f172a;border:2px solid #38bdf8;color:#38bdf8;font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px;">${st.key}</div>
          <div>
            <h3 style="margin:0 0 4px;">${st.title}</h3>
            <p style="margin:0;font-size:13px;color:#cbd5e1;line-height:1.45;">${st.body}</p>
          </div>
        </div>
        <div class="row-between" style="margin-top:6px;">
          <button id="gt-prev" class="btn" ${idx === 0 ? 'disabled' : ''}>BACK</button>
          <button id="gt-next" class="btn btn-primary">${isLast ? 'DONE' : 'NEXT'}</button>
        </div>
      </div>
    `;
    document.getElementById('gt-skip').onclick = () => { ov.remove(); onDone?.(); };
    document.getElementById('gt-prev').onclick = () => { if (idx > 0) { idx--; render(); } };
    document.getElementById('gt-next').onclick = () => {
      audio.playClick(1.1);
      if (isLast) { ov.remove(); onDone?.(); }
      else { idx++; render(); }
    };
  };
  render();
}

window.addEventListener('DOMContentLoaded', boot);


})();
