import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';

const STORAGE_KEY = '@fahmny_theme_preference';

export type ThemePreference = 'light' | 'dark' | 'system';

type ThemeState = {
  preference: ThemePreference;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setPreference: (preference: ThemePreference) => Promise<void>;
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  preference: 'system',
  isHydrated: false,

  hydrate: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (
        stored === 'light' ||
        stored === 'dark' ||
        stored === 'system'
      ) {
        set({preference: stored, isHydrated: true});
        return;
      }
    } catch {
      // ignore
    }
    set({isHydrated: true});
  },

  setPreference: async preference => {
    set({preference});
    await AsyncStorage.setItem(STORAGE_KEY, preference);
  },
}));
