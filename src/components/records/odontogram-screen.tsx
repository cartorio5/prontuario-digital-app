import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { OdontogramView } from '@/components/clinical/specialized-views';
import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Space, Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import {
  ODONTOGRAM_NOTE,
  TOOTH_MARK_OPTIONS,
  buildTeeth,
  odontogramLegend,
  type ToothMarkKind,
} from '@/features/charts/catalog';
import { createChartGateway, type ToothMarkRecord } from '@/features/charts/chart-gateway';
import { validateToothMarkForm, type ToothMarkFormErrors } from '@/features/charts/validation';
import { openPatientRecord } from '@/features/demonstracao/navigation';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import { formatRecordDate } from '@/features/records/record-gateway';
import { hasFormError, readRouteParam } from '@/features/records/validation';
import { useTheme } from '@/hooks/use-theme';

export function OdontogramScreen() {
  const theme = useTheme();
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [patientName, setPatientName] = useState('');
  const [marks, setMarks] = useState<ToothMarkRecord[]>([]);
  const [selectedTooth, setSelectedTooth] = useState('16');
  const [mark, setMark] = useState<ToothMarkKind>('observado');
  const [errors, setErrors] = useState<ToothMarkFormErrors>({});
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

      const rows = await createChartGateway().listToothMarks(clinicId, patientId);
      setPatientName(patient.name);
      setMarks(rows);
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

  const teeth = useMemo(
    () => buildTeeth(new Map(marks.map((item) => [item.tooth, item.mark]))),
    [marks],
  );
  const selectedAlreadySaved = marks.some((item) => item.tooth === selectedTooth);

  if (access.kind !== 'authorized') {
    return null;
  }

  async function save() {
    if (!clinicId || !patientId || busyRef.current) {
      return;
    }

    const nextErrors = validateToothMarkForm({ tooth: selectedTooth, mark });
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createChartGateway().createToothMark(clinicId, patientId, { tooth: selectedTooth, mark });
      await load();
    } catch {
      setFormError('Não foi possível gravar a marca. Este dente pode já ter uma marca.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <PilotCanvas>
      <DemoNotice>
        Odontograma fictício. A marca permanece e não pode ser apagada. A cor não diagnostica.
      </DemoNotice>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando o odontograma.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar o odontograma.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}

      {status === 'ready' ? (
        <OdontogramView
          status="ready"
          emptyTitle="Arcada vazia"
          emptyMessage="Não há dentes neste modelo."
          errorTitle="Odontograma indisponível"
          errorMessage="A arcada não pôde ser desenhada."
          teeth={teeth}
          selectedId={selectedTooth}
          onSelect={setSelectedTooth}
          legend={odontogramLegend()}
          note={ODONTOGRAM_NOTE}
          onBack={() => (patientId ? openPatientRecord(patientId, 'prontuario') : undefined)}
        />
      ) : null}

      {status === 'ready' && canWrite ? (
        <>
          <AtelierText tone="label">Marca fictícia do dente {selectedTooth}</AtelierText>
          {TOOTH_MARK_OPTIONS.map((option) => {
            const selected = mark === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setMark(option.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <AtelierText tone="action" style={{ color: selected ? theme.onAccent : theme.text }}>
                  {option.label}
                </AtelierText>
              </Pressable>
            );
          })}
          {errors.mark ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {errors.mark}
            </AtelierText>
          ) : null}
          {selectedAlreadySaved ? (
            <AtelierText>Este dente já tem uma marca gravada. Ela permanece.</AtelierText>
          ) : null}
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton
            label={busy ? 'Gravando' : 'Gravar marca'}
            busy={busy}
            onPress={() => void save()}
          />
        </>
      ) : null}

      {status === 'ready' && marks.length === 0 ? (
        <AtelierText>Nenhuma marca fictícia neste odontograma.</AtelierText>
      ) : null}
      {status === 'ready'
        ? marks.map((item) => (
            <AtelierText key={item.id}>
              {formatRecordDate(item.createdAt)} · Dente {item.tooth} ·{' '}
              {item.mark === 'observado' ? 'Observado' : 'Restaurado'}
            </AtelierText>
          ))
        : null}
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Space[4],
    justifyContent: 'center',
  },
  back: {
    minHeight: Touch.min,
  },
});
