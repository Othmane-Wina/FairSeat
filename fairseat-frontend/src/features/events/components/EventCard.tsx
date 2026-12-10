import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Button, Pill } from '../../../components/ui';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { type Event } from '../../../types';

interface EventCardProps {
  event: Event;
  onPress: (eventId: string) => void;
}

const EventCard = memo(function EventCard({ event, onPress }: EventCardProps) {
  const date = new Date(event.date).toLocaleDateString('en-GB', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Card style={styles.card} padded={false}>
      <View style={styles.inner}>
        {/* Top row: info + demand pill */}
        <View style={styles.topRow}>
          <View style={styles.info}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {event.title}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {event.subtitle}
            </Text>
          </View>
          {event.demand === 'HIGH' && (
            <Pill label="🔥 High Demand" variant="highDemand" />
          )}
        </View>

        {/* Meta row */}
        <View style={styles.metaRow}>
          <Text style={styles.meta}>
            📍 {event.venue.name} · {event.venue.city}
          </Text>
          <Text style={styles.meta}>📅 {date}</Text>
        </View>

        {/* Bottom row: price + CTA */}
        <View style={styles.bottomRow}>
          <Text style={styles.price}>
            From {event.currency} {event.priceFrom}
          </Text>
          <Button
            variant="primary"
            size="sm"
            label="Get Tickets"
            onPress={() => onPress(event.id)}
          />
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  inner: {
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    ...textVariants.h4,
    color: colors.textPrimary,
  },
  subtitle: {
    ...textVariants.bodySm,
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  meta: {
    ...textVariants.caption,
    color: colors.textTertiary,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    ...textVariants.bodyLg,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});

export default EventCard;
