import React, { useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query'; // ⬅️ Swapped to useQuery
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppBar } from '../../../components/ui';
import MarketplaceCard from '../components/MarketplaceCard';
import marketplaceApi, { MarketplaceListingDTO } from '../api/marketplaceApi'; // ⬅️ Import your DTO
import { colors } from '../../../theme/colors';
import { textVariants } from '../../../theme/typography';
import { insets as themeInsets } from '../../../theme/spacing';
import { type MarketplaceStackParamList } from '../../../types';

type Props = {
  navigation: NativeStackNavigationProp<MarketplaceStackParamList, 'MarketplaceList'>;
};

const ListHeader = () => (
  <View style={headerStyles.container}>
    <Text style={headerStyles.title}>Marketplace</Text>
    <Text style={headerStyles.subtitle}>Peer-to-peer verified fan listings</Text>
  </View>
);

const headerStyles = StyleSheet.create({
  container: { paddingBottom: 12, gap: 4 },
  title: { ...textVariants.h2, color: colors.textPrimary },
  subtitle: { ...textVariants.bodyMd, color: colors.textSecondary },
});

const Separator = () => <View style={{ height: 12 }} />;

export default function MarketplaceScreen({ navigation }: Props) {
  const safeArea = useSafeAreaInsets();

  // ⬇️ Simplified to standard useQuery to match your flat array response
  const { data: listings = [], refetch, isRefetching } = useQuery({
    queryKey: ['marketplace', 'listings'],
    queryFn: () => marketplaceApi.getListings(), // Fetches all AVAILABLE tickets
  });

  const handleBuy = useCallback(
    (listingId: string) => {
      navigation.navigate('ResaleDetail', { listingId });
    },
    [navigation],
  );

  // ⬇️ Typed strictly to your Spring Boot DTO
  const renderItem: ListRenderItem<MarketplaceListingDTO> = useCallback(
    ({ item }) => <MarketplaceCard listing={item} onBuy={handleBuy} />,
    [handleBuy],
  );

  return (
    <View style={styles.container}>
      <AppBar title="FairSeat" />
      <FlatList
        data={listings}
        renderItem={renderItem}
        keyExtractor={(item) => item.listingId}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: safeArea.bottom + themeInsets.bottomNavHeight + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        // ⬇️ Added standard pull-to-refresh!
        refreshing={isRefetching}
        onRefresh={refetch} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listContent: {
    paddingHorizontal: themeInsets.screenHorizontal,
    paddingTop: 16,
  },
});