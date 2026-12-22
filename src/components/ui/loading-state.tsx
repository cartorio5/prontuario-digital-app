import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SkeletonBlock } from '@/components/ui/skeleton-block';
import { Space } from '@/constants/theme';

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
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.card}>
      <SkeletonBlock width="42%" height={18} />
      <SkeletonBlock width="88%" height={28} />
      <SkeletonBlock width="100%" height={72} />
      <SkeletonBlock width="100%" height={64} />
      <SkeletonBlock width="100%" height={64} />
      <ThemedText type="smallBold">{label}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {detail}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: Space[3],
    paddingVertical: Space[2],
  },
});
