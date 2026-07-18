import {create} from 'zustand';
import type {UserPublicDto} from '../api/types';
import {clearTokens, loadTokens, saveTokens} from '../services/tokenStorage';
import {usersApi} from '../services/usersApi';
import {authApi} from '../services/authApi';
import {applyUiLanguage} from '../utils/rtl';

type AuthState = {
  user: UserPublicDto | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  isBanned: boolean;
  isRestrictedFromSubmitting: boolean;
  hydrate: () => Promise<void>;
  setSession: (
    user: UserPublicDto,
    accessToken: string,
    refreshToken: string,
  ) => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,
  isAuthenticated: false,
  isGuest: true,
  isBanned: false,
  isRestrictedFromSubmitting: false,

  hydrate: async () => {
    try {
      const tokens = await loadTokens();
      if (!tokens) {
        set({isHydrated: true, isGuest: true});
        return;
      }
      set({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
      const user = await usersApi.getMe();
      if (user.status === 'banned') {
        await clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isGuest: true,
          isBanned: true,
          isRestrictedFromSubmitting: false,
          isHydrated: true,
        });
        return;
      }
      applyUiLanguage(user.preferredLanguage);
      set({
        user,
        isAuthenticated: true,
        isGuest: false,
        isBanned: false,
        isRestrictedFromSubmitting:
          user.status === 'restricted_from_submitting',
        isHydrated: true,
      });
    } catch {
      await clearTokens();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isGuest: true,
        isHydrated: true,
      });
    }
  },

  setSession: async (user, accessToken, refreshToken) => {
    await saveTokens(accessToken, refreshToken);
    applyUiLanguage(user.preferredLanguage);
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
      isGuest: false,
      isBanned: user.status === 'banned',
      isRestrictedFromSubmitting:
        user.status === 'restricted_from_submitting',
    });
  },

  setTokens: async (accessToken, refreshToken) => {
    await saveTokens(accessToken, refreshToken);
    set({accessToken, refreshToken});
  },

  refreshUser: async () => {
    const user = await usersApi.getMe();
    if (user.status === 'banned') {
      await get().logout();
      set({isBanned: true});
      return;
    }
    applyUiLanguage(user.preferredLanguage);
    set({
      user,
      isRestrictedFromSubmitting:
        user.status === 'restricted_from_submitting',
    });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Best-effort server logout
    }
    await clearTokens();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isGuest: true,
      isBanned: false,
      isRestrictedFromSubmitting: false,
    });
  },
}));
