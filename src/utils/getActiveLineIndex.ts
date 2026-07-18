import type {SongLineDto} from '../api/types';

export type SyncedLine = SongLineDto & {
  startTime: number;
  endTime: number;
};

export function getSyncedLines(lines: SongLineDto[]): SyncedLine[] {
  return [...lines]
    .sort((a, b) => a.order - b.order)
    .filter(
      (line): line is SyncedLine =>
        line.startTime != null &&
        line.endTime != null &&
        line.endTime > line.startTime,
    );
}

/**
 * Returns the index in `syncedLines` for the line active at `positionSeconds`,
 * or -1 when between lines / before first / after last.
 */
export function getActiveLineIndex(
  syncedLines: SyncedLine[],
  positionSeconds: number,
): number {
  if (syncedLines.length === 0) {
    return -1;
  }

  let low = 0;
  let high = syncedLines.length - 1;
  let result = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const line = syncedLines[mid];
    if (positionSeconds < line.startTime) {
      high = mid - 1;
    } else if (positionSeconds >= line.endTime) {
      low = mid + 1;
    } else {
      result = mid;
      break;
    }
  }

  return result;
}
