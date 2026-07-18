import type {
  AuthTokens,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
} from '../api/types';
import type {AuthSessionResponse} from './authResponse';
import {apiClient} from './api';

export const authApi = {
  register: async (payload: RegisterRequest): Promise<AuthSessionResponse> => {
    const {data} = await apiClient.post<AuthSessionResponse>(
      '/auth/register',
      payload,
    );
    return data;
  },

  login: async (payload: LoginRequest): Promise<AuthSessionResponse> => {
    const {data} = await apiClient.post<AuthSessionResponse>(
      '/auth/login',
      payload,
    );
    return data;
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const {data} = await apiClient.post<AuthTokens>('/auth/refresh', {
      refreshToken,
    });
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  forgotPassword: async (payload: ForgotPasswordRequest): Promise<void> => {
    await apiClient.post('/auth/forgot-password', payload);
  },

  getGoogleAuthUrl: (): string => `${apiClient.defaults.baseURL}/auth/google`,

  getFacebookAuthUrl: (): string =>
    `${apiClient.defaults.baseURL}/auth/facebook`,
};
