import Config from 'react-native-config';

const rawHost = "http://192.168.1.17:3000";

export const API_HOST = rawHost.replace(/\/$/, '');
export const API_BASE_URL = `${API_HOST}/api/v1`;

export const OAUTH_DEEP_LINK_SCHEME = 'fahmnynoby';
export const OAUTH_CALLBACK_PATH = 'auth/callback';

export const DEFAULT_PAGE_SIZE = 20;
