import React, { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const Installation = React.createContext<(() => Promise<void>) | null>(null);

// beforeinstallprompt can fire long before the player visits Settings.
// Capture it once at the app root, but never put a prompt over the story.
export const InstallationProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return;
    setDeferredPrompt(null); // browser prompts are single-use, even on dismissal
    try {
      await deferredPrompt.prompt();
      if ((await deferredPrompt.userChoice).outcome === 'accepted') setIsInstalled(true);
    } catch {
      // The browser may have revoked an invitation while the drawer was open.
      // Wait for a fresh beforeinstallprompt event instead of retrying.
    }
  };

  return (
    <Installation.Provider value={!isInstalled && deferredPrompt ? install : null}>
      {children}
    </Installation.Provider>
  );
};

export const PWAInstallButton: React.FC = () => {
  const install = React.useContext(Installation);
  if (!install) return null;
  return (
    <button type="button" onClick={install} className="loom-install">
      <Download size={18} />Установить Vaelen Loom на устройство
    </button>
  );
};

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <span className="loom-offline" role="status" title="Офлайн-режим: используются встроенные ресурсы и кэш">
      <WifiOff size={16} aria-hidden="true" />
      <span>Офлайн</span>
      <span className="sr-only">Офлайн-режим: используются встроенные ресурсы и кэш</span>
    </span>
  );
};
