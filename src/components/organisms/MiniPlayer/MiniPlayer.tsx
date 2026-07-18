import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Pressable, StyleSheet, View} from 'react-native';
import {Pause, Play, X} from 'lucide-react-native';
import {
  stopPlayback,
  togglePlayPause,
} from '../../../services/audioPlayerControls';
import {usePlayerStore} from '../../../store/playerStore';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {RemoteImage} from '../../atoms/RemoteImage/RemoteImage';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';
import type {RootStackParamList} from '../../../navigation/types';

export function MiniPlayer() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const song = usePlayerStore(s => s.currentSong);
  const status = usePlayerStore(s => s.status);
  const position = usePlayerStore(s => s.position);
  const duration = usePlayerStore(s => s.duration);
  const {colors, spacing, radii, shadows, layout} = useAppTheme();

  if (!song) {
    return null;
  }

  const isPlaying = status === 'playing';
  const progress =
    duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;

  return (
    <View
      style={[
        styles.bar,
        shadows.md,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          minHeight: layout.miniPlayerHeight,
        },
      ]}>
      <View style={[styles.progressTrack, {backgroundColor: colors.border}]}>
        <View
          style={[
            styles.progressFill,
            {width: `${progress * 100}%`, backgroundColor: colors.primary},
          ]}
        />
      </View>
      <Pressable
        style={({pressed}) => [
          styles.row,
          {paddingHorizontal: spacing.md, paddingVertical: spacing.sm, opacity: pressed ? 0.96 : 1},
        ]}
        onPress={() => navigation.navigate('SongPlayer', {songId: song.id})}>
        <RemoteImage uri={song.coverImageUrl} size={48} borderRadius={radii.sm} />
        <View style={styles.meta}>
          <Text numberOfLines={1} style={styles.title}>
            {song.title}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {song.singerName}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Play or pause"
          hitSlop={8}
          onPress={e => {
            e.stopPropagation();
            togglePlayPause();
          }}
          style={({pressed}) => [
            styles.controlBtn,
            {
              backgroundColor: colors.surfaceMuted,
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Icon
            icon={isPlaying ? Pause : Play}
            size={22}
            color={colors.primary}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close player"
          hitSlop={8}
          onPress={e => {
            e.stopPropagation();
            stopPlayback();
          }}
          style={({pressed}) => [
            styles.controlBtn,
            {
              backgroundColor: colors.surfaceMuted,
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Icon icon={X} size={22} color={colors.textSecondary} />
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  progressTrack: {
    height: 3,
    width: '100%',
  },
  progressFill: {
    height: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  meta: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
});
