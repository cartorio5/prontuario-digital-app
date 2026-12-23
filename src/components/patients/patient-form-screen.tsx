import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { LoginButton } from '@/components/v2/login-button';
import { LoginField } from '@/components/v2/login-field';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Space, Touch } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { openClinical, openPatient } from '@/features/demonstracao/navigation';
import { createPatientGateway } from '@/features/patients/patient-gateway';
import {
  GUARDIAN_LINKS,
  validatePatientForm,
  type GuardianLink,
  type PatientFormErrors,
} from '@/features/patients/validation';
import { useTheme } from '@/hooks/use-theme';

export function PatientFormScreen() {
  const theme = useTheme();
  const { access } = useAuth();
  const [patientName, setPatientName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [link, setLink] = useState<GuardianLink | ''>('');
  const [errors, setErrors] = useState<PatientFormErrors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  if (access.kind !== 'authorized') {
    return null;
  }

  const clinicId = access.clinicId;

  async function submit() {
    if (busyRef.current) {
      return;
    }

    const nextErrors = validatePatientForm({ patientName, guardianName, link });
    setErrors(nextErrors);
    setFormError('');
    if (nextErrors.patientName || nextErrors.guardianName || nextErrors.link) {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      const id = await createPatientGateway().create({
        clinicId,
        patientName,
        guardianName,
        link: link as GuardianLink,
      });
      openPatient(id);
    } catch {
      setFormError('Não foi possível cadastrar. Tente novamente.');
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
        onPress={() => openClinical('pacientes')}
        style={styles.back}>
        <AtelierText tone="action" color="jade">
          Voltar
        </AtelierText>
      </Pressable>
      <DemoNotice>
        Use apenas nomes fictícios. Não cadastre pessoa real. O servidor valida e grava só nesta clínica.
      </DemoNotice>
      <AtelierText tone="title" accessibilityRole="header">
        Nova ficha
      </AtelierText>
      <LoginField
        label="Nome fictício do paciente"
        value={patientName}
        onChangeText={setPatientName}
        error={errors.patientName}
        editable={!busy}
      />
      <LoginField
        label="Nome fictício do responsável"
        value={guardianName}
        onChangeText={setGuardianName}
        error={errors.guardianName}
        editable={!busy}
      />
      <View style={styles.stack}>
        <AtelierText tone="label">Vínculo do responsável</AtelierText>
        <View style={styles.links}>
          {GUARDIAN_LINKS.map((item) => {
            const selected = link === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLink(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <AtelierText tone="action" style={{ color: selected ? theme.onAccent : theme.text }}>
                  {item}
                </AtelierText>
              </Pressable>
            );
          })}
        </View>
        {errors.link ? (
          <AtelierText tone="meta" color="danger">
            {errors.link}
          </AtelierText>
        ) : null}
      </View>
      {formError ? (
        <AtelierText accessibilityRole="alert" color="danger">
          {formError}
        </AtelierText>
      ) : null}
      <LoginButton label={busy ? 'Cadastrando' : 'Cadastrar'} busy={busy} onPress={() => void submit()} />
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: Touch.min,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  stack: {
    gap: Space[2],
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[2],
  },
  chip: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Space[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
