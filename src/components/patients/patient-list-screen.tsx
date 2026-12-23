import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { LoginField } from '@/components/v2/login-field';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Space } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openClinical, openPatient } from '@/features/demonstracao/navigation';
import { createPatientGateway, type PatientListItem } from '@/features/patients/patient-gateway';
import { useTheme } from '@/hooks/use-theme';

export function PatientListScreen() {
  const theme = useTheme();
  const { access } = useAuth();
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const clinicId = access.kind === 'authorized' ? access.clinicId : null;

  const load = useCallback(async () => {
    if (!clinicId) {
      return;
    }

    setStatus('loading');
    try {
      const rows = await createPatientGateway().list(clinicId);
      setPatients(rows);
      setStatus('ready');
    } catch {
      setPatients([]);
      setStatus('error');
    }
  }, [clinicId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (access.kind !== 'authorized') {
    return null;
  }

  const visible = patients.filter((patient) =>
    patient.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')),
  );

  return (
    <PilotCanvas>
      <DemoNotice>
        Cadastro fictício desta etapa. A lista mostra só o nome. Anamnese, foto e documento não entram aqui.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Pacientes
      </AtelierText>
      <AtelierText tone="meta" color="textSecondary">
        A busca acontece nesta clínica. Outra clínica não aparece.
      </AtelierText>
      <LoginField
        label="Buscar paciente fictício"
        value={query}
        onChangeText={setQuery}
        placeholder="Nome"
      />
      <LoginButton label="Cadastrar paciente" onPress={() => openClinical('paciente-novo')} />

      {status === 'loading' ? (
        <AtelierText>Carregando a lista desta clínica.</AtelierText>
      ) : null}

      {status === 'error' ? (
        <View style={styles.stack}>
          <AtelierText>Não foi possível mostrar os pacientes.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </View>
      ) : null}

      {status === 'ready' && visible.length === 0 ? (
        <AtelierText>
          {query.trim() ? 'Nenhuma pessoa corresponde a essa busca.' : 'Nenhum paciente fictício nesta clínica.'}
        </AtelierText>
      ) : null}

      {status === 'ready'
        ? visible.map((patient) => (
            <Pressable
              key={patient.id}
              accessibilityRole="button"
              accessibilityLabel={patient.name}
              onPress={() => openPatient(patient.id)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <AtelierText tone="action">{patient.name}</AtelierText>
              <AtelierText tone="meta" color="textSecondary">
                Ficha fictícia
              </AtelierText>
            </Pressable>
          ))
        : null}
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: Space[3],
  },
  row: {
    minHeight: 64,
    borderWidth: 1,
    borderRadius: Radius.card,
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
    justifyContent: 'center',
    gap: Space[1],
  },
});
