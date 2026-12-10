import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DiscoveryScreen from '../../features/events/screens/DiscoveryScreen';
import VirtualQueueScreen from '../../features/queue/screens/VirtualQueueScreen';
import SeatSelectionScreen from '../../features/seats/screens/SeatSelectionScreen';
import CheckoutScreen from '../../features/checkout/screens/CheckoutScreen';
import OrderConfirmationScreen from '../../features/checkout/screens/OrderConfirmationScreen';
import { type EventsStackParamList } from '../../types';

const Stack = createNativeStackNavigator<EventsStackParamList>();

export default function EventsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discovery" component={DiscoveryScreen} />
      <Stack.Screen name="VirtualQueue" component={VirtualQueueScreen} />
      <Stack.Screen name="SeatSelection" component={SeatSelectionScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen
        name="OrderConfirmation"
        component={OrderConfirmationScreen}
        options={{ gestureEnabled: false }} // prevent swipe-back after purchase
      />
    </Stack.Navigator>
  );
}
