import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AccessCover } from '@/components/auth/access-cover';
import { useAuth, AuthProvider } from '@/features/auth/auth-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AuthProvider>
          <SplashScreenController />
          <StatusBar style="auto" />
          <RootNavigator />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function SplashScreenController() {
  const { access } = useAuth();

  useEffect(() => {
    if (access.kind === 'loading') {
      return;
    }

    SplashScreen.hideAsync().catch(() => {
      // A splash nativa pode já ter sido ocultada.
    });
  }, [access.kind]);

  return null;
}

function RootNavigator() {
  const { access } = useAuth();
  const pending = access.kind === 'loading' || access.kind === 'configuration';
  const signedOut = access.kind === 'signed-out';
  const blocked = access.kind === 'blocked';
  const offline = access.kind === 'offline';
  const authorized = access.kind === 'authorized';
  const fallback = pending
    ? { name: 'entrar' }
    : signedOut
      ? { name: 'entrar' }
      : blocked
        ? { name: 'acesso-bloqueado' }
        : offline
          ? { name: 'indisponivel' }
          : { name: '(app)' };
  const coverMessage =
    access.kind === 'configuration'
      ? access.message
      : 'Confirmando a sessão e o vínculo com a clínica.';

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={pending || signedOut} redirectTo={fallback}>
          <Stack.Screen name="entrar" />
          <Stack.Screen name="recuperar-senha" />
        </Stack.Protected>
        <Stack.Protected guard={pending || blocked} redirectTo={fallback}>
          <Stack.Screen name="acesso-bloqueado" />
        </Stack.Protected>
        <Stack.Protected guard={pending || offline} redirectTo={fallback}>
          <Stack.Screen name="indisponivel" />
        </Stack.Protected>
        <Stack.Protected guard={pending || authorized} redirectTo={fallback}>
          <Stack.Screen name="(app)" />
          <Stack.Screen name="atelier" />
        </Stack.Protected>
        <Stack.Screen name="demonstracao" />
      </Stack>
      {pending ? <AccessCover message={coverMessage} /> : null}
    </>
  );
}
