/**
 * FairSeat Color System
 *
 * Design language: Dark-first, high-contrast, trust-signaling.
 * Primary accent is a vivid electric green — the colour of a verified pass.
 * Secondary is a phosphor amber for warnings & live indicators.
 */

export const palette = {
  // Brand
  green50: '#EDFFF5',
  green100: '#C6FFE1',
  green200: '#8DFFBE',
  green300: '#4DFF97',
  green400: '#1AFF77',
  green500: '#00E664', // Primary CTA
  green600: '#00C455',
  green700: '#009940',
  green800: '#006B2D',
  green900: '#003D19',

  // Amber (live / warning)
  amber300: '#FFD166',
  amber400: '#FFBA08',
  amber500: '#F9A825',

  // Red (error / expired)
  red400: '#FF6B6B',
  red500: '#EF233C',
  red600: '#C01A2F',

  // Neutral (backgrounds and surfaces)
  neutral0: '#FFFFFF',
  neutral50: '#F7F7FA',
  neutral100: '#EDEDF2',
  neutral200: '#D1D1DB',
  neutral300: '#A1A1B5',
  neutral400: '#6E6E87',
  neutral500: '#4A4A5E',
  neutral600: '#2D2D3E',
  neutral700: '#1C1C28',
  neutral800: '#13131C',
  neutral900: '#0A0A0F',

  // Pure
  black: '#000000',
  white: '#FFFFFF',
  transparent: 'transparent',
} as const;

export const colors = {
  // Brand primaries
  primary: palette.green500,
  primaryDark: palette.green700,
  primaryLight: palette.green300,
  primaryMuted: '#00E66420', // 12% opacity

  // Secondary / live indicator
  secondary: palette.amber400,
  secondaryMuted: '#FFBA0820',

  // Semantic
  success: palette.green500,
  successBg: '#00E66415',
  warning: palette.amber400,
  warningBg: '#FFBA0815',
  error: palette.red500,
  errorBg: '#EF233C15',
  info: '#60A5FA',
  infoBg: '#60A5FA15',

  // Backgrounds
  background: palette.neutral900,     // Main bg
  surface: palette.neutral800,        // Cards, sheets
  surfaceElevated: palette.neutral700, // Modals, popovers
  surfaceBorder: palette.neutral600,  // Borders

  // Text
  textPrimary: palette.neutral50,
  textSecondary: palette.neutral300,
  textTertiary: palette.neutral400,
  textDisabled: palette.neutral500,
  textInverse: palette.neutral900,
  textOnPrimary: palette.neutral900,

  // Interactive
  interactive: palette.green500,
  interactiveHover: palette.green400,
  interactivePressed: palette.green700,
  interactiveDisabled: palette.neutral500,

  // Input fields
  inputBackground: palette.neutral700,
  inputBorder: palette.neutral500,
  inputBorderFocused: palette.green500,
  inputBorderError: palette.red500,
  inputPlaceholder: palette.neutral400,

  // Navigation
  tabBarBackground: palette.neutral800,
  tabBarActive: palette.green500,
  tabBarInactive: palette.neutral400,
  tabBarBorder: palette.neutral700,

  // Status pills
  pillVerifiedBg: '#00E66420',
  pillVerifiedText: palette.green400,
  pillHighDemandBg: '#F9A82520',
  pillHighDemandText: palette.amber300,
  pillFairCapBg: '#60A5FA20',
  pillFairCapText: '#60A5FA',
  pillOkBg: '#00E66420',
  pillOkText: palette.green400,

  // Seat states
  seatAvailable: palette.green500,
  seatUnavailable: palette.neutral600,
  seatSelected: palette.green300,

  // Overlay / scrim
  overlay: '#00000088',
  scrim: '#00000060',
} as const;

export type ColorKey = keyof typeof colors;
export type PaletteKey = keyof typeof palette;
