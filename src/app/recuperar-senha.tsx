import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthField } from '@/components/auth/auth-field';
import { AuthScreen } from '@/components/auth/auth-screen';
import { ThemedText } from '@/components/themed-text';
import { preparePasswordRecovery } from '@/features/auth/access';

export default function PasswordRecoveryScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (busy) {
      return;
    }

    setBusy(true);
    try {
      const result = await preparePasswordRecovery(email);
      setMessage(result.status === 'sent' ? undefined : result.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthScreen
      title="Recuperar senha"
      subtitle="Este pedido ainda não envia e-mail nem lê token de endereço.">
      <AuthField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        inputMode="email"
        editable={!busy}
        error={message}
      />
      <AuthButton label="Preparar recuperação" onPress={() => void handleSubmit()} busy={busy} />
      <Pressable
        accessibilityRole="link"
        onPress={() => router.replace('/entrar')}
        style={styles.link}>
        <ThemedText type="linkPrimary">Voltar para entrar</ThemedText>
      </Pressable>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    justifyContent: 'center',
  },
});
