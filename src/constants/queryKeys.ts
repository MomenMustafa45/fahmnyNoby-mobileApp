export const queryKeys = {
  songs: (params: Record<string, unknown> = {}) => ['songs', params] as const,
  song: (id: string) => ['song', id] as const,
  singers: (params: Record<string, unknown> = {}) =>
    ['singers', params] as const,
  singer: (id: string) => ['singer', id] as const,
  favorites: (params: Record<string, unknown> = {}) =>
    ['favorites', params] as const,
  submissions: (params: Record<string, unknown> = {}) =>
    ['submissions', params] as const,
  notifications: (params: Record<string, unknown> = {}) =>
    ['notifications', params] as const,
  me: ['me'] as const,
};
