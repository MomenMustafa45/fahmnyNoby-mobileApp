import {Pressable, StyleSheet, View} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Avatar} from '../../atoms/Avatar/Avatar';
import {Text} from '../../atoms/Text/Text';

type Props = {
  name: string;
  photoUrl: string | null;
  onPress: () => void;
  size?: number;
};

export function SingerCircle({name, photoUrl, onPress, size = 88}: Props) {
  const {spacing, colors, radii, shadows} = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.wrap,
        {
          width: size + 20,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View
        style={[
          styles.card,
          shadows.sm,
          {
            backgroundColor: colors.surface,
            borderRadius: radii.lg,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.sm,
          },
        ]}>
        <Avatar uri={photoUrl} size={size} borderWidth={0} />
      </View>
      <Text
        variant="caption"
        numberOfLines={2}
        style={[styles.name, {marginTop: spacing.sm, maxWidth: size + 16}]}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginRight: 12,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    textAlign: 'center',
    fontWeight: '600',
  },
});
