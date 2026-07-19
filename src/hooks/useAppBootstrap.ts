import {useEffect, useState} from 'react';
import {useAuthStore} from '../store/authStore';
import {useThemeStore} from '../store/themeStore';

/**
 * Runs auth + theme hydration in parallel once at startup.
 */
export function useAppBootstrap() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await Promise.all([
        useAuthStore.getState().hydrate(),
        useThemeStore.getState().hydrate(),
      ]);
      if (!cancelled) {
        setIsReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return {isReady};
}
