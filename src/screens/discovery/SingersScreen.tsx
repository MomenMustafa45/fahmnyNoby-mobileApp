import {useQuery} from '@tanstack/react-query';
import {FlashList} from '@shopify/flash-list';
import {StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {Users} from 'lucide-react-native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ListRowsSkeleton} from '../../components/molecules/ListRowsSkeleton/ListRowsSkeleton';
import {SingerCircle} from '../../components/molecules/SingerCircle/SingerCircle';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import {flashListSingerRowProps} from '../../constants/listPerformance';
import {queryKeys} from '../../constants/queryKeys';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {singersApi} from '../../services/singersApi';
import type {MainTabParamList, RootStackParamList} from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Singers'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SingersScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {singerGridColumns, singerAvatarSize, width, contentMaxWidth, horizontalPadding} =
    useResponsiveLayout();
  const listWidth = Math.min(width, contentMaxWidth) - horizontalPadding * 2;
  const cellWidth = listWidth / singerGridColumns;

  const {data, isLoading} = useQuery({
    queryKey: queryKeys.singers({page: 1, limit: DEFAULT_PAGE_SIZE}),
    queryFn: () => singersApi.list({page: 1, limit: DEFAULT_PAGE_SIZE}),
  });

  const items = data?.items ?? [];

  if (isLoading) {
    return (
      <ListScreenFrame>
        <ListRowsSkeleton rows={4} />
      </ListScreenFrame>
    );
  }

  return (
    <ListScreenFrame>
      <FlashList
        style={styles.flex}
        data={items}
        keyExtractor={item => item.id}
        numColumns={singerGridColumns}
        contentContainerStyle={{paddingVertical: 8}}
        {...flashListSingerRowProps}
        renderItem={({item}) => (
          <View style={[styles.cell, {width: cellWidth}]}>
            <SingerCircle
              name={item.name}
              photoUrl={item.photoUrl}
              size={Math.min(singerAvatarSize, cellWidth * 0.78)}
              onPress={() =>
                navigation.navigate('SingerProfile', {singerId: item.id})
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon={Users} title={t('common.noResults')} />
        }
      />
    </ListScreenFrame>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  cell: {
    alignItems: 'center',
    marginBottom: 16,
  },
});
