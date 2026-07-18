import {StyleSheet, View} from 'react-native';
import {colors, radii, spacing} from '../../../constants/theme';

type Props = {
  height?: number;
  width?: number | `${number}%`;
};

export function SkeletonBox({height = 16, width = '100%'}: Props) {
  return <View style={[styles.box, {height, width}]} />;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.border,
    borderRadius: radii.sm,
    marginBottom: spacing.sm,
  },
});
