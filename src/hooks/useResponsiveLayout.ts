import {useMemo} from 'react';
import {useWindowDimensions} from 'react-native';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export type ResponsiveLayout = {
  width: number;
  height: number;
  isTablet: boolean;
  isLargeTablet: boolean;
  isCompact: boolean;
  contentMaxWidth: number;
  horizontalPadding: number;
  songTileWidth: number;
  songTileCoverSize: number;
  heroHeight: number;
  heroSlideWidth: number;
  singerGridColumns: number;
  singerAvatarSize: number;
  listCoverSize: number;
  playerCoverSize: number;
  isWidePlayer: boolean;
  modalMaxWidth: number;
};

export function getResponsiveLayout(width: number, height: number): ResponsiveLayout {
  const isTablet = width >= 600;
  const isLargeTablet = width >= 900;
  const isCompact = width < 360;

  const contentMaxWidth = isLargeTablet ? 780 : isTablet ? 640 : width;
  const horizontalPadding = isTablet ? 24 : isCompact ? 12 : 16;

  const boundedWidth = Math.min(width, contentMaxWidth);
  const innerWidth = boundedWidth - horizontalPadding * 2;

  const songTileWidth = clamp(Math.round(innerWidth * 0.4), 118, 176);
  const songTileCoverSize = songTileWidth;
  const heroHeight = clamp(Math.round(innerWidth * 0.52), 176, 300);
  const heroSlideWidth = innerWidth;

  const singerGridColumns = isLargeTablet ? 6 : isTablet ? 5 : isCompact ? 3 : 4;
  const singerAvatarSize = clamp(
    Math.floor((boundedWidth - horizontalPadding * 2) / singerGridColumns - 12),
    64,
    112,
  );

  const listCoverSize = clamp(Math.round(innerWidth * 0.18), 56, 80);
  const playerCoverSize = isTablet ? 200 : clamp(Math.round(width * 0.42), 120, 168);

  return {
    width,
    height,
    isTablet,
    isLargeTablet,
    isCompact,
    contentMaxWidth,
    horizontalPadding,
    songTileWidth,
    songTileCoverSize,
    heroHeight,
    heroSlideWidth,
    singerGridColumns,
    singerAvatarSize,
    listCoverSize,
    playerCoverSize,
    isWidePlayer: width >= 700,
    modalMaxWidth: isTablet ? 480 : width,
  };
}

export function useResponsiveLayout(): ResponsiveLayout {
  const {width, height} = useWindowDimensions();
  return useMemo(() => getResponsiveLayout(width, height), [width, height]);
}
