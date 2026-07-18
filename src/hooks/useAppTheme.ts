import {useColorScheme} from 'react-native';
import {
  darkColors,
  lightColors,
  shadows,
  spacing,
  radii,
  typography,
  layout,
  touchTarget,
  type AppThemeColors,
} from '../constants/theme';
import {useThemeStore} from '../store/themeStore';

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const preference = useThemeStore(s => s.preference);

  const isDark =
    preference === 'dark' ||
    (preference === 'system' && systemScheme === 'dark');

  const colors: AppThemeColors = isDark ? darkColors : lightColors;

  return {
    colors,
    isDark,
    themePreference: preference,
    spacing,
    radii,
    typography,
    shadows,
    layout,
    touchTarget,
  };
}

export type AppTheme = ReturnType<typeof useAppTheme>;
