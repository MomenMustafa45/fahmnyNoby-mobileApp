import {Pressable, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {ChevronRight, Heart, FileMusic, PlusCircle} from 'lucide-react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {LucideIcon} from 'lucide-react-native';
import {EmptyState} from '../../components/molecules/EmptyState/EmptyState';
import {ScreenContainer} from '../../components/templates/ScreenContainer/ScreenContainer';
import {Text} from '../../components/atoms/Text/Text';
import {Icon} from '../../components/atoms/Icon/Icon';
import {useAppTheme} from '../../hooks/useAppTheme';
import type {LibraryStackParamList} from '../../navigation/types';
import {useAuthStore} from '../../store/authStore';

type Props = NativeStackScreenProps<LibraryStackParamList, 'LibraryHome'>;

export function LibraryHomeScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {spacing} = useAppTheme();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  if (!isAuthenticated) {
    return (
      <ScreenContainer scroll>
        <EmptyState
          icon={Heart}
          title={t('auth.loginRequired')}
          actionLabel={t('auth.login')}
          onAction={() => navigation.getParent()?.navigate('Profile')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll>
      <View style={{gap: spacing.md, paddingVertical: spacing.sm}}>
        <LibraryLink
          icon={Heart}
          title={t('favorites.title')}
          onPress={() => navigation.navigate('Favorites')}
        />
        <LibraryLink
          icon={FileMusic}
          title={t('submissions.title')}
          onPress={() => navigation.navigate('Submissions')}
        />
        <LibraryLink
          icon={PlusCircle}
          title={t('submissions.addSong')}
          onPress={() => navigation.navigate('AddSong')}
        />
      </View>
    </ScreenContainer>
  );
}

function LibraryLink({
  icon,
  title,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  onPress: () => void;
}) {
  const {colors, radii, shadows} = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.link,
        shadows.sm,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <Icon icon={icon} size={24} color={colors.primary} />
      <Text style={styles.linkText}>{title}</Text>
      <Icon icon={ChevronRight} size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 0,
  },
});
