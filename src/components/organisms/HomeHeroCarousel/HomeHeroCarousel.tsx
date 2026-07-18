import {useCallback, useEffect, useRef, useState} from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {Play} from 'lucide-react-native';
import type {SongSummaryDto} from '../../../api/types';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {Icon} from '../../atoms/Icon/Icon';
import {RemoteImage} from '../../atoms/RemoteImage/RemoteImage';
import {Text} from '../../atoms/Text/Text';

const HERO_INTERVAL_MS = 5000;

type Props = {
  songs: SongSummaryDto[];
  onPlay: (song: SongSummaryDto) => void;
};

export function HomeHeroCarousel({songs, onPlay}: Props) {
  const {colors, spacing, radii, shadows} = useAppTheme();
  const {heroSlideWidth, heroHeight} = useResponsiveLayout();
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);

  const slideCount = songs.length;
  const width = heroSlideWidth;

  const goTo = useCallback(
    (next: number) => {
      if (slideCount === 0) {
        return;
      }
      const wrapped = ((next % slideCount) + slideCount) % slideCount;
      setIndex(wrapped);
      scrollRef.current?.scrollTo({x: wrapped * width, animated: true});
    },
    [slideCount, width],
  );

  useEffect(() => {
    if (slideCount <= 1) {
      return;
    }
    const timer = setInterval(() => goTo(index + 1), HERO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [goTo, index, slideCount]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    setIndex(Math.round(x / width));
  };

  if (slideCount === 0) {
    return null;
  }

  return (
    <View style={[styles.wrap, {marginBottom: spacing.sm}]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast">
        {songs.map(song => (
          <Pressable
            key={song.id}
            onPress={() => onPlay(song)}
            style={[
              styles.slide,
              {
                width,
                height: heroHeight,
                borderRadius: radii.xl,
                backgroundColor: colors.surfaceMuted,
              },
              shadows.lg,
            ]}>
            <RemoteImage
              uri={song.coverImageUrl}
              width={width}
              height={heroHeight}
              borderRadius={radii.xl}
            />
            <View
              style={[
                styles.scrim,
                {borderRadius: radii.xl, backgroundColor: colors.overlay},
              ]}
            />
            <View style={styles.content}>
              <Text variant="heading" style={styles.heroTitle} numberOfLines={2}>
                {song.title}
              </Text>
              <Text style={{color: '#fff', opacity: 0.92}} numberOfLines={1}>
                {song.singerName}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => onPlay(song)}
                style={[
                  styles.playFab,
                  {backgroundColor: colors.primary, marginTop: spacing.md},
                ]}>
                <Icon icon={Play} size={22} color={colors.textInverse} />
                <Text style={{color: colors.textInverse, fontWeight: '600'}}>
                  Play
                </Text>
              </Pressable>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      {slideCount > 1 ? (
        <View style={styles.dots}>
          {songs.map((s, i) => (
            <View
              key={s.id}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === index ? colors.primary : colors.borderStrong,
                  width: i === index ? 18 : 6,
                },
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  slide: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    opacity: 0.5,
  },
  content: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
  },
  heroTitle: {
    color: '#fff',
  },
  playFab: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
