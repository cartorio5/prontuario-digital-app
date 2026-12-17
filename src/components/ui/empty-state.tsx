import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Spacing } from '@/constants/theme';

type EmptyStateProps = {
  eyebrow?: string;
  title: string;
  message: string;
} & (
  | { actionLabel: string; onAction: () => void }
  | { actionLabel?: undefined; onAction?: undefined }
);

export function EmptyState({ eyebrow, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <SurfaceCard style={styles.card}>
      {eyebrow ? (
        <ThemedText type="eyebrow" themeColor="jade">
          {eyebrow}
        </ThemedText>
      ) : null}
      <ThemedText accessibilityRole="header" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} /> : null}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '500',
  },
});
