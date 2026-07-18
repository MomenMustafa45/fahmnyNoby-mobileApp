import {StyleSheet, TextInput, View} from 'react-native';
import {Search} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

export function SearchField({value, onChangeText, placeholder}: Props) {
  const {colors, radii, spacing, shadows, typography} = useAppTheme();

  return (
    <View
      style={[
        styles.wrap,
        shadows.sm,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.border,
          marginBottom: spacing.md,
        },
      ]}>
      <Icon icon={Search} size={20} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            color: colors.text,
            fontSize: typography.fontSizeMd,
          },
        ]}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 48,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
});
