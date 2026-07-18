import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {useTranslation} from 'react-i18next';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import {Heart, ThumbsDown, ThumbsUp} from 'lucide-react-native';
import {PlaybackSeekBar} from '../../components/molecules/PlaybackSeekBar/PlaybackSeekBar';
import {PlayerControls} from '../../components/molecules/PlayerControls/PlayerControls';
import {Button} from '../../components/atoms/Button/Button';
import {RemoteImage} from '../../components/atoms/RemoteImage/RemoteImage';
import {Text} from '../../components/atoms/Text/Text';
import {Icon} from '../../components/atoms/Icon/Icon';
import {SyncedLineList} from '../../components/organisms/SyncedLineList/SyncedLineList';
import {ScreenContainer} from '../../components/templates/ScreenContainer/ScreenContainer';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {usePlaybackLineSync} from '../../hooks/usePlaybackLineSync';
import {useRequireAuth} from '../../hooks/useRequireAuth';
import {playSong} from '../../services/playerService';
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
  const {colors, spacing, radii, shadows} = useAppTheme();
  const {isWidePlayer, playerCoverSize} = useResponsiveLayout();
  const requireAuth = useRequireAuth();
  const queryClient = useQueryClient();
  const playbackStatus = usePlayerStore(s => s.status);
  const playRecorded = usePlayerStore(s => s.playRecorded);
  const setPlayRecorded = usePlayerStore(s => s.setPlayRecorded);
  const setCurrentSong = usePlayerStore(s => s.setCurrentSong);
  const isStalled = usePlayerStore(s => s.isStalled);
  const setIsStalled = usePlayerStore(s => s.setIsStalled);
  const listenStartRef = useRef<number | null>(null);
  const favScale = useSharedValue(1);

  const songQuery = useQuery({
    queryKey: queryKeys.song(songId),
    queryFn: () => songsApi.getById(songId),
  });

  const song = songQuery.data;
  const lineSync = usePlaybackLineSync(song?.lines);

  useEffect(() => {
    if (!song) {
      return;
    }
    setCurrentSong(song);
    void playSong(song).catch(() => {
      Toast.show({type: 'error', text1: t('common.error')});
    });
    return () => {
      listenStartRef.current = null;
    };
  }, [song?.id, setCurrentSong, song, t]);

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
      void songsApi.recordPlay(songId);
      setPlayRecorded(true);
      listenStartRef.current = Date.now();
    }, 3000);
    return () => clearTimeout(timer);
  }, [playbackStatus, playRecorded, setPlayRecorded, songId]);

  useEffect(() => {
    return () => {
      if (listenStartRef.current) {
        const durationListened = (Date.now() - listenStartRef.current) / 1000;
        void songsApi.recordPlay(songId, {durationListened});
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
    if (playbackStatus === 'playing') {
      pauseAudio();
    } else {
      playAudio();
    }
  };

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
    <ScreenContainer scroll bottomExtra={spacing.xxxl}>
      <View style={[styles.hero, shadows.md, {backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg}]}>
        <RemoteImage uri={song.coverImageUrl} size={playerCoverSize} borderRadius={radii.lg} />
        <Text variant="heading" style={[styles.title, {marginTop: spacing.md}]}>
          {song.title}
        </Text>
        <Pressable
          onPress={() =>
            navigation.navigate('SingerProfile', {singerId: song.singerId})
          }>
          <Text style={{color: colors.primary, fontWeight: '600', fontSize: 16}}>
            {song.singerName}
          </Text>
        </Pressable>
      </View>

      {isStalled ? (
        <Text style={[styles.stalled, {color: colors.warning}]}>
          {t('player.reconnecting')}
        </Text>
      ) : null}

      <PlaybackSeekBar
        position={lineSync.position}
        duration={lineSync.duration}
        onSeek={seekTo}
        onScrubStart={lineSync.onUserScroll}
      />

      <PlayerControls
        isPlaying={playbackStatus === 'playing'}
        onTogglePlay={togglePlay}
        onSeekBack={() => seekAudioBy(-10)}
        onSeekForward={() => seekAudioBy(10)}
      />

      <View style={styles.actions}>
        <Animated.View style={favAnimStyle}>
          <Pressable
            accessibilityRole="button"
            onPress={() => requireAuth(() => favoriteMutation.mutate())}
            style={[
              styles.iconAction,
              {
                borderColor: colors.border,
                backgroundColor: song.isFavorited
                  ? colors.lineActive
                  : colors.surface,
              },
            ]}>
            <Icon
              icon={Heart}
              size={22}
              color={song.isFavorited ? colors.primary : colors.textSecondary}
            />
            <Text variant="label">{t('player.favorite')}</Text>
          </Pressable>
        </Animated.View>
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

      <View style={isWidePlayer ? styles.linesRow : undefined}>
        <View
          style={[
            styles.box,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              flex: isWidePlayer ? 1 : undefined,
            },
          ]}>
          <Text variant="label">{t('player.translation')}</Text>
          <SyncedLineList
            lines={lineSync.sortedLines}
            activeIndex={lineSync.activeIndex}
            mode="translation"
            onLinePress={onLinePress}
            autoScrollEnabled={lineSync.autoScrollEnabled}
            onUserScrollBegin={lineSync.onUserScroll}
          />
        </View>
        <View
          style={[
            styles.box,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              flex: isWidePlayer ? 1 : undefined,
            },
          ]}>
          <Text variant="label">{t('player.pronunciation')}</Text>
          <SyncedLineList
            lines={lineSync.sortedLines}
            activeIndex={lineSync.activeIndex}
            mode="pronunciation"
            onLinePress={onLinePress}
            autoScrollEnabled={lineSync.autoScrollEnabled}
            onUserScrollBegin={lineSync.onUserScroll}
          />
        </View>
      </View>
    </ScreenContainer>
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
  const {colors, radii, spacing} = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.iconAction,
        {
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? colors.lineActive : colors.surface,
        },
      ]}>
      <Icon icon={icon} size={20} color={active ? colors.primary : colors.textSecondary} />
      <Text variant="label">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {},
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
  },
  stalled: {
    textAlign: 'center',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
    justifyContent: 'center',
  },
  iconAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 44,
  },
  box: {
    minHeight: 220,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    marginBottom: 16,
  },
  linesRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
