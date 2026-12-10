import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { AppBar, Button, Card, Pill } from '../../../components/ui';
import checkoutApi from '../api/checkoutApi';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { radius } from '../../../theme/radius';
import { type EventsStackParamList } from '../../../types';

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'OrderConfirmation'>;
  route: RouteProp<EventsStackParamList, 'OrderConfirmation'>;
}

export default function OrderConfirmationScreen({ navigation, route }: Props) {
  const safeArea = useSafeAreaInsets();
  const { orderId } = route.params;

  // Fetch the real BookingResponseDTO from your Postgres database
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => checkoutApi.getOrder(orderId),
    staleTime: Infinity,
  });

  const handleGoToWallet = useCallback(() => {
    // Navigate directly to the new Wallet screen!
    navigation.reset({ index: 0, routes: [{ name: 'Wallet' }] });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Success hero */}
        <View style={styles.hero}>
          <View style={styles.checkCircle}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
          <Text style={styles.heroTitle}>Purchase confirmed</Text>
          <Text style={styles.heroSubtitle}>
            Your tickets are secured and bound to your verified identity.
          </Text>
        </View>

        {isLoading && <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }} />}

        {/* Order detail card matching your Spring Boot DTO */}
        {order && (
          <Card style={styles.orderCard}>
            <Text style={styles.sectionTitle}>Order summary</Text>
            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Game ID</Text>
              <Text style={styles.rowValue}>{order.gameId}</Text>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Status</Text>
              <Pill label={order.status} variant="ok" />
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Seats</Text>
              <Text style={styles.rowValue}>
                {order.items.map((item: { seatNumber: string }) => item.seatNumber.replace(/_/g, ' ')).join(', ')}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total paid</Text>
              <Text style={styles.totalValue}>
                MAD {order.totalAmount.toFixed(2)}
              </Text>
            </View>

            <View style={styles.orderId}>
              <Text style={styles.orderIdLabel}>Order ID</Text>
              <Text style={styles.orderIdValue}>{order.id}</Text>
            </View>
          </Card>
        )}

        {/* Anti-scalping notice */}
        <Card style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>🔒 Anti-scalping protection active</Text>
          <View style={styles.noticeRow}>
            <Pill label="Non-transferable" variant="nonTransferable" />
            <Text style={styles.noticeText}>
              This ticket is cryptographically bound to your verified identity
              and cannot be transferred outside the FairSeat app.
            </Text>
          </View>
          <View style={styles.noticeRow}>
            <Pill label="Fair cap enforced" variant="fairCap" />
            <Text style={styles.noticeText}>
              If you resell, the price is capped at the original retail value.
            </Text>
          </View>
        </Card>

        <Button
          variant="primary"
          size="lg"
          label="View in My Wallet"
          onPress={handleGoToWallet}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 24,
    gap: 20,
  },
  hero: { alignItems: 'center', gap: 12, paddingVertical: 8 },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primaryMuted,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: { fontSize: 32, color: colors.primary },
  heroTitle: { ...textVariants.h1, color: colors.textPrimary },
  heroSubtitle: {
    ...textVariants.bodyMd,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  orderCard: { gap: 10 },
  sectionTitle: { ...textVariants.h4, color: colors.textPrimary },
  divider: { height: 1, backgroundColor: colors.surfaceBorder },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  rowLabel: { ...textVariants.bodyMd, color: colors.textSecondary, flex: 1 },
  rowValue: {
    ...textVariants.bodyMd,
    color: colors.textPrimary,
    flex: 2,
    textAlign: 'right',
  },
  totalLabel: {
    ...textVariants.bodyLg,
    color: colors.textPrimary,
    fontWeight: '700',
    flex: 1,
  },
  totalValue: {
    ...textVariants.bodyLg,
    color: colors.primary,
    fontWeight: '700',
    fontFamily: 'DMMono-Medium',
    flex: 2,
    textAlign: 'right',
  },
  orderId: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    padding: 10,
    gap: 4,
  },
  orderIdLabel: { ...textVariants.caption, color: colors.textTertiary },
  orderIdValue: {
    ...textVariants.monoSm,
    color: colors.textSecondary,
  },
  noticeCard: { gap: 12 },
  noticeTitle: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '600' },
  noticeRow: { gap: 6 },
  noticeText: { ...textVariants.bodySm, color: colors.textSecondary },
});