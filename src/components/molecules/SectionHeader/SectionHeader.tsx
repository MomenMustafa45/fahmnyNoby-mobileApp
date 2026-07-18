import {Pressable, StyleSheet, View} from 'react-native';
import {ChevronRight} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  title: string;
  onSeeAll?: () => void;
  seeAllLabel?: string;
};

export function SectionHeader({title, onSeeAll, seeAllLabel}: Props) {
  const {spacing, colors} = useAppTheme();

  return (
    <View style={[styles.row, {marginBottom: spacing.sm, marginTop: spacing.lg}]}>
      <Text variant="title" style={styles.title}>
        {title}
      </Text>
      {onSeeAll && seeAllLabel ? (
        <Pressable
          accessibilityRole="button"
          onPress={onSeeAll}
          hitSlop={8}
          style={({pressed}) => [styles.seeAll, pressed && {opacity: 0.7}]}>
          <Text variant="label" style={{color: colors.primary}}>
            {seeAllLabel}
          </Text>
          <Icon icon={ChevronRight} size={18} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
