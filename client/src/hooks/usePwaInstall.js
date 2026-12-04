import { useEffect, useState } from 'react';
import {
  getDeferredInstallPrompt,
  isIosSafari,
  isRunningStandalone,
  subscribePwaInstall,
  triggerPwaInstall,
} from '../utils/pwaInstall';

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(() =>
    Boolean(getDeferredInstallPrompt())
  );
  const [isInstalled, setIsInstalled] = useState(() => isRunningStandalone());

  useEffect(() => {
    const syncState = () => {
      setCanInstall(Boolean(getDeferredInstallPrompt()));
      setIsInstalled(isRunningStandalone());
    };

    syncState();
    const unsubscribe = subscribePwaInstall(syncState);

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const onMediaChange = () => syncState();
    mediaQuery.addEventListener?.('change', onMediaChange);

    return () => {
      unsubscribe();
      mediaQuery.removeEventListener?.('change', onMediaChange);
    };
  }, []);

  return {
    canInstall,
    isInstalled,
    isIos: isIosSafari(),
    promptInstall: triggerPwaInstall,
  };
}
