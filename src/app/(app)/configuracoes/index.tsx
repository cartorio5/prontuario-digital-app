import { useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppHeader } from '@/components/ui/app-header';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Screen } from '@/components/ui/screen';
import { SectionFrame } from '@/components/ui/section-frame';
import { SettingsRow } from '@/components/ui/settings-row';
import { Spacing } from '@/constants/theme';
import { roleLabel } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';
import { openClinical } from '@/features/demonstracao/navigation';

const APP_VERSION = '0.1.0';

export default function SettingsScreen() {
  const { access, signOut } = useAuth();
  const scheme = useColorScheme();
  const [leaving, setLeaving] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const signOutLock = useRef(false);
  const appearance =
    scheme === 'dark' ? 'escuro' : scheme === 'light' ? 'claro' : null;

  async function handleSignOut() {
    if (signOutLock.current) {
      return;
    }

    signOutLock.current = true;
    setSignOutFailed(false);
    setLeaving(true);

    try {
      await signOut();
    } catch {
      signOutLock.current = false;
      setLeaving(false);
      setSignOutFailed(true);
    }
  }

  if (access.kind !== 'authorized') {
    return null;
  }

  return (
    <Screen scroll>
      <View style={styles.stack}>
        <AppHeader
          name={access.displayName}
          clinicName={access.clinicName}
          role={roleLabel(access.role)}
        />

        <SettingsSection title="Minha conta">
          <SettingsRow label="Nome" value={access.displayName} />
          <SettingsRow label="Papel" value={roleLabel(access.role)} />
          <Pressable accessibilityRole="button" onPress={() => openClinical('perfil')}>
            <ThemedText type="smallBold" themeColor="jade">
              Perfil profissional
            </ThemedText>
          </Pressable>
        </SettingsSection>

        <SettingsSection title="Minha clínica">
          <SettingsRow label="Clínica" value={access.clinicName} />
          <SettingsRow label="Papel nesta clínica" value={roleLabel(access.role)} />
        </SettingsSection>

        <SettingsSection title="Aparência">
          <ThemedText type="small" themeColor="textSecondary">
            O aplicativo acompanha o modo claro ou escuro do aparelho.
          </ThemedText>
          {appearance ? (
            <ThemedText type="small">Neste momento, o aparelho está no modo {appearance}.</ThemedText>
          ) : null}
        </SettingsSection>

        <SettingsSection title="Segurança">
          <ThemedText type="small" themeColor="textSecondary">
            Encerre a sessão neste aparelho quando terminar o atendimento.
          </ThemedText>
          {signOutFailed ? (
            <ThemedText type="small" themeColor="danger">
              Não foi possível encerrar a sessão. Tente novamente.
            </ThemedText>
          ) : null}
          <PrimaryButton
            label={leaving ? 'Saindo da conta' : 'Sair da conta'}
            busy={leaving}
            onPress={() => void handleSignOut()}
          />
        </SettingsSection>

        <SettingsSection title="Informações">
          <SettingsRow label="Aplicativo" value="Prontuário Digital" />
          <SettingsRow label="Versão" value={APP_VERSION} />
          <ThemedText type="small" themeColor="textSecondary">
            Odontologia e harmonização orofacial.
          </ThemedText>
        </SettingsSection>

      </View>
    </Screen>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return <SectionFrame title={title}>{children}</SectionFrame>;
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    gap: Spacing.four,
  },
});
