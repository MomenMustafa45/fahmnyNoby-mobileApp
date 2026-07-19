import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {Platform, Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

export function AppTabBar({state, descriptors, navigation}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const {colors, radii, shadows, spacing} = useAppTheme();

  return (
    <View
      style={[
        styles.wrap,
        shadows.md,
        {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 8),
        },
      ]}>
      <View style={[styles.row, {paddingHorizontal: spacing.sm}]}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? {selected: true} : {}}
              onPress={onPress}
              style={({pressed}) => [
                styles.tab,
                isFocused && {
                  backgroundColor: colors.tabBarActivePill,
                  borderRadius: radii.lg,
                },
                pressed && {opacity: 0.9},
              ]}>
              {options.tabBarIcon?.({
                focused: isFocused,
                color: isFocused ? colors.textInverse : colors.textSecondary,
                size: 22,
              })}
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color: isFocused ? colors.textInverse : colors.textSecondary,
                    fontSize: 10,
                  },
                ]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    minHeight: 52,
    gap: 4,
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
