import {StyleSheet, View} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {SkeletonBox} from '../../atoms/SkeletonBox/SkeletonBox';

type Props = {
  rows?: number;
};

export function ListRowsSkeleton({rows = 6}: Props) {
  const {spacing, radii, colors} = useAppTheme();

  return (
    <View style={{padding: spacing.md, gap: spacing.sm}}>
      {Array.from({length: rows}).map((_, i) => (
        <View
          key={i}
          style={[
            styles.row,
            {
              backgroundColor: colors.skeleton,
              borderRadius: radii.lg,
              height: 88,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
  },
});
