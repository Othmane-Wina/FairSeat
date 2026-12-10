/**
 * FairSeat Typography System
 *
 * Font stack: DM Mono (monospace data/codes) + DM Sans (UI).
 * Monospace font intentionally used for queue numbers, seat codes,
 * hardware keys — reinforcing the "verified, precise, technical" brand feel.
 */

import { Platform } from 'react-native';

export const fontFamilies = {
  // Display & UI — DM Sans
  sansRegular: 'DMSans-Regular',
  sansMedium: 'DMSans-Medium',
  sansSemiBold: 'DMSans-SemiBold',
  sansBold: 'DMSans-Bold',

  // Data, codes, numbers — DM Mono
  monoRegular: 'DMMono-Regular',
  monoMedium: 'DMMono-Medium',

  // System fallbacks
  system: Platform.OS === 'ios' ? 'System' : 'Roboto',
} as const;

export const fontSizes = {
  xs: 11,
  sm: 12,
  md: 14,
  base: 15,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 28,
  '5xl': 32,
  '6xl': 40,
  '7xl': 48,
  '8xl': 56,
} as const;

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
} as const;

export const lineHeights = {
  tight: 1.15,
  snug: 1.25,
  normal: 1.4,
  relaxed: 1.6,
  loose: 1.8,
} as const;

export const letterSpacings = {
  tighter: -0.8,
  tight: -0.4,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.6,
} as const;

/**
 * Semantic text variants — use these in components.
 */
export const textVariants = {
  // Display
  displayLg: {
    fontFamily: fontFamilies.sansBold,
    fontSize: fontSizes['6xl'],
    lineHeight: fontSizes['6xl'] * lineHeights.tight,
    letterSpacing: letterSpacings.tighter,
    fontWeight: fontWeights.bold,
  },
  displayMd: {
    fontFamily: fontFamilies.sansBold,
    fontSize: fontSizes['5xl'],
    lineHeight: fontSizes['5xl'] * lineHeights.tight,
    letterSpacing: letterSpacings.tighter,
    fontWeight: fontWeights.bold,
  },

  // Headings
  h1: {
    fontFamily: fontFamilies.sansBold,
    fontSize: fontSizes['3xl'],
    lineHeight: fontSizes['3xl'] * lineHeights.snug,
    letterSpacing: letterSpacings.tight,
    fontWeight: fontWeights.bold,
  },
  h2: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: fontSizes['2xl'],
    lineHeight: fontSizes['2xl'] * lineHeights.snug,
    letterSpacing: letterSpacings.tight,
    fontWeight: fontWeights.semiBold,
  },
  h3: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.normal,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.semiBold,
  },
  h4: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: fontSizes.lg,
    lineHeight: fontSizes.lg * lineHeights.normal,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.medium,
  },

  // Body
  bodyLg: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.relaxed,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.regular,
  },
  bodyMd: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.relaxed,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.regular,
  },
  bodySm: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.relaxed,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.regular,
  },

  // Labels & captions
  label: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.normal,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.medium,
  },
  labelSm: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.normal,
    letterSpacing: letterSpacings.wider,
    fontWeight: fontWeights.medium,
  },
  caption: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.relaxed,
    letterSpacing: letterSpacings.normal,
    fontWeight: fontWeights.regular,
  },

  // Mono — for data
  monoLg: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: fontSizes['4xl'],
    lineHeight: fontSizes['4xl'] * lineHeights.snug,
    letterSpacing: letterSpacings.tight,
    fontWeight: fontWeights.medium,
  },
  monoMd: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.regular,
  },
  monoSm: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.normal,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.regular,
  },

  // Buttons
  btnLg: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.snug,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.semiBold,
  },
  btnMd: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.snug,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.semiBold,
  },
  btnSm: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.snug,
    letterSpacing: letterSpacings.wide,
    fontWeight: fontWeights.medium,
  },
} as const;

export type TextVariant = keyof typeof textVariants;
