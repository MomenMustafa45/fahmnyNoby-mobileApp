import {usePlayerStore} from '../store/playerStore';

export function playAudio(): void {
  usePlayerStore.getState().setStatus('playing');
}

export function pauseAudio(): void {
  usePlayerStore.getState().setStatus('paused');
}

export function togglePlayPause(): void {
  const {status, setStatus} = usePlayerStore.getState();
  setStatus(status === 'playing' ? 'paused' : 'playing');
}

export function seekAudioTo(seconds: number): void {
  usePlayerStore.getState().requestSeek(seconds);
}

export function seekAudioBy(delta: number): void {
  const {position, requestSeek} = usePlayerStore.getState();
  requestSeek(Math.max(0, position + delta));
}

export function isAudioPlaying(): boolean {
  return usePlayerStore.getState().status === 'playing';
}

/** Stops playback and clears the mini player. */
export function stopPlayback(): void {
  usePlayerStore.getState().reset();
}
