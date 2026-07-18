import type {NativeStackHeaderProps} from '@react-navigation/native-stack';
import {Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronLeft, X} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = NativeStackHeaderProps & {
  variant?: 'default' | 'modal';
};

export function AppHeader({
  navigation,
  options,
  back,
  variant = 'default',
}: Props) {
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii, shadows} = useAppTheme();
  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : options.title ?? '';

  const canGoBack = back != null && navigation.canGoBack();
  const showClose = variant === 'modal';

  return (
    <View
      style={[
        styles.wrap,
        shadows.sm,
        {
          paddingTop: insets.top + spacing.xs,
          paddingBottom: spacing.sm,
          paddingHorizontal: spacing.md,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}>
      <View style={styles.row}>
        {canGoBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={navigation.goBack}
            hitSlop={8}
            style={({pressed}) => [
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Icon
              icon={showClose ? X : ChevronLeft}
              size={22}
              color={colors.text}
            />
          </Pressable>
        ) : (
          <View style={styles.iconSpacer} />
        )}
        <View style={styles.titleWrap}>
          <Text variant="title" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        </View>
        <View style={styles.iconSpacer}>
          {options.headerRight?.({
            canGoBack: Boolean(canGoBack),
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: {
    width: 40,
    alignItems: 'flex-end',
  },
  titleWrap: {
    flex: 1,
    paddingHorizontal: 8,
  },
  title: {
    textAlign: 'center',
  },
});
