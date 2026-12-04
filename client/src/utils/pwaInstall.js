let deferredPrompt = null;
const listeners = new Set();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function initPwaListeners() {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });
}

export function subscribePwaInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDeferredInstallPrompt() {
  return deferredPrompt;
}

export async function triggerPwaInstall() {
  if (!deferredPrompt) return { outcome: 'unavailable' };
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  if (choice?.outcome === 'accepted') {
    deferredPrompt = null;
  }
  notifyListeners();
  return choice || { outcome: 'dismissed' };
}

export function isRunningStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export function isIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isWebKit = /WebKit/.test(ua);
  const isCriOS = /CriOS|FxiOS/.test(ua);
  return isIos && isWebKit && !isCriOS;
}
