import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { useAuthStore } from '../../features/auth/store/authStore';
import authApi from '../../features/auth/api/authApi';
import { tokenStorage } from '../../services/storage/tokenStorage';
import { type RootStackParamList } from '../../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isBootstrapping, setAuthenticated, setUnauthenticated } =
    useAuthStore();

  // Bootstrap: check for stored token and fetch user on app start
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (!token) {
          setUnauthenticated();
          return;
        }
        const user = await authApi.me();
        setAuthenticated(user);
      } catch {
        setUnauthenticated();
      }
    };
    void bootstrap();
  }, [setAuthenticated, setUnauthenticated]);

  // Show nothing while bootstrapping (splash screen handles this)
  if (isBootstrapping) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={MainNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}
