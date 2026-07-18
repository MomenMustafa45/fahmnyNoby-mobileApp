import {create} from 'zustand';
import type {SongDetailDto} from '../api/types';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'buffering';

type PlayerState = {
  currentSong: SongDetailDto | null;
  audioUrl: string | null;
  status: PlayerStatus;
  position: number;
  duration: number;
  pendingSeek: number | null;
  isStalled: boolean;
  playRecorded: boolean;
  setCurrentSong: (song: SongDetailDto | null) => void;
  setAudioUrl: (url: string | null) => void;
  setStatus: (status: PlayerStatus) => void;
  setPosition: (position: number) => void;
  setDuration: (duration: number) => void;
  requestSeek: (position: number) => void;
  clearPendingSeek: () => void;
  setIsStalled: (stalled: boolean) => void;
  setPlayRecorded: (recorded: boolean) => void;
  reset: () => void;
};

export const usePlayerStore = create<PlayerState>(set => ({
  currentSong: null,
  audioUrl: null,
  status: 'idle',
  position: 0,
  duration: 0,
  pendingSeek: null,
  isStalled: false,
  playRecorded: false,
  setCurrentSong: currentSong => set({currentSong}),
  setAudioUrl: audioUrl => set({audioUrl, position: 0, duration: 0}),
  setStatus: status => set({status}),
  setPosition: position => set({position}),
  setDuration: duration => set({duration}),
  requestSeek: position =>
    set({pendingSeek: position, position: Math.max(0, position)}),
  clearPendingSeek: () => set({pendingSeek: null}),
  setIsStalled: isStalled => set({isStalled}),
  setPlayRecorded: playRecorded => set({playRecorded}),
  reset: () =>
    set({
      currentSong: null,
      audioUrl: null,
      status: 'idle',
      position: 0,
      duration: 0,
      pendingSeek: null,
      isStalled: false,
      playRecorded: false,
    }),
}));
