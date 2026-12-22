import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { ThemedText } from '@/components/themed-text';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { BrandLockup } from '@/components/v2/brand-lockup';
import { Radius, Space, Touch } from '@/constants/theme';
import { visibleDestinations } from '@/features/shell/destinations';
import { useTheme } from '@/hooks/use-theme';

export const TABLET_RAIL_WIDTH = 232;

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
          paddingTop: insets.top + Space[4],
          paddingBottom: insets.bottom + Space[4],
          paddingLeft: insets.left,
        },
      ]}>
      <View style={styles.brand}>
        <BrandLockup compact />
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
            <View
              accessibilityElementsHidden
              style={[styles.mark, { backgroundColor: selected ? theme.accent : 'transparent' }]}
            />
            <AppIcon
              name={
                ({
                  inicio: 'home',
                  pacientes: 'people',
                  registro: 'record',
                  documentos: 'document',
                  configuracoes: 'settings',
                }[destination.id] ?? 'home') as AppIconName
              }
              color={selected ? theme.accent : theme.textSecondary}
            />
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
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: 'stretch',
    borderRightWidth: 1,
    paddingRight: Space[3],
    gap: Space[1],
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[2],
    paddingHorizontal: Space[4],
    paddingBottom: Space[4],
  },
  item: {
    minHeight: Touch.min,
    minWidth: Touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[4],
    borderRadius: Radius.control,
    marginHorizontal: Space[2],
  },
  mark: {
    position: 'absolute',
    left: 0,
    width: 3,
    height: 22,
    borderRadius: 999,
  },
});
