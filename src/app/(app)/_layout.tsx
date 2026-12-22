import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';

import { AppShell } from '@/components/shell/app-shell';
import { ShellEdgesProvider } from '@/components/shell/shell-edges';
import {
  shellEdges,
  shellTabPosition,
  SHELL_BACK_BEHAVIOR,
  visibleDestinations,
} from '@/features/shell/destinations';
import { getDeviceLayout } from '@/lib/layout';

export default function AuthorizedLayout() {
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);

  return (
    <ShellEdgesProvider edges={shellEdges(layout)}>
      <Tabs
        backBehavior={SHELL_BACK_BEHAVIOR}
        tabBar={(props) => <AppShell {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarPosition: shellTabPosition(layout),
        }}>
        {visibleDestinations().map((destination) => (
          <Tabs.Screen
            key={destination.routeName}
            name={destination.routeName}
            options={{ title: destination.label }}
          />
        ))}
        <Tabs.Screen name="mapa" options={{ href: null, title: 'Mapa' }} />
        <Tabs.Screen name="estados/[estado]" options={{ href: null, title: 'Estado' }} />
      </Tabs>
    </ShellEdgesProvider>
  );
}
