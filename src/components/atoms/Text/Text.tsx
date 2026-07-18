import {StyleSheet, type TextProps} from 'react-native';
import {Text as RNText} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {typography as typoTokens} from '../../../constants/theme';

type Props = TextProps & {
  variant?:
    | 'display'
    | 'heading'
    | 'title'
    | 'body'
    | 'caption'
    | 'label'
    | 'arabic';
  color?: string;
  muted?: boolean;
};

export function Text({
  variant = 'body',
  color,
  muted,
  style,
  ...rest
}: Props) {
  const {colors, typography} = useAppTheme();
  const resolvedColor =
    color ?? (muted ? colors.textSecondary : colors.text);

  return (
    <RNText
      style={[
        styles.base,
        variantStyles(variant, typography, colors),
        {color: resolvedColor},
        style,
      ]}
      {...rest}
    />
  );
}

function variantStyles(
  variant: NonNullable<Props['variant']>,
  typography: typeof typoTokens,
  colors: ReturnType<typeof useAppTheme>['colors'],
) {
  switch (variant) {
    case 'display':
      return {
        fontSize: typography.fontSizeDisplay,
        fontWeight: typography.fontWeightBold,
        lineHeight: typography.fontSizeDisplay * typography.lineHeightTight,
      };
    case 'heading':
      return {
        fontSize: typography.fontSizeXl,
        fontWeight: typography.fontWeightBold,
        lineHeight: typography.fontSizeXl * typography.lineHeightTight,
      };
    case 'title':
      return {
        fontSize: typography.fontSizeLg,
        fontWeight: typography.fontWeightBold,
      };
    case 'caption':
      return {
        fontSize: typography.fontSizeSm,
        lineHeight: typography.fontSizeSm * typography.lineHeightNormal,
        color: colors.textSecondary,
      };
    case 'label':
      return {
        fontSize: typography.fontSizeSm,
        fontWeight: typography.fontWeightSemibold,
      };
    case 'arabic':
      return {
        fontSize: typography.fontSizeLine,
        lineHeight: typography.fontSizeLine * typography.lineHeightArabic,
        writingDirection: 'rtl' as const,
        textAlign: 'right' as const,
        fontFamily: typography.arabicFontFamily,
      };
    default:
      return {
        fontSize: typography.fontSizeMd,
        lineHeight: typography.fontSizeMd * typography.lineHeightNormal,
      };
  }
}

const styles = StyleSheet.create({
  base: {},
});
