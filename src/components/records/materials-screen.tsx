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
import { openClinical, openPatientRecord } from '@/features/demonstracao/navigation';
import { createInventoryGateway, type LotListItem } from '@/features/inventory/inventory-gateway';
import { validateLotForm, type LotFormErrors } from '@/features/inventory/validation';
import { hasFormError, readRouteParam } from '@/features/records/validation';

export function MaterialsScreen() {
  const { access } = useAuth();
  const params = useLocalSearchParams<{ paciente?: string | string[] }>();
  const patientId = readRouteParam(params.paciente);
  const clinicId = access.kind === 'authorized' ? access.clinicId : null;
  const canWrite = access.kind === 'authorized' && access.role !== 'funcionario';
  const [lots, setLots] = useState<LotListItem[]>([]);
  const [productName, setProductName] = useState('');
  const [code, setCode] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  const [quantity, setQuantity] = useState('');
  const [errors, setErrors] = useState<LotFormErrors>({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    if (!clinicId) {
      return;
    }

    setStatus('loading');
    try {
      const rows = await createInventoryGateway().listLots(clinicId);
      setLots(rows);
      setStatus('ready');
    } catch {
      setLots([]);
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

  async function save() {
    if (!clinicId || busyRef.current) {
      return;
    }

    const nextErrors = validateLotForm({ productName, code, expiresOn, quantity });
    setErrors(nextErrors);
    setFormError('');
    if (hasFormError(nextErrors)) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      await createInventoryGateway().createLot(clinicId, {
        productName,
        code,
        expiresOn,
        quantity: Number(quantity.replace(',', '.')),
      });
      setProductName('');
      setCode('');
      setExpiresOn('');
      setQuantity('');
      await load();
    } catch {
      setFormError('Não foi possível gravar o lote. Tente novamente.');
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
        onPress={() => (patientId ? openPatientRecord(patientId, 'prontuario') : openClinical('prontuario'))}
        style={styles.back}>
        <AtelierText tone="action" color="jade">
          Voltar
        </AtelierText>
      </Pressable>
      <DemoNotice>
        Use apenas produto e lote fictícios. A lista vale só para esta clínica.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Produtos e lotes
      </AtelierText>

      {status === 'loading' ? <AtelierText>Carregando os lotes desta clínica.</AtelierText> : null}
      {status === 'error' ? (
        <>
          <AtelierText>Não foi possível mostrar os lotes.</AtelierText>
          <LoginButton label="Tentar novamente" onPress={() => void load()} />
        </>
      ) : null}

      {status === 'ready' && canWrite ? (
        <>
          <Field
            label="Produto fictício"
            value={productName}
            onChangeText={setProductName}
            error={errors.productName}
          />
          <Field label="Código fictício do lote" value={code} onChangeText={setCode} error={errors.code} />
          <Field
            label="Validade"
            value={expiresOn}
            onChangeText={setExpiresOn}
            error={errors.expiresOn}
            hint="Use AAAA-MM-DD."
          />
          <Field label="Quantidade" value={quantity} onChangeText={setQuantity} error={errors.quantity} />
          {formError ? (
            <AtelierText accessibilityRole="alert" color="danger">
              {formError}
            </AtelierText>
          ) : null}
          <LoginButton label={busy ? 'Gravando' : 'Gravar lote'} busy={busy} onPress={() => void save()} />
        </>
      ) : null}

      {status === 'ready' && lots.length === 0 ? (
        <AtelierText>Nenhum lote fictício nesta clínica.</AtelierText>
      ) : null}
      {status === 'ready'
        ? lots.map((lot) => (
            <AtelierText key={lot.id}>
              {lot.productName} · {lot.code} · {lot.expiresOn} · {lot.quantity}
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
});
