import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface SectionFrameProps {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
}

export function SectionFrame({ eyebrow, title, children }: SectionFrameProps) {
  const theme = useTheme();

  return (
    <View style={[styles.frame, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {eyebrow ? (
        <ThemedText type="eyebrow" themeColor="jade">
          {eyebrow}
        </ThemedText>
      ) : null}
      {title ? (
        <ThemedText accessibilityRole="header" type="subtitle">
          {title}
        </ThemedText>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    gap: Space[2],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
    overflow: 'hidden',
  },
  body: {
    alignSelf: 'stretch',
    gap: Space[2],
  },
});
