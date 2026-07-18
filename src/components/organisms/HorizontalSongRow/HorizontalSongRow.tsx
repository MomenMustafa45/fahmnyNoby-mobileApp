import {ScrollView, StyleSheet, View} from 'react-native';
import type {SongSummaryDto} from '../../../api/types';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {SectionHeader} from '../../molecules/SectionHeader/SectionHeader';
import {SongTile} from '../../molecules/SongTile/SongTile';

type Props = {
  title: string;
  songs: SongSummaryDto[];
  onSongPress: (song: SongSummaryDto) => void;
  onSeeAll?: () => void;
  seeAllLabel?: string;
};

export function HorizontalSongRow({
  title,
  songs,
  onSongPress,
  onSeeAll,
  seeAllLabel,
}: Props) {
  const {spacing} = useAppTheme();

  if (songs.length === 0) {
    return null;
  }

  return (
    <View>
      <SectionHeader
        title={title}
        onSeeAll={onSeeAll}
        seeAllLabel={seeAllLabel}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: spacing.sm,
        }}>
        {songs.map(song => (
          <SongTile
            key={song.id}
            song={song}
            onPress={() => onSongPress(song)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({});
