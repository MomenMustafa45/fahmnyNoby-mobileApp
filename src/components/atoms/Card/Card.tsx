import {Pressable, StyleSheet, View, type ViewProps} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';

type Props = ViewProps & {
  onPress?: () => void;
  elevated?: boolean;
  padded?: boolean;
};

export function Card({
  children,
  onPress,
  elevated = true,
  padded = true,
  style,
  ...rest
}: Props) {
  const {colors, radii, spacing, shadows} = useAppTheme();

  const shell = [
    styles.base,
    {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderColor: colors.border,
      padding: padded ? spacing.md : 0,
    },
    elevated ? shadows.sm : null,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({pressed}) => [shell, pressed && styles.pressed]}
        {...rest}>
        {children}
      </Pressable>
    );
  }

  return (
    <View style={shell} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
    transform: [{scale: 0.99}],
  },
});
