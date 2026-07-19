import {useMemo} from 'react';
import {useQuery} from '@tanstack/react-query';
import {RefreshControl, ScrollView, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Music2} from 'lucide-react-native';
import type {SongSummaryDto} from '../../api/types';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import {queryKeys} from '../../constants/queryKeys';
import {HorizontalSongRow} from '../../components/organisms/HorizontalSongRow/HorizontalSongRow';
import {HomeScreenHeader} from '../../components/organisms/HomeScreenHeader/HomeScreenHeader';
import {SingerCircle} from '../../components/molecules/SingerCircle/SingerCircle';
import {ContinueListeningCard} from '../../components/molecules/ContinueListeningCard/ContinueListeningCard';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ScreenErrorBanner} from '../../components/molecules/ScreenErrorBanner/ScreenErrorBanner';
import {HomeScreenSkeleton} from '../../components/molecules/HomeScreenSkeleton/HomeScreenSkeleton';
import {SectionHeader} from '../../components/molecules/SectionHeader/SectionHeader';
import {GradientBackground} from '../../components/atoms/GradientBackground/GradientBackground';
import {useAppTheme} from '../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {songsApi} from '../../services/songsApi';
import {singersApi} from '../../services/singersApi';
import {useAuthStore} from '../../store/authStore';
import {usePlayerStore} from '../../store/playerStore';
import type {MainTabParamList, RootStackParamList} from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

function topByPlays(items: SongSummaryDto[], limit: number): SongSummaryDto[] {
  return [...items].sort((a, b) => b.playCount - a.playCount).slice(0, limit);
}

function recentSlice(items: SongSummaryDto[], limit: number): SongSummaryDto[] {
  return [...items].slice(0, limit);
}

export function HomeScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {colors, spacing, isDark} = useAppTheme();
  const {singerAvatarSize, horizontalPadding, contentMaxWidth} = useResponsiveLayout();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const continueSong = usePlayerStore(s => s.currentSong);

  const params = {page: 1, limit: DEFAULT_PAGE_SIZE};
  const {data, isLoading, isError, refetch, isRefetching} = useQuery({
    queryKey: queryKeys.songs(params),
    queryFn: () => songsApi.list(params),
  });

  const singersQuery = useQuery({
    queryKey: queryKeys.singers({page: 1, limit: 20}),
    queryFn: () => singersApi.list({page: 1, limit: 20}),
  });

  const favoritesQuery = useQuery({
    queryKey: queryKeys.favorites({page: 1, limit: 12}),
    queryFn: () => songsApi.getMyFavorites({page: 1, limit: 12}),
    enabled: isAuthenticated,
  });

  const items = data?.items ?? [];

  const trending = useMemo(() => topByPlays(items, 12), [items]);
  const recentlyAdded = useMemo(() => recentSlice(items, 12), [items]);
  const mostPlayed = useMemo(() => topByPlays(items, 12), [items]);
  const continueItems = useMemo(() => {
    if (continueSong) {
      return [continueSong, ...trending.filter(s => s.id !== continueSong.id)].slice(0, 6);
    }
    return trending.slice(0, 6);
  }, [continueSong, trending]);

  const favoriteSongs = favoritesQuery.data?.items ?? [];
  const favoritesRow =
    isAuthenticated && favoriteSongs.length > 0 ? favoriteSongs : mostPlayed;

  const openSong = (song: SongSummaryDto) => {
    navigation.navigate('SongPlayer', {songId: song.id});
  };

  const goSearch = () => {
    navigation.navigate('Search');
  };

  if (isLoading) {
    return <HomeScreenSkeleton />;
  }

  return (
    <View style={[styles.flex, {backgroundColor: colors.background}]}>
      {isDark ? <GradientBackground variant="home" /> : null}
      <HomeScreenHeader navigation={navigation} />
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{
          paddingBottom: spacing.xxxl,
          alignItems: 'center',
        }}>
        <View
          style={{
            width: '100%',
            maxWidth: contentMaxWidth,
            paddingHorizontal: horizontalPadding,
          }}>
          {isError ? <ScreenErrorBanner onRetry={() => void refetch()} /> : null}

          {!isError && items.length === 0 ? (
            <EmptyState
              icon={Music2}
              title={t('common.noResults')}
              message={t('home.emptyMessage')}
            />
          ) : null}

          {!isError && items.length > 0 ? (
            <>
              {continueItems.length > 0 ? (
                <View>
                  <SectionHeader title={t('home.continueListening')} />
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{paddingBottom: spacing.sm}}>
                    {continueItems.map((song, index) => (
                      <ContinueListeningCard
                        key={song.id}
                        song={song}
                        accentIndex={index}
                        onPress={() => openSong(song)}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              {(singersQuery.data?.items.length ?? 0) > 0 ? (
                <SingersRow
                  title={t('home.popularSingers')}
                  seeAllLabel={t('common.seeAll')}
                  onSeeAll={() => navigation.navigate('Singers')}
                  singers={singersQuery.data!.items}
                  avatarSize={singerAvatarSize}
                  onSingerPress={id =>
                    navigation.navigate('SingerProfile', {singerId: id})
                  }
                />
              ) : null}

              <HorizontalSongRow
                title={t('favorites.title')}
                songs={favoritesRow}
                songVariant="favorite"
                onSongPress={openSong}
                onSeeAll={() =>
                  isAuthenticated && favoriteSongs.length > 0
                    ? navigation.navigate('Library', {screen: 'Favorites'})
                    : goSearch()
                }
                seeAllLabel={t('common.seeAll')}
              />

              <HorizontalSongRow
                title={t('home.trending')}
                songs={trending}
                onSongPress={openSong}
                onSeeAll={goSearch}
                seeAllLabel={t('common.seeAll')}
              />

              <HorizontalSongRow
                title={t('home.recentlyAdded')}
                songs={recentlyAdded}
                onSongPress={openSong}
                onSeeAll={goSearch}
                seeAllLabel={t('common.seeAll')}
              />
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

function SingersRow({
  title,
  seeAllLabel,
  onSeeAll,
  singers,
  avatarSize,
  onSingerPress,
}: {
  title: string;
  seeAllLabel: string;
  onSeeAll: () => void;
  singers: {id: string; name: string; photoUrl: string | null}[];
  avatarSize: number;
  onSingerPress: (id: string) => void;
}) {
  const {spacing} = useAppTheme();

  return (
    <View>
      <SectionHeader title={title} onSeeAll={onSeeAll} seeAllLabel={seeAllLabel} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: spacing.lg}}>
        {singers.map(s => (
          <SingerCircle
            key={s.id}
            name={s.name}
            photoUrl={s.photoUrl}
            size={avatarSize}
            onPress={() => onSingerPress(s.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
