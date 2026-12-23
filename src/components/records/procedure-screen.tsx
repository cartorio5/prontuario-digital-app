import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';

import { DemoNotice } from '@/components/ui/demo-notice';
import { Field } from '@/components/ui/field';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Space, Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openPatientRecord } from '@/features/demonstracao/navigation';
import {
  createInventoryGateway,
  type LotListItem,
  type ProcedureListItem,
} from '@/features/inventory/inventory-gateway';
import { validateProcedureForm, type ProcedureFormErrors } from '@/features/inventory/validation';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import { formatRecordDate } from '@/features/records/record-gateway';
import { hasFormError, readRouteParam } from '@/features/records/validation';
import { useTheme } from '@/hooks/use-theme';

export function ProcedureScreen() {
  const theme = useTheme();
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [patientName, setPatientName] = useState('');
  const [procedures, setProcedures] = useState<ProcedureListItem[]>([]);
  const [lots, setLots] = useState<LotListItem[]>([]);
  const [name, setName] = useState('');
  const [lotId, setLotId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [errors, setErrors] = useState<ProcedureFormErrors>({});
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

      const gateway = createInventoryGateway();
      const [nextProcedures, nextLots] = await Promise.all([
        gateway.listProcedures(clinicId, patientId),
        gateway.listLots(clinicId),
      ]);
      setPatientName(patient.name);
      setProcedures(nextProcedures);
      setLots(nextLots);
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

    const nextErrors = validateProcedureForm({ name, lotId, quantity });
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createInventoryGateway().createProcedure(clinicId, patientId, {
        name,
        lotId: lotId || null,
        quantity: lotId ? Number(quantity.replace(',', '.')) : null,
      });
      setName('');
      setLotId('');
      setQuantity('');
      await load();
    } catch {
      setFormError('Não foi possível gravar o procedimento. Tente novamente.');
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
        Use apenas procedimento fictício. O registro permanece e não pode ser apagado.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Procedimentos
      </AtelierText>
      {patientName ? (
        <AtelierText tone="meta" color="textSecondary">
          {patientName}
        </AtelierText>
      ) : null}

      {status === 'loading' ? <AtelierText>Carregando os procedimentos.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar os procedimentos.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}
      {status === 'missing' ? <AtelierText>Escolha um paciente desta clínica.</AtelierText> : null}

      {status === 'ready' && canWrite ? (
        <>
          <Field label="Procedimento fictício" value={name} onChangeText={setName} error={errors.name} />
          <AtelierText tone="label">Lote fictício, se houver</AtelierText>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: lotId === '' }}
            onPress={() => setLotId('')}
            style={[
              styles.chip,
              {
                backgroundColor: lotId === '' ? theme.accent : theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}>
            <AtelierText tone="action" style={{ color: lotId === '' ? theme.onAccent : theme.text }}>
              Sem lote
            </AtelierText>
          </Pressable>
          {lots.map((lot) => {
            const selected = lotId === lot.id;
            return (
              <Pressable
                key={lot.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLotId(lot.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <AtelierText tone="action" style={{ color: selected ? theme.onAccent : theme.text }}>
                  {lot.productName} · {lot.code}
                </AtelierText>
              </Pressable>
            );
          })}
          {lotId ? (
            <Field
              label="Quantidade usada"
              value={quantity}
              onChangeText={setQuantity}
              error={errors.quantity}
            />
          ) : null}
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton label={busy ? 'Gravando' : 'Gravar procedimento'} busy={busy} onPress={() => void save()} />
        </>
      ) : null}

      {status === 'ready' && procedures.length === 0 ? (
        <AtelierText>Nenhum procedimento fictício neste prontuário.</AtelierText>
      ) : null}
      {status === 'ready'
        ? procedures.map((item) => (
            <AtelierText key={item.id}>
              {formatRecordDate(item.createdAt)} · {item.name} · {item.state}
            </AtelierText>
          ))
        : null}
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: Touch.min,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  chip: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Space[4],
    justifyContent: 'center',
  },
});
