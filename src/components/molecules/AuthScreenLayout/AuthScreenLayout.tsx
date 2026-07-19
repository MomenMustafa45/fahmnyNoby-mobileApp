import {ReactNode} from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {designAssets} from '../../../assets/design/designAssets';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {GradientBackground} from '../../atoms/GradientBackground/GradientBackground';
import {Text} from '../../atoms/Text/Text';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthScreenLayout({title, subtitle, children, footer}: Props) {
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii, shadows, isDark} = useAppTheme();
  const {contentMaxWidth, horizontalPadding} = useResponsiveLayout();

  return (
    <View style={styles.flex}>
      <ImageBackground source={designAssets.authBg} style={styles.flex} resizeMode="cover">
        <GradientBackground />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: insets.top + spacing.xl,
              paddingBottom: insets.bottom + spacing.xl,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            keyboardShouldPersistTaps="handled">
            <View
              style={[
                styles.card,
                shadows.lg,
                {
                  maxWidth: contentMaxWidth,
                  marginHorizontal: horizontalPadding,
                  backgroundColor: isDark ? colors.authCard : colors.surface,
                  borderColor: colors.authCardBorder,
                  borderRadius: radii.xl,
                  padding: spacing.lg,
                  borderWidth: 1,
                },
              ]}>
              <Text variant="heading" style={{color: colors.text, textAlign: 'center'}}>
                {title}
              </Text>
              {subtitle ? (
                <Text
                  muted
                  style={{
                    marginTop: spacing.xs,
                    marginBottom: spacing.lg,
                    textAlign: 'center',
                  }}>
                  {subtitle}
                </Text>
              ) : (
                <View style={{height: spacing.lg}} />
              )}
              <View style={styles.form}>{children}</View>
              {footer ? <View style={{marginTop: spacing.lg}}>{footer}</View> : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  card: {
    width: '100%',
    alignSelf: 'center',
  },
  form: {
    gap: 4,
  },
});
