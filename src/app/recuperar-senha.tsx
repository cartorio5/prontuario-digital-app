import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { LoginCanvas } from '@/components/v2/login-canvas';
import { LoginField } from '@/components/v2/login-field';
import { preparePasswordRecovery } from '@/features/auth/access';

export default function PasswordRecoveryScreen() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (busy) {
      return;
    }

    setBusy(true);
    try {
      const result = await preparePasswordRecovery(email);
      if (result.status === 'invalid-email') {
        setFieldError(result.message);
        setNotice(undefined);
        return;
      }
      setFieldError(undefined);
      setNotice(result.status === 'sent' ? undefined : result.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <LoginCanvas
      title="Recuperar senha"
      subtitle="Este pedido ainda não envia e-mail nem lê token de endereço."
      onSubmit={() => void handleSubmit()}
      footer={
        <AtelierText tone="meta" color="textSecondary" style={{ textAlign: 'center' }}>
          O cadastro público não está disponível.
        </AtelierText>
      }>
      <LoginField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        inputMode="email"
        editable={!busy}
        error={fieldError}
        placeholder="Seu e-mail"
      />
      {notice ? (
        <AtelierText accessibilityRole="alert" tone="meta" color="textSecondary">
          {notice}
        </AtelierText>
      ) : null}
      <LoginButton label="Preparar recuperação" onPress={() => void handleSubmit()} busy={busy} />
      <Pressable
        accessibilityRole="link"
        onPress={() => router.replace('/entrar')}
        style={styles.link}>
        <AtelierText tone="action" color="jade">
          Voltar para entrar
        </AtelierText>
      </Pressable>
    </LoginCanvas>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    justifyContent: 'center',
  },
});
