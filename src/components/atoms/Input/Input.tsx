import {StyleSheet, TextInput, type TextInputProps} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../Text/Text';

type Props = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({label, error, style, ...rest}: Props) {
  const {colors, radii, spacing, typography} = useAppTheme();

  return (
    <>
      {label ? (
        <Text variant="label" style={{marginBottom: spacing.xs}}>
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            borderColor: error ? colors.error : colors.border,
            borderRadius: radii.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            fontSize: typography.fontSizeMd,
            color: colors.text,
            backgroundColor: colors.inputFill,
            marginBottom: spacing.sm,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={{color: colors.error, fontSize: typography.fontSizeSm, marginBottom: spacing.sm}}>
          {error}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
  },
});
