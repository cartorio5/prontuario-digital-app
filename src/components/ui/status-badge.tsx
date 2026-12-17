import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  const theme = useTheme();
  const palette = {
    neutral: { backgroundColor: theme.sage, color: 'text' as const },
    success: { backgroundColor: theme.successSurface, color: 'success' as const },
    warning: { backgroundColor: theme.warningSurface, color: 'warning' as const },
    danger: { backgroundColor: theme.backgroundElement, color: 'danger' as const },
  }[tone];

  return (
    <View
      accessibilityRole="text"
      style={[styles.badge, { backgroundColor: palette.backgroundColor, borderColor: theme.border }]}>
      <ThemedText type="eyebrow" themeColor={palette.color}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minHeight: 28,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
});
