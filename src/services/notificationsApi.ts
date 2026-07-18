import type {NotificationDto, PaginatedResult, PaginationParams} from '../api/types';
import {apiClient} from './api';

export const notificationsApi = {
  list: async (
    params: PaginationParams = {},
  ): Promise<PaginatedResult<NotificationDto>> => {
    const {data} = await apiClient.get<PaginatedResult<NotificationDto>>(
      '/notifications',
      {params},
    );
    return data;
  },

  markRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  markAllRead: async (): Promise<void> => {
    await apiClient.post('/notifications/read-all');
  },
};
