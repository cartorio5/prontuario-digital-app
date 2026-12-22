import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Shadow, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface DocumentSheetProps {
  children: ReactNode;
  footer?: string;
}

export function DocumentSheet({ children, footer }: DocumentSheetProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.sheet,
        Shadow.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <View style={[styles.rule, { backgroundColor: theme.accent }]} />
      <View style={styles.body}>{children}</View>
      {footer ? (
        <ThemedText type="small" themeColor="textSecondary">
          {footer}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    alignSelf: 'stretch',
    gap: Space[4],
    borderWidth: 1,
    borderRadius: Radius.card,
    paddingHorizontal: Space[5],
    paddingVertical: Space[6],
  },
  rule: {
    width: 40,
    height: 2,
    borderRadius: 999,
  },
  body: {
    gap: Space[4],
  },
});
