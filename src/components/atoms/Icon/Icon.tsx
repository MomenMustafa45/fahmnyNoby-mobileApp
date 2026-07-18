import type {LucideIcon} from 'lucide-react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';

type Props = {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({icon: LucideComponent, size = 22, color, strokeWidth = 2}: Props) {
  const {colors} = useAppTheme();
  return (
    <LucideComponent
      size={size}
      color={color ?? colors.text}
      strokeWidth={strokeWidth}
    />
  );
}
