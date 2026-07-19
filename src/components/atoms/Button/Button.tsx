import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../Text/Text';

type Props = Omit<PressableProps, 'style'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  loading?: boolean;
  style?: ViewStyle;
};

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  style,
  ...rest
}: Props) {
  const {colors, radii, spacing, touchTarget} = useAppTheme();
  const isDisabled = disabled || loading;

  const variantStyle = {
    primary: {bg: colors.primary, border: colors.primary, label: colors.textInverse},
    secondary: {bg: colors.surface, border: colors.border, label: colors.text},
    ghost: {bg: 'transparent', border: 'transparent', label: colors.primary},
    destructive: {bg: colors.error, border: colors.error, label: colors.textInverse},
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({pressed}) => [
        styles.base,
        {
          minHeight: touchTarget,
          borderRadius: variant === 'primary' ? radii.full : radii.md,
          paddingHorizontal: spacing.lg,
          backgroundColor: variantStyle.bg,
          borderColor: variantStyle.border,
          borderWidth: variant === 'ghost' ? 0 : 1,
        },
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'destructive' ? colors.textInverse : colors.primary}
        />
      ) : (
        <Text style={[styles.label, {color: variantStyle.label}]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.88,
    transform: [{scale: 0.99}],
  },
  label: {
    fontWeight: '600',
  },
});
