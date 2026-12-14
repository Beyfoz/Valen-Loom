import { useEffect, useState } from 'react';
import { getServerCapabilities } from '../services/serverCapabilities';

const localOnly = { online: false, devArt: false };

// No speculative prompt or generation requests. The server decides what is
// explicitly enabled, even if a preference from an older build is still set.
export function useOptionalFeatures() {
  const [capabilities, setCapabilities] = useState(localOnly);
  useEffect(() => {
    let current = true;
    const update = () => {
      if (!navigator.onLine) { setCapabilities(localOnly); return; }
      void getServerCapabilities().then(next => {
        if (current && navigator.onLine) setCapabilities(next);
      }).catch(() => { if (current) setCapabilities(localOnly); });
    };
    update();
    window.addEventListener('offline', update);
    window.addEventListener('online', update);
    return () => {
      current = false;
      window.removeEventListener('offline', update);
      window.removeEventListener('online', update);
    };
  }, []);
  return capabilities;
}
