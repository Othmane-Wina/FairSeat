import React, { memo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { textVariants } from '../../theme/typography';

export type PillVariant =
  | 'highDemand'
  | 'verified'
  | 'fairCap'
  | 'ok'
  | 'live'
  | 'nonTransferable'
  | 'neutral';

interface PillProps {
  label: string;
  variant?: PillVariant;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
  PillVariant,
  { bg: string; text: string }
> = {
  highDemand: { bg: colors.pillHighDemandBg, text: colors.pillHighDemandText },
  verified: { bg: colors.pillVerifiedBg, text: colors.pillVerifiedText },
  fairCap: { bg: colors.pillFairCapBg, text: colors.pillFairCapText },
  ok: { bg: colors.pillOkBg, text: colors.pillOkText },
  live: { bg: colors.pillVerifiedBg, text: colors.pillVerifiedText },
  nonTransferable: { bg: colors.warningBg, text: colors.warning },
  neutral: { bg: colors.surface, text: colors.textSecondary },
};

const Pill = memo(function Pill({
  label,
  variant = 'neutral',
  style,
}: PillProps) {
  const { bg, text } = VARIANT_STYLES[variant];

  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  label: {
    ...textVariants.labelSm,
  },
});

export default Pill;
