import {useQuery} from '@tanstack/react-query';
import {FlashList} from '@shopify/flash-list';
import {Pressable, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {FileMusic} from 'lucide-react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps as RootStackProps} from '@react-navigation/native-stack';
import {Badge} from '../../components/atoms/Badge/Badge';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {Text} from '../../components/atoms/Text/Text';
import {flashListSongGridProps} from '../../constants/listPerformance';
import {DEFAULT_PAGE_SIZE} from '../../constants/config';
import {queryKeys} from '../../constants/queryKeys';
import {ListScreenFrame} from '../../components/templates/ScreenContainer/ScreenContainer';
import {useAppTheme} from '../../hooks/useAppTheme';
import {songsApi} from '../../services/songsApi';
import type {LibraryStackParamList, RootStackParamList} from '../../navigation/types';
import type {SongStatus} from '../../api/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<LibraryStackParamList, 'Submissions'>,
  RootStackProps<RootStackParamList>
>;

function statusLabel(status: SongStatus, t: (k: string) => string): string {
  switch (status) {
    case 'pending':
      return t('submissions.statusPending');
    case 'approved':
      return t('submissions.statusApproved');
    case 'rejected':
      return t('submissions.statusRejected');
    default:
      return status;
  }
}

export function SubmissionsScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {colors, spacing, radii, shadows} = useAppTheme();
  const {data} = useQuery({
    queryKey: queryKeys.submissions({page: 1}),
    queryFn: () =>
      songsApi.getMySubmissions({page: 1, limit: DEFAULT_PAGE_SIZE}),
  });

  const items = data?.items ?? [];

  return (
    <ListScreenFrame>
      <FlashList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={{flexGrow: 1, paddingVertical: 8}}
        {...flashListSongGridProps}
        renderItem={({item}) => (
          <Pressable
            style={({pressed}) => [
              styles.row,
              shadows.sm,
              {
                backgroundColor: colors.surface,
                borderRadius: radii.lg,
                borderColor: colors.border,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
            onPress={() => {
              if (item.status === 'rejected') {
                navigation.navigate('AddSong', {songId: item.id});
              }
            }}>
            <View style={styles.rowTop}>
              <Text style={styles.title}>{item.title}</Text>
              <Badge label={statusLabel(item.status, t)} variant={item.status} />
            </View>
            {item.status === 'rejected' && item.rejectionReason ? (
              <View
                style={[
                  styles.reasonBox,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radii.md,
                    marginTop: spacing.sm,
                  },
                ]}>
                <Text variant="label" style={{color: colors.error}}>
                  {t('submissions.rejectionReason')}
                </Text>
                <Text style={{color: colors.textSecondary, marginTop: 4}}>
                  {item.rejectionReason}
                </Text>
              </View>
            ) : null}
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState icon={FileMusic} title={t('common.noResults')} />
        }
      />
    </ListScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontWeight: '600',
    flex: 1,
    fontSize: 16,
  },
  reasonBox: {
    padding: 12,
  },
});
