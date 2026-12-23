import { router, type Href } from 'expo-router';

import { clinicalHref } from '@/features/clinical/paths';
import { demoHref, type DemoScreenId } from '@/features/demonstracao/catalog';

export function openClinical(id: string): void {
  router.push(clinicalHref(id));
}

export function openPatient(id: string): void {
  router.push({ pathname: '/pacientes/ficha', params: { id } });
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
