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
import {HomeHeroCarousel} from '../../components/organisms/HomeHeroCarousel/HomeHeroCarousel';
import {HorizontalSongRow} from '../../components/organisms/HorizontalSongRow/HorizontalSongRow';
import {SingerCircle} from '../../components/molecules/SingerCircle/SingerCircle';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ScreenErrorBanner} from '../../components/molecules/ScreenErrorBanner/ScreenErrorBanner';
import {HomeScreenSkeleton} from '../../components/molecules/HomeScreenSkeleton/HomeScreenSkeleton';
import {SectionHeader} from '../../components/molecules/SectionHeader/SectionHeader';
import {ScreenContainer} from '../../components/templates/ScreenContainer/ScreenContainer';
import {Text} from '../../components/atoms/Text/Text';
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
  const {colors, spacing} = useAppTheme();
  const {singerAvatarSize, isCompact} = useResponsiveLayout();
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

  const featured = useMemo(() => topByPlays(items, 5), [items]);
  const trending = useMemo(() => topByPlays(items, 12), [items]);
  const recentlyAdded = useMemo(() => recentSlice(items, 12), [items]);
  const mostPlayed = useMemo(() => topByPlays(items, 12), [items]);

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
    <ScreenContainer
      scroll
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.primary}
        />
      }>
      <View style={{paddingTop: spacing.sm}}>
        <Text variant={isCompact ? 'heading' : 'display'}>{t('home.title')}</Text>
        <Text muted style={{marginTop: spacing.xs, marginBottom: spacing.md}}>
          {t('home.subtitle')}
        </Text>
      </View>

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
          <HomeHeroCarousel songs={featured} onPlay={openSong} />

          {continueSong ? (
            <HorizontalSongRow
              title={t('home.continueListening')}
              songs={[continueSong]}
              onSongPress={openSong}
            />
          ) : null}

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

          {isAuthenticated && (favoritesQuery.data?.items.length ?? 0) > 0 ? (
            <HorizontalSongRow
              title={t('home.recommended')}
              songs={favoritesQuery.data?.items ?? []}
              onSongPress={openSong}
              onSeeAll={() =>
                navigation.navigate('Library', {screen: 'Favorites'})
              }
              seeAllLabel={t('common.seeAll')}
            />
          ) : (
            <HorizontalSongRow
              title={t('home.mostPlayed')}
              songs={mostPlayed}
              onSongPress={openSong}
              onSeeAll={goSearch}
              seeAllLabel={t('common.seeAll')}
            />
          )}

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
        </>
      ) : null}
    </ScreenContainer>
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

const styles = StyleSheet.create({});
