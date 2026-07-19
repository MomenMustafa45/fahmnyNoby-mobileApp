import {Platform} from 'react-native';
import {useEffect} from 'react';
import messaging from '@react-native-firebase/messaging';
import {usersApi} from '../services/usersApi';
import {useAuthStore} from '../store/authStore';

export function usePushTokenRegistration(enabled: boolean) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  useEffect(() => {
    if (!enabled || !isAuthenticated) {
      return;
    }

    void (async () => {
      try {
        await messaging().requestPermission();
        const token = await messaging().getToken();
        await usersApi.registerPushToken({
          token,
          platform: Platform.OS === 'ios' ? 'ios' : 'android',
        });
      } catch {
        // Firebase may be unconfigured in local dev
      }
    })();
  }, [enabled, isAuthenticated]);
}
