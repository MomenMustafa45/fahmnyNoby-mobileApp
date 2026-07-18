import {useEffect, useMemo, useRef, useState} from 'react';
import {usePlayerStore} from '../store/playerStore';
import {
  getActiveLineIndex,
  getSyncedLines,
} from '../utils/getActiveLineIndex';
import type {SongLineDto} from '../api/types';

export function usePlaybackLineSync(lines: SongLineDto[] | undefined) {
  const position = usePlayerStore(s => s.position);
  const duration = usePlayerStore(s => s.duration);
  const [activeIndex, setActiveIndex] = useState(-1);
  const lastIndexRef = useRef(-1);
  const [manualScroll, setManualScroll] = useState(false);
  const manualTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sortedLines = useMemo(
    () => (lines ? [...lines].sort((a, b) => a.order - b.order) : []),
    [lines],
  );

  const syncedLines = useMemo(
    () => (lines ? getSyncedLines(lines) : []),
    [lines],
  );

  useEffect(() => {
    const nextIndex = getActiveLineIndex(syncedLines, position);
    if (nextIndex !== lastIndexRef.current) {
      lastIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
    }
  }, [position, syncedLines]);

  const onUserScroll = () => {
    setManualScroll(true);
    if (manualTimeoutRef.current) {
      clearTimeout(manualTimeoutRef.current);
    }
    manualTimeoutRef.current = setTimeout(() => {
      setManualScroll(false);
    }, 4000);
  };

  const resumeAutoScroll = () => {
    setManualScroll(false);
  };

  const mappedActiveIndex =
    activeIndex >= 0 && syncedLines[activeIndex]
      ? sortedLines.findIndex(l => l.id === syncedLines[activeIndex].id)
      : -1;

  return {
    sortedLines,
    activeIndex: mappedActiveIndex,
    autoScrollEnabled: !manualScroll,
    onUserScroll,
    resumeAutoScroll,
    position,
    duration,
  };
}
