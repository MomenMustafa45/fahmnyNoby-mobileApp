import type {
  PaginatedResult,
  SingerWithStatsDto,
  SingersQueryParams,
} from '../api/types';
import {apiClient} from './api';

export const singersApi = {
  list: async (
    params: SingersQueryParams = {},
  ): Promise<PaginatedResult<SingerWithStatsDto>> => {
    const {data} = await apiClient.get<PaginatedResult<SingerWithStatsDto>>(
      '/singers',
      {params},
    );
    return data;
  },

  getById: async (id: string): Promise<SingerWithStatsDto> => {
    const {data} = await apiClient.get<SingerWithStatsDto>(`/singers/${id}`);
    return data;
  },
};
