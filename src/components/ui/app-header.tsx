import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

interface AppHeaderProps {
  name: string;
  clinicName: string;
  role: string;
  accessory?: ReactNode;
}

export function AppHeader({ name, clinicName, role, accessory }: AppHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.identity}>
        <ThemedText accessibilityRole="header" type="subtitle">
          {name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {clinicName} · {role}
        </ThemedText>
      </View>
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  identity: {
    flex: 1,
    gap: Spacing.one,
  },
});
