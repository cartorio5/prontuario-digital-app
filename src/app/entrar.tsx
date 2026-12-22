import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { LoginCanvas } from '@/components/v2/login-canvas';
import { LoginField } from '@/components/v2/login-field';
import { Touch } from '@/constants/theme';
import { GENERIC_CREDENTIAL_MESSAGE } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  async function handleSubmit() {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setFormError(undefined);
    const submittedPassword = password;
    setPassword('');

    try {
      const result = await signIn(email, submittedPassword);
      if (result.status === 'invalid-fields') {
        setEmailError(result.fields.email);
        setPasswordError(result.fields.password);
        return;
      }

      setEmailError(undefined);
      setPasswordError(undefined);

      if (result.status === 'invalid-credentials') {
        setFormError(GENERIC_CREDENTIAL_MESSAGE);
      } else if (result.status === 'offline') {
        setFormError('Sem conexão. Não foi possível entrar.');
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <LoginCanvas
      title="Entrar"
      subtitle="Acesso restrito à equipe da clínica."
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
        error={emailError}
        autoComplete="email"
        inputMode="email"
        editable={!busy}
        returnKeyType="next"
        placeholder="Seu e-mail"
      />
      <LoginField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        secureTextEntry
        autoComplete="current-password"
        editable={!busy}
        returnKeyType="go"
        placeholder="Sua senha"
        onSubmitEditing={() => void handleSubmit()}
      />
      {formError ? (
        <AtelierText accessibilityRole="alert" tone="meta" color="danger">
          {formError}
        </AtelierText>
      ) : null}
      <View style={styles.recover}>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push('/recuperar-senha')}
          style={styles.recoverLink}>
          <AtelierText tone="action" color="jade">
            Recuperar senha
          </AtelierText>
        </Pressable>
      </View>
      <LoginButton label="Entrar" onPress={() => void handleSubmit()} busy={busy} />
    </LoginCanvas>
  );
}

const styles = StyleSheet.create({
  recover: {
    alignItems: 'flex-end',
  },
  recoverLink: {
    minHeight: Touch.min,
    justifyContent: 'center',
  },
});
