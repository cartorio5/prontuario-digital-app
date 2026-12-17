import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SurfaceCard } from '@/components/ui/surface-card';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  title?: string;
}

const DEFAULT_TITLE = 'Ambiente local indisponível';

export function ErrorState({ message, onRetry, title = DEFAULT_TITLE }: ErrorStateProps) {
  return (
    <SurfaceCard accessibilityRole="alert" tone="danger">
      <ThemedText type="smallBold" themeColor="danger">
        {title}
      </ThemedText>
      <ThemedText type="small">{message}</ThemedText>
      <PrimaryButton label="Tentar novamente" onPress={onRetry} />
    </SurfaceCard>
  );
}
