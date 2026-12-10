import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

import { AppBar, Button, Card, Pill } from '../../../components/ui';
import marketplaceApi from '../api/marketplaceApi';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { radius } from '../../../theme/radius';

// Update this to whatever param list you use for your marketplace router
import { type MarketplaceStackParamList } from '../../../types'; 

interface Props {
  navigation: NativeStackNavigationProp<MarketplaceStackParamList, 'ResaleDetail'>;
  route: RouteProp<MarketplaceStackParamList, 'ResaleDetail'>;
}

export default function ResaleDetailScreen({ navigation, route }: Props) {
  const safeArea = useSafeAreaInsets();
  const { listingId } = route.params;

  // 1. Fetch the specific listing details
  const { data: listing, isLoading } = useQuery({
    queryKey: ['marketplace', 'listing', listingId],
    queryFn: () => marketplaceApi.getListing(listingId),
  });

  // 2. The Distributed Transaction Mutation
  const purchaseMutation = useMutation({
    mutationFn: () => marketplaceApi.purchaseListing(listingId),
    onSuccess: () => {
      // Upon successful transfer, route them directly to their wallet to see their new ticket!
      // (If Wallet is in a different stack, you might use navigation.getParent().navigate('Wallet'))
      navigation.reset({ index: 0, routes: [{ name: 'MarketplaceList' }] }); 
      // Replace the line above with your app's routing to the Wallet screen
    },
  });

  if (isLoading || !listing) {
    return (
      <View style={[styles.container, styles.center]}>
        <AppBar title="Review Purchase" />
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppBar title="Review Purchase" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: safeArea.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Secure Resale Checkout</Text>

        {/* Order summary */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Ticket Details</Text>
          <View style={styles.divider} />
          
          <View style={styles.row}>
            <Text style={styles.label}>Event</Text>
            <Text style={styles.value}>Game #{listing.gameId}</Text>
          </View>
          
          <View style={styles.row}>
            <Text style={styles.label}>Ticket Ref</Text>
            <Text style={styles.value}>
              {listing.ticketId.substring(0, 8).toUpperCase()}...
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Seller ID</Text>
            <Text style={styles.value}>
              {listing.sellerId.substring(0, 8)}...
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total Due</Text>
            <Text style={styles.totalValue}>
              MAD {listing.askingPrice.toFixed(2)}
            </Text>
          </View>
        </Card>

        {/* Anti-scalping notice */}
        <Card style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>🤝 FairSeat Guarantee</Text>
          <View style={styles.noticeRow}>
            <Pill label="Verified" variant="ok" />
            <Text style={styles.noticeText}>
              This ticket is cryptographically verified by the FairSeat network.
            </Text>
          </View>
          <View style={styles.noticeRow}>
            <Pill label="Instant Transfer" variant="neutral" />
            <Text style={styles.noticeText}>
              Upon purchase, the cryptographic token will be instantly transferred to your wallet.
            </Text>
          </View>
        </Card>

        {purchaseMutation.isError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              Purchase failed. This ticket may have just been bought by someone else!
            </Text>
          </View>
        )}

        <Button
          variant="primary"
          size="lg"
          label={purchaseMutation.isPending ? 'Processing Transfer...' : `Confirm Payment - MAD ${listing.askingPrice.toFixed(2)}`}
          loading={purchaseMutation.isPending}
          onPress={() => purchaseMutation.mutate()}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center' },
  scroll: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
    gap: 20,
  },
  title: { ...textVariants.h2, color: colors.textPrimary },
  card: { gap: 12 },
  sectionTitle: { ...textVariants.h4, color: colors.textPrimary },
  divider: { height: 1, backgroundColor: colors.surfaceBorder },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...textVariants.bodyMd, color: colors.textSecondary },
  value: { ...textVariants.bodyMd, color: colors.textPrimary, fontWeight: '600' },
  totalLabel: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '700' },
  totalValue: {
    ...textVariants.bodyLg,
    color: colors.primary,
    fontWeight: '700',
    fontFamily: 'DMMono-Medium',
  },
  noticeCard: { gap: 12 },
  noticeTitle: { ...textVariants.bodyLg, color: colors.textPrimary, fontWeight: '600' },
  noticeRow: { gap: 6 },
  noticeText: { ...textVariants.bodySm, color: colors.textSecondary },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderRadius: radius.sm,
    padding: 12,
  },
  errorText: { ...textVariants.bodySm, color: colors.error },
});