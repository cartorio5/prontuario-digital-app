import { router, type Href } from 'expo-router';

import { clinicalHref } from '@/features/clinical/paths';
import { demoHref, type DemoScreenId } from '@/features/demonstracao/catalog';

export function openClinical(id: string): void {
  router.push(clinicalHref(id));
}

export function openPatient(id: string): void {
  router.push({ pathname: '/pacientes/ficha', params: { id } });
}

export function openPatientRecord(
  patientId: string,
  section:
    | 'prontuario'
    | 'anamnese'
    | 'historico'
    | 'evolucao'
    | 'procedimentos'
    | 'materiais'
    | 'odontograma'
    | 'mapa-facial',
): void {
  const pathname =
    section === 'prontuario'
      ? '/registro'
      : section === 'anamnese'
        ? '/registro/anamnese'
        : section === 'historico'
          ? '/registro/historico'
          : section === 'evolucao'
            ? '/registro/evolucao'
            : section === 'procedimentos'
              ? '/registro/procedimentos'
              : section === 'odontograma'
                ? '/registro/odontograma'
                : section === 'mapa-facial'
                  ? '/registro/mapa-facial'
                  : '/registro/materiais';

  router.push({ pathname, params: { paciente: patientId } });
}

export function openDemo(id: DemoScreenId): void {
  router.push(demoHref(id) as Href);
}

export function openDemoMap(): void {
  router.push('/demonstracao/mapa' as Href);
}

export function closeDemo(): void {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.replace('/' as Href);
}
