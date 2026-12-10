import React, { useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { View } from 'react-native';

import AppProviders from './src/core/providers/AppProviders';
import RootNavigator from './src/core/navigation/RootNavigator';
import { colors } from './src/theme/colors';

// Keep the splash screen visible while loading fonts
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    'DMSans-Regular': require('./src/assets/fonts/DMSans-Regular.ttf'),
    'DMSans-Medium': require('./src/assets/fonts/DMSans-Medium.ttf'),
    'DMSans-SemiBold': require('./src/assets/fonts/DMSans-SemiBold.ttf'),
    'DMSans-Bold': require('./src/assets/fonts/DMSans-Bold.ttf'),
    'DMMono-Regular': require('./src/assets/fonts/DMMono-Regular.ttf'),
    'DMMono-Medium': require('./src/assets/fonts/DMMono-Medium.ttf'),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.background }}
      onLayout={onLayoutRootView}
    >
      <StatusBar style="light" backgroundColor={colors.background} />
      <AppProviders>
        <RootNavigator />
      </AppProviders>
    </View>
  );
}
