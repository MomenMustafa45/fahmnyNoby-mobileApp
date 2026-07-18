import type {PresignRequest} from '../api/types';

export function buildPresignRequest(
  filename: string,
  contentType: string,
  folder: PresignRequest['folder'],
): PresignRequest {
  const fromName = filename.includes('.')
    ? filename.split('.').pop()?.toLowerCase()
    : undefined;

  const fromMime: Record<string, string> = {
    'audio/mpeg': 'mp3',
    'audio/mp3': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/wav': 'wav',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  const extension =
    fromName && fromName.length > 0
      ? fromName
      : (fromMime[contentType.toLowerCase()] ?? 'bin');

  return {
    contentType,
    folder,
    extension,
  };
}
