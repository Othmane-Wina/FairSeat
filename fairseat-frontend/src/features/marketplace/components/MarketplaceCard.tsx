import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Button, Pill } from '../../../components/ui';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { type MarketplaceListingDTO } from '../api/marketplaceApi';

interface MarketplaceCardProps {
  listing: MarketplaceListingDTO;
  onBuy: (listingId: string) => void;
}

const MarketplaceCard = memo(function MarketplaceCard({
  listing,
  onBuy,
}: MarketplaceCardProps) {
  // Check if someone else's Redisson lock is currently holding this ticket!
  const isLocked = listing.status === 'LOCKED_FOR_CHECKOUT';

  return (
    <Card style={styles.card} padded={false}>
      <View style={styles.inner}>
        {/* Top row */}
        <View style={styles.topRow}>
          <View style={styles.evInfo}>
            <Text style={styles.eventTitle} numberOfLines={1}>
              Game #{listing.gameId}
            </Text>
            <Text style={styles.seatInfo} numberOfLines={1}>
              Ticket Ref: {listing.ticketId.substring(0, 8).toUpperCase()}...
            </Text>
          </View>
          
          {/* Because it's on FairSeat, every ticket is cryptographically verified */}
          <Pill label="Verified Fan" variant="ok" /> 
        </View>

        {/* Price row */}
        <View style={styles.priceRow}>
          <Text style={styles.resalePrice}>
            MAD {listing.askingPrice.toFixed(2)}
          </Text>
          <Pill label="Fair cap enforced" variant="neutral" />
        </View>

        {/* CTA */}
        <Button
          variant={isLocked ? "outline" : "primary"}
          size="md"
          label={isLocked ? "Ticket in another user's cart" : "Buy Resale Ticket"}
          onPress={() => onBuy(listing.listingId)}
          disabled={isLocked}
          fullWidth
        />
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  inner: { padding: 16, gap: 12 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  evInfo: { flex: 1, gap: 2 },
  eventTitle: { ...textVariants.h4, color: colors.textPrimary },
  seatInfo: { ...textVariants.bodySm, color: colors.textSecondary },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resalePrice: {
    ...textVariants.h4,
    color: colors.textPrimary,
    fontFamily: 'DMMono-Medium',
  },
});

export default MarketplaceCard;