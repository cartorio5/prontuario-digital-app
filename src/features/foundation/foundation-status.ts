import type { FoundationEnvironment, FoundationItem, FoundationSnapshot } from '@/types/foundation';

export const FOUNDATION_NOTICE =
  'Esta tela não consulta prontuário, não grava paciente e não está ligada a um servidor.';

const FOUNDATION_ITEMS: readonly FoundationItem[] = [
  {
    id: 'expo-foundation',
    title: 'Aplicativo Expo com TypeScript',
    detail: 'SDK 58, Expo Router e estrutura local para Android, iOS e tablet.',
    state: 'implementado',
  },
  {
    id: 'home-screen',
    title: 'Tela inicial da fundação',
    detail: 'Identidade provisória, leitura local e estados de carregamento e erro.',
    state: 'implementado',
  },
  {
    id: 'docs-tests',
    title: 'Documentação e testes iniciais',
    detail: 'Requisitos, segurança, decisões e testes da fundação, sem dados clínicos.',
    state: 'implementado',
  },
  {
    id: 'supabase',
    title: 'Supabase separado',
    detail:
      'Cliente local pronto e migration de clínicas ainda não aplicada. Storage privado e Edge Functions não foram criados.',
    state: 'planejado',
  },
  {
    id: 'clinical-record',
    title: 'Prontuário clínico',
    detail: 'Pacientes, responsáveis, anamnese, evolução, procedimentos, produtos e lotes.',
    state: 'planejado',
  },
  {
    id: 'maps-photos',
    title: 'Odontograma, mapa facial e fotos',
    detail: 'Fotografias clínicas ficam planejadas para armazenamento privado, sem bucket público.',
    state: 'planejado',
  },
  {
    id: 'consent-signature',
    title: 'Consentimento, OTP e assinatura',
    detail: 'Aceite, identidade e trilha de evidências dependem de análise técnica e jurídica.',
    state: 'planejado',
  },
  {
    id: 'pdf-audit',
    title: 'PDF, hash e auditoria',
    detail: 'SHA-256, QR verificável e histórico de auditoria ainda não existem.',
    state: 'planejado',
  },
  {
    id: 'offline-sync',
    title: 'Rascunho offline',
    detail: 'SQLite local só entra com criptografia e gestão de chaves definidas.',
    state: 'planejado',
  },
  {
    id: 'tenancy',
    title: 'Multi-clínica e adendos',
    detail: 'Isolamento, permissões e correção por adendo ainda não foram modelados.',
    state: 'planejado',
  },
];

export function formatPlatformLabel(platform: string): string {
  switch (platform) {
    case 'ios':
      return 'iOS';
    case 'android':
      return 'Android';
    case 'web':
      return 'Web';
    default:
      return platform;
  }
}

function requireText(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`Campo local ausente: ${field}.`);
  }
  return trimmed;
}

export function buildFoundationSnapshot(environment: FoundationEnvironment): FoundationSnapshot {
  return {
    productName: 'Prontuário Digital',
    phaseLabel: 'Fase 1 · Fundação local',
    notice: FOUNDATION_NOTICE,
    environment: {
      appVersion: requireText(environment.appVersion, 'versão do aplicativo'),
      platform: requireText(environment.platform, 'plataforma'),
    },
    items: FOUNDATION_ITEMS.map((item) => ({ ...item })),
  };
}

export function selectFoundationItems(
  snapshot: FoundationSnapshot,
  state: FoundationItem['state'],
): FoundationItem[] {
  return snapshot.items.filter((item) => item.state === state);
}
