import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {FlashList} from '@shopify/flash-list';
import {Pressable, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Bell} from 'lucide-react-native';
import {Button} from '../../components/atoms/Button/Button';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {Text} from '../../components/atoms/Text/Text';
import {flashListNotificationProps} from '../../constants/listPerformance';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {notificationsApi} from '../../services/notificationsApi';
import type {RootStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export function NotificationsScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {colors, spacing, radii} = useAppTheme();
  const queryClient = useQueryClient();

  const {data} = useQuery({
    queryKey: queryKeys.notifications({page: 1}),
    queryFn: () => notificationsApi.list({page: 1, limit: 50}),
  });

  const markAll = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () =>
      void queryClient.invalidateQueries({queryKey: ['notifications']}),
  });

  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () =>
      void queryClient.invalidateQueries({queryKey: ['notifications']}),
  });

  const items = data?.items ?? [];

  return (
    <ListScreenFrame>
      <View style={{paddingVertical: spacing.sm}}>
        <Button
          title={t('notifications.markAllRead')}
          variant="secondary"
          onPress={() => markAll.mutate()}
        />
      </View>
      <FlashList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={{flexGrow: 1, paddingBottom: spacing.md}}
        {...flashListNotificationProps}
        renderItem={({item}) => (
          <Pressable
            style={({pressed}) => [
              styles.row,
              {
                backgroundColor: item.read ? colors.surface : colors.surfaceMuted,
                borderColor: item.read ? colors.border : colors.primary,
                borderRadius: radii.lg,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
            onPress={() => {
              markRead.mutate(item.id);
              if (item.songId) {
                navigation.navigate('SongPlayer', {songId: item.songId});
              }
            }}>
            {!item.read ? (
              <View style={[styles.dot, {backgroundColor: colors.primary}]} />
            ) : null}
            <View style={{flex: 1, minWidth: 0}}>
              <Text style={[styles.title, !item.read && styles.unreadTitle]}>
                {item.title}
              </Text>
              <Text variant="caption">{item.body}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState icon={Bell} title={t('notifications.empty')} />
        }
      />
    </ListScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  title: {
    fontWeight: '600',
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: '700',
  },
});
