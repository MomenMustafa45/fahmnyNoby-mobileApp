import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {useCallback, useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {useTranslation} from 'react-i18next';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import {Heart, Share2, ThumbsDown, ThumbsUp} from 'lucide-react-native';
import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg';
import {PlaybackSeekBar} from '../../components/molecules/PlaybackSeekBar/PlaybackSeekBar';
import {PlayerControls} from '../../components/molecules/PlayerControls/PlayerControls';
import {Button} from '../../components/atoms/Button/Button';
import {RemoteImage} from '../../components/atoms/RemoteImage/RemoteImage';
import {Text} from '../../components/atoms/Text/Text';
import {Icon} from '../../components/atoms/Icon/Icon';
import {DualSyncedLineList} from '../../components/organisms/DualSyncedLineList/DualSyncedLineList';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {usePlaybackLineSync} from '../../hooks/usePlaybackLineSync';
import {useRequireAuth} from '../../hooks/useRequireAuth';
import {ensureSongPlaying} from '../../services/playerService';
import {
  pauseAudio,
  playAudio,
  seekAudioBy,
  seekAudioTo,
} from '../../services/audioPlayerControls';
import {songsApi} from '../../services/songsApi';
import {usePlayerStore} from '../../store/playerStore';
import {getApiErrorMessage} from '../../utils/apiError';
import {getSyncedLines} from '../../utils/getActiveLineIndex';
import type {RootStackParamList} from '../../navigation/types';
import type {SongLineDto, ReactionType} from '../../api/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SongPlayer'>;

export function SongPlayerScreen({route, navigation}: Props) {
  const {songId} = route.params;
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {width: windowWidth} = useWindowDimensions();
  const {colors, spacing, radii} = useAppTheme();
  const {horizontalPadding, contentMaxWidth} = useResponsiveLayout();
  const requireAuth = useRequireAuth();
  const queryClient = useQueryClient();
  const playbackStatus = usePlayerStore(s => s.status);
  const playRecorded = usePlayerStore(s => s.playRecorded);
  const setPlayRecorded = usePlayerStore(s => s.setPlayRecorded);
  const setIsStalled = usePlayerStore(s => s.setIsStalled);
  const isStalled = usePlayerStore(s => s.isStalled);
  const listenStartRef = useRef<number | null>(null);
  const mountedSongIdRef = useRef(songId);
  const favScale = useSharedValue(1);

  const contentWidth = Math.min(windowWidth, contentMaxWidth);
  const coverWidth = contentWidth - horizontalPadding * 2;
  const coverHeight = Math.round(coverWidth * 0.72);

  const songQuery = useQuery({
    queryKey: queryKeys.song(songId),
    queryFn: () => songsApi.getById(songId),
    staleTime: 5 * 60 * 1000,
  });

  const song = songQuery.data;
  const lineSync = usePlaybackLineSync(song?.lines);

  useEffect(() => {
    mountedSongIdRef.current = songId;
    listenStartRef.current = null;
    setPlayRecorded(false);
  }, [songId, setPlayRecorded]);

  useEffect(() => {
    if (!song) {
      return;
    }
    void ensureSongPlaying(song).catch(() => {
      Toast.show({type: 'error', text1: t('common.error')});
    });
  }, [song?.id, song, t]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsStalled(state.isConnected === false);
    });
    return unsubscribe;
  }, [setIsStalled]);

  useEffect(() => {
    if (playbackStatus !== 'playing' || playRecorded) {
      return;
    }
    const timer = setTimeout(() => {
      if (mountedSongIdRef.current !== songId) {
        return;
      }
      void songsApi.recordPlay(songId);
      setPlayRecorded(true);
      listenStartRef.current = Date.now();
    }, 3000);
    return () => clearTimeout(timer);
  }, [playbackStatus, playRecorded, setPlayRecorded, songId]);

  useEffect(() => {
    return () => {
      const start = listenStartRef.current;
      if (start && mountedSongIdRef.current === songId) {
        const durationListened = (Date.now() - start) / 1000;
        if (durationListened > 1) {
          void songsApi.recordPlay(songId, {durationListened});
        }
      }
    };
  }, [songId]);

  const invalidateSong = () => {
    void queryClient.invalidateQueries({queryKey: queryKeys.song(songId)});
  };

  const favoriteMutation = useMutation({
    mutationFn: () => songsApi.toggleFavorite(songId),
    onSuccess: () => {
      favScale.value = withSequence(
        withSpring(1.25, {damping: 8}),
        withSpring(1, {damping: 12}),
      );
      invalidateSong();
    },
    onError: error =>
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      }),
  });

  const reactionMutation = useMutation({
    mutationFn: (type: ReactionType | null) => songsApi.setReaction(songId, type),
    onSuccess: invalidateSong,
    onError: error =>
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      }),
  });

  const onLinePress = useCallback(
    (line: SongLineDto) => {
      const synced = getSyncedLines(song?.lines ?? []);
      const syncedLine = synced.find(l => l.id === line.id);
      if (syncedLine) {
        seekAudioTo(syncedLine.startTime);
      }
    },
    [song?.lines],
  );

  const seekTo = useCallback((seconds: number) => {
    seekAudioTo(Math.max(0, seconds));
  }, []);

  const togglePlay = () => {
    if (playbackStatus === 'playing' || playbackStatus === 'buffering') {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  const isPlaying =
    playbackStatus === 'playing' || playbackStatus === 'buffering';

  const favAnimStyle = useAnimatedStyle(() => ({
    transform: [{scale: favScale.value}],
  }));

  if (songQuery.isLoading || !song) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text muted style={{marginTop: spacing.md}}>
          {t('common.loading')}
        </Text>
      </View>
    );
  }

  const userReaction = song.userReaction ?? null;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}>
      <View
        style={[
          styles.content,
          {maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding},
        ]}>
        <View style={[styles.hero, {width: coverWidth, height: coverHeight, borderRadius: radii.xl}]}>
          <RemoteImage
            uri={song.coverImageUrl}
            width={coverWidth}
            height={coverHeight}
            borderRadius={radii.xl}
          />
          <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="playerScrim" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#000" stopOpacity="0.05" />
                <Stop offset="55%" stopColor="#000" stopOpacity="0.15" />
                <Stop offset="100%" stopColor="#000" stopOpacity="0.72" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#playerScrim)" />
          </Svg>

          <View style={styles.heroTopRow}>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => requireAuth(() => favoriteMutation.mutate())}>
              <Animated.View style={favAnimStyle}>
                <Icon
                  icon={Heart}
                  size={24}
                  color={song.isFavorited ? '#F87171' : colors.textInverse}
                />
              </Animated.View>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8}>
              <Icon icon={Share2} size={22} color={colors.textInverse} />
            </Pressable>
          </View>

          <View style={styles.heroMeta}>
            <Text variant="heading" style={styles.heroTitle} numberOfLines={2}>
              {song.title}
            </Text>
            <Pressable
              onPress={() =>
                navigation.navigate('SingerProfile', {singerId: song.singerId})
              }>
              <Text style={styles.heroArtist} numberOfLines={1}>
                {song.singerName}
              </Text>
            </Pressable>
          </View>

          <View style={styles.heroSeek}>
            <PlaybackSeekBar
              variant="onDark"
              position={lineSync.position}
              duration={lineSync.duration}
              onSeek={seekTo}
              onScrubStart={lineSync.onUserScroll}
            />
          </View>
        </View>

        {isStalled ? (
          <Text style={[styles.stalled, {color: colors.warning}]}>
            {t('player.reconnecting')}
          </Text>
        ) : null}

        <PlayerControls
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
          onSeekBack={() => seekAudioBy(-10)}
          onSeekForward={() => seekAudioBy(10)}
        />

        <View style={styles.actions}>
          <ReactionChip
            active={userReaction === 'like'}
            label={t('player.like')}
            icon={ThumbsUp}
            onPress={() =>
              requireAuth(() =>
                reactionMutation.mutate(userReaction === 'like' ? null : 'like'),
              )
            }
          />
          <ReactionChip
            active={userReaction === 'dislike'}
            label={t('player.dislike')}
            icon={ThumbsDown}
            onPress={() =>
              requireAuth(() =>
                reactionMutation.mutate(
                  userReaction === 'dislike' ? null : 'dislike',
                ),
              )
            }
          />
        </View>

        {!lineSync.autoScrollEnabled ? (
          <Button
            title={t('player.backToLine')}
            variant="ghost"
            onPress={lineSync.resumeAutoScroll}
          />
        ) : null}

        <DualSyncedLineList
          lines={lineSync.sortedLines}
          activeIndex={lineSync.activeIndex}
          onLinePress={onLinePress}
          autoScrollEnabled={lineSync.autoScrollEnabled}
          onUserScrollBegin={lineSync.onUserScroll}
        />
      </View>
    </View>
  );
}

function ReactionChip({
  active,
  label,
  icon,
  onPress,
}: {
  active: boolean;
  label: string;
  icon: typeof ThumbsUp;
  onPress: () => void;
}) {
  const {colors, radii} = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.iconAction,
        {
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? colors.lineActive : colors.surface,
          borderRadius: radii.full,
        },
      ]}>
      <Icon icon={icon} size={20} color={active ? colors.primary : colors.textSecondary} />
      <Text variant="label">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hero: {
    alignSelf: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  heroTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroMeta: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 72,
  },
  heroTitle: {
    color: '#fff',
    textAlign: 'right',
  },
  heroArtist: {
    color: 'rgba(255,255,255,0.92)',
    fontWeight: '600',
    fontSize: 15,
    marginTop: 4,
    textAlign: 'right',
  },
  heroSeek: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 8,
  },
  stalled: {
    textAlign: 'center',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
    justifyContent: 'center',
  },
  iconAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    minHeight: 44,
  },
});
