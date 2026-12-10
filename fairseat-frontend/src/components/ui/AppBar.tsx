import React, { memo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { textVariants } from '../../theme/typography';
import { insets as themeInsets } from '../../theme/spacing';

interface AppBarProps {
  title?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  transparent?: boolean;
}

const AppBar = memo(function AppBar({
  title = 'FairSeat',
  leftElement,
  rightElement,
  style,
  transparent = false,
}: AppBarProps) {
  const safeArea = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingTop: safeArea.top },
        transparent && styles.transparent,
        style,
      ]}
    >
      <View style={styles.inner}>
        {leftElement ? (
          <View style={styles.side}>{leftElement}</View>
        ) : (
          <View style={styles.side} />
        )}
        <Text style={styles.title}>{title}</Text>
        {rightElement ? (
          <View style={[styles.side, styles.sideRight]}>{rightElement}</View>
        ) : (
          <View style={styles.side} />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceBorder,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  inner: {
    height: themeInsets.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: themeInsets.screenHorizontal,
  },
  side: {
    flex: 1,
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  title: {
    ...textVariants.h4,
    color: colors.primary,
    textAlign: 'center',
    flex: 2,
  },
});

export default AppBar;
