import { Platform } from 'react-native';

const shadow = (
  color: string,
  offset: { width: number; height: number },
  blur: number,
  opacity: number,
  elevation: number,
) =>
  Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: offset,
      shadowRadius: blur,
      shadowOpacity: opacity,
    },
    android: {
      elevation,
    },
    default: {},
  });

export const shadows = {
  none: {},
  sm: shadow('#000', { width: 0, height: 2 }, 4, 0.3, 2),
  md: shadow('#000', { width: 0, height: 4 }, 8, 0.35, 4),
  lg: shadow('#000', { width: 0, height: 8 }, 16, 0.4, 8),
  xl: shadow('#000', { width: 0, height: 12 }, 24, 0.45, 12),
  glow: shadow('#00E664', { width: 0, height: 0 }, 12, 0.4, 4),
  glowLg: shadow('#00E664', { width: 0, height: 0 }, 24, 0.5, 8),
} as const;
