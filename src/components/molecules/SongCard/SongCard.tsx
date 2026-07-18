import type {SongSummaryDto} from '../../../api/types';
import {SongTile} from '../SongTile/SongTile';

type Props = {
  song: SongSummaryDto;
  onPress: () => void;
  variant?: 'tile' | 'row';
};

/** List-style song card — delegates to SongTile for consistent visuals. */
export function SongCard({song, onPress, variant = 'row'}: Props) {
  return (
    <SongTile song={song} onPress={onPress} variant={variant} showPlayCount />
  );
}
