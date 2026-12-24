import { useCallback, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openClinical, openPatientRecord } from '@/features/demonstracao/navigation';
import { createPatientGateway, type PatientRecord } from '@/features/patients/patient-gateway';

export function PatientRecordScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const patientId = Array.isArray(params.id) ? params.id[0] : params.id;
  const [record, setRecord] = useState<PatientRecord | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  const clinicId = access.kind === 'authorized' ? access.clinicId : null;

  const load = useCallback(async () => {
    if (!clinicId || !patientId) {
      setRecord(null);
      setStatus('missing');
      return;
    }

    setStatus('loading');
    try {
      const next = await createPatientGateway().read(clinicId, patientId);
      setRecord(next);
      setStatus(next ? 'ready' : 'missing');
    } catch {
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => openClinical('pacientes')}
        style={styles.back}>
        <AtelierText tone="action" color="jade">
          Voltar
        </AtelierText>
      </Pressable>
      <DemoNotice>
        Ficha fictícia. Foto e documento ainda não são gravados. Anamnese, evolução e procedimentos ficam neste prontuário.
      </DemoNotice>

      {status === 'loading' ? <AtelierText>Carregando a ficha.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar esta ficha.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Esta ficha não está nesta clínica.</AtelierText> : null}
      {status === 'ready' && record ? (
        <>
          <AtelierText tone="title" accessibilityRole="header">
            {record.name}
          </AtelierText>
          <AtelierText>Responsável: {record.guardianName}</AtelierText>
          <AtelierText tone="meta" color="textSecondary">
            Vínculo: {record.guardianLink}
          </AtelierText>
          <LoginButton label="Abrir prontuário" onPress={() => openPatientRecord(record.id, 'prontuario')} />
          <LoginButton
            label="Anamnese"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'anamnese')}
          />
          <LoginButton
            label="Evolução"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'evolucao')}
          />
          <LoginButton
            label="Procedimentos"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'procedimentos')}
          />
          <LoginButton
            label="Odontograma"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'odontograma')}
          />
          <LoginButton
            label="Mapa facial"
            emphasis="quiet"
            onPress={() => openPatientRecord(record.id, 'mapa-facial')}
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
});
