import {StyleSheet, View} from 'react-native';
import type {LucideIcon} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Button} from '../../atoms/Button/Button';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  icon: LucideIcon;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) {
  const {colors, spacing, radii} = useAppTheme();

  return (
    <View style={[styles.wrap, {paddingVertical: spacing.xxl}]}>
      <View
        style={[
          styles.iconRing,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radii.full,
            marginBottom: spacing.md,
          },
        ]}>
        <Icon icon={icon} size={36} color={colors.primary} />
      </View>
      <Text variant="title" style={styles.title}>
        {title}
      </Text>
      {message ? (
        <Text muted style={[styles.message, {marginTop: spacing.sm}]}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{marginTop: spacing.lg, width: '100%', maxWidth: 280}}>
          <Button title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconRing: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
});
