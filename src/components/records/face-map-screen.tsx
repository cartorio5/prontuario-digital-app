import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { FaceMapView } from '@/components/clinical/specialized-views';
import { DemoNotice } from '@/components/ui/demo-notice';
import { Field } from '@/components/ui/field';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { useAuth } from '@/features/auth/auth-provider';
import { FACE_DISCLAIMER_TEXT, buildFaceRegions } from '@/features/charts/catalog';
import { createChartGateway, type FaceNoteRecord } from '@/features/charts/chart-gateway';
import { validateFaceNoteForm, type FaceNoteFormErrors } from '@/features/charts/validation';
import { openPatientRecord } from '@/features/demonstracao/navigation';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import { formatRecordDate } from '@/features/records/record-gateway';
import { hasFormError, readRouteParam } from '@/features/records/validation';

const REGIONS = buildFaceRegions();

export function FaceMapScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [patientName, setPatientName] = useState('');
  const [notes, setNotes] = useState<FaceNoteRecord[]>([]);
  const [region, setRegion] = useState('Malar');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FaceNoteFormErrors>({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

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

      const rows = await createChartGateway().listFaceNotes(clinicId, patientId);
      setPatientName(patient.name);
      setNotes(rows);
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

  async function save() {
    if (!clinicId || !patientId || busyRef.current) {
      return;
    }

    const nextErrors = validateFaceNoteForm({ region, note });
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createChartGateway().createFaceNote(clinicId, patientId, { region, note });
      setNote('');
      await load();
    } catch {
      setFormError('Não foi possível gravar a nota. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <PilotCanvas>
      <DemoNotice>
        Mapa facial fictício. Esquema não validado: não indica dose, produto ou aplicação. A nota permanece.
      </DemoNotice>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando o mapa facial.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar o mapa facial.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}

      {status === 'ready' ? (
        <FaceMapView
          status="ready"
          emptyTitle="Sem regiões"
          emptyMessage="O esquema ainda não tem regiões."
          errorTitle="Mapa indisponível"
          errorMessage="O esquema não pôde ser mostrado."
          regions={REGIONS}
          selectedId={region}
          onSelect={setRegion}
          disclaimer={FACE_DISCLAIMER_TEXT}
          onBack={() => (patientId ? openPatientRecord(patientId, 'prontuario') : undefined)}
        />
      ) : null}

      {status === 'ready' && canWrite ? (
        <>
          <Field
            label={`Nota fictícia · ${region}`}
            value={note}
            onChangeText={setNote}
            error={errors.note}
            multiline
          />
          {errors.region ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {errors.region}
            </AtelierText>
          ) : null}
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton label={busy ? 'Gravando' : 'Gravar nota'} busy={busy} onPress={() => void save()} />
        </>
      ) : null}

      {status === 'ready' && notes.length === 0 ? (
        <AtelierText>Nenhuma nota fictícia neste mapa facial.</AtelierText>
      ) : null}
      {status === 'ready'
        ? notes.map((item) => (
            <AtelierText key={item.id}>
              {formatRecordDate(item.createdAt)} · {item.region} · {item.note}
            </AtelierText>
          ))
        : null}
    </PilotCanvas>
  );
}
