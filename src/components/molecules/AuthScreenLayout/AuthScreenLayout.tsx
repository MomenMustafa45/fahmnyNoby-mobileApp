import {ReactNode} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Music2} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthScreenLayout({title, subtitle, children, footer}: Props) {
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii} = useAppTheme();
  const {contentMaxWidth, horizontalPadding} = useResponsiveLayout();

  return (
    <KeyboardAvoidingView
      style={[styles.flex, {backgroundColor: colors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
          alignItems: 'center',
        }}
        keyboardShouldPersistTaps="handled">
        <View
          style={{
            width: '100%',
            maxWidth: contentMaxWidth,
            paddingHorizontal: horizontalPadding,
          }}>
        <View style={styles.brand}>
          <View
            style={[
              styles.logoRing,
              {backgroundColor: colors.primary, borderRadius: radii.full},
            ]}>
            <Icon icon={Music2} size={32} color={colors.textInverse} />
          </View>
          <Text variant="heading" style={styles.brandTitle}>
            Fahmny Noby
          </Text>
        </View>
        <Text variant="title">{title}</Text>
        {subtitle ? (
          <Text muted style={{marginTop: spacing.xs, marginBottom: spacing.lg}}>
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
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  brand: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoRing: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    letterSpacing: 0.3,
  },
  form: {
    gap: 4,
  },
});
