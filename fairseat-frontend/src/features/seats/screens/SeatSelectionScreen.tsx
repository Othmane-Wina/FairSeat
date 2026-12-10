import React, { useState, useCallback, useMemo, memo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { AppBar, Button, Card, StepIndicator } from '../../../components/ui';
import { useEventCategories, useSeats } from '../../events/hooks/useEvents';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { radius } from '../../../theme/radius';
import {
  type EventsStackParamList,
  type Seat,
  type SeatCategory,
  type SeatStatus,
} from '../../../types';

const FLOW_STEPS = [{ label: 'Queue' }, { label: 'Seats' }, { label: 'Pay' }];

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'SeatSelection'>;
  route: RouteProp<EventsStackParamList, 'SeatSelection'>;
}

type SeatColor = { bg: string; text: string };
const SEAT_COLORS: Record<SeatStatus, SeatColor> = {
  AVAILABLE: { bg: colors.seatAvailable, text: colors.textOnPrimary },
  UNAVAILABLE: { bg: colors.seatUnavailable, text: colors.textTertiary },
  SELECTED: { bg: colors.seatSelected, text: colors.textOnPrimary },
  HELD: { bg: colors.secondary, text: colors.textOnPrimary },
};

// ─── Seat Button ────────────────────────────────────────────────────────────

interface SeatButtonProps {
  seat: Seat;
  isSelected: boolean;
  onPress: (seat: Seat) => void;
}

const SeatButton = memo(function SeatButton({ seat, isSelected, onPress }: SeatButtonProps) {
  const effectiveStatus: SeatStatus = isSelected ? 'SELECTED' : seat.status;
  const { bg, text } = SEAT_COLORS[effectiveStatus];
  const isDisabled = seat.status === 'UNAVAILABLE';

  return (
    <Pressable
      onPress={() => !isDisabled && onPress(seat)}
      style={[styles.seatBtn, { backgroundColor: bg }]}
      disabled={isDisabled}
      accessibilityLabel={`Seat ${seat.row}${seat.number}`}
      accessibilityState={{ selected: isSelected, disabled: isDisabled }}
    >
      <Text style={[styles.seatLabel, { color: text }]}>
        {seat.row}{seat.number}
      </Text>
    </Pressable>
  );
});

// ─── Screen ─────────────────────────────────────────────────────────────────

export default function SeatSelectionScreen({ navigation, route }: Props) {
  const safeArea = useSafeAreaInsets();
  const { eventId } = route.params;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

  const { data: categories = [] } = useEventCategories(eventId);

  const activeCategoryId = selectedCategoryId || categories[0]?.id || '';

  const { data: seatsData } = useSeats(eventId, activeCategoryId);
  const seats = useMemo(() => seatsData ?? [], [seatsData]);

  // Group seats by row
  const rows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    seats.forEach((seat: Seat) => {
      const row = seat.row;
      if (!map.has(row)) map.set(row, []);
      map.get(row)!.push(seat);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [seats]);

  const handleSeatPress = useCallback((seat: Seat) => {
    setSelectedSeat((prev) => (prev?.id === seat.id ? null : seat));
  }, []);

  const handleProceed = useCallback(() => {
    if (!selectedSeat) return;
    navigation.navigate('Checkout', { 
      eventId, 
      seatNumbers: [selectedSeat.id],
      seatPrice: selectedSeat.price
    });
  }, [selectedSeat, eventId, navigation]);

  const selectedCategory = categories.find((c: SeatCategory) => c.id === activeCategoryId);

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <StepIndicator steps={FLOW_STEPS} currentStep={1} />

        {/* Header with countdown */}
        <View style={styles.seatHeader}>
          <Text style={styles.title}>Seat selection</Text>
          <View style={styles.timer}>
            <Text style={styles.timerLabel}>Time remaining</Text>
            <Text style={styles.timerValue}>10:00</Text>
          </View>
        </View>

        <Text style={styles.eventMeta}>
          Real Madrid vs. Barcelona · Santiago Bernabéu
        </Text>

        {/* Category tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
          <View style={styles.tabs}>
            {categories.map((cat: SeatCategory) => {
              const isActive = cat.id === activeCategoryId;
              return (
                <Pressable
                  key={cat.id}
                  style={[styles.tab, isActive && styles.tabActive]}
                  onPress={() => setSelectedCategoryId(cat.id)}
                >
                  <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Seat grid */}
        <Card padded={false} style={styles.gridCard}>
          {/* Pitch side indicator */}
          <View style={styles.pitchRow}>
            <Text style={styles.pitchLabel}>← PITCH SIDE →</Text>
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            {(['UNAVAILABLE', 'AVAILABLE', 'SELECTED'] as SeatStatus[]).map(
              (status) => (
                <View key={status} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: SEAT_COLORS[status].bg },
                    ]}
                  />
                  <Text style={styles.legendLabel}>
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </Text>
                </View>
              ),
            )}
          </View>

          {/* Grid */}
          <View style={styles.grid}>
            {rows.map(([row, rowSeats]) => (
              <View key={row} style={styles.gridRow}>
                {rowSeats.map((seat) => (
                  <SeatButton
                    key={seat.id}
                    seat={seat}
                    isSelected={selectedSeat?.id === seat.id}
                    onPress={handleSeatPress}
                  />
                ))}
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>

      {/* Sticky footer */}
      {selectedSeat && (
        <View
          style={[
            styles.footer,
            { paddingBottom: safeArea.bottom + 8 },
          ]}
        >
          <View style={styles.footerInfo}>
            <Text style={styles.footerMeta}>Selected seat</Text>
            <Text style={styles.footerSeat}>
              {selectedCategory?.name} · Row {selectedSeat.row} · Seat{' '}
              {selectedSeat.number} — {selectedSeat.price}
            </Text>
          </View>
          <Button
            variant="primary"
            size="md"
            label="Proceed to Payment"
            onPress={handleProceed}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
    gap: 16,
  },
  seatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { ...textVariants.h2, color: colors.textPrimary },
  timer: { alignItems: 'flex-end' },
  timerLabel: { ...textVariants.caption, color: colors.textTertiary },
  timerValue: {
    ...textVariants.h3,
    color: colors.secondary,
    fontFamily: 'DMMono-Medium',
  },
  eventMeta: { ...textVariants.bodySm, color: colors.textSecondary },
  tabsScroll: { marginHorizontal: -themeInsets.screenHorizontal },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: themeInsets.screenHorizontal,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  tabActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  tabLabel: { ...textVariants.bodySm, color: colors.textSecondary },
  tabLabelActive: { color: colors.primary },
  gridCard: { padding: 16, gap: 12 },
  pitchRow: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  pitchLabel: { ...textVariants.labelSm, color: colors.textTertiary },
  legend: { flexDirection: 'row', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 3 },
  legendLabel: { ...textVariants.caption, color: colors.textSecondary },
  grid: { gap: 6 },
  gridRow: { flexDirection: 'row', gap: 6 },
  seatBtn: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatLabel: { ...textVariants.caption },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: themeInsets.screenHorizontal,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
    gap: 12,
  },
  footerInfo: { flex: 1, gap: 2 },
  footerMeta: { ...textVariants.caption, color: colors.textTertiary },
  footerSeat: { ...textVariants.bodyMd, color: colors.textPrimary, fontWeight: '600' },
});
