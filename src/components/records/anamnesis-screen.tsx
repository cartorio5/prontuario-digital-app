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
  type AnamnesisRecord,
} from '@/features/records/record-gateway';
import {
  hasFormError,
  readRouteParam,
  validateAnamnesisForm,
  validateClinicalText,
  type AnamnesisFormErrors,
  type AnamnesisFormInput,
} from '@/features/records/validation';

const EMPTY_FORM: AnamnesisFormInput = {
  queixa: '',
  historiaMedica: '',
  condicoesSistemicas: '',
  alergias: '',
  medicamentos: '',
  antecedentes: '',
  habitos: '',
};

export function AnamnesisScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [patientName, setPatientName] = useState('');
  const [record, setRecord] = useState<AnamnesisRecord | null>(null);
  const [addenda, setAddenda] = useState<AddendumRecord[]>([]);
  const [form, setForm] = useState<AnamnesisFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<AnamnesisFormErrors>({});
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
      const [anamnesis, notes] = await Promise.all([
        gateway.readAnamnesis(clinicId, patientId),
        gateway.listAddenda(clinicId, patientId),
      ]);
      setPatientName(patient.name);
      setRecord(anamnesis);
      setAddenda(notes.filter((item) => item.targetKind === 'anamnese'));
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

    const nextErrors = validateAnamnesisForm(form);
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createRecordGateway().saveAnamnesis(clinicId, patientId, form);
      await load();
    } catch {
      setFormError('Não foi possível gravar a anamnese. Tente novamente.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function saveAddendum() {
    if (!clinicId || !patientId || !record || busyRef.current) {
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
      await createRecordGateway().saveAddendum(clinicId, patientId, 'anamnese', record.id, addendum);
      setAddendum('');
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
        Use apenas texto fictício. A anamnese grava uma vez. Correção posterior entra como adendo.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Anamnese
      </AtelierText>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando a anamnese.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar a anamnese.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}

      {status === 'ready' && !record && canWrite ? (
        <>
          <Field
            label="Queixa principal fictícia"
            value={form.queixa}
            onChangeText={(queixa) => setForm((current) => ({ ...current, queixa }))}
            error={errors.queixa}
            multiline
          />
          <Field
            label="História médica fictícia"
            value={form.historiaMedica}
            onChangeText={(historiaMedica) => setForm((current) => ({ ...current, historiaMedica }))}
            error={errors.historiaMedica}
            multiline
          />
          <Field
            label="Condições sistêmicas fictícias"
            value={form.condicoesSistemicas}
            onChangeText={(condicoesSistemicas) => setForm((current) => ({ ...current, condicoesSistemicas }))}
            error={errors.condicoesSistemicas}
            multiline
          />
          <Field
            label="Alergias fictícias"
            value={form.alergias}
            onChangeText={(alergias) => setForm((current) => ({ ...current, alergias }))}
            error={errors.alergias}
            multiline
          />
          <Field
            label="Medicamentos fictícios"
            value={form.medicamentos}
            onChangeText={(medicamentos) => setForm((current) => ({ ...current, medicamentos }))}
            error={errors.medicamentos}
            multiline
          />
          <Field
            label="Antecedentes fictícios"
            value={form.antecedentes}
            onChangeText={(antecedentes) => setForm((current) => ({ ...current, antecedentes }))}
            error={errors.antecedentes}
            multiline
          />
          <Field
            label="Hábitos fictícios"
            value={form.habitos}
            onChangeText={(habitos) => setForm((current) => ({ ...current, habitos }))}
            error={errors.habitos}
            multiline
          />
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton label={busy ? 'Gravando' : 'Gravar anamnese'} busy={busy} onPress={() => void save()} />
        </>
      ) : null}

      {status === 'ready' && !record && !canWrite ? (
        <AtelierText>Ainda não há anamnese fictícia neste prontuário.</AtelierText>
      ) : null}

      {status === 'ready' && record ? (
        <>
          <Fact label="Queixa principal" value={record.queixa} />
          <Fact label="História médica" value={record.historiaMedica} />
          <Fact label="Condições sistêmicas" value={record.condicoesSistemicas} />
          <Fact label="Alergias" value={record.alergias} />
          <Fact label="Medicamentos" value={record.medicamentos} />
          <Fact label="Antecedentes" value={record.antecedentes} />
          <Fact label="Hábitos" value={record.habitos} />
          <AtelierText tone="meta" color="textSecondary">
            Registrada em {formatRecordDate(record.createdAt)}. O texto original permanece.
          </AtelierText>
          {addenda.map((item) => (
            <Fact key={item.id} label={`Adendo · ${formatRecordDate(item.createdAt)}`} value={item.text} />
          ))}
          {canWrite ? (
            <>
              <Field
                label="Adendo fictício"
                value={addendum}
                onChangeText={setAddendum}
                error={addendumError}
                multiline
              />
              {formError ? (
                <AtelierText accessibilityRole="alert" color="danger">
                  {formError}
                </AtelierText>
              ) : null}
              <LoginButton
                label={busy ? 'Gravando' : 'Gravar adendo'}
                busy={busy}
                onPress={() => void saveAddendum()}
              />
            </>
          ) : null}
        </>
      ) : null}
    </PilotCanvas>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <>
      <AtelierText tone="label">{label}</AtelierText>
      <AtelierText>{value || 'Não informado.'}</AtelierText>
    </>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: Touch.min,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
