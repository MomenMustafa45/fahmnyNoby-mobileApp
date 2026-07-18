import axios, {type AxiosError, type InternalAxiosRequestConfig} from 'axios';
import {API_BASE_URL} from '../constants/config';
import {useAuthStore} from '../store/authStore';
import {authApi} from './authApi';
import {
  mapApiUserToPublic,
  normalizeAuthResponse,
} from './authResponse';

type RetryConfig = InternalAxiosRequestConfig & {_retry?: boolean};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {'Content-Type': 'application/json'},
});

apiClient.interceptors.request.use(config => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) {
    return null;
  }
  const tokens = await authApi.refresh(refreshToken);
  await useAuthStore.getState().setTokens(tokens.accessToken, tokens.refreshToken);
  return tokens.accessToken;
}

apiClient.interceptors.response.use(
  response => {
    const url = response.config.url ?? '';
    if (url.includes('/auth/')) {
      response.data = normalizeAuthResponse(response.data, url);
    } else if (
      url.endsWith('/users/me') &&
      response.config.method?.toLowerCase() === 'get'
    ) {
      response.data = mapApiUserToPublic(response.data);
    } else if (
      url.endsWith('/users/me') &&
      ['patch', 'put'].includes(response.config.method?.toLowerCase() ?? '')
    ) {
      response.data = mapApiUserToPublic(response.data);
    }
    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/auth/login') &&
      !original.url?.includes('/auth/register') &&
      !original.url?.includes('/auth/refresh')
    ) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        if (!newToken) {
          await useAuthStore.getState().logout();
          return Promise.reject(error);
        }
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      } catch {
        await useAuthStore.getState().logout();
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  },
);
