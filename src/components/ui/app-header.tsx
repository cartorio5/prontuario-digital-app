import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BrandLockup } from '@/components/v2/brand-lockup';
import { InitialsAvatar } from '@/components/v2/initials-avatar';
import { Spacing } from '@/constants/theme';
import { getDeviceLayout } from '@/lib/layout';

interface AppHeaderProps {
  name: string;
  clinicName: string;
  role: string;
  accessory?: ReactNode;
}

export function AppHeader({ name, clinicName, role, accessory }: AppHeaderProps) {
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <View style={styles.stack}>
      <View style={styles.brand}>
        {tablet ? <View style={styles.lockup} /> : (
          <View style={styles.lockup}>
            <BrandLockup compact />
          </View>
        )}
        {accessory ?? <InitialsAvatar initials={initials || 'PD'} size={40} tone="quiet" />}
      </View>
      <View style={styles.identity}>
        <ThemedText accessibilityRole="header" type="title">
          {name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {clinicName} · {role}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: Spacing.three,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  lockup: {
    flex: 1,
    minWidth: 0,
  },
  identity: {
    gap: Spacing.one,
  },
});
