import React, { useState, useCallback, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation } from '@tanstack/react-query';

import { AppBar, Button, Card, Pill } from '../../../components/ui';
import ResaleModal from '../../marketplace/components/ResaleModal';
import profileApi from '../api/profileApi';
import { useAuthStore } from '../../auth/store/authStore';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { radius } from '../../../theme/radius';
import { type Ticket } from '../../../types';
import { type TicketDTO } from '../../tickets/api/ticketsApi';

const QR_REFRESH_SECONDS = 30;

export default function ProfileScreen() {
  const safeArea = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [resaleModalVisible, setResaleModalVisible] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [qrCountdown, setQrCountdown] = useState(QR_REFRESH_SECONDS);

  const { data: ticketsData } = useQuery({
    queryKey: ['profile', 'tickets'],
    queryFn: profileApi.getTickets,
    staleTime: 30_000,
  });

  const tickets = ticketsData?.data ?? [];
  const primaryTicket = tickets[0] ?? null;

  // QR token countdown & auto-refresh
  const { mutateAsync: refreshQr } = useMutation({
    mutationFn: (ticketId: string) => profileApi.refreshQrToken(ticketId),
  });

  const primaryTicketId = primaryTicket?.id;

  useEffect(() => {
    if (!primaryTicketId) return;
    const interval = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          void refreshQr(primaryTicketId);
          return QR_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [primaryTicketId, refreshQr]);

  const handleListTicket = useCallback((ticket: Ticket) => {
    setSelectedTicket(ticket);
    setResaleModalVisible(true);
  }, []);

  const initials = user?.displayName
    ? user.displayName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const qrProgress = qrCountdown / QR_REFRESH_SECONDS;

  const selectedTicketDto: TicketDTO | null = selectedTicket
    ? {
        id: selectedTicket.id,
        bookingId: Number(selectedTicket.orderId) || 0,
        userId: user?.id ?? '',
        gameId: Number(selectedTicket.event.id) || 0,
        status:
          selectedTicket.status === 'LISTED'
            ? 'RESALE_LOCKED'
            : selectedTicket.status === 'ACTIVE'
              ? 'ACTIVE'
              : 'REVOKED',
        qrSecret: selectedTicket.qrToken,
        createdAt: selectedTicket.createdAt,
      }
    : null;

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + themeInsets.bottomNavHeight + 16 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Profile and wallet</Text>

        {/* Identity card */}
        <Card style={styles.identityCard}>
          {/* Avatar + user info */}
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.displayName ?? '—'}</Text>
              <Text style={styles.userEmail}>{user?.email ?? '—'}</Text>
            </View>
            {user?.isVerified && <Pill label="Verified" variant="verified" />}
          </View>

          {/* Status box */}
          <View style={styles.statusBox}>
            <Text style={styles.statusText}>Status: Verified Fan Profile</Text>
            <Text style={styles.statusSubtext}>
              Behavioural analysis + hardware binding active
            </Text>
          </View>

          {/* HW fingerprint */}
          <Text style={styles.hwLabel}>Hardware fingerprint bound</Text>
          <View style={styles.hwBox}>
            <Text style={styles.hwKey} numberOfLines={1}>
              {user?.hardwareFingerprint ?? 'Not bound'}
            </Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>My ticket wallet</Text>

        {/* Ticket pass */}
        {primaryTicket && (
          <Card style={styles.ticketPass} padded={false}>
            {/* Pass header */}
            <View style={styles.passHeader}>
              <Text style={styles.passEventTitle}>
                {primaryTicket.event.title}
              </Text>
              <Text style={styles.passEventSubtitle}>
                {primaryTicket.event.subtitle} —{' '}
                {new Date(primaryTicket.event.date).toLocaleDateString('en-GB', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>

            {/* Seat info */}
            <View style={styles.seatInfoRow}>
              <View style={styles.seatBlock}>
                <Text style={styles.seatBlockLabel}>Section</Text>
                <Text style={styles.seatBlockValue}>
                  {primaryTicket.seat.categoryId}
                </Text>
              </View>
              <View style={styles.seatBlock}>
                <Text style={styles.seatBlockLabel}>Seat</Text>
                <Text style={styles.seatBlockValue}>
                  Row {primaryTicket.seat.row}, Seat {primaryTicket.seat.number}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* QR area */}
            <View style={styles.qrArea}>
              <Pill label="LIVE VERIFIED PASS" variant="live" style={styles.livePill} />

              {/* QR placeholder — replace with real QR lib */}
              <View style={styles.qrPlaceholder}>
                <Text style={styles.qrPlaceholderText}>QR</Text>
              </View>

              <Text style={styles.qrCountdown}>
                Security token refreshes in: {qrCountdown}s
              </Text>

              {/* QR progress bar */}
              <View style={styles.qrBarTrack}>
                <View
                  style={[
                    styles.qrBarFill,
                    { width: `${qrProgress * 100}%` },
                  ]}
                />
              </View>
            </View>

            {/* Non-transferable badge */}
            <View style={styles.nonTransfer}>
              <Pill label="Non-Transferable Outside App" variant="nonTransferable" />
            </View>

            {/* List on marketplace */}
            {!primaryTicket.isTransferable ? null : (
              <View style={styles.listBtnWrapper}>
                <Button
                  variant="outline"
                  size="md"
                  label="List Ticket on Marketplace"
                  onPress={() => handleListTicket(primaryTicket)}
                  fullWidth
                />
              </View>
            )}

            {/* For demo — always show list button */}
            <View style={styles.listBtnWrapper}>
              <Button
                variant="outline"
                size="md"
                label="List Ticket on Marketplace"
                onPress={() => handleListTicket(primaryTicket)}
                fullWidth
              />
            </View>
          </Card>
        )}

        {tickets.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎟️</Text>
            <Text style={styles.emptyTitle}>No tickets yet</Text>
            <Text style={styles.emptySubtitle}>
              Your purchased tickets will appear here.
            </Text>
          </View>
        )}
      </ScrollView>

      <ResaleModal
        visible={resaleModalVisible}
        ticket={selectedTicketDto}
        onClose={() => setResaleModalVisible(false)}
        onSuccess={() => {
          setResaleModalVisible(false);
          setSelectedTicket(null);
        }}
      />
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
  pageTitle: { ...textVariants.h2, color: colors.textPrimary },
  identityCard: { gap: 12 },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...textVariants.h4, color: colors.primary },
  userInfo: { flex: 1, gap: 2 },
  userName: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '600' },
  userEmail: { ...textVariants.caption, color: colors.textSecondary },
  statusBox: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  statusText: { ...textVariants.bodyMd, color: colors.textPrimary },
  statusSubtext: { ...textVariants.bodySm, color: colors.textSecondary },
  hwLabel: { ...textVariants.label, color: colors.textSecondary },
  hwBox: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    padding: 8,
  },
  hwKey: {
    ...textVariants.monoSm,
    color: colors.primary,
  },
  sectionTitle: { ...textVariants.h3, color: colors.textPrimary },
  ticketPass: { overflow: 'hidden' },
  passHeader: {
    padding: 16,
    backgroundColor: colors.surfaceElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
    gap: 4,
  },
  passEventTitle: { ...textVariants.h3, color: colors.textPrimary },
  passEventSubtitle: { ...textVariants.bodySm, color: colors.textSecondary },
  seatInfoRow: {
    flexDirection: 'row',
    gap: 24,
    padding: 16,
    paddingBottom: 0,
  },
  seatBlock: { gap: 2 },
  seatBlockLabel: { ...textVariants.caption, color: colors.textTertiary },
  seatBlockValue: { ...textVariants.bodyMd, color: colors.textPrimary, fontWeight: '600' },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceBorder,
    marginHorizontal: 16,
    marginVertical: 12,
  },
  qrArea: { alignItems: 'center', paddingHorizontal: 16, gap: 10 },
  livePill: { alignSelf: 'center' },
  qrPlaceholder: {
    width: 130,
    height: 130,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrPlaceholderText: { ...textVariants.h1, color: colors.primary },
  qrCountdown: {
    ...textVariants.caption,
    color: colors.textSecondary,
    fontFamily: 'DMMono-Regular',
  },
  qrBarTrack: {
    width: 200,
    height: 4,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 2,
    overflow: 'hidden',
  },
  qrBarFill: {
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  nonTransfer: { alignItems: 'center', paddingVertical: 8 },
  listBtnWrapper: { padding: 16, paddingTop: 4 },
  emptyState: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { ...textVariants.h3, color: colors.textPrimary },
  emptySubtitle: { ...textVariants.bodyMd, color: colors.textSecondary, textAlign: 'center' },
});
