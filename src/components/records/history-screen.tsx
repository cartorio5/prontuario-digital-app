import { useCallback, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { Timeline } from '@/components/ui/timeline';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openPatientRecord } from '@/features/demonstracao/navigation';
import { createChartGateway } from '@/features/charts/chart-gateway';
import { createInventoryGateway } from '@/features/inventory/inventory-gateway';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import { createRecordGateway, formatRecordDate, type HistoryEntry } from '@/features/records/record-gateway';
import { readRouteParam } from '@/features/records/validation';

export function HistoryScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const [patientName, setPatientName] = useState('');
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  const load = useCallback(async () => {
    if (!clinicId || !patientId) {
      setStatus('missing');
      return;
    }

    setStatus('loading');
    try {
      const patient = await createPatientGateway().read(clinicId, patientId);
      if (!patient) {
        setStatus('missing');
        return;
      }

      const gateway = createRecordGateway();
      const [anamnesis, evolutions, addenda, procedures, toothMarks, faceNotes] = await Promise.all([
        gateway.readAnamnesis(clinicId, patientId),
        gateway.listEvolutions(clinicId, patientId),
        gateway.listAddenda(clinicId, patientId),
        createInventoryGateway().listProcedures(clinicId, patientId),
        createChartGateway().listToothMarks(clinicId, patientId),
        createChartGateway().listFaceNotes(clinicId, patientId),
      ]);

      const next: { id: string; createdAt: string; text: string }[] = [];
      if (anamnesis) {
        next.push({
          id: anamnesis.id,
          createdAt: anamnesis.createdAt,
          text: 'Anamnese fictícia registrada. O texto original permanece.',
        });
      }
      for (const item of evolutions) {
        next.push({
          id: item.id,
          createdAt: item.createdAt,
          text: 'Evolução fictícia registrada.',
        });
      }
      for (const item of addenda) {
        next.push({
          id: item.id,
          createdAt: item.createdAt,
          text: item.targetKind === 'anamnese' ? 'Adendo de anamnese registrado.' : 'Adendo de evolução registrado.',
        });
      }
      for (const item of procedures) {
        next.push({
          id: item.id,
          createdAt: item.createdAt,
          text: 'Procedimento fictício registrado.',
        });
      }
      for (const item of toothMarks) {
        next.push({
          id: item.id,
          createdAt: item.createdAt,
          text: 'Marca fictícia no odontograma registrada.',
        });
      }
      for (const item of faceNotes) {
        next.push({
          id: item.id,
          createdAt: item.createdAt,
          text: 'Nota fictícia no mapa facial registrada.',
        });
      }

      next.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
      setPatientName(patient.name);
      setEntries(
        next.map((item) => ({
          id: item.id,
          when: formatRecordDate(item.createdAt),
          text: item.text,
        })),
      );
      setStatus('ready');
    } catch {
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
        onPress={() => (patientId ? openPatientRecord(patientId, 'prontuario') : undefined)}
        style={styles.back}>
        <AtelierText tone="action" color="jade">
          Voltar
        </AtelierText>
      </Pressable>
      <DemoNotice>
        Histórico fictício. Nada é apagado. Correção aparece como adendo.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Histórico
      </AtelierText>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando o histórico.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar o histórico.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}
      {status === 'ready' && entries.length === 0 ? (
        <AtelierText>
          Ainda não há anamnese, evolução, adendo, procedimento, odontograma ou mapa facial neste prontuário.
        </AtelierText>
      ) : null}
      {status === 'ready' && entries.length > 0 ? <Timeline entries={entries} /> : null}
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
