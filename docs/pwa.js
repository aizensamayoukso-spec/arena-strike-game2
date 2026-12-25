// PWA installer, service worker registration, and minVersion update checker.
const APP_VERSION = '1.36.0';
window.APP_VERSION = APP_VERSION;

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  window.dispatchEvent(new CustomEvent('installable'));
});

window.installApp = async () => {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const res = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
  deferredPrompt = null;
  return res.outcome === 'accepted';
};

function compareSemver(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

async function checkMinVersion() {
  try {
    const res = await fetch('./version.json', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.minVersion && compareSemver(APP_VERSION, data.minVersion) < 0) {
      const gate = document.createElement('div');
      gate.id = 'update-required-gate';
      gate.style.cssText = 'position:fixed;inset:0;z-index:10000;background:#0b1020;color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;';
      gate.innerHTML = '<div style="max-width:360px;background:#0f172a;border:1px solid #334155;border-radius:16px;padding:24px;">'
        + '<h2 style="margin-top:0;color:#f59e0b">Update Required</h2>'
        + '<p style="color:#94a3b8">A newer version of Arena Strike is required to continue.</p>'
        + '<button id="btn-force-update" style="min-height:48px;padding:10px 20px;border-radius:10px;border:none;background:#f59e0b;color:#0b1020;font-weight:700;cursor:pointer;">Update Now</button>'
        + '</div>';
      document.body.appendChild(gate);
      document.getElementById('btn-force-update').onclick = async () => {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        location.reload();
      };
    }
  } catch (_) {}
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    checkMinVersion();
  });
}
