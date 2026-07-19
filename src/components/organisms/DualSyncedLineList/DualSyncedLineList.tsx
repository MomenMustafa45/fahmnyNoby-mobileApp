import React, {memo, useCallback, useEffect, useRef} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {FlashList, type FlashListRef} from '@shopify/flash-list';
import type {SongLineDto} from '../../../api/types';
import {flashListLineProps} from '../../../constants/listPerformance';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {Text} from '../../atoms/Text/Text';

const ESTIMATED_LINE_PAIR_HEIGHT = 132;

type LinePairProps = {
  line: SongLineDto;
  isActive: boolean;
  onPress: (line: SongLineDto) => void;
};

const LinePairRow = memo(function LinePairRow({
  line,
  isActive,
  onPress,
}: LinePairProps) {
  const {colors, radii, spacing} = useAppTheme();

  return (
    <Pressable
      onPress={() => onPress(line)}
      style={({pressed}) => [
        styles.pairWrap,
        {marginBottom: spacing.sm, opacity: pressed ? 0.92 : 1},
      ]}>
      <View
        style={[
          styles.block,
          {
            backgroundColor: colors.lyricTranslationBg,
            borderRadius: radii.lg,
            borderWidth: isActive ? 2 : 0,
            borderColor: colors.textInverse,
          },
        ]}>
        <Text
          variant="arabic"
          style={[styles.lineText, {color: colors.lyricTranslationText}]}>
          {line.arabicTranslation}
        </Text>
      </View>
      <View
        style={[
          styles.block,
          styles.pronunciationBlock,
          {
            backgroundColor: colors.lyricPronunciationBg,
            borderRadius: radii.lg,
          },
        ]}>
        <Text
          variant="arabic"
          style={[styles.lineText, {color: colors.lyricPronunciationText}]}>
          {line.arabicPronunciation}
        </Text>
      </View>
    </Pressable>
  );
});

type Props = {
  lines: SongLineDto[];
  activeIndex: number;
  onLinePress: (line: SongLineDto) => void;
  autoScrollEnabled: boolean;
  onUserScrollBegin?: () => void;
};

export function DualSyncedLineList({
  lines,
  activeIndex,
  onLinePress,
  autoScrollEnabled,
  onUserScrollBegin,
}: Props) {
  const listRef = useRef<FlashListRef<SongLineDto>>(null);

  useEffect(() => {
    if (!autoScrollEnabled || activeIndex < 0 || lines.length === 0) {
      return;
    }
    const index = Math.min(activeIndex, lines.length - 1);
    requestAnimationFrame(() => {
      try {
        listRef.current?.scrollToIndex({
          index,
          animated: true,
          viewPosition: 0.25,
        });
      } catch {
        listRef.current?.scrollToOffset({
          offset: index * ESTIMATED_LINE_PAIR_HEIGHT,
          animated: true,
        });
      }
    });
  }, [activeIndex, autoScrollEnabled, lines.length]);

  const renderItem = useCallback(
    ({item, index}: {item: SongLineDto; index: number}) => (
      <LinePairRow
        line={item}
        isActive={index === activeIndex}
        onPress={onLinePress}
      />
    ),
    [activeIndex, onLinePress],
  );

  if (lines.length === 0) {
    return null;
  }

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
    minHeight: 240,
  },
  pairWrap: {
    width: '100%',
  },
  block: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  pronunciationBlock: {
    marginTop: 8,
  },
  lineText: {
    textAlign: 'right',
    lineHeight: 28,
  },
});
