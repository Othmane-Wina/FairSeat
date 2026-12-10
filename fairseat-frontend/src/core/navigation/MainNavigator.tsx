import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import EventsNavigator from './EventsNavigator';
import MarketplaceNavigator from './MarketplaceNavigator';
import ProfileNavigator from './ProfileNavigator';
import { colors } from '../../theme/colors';
import { textVariants } from '../../theme/typography';
import { type MainTabParamList } from '../../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<
  keyof MainTabParamList,
  { active: IoniconName; inactive: IoniconName }
> = {
  Events: { active: 'ticket', inactive: 'ticket-outline' },
  Market: { active: 'storefront', inactive: 'storefront-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const TAB_LABELS: Record<keyof MainTabParamList, string> = {
  Events: 'Events',
  Market: 'Market',
  Profile: 'Profile',
};

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => <View style={styles.tabBarBg} />,
        tabBarIcon: ({ focused, size }) => {
          const name = route.name as keyof MainTabParamList;
          const iconName = focused
            ? TAB_ICONS[name].active
            : TAB_ICONS[name].inactive;
          return (
            <Ionicons
              name={iconName}
              size={size}
              color={focused ? colors.tabBarActive : colors.tabBarInactive}
            />
          );
        },
        tabBarLabel: ({ focused }) => (
          <Text
            style={[
              styles.tabLabel,
              { color: focused ? colors.tabBarActive : colors.tabBarInactive },
            ]}
          >
            {TAB_LABELS[route.name as keyof MainTabParamList]}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Events" component={EventsNavigator} />
      <Tab.Screen name="Market" component={MarketplaceNavigator} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.tabBarBackground,
    borderTopColor: colors.tabBarBorder,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 12,
    paddingTop: 8,
    elevation: 0,
  },
  tabBarBg: {
    flex: 1,
    backgroundColor: colors.tabBarBackground,
  },
  tabLabel: {
    ...textVariants.labelSm,
    marginTop: 2,
  },
});
