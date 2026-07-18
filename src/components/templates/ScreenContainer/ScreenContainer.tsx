import type {ReactNode} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';

type ScreenContainerProps = {
  children: ReactNode;
  scroll?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  bottomExtra?: number;
} & Pick<ScrollViewProps, 'keyboardShouldPersistTaps'>;

/** Centers content on tablets and applies consistent horizontal padding. */
export function ScreenContainer({
  children,
  scroll = false,
  refreshControl,
  contentContainerStyle,
  style,
  bottomExtra = 0,
  keyboardShouldPersistTaps,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const {colors, spacing} = useAppTheme();
  const {contentMaxWidth, horizontalPadding} = useResponsiveLayout();

  const inner = (
    <View
      style={[
        styles.inner,
        {
          maxWidth: contentMaxWidth,
          paddingHorizontal: horizontalPadding,
        },
      ]}>
      {children}
    </View>
  );

  if (scroll) {
    return (
      <ScrollView
        style={[styles.flex, {backgroundColor: colors.background}, style]}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: insets.bottom + spacing.xxl + bottomExtra,
          },
          contentContainerStyle,
        ]}
        refreshControl={refreshControl}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        showsVerticalScrollIndicator={false}>
        {inner}
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        styles.flex,
        styles.centered,
        {backgroundColor: colors.background},
        style,
      ]}>
      <View style={[styles.flex, styles.centered, {width: '100%'}]}>{inner}</View>
    </View>
  );
}

type ListScreenFrameProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Wraps full-height lists (FlashList) with max width + padding. */
export function ListScreenFrame({children, style}: ListScreenFrameProps) {
  const {colors} = useAppTheme();
  const {contentMaxWidth, horizontalPadding} = useResponsiveLayout();

  return (
    <View
      style={[
        styles.flex,
        styles.centered,
        {backgroundColor: colors.background},
        style,
      ]}>
      <View
        style={[
          styles.flex,
          {
            width: '100%',
            maxWidth: contentMaxWidth,
            paddingHorizontal: horizontalPadding,
          },
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
});
