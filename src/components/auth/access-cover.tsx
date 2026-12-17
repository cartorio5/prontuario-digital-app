import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface AccessCoverProps {
  message: string;
}

export function AccessCover({ message }: AccessCoverProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      style={[styles.cover, { backgroundColor: theme.background }]}>
      <ActivityIndicator color={theme.accent} size="large" />
      <ThemedText type="smallBold">{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
    zIndex: 10,
  },
});
