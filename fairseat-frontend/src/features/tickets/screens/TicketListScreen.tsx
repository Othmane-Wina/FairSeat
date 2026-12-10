import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppBar, Card, Pill } from '../../../components/ui';
import ticketsApi, { TicketDTO } from '../api/ticketsApi';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { type EventsStackParamList } from '../../../types';

interface Props {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'Wallet'>;
}

export default function TicketListScreen({ navigation }: Props) {
  const safeArea = useSafeAreaInsets();

  // 1. 🛡️ Fetch all tickets for the user via Gateway (No more dummy strings!)
  const { data: tickets, isLoading, isError } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => ticketsApi.getUserTickets(), // Removed the argument entirely
  });

  const handleTicketPress = useCallback(
    (ticketId: string) => {
      navigation.navigate('TicketDetail', { ticketId });
    },
    [navigation]
  );

  const renderTicket: ListRenderItem<TicketDTO> = ({ item }) => {
    const pillVariant = item.status === 'ACTIVE' ? 'ok' : 'neutral';

    return (
      <Pressable onPress={() => handleTicketPress(item.id)}>
        <Card style={styles.ticketCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.gameTitle}>Game #{item.gameId}</Text>
              
              {/* 2. 💡 Swapped out the missing seatNumber for the actual bookingId! */}
              <Text style={styles.seatText}>
                Booking #{item.bookingId}
              </Text>

            </View>
            <Pill label={item.status} variant={pillVariant} />
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.cardFooter}>
            <Text style={styles.dateText}>
              Purchased: {new Date(item.createdAt).toLocaleDateString()}
            </Text>
            <Text style={styles.tapToView}>Tap to view QR →</Text>
          </View>
        </Card>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <AppBar title="My Wallet" />
      
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Failed to load wallet.</Text>
        </View>
      ) : tickets?.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Your wallet is empty</Text>
          <Text style={styles.emptySubtitle}>
            Tickets you purchase will securely appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={tickets}
          renderItem={renderTicket}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: safeArea.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  listContent: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
    gap: 16,
  },
  ticketCard: { gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  gameTitle: { ...textVariants.h4, color: colors.textPrimary },
  seatText: { ...textVariants.bodyMd, color: colors.textSecondary, marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.surfaceBorder },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { ...textVariants.caption, color: colors.textTertiary },
  tapToView: { ...textVariants.labelSm, color: colors.primary },
  errorText: { ...textVariants.bodyMd, color: colors.error },
  emptyTitle: { ...textVariants.h3, color: colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { ...textVariants.bodyMd, color: colors.textSecondary, textAlign: 'center' },
});