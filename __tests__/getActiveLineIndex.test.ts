import {
  getActiveLineIndex,
  getSyncedLines,
  type SyncedLine,
} from '../src/utils/getActiveLineIndex';
import type {SongLineDto} from '../src/api/types';

const lines: SongLineDto[] = [
  {
    id: '1',
    order: 1,
    arabicTranslation: 'a',
    arabicPronunciation: 'a',
    startTime: 0,
    endTime: 5,
  },
  {
    id: '2',
    order: 2,
    arabicTranslation: 'b',
    arabicPronunciation: 'b',
    startTime: 5,
    endTime: 10,
  },
];

describe('getActiveLineIndex', () => {
  const synced: SyncedLine[] = getSyncedLines(lines);

  it('returns active line for position inside range', () => {
    expect(getActiveLineIndex(synced, 2)).toBe(0);
    expect(getActiveLineIndex(synced, 7)).toBe(1);
  });

  it('returns -1 between lines', () => {
    expect(getActiveLineIndex(synced, 10)).toBe(-1);
  });

  it('returns -1 before first line when gaps exist', () => {
    const gapLines = getSyncedLines([
      {...lines[0], startTime: 2, endTime: 5},
      lines[1],
    ]);
    expect(getActiveLineIndex(gapLines, 1)).toBe(-1);
  });
});
