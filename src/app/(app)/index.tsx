import Head from 'expo-router/head';
import { StyleSheet, View } from 'react-native';

import { DashboardView } from '@/components/clinical/structural-views';
import { ThemedText } from '@/components/themed-text';
import { AppHeader } from '@/components/ui/app-header';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { roleLabel } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';
import { VISUAL_DEMO_LABEL } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDashboard } from '@/features/demonstracao/presenters';

export default function AuthorizedHomeScreen() {
  const { access } = useAuth();

  if (access.kind !== 'authorized') {
    return null;
  }

  return (
    <>
      <Head>
        <title>Prontuário Digital</title>
      </Head>
      <Screen scroll>
        <View style={styles.stack}>
          <ThemedText type="small" themeColor="textSecondary">
            {VISUAL_DEMO_LABEL}. Dados fictícios, sem gravação e sem validade jurídica.
          </ThemedText>
          <AppHeader
            name={access.displayName}
            clinicName={access.clinicName}
            role={roleLabel(access.role)}
          />
          {access.authorizedClinicCount > 1 ? (
            <ThemedText type="small" themeColor="textSecondary">
              Esta sessão permanece na clínica atual. A troca de clínica ainda não está disponível.
            </ThemedText>
          ) : null}
          <DashboardView
            {...demoDashboard()}
            onOpenPatient={() => openClinical('paciente')}
            onOpenDocument={() => openClinical('termos')}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    gap: Spacing.four,
  },
});
