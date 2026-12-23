import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { Field } from '@/components/ui/field';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openPatientRecord } from '@/features/demonstracao/navigation';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import {
  createRecordGateway,
  formatRecordDate,
  type AddendumRecord,
  type EvolutionRecord,
} from '@/features/records/record-gateway';
import {
  hasFormError,
  readRouteParam,
  validateClinicalText,
  validateEvolutionForm,
  type EvolutionFormErrors,
  type EvolutionFormInput,
} from '@/features/records/validation';

const EMPTY_FORM: EvolutionFormInput = {
  subjetivo: '',
  objetivo: '',
  plano: '',
};

export function EvolutionScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [patientName, setPatientName] = useState('');
  const [records, setRecords] = useState<EvolutionRecord[]>([]);
  const [addenda, setAddenda] = useState<AddendumRecord[]>([]);
  const [form, setForm] = useState<EvolutionFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<EvolutionFormErrors>({});
  const [addendumTarget, setAddendumTarget] = useState<string | null>(null);
  const [addendum, setAddendum] = useState('');
  const [addendumError, setAddendumError] = useState<string | undefined>();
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

      const gateway = createRecordGateway();
      const [evolutions, notes] = await Promise.all([
        gateway.listEvolutions(clinicId, patientId),
        gateway.listAddenda(clinicId, patientId),
      ]);
      setPatientName(patient.name);
      setRecords(evolutions);
      setAddenda(notes.filter((item) => item.targetKind === 'evolucao'));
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

    const nextErrors = validateEvolutionForm(form);
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createRecordGateway().saveEvolution(clinicId, patientId, form);
      setForm(EMPTY_FORM);
      await load();
    } catch {
      setFormError('Não foi possível gravar a evolução. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function saveAddendum() {
    if (!clinicId || !patientId || !addendumTarget || busyRef.current) {
      return;
    }

    const nextError = validateClinicalText(addendum, true);
    setAddendumError(nextError);
    setFormError('');
    if (nextError) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createRecordGateway().saveAddendum(clinicId, patientId, 'evolucao', addendumTarget, addendum);
      setAddendum('');
      setAddendumTarget(null);
      await load();
    } catch {
      setFormError('Não foi possível gravar o adendo. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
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
        Use apenas texto fictício. Cada evolução permanece. Correção entra como adendo.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Evolução
      </AtelierText>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando as evoluções.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar as evoluções.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}

      {status === 'ready' && canWrite ? (
        <>
          <Field
            label="Subjetivo fictício"
            value={form.subjetivo}
            onChangeText={(subjetivo) => setForm((current) => ({ ...current, subjetivo }))}
            error={errors.subjetivo}
            multiline
          />
          <Field
            label="Objetivo fictício"
            value={form.objetivo}
            onChangeText={(objetivo) => setForm((current) => ({ ...current, objetivo }))}
            error={errors.objetivo}
            multiline
          />
          <Field
            label="Plano fictício"
            value={form.plano}
            onChangeText={(plano) => setForm((current) => ({ ...current, plano }))}
            error={errors.plano}
            multiline
          />
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton label={busy ? 'Gravando' : 'Gravar evolução'} busy={busy} onPress={() => void save()} />
        </>
      ) : null}

      {status === 'ready' && records.length === 0 ? (
        <AtelierText>Nenhuma evolução fictícia neste prontuário.</AtelierText>
      ) : null}

      {status === 'ready'
        ? records.map((item) => (
            <Pressable key={item.id} accessibilityRole="summary" style={styles.block}>
              <AtelierText tone="label">{formatRecordDate(item.createdAt)}</AtelierText>
              <AtelierText>Subjetivo: {item.subjetivo}</AtelierText>
              <AtelierText>Objetivo: {item.objetivo}</AtelierText>
              <AtelierText>Plano: {item.plano}</AtelierText>
              {addenda
                .filter((note) => note.targetId === item.id)
                .map((note) => (
                  <AtelierText key={note.id} tone="meta" color="textSecondary">
                    Adendo · {formatRecordDate(note.createdAt)}: {note.text}
                  </AtelierText>
                ))}
              {canWrite ? (
                <LoginButton
                  label="Adendo desta evolução"
                  emphasis="quiet"
                  onPress={() => setAddendumTarget(item.id)}
                />
              ) : null}
            </Pressable>
          ))
        : null}

      {status === 'ready' && canWrite && addendumTarget ? (
        <>
          <Field
            label="Adendo fictício da evolução"
            value={addendum}
            onChangeText={setAddendum}
            error={addendumError}
            multiline
          />
          <LoginButton label={busy ? 'Gravando' : 'Gravar adendo'} busy={busy} onPress={() => void saveAddendum()} />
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
  block: {
    gap: 8,
  },
});
