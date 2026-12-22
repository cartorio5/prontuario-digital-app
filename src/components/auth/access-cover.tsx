import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BrandLockup } from '@/components/v2/brand-lockup';
import { AtelierText } from '@/components/v2/atelier-text';
import { Space } from '@/constants/theme';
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
      <BrandLockup />
      <ActivityIndicator color={theme.accent} />
      <AtelierText tone="action">{message}</AtelierText>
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
    gap: Space[4],
    padding: Space[6],
    zIndex: 10,
  },
});
