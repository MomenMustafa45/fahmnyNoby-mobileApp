import {ScrollView, StyleSheet, View} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {useResponsiveLayout} from '../../../hooks/useResponsiveLayout';
import {SkeletonBox} from '../../atoms/SkeletonBox/SkeletonBox';

export function HomeScreenSkeleton() {
  const {colors, spacing, radii} = useAppTheme();
  const {
    contentMaxWidth,
    horizontalPadding,
    songTileWidth,
    songTileCoverSize,
    heroHeight,
  } = useResponsiveLayout();

  return (
    <ScrollView
      style={[styles.flex, {backgroundColor: colors.background}]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}>
      <View
        style={[
          styles.inner,
          {
            maxWidth: contentMaxWidth,
            paddingHorizontal: horizontalPadding,
          },
        ]}>
        <SkeletonBox height={36} width="70%" />
        <SkeletonBox height={16} width="90%" />
        <View
          style={{
            width: '100%',
            height: heroHeight,
            borderRadius: radii.xl,
            backgroundColor: colors.skeleton,
            marginVertical: spacing.md,
          }}
        />
        <SkeletonBox height={22} width="40%" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1, 2, 3].map(k => (
            <View
              key={k}
              style={{
                width: songTileWidth,
                marginRight: spacing.sm,
              }}>
              <View
                style={{
                  width: songTileCoverSize,
                  height: songTileCoverSize,
                  borderRadius: radii.md,
                  backgroundColor: colors.skeleton,
                }}
              />
              <SkeletonBox height={14} />
              <SkeletonBox height={12} width="80%" />
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 8,
  },
});
