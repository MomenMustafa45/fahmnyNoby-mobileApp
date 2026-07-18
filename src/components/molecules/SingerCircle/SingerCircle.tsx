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
  const {spacing} = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.wrap,
        {width: size + 12, maxWidth: size + 24, opacity: pressed ? 0.85 : 1},
      ]}>
      <Avatar uri={photoUrl} size={size} borderWidth={2} />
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
    marginRight: 16,
  },
  name: {
    textAlign: 'center',
    fontWeight: '600',
  },
});
