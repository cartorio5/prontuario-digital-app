import { useCallback, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Space, Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openClinical, openPatient, openPatientRecord } from '@/features/demonstracao/navigation';
import { createPatientGateway, type PatientListItem, type PatientRecord } from '@/features/patients/patient-gateway';
import { readRouteParam } from '@/features/records/validation';
import { useTheme } from '@/hooks/use-theme';

export function RecordHomeScreen() {
  const theme = useTheme();
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [record, setRecord] = useState<PatientRecord | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  const load = useCallback(async () => {
    if (!clinicId) {
      return;
    }

    setStatus('loading');
    try {
      if (!patientId) {
        const rows = await createPatientGateway().list(clinicId);
        setPatients(rows);
        setRecord(null);
        setStatus('ready');
        return;
      }

      const next = await createPatientGateway().read(clinicId, patientId);
      setRecord(next);
      setPatients([]);
      setStatus(next ? 'ready' : 'missing');
    } catch {
      setPatients([]);
      setRecord(null);
      setStatus('error');
    }
  }, [clinicId, patientId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (access.kind !== 'authorized') {
    return null;
  }

  return (
    <PilotCanvas>
      {patientId ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => openPatient(patientId)}
          style={styles.back}>
          <AtelierText tone="action" color="jade">
            Voltar
          </AtelierText>
        </Pressable>
      ) : null}
      <DemoNotice>
        Prontuário fictício desta etapa. Escolha o paciente antes de abrir anamnese, evolução, procedimentos ou histórico.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Registro
      </AtelierText>

      {status === 'loading' ? <AtelierText>Carregando o prontuário.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar o prontuário.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Esta ficha não está nesta clínica.</AtelierText> : null}

      {status === 'ready' && !patientId ? (
        <>
          <AtelierText tone="meta" color="textSecondary">
            O registro fica ligado a um paciente desta clínica.
          </AtelierText>
          {patients.length === 0 ? (
            <>
              <AtelierText>Nenhum paciente fictício nesta clínica.</AtelierText>
              <LoginButton label="Cadastrar paciente" onPress={() => openClinical('paciente-novo')} />
            </>
          ) : null}
          <LoginButton
            label="Produtos e lotes"
            emphasis="quiet"
            onPress={() => openClinical('materiais')}
          />
          {patients.length === 0 ? null : (
            patients.map((patient) => (
              <Pressable
                key={patient.id}
                accessibilityRole="button"
                accessibilityLabel={patient.name}
                onPress={() => openPatientRecord(patient.id, 'prontuario')}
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
                  Abrir prontuário fictício
                </AtelierText>
              </Pressable>
            ))
          )}
        </>
      ) : null}

      {status === 'ready' && record ? (
        <>
          <AtelierText tone="section">{record.name}</AtelierText>
          <LoginButton label="Anamnese" onPress={() => openPatientRecord(record.id, 'anamnese')} />
          <LoginButton label="Evolução" onPress={() => openPatientRecord(record.id, 'evolucao')} />
          <LoginButton label="Procedimentos" onPress={() => openPatientRecord(record.id, 'procedimentos')} />
          <LoginButton label="Odontograma" onPress={() => openPatientRecord(record.id, 'odontograma')} />
          <LoginButton label="Mapa facial" onPress={() => openPatientRecord(record.id, 'mapa-facial')} />
          <LoginButton
            label="Produtos e lotes"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'materiais')}
          />
          <LoginButton
            label="Histórico"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'historico')}
          />
        </>
      ) : null}
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: Touch.min,
    justifyContent: 'center',
    alignSelf: 'flex-start',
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
