import {Pressable, StyleSheet, View} from 'react-native';
import type {SongSummaryDto} from '../../../api/types';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {RemoteImage} from '../../atoms/RemoteImage/RemoteImage';
import {Text} from '../../atoms/Text/Text';

const ACCENT_STRIP = ['#5055E5', '#22C55E', '#EAB308', '#EC4899'] as const;

type Props = {
  song: SongSummaryDto;
  onPress: () => void;
  accentIndex?: number;
};

export function ContinueListeningCard({song, onPress, accentIndex = 0}: Props) {
  const {radii, shadows} = useAppTheme();
  const stripColor = ACCENT_STRIP[accentIndex % ACCENT_STRIP.length];
  const width = 200;
  const height = 120;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.wrap,
        shadows.md,
        {width, opacity: pressed ? 0.92 : 1},
      ]}>
      <View style={[styles.imageWrap, {borderRadius: radii.lg, overflow: 'hidden'}]}>
        <RemoteImage uri={song.coverImageUrl} width={width} height={height} borderRadius={0} />
        <View style={styles.nameOverlay}>
          <Text numberOfLines={1} style={styles.overlayText}>
            {song.singerName}
          </Text>
        </View>
        <View style={[styles.strip, {backgroundColor: stripColor}]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginRight: 14,
  },
  imageWrap: {
    position: 'relative',
  },
  nameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  overlayText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
  },
  strip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
});
