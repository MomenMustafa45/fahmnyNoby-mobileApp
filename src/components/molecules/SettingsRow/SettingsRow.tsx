import type {ReactNode} from 'react';
import {Image, Pressable, StyleSheet, Switch, View, type ImageSourcePropType} from 'react-native';
import {ChevronLeft} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';

type Props = {
  label: string;
  iconSource?: ImageSourcePropType;
  onPress?: () => void;
  showChevron?: boolean;
  destructive?: boolean;
  trailing?: ReactNode;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
};

export function SettingsRow({
  label,
  iconSource,
  onPress,
  showChevron = true,
  destructive,
  trailing,
  switchValue,
  onSwitchChange,
}: Props) {
  const {colors, spacing, radii, shadows} = useAppTheme();
  const isSwitch = onSwitchChange !== undefined && switchValue !== undefined;

  const content = (
    <View style={[styles.row, {borderBottomColor: colors.border}]}>
      {iconSource ? (
        <View
          style={[
            styles.iconBox,
            shadows.sm,
            {
              backgroundColor: colors.surface,
              borderRadius: radii.md,
            },
          ]}>
          <Image source={iconSource} style={styles.iconImg} resizeMode="contain" />
        </View>
      ) : null}
      <Text
        style={[
          styles.label,
          {
            color: destructive ? colors.error : colors.text,
            flex: 1,
          },
        ]}>
        {label}
      </Text>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{false: colors.border, true: colors.link}}
          thumbColor={colors.surface}
        />
      ) : (
        trailing ??
        (showChevron && onPress ? (
          <Icon icon={ChevronLeft} size={20} color={colors.textSecondary} />
        ) : null)
      )}
    </View>
  );

  if (onPress && !isSwitch) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({pressed}) => [pressed && {opacity: 0.85}]}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImg: {
    width: 22,
    height: 22,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});
