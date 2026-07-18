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

export async function playSong(song: SongDetailDto): Promise<void> {
  await loadSongInPlayer(song);
  usePlayerStore.getState().setStatus('playing');
}
