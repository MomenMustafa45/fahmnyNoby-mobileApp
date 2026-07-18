import {Pressable, StyleSheet, View} from 'react-native';
import type {LucideIcon} from 'lucide-react-native';
import {Check} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  selectedLabel?: string;
  required?: boolean;
  onPress: () => void;
};

export function MediaPickButton({
  icon,
  title,
  subtitle,
  selectedLabel,
  required,
  onPress,
}: Props) {
  const {colors, spacing, radii, shadows} = useAppTheme();
  const picked = Boolean(selectedLabel);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.btn,
        shadows.sm,
        {
          borderColor: picked ? colors.primary : colors.border,
          backgroundColor: picked ? colors.lineActive : colors.surface,
          borderRadius: radii.lg,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View
        style={[
          styles.iconRing,
          {backgroundColor: colors.surfaceMuted},
        ]}>
        <Icon icon={icon} size={22} color={colors.primary} />
      </View>
      <View style={{flex: 1}}>
        <Text style={{fontWeight: '600'}}>
          {title}
          {required ? ' *' : ''}
        </Text>
        {picked ? (
          <Text variant="caption" numberOfLines={1}>
            {selectedLabel}
          </Text>
        ) : subtitle ? (
          <Text variant="caption" muted>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {picked ? (
        <Icon icon={Check} size={20} color={colors.success} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 72,
  },
  iconRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
