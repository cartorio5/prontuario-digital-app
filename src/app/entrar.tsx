import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { AuthField } from '@/components/auth/auth-field';
import { AuthScreen } from '@/components/auth/auth-screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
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
    <AuthScreen title="Entrar" subtitle="Acesso restrito à equipe da clínica.">
      <AuthField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        error={emailError}
        autoComplete="email"
        inputMode="email"
        editable={!busy}
        returnKeyType="next"
      />
      <AuthField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        error={passwordError}
        secureTextEntry
        autoComplete="password"
        editable={!busy}
        returnKeyType="go"
        onSubmitEditing={() => void handleSubmit()}
      />
      {formError ? (
        <ThemedText accessibilityRole="alert" type="small" themeColor="danger">
          {formError}
        </ThemedText>
      ) : null}
      <AuthButton label="Entrar" onPress={() => void handleSubmit()} busy={busy} />
      <View style={styles.notes}>
        <ThemedText type="small" themeColor="textSecondary">
          A recuperação de senha ainda não está disponível.
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          O cadastro público não está disponível.
        </ThemedText>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  notes: {
    gap: Spacing.one,
  },
});
