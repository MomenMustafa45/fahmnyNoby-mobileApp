import {Pressable, StyleSheet, View} from 'react-native';
import {RefreshCw} from 'lucide-react-native';
import {useTranslation} from 'react-i18next';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  message?: string;
  onRetry: () => void;
};

export function ScreenErrorBanner({message, onRetry}: Props) {
  const {t} = useTranslation();
  const {colors, radii, spacing} = useAppTheme();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.surface,
          borderColor: colors.error,
          borderRadius: radii.md,
          padding: spacing.md,
          marginBottom: spacing.md,
        },
      ]}>
      <Text style={{color: colors.error, flex: 1}}>
        {message ?? t('common.error')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({pressed}) => [
          styles.retry,
          {opacity: pressed ? 0.7 : 1},
        ]}>
        <Icon icon={RefreshCw} size={18} color={colors.primary} />
        <Text variant="label" style={{color: colors.primary}}>
          {t('common.retry')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 8,
  },
});
