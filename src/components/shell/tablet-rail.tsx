import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { ShellMark } from '@/components/shell/shell-mark';
import { ThemedText } from '@/components/themed-text';
import { BrandMark } from '@/components/ui/brand-mark';
import { visibleDestinations } from '@/features/shell/destinations';
import { useTheme } from '@/hooks/use-theme';

export const TABLET_RAIL_WIDTH = 240;

export function TabletRail({ state, navigateToTab, insets }: BottomTabBarProps) {
  const theme = useTheme();
  const destinations = visibleDestinations();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Navegação lateral"
      style={[
        styles.rail,
        {
          backgroundColor: theme.backgroundElement,
          borderRightColor: theme.border,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
        },
      ]}>
      <View style={styles.brand}>
        <BrandMark size={28} />
        <ThemedText type="brand" themeColor="accent">
          Prontuário
        </ThemedText>
      </View>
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
            <ShellMark kind={destination.id} selected={selected} />
            <ThemedText type="smallBold" themeColor={selected ? 'accent' : 'textSecondary'}>
              {destination.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: 'relative',
    width: TABLET_RAIL_WIDTH,
    flexGrow: 1,
    borderRightWidth: 1,
    paddingRight: 12,
    paddingVertical: 16,
    gap: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  item: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
            borderRadius: 14,
  },
});
