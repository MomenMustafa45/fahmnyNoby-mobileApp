import {Pressable, StyleSheet} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function Chip({label, selected, onPress}: Props) {
  const {colors, radii, spacing, touchTarget} = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected}}
      onPress={onPress}
      style={({pressed}) => [
        styles.chip,
        {
          minHeight: touchTarget - 8,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: radii.full,
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.primary : colors.surface,
          opacity: pressed ? 0.88 : 1,
        },
      ]}>
      <Text
        variant="label"
        style={{color: selected ? colors.textInverse : colors.text}}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    marginRight: 8,
    justifyContent: 'center',
  },
});
