import {StyleSheet, View, type ViewProps} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

type Props = ViewProps & {
  title: string;
  subtitle?: string;
};

export function FormSection({title, subtitle, children, style, ...rest}: Props) {
  const {colors, spacing, radii} = useAppTheme();

  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.border,
          padding: spacing.md,
          marginBottom: spacing.md,
        },
        style,
      ]}
      {...rest}>
      <Text variant="title" style={{marginBottom: spacing.xs}}>
        {title}
      </Text>
      {subtitle ? (
        <Text muted style={{marginBottom: spacing.md}}>
          {subtitle}
        </Text>
      ) : (
        <View style={{height: spacing.sm}} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderWidth: StyleSheet.hairlineWidth,
  },
});
