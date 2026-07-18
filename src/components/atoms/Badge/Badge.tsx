import {StyleSheet, View} from 'react-native';
import type {SongStatus} from '../../../api/types';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../Text/Text';

type Variant = SongStatus | 'neutral';

type Props = {
  label: string;
  variant?: Variant;
};

export function Badge({label, variant = 'neutral'}: Props) {
  const {colors, radii, spacing} = useAppTheme();
  const tone = getTone(variant, colors);

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
          borderRadius: radii.full,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xxs + 2,
        },
      ]}>
      <Text
        variant="caption"
        style={[styles.label, {color: tone.text}]}
        numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function getTone(
  variant: Variant,
  colors: ReturnType<typeof useAppTheme>['colors'],
) {
  switch (variant) {
    case 'pending':
      return {bg: '#FFF8E7', border: colors.warning, text: colors.warning};
    case 'approved':
      return {bg: '#EAFAF1', border: colors.success, text: colors.success};
    case 'rejected':
      return {bg: '#FDEDEC', border: colors.error, text: colors.error};
    default:
      return {
        bg: colors.surfaceMuted,
        border: colors.border,
        text: colors.textSecondary,
      };
  }
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  label: {
    fontWeight: '600',
    fontSize: 12,
  },
});
