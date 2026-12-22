import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Radius, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EmptyStateProps = {
  eyebrow?: string;
  title: string;
  message: string;
} & (
  | { actionLabel: string; onAction: () => void }
  | { actionLabel?: undefined; onAction?: undefined }
);

export function EmptyState({ eyebrow, title, message, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      {eyebrow ? (
        <ThemedText type="eyebrow" themeColor="jade">
          {eyebrow}
        </ThemedText>
      ) : null}
      <ThemedText accessibilityRole="header" type="subtitle">
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[5],
  },
});
