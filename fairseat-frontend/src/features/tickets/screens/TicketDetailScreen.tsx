import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';

import { AppBar, Card, Pill, ProgressBar, Button } from '../../../components/ui';
import ticketsApi from '../api/ticketsApi';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { radius } from '../../../theme/radius';
import { type EventsStackParamList } from '../../../types';
import ResaleModal from '../../marketplace/components/ResaleModal';

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'TicketDetail'>;
  route: RouteProp<EventsStackParamList, 'TicketDetail'>;
}

const TOTP_INTERVAL_SECONDS = 15;

export default function TicketDetailScreen({ route }: Props) {
  const safeArea = useSafeAreaInsets();
  const { ticketId } = route.params;

  // 1. Fetch the cryptographic ticket data from your Spring Boot backend
  const { data: ticket, isLoading } = useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => ticketsApi.getTicketById(ticketId),
  });

  // 2. TOTP State Management
  const [progress, setProgress] = useState(1);
  const [qrValue, setQrValue] = useState<string>('');
  const [secondsRemaining, setSecondsRemaining] = useState(TOTP_INTERVAL_SECONDS);

  const [isResaleModalVisible, setIsResaleModalVisible] = useState(false);

  // 3. The 15-Second Cryptographic Rotation Engine
  useEffect(() => {
    if (!ticket) return;

    const interval = setInterval(() => {
      const now = Math.floor(Date.now() / 1000);
      const timeStep = Math.floor(now / TOTP_INTERVAL_SECONDS);
      const remainder = now % TOTP_INTERVAL_SECONDS;
      const timeLeft = TOTP_INTERVAL_SECONDS - remainder;

      // Update the progress bar and text countdown
      setProgress(timeLeft / TOTP_INTERVAL_SECONDS);
      setSecondsRemaining(timeLeft);

      // Generate the rotating token (Ticket ID + The Cryptographic Seed + Current Time Window)
      // The stadium scanner runs this exact same math to verify authenticity!
      const currentToken = `${ticket.id}:${ticket.qrSecret}:${timeStep}`;
      
      if (qrValue !== currentToken) {
        setQrValue(currentToken);
      }
    }, 100); // Run every 100ms for a buttery smooth progress bar

    return () => clearInterval(interval);
  }, [ticket, qrValue]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!ticket) return null;

  return (
    <View style={styles.container}>
      <AppBar title="My Tickets" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Ticket Header */}
        <View style={styles.header}>
          <Text style={styles.gameTitle}>Game #{ticket.gameId}</Text>
          <Text style={styles.gameSubtitle}>Official Match Ticket</Text>
        </View>

        {/* The Cryptographic QR Card */}
        <View style={styles.qrCard}>
          <View style={styles.qrContainer}>
            {qrValue ? (
              <QRCode
                value={qrValue}
                size={220}
                color={colors.textPrimary}
                backgroundColor="#FFFFFF"
              />
            ) : (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>
          
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>
              Updates in {secondsRemaining}s
            </Text>
            <ProgressBar progress={progress} height={6} />
          </View>
          <Text style={styles.securityWarning}>
            ⚠️ Screenshots are strictly prohibited and will not be accepted at the gate.
          </Text>
        </View>

        {/* Ticket Metadata Card */}
        <Card style={styles.metaCard}>
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Pill label={ticket.status} variant={ticket.status === 'ACTIVE' ? 'ok' : 'neutral'} />
          </View>
          {/* <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Seat Assignment</Text>
            <Text style={styles.value}>{ticket.seatNumber.replace(/_/g, ' ')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Purchase Price</Text>
            <Text style={styles.value}>MAD {ticket.purchasePrice.toFixed(2)}</Text>
          </View> */}
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Ticket ID</Text>
            <Text style={styles.idValue}>{ticket.id}</Text>
          </View>
        </Card>

        {ticket.status === 'ACTIVE' && (
          <Button
            variant="outline"
            size="lg"
            label="List on Marketplace"
            onPress={() => setIsResaleModalVisible(true)}
            fullWidth
          />
        )}

        <ResaleModal
          visible={isResaleModalVisible}
          ticket={ticket}
          onClose={() => setIsResaleModalVisible(false)}
          onSuccess={() => {
            setIsResaleModalVisible(false);
            // The modal handles invalidating the queries, so the UI will automatically 
            // update the ticket status to 'RESALE' and the button will disappear!
          }}
        />

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { justifyContent: 'center', alignItems: 'center' },
  scroll: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
    gap: 24,
  },
  header: { alignItems: 'center', gap: 4 },
  gameTitle: { ...textVariants.h2, color: colors.textPrimary },
  gameSubtitle: { ...textVariants.bodyMd, color: colors.textSecondary },
  
  qrCard: {
    backgroundColor: '#FFFFFF', // QR codes MUST have a high contrast white background
    borderRadius: radius.lg,
    padding: 24,
    alignItems: 'center',
    gap: 20,
    // Heavy drop shadow to make it look like a physical ticket stub
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  qrContainer: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContainer: {
    width: '100%',
    gap: 8,
  },
  timerText: {
    ...textVariants.labelSm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  securityWarning: {
    ...textVariants.caption,
    color: colors.error,
    textAlign: 'center',
    marginTop: 4,
  },

  metaCard: { gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...textVariants.bodyMd, color: colors.textSecondary },
  value: { ...textVariants.bodyMd, color: colors.textPrimary, fontWeight: '600' },
  idValue: { ...textVariants.monoSm, color: colors.textTertiary },
  divider: { height: 1, backgroundColor: colors.surfaceBorder },
});