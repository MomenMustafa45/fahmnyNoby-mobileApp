import FastImage, {type ImageStyle as FastImageStyle} from 'react-native-fast-image';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {colors, radii} from '../../../constants/theme';
import {resolveMediaUrl} from '../../../utils/mediaUrl';

type Props = {
  uri: string | null | undefined;
  size?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<FastImageStyle>;
  borderRadius?: number;
};

export function RemoteImage({
  uri,
  size = 56,
  width,
  height,
  style,
  imageStyle,
  borderRadius = radii.sm,
}: Props) {
  const resolved = resolveMediaUrl(uri);
  const w = width ?? size;
  const h = height ?? size;
  if (!resolved) {
    return (
      <View
        style={[
          styles.placeholder,
          {width: w, height: h, borderRadius},
          style,
        ]}
      />
    );
  }
  return (
    <FastImage
      source={{uri: resolved, priority: FastImage.priority.normal}}
      style={[{width: w, height: h, borderRadius}, imageStyle]}
      resizeMode={FastImage.resizeMode.cover}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.border,
  },
});
