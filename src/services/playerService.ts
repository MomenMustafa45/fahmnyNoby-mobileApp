import type {SongDetailDto} from '../api/types';
import {usePlayerStore} from '../store/playerStore';
import {resolveMediaUrl} from '../utils/mediaUrl';

export async function loadSongInPlayer(song: SongDetailDto): Promise<void> {
  const url = resolveMediaUrl(song.audioUrl);
  if (!url) {
    throw new Error('Missing audio URL');
  }
  const store = usePlayerStore.getState();
  store.setPlayRecorded(false);
  store.setCurrentSong(song);
  store.setAudioUrl(url);
}

/** Loads audio only when the track changed; otherwise resumes without resetting position. */
export async function ensureSongPlaying(song: SongDetailDto): Promise<void> {
  const store = usePlayerStore.getState();
  const sameTrack =
    store.currentSong?.id === song.id &&
    store.audioUrl != null &&
    resolveMediaUrl(song.audioUrl) === store.audioUrl;

  if (sameTrack) {
    store.setCurrentSong(song);
    if (store.status !== 'playing') {
      store.setStatus('playing');
    }
    return;
  }

  await loadSongInPlayer(song);
  usePlayerStore.getState().setStatus('playing');
}

export async function playSong(song: SongDetailDto): Promise<void> {
  await ensureSongPlaying(song);
}
