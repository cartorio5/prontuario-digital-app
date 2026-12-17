import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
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
      <View style={[styles.rule, { backgroundColor: theme.champagne }]} accessibilityElementsHidden />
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
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.four,
    overflow: 'hidden',
  },
  rule: {
    height: 3,
    width: 36,
    borderRadius: Radius.pill,
  },
  body: {
    alignSelf: 'stretch',
    gap: Spacing.two,
  },
});
