import {Platform, type TextStyle, type ViewStyle} from 'react-native';

export const palette = {
  primary: '#5055E5',
  primaryDark: '#3D42B8',
  primaryLight: '#6B70F0',
  accent: '#5055E5',
  accentMuted: '#A5A9F5',
  white: '#FFFFFF',
  black: '#0D0D0D',
  error: '#E53935',
  success: '#27AE60',
  warning: '#F39C12',
  link: '#2563EB',
  lineActive: '#E8E9FC',
  lineActiveBorder: '#5055E5',
  overlay: 'rgba(0,0,0,0.45)',
  overlayLight: 'rgba(0,0,0,0.25)',
  authGradientTop: '#2D1B69',
  authGradientBottom: '#0A0618',
  authCard: '#12101F',
  authCardBorder: '#4F46E5',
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
  link: string;
  header: string;
  tabBarActivePill: string;
  authCard: string;
  authCardBorder: string;
  inputFill: string;
  lyricTranslationBg: string;
  lyricTranslationText: string;
  lyricPronunciationBg: string;
  lyricPronunciationText: string;
};

export const lightColors: AppThemeColors = {
  primary: palette.primary,
  primaryDark: palette.primaryDark,
  accent: palette.accent,
  background: '#F4F4F8',
  backgroundElevated: '#EBEBF2',
  surface: palette.white,
  surfaceMuted: '#FAFAFC',
  text: '#1A1A1A',
  textSecondary: '#6B7280',
  textInverse: palette.white,
  border: '#E5E7EB',
  borderStrong: '#D1D5DB',
  error: palette.error,
  success: palette.success,
  warning: palette.warning,
  lineActive: palette.lineActive,
  lineActiveBorder: palette.lineActiveBorder,
  overlay: palette.overlay,
  tabBar: palette.white,
  skeleton: '#E5E7EB',
  skeletonHighlight: '#F3F4F6',
  link: palette.link,
  header: palette.primary,
  tabBarActivePill: palette.primary,
  authCard: palette.authCard,
  authCardBorder: palette.authCardBorder,
  inputFill: '#F9FAFB',
  lyricTranslationBg: '#5055E5',
  lyricTranslationText: '#FFFFFF',
  lyricPronunciationBg: '#F5D547',
  lyricPronunciationText: '#1A1A2E',
};

export const darkColors: AppThemeColors = {
  primary: palette.primaryLight,
  primaryDark: palette.primary,
  accent: palette.accentMuted,
  background: '#0C0A14',
  backgroundElevated: '#14121F',
  surface: '#1A1729',
  surfaceMuted: '#221F33',
  text: '#F4F2EF',
  textSecondary: '#9CA3AF',
  textInverse: palette.white,
  border: '#2E2A40',
  borderStrong: '#3F3A55',
  error: '#EF5350',
  success: '#2ECC71',
  warning: '#F1C40F',
  lineActive: '#2A2850',
  lineActiveBorder: palette.primaryLight,
  overlay: 'rgba(0,0,0,0.65)',
  tabBar: '#14121F',
  skeleton: '#2A2740',
  skeletonHighlight: '#353250',
  link: '#60A5FA',
  header: palette.primary,
  tabBarActivePill: palette.primary,
  authCard: palette.authCard,
  authCardBorder: palette.authCardBorder,
  inputFill: '#1E1B2E',
  lyricTranslationBg: '#5055E5',
  lyricTranslationText: '#FFFFFF',
  lyricPronunciationBg: '#EAB308',
  lyricPronunciationText: '#14121F',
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
