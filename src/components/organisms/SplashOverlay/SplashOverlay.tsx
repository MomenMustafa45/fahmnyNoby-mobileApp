import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {Music2} from 'lucide-react-native';
import {palette} from '../../../constants/theme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  visible: boolean;
};

export function SplashOverlay({visible}: Props) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="auto">
      <View style={styles.logoRing}>
        <Icon icon={Music2} size={36} color={palette.white} />
      </View>
      <Text style={styles.title}>Fahmny Noby</Text>
      <ActivityIndicator size="small" color={palette.white} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: palette.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: palette.white,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  spinner: {
    marginTop: 24,
  },
});
