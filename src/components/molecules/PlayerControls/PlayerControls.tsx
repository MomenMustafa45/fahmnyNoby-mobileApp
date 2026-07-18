import {Pressable, StyleSheet, View} from 'react-native';
import {Pause, Play, RotateCcw, RotateCw} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Icon} from '../../atoms/Icon/Icon';

type Props = {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeekBack: () => void;
  onSeekForward: () => void;
};

export function PlayerControls({
  isPlaying,
  onTogglePlay,
  onSeekBack,
  onSeekForward,
}: Props) {
  const {colors, spacing, touchTarget} = useAppTheme();

  return (
    <View style={[styles.row, {gap: spacing.lg, marginVertical: spacing.md}]}>
      <ControlButton
        icon={RotateCcw}
        label="-10s"
        onPress={onSeekBack}
        size={touchTarget}
      />
      <Pressable
        accessibilityRole="button"
        onPress={onTogglePlay}
        style={({pressed}) => [
          styles.main,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.9 : 1,
            transform: [{scale: pressed ? 0.96 : 1}],
          },
        ]}>
        <Icon
          icon={isPlaying ? Pause : Play}
          size={32}
          color={colors.textInverse}
        />
      </Pressable>
      <ControlButton
        icon={RotateCw}
        label="+10s"
        onPress={onSeekForward}
        size={touchTarget}
      />
    </View>
  );
}

function ControlButton({
  icon,
  onPress,
  size,
}: {
  icon: typeof RotateCcw;
  label: string;
  onPress: () => void;
  size: number;
}) {
  const {colors} = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.secondary,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <Icon icon={icon} size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  secondary: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
