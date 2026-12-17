import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SkeletonBlock } from '@/components/ui/skeleton-block';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface LoadingStateProps {
  label?: string;
  detail?: string;
}

const DEFAULT_LABEL = 'Preparando o ambiente local';
const DEFAULT_DETAIL = 'A leitura usa apenas a versão e a plataforma deste aplicativo.';

export function LoadingState({
  label = DEFAULT_LABEL,
  detail = DEFAULT_DETAIL,
}: LoadingStateProps) {
  const theme = useTheme();

  return (
    <SurfaceCard accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator color={theme.accent} />
      <View style={styles.bars}>
        <SkeletonBlock width="72%" />
        <SkeletonBlock width="100%" />
        <SkeletonBlock width="84%" />
      </View>
      <ThemedText type="smallBold">{label}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {detail}
      </ThemedText>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  bars: {
    alignSelf: 'stretch',
    gap: Spacing.two,
  },
});
