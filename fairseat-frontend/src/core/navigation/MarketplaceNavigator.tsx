import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MarketplaceScreen from '../../features/marketplace/screens/MarketplaceScreen';
import { type MarketplaceStackParamList } from '../../types';

const Stack = createNativeStackNavigator<MarketplaceStackParamList>();

// ResaleDetail screen — inline placeholder until full screen is built
function ResaleDetailScreen() {
  return null;
}

export default function MarketplaceNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MarketplaceList" component={MarketplaceScreen} />
      <Stack.Screen name="ResaleDetail" component={ResaleDetailScreen} />
    </Stack.Navigator>
  );
}
