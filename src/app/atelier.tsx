import { router } from 'expo-router';

import { AtelierGallery } from '@/components/atelier/atelier-gallery';
import { ThemedText } from '@/components/themed-text';
import { Screen } from '@/components/ui/screen';
import { SecondaryButton } from '@/components/ui/secondary-button';
import { useAuth } from '@/features/auth/auth-provider';

export default function AtelierPreviewScreen() {
  const { access } = useAuth();

  if (access.kind !== 'authorized') {
    return null;
  }

  if (!__DEV__) {
    return (
      <Screen>
        <ThemedText type="subtitle">Prévia indisponível</ThemedText>
        <ThemedText themeColor="textSecondary">Esta prévia não faz parte do aplicativo.</ThemedText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <AtelierGallery />
      <SecondaryButton label="Fechar prévia" onPress={() => router.back()} />
    </Screen>
  );
}
