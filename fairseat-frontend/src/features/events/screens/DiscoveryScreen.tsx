import React, { useState, useCallback, memo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppBar } from '../../../components/ui';
import EventCard from '../components/EventCard';
import { useEvents } from '../hooks/useEvents';
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { type Event, type EventsStackParamList } from '../../../types';

type Props = {
  navigation: NativeStackNavigationProp<EventsStackParamList, 'Discovery'>;
};

const ItemSeparator = memo(function ItemSeparator() {
  return <View style={{ height: 12 }} />;
});
const ListHeader = memo(function ListHeader({
  search,
  onSearch,
}: {
  search: string;
  onSearch: (t: string) => void;
}) {
  return (
    <View style={headerStyles.container}>
      <Text style={headerStyles.title}>FairSeat events</Text>
      <Text style={headerStyles.subtitle}>Official high-demand games & shows</Text>
      <View style={headerStyles.searchRow}>
        <TextInput
          style={headerStyles.searchInput}
          placeholder="Search events, artists, teams..."
          placeholderTextColor={colors.inputPlaceholder}
          value={search}
          onChangeText={onSearch}
          returnKeyType="search"
        />
      </View>
    </View>
  );
});

const headerStyles = StyleSheet.create({
  container: {
    paddingBottom: 16,
    gap: 6,
  },
  title: {
    ...textVariants.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...textVariants.bodyMd,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  searchRow: {
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    height: 44,
    justifyContent: 'center',
  },
  searchInput: {
    ...textVariants.bodyMd,
    color: colors.textPrimary,
    paddingHorizontal: 14,
  },
});

export default function DiscoveryScreen({ navigation }: Props) {
  const safeArea = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  
  // 💡 Extracted data directly and aliased it to 'events', defaulting to an empty array
  const { data: events = [] } = useEvents({ search });

  const handleEventPress = useCallback(
    (eventId: string) => {
      navigation.navigate('VirtualQueue', { eventId });
    },
    [navigation],
  );

  const renderItem: ListRenderItem<Event> = useCallback(
    ({ item }) => <EventCard event={item} onPress={handleEventPress} />,
    [handleEventPress],
  );

  const keyExtractor = useCallback((item: Event) => item.id.toString(), []);

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />
      <FlatList
        data={events}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={
          <ListHeader search={search} onSearch={setSearch} />
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: safeArea.bottom + themeInsets.bottomNavHeight + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        // 💡 Removed onEndReached logic since we load all active games at once!
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
  },
});
