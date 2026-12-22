import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Radius, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  title?: string;
}

const DEFAULT_TITLE = 'Ambiente local indisponível';

export function ErrorState({ message, onRetry, title = DEFAULT_TITLE }: ErrorStateProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.danger }]}>
      <ThemedText type="smallBold" themeColor="danger">
        {title}
      </ThemedText>
      <ThemedText type="small">{message}</ThemedText>
      <PrimaryButton label="Tentar novamente" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
  },
});
