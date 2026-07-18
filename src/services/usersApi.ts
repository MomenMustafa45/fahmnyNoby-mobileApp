import type {
  ChangePasswordRequest,
  PushTokenRequest,
  UpdateProfileRequest,
  UserPublicDto,
} from '../api/types';
import {apiClient} from './api';

export const usersApi = {
  getMe: async (): Promise<UserPublicDto> => {
    const {data} = await apiClient.get<UserPublicDto>('/users/me');
    return data;
  },

  updateMe: async (payload: UpdateProfileRequest): Promise<UserPublicDto> => {
    const {data} = await apiClient.patch<UserPublicDto>('/users/me', payload);
    return data;
  },

  changePassword: async (payload: ChangePasswordRequest): Promise<void> => {
    await apiClient.post('/users/me/password', payload);
  },

  registerPushToken: async (payload: PushTokenRequest): Promise<void> => {
    await apiClient.post('/users/me/push-token', payload);
  },

  deleteAccount: async (): Promise<void> => {
    await apiClient.delete('/users/me');
  },
};
