import {useQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {FlashList} from '@shopify/flash-list';
import {ScrollView, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Search} from 'lucide-react-native';
import {Chip} from '../../components/molecules/Chip/Chip';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {SearchField} from '../../components/molecules/SearchField/SearchField';
import {SongCard} from '../../components/molecules/SongCard/SongCard';
import {ListRowsSkeleton} from '../../components/molecules/ListRowsSkeleton/ListRowsSkeleton';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {Text} from '../../components/atoms/Text/Text';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import {flashListChipRowProps, flashListSongGridProps} from '../../constants/listPerformance';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {songsApi} from '../../services/songsApi';
import {singersApi} from '../../services/singersApi';
import type {MainTabParamList, RootStackParamList} from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SearchScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {spacing} = useAppTheme();
  const [search, setSearch] = useState('');
  const [singerId, setSingerId] = useState<string | undefined>();

  const singersQuery = useQuery({
    queryKey: queryKeys.singers({page: 1, limit: 50}),
    queryFn: () => singersApi.list({page: 1, limit: 50}),
  });

  const songsQuery = useQuery({
    queryKey: queryKeys.songs({search, singerId, page: 1, limit: DEFAULT_PAGE_SIZE}),
    queryFn: () =>
      songsApi.list({
        search: search || undefined,
        singerId,
        page: 1,
        limit: DEFAULT_PAGE_SIZE,
      }),
  });

  const showSuggestions = !search && !singerId;

  return (
    <ListScreenFrame>
      <View style={styles.top}>
        <SearchField
          placeholder={t('search.placeholder')}
          value={search}
          onChangeText={setSearch}
        />
        <Text variant="label" style={{marginBottom: spacing.sm}}>
          {t('search.filterBySinger')}
        </Text>
      </View>
      <FlashList
        data={singersQuery.data?.items ?? []}
        keyExtractor={item => item.id}
        showsHorizontalScrollIndicator={false}
        style={styles.chips}
        {...flashListChipRowProps}
        renderItem={({item}) => (
          <Chip
            label={item.name}
            selected={singerId === item.id}
            onPress={() => setSingerId(singerId === item.id ? undefined : item.id)}
          />
        )}
      />
      {showSuggestions && (singersQuery.data?.items.length ?? 0) > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: spacing.sm}}>
          {(singersQuery.data?.items ?? []).slice(0, 6).map(s => (
            <Chip
              key={s.id}
              label={s.name}
              selected={false}
              onPress={() => setSingerId(s.id)}
            />
          ))}
        </ScrollView>
      ) : null}
      {songsQuery.isLoading ? (
        <ListRowsSkeleton />
      ) : (
        <FlashList
          style={styles.flex}
          data={songsQuery.data?.items ?? []}
          keyExtractor={item => item.id}
          {...flashListSongGridProps}
          renderItem={({item}) => (
            <SongCard
              song={item}
              onPress={() => navigation.navigate('SongPlayer', {songId: item.id})}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Search}
              title={t('common.noResults')}
              message={t('search.emptyHint')}
            />
          }
        />
      )}
    </ListScreenFrame>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  top: {
    paddingTop: 8,
  },
  chips: {
    maxHeight: 48,
    marginBottom: 8,
  },
});
