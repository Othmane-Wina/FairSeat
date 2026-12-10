import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { AppBar, Card, ProgressBar, StepIndicator, Pill } from '../../../components/ui';
import queueApi, { QueueEntry } from '../api/queueApi';
import { useQueueStore } from '../store/queueStore';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { type EventsStackParamList } from '../../../types';

const FLOW_STEPS = [{ label: 'Queue' }, { label: 'Seats' }, { label: 'Pay' }];
const HEARTBEAT_INTERVAL_MS = 15_000;
const POLL_INTERVAL_MS = 5_000;

// ⬅️ Deleted the hardcoded CURRENT_USER_ID!

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'VirtualQueue'>;
  route: RouteProp<EventsStackParamList, 'VirtualQueue'>;
}

export default function VirtualQueueScreen({ navigation, route }: Props) {
  const safeArea = useSafeAreaInsets();
  const { eventId } = route.params;
  const heartbeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [initialPosition, setInitialPosition] = useState<number | null>(null);

  const {
    position,
    estimatedWaitSeconds,
    status,
    queueToken,
    checks,
    setQueueEntry,
    setHeartbeatActive,
    updatePosition,
    setAdmitted,
    updateChecks,
    clearQueue,
  } = useQueueStore();

  // 1. Join queue on mount (Removed userId)
  const joinMutation = useMutation({
    mutationFn: () => queueApi.joinQueue(eventId),
    onSuccess: (data: QueueEntry) => {
      setInitialPosition(data.position);
      setQueueEntry({
        position: data.position,
        estimatedWaitSeconds: data.estimatedWaitSeconds,
        status: data.status,
        queueToken: data.queueToken ?? '',
        eventId,
      });
      if (data.checks) updateChecks(data.checks);
    },
  });

  // 2. Poll queue status (Removed userId from queryKey and queryFn)
  const { data: pollData } = useQuery({
    queryKey: ['queue', eventId],
    queryFn: () => queueApi.getQueueStatus(eventId),
    enabled: joinMutation.isSuccess && status === 'WAITING',
    refetchInterval: POLL_INTERVAL_MS,
  });

  // 3. Sync polling data with Zustand store
  useEffect(() => {
    if (!pollData) return;
    updatePosition(pollData.position, pollData.estimatedWaitSeconds);
    
    if (pollData.status === 'RELEASED') {
      setAdmitted(pollData.queueToken ?? 'mock-token');
    }
  }, [pollData, updatePosition, setAdmitted]);

  // 4. Navigate when admitted
  useEffect(() => {
    if (status === 'RELEASED' && queueToken) {
      navigation.replace('SeatSelection', { eventId, queueToken });
    }
  }, [status, queueToken, eventId, navigation]);

  // 5. Heartbeat (Removed userId)
  useEffect(() => {
    if (!joinMutation.isSuccess) return;
    setHeartbeatActive(true);

    heartbeatTimer.current = setInterval(() => {
      void queueApi.sendHeartbeat(eventId);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      if (heartbeatTimer.current) clearInterval(heartbeatTimer.current);
      setHeartbeatActive(false);
    };
  }, [joinMutation.isSuccess, eventId, setHeartbeatActive]);

  useEffect(() => {
    void joinMutation.mutateAsync();
    return () => clearQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const waitMinutes = estimatedWaitSeconds ? Math.ceil(estimatedWaitSeconds / 60) : null;
  const progress = 
    position != null && initialPosition != null && initialPosition > 0
      ? Math.max(0, 1 - position / initialPosition)
      : 0;

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <StepIndicator steps={FLOW_STEPS} currentStep={0} />

        <View style={styles.heading}>
          <Text style={styles.title}>Virtual queue</Text>
          <Text style={styles.subtitle}>FairSeat anti-bot fair-access system</Text>
        </View>

        {/* Queue position card */}
        <Card>
          <Text style={styles.cardLabel}>Your position in line</Text>
          <Text style={styles.queueNumber}>
            {position?.toLocaleString() ?? '—'}
          </Text>
          <Text style={styles.waitText}>
            {position != null
              ? `people ahead of you${waitMinutes != null ? ` · ~${waitMinutes} min wait` : ''}`
              : 'Joining queue…'}
          </Text>
          <View style={styles.progressWrapper}>
            <ProgressBar progress={progress} height={8} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Joined</Text>
            <Text style={styles.progressLabel}>Admitted</Text>
          </View>
          <View style={styles.heartbeat}>
            <View
              style={[
                styles.heartbeatDot,
                { backgroundColor: colors.primary },
              ]}
            />
            <Text style={styles.heartbeatText}>Live heartbeat active</Text>
          </View>
        </Card>

        {/* Anti-bot checks card */}
        <Card style={styles.checksCard}>
          <Text style={styles.cardLabel}>Anti-bot checks</Text>
          <View style={styles.checkRow}>
            <Text style={styles.checkText}>Device fingerprint verified</Text>
            <Pill
              label={checks.deviceFingerprint ? '✓ OK' : 'Checking…'}
              variant={checks.deviceFingerprint ? 'ok' : 'neutral'}
            />
          </View>
          <View style={styles.checkRow}>
            <Text style={styles.checkText}>Behavioural analysis: human</Text>
            <Pill
              label={checks.behaviouralAnalysis ? '✓ OK' : 'Checking…'}
              variant={checks.behaviouralAnalysis ? 'ok' : 'neutral'}
            />
          </View>
          <View style={styles.checkRow}>
            <Text style={styles.checkText}>Rate limit: within bounds</Text>
            <Pill
              label={checks.rateLimit ? '✓ OK' : 'Checking…'}
              variant={checks.rateLimit ? 'ok' : 'neutral'}
            />
          </View>
        </Card>
      </ScrollView>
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
  heading: { gap: 4 },
  title: { ...textVariants.h2, color: colors.textPrimary },
  subtitle: { ...textVariants.bodyMd, color: colors.textSecondary },
  cardLabel: { ...textVariants.label, color: colors.textSecondary, marginBottom: 4 },
  queueNumber: {
    ...textVariants.displayMd,
    color: colors.primary,
    fontFamily: 'DMMono-Medium',
    textAlign: 'center',
    marginVertical: 8,
  },
  waitText: { ...textVariants.bodySm, color: colors.textSecondary, textAlign: 'center', marginBottom: 16 },
  progressWrapper: { marginVertical: 8 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  progressLabel: { ...textVariants.caption, color: colors.textTertiary },
  heartbeat: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, justifyContent: 'center' },
  heartbeatDot: { width: 10, height: 10, borderRadius: 5 },
  heartbeatText: { ...textVariants.bodySm, color: colors.textSecondary },
  checksCard: { gap: 12 },
  checkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  checkText: { ...textVariants.bodyMd, color: colors.textPrimary, flex: 1 },
});
