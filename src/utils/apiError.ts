import type {AxiosError} from 'axios';
import type {ApiErrorBody} from '../api/types';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ApiErrorBody>;
  const message = axiosError.response?.data?.message;
  if (typeof message === 'string' && message.length > 0) {
    return message;
  }
  if (axiosError.message) {
    return axiosError.message;
  }
  return fallback;
}
