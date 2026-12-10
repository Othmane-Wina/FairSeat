/**
 * FairSeat Spacing System
 * Base unit: 4px. All spacing is a multiple of 4.
 */

export const spacing = {
  px: 1,
  s0_5: 2,
  s1: 4,
  s1_5: 6,
  s2: 8,
  s2_5: 10,
  s3: 12,
  s3_5: 14,
  s4: 16,
  s5: 20,
  s6: 24,
  s7: 28,
  s8: 32,
  s9: 36,
  s10: 40,
  s11: 44,
  s12: 48,
  s14: 56,
  s16: 64,
  s20: 80,
  s24: 96,
} as const;

export type SpacingKey = keyof typeof spacing;

export const insets = {
  screenHorizontal: 24,
  screenVertical: 24,
  cardMd: 16,
  cardLg: 20,
  componentXs: 4,
  componentSm: 8,
  componentMd: 12,
  componentLg: 16,
  sectionSm: 20,
  sectionMd: 24,
  sectionLg: 32,
  bottomNavHeight: 80,
  topBarHeight: 52,
  touchTarget: 44,
  touchTargetLg: 48,
} as const;
