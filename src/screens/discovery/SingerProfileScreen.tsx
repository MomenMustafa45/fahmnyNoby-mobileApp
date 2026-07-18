import {useQuery} from '@tanstack/react-query';
import {FlashList} from '@shopify/flash-list';
import {StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Avatar} from '../../components/atoms/Avatar/Avatar';
import {SongCard} from '../../components/molecules/SongCard/SongCard';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ListRowsSkeleton} from '../../components/molecules/ListRowsSkeleton/ListRowsSkeleton';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {Text} from '../../components/atoms/Text/Text';
import {flashListSongGridProps} from '../../constants/listPerformance';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {singersApi} from '../../services/singersApi';
import {songsApi} from '../../services/songsApi';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import type {RootStackParamList} from '../../navigation/types';
import {Music2} from 'lucide-react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'SingerProfile'>;

export function SingerProfileScreen({route, navigation}: Props) {
  const {t} = useTranslation();
  const {singerId} = route.params;
  const {colors, spacing, radii} = useAppTheme();
  const {isTablet} = useResponsiveLayout();
  const headerAvatar = isTablet ? 128 : 104;

  const singerQuery = useQuery({
    queryKey: queryKeys.singer(singerId),
    queryFn: () => singersApi.getById(singerId),
  });

  const songsQuery = useQuery({
    queryKey: queryKeys.songs({singerId, page: 1, limit: DEFAULT_PAGE_SIZE}),
    queryFn: () =>
      songsApi.list({singerId, page: 1, limit: DEFAULT_PAGE_SIZE}),
  });

  const singer = singerQuery.data;

  if (singerQuery.isLoading || songsQuery.isLoading) {
    return (
      <ListScreenFrame>
        <ListRowsSkeleton />
      </ListScreenFrame>
    );
  }

  return (
    <ListScreenFrame>
      {singer ? (
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.lg,
              marginBottom: spacing.md,
            },
          ]}>
          <Avatar uri={singer.photoUrl} size={headerAvatar} borderWidth={3} />
          <Text variant="heading" style={{marginTop: spacing.md, textAlign: 'center'}}>
            {singer.name}
          </Text>
          <View style={[styles.stats, {marginTop: spacing.md, gap: spacing.sm}]}>
            <StatPill label={t('singers.songs', {count: singer.songCount})} />
            <StatPill
              label={t('singers.totalPlays', {count: singer.totalPlays})}
            />
          </View>
        </View>
      ) : null}
      <FlashList
        data={songsQuery.data?.items ?? []}
        keyExtractor={item => item.id}
        contentContainerStyle={{paddingBottom: spacing.lg, flexGrow: 1}}
        {...flashListSongGridProps}
        renderItem={({item}) => (
          <SongCard
            song={item}
            onPress={() => navigation.navigate('SongPlayer', {songId: item.id})}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon={Music2} title={t('common.noResults')} />
        }
      />
    </ListScreenFrame>
  );
}

function StatPill({label}: {label: string}) {
  const {colors, radii, spacing} = useAppTheme();
  return (
    <View
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.full,
      }}>
      <Text variant="label">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
