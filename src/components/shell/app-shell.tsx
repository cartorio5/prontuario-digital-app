import { useWindowDimensions } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { PhoneTabBar } from '@/components/shell/phone-tab-bar';
import { TabletRail } from '@/components/shell/tablet-rail';
import { getDeviceLayout } from '@/lib/layout';

export function AppShell(props: BottomTabBarProps) {
  const { width, height } = useWindowDimensions();
  const layout = getDeviceLayout(width, height);

  if (layout === 'tablet') {
    return <TabletRail {...props} />;
  }

  return <PhoneTabBar {...props} />;
}
