import {useRef, useState} from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  View,
} from 'react-native';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

type Props = {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
  onScrubStart?: () => void;
  onScrubEnd?: () => void;
  variant?: 'default' | 'onDark';
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) ? seconds : 0;
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function PlaybackSeekBar({
  position,
  duration,
  onSeek,
  onScrubStart,
  onScrubEnd,
  variant = 'default',
}: Props) {
  const {colors, radii, spacing} = useAppTheme();
  const trackBg = variant === 'onDark' ? 'rgba(255,255,255,0.35)' : colors.border;
  const fillColor = variant === 'onDark' ? colors.surface : colors.primary;
  const thumbColor = variant === 'onDark' ? colors.surface : colors.primary;
  const thumbBorder = variant === 'onDark' ? colors.primary : colors.surface;
  const labelColor = variant === 'onDark' ? colors.textInverse : colors.text;
  const trackWidthRef = useRef(0);
  const durationRef = useRef(duration);
  durationRef.current = duration > 0 ? duration : 1;
  const callbacksRef = useRef({onSeek, onScrubStart, onScrubEnd});
  callbacksRef.current = {onSeek, onScrubStart, onScrubEnd};

  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPosition, setScrubPosition] = useState(0);

  const totalDuration = durationRef.current;
  const displayedPosition = isScrubbing ? scrubPosition : position;
  const progressRatio = clamp(displayedPosition / totalDuration, 0, 1);

  const seekFromX = (locationX: number) => {
    const width = trackWidthRef.current;
    if (width <= 0) {
      return 0;
    }
    const ratio = clamp(locationX / width, 0, 1);
    return ratio * durationRef.current;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: evt => {
        callbacksRef.current.onScrubStart?.();
        setIsScrubbing(true);
        setScrubPosition(seekFromX(evt.nativeEvent.locationX));
      },
      onPanResponderMove: evt => {
        setScrubPosition(seekFromX(evt.nativeEvent.locationX));
      },
      onPanResponderRelease: evt => {
        const next = seekFromX(evt.nativeEvent.locationX);
        setScrubPosition(next);
        callbacksRef.current.onSeek(next);
        setIsScrubbing(false);
        callbacksRef.current.onScrubEnd?.();
      },
      onPanResponderTerminate: () => {
        setIsScrubbing(false);
        callbacksRef.current.onScrubEnd?.();
      },
    }),
  ).current;

  const onTrackLayout = (event: LayoutChangeEvent) => {
    trackWidthRef.current = event.nativeEvent.layout.width;
  };

  const remaining = Math.max(0, duration - displayedPosition);

  return (
    <View style={{marginBottom: spacing.md}}>
      <View
        style={styles.track}
        onLayout={onTrackLayout}
        {...panResponder.panHandlers}>
        <View
          style={[
            styles.trackBg,
            {backgroundColor: trackBg, borderRadius: radii.full},
          ]}
        />
        <View
          style={[
            styles.fill,
            {
              width: `${progressRatio * 100}%`,
              backgroundColor: fillColor,
              borderRadius: radii.full,
            },
          ]}
        />
        <View
          style={[
            styles.thumb,
            {
              left: `${progressRatio * 100}%`,
              backgroundColor: thumbColor,
              borderColor: thumbBorder,
            },
          ]}
          pointerEvents="none"
        />
      </View>
      <View style={styles.labels}>
        <Text variant="caption" style={{color: labelColor}}>
          {formatTime(displayedPosition)}
        </Text>
        <Text variant="caption" style={{color: labelColor}}>
          −{formatTime(remaining)}
        </Text>
      </View>
    </View>
  );
}

const THUMB_SIZE = 18;

const styles = StyleSheet.create({
  track: {
    height: 40,
    justifyContent: 'center',
  },
  trackBg: {
    height: 5,
    width: '100%',
  },
  fill: {
    position: 'absolute',
    height: 5,
    left: 0,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    marginLeft: -THUMB_SIZE / 2,
    borderRadius: THUMB_SIZE / 2,
    top: 11,
    borderWidth: 2,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
