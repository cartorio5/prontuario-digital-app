import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { ShellMark } from '@/components/shell/shell-mark';
import { ThemedText } from '@/components/themed-text';
import { visibleDestinations } from '@/features/shell/destinations';
import { useTheme } from '@/hooks/use-theme';

export function PhoneTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const theme = useTheme();
  const destinations = visibleDestinations();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Navegação principal"
      style={[
        styles.bar,
        {
          backgroundColor: theme.backgroundElement,
          borderTopColor: theme.border,
          paddingBottom: insets.bottom,
        },
      ]}>
      {destinations.map((destination) => {
        const route = state.routes.find((item) => item.name === destination.routeName);
        const selected = state.routes[state.index]?.name === destination.routeName;

        return (
          <Pressable
            key={destination.id}
            accessibilityRole="tab"
            accessibilityLabel={destination.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (!route || selected) {
                return;
              }
              navigateToTab(route.key);
            }}
            style={({ pressed }) => [
              styles.item,
              {
                backgroundColor: selected ? theme.sage : 'transparent',
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <View
              accessibilityElementsHidden
              style={[styles.indicator, { backgroundColor: selected ? theme.accent : 'transparent' }]}
            />
            <ShellMark kind={destination.id} selected={selected} />
            <ThemedText numberOfLines={1} type="smallBold" themeColor={selected ? 'accent' : 'textSecondary'}>
              {destination.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'relative',
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  item: {
    position: 'relative',
    flex: 1,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: 28,
    height: 3,
    borderRadius: 999,
  },
});
