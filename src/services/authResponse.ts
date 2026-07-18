import type {
  AuthProvider,
  AuthTokens,
  preferredLanguage,
  UserPublicDto,
  UserStatus,
} from '../api/types';

export type AuthSessionResponse = {
  user: UserPublicDto;
  accessToken: string;
  refreshToken: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function mapApiUserToPublic(raw: unknown): UserPublicDto {
  if (!isRecord(raw)) {
    throw new Error('Invalid user payload');
  }

  const linkedProviders = raw.linkedProviders;
  let authProvider: AuthProvider = 'local';
  if (Array.isArray(linkedProviders) && linkedProviders.length > 0) {
    const first = String(linkedProviders[0]);
    if (first === 'google' || first === 'facebook') {
      authProvider = first;
    }
  } else if (raw.authProvider === 'google' || raw.authProvider === 'facebook') {
    authProvider = raw.authProvider;
  }

  const preferredLanguage = (raw.preferredLanguage ??
    raw.uiLanguage ??
    'en') as preferredLanguage;

  return {
    id: String(raw.id),
    email: String(raw.email),
    name: String(raw.name),
    photoUrl: (raw.avatarUrl ?? raw.photoUrl ?? null) as string | null,
    status: raw.status as UserStatus,
    preferredLanguage,
    authProvider,
    createdAt: String(raw.createdAt),
  };
}

function unwrapTokens(raw: unknown): AuthTokens | null {
  if (!isRecord(raw)) {
    return null;
  }

  if (
    typeof raw.accessToken === 'string' &&
    typeof raw.refreshToken === 'string'
  ) {
    return {
      accessToken: raw.accessToken,
      refreshToken: raw.refreshToken,
    };
  }

  if (isRecord(raw.tokens)) {
    const nested = raw.tokens;
    if (
      typeof nested.accessToken === 'string' &&
      typeof nested.refreshToken === 'string'
    ) {
      return {
        accessToken: nested.accessToken,
        refreshToken: nested.refreshToken,
      };
    }
  }

  return null;
}

/** Normalizes login/register payloads to `{ user, accessToken, refreshToken }`. */
export function normalizeAuthSession(raw: unknown): AuthSessionResponse {
  if (!isRecord(raw)) {
    throw new Error('Invalid auth session payload');
  }

  const tokens = unwrapTokens(raw);
  if (!tokens) {
    throw new Error('Auth response missing tokens');
  }

  const userRaw = raw.user;
  if (!userRaw) {
    throw new Error('Auth response missing user');
  }

  return {
    user: mapApiUserToPublic(userRaw),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/** Normalizes refresh (and similar) payloads to flat token pair. */
export function normalizeAuthTokens(raw: unknown): AuthTokens {
  const tokens = unwrapTokens(raw);
  if (!tokens) {
    throw new Error('Invalid auth tokens payload');
  }
  return tokens;
}

export function normalizeAuthResponse(
  raw: unknown,
  url: string,
): unknown {
  if (!url.includes('/auth/')) {
    return raw;
  }

  if (url.includes('/auth/login') || url.includes('/auth/register')) {
    return normalizeAuthSession(raw);
  }

  if (url.includes('/auth/refresh')) {
    return normalizeAuthTokens(raw);
  }

  return raw;
}
