import {useEffect, useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {useQuery} from '@tanstack/react-query';
import {ChevronDown, Search, X} from 'lucide-react-native';
import {useTranslation} from 'react-i18next';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {SingerWithStatsDto} from '../../../api/types';
import {queryKeys} from '../../../constants/queryKeys';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {singersApi} from '../../../services/singersApi';
import {Avatar} from '../../atoms/Avatar/Avatar';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  value: string;
  onChange: (singerId: string) => void;
  initialLabel?: string;
  error?: string;
};

export function SingerSelectField({
  value,
  onChange,
  initialLabel,
  error,
}: Props) {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii, shadows} = useAppTheme();
  const {modalMaxWidth} = useResponsiveLayout();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedLabel, setSelectedLabel] = useState(initialLabel ?? '');

  useEffect(() => {
    if (initialLabel) {
      setSelectedLabel(initialLabel);
    }
  }, [initialLabel]);

  useEffect(() => {
    if (!value) {
      setSelectedLabel('');
    }
  }, [value]);

  const singersQuery = useQuery({
    queryKey: queryKeys.singers({
      page: 1,
      limit: 100,
      search: query.trim() || undefined,
    }),
    queryFn: () =>
      singersApi.list({
        page: 1,
        limit: 100,
        search: query.trim() || undefined,
      }),
    enabled: open,
  });

  const items = singersQuery.data?.items ?? [];

  const onSelect = (singer: SingerWithStatsDto) => {
    onChange(singer.id);
    setSelectedLabel(singer.name);
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <Text variant="label" style={{marginBottom: spacing.xs}}>
        {t('submissions.singer')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={({pressed}) => [
          styles.trigger,
          shadows.sm,
          {
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.surface,
            borderRadius: radii.md,
            opacity: pressed ? 0.92 : 1,
          },
        ]}>
        <Text
          style={{
            flex: 1,
            color: selectedLabel ? colors.text : colors.textSecondary,
          }}>
          {selectedLabel || t('submissions.selectSinger')}
        </Text>
        <Icon icon={ChevronDown} size={20} color={colors.textSecondary} />
      </Pressable>
      {error ? (
        <Text style={{color: colors.error, fontSize: 13, marginTop: 4}}>
          {error}
        </Text>
      ) : null}

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.background,
                paddingBottom: insets.bottom + spacing.md,
                borderTopLeftRadius: radii.xl,
                borderTopRightRadius: radii.xl,
                maxWidth: modalMaxWidth,
                width: '100%',
                alignSelf: 'center',
              },
            ]}>
            <View
              style={[styles.sheetHeader, {borderBottomColor: colors.border}]}>
              <Text variant="title">{t('submissions.selectSinger')}</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={8}>
                <Icon icon={X} size={22} color={colors.text} />
              </Pressable>
            </View>
            <View
              style={[
                styles.searchRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  margin: spacing.md,
                },
              ]}>
              <Icon icon={Search} size={18} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('submissions.searchSingers')}
                placeholderTextColor={colors.textSecondary}
                style={{flex: 1, color: colors.text, paddingVertical: 10}}
                autoFocus
              />
            </View>
            <FlatList
              data={items}
              keyExtractor={item => item.id}
              keyboardShouldPersistTaps="handled"
              style={{flex: 1}}
              contentContainerStyle={{paddingHorizontal: spacing.md}}
              ListEmptyComponent={
                <Text muted style={{textAlign: 'center', padding: spacing.lg}}>
                  {singersQuery.isLoading
                    ? t('common.loading')
                    : t('common.noResults')}
                </Text>
              }
              renderItem={({item}) => {
                const selected = item.id === value;
                return (
                  <Pressable
                    onPress={() => onSelect(item)}
                    style={({pressed}) => [
                      styles.row,
                      {
                        backgroundColor: selected
                          ? colors.lineActive
                          : colors.surface,
                        borderColor: colors.border,
                        borderRadius: radii.md,
                        opacity: pressed ? 0.9 : 1,
                      },
                    ]}>
                    <Avatar uri={item.photoUrl} size={44} />
                    <View style={{flex: 1}}>
                      <Text style={{fontWeight: '600'}}>{item.name}</Text>
                      <Text variant="caption">
                        {t('singers.songs', {count: item.songCount})}
                      </Text>
                    </View>
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    height: '72%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
