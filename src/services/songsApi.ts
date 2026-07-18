import type {
  CreateSongRequest,
  PaginatedResult,
  RecordPlayRequest,
  ReactionRequest,
  ReactionType,
  SongDetailDto,
  SongsQueryParams,
  SongSummaryDto,
  UpdateSongRequest,
} from '../api/types';
import {apiClient} from './api';

export const songsApi = {
  list: async (
    params: SongsQueryParams = {},
  ): Promise<PaginatedResult<SongSummaryDto>> => {
    const {data} = await apiClient.get<PaginatedResult<SongSummaryDto>>(
      '/songs',
      {params},
    );
    return data;
  },

  getById: async (id: string): Promise<SongDetailDto> => {
    const {data} = await apiClient.get<SongDetailDto>(`/songs/${id}`);
    return data;
  },

  recordPlay: async (
    id: string,
    payload: RecordPlayRequest = {},
  ): Promise<void> => {
    await apiClient.post(`/songs/${id}/plays`, payload);
  },

  setReaction: async (
    id: string,
    type: ReactionType | null,
  ): Promise<void> => {
    const body: ReactionRequest = {type};
    await apiClient.post(`/songs/${id}/reaction`, body);
  },

  toggleFavorite: async (id: string): Promise<void> => {
    await apiClient.post(`/songs/${id}/favorite`);
  },

  getMyFavorites: async (
    params: SongsQueryParams = {},
  ): Promise<PaginatedResult<SongSummaryDto>> => {
    const {data} = await apiClient.get<PaginatedResult<SongSummaryDto>>(
      '/songs/favorites/me',
      {params},
    );
    return data;
  },

  getMySubmissions: async (
    params: SongsQueryParams = {},
  ): Promise<PaginatedResult<SongDetailDto>> => {
    const {data} = await apiClient.get<PaginatedResult<SongDetailDto>>(
      '/songs/submissions/me',
      {params},
    );
    return data;
  },

  create: async (payload: CreateSongRequest): Promise<SongDetailDto> => {
    const {data} = await apiClient.post<SongDetailDto>('/songs', payload);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateSongRequest,
  ): Promise<SongDetailDto> => {
    const {data} = await apiClient.patch<SongDetailDto>(
      `/songs/${id}`,
      payload,
    );
    return data;
  },
};
