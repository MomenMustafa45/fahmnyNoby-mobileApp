import type {BottomTabHeaderProps} from '@react-navigation/bottom-tabs';
import {StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

export function AppTabHeader({options}: BottomTabHeaderProps) {
  const insets = useSafeAreaInsets();
  const {colors, spacing, shadows} = useAppTheme();
  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : options.title ?? '';

  return (
    <View
      style={[
        styles.wrap,
        shadows.sm,
        {
          paddingTop: insets.top + spacing.xs,
          paddingBottom: spacing.md,
          paddingHorizontal: spacing.md,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}>
      <Text variant="heading" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    textAlign: 'left',
  },
});
