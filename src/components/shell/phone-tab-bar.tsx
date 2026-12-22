import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Touch } from '@/constants/theme';
import { visibleDestinations } from '@/features/shell/destinations';
import { useTheme } from '@/hooks/use-theme';

const ICONS: Record<string, AppIconName> = {
  inicio: 'home',
  pacientes: 'people',
  registro: 'record',
  documentos: 'document',
  configuracoes: 'settings',
};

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
            style={({ pressed }) => [styles.item, { opacity: pressed ? 0.85 : 1 }]}>
            <AppIcon
              name={ICONS[destination.id] ?? 'home'}
              color={selected ? theme.accent : theme.textSecondary}
            />
            <ThemedText
              numberOfLines={2}
              style={[styles.label, { fontFamily: Fonts.sans }]}
              themeColor={selected ? 'accent' : 'textSecondary'}>
              {destination.label}
            </ThemedText>
            <View
              accessibilityElementsHidden
              style={[styles.indicator, { backgroundColor: selected ? theme.accent : 'transparent' }]}
            />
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
    minHeight: Touch.tabBar,
  },
  item: {
    position: 'relative',
    flex: 1,
    minHeight: Touch.tabBar,
    minWidth: 0,
    flexShrink: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  indicator: {
    width: 18,
    height: 3,
    borderRadius: 999,
  },
});
