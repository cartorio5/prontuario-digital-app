import { useRef, useState } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppHeader } from '@/components/ui/app-header';
import { DemoNotice } from '@/components/ui/demo-notice';
import { GroupedList, GroupedRow } from '@/components/ui/grouped-list';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Screen } from '@/components/ui/screen';
import { Space } from '@/constants/theme';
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
        <DemoNotice />
        {access.authorizedClinicCount > 1 ? (
          <ThemedText type="small" themeColor="textSecondary">
            Esta sessão permanece na clínica atual. A troca de clínica ainda não está disponível.
          </ThemedText>
        ) : null}

        <GroupedList title="Minha conta">
          <GroupedRow label="Nome" value={access.displayName} />
          <GroupedRow label="Papel" value={roleLabel(access.role)} />
          <GroupedRow label="Perfil profissional" onPress={() => openClinical('perfil')} last />
        </GroupedList>

        <GroupedList title="Minha clínica">
          <GroupedRow label="Clínica" value={access.clinicName} />
          <GroupedRow label="Papel nesta clínica" value={roleLabel(access.role)} last />
        </GroupedList>

        <GroupedList title="Aparência">
          <GroupedRow
            label="Tema"
            detail="O aplicativo acompanha o modo claro ou escuro do aparelho."
            last={!appearance}
          />
          {appearance ? (
            <GroupedRow label="Estado atual" value={`Neste momento, o aparelho está no modo ${appearance}.`} last />
          ) : null}
        </GroupedList>

        <GroupedList title="Segurança">
          <GroupedRow
            label="Sessão"
            detail="Encerre a sessão neste aparelho quando terminar o atendimento."
            last
          />
        </GroupedList>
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

        <GroupedList title="Informações">
          <GroupedRow label="Aplicativo" value="Prontuário Digital" />
          <GroupedRow label="Versão" value={APP_VERSION} />
          <GroupedRow label="Área" value="Odontologia e harmonização orofacial." last />
        </GroupedList>

        <GroupedList>
          <GroupedRow label="Ver mapa dos módulos" onPress={() => openClinical('mapa')} last />
        </GroupedList>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    gap: Space[5],
  },
});
