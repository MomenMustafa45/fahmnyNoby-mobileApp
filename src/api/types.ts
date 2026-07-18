export type UserStatus =
  | 'active'
  | 'banned'
  | 'restricted_from_submitting';

export type SongStatus = 'pending' | 'approved' | 'rejected';

export type ReactionType = 'like' | 'dislike';

export type preferredLanguage = 'en' | 'ar';

export type AuthProvider = 'local' | 'google' | 'facebook';

export type NotificationType =
  | 'song_approved'
  | 'song_rejected'
  | 'general';

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string;
  error: string;
  path: string;
  timestamp: string;
}

export interface SingerSummaryDto {
  id: string;
  name: string;
  photoUrl: string | null;
}

export interface SingerWithStatsDto extends SingerSummaryDto {
  songCount: number;
  totalPlays: number;
}

export interface SongLineDto {
  id: string;
  order: number;
  arabicTranslation: string;
  arabicPronunciation: string;
  startTime: number | null;
  endTime: number | null;
}

export interface SongSummaryDto {
  id: string;
  title: string;
  status: SongStatus;
  coverImageUrl: string | null;
  audioUrl: string;
  singerName: string;
  durationSeconds: number | null;
  playCount: number;
  isFavorited?: boolean;
  userReaction?: ReactionType | null;
  singerId: string;
}

export interface SongDetailDto extends SongSummaryDto {
  lines: SongLineDto[];
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserPublicDto {
  id: string;
  email: string;
  name: string;
  photoUrl: string | null;
  status: UserStatus;
  preferredLanguage: preferredLanguage;
  authProvider: AuthProvider;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  songId: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface UpdateProfileRequest {
  name?: string;
  photoUrl?: string | null;
  preferredLanguage?: preferredLanguage;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface SongSubmissionLineInput {
  order: number;
  arabicTranslation: string;
  arabicPronunciation: string;
}

export interface CreateSongRequest {
  title: string;
  singerId: string;
  audioUrl: string;
  coverImageUrl?: string | null;
  lines: SongSubmissionLineInput[];
}

export interface UpdateSongRequest extends Partial<CreateSongRequest> {}

export interface PresignRequest {
  contentType: string;
  folder: 'audio' | 'images';
  extension: string;
}

export interface PresignResponse {
  uploadUrl: string;
  publicUrl: string;
}

export interface RecordPlayRequest {
  durationListened?: number;
}

export interface ReactionRequest {
  type: ReactionType | null;
}

export interface PushTokenRequest {
  token: string;
  platform: 'ios' | 'android';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface SongsQueryParams extends PaginationParams {
  search?: string;
  singerId?: string;
}

export interface SingersQueryParams extends PaginationParams {
  search?: string;
}
