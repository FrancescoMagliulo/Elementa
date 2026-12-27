// Service worker e avviso "Nuova versione disponibile"
let registration = null;
let hadController = false;

function showBanner() {
  const b = document.getElementById('update-banner');
  if (b) b.hidden = false;
}

export function applyUpdate() {
  if (registration && registration.waiting) registration.waiting.postMessage('SKIP_WAITING');
  else location.reload();
}

export async function checkForUpdate() {
  if (!registration) return 'unsupported';
  try { await registration.update(); } catch (e) { return 'error'; }
  if (registration.waiting) { showBanner(); return 'available'; }
  if (registration.installing) return 'installing';
  return 'latest';
}

export function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  hadController = !!navigator.serviceWorker.controller;

  navigator.serviceWorker.register('./sw.js').then((reg) => {
    registration = reg;
    if (reg.waiting && navigator.serviceWorker.controller) showBanner();
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) showBanner();
      });
    });
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) reg.update().catch(() => {});
    });
  }).catch((e) => console.warn('[pwa] registrazione fallita', e));

  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });
}
