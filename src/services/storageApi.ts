import type {PresignRequest, PresignResponse} from '../api/types';
import {apiClient} from './api';

export const storageApi = {
  presign: async (payload: PresignRequest): Promise<PresignResponse> => {
    const {data} = await apiClient.post<PresignResponse>(
      '/storage/presign',
      payload,
    );
    return data;
  },

  uploadToPresignedUrl: async (
    uploadUrl: string,
    fileUri: string,
    contentType: string,
  ): Promise<void> => {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {'Content-Type': contentType},
      body: blob,
    });
    if (!uploadResponse.ok) {
      throw new Error('Upload failed');
    }
  },
};
