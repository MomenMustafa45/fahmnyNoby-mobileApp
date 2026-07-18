import {useQuery} from '@tanstack/react-query';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {FlashList} from '@shopify/flash-list';
import {useTranslation} from 'react-i18next';
import {Heart} from 'lucide-react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps as RootStackProps} from '@react-navigation/native-stack';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ListRowsSkeleton} from '../../components/molecules/ListRowsSkeleton/ListRowsSkeleton';
import {SongCard} from '../../components/molecules/SongCard/SongCard';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import {flashListSongGridProps} from '../../constants/listPerformance';
import {queryKeys} from '../../constants/queryKeys';
import {songsApi} from '../../services/songsApi';
import type {LibraryStackParamList, RootStackParamList} from '../../navigation/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<LibraryStackParamList, 'Favorites'>,
  RootStackProps<RootStackParamList>
>;

export function FavoritesScreen(_props: Props) {
  const {t} = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {data, isLoading} = useQuery({
    queryKey: queryKeys.favorites({page: 1}),
    queryFn: () => songsApi.getMyFavorites({page: 1, limit: DEFAULT_PAGE_SIZE}),
  });

  if (isLoading) {
    return (
      <ListScreenFrame>
        <ListRowsSkeleton />
      </ListScreenFrame>
    );
  }

  const items = data?.items ?? [];

  return (
    <ListScreenFrame>
      <FlashList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={{flexGrow: 1, paddingVertical: 8}}
        {...flashListSongGridProps}
        renderItem={({item}) => (
          <SongCard
            song={item}
            onPress={() =>
              navigation.navigate('SongPlayer', {songId: item.id})
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={Heart}
            title={t('favorites.emptyTitle')}
            message={t('favorites.emptyMessage')}
            actionLabel={t('favorites.explore')}
            onAction={() => {
              navigation.getParent()?.navigate('Home');
            }}
          />
        }
      />
    </ListScreenFrame>
  );
}
