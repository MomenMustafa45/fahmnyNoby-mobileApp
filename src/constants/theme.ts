import {Platform, type TextStyle, type ViewStyle} from 'react-native';

export const palette = {
  primary: '#1B6B5A',
  primaryDark: '#0F4A3D',
  primaryLight: '#2D8F7A',
  accent: '#E8A838',
  accentMuted: '#F5D08A',
  white: '#FFFFFF',
  black: '#0D0D0D',
  error: '#C0392B',
  success: '#27AE60',
  warning: '#F39C12',
  lineActive: '#D4EDE6',
  lineActiveBorder: '#1B6B5A',
  overlay: 'rgba(0,0,0,0.45)',
  overlayLight: 'rgba(0,0,0,0.25)',
} as const;

export type ThemeMode = 'light' | 'dark';

export type AppThemeColors = {
  primary: string;
  primaryDark: string;
  accent: string;
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  textInverse: string;
  border: string;
  borderStrong: string;
  error: string;
  success: string;
  warning: string;
  lineActive: string;
  lineActiveBorder: string;
  overlay: string;
  tabBar: string;
  skeleton: string;
  skeletonHighlight: string;
};

export const lightColors: AppThemeColors = {
  primary: palette.primary,
  primaryDark: palette.primaryDark,
  accent: palette.accent,
  background: '#F7F5F2',
  backgroundElevated: '#EFEBE6',
  surface: palette.white,
  surfaceMuted: '#FAFAF8',
  text: '#1A1A1A',
  textSecondary: '#5C5C5C',
  textInverse: palette.white,
  border: '#E0DDD8',
  borderStrong: '#C8C4BD',
  error: palette.error,
  success: palette.success,
  warning: palette.warning,
  lineActive: palette.lineActive,
  lineActiveBorder: palette.lineActiveBorder,
  overlay: palette.overlay,
  tabBar: palette.white,
  skeleton: '#E8E5E0',
  skeletonHighlight: '#F2F0EC',
};

export const darkColors: AppThemeColors = {
  primary: '#3DB896',
  primaryDark: '#1B6B5A',
  accent: palette.accent,
  background: '#0F1210',
  backgroundElevated: '#171B18',
  surface: '#1C211E',
  surfaceMuted: '#242A26',
  text: '#F4F2EF',
  textSecondary: '#A8A29E',
  textInverse: palette.black,
  border: '#2E3531',
  borderStrong: '#3D4540',
  error: '#E74C3C',
  success: '#2ECC71',
  warning: '#F1C40F',
  lineActive: '#1A3D34',
  lineActiveBorder: '#3DB896',
  overlay: 'rgba(0,0,0,0.65)',
  tabBar: '#141816',
  skeleton: '#2A302C',
  skeletonHighlight: '#353C38',
};

/** @deprecated Prefer useAppTheme().colors */
export const colors = {
  primary: lightColors.primary,
  primaryDark: palette.primaryDark,
  accent: palette.accent,
  background: lightColors.background,
  surface: lightColors.surface,
  text: lightColors.text,
  textSecondary: lightColors.textSecondary,
  border: lightColors.border,
  error: lightColors.error,
  success: lightColors.success,
  warning: lightColors.warning,
  lineActive: lightColors.lineActive,
  lineActiveBorder: lightColors.lineActiveBorder,
  overlay: lightColors.overlay,
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radii = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  fontSizeXs: 12,
  fontSizeSm: 14,
  fontSizeMd: 16,
  fontSizeLg: 20,
  fontSizeXl: 28,
  fontSizeDisplay: 34,
  fontSizeLine: 22,
  fontWeightRegular: '400' as TextStyle['fontWeight'],
  fontWeightMedium: '500' as TextStyle['fontWeight'],
  fontWeightSemibold: '600' as TextStyle['fontWeight'],
  fontWeightBold: '700' as TextStyle['fontWeight'],
  lineHeightTight: 1.25,
  lineHeightNormal: 1.5,
  lineHeightLoose: 1.75,
  lineHeightArabic: 1.85,
  /** System fonts with good Arabic coverage on iOS/Android */
  arabicFontFamily: Platform.select({
    ios: 'Geeza Pro',
    android: 'sans-serif',
    default: undefined,
  }),
} as const;

export const shadows = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: {elevation: 2},
    default: {},
  }),
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    android: {elevation: 4},
    default: {},
  }),
  lg: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: 0.14,
      shadowRadius: 16,
    },
    android: {elevation: 8},
    default: {},
  }),
} as const;

export const touchTarget = 44;

export const layout = {
  songTileWidth: 148,
  songTileCoverSize: 148,
  heroHeight: 220,
  miniPlayerHeight: 64,
} as const;
