import React, {memo, useCallback, useEffect, useRef} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {FlashList, type FlashListRef} from '@shopify/flash-list';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import type {SongLineDto} from '../../../api/types';
import {flashListLineProps} from '../../../constants/listPerformance';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

type LineRowProps = {
  line: SongLineDto;
  isActive: boolean;
  text: string;
  onPress: (line: SongLineDto) => void;
};

const LineRow = memo(function LineRow({
  line,
  isActive,
  text,
  onPress,
}: LineRowProps) {
  const {colors, radii, spacing} = useAppTheme();
  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [{scale: withTiming(isActive ? 1.02 : 1, {duration: 180})}],
      opacity: withTiming(isActive ? 1 : 0.72, {duration: 180}),
    }),
    [isActive],
  );

  return (
    <Animated.View entering={FadeIn.duration(120)}>
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={() => onPress(line)}
          style={[
            styles.lineRow,
            {
              paddingVertical: spacing.sm,
              paddingHorizontal: spacing.md,
              borderRadius: radii.md,
              marginBottom: spacing.xs,
            },
            isActive && {
              backgroundColor: colors.lineActive,
              borderWidth: 1,
              borderColor: colors.lineActiveBorder,
            },
          ]}>
          <Text
            variant="arabic"
            style={[styles.lineText, isActive && styles.lineTextActive]}>
            {text}
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});

type Props = {
  lines: SongLineDto[];
  activeIndex: number;
  mode: 'translation' | 'pronunciation';
  onLinePress: (line: SongLineDto) => void;
  autoScrollEnabled: boolean;
  onUserScrollBegin?: () => void;
};

export function SyncedLineList({
  lines,
  activeIndex,
  mode,
  onLinePress,
  autoScrollEnabled,
  onUserScrollBegin,
}: Props) {
  const listRef = useRef<FlashListRef<SongLineDto>>(null);

  useEffect(() => {
    if (!autoScrollEnabled || activeIndex < 0) {
      return;
    }
    listRef.current?.scrollToIndex({
      index: activeIndex,
      animated: true,
      viewPosition: 0.35,
    });
  }, [activeIndex, autoScrollEnabled]);

  const renderItem = useCallback(
    ({item, index}: {item: SongLineDto; index: number}) => (
      <LineRow
        line={item}
        isActive={index === activeIndex}
        text={
          mode === 'translation'
            ? item.arabicTranslation
            : item.arabicPronunciation
        }
        onPress={onLinePress}
      />
    ),
    [activeIndex, mode, onLinePress],
  );

  return (
    <View style={styles.container}>
      <FlashList
        ref={listRef}
        data={lines}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={onUserScrollBegin}
        {...flashListLineProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 160,
  },
  lineRow: {},
  lineText: {},
  lineTextActive: {
    fontWeight: '700',
  },
});
