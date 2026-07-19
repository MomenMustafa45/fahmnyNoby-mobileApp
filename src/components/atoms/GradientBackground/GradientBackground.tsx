import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg';
import {palette} from '../../../constants/theme';

type Props = {
  style?: StyleProp<ViewStyle>;
  variant?: 'auth' | 'home';
};

export function GradientBackground({style, variant = 'auth'}: Props) {
  const stops =
    variant === 'auth'
      ? [
          {offset: '0%', color: palette.authGradientTop},
          {offset: '100%', color: palette.authGradientBottom},
        ]
      : [
          {offset: '0%', color: '#1E1B4B'},
          {offset: '45%', color: '#0C0A14'},
          {offset: '100%', color: '#0C0A14'},
        ];

  return (
    <View style={[styles.fill, style]}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            {stops.map(s => (
              <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#bg)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
  },
});
