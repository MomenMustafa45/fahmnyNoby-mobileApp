import {useMemo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {Heart, Play} from 'lucide-react-native';
import type {SongSummaryDto} from '../../../api/types';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {Icon} from '../../atoms/Icon/Icon';
import {RemoteImage} from '../../atoms/RemoteImage/RemoteImage';
import {Text} from '../../atoms/Text/Text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  song: SongSummaryDto;
  onPress: () => void;
  variant?: 'tile' | 'row' | 'favorite';
  showPlayCount?: boolean;
};

export function SongTile({
  song,
  onPress,
  variant = 'tile',
  showPlayCount = true,
}: Props) {
  const {colors, radii, spacing, shadows} = useAppTheme();
  const {songTileWidth, songTileCoverSize, listCoverSize} = useResponsiveLayout();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const rowCover = useMemo(
    () => clampSize(listCoverSize, 56, 88),
    [listCoverSize],
  );

  if (variant === 'favorite') {
    const cardWidth = 148;
    const coverH = 100;
    return (
      <AnimatedPressable
        onPress={onPress}
        style={[
          styles.favoriteWrap,
          {width: cardWidth},
          shadows.sm,
          animatedStyle,
          {backgroundColor: colors.surface, borderRadius: radii.lg},
        ]}>
        <View style={{borderRadius: radii.lg, overflow: 'hidden'}}>
          <RemoteImage uri={song.coverImageUrl} width={cardWidth} height={coverH} borderRadius={0} />
          <View style={styles.heartBadge}>
            <Icon icon={Heart} size={16} color="#EF4444" />
          </View>
        </View>
        <View style={{padding: spacing.sm}}>
          <Text numberOfLines={1} style={{fontWeight: '700', fontSize: 14}}>
            {song.title}
          </Text>
          <Text variant="caption" numberOfLines={1} muted>
            {song.singerName}
          </Text>
        </View>
      </AnimatedPressable>
    );
  }

  if (variant === 'row') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.98, {damping: 15});
        }}
        onPressOut={() => {
          scale.value = withSpring(1, {damping: 15});
        }}
        style={[
          styles.row,
          animatedStyle,
          shadows.sm,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: StyleSheet.hairlineWidth,
            borderRadius: radii.lg,
          },
        ]}>
        <RemoteImage uri={song.coverImageUrl} size={rowCover} borderRadius={radii.md} />
        <View style={styles.rowMeta}>
          <Text numberOfLines={2} style={styles.rowTitle}>
            {song.title}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {song.singerName}
          </Text>
          {showPlayCount && song.playCount > 0 ? (
            <Text variant="caption" muted>
              {formatPlays(song.playCount)}
            </Text>
          ) : null}
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96, {damping: 14});
      }}
      onPressOut={() => {
        scale.value = withSpring(1, {damping: 14});
      }}
      style={[styles.tile, {width: songTileWidth}, animatedStyle]}>
      <View style={[styles.coverWrap, shadows.md]}>
        <RemoteImage
          uri={song.coverImageUrl}
          size={songTileCoverSize}
          borderRadius={radii.md}
        />
        <View style={[styles.playOverlay, {borderRadius: radii.md}]}>
          <View style={[styles.playBtn, {backgroundColor: colors.primary}]}>
            <Icon icon={Play} size={20} color={colors.textInverse} />
          </View>
        </View>
      </View>
      <Text numberOfLines={2} style={[styles.tileTitle, {marginTop: spacing.sm}]}>
        {song.title}
      </Text>
      <Text variant="caption" numberOfLines={1}>
        {song.singerName}
      </Text>
    </AnimatedPressable>
  );
}

function clampSize(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatPlays(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M plays`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K plays`;
  }
  return `${count} plays`;
}

const styles = StyleSheet.create({
  tile: {
    marginRight: 12,
  },
  favoriteWrap: {
    marginRight: 14,
    overflow: 'hidden',
  },
  heartBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  coverWrap: {
    position: 'relative',
  },
  playOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  tileTitle: {
    fontWeight: '600',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    marginBottom: 8,
  },
  rowMeta: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    minWidth: 0,
  },
  rowTitle: {
    fontWeight: '600',
  },
});
