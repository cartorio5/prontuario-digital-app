import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface StatusBannerProps {
  message: string;
}

export function StatusBanner({ message }: StatusBannerProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="summary"
      style={[styles.banner, { backgroundColor: theme.backgroundSelected, borderColor: theme.border }]}>
      <ThemedText type="small">{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
});
