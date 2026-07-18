import {StyleSheet, View} from 'react-native';
import {User} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {RemoteImage} from '../RemoteImage/RemoteImage';
import {Icon} from '../Icon/Icon';

type Props = {
  uri: string | null | undefined;
  size?: number;
  borderWidth?: number;
};

export function Avatar({uri, size = 56, borderWidth = 0}: Props) {
  const {colors, radii} = useAppTheme();

  if (uri) {
    return (
      <RemoteImage
        uri={uri}
        size={size}
        borderRadius={radii.full}
        style={
          borderWidth > 0
            ? {borderWidth, borderColor: colors.border}
            : undefined
        }
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.surfaceMuted,
          borderWidth,
          borderColor: colors.border,
        },
      ]}>
      <Icon icon={User} size={size * 0.45} color={colors.textSecondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
