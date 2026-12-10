import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileScreen from '../../features/profile/screens/ProfileScreen';
import { type ProfileStackParamList } from '../../types';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

// TicketDetail placeholder until full screen is built
function TicketDetailScreen() {
  return null;
}

export default function ProfileNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
    </Stack.Navigator>
  );
}
